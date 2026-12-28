import React, { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import * as M from '../lib/model.js';
import { addDays, daysBetween, fmt, fmtLong, weekStart } from '../lib/dates.js';
import { Badge, Card, Empty, Head, NA, Stats, go, useUI } from '../ui/kit.jsx';
import { FollowUpDialog, TaskTable, useTaskFilter } from '../ui/tasks.jsx';
import { UpcomingList } from './Home.jsx';

export default function Actionables({ view, arg }) {
  if (view === 'daily') return <Daily />;
  if (view === 'weeks') return <Weeks />;
  if (view === 'owners') return arg ? <Owner name={arg} /> : <Owners />;
  if (view === 'experiments') return <ByExperiment />;
  return <All status={arg} />;
}
function All({ status }) {
  const { db } = useStore(); const { newTask } = useUI();
  const [list, bar] = useTaskFilter(db.actionables, { status: status || '' });
  return <><Head title="All actionables" sub={`${list.length} of ${db.actionables.length} shown.`}><button className="btn pri" onClick={() => newTask()}>New actionable</button></Head>{bar}<Card flush><TaskTable tasks={list} empty="No tasks match these filters." /></Card></>;
}

function FollowUps() {
  const { db, t, add, update } = useStore(); const [on, set] = useState(false); const [done, setDone] = useState(false);
  const list = db.followups.filter((f) => done || f.status === 'Open').sort((a, b) => a.due.localeCompare(b.due));
  return <Card title="My follow-ups" action={<button className="btn" onClick={() => set(true)}>Add reminder</button>}>{list.length ? <div className="list">{list.map((f) => <div className="li" key={f.id}><label className="row" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}><input type="checkbox" style={{ marginTop: 4, flex: 'none' }} checked={f.status === 'Done'} onChange={(e) => update('followups', f.id, { status: e.target.checked ? 'Done' : 'Open' }, e.target.checked ? 'Reminder done' : 'Reminder reopened')} /><span style={f.status === 'Done' ? { textDecoration: 'line-through', color: 'var(--ink3)' } : null}>{f.text}{f.person && <span className="sm mut" style={{ display: 'block' }}>{f.person}</span>}</span></label><input type="date" aria-label="Reminder date" value={f.due} style={{ width: 140, flex: 'none', color: f.status === 'Open' && f.due <= t ? 'var(--red)' : undefined }} onChange={(e) => e.target.value && update('followups', f.id, { due: e.target.value })} /></div>)}</div> : <p className="mut">No reminders yet. These are private notes to yourself and do not change any task.</p>}
    {db.followups.some((f) => f.status === 'Done') && <button className="lk sm" onClick={() => setDone(!done)}>{done ? 'Hide' : 'Show'} completed reminders</button>}{on && <FollowUpDialog onClose={() => set(false)} onSave={(r) => add('followups', r, 'Reminder added')} />}</Card>;
}

