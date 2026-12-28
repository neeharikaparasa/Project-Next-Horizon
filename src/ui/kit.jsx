import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { tone } from '../lib/model.js';

export const UI = createContext({});
export const useUI = () => useContext(UI);
export const go = (path) => { window.location.hash = path; };

const P = {
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', flask: 'M9 3h6M10 3v6l-5.5 9A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3L14 9V3M7.5 15h9', check: 'M4 12l5 5L20 6', scale: 'M4 20V10M10 20V4M16 20v-8M21 20H3', chart: 'M4 19V5M4 19h16M8 15l4-5 3 3 5-7',
  chat: 'M4 5h16v11H9l-5 4z', doc: 'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4', search: 'M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14zM20 20l-4-4', bell: 'M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 21h4', plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6L6 18', down: 'M12 4v11M7 11l5 5 5-5M5 20h14', data: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
};
export const Icon = ({ n, s = 17 }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;
export const Badge = ({ children }) => (children ? <span className={`badge ${tone(children)}`}>{children}</span> : <NA />);
export const NA = ({ children = 'Not Available' }) => <span className="na">{children}</span>;
export const Val = ({ v, tbc }) => (v ? <>{v}</> : <NA>{tbc ? 'To Be Confirmed' : 'Not Available'}</NA>);
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export const Card = ({ title, action, children, flush, id }) => <section className={`card${flush ? ' flush' : ''}`} id={id}>{(title || action) && <header><h2>{title}</h2>{action}</header>}{children}</section>;
export const Head = ({ title, sub, children }) => <div className="head"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div>{children && <div className="row">{children}</div>}</div>;
export function Stats({ items }) {
  return <div className="stats">{items.filter(Boolean).map((s) => { const C = s.href ? 'a' : s.onClick ? 'button' : 'div'; return <C key={s.label} className={`stat ${s.value ? s.tone || '' : ''}${s.on ? ' on' : ''}`} href={s.href ? '#' + s.href : undefined} onClick={s.onClick} aria-pressed={s.onClick ? !!s.on : undefined}><b>{s.value}</b><span>{s.label}</span></C>; })}</div>;
}
export const Tabs = ({ value, onChange, items }) => <div className="tabs" role="tablist">{items.map(([k, l]) => <button key={k} role="tab" aria-selected={k === value} className={k === value ? 'on' : ''} onClick={() => onChange(k)}>{l}</button>)}</div>;
export const Select = ({ value, onChange, options, all, label, ...p }) => <select aria-label={label || all} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...p}>{all && <option value="">{all}</option>}{options.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}</select>;

function useDialog(onClose) {
  const ref = useRef(null);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const before = document.activeElement;
    ref.current?.focus();
    const k = (e) => {
      const all = document.querySelectorAll('[role=dialog]');
      if (all[all.length - 1] !== ref.current) return;
      if (e.key === 'Escape') close.current();
      if (e.key === 'Tab') {
        const f = [...ref.current.querySelectorAll('button,input,select,textarea,a[href]')].filter((x) => !x.disabled);
        if (!f.length) return;
        if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === ref.current)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      }
    };
    document.addEventListener('keydown', k);
    return () => { document.removeEventListener('keydown', k); before?.focus?.(); };
  }, []);
  return ref;
}
export function Dialog({ title, onClose, children, side }) {
  const ref = useDialog(onClose);
  return <div className={`veil${side ? '' : ' mid'}`} onMouseDown={(e) => e.target === e.currentTarget && onClose()}><div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={side ? 'drawer' : 'modal'} style={{ outline: 0 }}>
    <div className="row between" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><h2 style={{ fontSize: '1.2rem' }}>{title}</h2><button className="btn ic" aria-label="Close" onClick={onClose}><Icon n="x" s={15} /></button></div>{children}</div></div>;
}

/** Text field that saves when you leave it. */
export function LiveText({ value, onSave, area, ...p }) {
  const [v, set] = useState(value || '');
  useEffect(() => set(value || ''), [value]);
  const C = area ? 'textarea' : 'input';
  return <C value={v} onChange={(e) => set(e.target.value)} onBlur={() => v.trim() !== (value || '') && onSave(v.trim())} {...p} />;
}
export function Source({ s, meetingId, date, approval, origin }) {
  return <div className="sm mut">
    {s?.excerpt && <div className="quote" style={{ marginBottom: 6 }}>{s.excerpt}</div>}
    <div className="row" style={{ gap: 12 }}>{meetingId ? <a className="lk" href={`#/meetings/${meetingId}`}>Open meeting{date ? ` of ${date}` : ''}</a> : null}<span>{s?.file || 'Entered by hand'}{s?.ts ? `, at ${s.ts}` : ''}</span>{origin && <span>{origin}</span>}{approval && <span>{approval === 'Approved' ? 'Approved' : 'Imported, not yet reviewed'}</span>}</div>
  </div>;
}
