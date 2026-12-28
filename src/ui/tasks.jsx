import React, { useMemo, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import * as M from '../lib/model.js';
import { fmt, today } from '../lib/dates.js';
import { Badge, Dialog, Empty, LiveText, NA, Select, Source, useUI } from './kit.jsx';

export const expOptions = (db) => db.experiments.map((e) => [e.id, `${e.id} ${e.name}`]);
export const names = (db) => [...new Set([...db.members.map((m) => m.name), ...db.actionables.map((a) => a.owner).filter(Boolean)])].sort();
export const Due = ({ a, t }) => (a.due ? <span className="nw" style={M.isOverdue(a, t) ? { color: 'var(--red)', fontWeight: 570 } : null}>{fmt(a.due)}</span> : <NA>To Be Confirmed</NA>);

export function TaskTable({ tasks, hide = [], empty = 'No tasks here.', limit = 60 }) {
  const { db, t, updateTask } = useStore(); const { openTask } = useUI(); const [n, setN] = useState(limit);
  if (!tasks.length) return <Empty>{empty}</Empty>;
  const has = (c) => !hide.includes(c);
  return <><div className="tw"><table><thead><tr><th>Action item</th>{has('experiment') && <th>Experiment</th>}{has('owner') && <th>Owner</th>}<th>Due</th><th>Priority</th><th>Status</th>{has('update') && <th>Latest update</th>}</tr></thead><tbody>
    {tasks.slice(0, n).map((a) => <tr key={a.id} className="c" onClick={() => openTask(a.id)}>
      <td className="wide"><button className="lk ink" onClick={(e) => { e.stopPropagation(); openTask(a.id); }}>{a.title}</button><div className="sm mut">{a.id}</div></td>
      {has('experiment') && <td className="sm" style={{ minWidth: 150 }}>{M.expName(db, a.experimentId)}</td>}
      {has('owner') && <td className="nw">{a.owner || <NA>To Be Confirmed</NA>}</td>}
      <td><Due a={a} t={t} /></td>
      <td onClick={(e) => e.stopPropagation()}><Select label={`Priority of ${a.id}`} value={a.priority} onChange={(v) => updateTask(a.id, { priority: v || null })} all="Not set" options={M.PRIORITIES} /></td>
      <td><Badge>{M.shownStatus(a, t)}</Badge></td>
      {has('update') && <td className="sm" style={{ minWidth: 190 }}>{a.latestUpdate === a.title ? 'Raised again' : a.latestUpdate}<div className="mut">{fmt(a.latestUpdateDate)}</div></td>}
    </tr>)}</tbody></table></div>{tasks.length > n && <div style={{ padding: 14 }}><button className="btn" onClick={() => setN(n + 100)}>Show more ({tasks.length - n} left)</button></div>}</>;
}

export function useTaskFilter(tasks, init = {}) {
  const { db, t } = useStore();
  const [f, set] = useState({ q: '', phase: '', owner: '', status: '', exp: '', store: '', from: '', to: '', sort: 'due', ...init });
  const up = (k) => (v) => set((x) => ({ ...x, [k]: v }));
  const list = useMemo(() => {
    const q = f.q.toLowerCase();
    return M.sortTasks(tasks.filter((a) => (!q || `${a.id} ${a.title} ${a.latestUpdate} ${a.owner} ${M.expName(db, a.experimentId)}`.toLowerCase().includes(q))
      && (!f.phase || M.phaseOf(db, a) === f.phase) && (!f.owner || (f.owner === '-' ? !a.owner : a.owner === f.owner)) && (!f.exp || a.experimentId === f.exp)
      && (!f.status || (f.status === 'Open' ? M.isOpen(a) : M.shownStatus(a, t) === f.status)) && (!f.store || M.experimentById(db, a.experimentId)?.stores.includes(f.store))
      && (!f.from || a.meetingDate >= f.from) && (!f.to || a.meetingDate <= f.to)), f.sort, t);
  }, [tasks, f, db, t]);
  const stores = [...new Set(db.experiments.flatMap((e) => e.stores))].sort();
  const bar = <div className="row"><input type="search" placeholder="Search tasks" aria-label="Search tasks" value={f.q} onChange={(e) => up('q')(e.target.value)} />
    <Select all="All statuses" value={f.status} onChange={up('status')} options={['Open', ...M.TASK_SHOWN]} /><Select all="All owners" value={f.owner} onChange={up('owner')} options={[['-', 'No owner'], ...names(db).map((n) => [n, n])]} />
    <Select all="All phases" value={f.phase} onChange={up('phase')} options={[...M.PHASES, 'Project level']} /><Select all="All experiments" value={f.exp} onChange={up('exp')} options={expOptions(db)} /><Select all="All stores" value={f.store} onChange={up('store')} options={stores} />
    <label className="row sm mut">Raised from <input type="date" value={f.from} onChange={(e) => up('from')(e.target.value)} /></label><label className="row sm mut">to <input type="date" value={f.to} onChange={(e) => up('to')(e.target.value)} /></label>
    <Select label="Sort by" value={f.sort} onChange={up('sort')} options={[['due', 'Sort: due date'], ['priority', 'Sort: priority'], ['recent', 'Sort: latest update'], ['status', 'Sort: status'], ['owner', 'Sort: owner']]} /></div>;
  return [list, bar, f, set];
}

const FIELD = { title: 'Action item', owner: 'Owner', due: 'Due date', status: 'Status', priority: 'Priority', latestUpdate: 'Update', experimentId: 'Experiment', completedDate: 'Completed', description: 'Description', dependencies: 'Dependencies', supporting: 'Supporting members', text: 'Text', outcome: 'Outcome', stores: 'Pilot stores', businessApproval: 'Business approval', stage: 'Stage', name: 'Name', resolution: 'Resolution', scaleupId: 'Scale-up project', objective: 'Objective', lastRaised: 'Last raised', resolvedDate: 'Resolved', actualStart: 'Actual start', plannedStart: 'Planned start', expectedEnd: 'Expected completion', actualEnd: 'Actual completion', progress: 'Progress %', targetEnd: 'Target completion', plannedStores: 'Planned stores', phase: 'Phase', metric: 'Measure', value: 'Result', date: 'Date', summary: 'Summary', supportingTeam: 'Supporting team', latestUpdateDate: 'Update date' };
export const fieldName = (k) => FIELD[k] || k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());
export const show = (v) => (v === null || v === undefined || v === '' ? 'Not set' : Array.isArray(v) ? v.join(', ') || 'Not set' : /^\d{4}-\d{2}-\d{2}$/.test(v) ? fmt(v) : String(v));
export function History({ items, skip = ['latestUpdateDate', 'completedDate', 'lastRaised'] }) {
  const l = (items || []).filter((h) => !skip.includes(h.field)).slice().reverse();
  if (!l.length) return <p className="mut sm">No changes recorded yet.</p>;
  return <div className="list">{l.map((h, i) => <div className="li sm" key={i}><div><b>{fieldName(h.field)}</b><div>{h.field === 'latestUpdate' || h.field === 'title' ? show(h.to) : <>{show(h.from)} → {show(h.to)}</>}</div></div><div className="mut nw" style={{ textAlign: 'right' }}>{fmt(h.date)}<br />{h.by}</div></div>)}</div>;
}