function Daily() {
  const { db, t, add } = useStore(); const { newTask, openTask } = useUI(); const me = db.meta.primaryUser;
  const [mine, setMine] = useState(false); const [ask, setAsk] = useState(null);
  const pool = mine ? db.actionables.filter((a) => a.owner === me) : db.actionables; const open = pool.filter(M.isOpen);
  const lists = {
    focus: ['Focus today', open.filter((a) => M.isOverdue(a, t) || a.due === t || a.priority === 'High' || a.status === 'Blocked')],
    today: ['Due today', open.filter((a) => a.due === t)], overdue: ['Overdue', open.filter((a) => M.isOverdue(a, t))], next: ['Next 7 days', open.filter((a) => M.isDueWithin(a, t, 7))],
    high: ['High priority', open.filter((a) => a.priority === 'High')], stale: ['Awaiting updates', open.filter((a) => M.isStale(a, t))], done: ['Recently completed', pool.filter((a) => a.status === 'Completed' && a.completedDate && daysBetween(a.completedDate, t) <= 30)],
  };
  const [tab, setTab] = useState('focus');
  const people = M.ownerRows(db, t).filter((o) => o.name !== me && (o.overdue || o.stale));
  const pend = M.openProposals(db), att = db.experiments.filter((e) => M.attention(db, e, t).length);
  const recent = M.sortTasks(db.actionables, 'recent', t).slice(0, 5), recentE = db.experiments.map((e) => ({ e, d: M.lastUpdated(db, e) || '' })).sort((a, b) => b.d.localeCompare(a.d)).slice(0, 4);
  const toneOf = { overdue: 'red', today: 'amber', done: 'green' };
  const sorted = tab === 'done' ? M.sortTasks(lists.done[1], 'recent', t) : M.sortTasks(lists[tab][1], tab === 'focus' ? 'priority' : 'due', t);
  return <><Head title="My Daily Tasks" sub={fmtLong(t)}><label className="row"><input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} />Only tasks I own</label><button className="btn pri" onClick={() => newTask(mine ? { owner: me } : {})}>New actionable</button></Head>
    <Stats items={Object.entries(lists).map(([k, [label, l]]) => ({ label, value: l.length, tone: toneOf[k], on: tab === k, onClick: () => setTab(k) }))} />
    <div className="split"><div className="stack"><Card title={lists[tab][0]} flush><div style={{ height: 10 }} /><TaskTable tasks={sorted} hide={['update']} limit={15} empty={{ focus: 'Nothing is urgent today.', today: 'Nothing is due today.', high: 'No tasks are marked high priority. Set a priority in any task list.', next: 'Nothing is due in the next seven days.' }[tab]} /></Card>
      <Card title="People to follow up with" flush><div style={{ height: 10 }} />{people.length ? <table><thead><tr><th>Owner</th><th className="num">Overdue</th><th className="num">Awaiting update</th><th className="num">Open</th><th /></tr></thead><tbody>{people.map((o) => <tr key={o.name}><td><a className="lk ink" href={`#/actionables/owners/${encodeURIComponent(o.name)}`}>{o.name}</a></td><td className="num">{o.overdue}</td><td className="num">{o.stale}</td><td className="num">{o.open}</td><td style={{ textAlign: 'right' }}><button className="btn" onClick={() => setAsk(o.name)}>Remind me</button></td></tr>)}</tbody></table> : <Empty>Everyone is up to date.</Empty>}</Card></div>
      <div className="stack"><FollowUps />
        <Card title="This week"><div className="list"><div className="li"><a className="lk" href="#/review">Decisions waiting for you</a><b>{pend.length}</b></div><div className="li"><a className="lk" href="#/experiments/phase//attention">Experiments needing attention</a><b>{att.length}</b></div><div className="li"><a className="lk" href="#/scaleup">Scale-ups awaiting approval</a><b>{db.scaleups.filter((s) => !['Approved', 'Rejected'].includes(s.businessApproval)).length}</b></div><div className="li"><span>Tasks due this week</span><b>{M.taskCounts(pool, t).dueWeek}</b></div></div></Card>
        <Card title="Upcoming milestones"><UpcomingList limit={5} /></Card>
        <Card title="Recently updated"><div className="list">{recent.map((a) => <div className="li" key={a.id}><button className="lk ink" style={{ fontWeight: 450 }} onClick={() => openTask(a.id)}>{a.title}</button><span className="sm mut nw">{fmt(a.latestUpdateDate, false)}</span></div>)}{recentE.map(({ e, d }) => <div className="li" key={e.id}><a className="lk" href={`#/experiments/${e.id}`}>{e.name}</a><span className="sm mut nw">{d && fmt(d, false)}</span></div>)}</div></Card></div></div>
    {ask && <FollowUpDialog person={ask} onClose={() => setAsk(null)} onSave={(r) => add('followups', r, 'Reminder added')} />}</>;
}

