// Kalendarz dzienny (2 miesiące): wolne dni na złoto, zajęte na szaro. Używany w formularzu klienta i w aplikacji studia.
import { useState } from 'react';
import Icon from './Icon.jsx';

const MONTHS = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
const HEAD = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'];
const pad = (n) => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

// state(iso) → 'free' | 'part' | 'busy' | 'off' | 'blocked' | 'out'; pickable(iso) → bool
export default function DayCalendar({ from, to, state, pickable, selected = [], pickup, onPick, label = 'Kalendarz dostępności' }) {
  const start = new Date(from + 'T12:00:00');
  const end = new Date(to + 'T12:00:00');
  const months = [];
  for (let y = start.getFullYear(), m = start.getMonth(); y < end.getFullYear() || (y === end.getFullYear() && m <= end.getMonth()); m === 11 ? ((m = 0), y++) : m++) months.push([y, m]);
  const [page, setPage] = useState(0);
  const sel = new Set(selected);
  const shown = months.slice(page, page + 1);
  return (
    <div className="daycal" aria-label={label}>
      {shown.map(([y, m]) => {
        const first = (new Date(y, m, 1).getDay() + 6) % 7;
        const count = new Date(y, m + 1, 0).getDate();
        const cells = [...Array(first).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
        return (
          <div key={`${y}-${m}`} className="daycal-month">
            <div className="daycal-head">
              <button type="button" className="icon-btn" aria-label="Poprzedni miesiąc" disabled={page === 0} onClick={() => setPage(page - 1)}><Icon name="back" size={18} /></button>
              <b>{MONTHS[m]} {y}</b>
              <button type="button" className="icon-btn" aria-label="Następny miesiąc" disabled={page >= months.length - 1} onClick={() => setPage(page + 1)}><Icon name="chevron" size={18} /></button>
            </div>
            <div className="daycal-grid">
              {HEAD.map((h) => <span key={h} className="daycal-dow">{h}</span>)}
              {cells.map((d, i) => {
                if (!d) return <span key={'e' + i} />;
                const day = iso(y, m, d);
                const st = state(day);
                const can = pickable(day);
                const cls = ['dc', `dc-${st}`, sel.has(day) ? 'dc-sel' : '', day === pickup ? 'dc-pick' : '', sel.has(day) && day === selected[0] ? 'dc-first' : ''].join(' ');
                return (
                  <button key={day} type="button" className={cls} disabled={!can} aria-pressed={sel.has(day)} aria-label={`${d} ${MONTHS[m].toLowerCase()}: ${{ free: 'wolny', part: 'częściowo zajęty', busy: 'zajęty', off: 'nieczynne', blocked: 'zablokowany', out: 'poza zakresem' }[st]}`} onClick={() => onPick(day)}>
                    {d}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function Legend({ owner }) {
  return (
    <div className="daycal-legend small muted">
      <span><i className="dc-free" /> wolny</span>
      {owner && <span><i className="dc-part" /> częściowo</span>}
      <span><i className="dc-busy" /> zajęty</span>
      {owner && <span><i className="dc-blocked" /> zablokowany</span>}
      <span><i className="dc-off" /> nieczynne</span>
    </div>
  );
}