export function TaskDrawer({ id, onClose }) {
  const { db, t, updateTask, note, add } = useStore(); const [n, setN] = useState(''); const [fu, setFu] = useState(false);
  const a = db.actionables.find((x) => x.id === id);
  if (!a) return null;
  const set = (k) => (v) => updateTask(id, { [k]: v || null }, 'Saved');
  return <Dialog side title={a.title} onClose={onClose}>
    <div className="row"><Badge>{M.shownStatus(a, t)}</Badge><span className="tag">{a.id}</span>{a.experimentId ? <a className="lk" href={`#/experiments/${a.experimentId}`} onClick={onClose}>{M.expName(db, a.experimentId)}</a> : <span className="mut">Project level</span>}{a.scaleupId && <a className="tag" href={`#/scaleup/${a.scaleupId}`} onClick={onClose}>Scale-up</a>}</div>
    <div className="row">{M.isOpen(a) ? <button className="btn ok" onClick={() => updateTask(id, { status: 'Completed' }, 'Marked completed')}>Mark completed</button> : <button className="btn" onClick={() => updateTask(id, { status: 'In Progress' }, 'Reopened')}>Reopen</button>}<button className="btn" onClick={() => setFu(true)}>Remind me to follow up</button></div>
    <div className="form">
      <label className="f w">Action item<LiveText area value={a.title} onSave={(v) => v && updateTask(id, { title: v }, 'Saved')} /></label>
      <label className="f">Status<Select value={a.status} onChange={set('status')} options={M.TASK_STATUS} /></label>
      <label className="f">Owner<Select all="To Be Confirmed" value={a.owner} onChange={(v) => updateTask(id, { owner: v }, 'Saved')} options={names(db)} /></label>
      <label className="f">Due date<input type="date" value={a.due || ''} onChange={(e) => set('due')(e.target.value)} /></label>
      <label className="f">Priority<Select all="Not set" value={a.priority} onChange={set('priority')} options={M.PRIORITIES} /></label>
      <label className="f w">Experiment<Select all="Project level" value={a.experimentId} onChange={set('experimentId')} options={expOptions(db)} /></label>
      <label className="f w">Supporting members, separated by commas<LiveText value={(a.supporting || []).join(', ')} onSave={(v) => updateTask(id, { supporting: M.splitOwners(v) }, 'Saved')} /></label>
      <label className="f w">Description<LiveText area value={a.description} onSave={set('description')} /></label>
      <label className="f w">Dependencies<LiveText value={a.dependencies} onSave={set('dependencies')} /></label>
    </div>
    <div><h3>Latest update</h3><p className="sm">{a.latestUpdate} <span className="mut">({fmt(a.latestUpdateDate)})</span></p>
      <form style={{ marginTop: 8, display: 'grid', gap: 8 }} onSubmit={(e) => { e.preventDefault(); if (n.trim() && note(id, n.trim())) setN(''); }}><textarea value={n} onChange={(e) => setN(e.target.value)} placeholder="Add a progress note" aria-label="Progress note" /><div><button className="btn pri" disabled={!n.trim()}>Save note</button></div></form>
      {(a.notes || []).slice().reverse().map((x) => <div className="li sm" key={x.at}><div>{x.text}</div><div className="mut nw">{fmt(x.at)}</div></div>)}</div>
    <div><h3>Dates</h3><dl className="dl sm" style={{ margin: '6px 0 0' }}><dt>Raised</dt><dd>{fmt(a.meetingDate)}</dd><dt>Recorded</dt><dd>{fmt(a.recordedAt)}</dd><dt>Completed</dt><dd>{a.completedDate ? fmt(a.completedDate) : <NA />}</dd></dl></div>
    <div><h3 style={{ marginBottom: 6 }}>Source</h3><Source s={a.source} meetingId={a.meetingId} approval={a.approval} origin={a.origin} /></div>
    <div><h3>Change history</h3><History items={a.history} /></div>
    {fu && <FollowUpDialog task={a} onClose={() => setFu(false)} onSave={(r) => add('followups', r, 'Reminder added')} />}
  </Dialog>;
}