const Counts = ({ c }) => <span className="row sm mut" style={{ marginLeft: 'auto', gap: 14 }}><span>{c.total} total</span><span>{c.completed} completed</span><span>{c.open} open</span><span style={c.overdue ? { color: 'var(--red)' } : null}>{c.overdue} overdue</span></span>;
function Groups({ groups, hide }) {
  const { t } = useStore();
  return groups.length ? groups.map((g, i) => <Card key={g.key} flush><details open={i === 0}><summary style={{ padding: '14px 18px' }}><h2>{g.title}</h2><Counts c={M.taskCounts(g.tasks, t)} /></summary><TaskTable tasks={g.tasks} hide={hide} /></details></Card>) : <Card><Empty>No tasks match these filters.</Empty></Card>;
}
function Weeks() {
  const { db } = useStore(); const [list, bar] = useTaskFilter(db.actionables);
  const by = Object.groupBy ? Object.groupBy(list, (a) => weekStart(a.meetingDate)) : list.reduce((o, a) => { (o[weekStart(a.meetingDate)] ||= []).push(a); return o; }, {});
  return <><Head title="Week-wise actionables" sub="Tasks are grouped by the week of the meeting in which they were raised." />{bar}<Groups groups={Object.keys(by).sort().reverse().map((w) => ({ key: w, title: `${fmt(w, false)} to ${fmt(addDays(w, 6))}`, tasks: by[w] }))} /></>;
}
function ByExperiment() {
  const { db } = useStore(); const [list, bar] = useTaskFilter(db.actionables);
  const g = [...db.experiments.map((e) => ({ key: e.id, title: `${e.id} ${e.name}`, tasks: list.filter((a) => a.experimentId === e.id) })), { key: 'GEN', title: 'Project level', tasks: list.filter((a) => !a.experimentId) }].filter((x) => x.tasks.length);
  return <><Head title="Experiment-wise actionables" />{bar}<Groups groups={g} hide={['experiment']} /></>;
}
function Owners() {
  const { db, t } = useStore(); const rows = M.ownerRows(db, t); const none = M.taskCounts(db.actionables.filter((a) => !a.owner), t);
  const Td = ({ v, red }) => <td className="num" style={red && v ? { color: 'var(--red)', fontWeight: 600 } : null}>{v}</td>;
  return <><Head title="Ownership and accountability" sub="Experiment ownership and task ownership are counted separately. Select a name to see all of that person's work." />
    <Card flush><div className="tw"><table><thead><tr><th>Name</th><th>Experiments owned</th>{['Tasks', 'Completed', 'Pending', 'In progress', 'Overdue', 'Due soon', 'Due this week', 'Awaiting update'].map((h) => <th key={h} className="num">{h}</th>)}</tr></thead><tbody>{rows.map((o) => <tr key={o.name} className="c" onClick={() => go(`/actionables/owners/${encodeURIComponent(o.name)}`)}><td><a className="str" href={`#/actionables/owners/${encodeURIComponent(o.name)}`}>{o.name}</a><div className="sm mut">{o.role}</div></td><td>{o.experiments.length}</td><Td v={o.total} /><Td v={o.completed} /><Td v={o.pending} /><Td v={o.inProgress} /><Td v={o.overdue} red /><Td v={o.dueSoon} /><Td v={o.dueWeek} /><Td v={o.stale} /></tr>)}{none.total > 0 && <tr><td><NA>No owner</NA></td><td /><Td v={none.total} /><Td v={none.completed} /><Td v={none.pending} /><Td v={none.inProgress} /><Td v={none.overdue} red /><Td v={none.dueSoon} /><Td v={none.dueWeek} /><Td v={none.stale} /></tr>}</tbody></table></div></Card></>;
}
function Owner({ name }) {
  const { db, t } = useStore(); const o = M.ownerRows(db, t).find((x) => x.name === name); const [list, bar] = useTaskFilter(db.actionables.filter((a) => a.owner === name), { status: 'Open' });
  if (!o) return <Empty>This person was not found.</Empty>;
  return <><div><a className="lk sm" href="#/actionables/owners">All owners</a></div><Head title={name} sub={o.role} /><Stats items={[{ label: 'Experiments owned', value: o.experiments.length }, { label: 'Tasks', value: o.total }, { label: 'Open', value: o.open }, { label: 'Completed', value: o.completed, tone: 'green' }, { label: 'Overdue', value: o.overdue, tone: 'red' }, { label: 'Due this week', value: o.dueWeek }, { label: 'Awaiting update', value: o.stale, tone: 'amber' }]} />
    {o.experiments.length > 0 && <Card title="Experiments owned"><div className="list">{o.experiments.map((e) => <div className="li" key={e.id}><a className="lk" href={`#/experiments/${e.id}`}>{e.name}</a><Badge>{e.status}</Badge></div>)}</div></Card>}<h2>Tasks assigned</h2>{bar}<Card flush><TaskTable tasks={list} hide={['owner']} /></Card></>;
}
