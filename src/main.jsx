import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import { StoreProvider, useStore } from './lib/store.jsx';
import * as M from './lib/model.js';
import { fmt, fmtLong, today } from './lib/dates.js';
import { emptyDb } from './lib/approvals.js';
import { Icon, UI, go } from './ui/kit.jsx';
import { saveBlob } from './lib/save.js';
import { NewTask, TaskDrawer } from './ui/tasks.jsx';
import Home from './views/Home.jsx';
import { ExperimentDetail, Experiments } from './views/Experiments.jsx';
import Actionables from './views/Actionables.jsx';
import { ScaleDetail, Scaleup } from './views/Scaleup.jsx';
import Results from './views/Results.jsx';
import { MeetingDetail, Meetings } from './views/Meetings.jsx';
import Reports from './views/Reports.jsx';
import Review from './views/Review.jsx';

const NAV = [
  ['/', 'home', 'Home'],
  ['/experiments', 'flask', 'Experiments', [['/experiments/phase/Phase 1', 'Phase 1'], ['/experiments/phase/Phase 2', 'Phase 2'], ['/experiments/phase/Next Set', 'Next Set of Experiments']]],
  ['/actionables', 'check', 'Actionables', [['/actionables/daily', 'My Daily Tasks'], ['/actionables/weeks', 'Week-wise'], ['/actionables/owners', 'Owner-wise'], ['/actionables/experiments', 'Experiment-wise']]],
  ['/scaleup', 'scale', 'Scale-up Planned Projects'],
  ['/results', 'chart', 'Results & Insights'],
  ['/meetings', 'chat', 'Meeting Updates'],
  ['/reports', 'doc', 'Reports'],
  ['/review', 'shield', 'Review & Approvals'],
];
const useHash = () => { const get = () => decodeURIComponent(window.location.hash.slice(1)) || '/'; const [h, set] = useState(get); useEffect(() => { const f = () => { set(get()); window.scrollTo(0, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []); return h; };
function useOutside(close) { const ref = useRef(null); const c = useRef(close); c.current = close; useEffect(() => { const f = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !ref.current?.contains(e.target)) c.current(); }; document.addEventListener('mousedown', f); document.addEventListener('keydown', f); return () => { document.removeEventListener('mousedown', f); document.removeEventListener('keydown', f); }; }, []); return ref; }

function Search({ openTask }) {
  const { db } = useStore(); const [q, setQ] = useState(''); const ref = useOutside(() => setQ(''));
  const s = q.trim().toLowerCase();
  const ex = s ? db.experiments.filter((e) => `${e.id} ${e.name} ${e.owner} ${e.objective || ''}`.toLowerCase().includes(s)).slice(0, 6) : [];
  const ac = s ? db.actionables.filter((a) => `${a.id} ${a.title} ${a.owner}`.toLowerCase().includes(s)).slice(0, 8) : [];
  return <div className="search" ref={ref}><Icon n="search" s={16} /><input type="search" placeholder="Search experiments and actionables" aria-label="Search experiments and actionables" value={q} onChange={(e) => setQ(e.target.value)} />
    {s && <div className="pop">{!ex.length && !ac.length && <div className="empty">Nothing matches "{q}".</div>}{ex.length > 0 && <div className="hd">Experiments</div>}{ex.map((e) => <button className="it" key={e.id} onClick={() => { go(`/experiments/${e.id}`); setQ(''); }}>{e.name}<div className="sm mut">{e.id}, {e.owner || 'No owner'}</div></button>)}{ac.length > 0 && <div className="hd">Actionables</div>}{ac.map((a) => <button className="it" key={a.id} onClick={() => { openTask(a.id); setQ(''); }}>{a.title}<div className="sm mut">{a.id}, {a.owner || 'No owner'}, {a.status}</div></button>)}</div>}</div>;
}
function Reminders({ openTask }) {
  const { db, t } = useStore(); const [on, set] = useState(false); const ref = useOutside(() => set(false));
  const due = db.actionables.filter((a) => M.isDueWithin(a, t, M.DUE_SOON_DAYS)), od = M.sortTasks(db.actionables.filter((a) => M.isOverdue(a, t)), 'due', t).reverse();
  const fu = db.followups.filter((f) => f.status === 'Open' && f.due <= t), pr = M.openProposals(db), ms = M.upcoming(db, t).slice(0, 4), st = db.actionables.filter((a) => M.isStale(a, t)).length;
  const n = due.length + fu.length + od.length;
  return <div style={{ position: 'relative' }} ref={ref}><button className="btn ic" aria-label={`Reminders, ${n} items`} aria-expanded={on} onClick={() => set(!on)}><Icon n="bell" />{n > 0 && <span className="dot">{n}</span>}</button>
    {on && <div className="pop right">{fu.length > 0 && <><div className="hd">Your follow-ups</div>{fu.map((f) => <a className="it" key={f.id} href="#/actionables/daily" onClick={() => set(false)}>{f.text}<div className="sm mut">{fmt(f.due)}</div></a>)}</>}
      {due.length > 0 && <><div className="hd">Due soon</div>{due.map((a) => <button className="it" key={a.id} onClick={() => { openTask(a.id); set(false); }}>{a.title}<div className="sm mut">{a.owner || 'No owner'}, due {fmt(a.due)}</div></button>)}</>}
      {od.length > 0 && <><div className="hd">Overdue ({od.length})</div>{od.slice(0, 5).map((a) => <button className="it" key={a.id} onClick={() => { openTask(a.id); set(false); }}>{a.title}<div className="sm mut">{a.owner || 'No owner'}, was due {fmt(a.due)}</div></button>)}</>}
      {ms.length > 0 && <><div className="hd">Upcoming milestones</div>{ms.map((m, i) => <div className="it" style={{ padding: '9px 14px' }} key={i}>{m.text}<div className="sm mut">{fmt(m.date)}</div></div>)}</>}
      <a className="it" href="#/review" onClick={() => set(false)}>{pr.length} changes waiting for your approval</a><a className="it" href="#/actionables/daily" onClick={() => set(false)}>{st} open tasks without a recent update</a></div>}</div>;
}
function DataMenu() {
  const { db, load, say, local } = useStore(); const [on, set] = useState(false); const ref = useOutside(() => set(false)); const file = useRef(null);
  const read = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (window.confirm(`Replace the current data with "${f.name}"? Save a copy first if you are not sure.`)) load(d, 'Data file opened'); } catch (x) { say(`This file could not be opened: ${x.message}`, true); } };
  return <div style={{ position: 'relative' }} ref={ref}><button className="btn" aria-expanded={on} onClick={() => set(!on)}><Icon n="data" s={15} />Data</button><input ref={file} type="file" accept=".json" hidden onChange={read} />
    {on && <div className="pop right"><button className="it" onClick={() => { saveBlob(new Blob([JSON.stringify(db)], { type: 'application/json' }), `project-next-horizon-${today()}.pnh.json`); set(false); }}>Save a copy of all data</button><button className="it" onClick={() => { set(false); file.current.click(); }}>Open a data file</button><p className="sm mut" style={{ padding: '10px 14px' }}>{local ? 'Changes are saved to a private file on this computer. A backup is kept each day.' : 'Changes are saved only in this browser. Save a copy regularly, and to move to another computer.'}</p></div>}</div>;
}
function Start() {
  const { load, say } = useStore(); const file = useRef(null);
  return <div className="start"><h1>Project Next Horizon</h1><p className="mut">Open your project data file to begin. It stays in this browser and is not uploaded.</p><input ref={file} type="file" accept=".json" hidden onChange={async (e) => { const f = e.target.files[0]; if (!f) return; try { load(JSON.parse(await f.text()), 'Data file opened'); } catch (x) { say(`This file could not be opened: ${x.message}`, true); } }} /><div className="row"><button className="btn pri" onClick={() => file.current.click()}>Open data file</button><button className="btn" onClick={() => load(emptyDb(), 'Empty project created')}>Start an empty project</button></div></div>;
}