export function FollowUpDialog({ task, person, onClose, onSave }) {
  const { db } = useStore();
  const [f, set] = useState({ text: task ? `Follow up: ${task.title}` : person ? `Follow up with ${person}` : '', person: task?.owner || person || '', due: today() });
  return <Dialog title="New reminder" onClose={onClose}><form className="form" onSubmit={(e) => { e.preventDefault(); if (f.text.trim() && onSave({ ...f, text: f.text.trim(), status: 'Open', actionableId: task?.id || null, experimentId: task?.experimentId || null })) onClose(); }}>
    <label className="f w">What to follow up on<textarea required value={f.text} onChange={(e) => set({ ...f, text: e.target.value })} /></label>
    <label className="f">With<Select all="Anyone" value={f.person} onChange={(v) => set({ ...f, person: v })} options={names(db)} /></label><label className="f">Remind me on<input type="date" required value={f.due} onChange={(e) => set({ ...f, due: e.target.value })} /></label>
    <p className="w sm mut">Reminders are personal. They do not change the task or its owner.</p><div className="w"><button className="btn pri">Add reminder</button></div></form></Dialog>;
}

export function NewTask({ init = {}, onClose }) {
  const { db, add } = useStore(); const { openTask } = useUI();
  const [f, set] = useState({ title: '', experimentId: '', owner: '', due: '', priority: '', description: '', dependencies: '', scaleupId: '', ...init });
  const k = (n) => (v) => set((x) => ({ ...x, [n]: v?.target ? v.target.value : v }));
  const save = (e) => {
    e.preventDefault(); if (!f.title.trim()) return;
    const same = db.actionables.find((a) => M.isOpen(a) && a.title.toLowerCase() === f.title.trim().toLowerCase());
    if (same) { onClose(); openTask(same.id); return; }
    if (add('actionables', { ...f, title: f.title.trim(), experimentId: f.experimentId || db.scaleups.find((s) => s.id === f.scaleupId)?.experimentId || null, scaleupId: f.scaleupId || null, due: f.due || null, priority: f.priority || null, supporting: [], meetingId: null, meetingDate: today(), status: 'Not Started', latestUpdate: 'Added by hand', latestUpdateDate: today(), completedDate: null, notes: [], source: null }, 'Task added')) onClose();
  };
  return <Dialog title="New actionable" onClose={onClose}><form className="form" onSubmit={save}>
    <label className="f w">Action item<textarea required autoFocus value={f.title} onChange={k('title')} /></label>
    <label className="f">Owner<Select all="To Be Confirmed" value={f.owner} onChange={k('owner')} options={names(db)} /></label><label className="f">Due date<input type="date" value={f.due} onChange={k('due')} /></label>
    <label className="f">Priority<Select all="Not set" value={f.priority} onChange={k('priority')} options={M.PRIORITIES} /></label><label className="f">Scale-up project<Select all="None" value={f.scaleupId} onChange={k('scaleupId')} options={db.scaleups.map((s) => [s.id, s.name])} /></label>
    <label className="f w">Experiment<Select all="Project level" value={f.experimentId} onChange={k('experimentId')} options={expOptions(db)} /></label>
    <label className="f w">Description<textarea value={f.description} onChange={k('description')} /></label><div className="w"><button className="btn pri">Add actionable</button></div></form></Dialog>;
}
