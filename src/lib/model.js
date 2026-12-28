// Everything shown in the app is worked out from the records here. No stored totals.
import { addDays, daysBetween, fmt, weekEnd, weekStart } from './dates.js';

export const PHASES = ['Phase 1', 'Phase 2', 'Next Set'];
export const EXEC = ['Not Started', 'In Progress', 'On Hold', 'Completed', 'Blocked'];
export const OUTCOMES = ['Successful', 'Unsuccessful', 'Under Evaluation', 'Inconclusive', 'Not Yet Evaluated'];
export const TASK_STATUS = ['Not Started', 'Pending', 'In Progress', 'Blocked', 'Completed', 'Cancelled'];
export const TASK_SHOWN = ['Not Started', 'Pending', 'In Progress', 'Due Soon', 'Overdue', 'Blocked', 'Completed', 'Cancelled'];
export const PRIORITIES = ['High', 'Medium', 'Low'];
export const SCALE_STATUS = ['Under Consideration', 'Business Evaluation', 'Awaiting Approval', 'Approved for Scale-up', 'Planning in Progress', 'Rollout in Progress', 'On Hold', 'Completed', 'Rejected'];
export const APPROVAL = ['Proposed', 'Under Review', 'Approved', 'Rejected'];
export const STAGES = ['Pilot Experiment', 'Results Evaluation', 'Scale-up Recommendation', 'Business Approval', 'Rollout Planning', 'Implementation', 'Performance Monitoring'];
export const DUE_SOON_DAYS = 3;
export const STALE_DAYS = 21;

export const TONE = {
  Completed: 'green', Successful: 'green', Approved: 'green', 'Approved for Scale-up': 'green', Resolved: 'green', Done: 'green', 'Approved with edits': 'green',
  'In Progress': 'blue', 'Rollout in Progress': 'blue', 'Planning in Progress': 'blue', 'Under Evaluation': 'blue', 'Business Evaluation': 'blue', 'Under Review': 'blue',
  Pending: 'amber', 'Due Soon': 'amber', 'Awaiting Approval': 'amber', 'On Hold': 'amber', Proposed: 'amber', 'Needs Clarification': 'amber', Medium: 'amber', Inconclusive: 'amber',
  Overdue: 'red', Blocked: 'red', Unsuccessful: 'red', Rejected: 'red', High: 'red', Open: 'red',
};
export const tone = (s) => TONE[s] || 'grey';

export const isOpen = (a) => a.status !== 'Completed' && a.status !== 'Cancelled';
export const isOverdue = (a, t) => isOpen(a) && !!a.due && a.due < t;
export const isDueWithin = (a, t, days) => isOpen(a) && !!a.due && a.due >= t && a.due <= addDays(t, days);
export const isDueThisWeek = (a, t) => isOpen(a) && !!a.due && a.due >= weekStart(t) && a.due <= weekEnd(t);
export const isStale = (a, t) => isOpen(a) && daysBetween(a.latestUpdateDate || a.meetingDate, t) > STALE_DAYS;
/** Status shown on screen. Blocked is kept; dates then decide Overdue and Due Soon. */
export function shownStatus(a, t) {
  if (!isOpen(a) || a.status === 'Blocked') return a.status;
  if (isOverdue(a, t)) return 'Overdue';
  if (isDueWithin(a, t, DUE_SOON_DAYS)) return 'Due Soon';
  return a.status;
}

export const splitOwners = (s) => (s || '').split(/[,/&]/).map((x) => x.trim()).filter(Boolean);
export const experimentById = (db, id) => db.experiments.find((e) => e.id === id) || null;
export const expName = (db, id) => experimentById(db, id)?.name || (id ? id : 'Project level');
export const phaseOf = (db, a) => experimentById(db, a.experimentId)?.phase || 'Project level';
export const meetingById = (db, id) => db.meetings.find((m) => m.id === id) || null;
export const meetingsDesc = (db) => [...db.meetings].sort((a, b) => b.date.localeCompare(a.date));
export const countBy = (list, f) => list.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});

