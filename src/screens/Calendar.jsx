import { useState } from 'react';
import Icon from '../components/Icon.jsx';
import { Empty, Header, JobCard } from '../components/ui.jsx';
import { useData, useUI } from '../store.jsx';
import DayCalendar, { Legend } from '../components/DayCalendar.jsx';
import { cleanCalendar, isOpen, loadMap } from '../lib/availability.js';
import { go } from '../router.js';
import { addDays, fmtDate, fmtDayLong, relDayLabel, todayISO } from '../lib/dates.js';

export default function Calendar() {
  const { data, api } = useData();
  const ui = useUI();
  const [past, setPast] = useState(false);
  const [tab, setTab] = useState('list');
  const today = todayISO();
  const carById = Object.fromEntries(data.cars.map((c) => [c.id, c]));

  const jobs = data.jobs
    .filter((j) => j.status !== 'anulowane' && (past ? j.date < today : j.date >= today))
    .sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')) * (past ? -1 : 1));

  const groups = [];
  for (const j of jobs) {
    const g = groups[groups.length - 1];
    if (g && g.date === j.date) g.jobs.push(j);
    else groups.push({ date: j.date, jobs: [j] });
  }

  return (
    <div className="screen">
      <Header
        title="Kalendarz"
        sub="Zlecenia według dni"
        right={
          <button className="icon-btn gold" aria-label="Nowe zlecenie" onClick={() => go(`/job/new?date=${today}`)}>
            <Icon name="plus" size={24} />
          </button>
        }
      />
      <div className="tabs-inline">
        <button className={tab === 'list' && !past ? 'on' : ''} onClick={() => { setTab('list'); setPast(false); }}>Nadchodzące</button>
        <button className={tab === 'list' && past ? 'on' : ''} onClick={() => { setTab('list'); setPast(true); }}>Minione</button>
        <button className={tab === 'av' ? 'on' : ''} onClick={() => setTab('av')}>Dostępność</button>
      </div>

      {tab === 'av' && <Availability data={data} api={api} ui={ui} today={today} />}
      {tab === 'list' && (
      <>

      {groups.length === 0 && (
        <Empty icon="calendar">{past ? 'Brak minionych zleceń.' : 'Brak zaplanowanych zleceń. Dodaj zlecenie przyciskiem +.'}</Empty>
      )}

      {groups.map((g) => (
        <div key={g.date} className="day-group">
          <div className="day-head">
            <span className={g.date === today ? 'gold' : ''}>{relDayLabel(g.date) || fmtDayLong(g.date)}</span>
            <span className="muted small">{relDayLabel(g.date) ? fmtDayLong(g.date) + ' · ' : ''}{fmtDate(g.date)}</span>
          </div>
          {g.jobs.map((j) => (
            <JobCard key={j.id} job={j} car={carById[j.carId]} />
          ))}
        </div>
      ))}

      <button className="btn block" style={{ marginTop: 16 }} onClick={() => go(`/job/new?date=${today}`)}>
        <Icon name="plus" /> Nowe zlecenie
      </button>
      </>
      )}
    </div>
  );
}

// Dostępność: zajętość wg zleceń (zapytania też blokują), stuknięcie w dzień = zablokuj / odblokuj
function Availability({ data, api, ui, today }) {
  const cal = cleanCalendar(data.settings.calendar);
  const load = loadMap(data.jobs, cal, data.settings.services);
  const state = (d) => {
    if (cal.blocked.includes(d)) return 'blocked';
    if (!isOpen(d, cal)) return 'off';
    const n = load[d] || 0;
    return n >= cal.capacity ? 'busy' : n > 0 ? 'part' : 'free';
  };
  const toggle = (d) =>
    ui.run('Zapisuję…', async () => {
      const blocked = cal.blocked.includes(d) ? cal.blocked.filter((x) => x !== d) : [...cal.blocked, d].sort();
      await api.saveSettings({ ...data.settings, calendar: { ...cal, blocked } });
      ui.toast(blocked.includes(d) ? `Zablokowano ${fmtDate(d)}` : `Odblokowano ${fmtDate(d)}`);
    });
  return (
    <div>
      {!cal.enabled && (
        <div className="card small" style={{ marginBottom: 12 }}>
          Kalendarz w formularzu rezerwacji jest wyłączony – klienci proponują terminy sami. Włączysz go w <a className="gold" href="#/settings">Ustawieniach → Kalendarz dostępności</a>.
        </div>
      )}
      <div className="small muted" style={{ marginBottom: 10 }}>Stuknij dzień, żeby go zablokować (urlop, inne zajęcia) albo odblokować. Zajętość liczymy ze zleceń i nowych zapytań.</div>
      <DayCalendar from={today} to={addDays(today, cal.horizonDays)} state={state} pickable={(d) => d >= today} onPick={toggle} label="Dostępność studia" />
      <Legend owner />
    </div>
  );
}
