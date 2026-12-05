// Wstępne wypełnienie formularza rezerwacji z linku, np. ze strony studia (konfigurator wyceny):
//   detaildesk.pl/arc-detailing?uslugi=one-step,ceramika&auto=suv&marka=Audi&model=A4&uwagi=...
// Przyjmuje tylko usługi widoczne w cenniku studia i istniejące wielkości/stany lakieru; teksty są przycinane.
const clip = (v, n) => String(v || '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

export function prefillFromQuery(search, cfg) {
  const q = new URLSearchParams(search || '');
  const out = {};
  if (!cfg) return out;
  const visible = new Set((cfg.services || []).filter((s) => !s.hidden).map((s) => s.id));
  const ids = [...new Set(String(q.get('uslugi') || '').split(',').map((s) => s.trim()).filter(Boolean))].filter((id) => visible.has(id)).slice(0, 12);
  if (ids.length) out.serviceIds = ids;
  const size = q.get('auto');
  if (size && (cfg.sizes || []).some((s) => s.id === size)) out.sizeId = size;
  const paint = q.get('lakier');
  if (paint && (cfg.paints || []).some((p) => p.id === paint)) out.paintId = paint;
  const make = clip(q.get('marka'), 40), model = clip(q.get('model'), 40), note = clip(q.get('uwagi'), 500);
  if (make) out.make = make;
  if (model) out.model = model;
  if (note) out.note = note;
  const day = String(q.get('data') || '');
  if (/^\d{4}-\d{2}-\d{2}$/.test(day)) out.slots = [{ date: day, time: '' }];
  return out;
}
