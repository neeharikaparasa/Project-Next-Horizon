// One description of each report, used for the preview, the PDF and the Excel file.
import * as M from './model.js';
import { addDays, fmt, weekStart } from './dates.js';

export const REPORTS = { weekly: 'Weekly Project Review', monthly: 'Monthly Steering Committee Report', actions: 'Actionables Report' };
const NA = 'Not Available';

export function buildReport(db, kind, t) {
  const c = M.taskCounts(db.actionables, t);
  const latest = M.meetingsDesc(db)[0];
  const exp = (id) => M.expName(db, id);
  const S = [];
  const text = (title, lines) => S.push({ title, lines: lines.length ? lines : ['None recorded.'] });
  const table = (title, cols, rows, empty = 'None recorded.') => S.push({ title, cols, rows, empty });
  const task = (a) => [a.id, a.title, exp(a.experimentId), a.owner || 'To Be Confirmed', a.due ? fmt(a.due) : 'To Be Confirmed', M.shownStatus(a, t)];
  const taskCols = ['ID', 'Action item', 'Experiment', 'Owner', 'Due', 'Status'];
  const overdue = M.sortTasks(db.actionables.filter((a) => M.isOverdue(a, t)), 'due', t);
  const open = M.sortTasks(db.actionables.filter(M.isOpen), 'due', t);
  const st = M.countBy(db.experiments, (e) => e.status), oc = M.countBy(db.experiments, (e) => e.outcome);
  const phase = () => table('Progress by phase', ['Phase', 'Experiments', ...M.EXEC], M.PHASES.map((p) => { const l = db.experiments.filter((e) => e.phase === p); return [p, l.length, ...M.EXEC.map((s) => l.filter((e) => e.status === s).length)]; }));
  const risks = (title) => table(title, ['Risk or dependency', 'Experiment', 'Last raised'], db.risks.filter((r) => r.status === 'Open').sort((a, b) => b.lastRaised.localeCompare(a.lastRaised)).map((r) => [r.text, exp(r.experimentId), fmt(r.lastRaised)]));
  const pend = (title) => table(title, ['Type', 'Subject', 'What is needed'], M.openProposals(db).filter((p) => !['Update to actionable', 'Meeting record'].includes(p.kind)).map((p) => [p.kind, p.title, p.op.type === 'note' ? 'An answer' : 'Approval of the proposed change']));
  const scale = (title, list) => table(title, ['Project', 'Stage', 'Status', 'Approval', 'Planned stores'], list.map((s) => [s.name, s.stage, s.status, s.businessApproval, s.plannedStores || 'To Be Confirmed']));
  const ups = () => table('Upcoming milestones', ['Date', 'Milestone', 'Experiment'], M.upcoming(db, t).map((m) => [fmt(m.date), m.text, exp(m.experimentId)]), 'No confirmed future dates are recorded.');
  const status = [`${db.experiments.length} experiments are tracked: ${M.PHASES.map((p) => `${db.experiments.filter((e) => e.phase === p).length} in ${p}`).join(', ')}.`,
    `${st['In Progress'] || 0} are in progress, ${st.Completed || 0} completed, ${st['On Hold'] || 0} on hold and ${st['Not Started'] || 0} not started.`,
    `${c.open} of ${c.total} actionables are open, and ${c.overdue} of these are overdue.`];
  if (kind === 'weekly') {
    text('Executive summary', latest ? [latest.summary] : []);
    text('Overall status', status);
    phase();
    table('Experiment updates', ['Experiment', 'Status', 'Update'], db.updates.filter((u) => u.meetingId === latest?.id).map((u) => [exp(u.experimentId), M.experimentById(db, u.experimentId)?.status || NA, u.text]));
    text('Key accomplishments', db.actionables.filter((a) => a.status === 'Completed' && a.completedDate === latest?.date).map((a) => a.latestUpdate || a.title));
    text('Decisions taken', db.decisions.filter((d) => d.meetingId === latest?.id).map((d) => d.text));
    table('Overdue tasks', taskCols, overdue.map(task));
    ups();
    risks('Key risks and dependencies');
    pend('Decisions required');
    scale('Scale-up pipeline', db.scaleups);
    table("Next week's priorities", taskCols, open.filter((a) => a.priority === 'High' || (a.due && a.due >= t && a.due <= addDays(weekStart(t), 13)) || a.latestUpdateDate === latest?.date).map(task));
  } else if (kind === 'monthly') {
    const from = `${t.slice(0, 7)}-01`;
    text('Project overview', [db.meta.description || '', ...status].filter(Boolean));
    phase();
    table('Evaluation outcomes', ['Outcome', 'Experiments', 'Names'], M.OUTCOMES.map((o) => [o, oc[o] || 0, o === 'Not Yet Evaluated' ? '' : db.experiments.filter((e) => e.outcome === o).map((e) => e.name).join('; ')]));
    const live = db.experiments.filter((e) => ['Successful', 'Unsuccessful', 'Under Evaluation'].includes(e.outcome));
    table('Key results', ['Experiment', 'Measure', 'Result', 'Reported'], live.flatMap((e) => db.results.filter((r) => r.experimentId === e.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((r) => [e.name, r.metric, r.value, fmt(r.date)])));
    text('Business impact and scale-up updates', db.scaleUpdates.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((s) => `${exp(s.experimentId)}: ${s.text}`));
    scale('Scale-up opportunities (not yet approved)', db.scaleups.filter((s) => s.businessApproval !== 'Approved'));
    scale('Approved scale-up projects', db.scaleups.filter((s) => s.businessApproval === 'Approved'));
    text('Decisions this month', db.decisions.filter((d) => d.date >= from && d.date <= t).map((d) => `${fmt(d.date, false)}: ${d.text}`));
    risks('Risks and items to escalate');
    pend('Critical decisions required');
    table("Next month's priorities", taskCols, open.filter((a) => a.priority === 'High' || a.scaleupId || (a.due && a.due >= t)).map(task));
  } else {
    text('Summary', [status[2], `${c.completed} are completed. ${c.noOwner} open tasks have no owner. ${c.stale} open tasks have had no update for more than ${M.STALE_DAYS} days.`]);
    table('Accountability by owner', ['Owner', 'Total', 'Completed', 'Open', 'Overdue', 'Due this week', 'Awaiting update'], M.ownerRows(db, t).filter((o) => o.total).map((o) => [o.name, o.total, o.completed, o.open, o.overdue, o.dueWeek, o.stale]));
    table('Overdue tasks', taskCols, overdue.map(task));
    table('Upcoming deadlines', taskCols, open.filter((a) => a.due && a.due >= t).map(task));
    table('Tasks needing intervention', taskCols, open.filter((a) => a.status === 'Blocked' || !a.owner).map(task));
    table('Pending tasks', taskCols, open.filter((a) => !M.isOverdue(a, t) && a.status !== 'Blocked').map(task));
    table('Completed tasks', ['ID', 'Action item', 'Experiment', 'Owner', 'Completed', 'Status'], db.actionables.filter((a) => a.status === 'Completed').sort((a, b) => (b.completedDate || '').localeCompare(a.completedDate || '')).map((a) => [a.id, a.title, exp(a.experimentId), a.owner || 'To Be Confirmed', a.completedDate ? fmt(a.completedDate) : NA, a.status]));
  }
  return { kind, title: REPORTS[kind], subtitle: `${db.meta.name}, ${fmt(t)}`, basis: latest ? `Based on records up to the meeting of ${fmt(latest.date)}` : 'No meetings recorded', stats: [['Experiments', db.experiments.length], ['Open actionables', c.open], ['Overdue', c.overdue], ['Completed', c.completed], ['Scale-up projects', db.scaleups.length]], sections: S };
}