export function sortTasks(list, by, t) {
  const pr = { High: 0, Medium: 1, Low: 2 };
  const due = (a) => a.due || '9999';
  const shut = (a) => (isOpen(a) ? 0 : 1);
  const f = {
    due: (a, b) => shut(a) - shut(b) || due(a).localeCompare(due(b)) || b.meetingDate.localeCompare(a.meetingDate),
    priority: (a, b) => shut(a) - shut(b) || (pr[a.priority] ?? 3) - (pr[b.priority] ?? 3) || due(a).localeCompare(due(b)),
    recent: (a, b) => (b.latestUpdateDate || '').localeCompare(a.latestUpdateDate || '') || b.id.localeCompare(a.id),
    status: (a, b) => TASK_SHOWN.indexOf(shownStatus(a, t)) - TASK_SHOWN.indexOf(shownStatus(b, t)),
    owner: (a, b) => (a.owner || 'zz').localeCompare(b.owner || 'zz') || due(a).localeCompare(due(b)),
  }[by] || (() => 0);
  return [...list].sort(f);
}

export function taskCounts(list, t) {
  const open = list.filter(isOpen);
  return {
    total: list.length, open: open.length,
    completed: list.filter((a) => a.status === 'Completed').length,
    cancelled: list.filter((a) => a.status === 'Cancelled').length,
    pending: open.filter((a) => a.status === 'Pending' || a.status === 'Not Started').length,
    inProgress: open.filter((a) => a.status === 'In Progress').length,
    blocked: open.filter((a) => a.status === 'Blocked').length,
    overdue: open.filter((a) => isOverdue(a, t)).length,
    dueToday: open.filter((a) => a.due === t).length,
    dueSoon: open.filter((a) => isDueWithin(a, t, DUE_SOON_DAYS)).length,
    dueWeek: open.filter((a) => isDueThisWeek(a, t)).length,
    noOwner: open.filter((a) => !a.owner).length,
    stale: open.filter((a) => isStale(a, t)).length,
  };
}

export const lastUpdated = (db, e) => db.updates.filter((u) => u.experimentId === e.id).reduce((m, u) => (u.date > m ? u.date : m), '') || null;
export const firstDiscussed = (db, e) => db.updates.filter((u) => u.experimentId === e.id).reduce((m, u) => (!m || u.date < m ? u.date : m), '') || null;
export const updatesOf = (db, id) => db.updates.filter((u) => u.experimentId === id).sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));

export function attention(db, e, t) {
  if (e.status === 'Completed') return [];
  const r = [];
  if (e.status === 'Blocked') r.push('Blocked');
  if (e.status === 'On Hold') r.push('On hold');
  if (!e.owner) r.push('No owner');
  if (e.expectedEnd && e.expectedEnd < t) r.push('Past expected completion');
  const od = db.actionables.filter((a) => a.experimentId === e.id && isOverdue(a, t)).length;
  if (od) r.push(`${od} overdue task${od > 1 ? 's' : ''}`);
  const rk = db.risks.filter((k) => k.experimentId === e.id && k.status === 'Open').length;
  if (rk) r.push(`${rk} open risk${rk > 1 ? 's' : ''}`);
  return r;
}

/** Value of a field on a date, read back from the record's history. */
export function valueAt(rec, field, date) {
  const h = (rec.history || []).filter((x) => x.field === field);
  const later = h.find((x) => x.date > date);
  return later ? later.from : rec[field];
}
const openOn = (a, d) => a.meetingDate <= d && !['Completed', 'Cancelled'].includes(valueAt(a, 'status', d));
const overdueOn = (a, d) => { const due = valueAt(a, 'due', d); return openOn(a, d) && !!due && due < d; };

export function taskTrend(db) {
  return [...db.meetings].sort((a, b) => a.date.localeCompare(b.date)).map((m) => ({
    date: m.date, label: fmt(m.date, false), id: m.id,
    open: db.actionables.filter((a) => openOn(a, m.date)).length,
    added: db.actionables.filter((a) => a.meetingDate === m.date).length,
    completed: db.actionables.filter((a) => a.status === 'Completed' && a.completedDate === m.date).length,
    overdue: db.actionables.filter((a) => overdueOn(a, m.date)).length,
  }));
}