function Shell() {
  const { db, state, toast, t } = useStore(); const path = useHash(); const [task, openTask] = useState(null); const [adding, setAdding] = useState(null);
  const ui = useMemo(() => ({ openTask, newTask: (i) => setAdding(i || {}), follow: (l) => { if (l?.startsWith('task:')) openTask(l.slice(5)); else if (l) go(l); } }), []);
  const msg = toast && <div className={`toast${toast.bad ? ' bad' : ''}`} role="status">{toast.text}</div>;
  if (state === 'loading') return <div className="empty">Loading...</div>;
  if (!db) return <><Start />{msg}</>;
  const s = path.split('/').filter(Boolean);
  const view = !s.length ? <Home /> : s[0] === 'experiments' ? (s[1] && s[1] !== 'phase' ? <ExperimentDetail key={s[1]} id={s[1]} /> : <Experiments key={path} phase={s[2] || ''} init={s[1] === 'phase' ? s[3] : ''} />)
    : s[0] === 'actionables' ? <Actionables key={path} view={s[1] || 'all'} arg={s[2]} /> : s[0] === 'scaleup' ? (s[1] ? <ScaleDetail id={s[1]} /> : <Scaleup />) : s[0] === 'results' ? <Results /> : s[0] === 'meetings' ? (s[1] ? <MeetingDetail key={s[1]} id={s[1]} /> : <Meetings />) : s[0] === 'reports' ? <Reports /> : s[0] === 'review' ? <Review /> : <div className="empty">Page not found.</div>;
  const pend = M.openProposals(db).length;
  return <UI.Provider value={ui}><div className="app"><nav className="side" aria-label="Main"><div className="brand"><svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#3d5bd9" /><path d="M6 21h20M10 21a6 6 0 0 1 12 0" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" /></svg>Project Next Horizon</div>
    {NAV.map(([p, i, l, sub]) => <React.Fragment key={p}><a href={'#' + p} className={path === p || (p !== '/' && !sub && path.startsWith(p + '/')) ? 'on' : ''} aria-current={path === p ? 'page' : undefined}><Icon n={i} />{l}{p === '/review' && pend > 0 && <span className="n">{pend}</span>}</a>{sub?.map(([q, m]) => <a key={q} className={`sub${path === q || path.startsWith(q + '/') ? ' on' : ''}`} href={'#' + encodeURI(q)}>{m}</a>)}</React.Fragment>)}</nav>
    <div style={{ minWidth: 0 }}><header className="top"><Search openTask={openTask} /><span className="mut nw" style={{ marginLeft: 'auto' }}>{fmtLong(t)}</span><button className="btn pri" onClick={() => setAdding({})}><Icon n="plus" s={15} />New actionable</button><Reminders openTask={openTask} /><DataMenu /></header><main className="main">{view}</main></div></div>
    {task && <TaskDrawer key={task} id={task} onClose={() => openTask(null)} />}{adding && <NewTask init={adding} onClose={() => setAdding(null)} />}{msg}</UI.Provider>;
}
createRoot(document.getElementById('root')).render(<StoreProvider><Shell /></StoreProvider>);
