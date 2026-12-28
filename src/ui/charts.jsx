import React, { useEffect, useRef, useState } from 'react';

// Statuses that share a tone still need their own fill inside one bar.
const OWN = { Blocked: '#8c1d18', 'Due Soon': '#f18a59', Cancelled: '#d3d8e2' };
const fill = (p) => OWN[p.name] || COLOR[p.tone];
export const SERIES = ['var(--s1)', 'var(--s2)', 'var(--s3)'];
const COLOR = { green: 'var(--green-m)', blue: 'var(--blue-m)', amber: 'var(--amber-m)', red: 'var(--red-m)', grey: 'var(--grey-m)' };

function useWidth() {
  const ref = useRef(null); const [w, set] = useState(600);
  useEffect(() => { const o = new ResizeObserver(([e]) => set(Math.max(260, e.contentRect.width))); o.observe(ref.current); return () => o.disconnect(); }, []);
  return [ref, w];
}
const nice = (m) => { if (m <= 0) return 4; const p = 10 ** Math.floor(Math.log10(m)); const f = [1, 2, 4, 5, 8, 10].find((x) => x * p >= m); return f * p; };

/** One total split into parts. */
export function SegBar({ parts, onPick, label }) {
  const [ref, w] = useWidth();
  const list = parts.filter((p) => p.value > 0); const total = list.reduce((a, p) => a + p.value, 0);
  return <div ref={ref}><div className="seg" role="group" aria-label={label}>{list.map((p) => { const share = p.value / total; return <button key={p.name} className={['amber', 'grey'].includes(p.tone) ? 'dk' : ''} style={{ flex: `${p.value} 1 0`, background: fill(p) }} title={`${p.name}: ${p.value} (${Math.round(share * 100)}%)`} aria-label={`${p.name}: ${p.value}`} onClick={() => onPick?.(p.name)}>{share * w > 34 ? p.value : ''}</button>; })}</div>
    <div className="leg">{parts.map((p) => <button key={p.name} onClick={() => onPick?.(p.name)}><i style={{ background: fill(p) }} />{p.name}{p.value * 1 === 0 || (p.value / (total || 1)) * w <= 34 ? `: ${p.value}` : ''}</button>)}</div></div>;
}

export function Chart({ type = 'bar', categories, series, unit = '', target, height = 230, label }) {
  const [ref, w] = useWidth(); const [hi, setHi] = useState(null); const [table, setTable] = useState(false);
  const L = 38, R = type === 'line' ? 46 : 12, T = 20, B = 28, H = height;
  const max = nice(Math.max(...series.flatMap((s) => s.values), target?.value || 0) * 1.05);
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const band = (w - L - R) / categories.length;
  const cx = (i) => (type === 'line' ? L + (categories.length === 1 ? (w - L - R) / 2 : (i * (w - L - R)) / (categories.length - 1)) : L + band * (i + 0.5));
  const bw = Math.min(24, (band * 0.7) / series.length);
  const every = Math.ceil(categories.length / Math.max(2, Math.floor((w - L - R) / 58)));
  const show = (v) => `${v.toLocaleString('en-IN')}${unit}`;
  const ends = series.map((s) => y(s.values.at(-1)));
  const endOk = (i) => ends.every((e, j) => j === i || Math.abs(e - ends[i]) > 14 || (i < j));
  if (table) return <div><div className="tw"><table><thead><tr><th>Period</th>{series.map((s) => <th key={s.name} className="num">{s.name}</th>)}</tr></thead><tbody>{categories.map((c, i) => <tr key={c}><td>{c}</td>{series.map((s) => <td key={s.name} className="num">{show(s.values[i])}</td>)}</tr>)}{target && <tr><td>{target.label}</td><td className="num" colSpan={series.length}>{show(target.value)}</td></tr>}</tbody></table></div><button className="lk sm" onClick={() => setTable(false)}>Show chart</button></div>;
  return <div className="chart" ref={ref}>
    <svg height={H} role="img" aria-label={label} viewBox={`0 0 ${w} ${H}`} onMouseLeave={() => setHi(null)}>
      {[0, 0.25, 0.5, 0.75, 1].map((k) => <g key={k}><line x1={L} x2={w - R} y1={y(max * k)} y2={y(max * k)} stroke={k ? 'var(--line2)' : '#c2c8d6'} /><text x={L - 7} y={y(max * k) + 4} textAnchor="end">{+(max * k).toFixed(1)}</text></g>)}
      {categories.map((c, i) => (i % every === 0 ? <text key={c} x={cx(i)} y={H - 8} textAnchor={type === 'line' && i === categories.length - 1 ? 'end' : 'middle'}>{c}</text> : null))}
      {type === 'bar' && categories.map((c, i) => series.map((s, j) => { const x = cx(i) - (bw * series.length + 2 * (series.length - 1)) / 2 + j * (bw + 2); const v = s.values[i]; const h = Math.max(0, y(0) - y(v)); const r = Math.min(4, h); return <g key={s.name + c}><path d={`M${x},${y(0)}V${y(v) + r}q0,${-r} ${r},${-r}h${bw - 2 * r}q${r},0 ${r},${r}V${y(0)}z`} fill={SERIES[j]} opacity={hi === null || hi === i ? 1 : 0.45} />{categories.length * series.length <= 8 && <text className="v" x={x + bw / 2} y={y(v) - 6} textAnchor="middle">{show(v)}</text>}</g>; }))}
      {type === 'line' && hi !== null && <line x1={cx(hi)} x2={cx(hi)} y1={T} y2={H - B} stroke="#c2c8d6" />}
      {type === 'line' && series.map((s, j) => <g key={s.name}><polyline points={s.values.map((v, i) => `${cx(i)},${y(v)}`).join(' ')} fill="none" stroke={SERIES[j]} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />{s.values.map((v, i) => (i === hi || i === s.values.length - 1 ? <circle key={i} cx={cx(i)} cy={y(v)} r="4" fill={SERIES[j]} stroke="#fff" strokeWidth="2" /> : null))}{endOk(j) && <text className="v" x={cx(s.values.length - 1) + 9} y={ends[j] + 4}>{show(s.values.at(-1))}</text>}</g>)}
      {target && <g><line x1={L} x2={w - R} y1={y(target.value)} y2={y(target.value)} stroke="var(--ink2)" strokeWidth="1.5" strokeDasharray="6 4" /><text x={L + 6} y={y(target.value) - 6}>{target.label}: {show(target.value)}</text></g>}
      {categories.map((c, i) => <rect key={c} x={cx(i) - (type === 'line' ? (w - L - R) / Math.max(1, categories.length - 1) / 2 : band / 2)} width={type === 'line' ? (w - L - R) / Math.max(1, categories.length - 1) : band} y={T} height={H - T - B} fill="transparent" onMouseEnter={() => setHi(i)} />)}
    </svg>
    {hi !== null && <div className="tip" style={{ left: Math.min(w - 80, Math.max(80, cx(hi))), top: Math.min(...series.map((s) => y(s.values[hi]))) - 12 }}><b>{categories[hi]}</b>{series.map((s, j) => <div key={s.name}><i style={{ background: SERIES[j] }} />{s.name}: {show(s.values[hi])}</div>)}</div>}
    <div className="row between"><div className="leg" style={{ marginTop: 6 }}>{series.length > 1 && series.map((s, j) => <span key={s.name}><i style={{ background: SERIES[j] }} />{s.name}</span>)}</div><button className="lk sm" onClick={() => setTable(true)}>Show as table</button></div>
  </div>;
}
