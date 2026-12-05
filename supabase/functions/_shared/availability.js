// Kalendarz dostępności (dzienny): dni pracy, ręczne blokady, czas zajęcia wg usług, zajętość z zleceń.
// Ta sama logika na serwerze (funkcja public), w formularzu klienta, w aplikacji studia i na stronie studia.

export const CAL_DEFAULTS = { enabled: false, workDays: [1, 2, 3, 4, 5, 6], capacity: 1, blocked: [], horizonDays: 61 };
// zlecenia, które zajmują dni (zapytanie = wstępna blokada do czasu potwierdzenia lub anulowania)
export const BLOCKING = ['zapytanie', 'umowione', 'w_trakcie'];
export const WEEKDAYS = [
  { d: 1, short: 'Pn' }, { d: 2, short: 'Wt' }, { d: 3, short: 'Śr' }, { d: 4, short: 'Cz' },
  { d: 5, short: 'Pt' }, { d: 6, short: 'Sb' }, { d: 0, short: 'Nd' },
];

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export const isDate = (s) => DATE_RE.test(String(s || '')) && !Number.isNaN(Date.parse(s + 'T12:00:00Z'));
export function addDaysISO(iso, n) {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + Number(n));
  return d.toISOString().slice(0, 10);
}
export const dow = (iso) => new Date(iso + 'T12:00:00Z').getUTCDay();
const int = (v, min, max, def) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) && n >= min && n <= max ? n : def;
};

export function cleanCalendar(c) {
  const x = c && typeof c === 'object' ? c : {};
  const wd = [...new Set((Array.isArray(x.workDays) ? x.workDays : CAL_DEFAULTS.workDays).map(Number).filter((d) => d >= 0 && d <= 6))].sort();
  return {
    enabled: !!x.enabled,
    workDays: wd.length ? wd : [...CAL_DEFAULTS.workDays],
    capacity: int(x.capacity, 1, 20, 1),
    blocked: [...new Set((Array.isArray(x.blocked) ? x.blocked : []).map(String).filter(isDate))].sort(),
    horizonDays: CAL_DEFAULTS.horizonDays,
  };
}

// czas zajęcia usługi w dniach (domyślnie 1)
export const serviceDays = (s) => int(s?.days, 1, 30, 1);
export function daysFor(serviceIds, services) {
  const sel = (services || []).filter((s) => (serviceIds || []).includes(s.id));
  return sel.length ? Math.max(...sel.map(serviceDays)) : 1;
}
export function jobDays(job, services) {
  const own = int(job?.days, 1, 30, 0);
  if (own) return own;
  return daysFor((job?.services || []).map((s) => s.serviceId), services);
}

export const isOpen = (iso, cal) => cal.workDays.includes(dow(iso)) && !cal.blocked.includes(iso);

// kolejne dni pracy zajęte przez zlecenie (pierwszy dzień liczy się zawsze – studio mogło umówić auto np. w niedzielę)
export function spanDays(start, n, cal) {
  const out = [];
  let d = start;
  for (let guard = 0; out.length < n && guard < 120; guard++) {
    if (!out.length || isOpen(d, cal)) out.push(d);
    d = addDaysISO(d, 1);
  }
  return out;
}

// liczba aut w studiu każdego dnia
export function loadMap(jobs, cal, services) {
  const load = {};
  for (const j of jobs || []) {
    if (!BLOCKING.includes(j?.status) || !isDate(j.date)) continue;
    for (const d of spanDays(j.date, jobDays(j, services), cal)) load[d] = (load[d] || 0) + 1;
  }
  return load;
}

// dane do kalendarza klienta (bez szczegółów zleceń): dni zajęte w zakresie + 30 dni zapasu na dłuższe usługi
export function availability({ jobs, settings, today }) {
  const cal = cleanCalendar(settings?.calendar);
  const from = addDaysISO(today, 1);
  const to = addDaysISO(today, cal.horizonDays);
  const load = loadMap(jobs, cal, settings?.services);
  const full = Object.keys(load).filter((d) => d >= from && d <= addDaysISO(to, 30) && load[d] >= cal.capacity).sort();
  const serviceDaysMap = Object.fromEntries((settings?.services || []).filter((s) => !s.hidden).map((s) => [s.id, serviceDays(s)]));
  return { enabled: cal.enabled, from, to, workDays: cal.workDays, blocked: cal.blocked.filter((d) => d >= from), full, serviceDays: serviceDaysMap };
}

// stan dnia w kalendarzu klienta
export function dayState(av, iso) {
  if (iso < av.from || iso > av.to) return 'out';
  if (!isOpen(iso, av)) return 'off';
  if (av.full.includes(iso)) return 'busy';
  return 'free';
}

// czy można oddać auto w dniu `start` na `n` dni pracy; zwraca zajęte dni i przewidywany dzień odbioru
export function canStart(av, start, n) {
  if (!isDate(start) || dayState(av, start) !== 'free') return { ok: false };
  const days = spanDays(start, n, av);
  if (days.some((d) => av.full.includes(d))) return { ok: false, days };
  return { ok: true, days, pickup: days[days.length - 1] };
}