/** What changed between a meeting and the one before it. */
export function changesFor(db, meetingId) {
  const all = [...db.meetings].sort((a, b) => a.date.localeCompare(b.date));
  const i = all.findIndex((m) => m.id === meetingId);
  if (i < 0) return null;
  const cur = all[i], prev = all[i - 1] || null;
  const out = [];
  const add = (type, area, text, detail, link) => out.push({ type, area, text, detail: detail || '', link });
  const hist = (list, field) => list.flatMap((r) => (r.history || []).filter((h) => h.date === cur.date && h.field === field && h.meetingId === cur.id).map((h) => ({ r, h })));
  const name = (id) => expName(db, id);
  if (prev) for (const e of db.experiments) {
    const f = db.updates.filter((u) => u.experimentId === e.id);
    if (f.some((u) => u.date === cur.date) && !f.some((u) => u.date < cur.date)) add('Added', 'Experiment', `${e.name} discussed for the first time`, '', `/experiments/${e.id}`);
  }
  for (const { r, h } of hist(db.experiments, 'status')) if (h.from) add(h.to === 'Completed' ? 'Completed' : 'Updated', 'Experiment status', r.name, `${h.from} → ${h.to}`, `/experiments/${r.id}`);
  for (const { r, h } of hist(db.experiments, 'outcome')) add('Updated', 'Evaluation outcome', r.name, `${h.from || 'Not Available'} → ${h.to}`, `/experiments/${r.id}`);
  for (const a of db.actionables.filter((x) => x.meetingId === cur.id)) add('Added', 'Actionable', a.history.find((h) => h.field === 'title')?.from || a.title, a.owner || 'No owner', `task:${a.id}`);
  for (const { r, h } of hist(db.actionables, 'status')) add(h.to === 'Completed' ? 'Completed' : 'Updated', 'Actionable', r.title, `${h.from} → ${h.to}`, `task:${r.id}`);
  for (const { r, h } of hist(db.actionables, 'owner')) add('Updated', 'Owner', r.title, `${h.from || 'No owner'} → ${h.to || 'No owner'}`, `task:${r.id}`);
  for (const { r, h } of hist(db.experiments, 'owner')) add('Updated', 'Owner', r.name, `${h.from || 'No owner'} → ${h.to || 'No owner'}`, `/experiments/${r.id}`);
  for (const { r, h } of hist(db.actionables, 'due')) add(h.from && h.to > h.from ? 'Delayed' : 'Updated', 'Due date', r.title, `${h.from ? fmt(h.from) : 'No date'} → ${h.to ? fmt(h.to) : 'No date'}`, `task:${r.id}`);
  if (prev) for (const a of db.actionables) if (overdueOn(a, cur.date) && !overdueOn(a, prev.date)) add('Delayed', 'Overdue', a.title, `Was due ${fmt(valueAt(a, 'due', cur.date))}`, `task:${a.id}`);
  for (const r of db.risks) {
    if (r.meetingId === cur.id && r.date !== r.resolvedDate) add('Added', 'Risk or dependency', valueAt(r, 'text', cur.date), name(r.experimentId));
    if (r.resolvedDate === cur.date) add('Resolved', 'Risk or dependency', r.text, r.resolution);
  }
  for (const d of db.decisions.filter((x) => x.meetingId === cur.id)) add('Added', 'Decision', d.text, name(d.experimentId));
  for (const s of db.scaleUpdates.filter((x) => x.meetingId === cur.id)) add('Updated', 'Scale-up', s.text, name(s.experimentId));
  for (const f of ['status', 'businessApproval', 'stage']) for (const { r, h } of hist(db.scaleups, f)) add('Updated', 'Scale-up', r.name, `${h.from} → ${h.to}`, `/scaleup/${r.id}`);
  for (const p of db.proposals.filter((x) => x.meetingId === cur.id && (x.status === 'Pending' || x.status === 'Needs Clarification'))) add('Awaiting Decision', p.kind, p.title, p.op.type === 'note' ? 'Needs an answer' : 'Waiting for approval', '/review');
  const snap = (m) => m && ({
    'Open actionables': db.actionables.filter((a) => openOn(a, m.date)).length,
    'Overdue actionables': db.actionables.filter((a) => overdueOn(a, m.date)).length,
    'Experiments discussed': new Set(db.updates.filter((u) => u.meetingId === m.id).map((u) => u.experimentId)).size,
    'Open risks and dependencies': db.risks.filter((r) => r.date <= m.date && (!r.resolvedDate || r.resolvedDate > m.date)).length,
    'Decisions taken': db.decisions.filter((d) => d.meetingId === m.id).length,
  });
  return { cur, prev, list: out, before: snap(prev), after: snap(cur) };
}

