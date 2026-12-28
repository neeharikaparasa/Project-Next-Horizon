import React from 'react';
import { useStore } from '../lib/store.jsx';
import * as M from '../lib/model.js';
import { fmt } from '../lib/dates.js';
import { Badge, Card, Empty, Head, Stats, go, useUI } from '../ui/kit.jsx';
import { Chart, SegBar } from '../ui/charts.jsx';
import { Pipeline } from './Scaleup.jsx';

export function Attention({ areas }) {
  const { follow } = useUI();
  return <div className="list">{areas.map((a) => <details className="li" style={{ display: 'block' }} key={a.key}><summary><span className="str">{a.key}</span><span className="tag" style={{ marginLeft: 'auto' }}>{a.items.length}</span></summary><div style={{ paddingLeft: 22 }}>{a.items.length ? a.items.slice(0, 8).map((i, k) => <div key={k} style={{ padding: '7px 0' }}><button className="lk ink" style={{ fontWeight: 450 }} onClick={() => follow(i.link)}>{i.text}</button><div className="sm mut">{i.meta}</div></div>) : <p className="sm mut" style={{ padding: '6px 0' }}>Nothing here.</p>}{a.items.length > 8 && <p className="sm mut">and {a.items.length - 8} more</p>}</div></details>)}</div>;
}
export function UpcomingList({ limit = 8 }) {
  const { db, t } = useStore(); const list = M.upcoming(db, t).slice(0, limit);
  if (!list.length) return <Empty>No confirmed future dates are recorded. Add dates to an experiment, or approve them from the next meeting.</Empty>;
  return <div className="list">{list.map((m, i) => <div className="li" key={i}><div>{m.text}<div className="sm mut">{M.expName(db, m.experimentId)}</div></div><b className="nw">{fmt(m.date)}</b></div>)}</div>;
}

export default function Home() {
  const { db, t } = useStore(); const { openTask } = useUI();
  const c = M.taskCounts(db.actionables, t), st = M.countBy(db.experiments, (e) => e.status), oc = M.countBy(db.experiments, (e) => e.outcome), ph = M.countBy(db.experiments, (e) => e.phase), su = M.countBy(db.scaleups, (s) => s.status);
  const latest = M.meetingsDesc(db)[0], trend = M.taskTrend(db);
  const att = db.experiments.filter((e) => M.attention(db, e, t).length).length;
  const shown = M.countBy(db.actionables, (a) => M.shownStatus(a, t));
  const ups = latest ? db.updates.filter((u) => u.meetingId === latest.id) : [];
  return <>
    <Head title={db.meta.name} sub={`${db.meta.description || ''}${latest ? ` Records are up to date with the meeting of ${fmt(latest.date)}.` : ''}`}><a className="btn" href="#/reports">Create a report</a></Head>
    <Stats items={[{ label: 'Experiments', value: db.experiments.length, href: '/experiments' }, ...M.PHASES.map((p) => ({ label: p === 'Next Set' ? 'Next set' : p, value: ph[p] || 0, href: `/experiments/phase/${encodeURIComponent(p)}` })), { label: 'Scale-up projects', value: db.scaleups.length, href: '/scaleup' }, { label: 'Team members', value: db.members.length, href: '/actionables/owners' }, { label: 'Need attention', value: att, tone: 'red', href: '/experiments/phase//attention' }]} />
    <Stats items={[{ label: 'Actionables', value: c.total, href: '/actionables' }, { label: 'Open', value: c.open, href: '/actionables/all/Open' }, { label: 'Pending', value: c.pending, tone: 'amber', href: '/actionables/all/Pending' }, { label: 'In progress', value: c.inProgress, href: '/actionables/all/In Progress' }, { label: 'Overdue', value: c.overdue, tone: 'red', href: '/actionables/all/Overdue' }, { label: 'Due today', value: c.dueToday, href: '/actionables/daily' }, { label: 'Due this week', value: c.dueWeek, href: '/actionables/daily' }, { label: 'Completed', value: c.completed, tone: 'green', href: '/actionables/all/Completed' }, { label: 'Without owner', value: c.noOwner, href: '/actionables/owners' }]} />
    <div className="g2">
      <Card title="Experiment progress"><h3 className="mut" style={{ marginBottom: 8 }}>Execution status</h3><SegBar label="Experiments by execution status" parts={M.EXEC.map((s) => ({ name: s, value: st[s] || 0, tone: M.tone(s) }))} onPick={(s) => go(`/experiments/phase//${s}`)} />
        <h3 className="mut" style={{ margin: '22px 0 8px' }}>Evaluation outcome</h3><SegBar label="Experiments by evaluation outcome" parts={M.OUTCOMES.map((s) => ({ name: s, value: oc[s] || 0, tone: M.tone(s) }))} onPick={(s) => go(`/experiments/phase//${s}`)} />
        <p className="sm mut" style={{ marginTop: 16 }}>Status shows how far the work has progressed. Outcome shows whether the business result is known.</p></Card>
      <Card title="Actionables over time">{trend.length ? <Chart type="line" label="Open, overdue and new actionables at each meeting" categories={trend.map((x) => x.label)} series={[{ name: 'Open', values: trend.map((x) => x.open) }, { name: 'Overdue', values: trend.map((x) => x.overdue) }, { name: 'New', values: trend.map((x) => x.added) }]} /> : <Empty>No meetings yet.</Empty>}</Card>
    </div>
    <Card title="Actionables today"><SegBar label="Actionables by status" parts={M.TASK_SHOWN.map((s) => ({ name: s, value: shown[s] || 0, tone: M.tone(s) }))} onPick={(s) => go(`/actionables/all/${s}`)} /></Card>
    <Card title="Scale-up pipeline" action={<a className="lk" href="#/scaleup">View projects</a>}><Pipeline /><div className="leg">{['Awaiting Approval', 'Approved for Scale-up', 'Planning in Progress', 'Rollout in Progress', 'Completed'].map((s) => <span key={s}>{s}: {su[s] || 0}</span>)}</div></Card>
    <div className="split"><Card title={latest ? `Updates from ${fmt(latest.date)}` : 'Recent updates'} action={latest && <a className="lk" href={`#/meetings/${latest.id}`}>Open meeting</a>}>
      {ups.length ? <div className="list">{ups.map((u) => { const e = M.experimentById(db, u.experimentId); const ds = db.decisions.filter((d) => d.meetingId === latest.id && d.experimentId === u.experimentId); const as = db.actionables.filter((a) => a.experimentId === u.experimentId && a.latestUpdateDate === latest.date); return <div className="li" style={{ display: 'block' }} key={u.id}><div className="row between"><a className="lk ink" href={`#/experiments/${u.experimentId}`}>{e?.name}</a><Badge>{e?.status}</Badge></div><p style={{ margin: '4px 0' }}>{u.text}</p>{ds.map((d) => <p className="sm" key={d.id}><span className="mut">Decision:</span> {d.text}</p>)}<div className="sm mut">Owner: {e?.owner || 'To Be Confirmed'}</div>{as.map((a) => <div className="sm" key={a.id}><button className="lk" onClick={() => openTask(a.id)}>{a.title}</button> <span className="mut">{a.owner}</span></div>)}</div>; })}</div> : <Empty>No updates yet.</Empty>}</Card>
      <div className="stack"><Card title="Key attention areas"><Attention areas={M.attentionAreas(db, t)} /></Card><Card title="Upcoming milestones"><UpcomingList /></Card></div></div>
  </>;
}