export function ownerRows(db, t) {
  const names = [...new Set([...db.members.map((m) => m.name), ...db.actionables.map((a) => a.owner).filter(Boolean), ...db.experiments.flatMap((e) => splitOwners(e.owner))])];
  return names.map((name) => ({ name, role: db.members.find((m) => m.name === name)?.role || 'To Be Confirmed', experiments: db.experiments.filter((e) => splitOwners(e.owner).includes(name)), ...taskCounts(db.actionables.filter((a) => a.owner === name), t) })).sort((a, b) => b.open - a.open || a.name.localeCompare(b.name));
}

export function upcoming(db, t) {
  const ms = db.milestones.filter((m) => m.date && m.date >= t).map((m) => ({ date: m.date, text: m.text, experimentId: m.experimentId, type: 'Milestone', meetingId: m.meetingId }));
  const ex = db.experiments.flatMap((e) => [['plannedStart', 'Planned start'], ['expectedEnd', 'Expected completion']].filter(([k]) => e[k] >= t).map(([k, l]) => ({ date: e[k], text: `${l}: ${e.name}`, experimentId: e.id, type: 'Experiment' })));
  const su = db.scaleups.flatMap((s) => [['plannedStart', 'Rollout start'], ['targetEnd', 'Rollout target']].filter(([k]) => s[k] >= t).map(([k, l]) => ({ date: s[k], text: `${l}: ${s.name}`, experimentId: s.experimentId, type: 'Scale-up' })));
  return [...ms, ...ex, ...su].sort((a, b) => a.date.localeCompare(b.date));
}

export const openProposals = (db) => db.proposals.filter((p) => p.status === 'Pending' || p.status === 'Needs Clarification');

export function attentionAreas(db, t) {
  const live = db.experiments.filter((e) => e.status !== 'Completed');
  const pend = openProposals(db);
  return [
    { key: 'Overdue actionables', items: db.actionables.filter((a) => isOverdue(a, t)).sort((a, b) => b.due.localeCompare(a.due)).map((a) => ({ text: a.title, meta: `${a.owner || 'No owner'}, due ${fmt(a.due)}`, link: `task:${a.id}` })) },
    { key: 'On hold or blocked', items: live.filter((e) => ['On Hold', 'Blocked'].includes(e.status)).map((e) => ({ text: e.name, meta: e.status, link: `/experiments/${e.id}` })) },
    { key: 'Open risks and dependencies', items: db.risks.filter((r) => r.status === 'Open').sort((a, b) => b.lastRaised.localeCompare(a.lastRaised)).map((r) => ({ text: r.text, meta: `${expName(db, r.experimentId)}, last raised ${fmt(r.lastRaised)}`, link: r.experimentId ? `/experiments/${r.experimentId}` : `/meetings/${r.meetingId}` })) },
    { key: 'Awaiting your decision', items: pend.map((p) => ({ text: p.title, meta: p.kind, link: '/review' })) },
    { key: 'Missing owner', items: [...live.filter((e) => !e.owner).map((e) => ({ text: e.name, meta: 'Experiment', link: `/experiments/${e.id}` })), ...db.actionables.filter((a) => isOpen(a) && !a.owner).map((a) => ({ text: a.title, meta: 'Actionable', link: `task:${a.id}` }))] },
    { key: 'Scale-up awaiting approval', items: db.scaleups.filter((s) => s.businessApproval !== 'Approved' && s.businessApproval !== 'Rejected').map((s) => ({ text: s.name, meta: s.status, link: `/scaleup/${s.id}` })) },
  ];
}
