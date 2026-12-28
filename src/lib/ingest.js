// Turns the structured notes of one meeting into proposed changes.
// Nothing here changes the master records. See docs/weekly-update.md for the format.
import { findTarget } from './approvals.js';

export function parseNotes(text) {
  const out = { meeting: null, summary: '', rows: [] };
  text.split(/\r?\n/).forEach((line, i) => {
    if (!line.trim() || line.startsWith('#')) return;
    const f = line.split('|').map((s) => s.trim());
    if (f[0] === 'M') out.meeting = { date: f[1], file: f[2] };
    else if (f[0] === 'S') out.summary = f.slice(1).join('|');
    else out.rows.push({ type: f[0], f: f.slice(1), line: i + 1 });
  });
  if (!out.meeting || !/^\d{4}-\d{2}-\d{2}$/.test(out.meeting.date)) throw new Error('The notes need a line M|YYYY-MM-DD|filename.');
  if (!out.summary) throw new Error('The notes need a summary line starting with S|.');
  return out;
}

const SIZE = { U: [3, 4], A: [6, 6], T: [4, 4], D: [3, 3], R: [4, 4], X: [4, 4], L: [3, 3], K: [3, 3], G: [3, 3], C: [1, 1], E: [4, 4] };
const secs = (ts) => ts.split(':').reduce((a, b) => a * 60 + Number(b), 0);

/** Find the transcript line nearest to a timestamp. */
export function excerptAt(transcript, ts) {
  if (!transcript || !/^\d+(:\d{2}){1,2}$/.test(ts || '')) return '';
  let best = '';
  for (const line of transcript.split(/\r?\n/)) {
    const m = line.match(/^(?:\d+\t)?([^:]{1,40}?) (\d+(?::\d{2}){1,2}): (.*)$/);
    if (!m) continue;
    if (secs(m[2]) > secs(ts)) break;
    best = `${m[1]}: ${m[3]}`;
  }
  return best.length > 320 ? best.slice(0, 317) + '...' : best;
}

export function buildProposals(notes, db, { transcript = '', scaleupActions = {} } = {}) {
  const { meeting, summary, rows } = notes;
  const meetingId = `MTG-${meeting.date}`;
  if (db.meetings.some((m) => m.id === meetingId) || db.proposals.some((p) => p.meetingId === meetingId && p.kind === 'Meeting record')) throw new Error(`The meeting of ${meeting.date} is already recorded.`);
  const expName = (id) => db.experiments.find((e) => e.id === id)?.name || id;
  const out = [];
  const add = (kind, title, op, reason, ts, experimentId) => out.push({ kind, title, op, reason, experimentId: experimentId || null, meetingId, date: meeting.date, file: meeting.file, ts: ts || '', excerpt: excerptAt(transcript, ts), status: 'Pending' });
  const src = (ts) => ({ meetingId, file: meeting.file, ts: ts || '', excerpt: excerptAt(transcript, ts) });
  add('Meeting record', 'New meeting record', { type: 'create', entity: 'meetings', record: { id: meetingId, date: meeting.date, file: meeting.file, summary, clarifications: rows.filter((r) => r.type === 'C').map((r) => r.f[0]) } }, 'New meeting transcript');
  const seen = new Set();
  for (const { type, f, line } of rows) {
    const size = SIZE[type];
    if (!size) throw new Error(`Line ${line}: unknown record type "${type}".`);
    if (f.length < size[0] || f.length > size[1]) throw new Error(`Line ${line}: "${type}" has ${f.length} fields, expected ${size.join(' to ')}.`);
    if ('UDRXLKG'.includes(type) || type === 'A') {
      const id = type === 'A' ? f[1] : f[0];
      if (id !== 'GEN' && !db.experiments.some((e) => e.id === id)) throw new Error(`Line ${line}: experiment ${id} does not exist.`);
    }
    const exp = (id) => (id === 'GEN' ? null : id);
    if (type === 'E') {
      add('New experiment', f[1], { type: 'create', entity: 'experiments', record: { id: f[0], phase: 'Next Set', name: f[1], owner: f[2] === '-' ? '' : f[2], objective: f[3], status: 'Not Started', outcome: 'Not Yet Evaluated', stores: [], kpis: [], links: [], sourceFile: meeting.file } }, 'New experiment mentioned in the meeting', '', f[0]);
    } else if (type === 'U') {
      const [id, ts, text, status] = f;
      const e = db.experiments.find((x) => x.id === id);
      add('Experiment update', expName(id), { type: 'create', entity: 'updates', record: { experimentId: id, meetingId, date: meeting.date, text, status: status || null, source: src(ts) } }, 'Progress discussed in the meeting', ts, id);
      if (status && e && e.status !== status) add('Experiment status', expName(id), { type: 'update', entity: 'experiments', id, patch: { status } }, text, ts, id);
    } else if (type === 'A') {
      const [key, e, owner, due, ts, text] = f;
      if (due !== '-' && !/^\d{4}-\d{2}-\d{2}$/.test(due)) throw new Error(`Line ${line}: due date must be YYYY-MM-DD or "-".`);
      if (seen.has(key)) throw new Error(`Line ${line}: action "${key}" appears twice.`);
      seen.add(key);
      const cur = findTarget(db, { entity: 'actionables', key });
      const own = owner === '-' ? '' : owner;
      if (!cur) {
        add('New actionable', text, { type: 'create', entity: 'actionables', record: { key, title: text, experimentId: exp(e), scaleupId: scaleupActions[key] || null, owner: own, supporting: [], meetingId, meetingDate: meeting.date, due: due === '-' ? null : due, priority: null, status: 'Pending', description: '', dependencies: '', latestUpdate: 'Raised in this meeting', latestUpdateDate: meeting.date, completedDate: null, notes: [], source: src(ts) } }, own ? 'New task agreed in the meeting' : 'New task without an owner', ts, exp(e));
      } else {
        const patch = { latestUpdate: text, latestUpdateDate: meeting.date };
        if (text !== cur.title) patch.title = text;
        if (cur.status === 'Completed' || cur.status === 'Cancelled') Object.assign(patch, { status: 'Pending', completedDate: null });
        add('Update to actionable', cur.title, { type: 'update', entity: 'actionables', id: cur.id, patch }, 'Existing task discussed again', ts, cur.experimentId);
        if (own && own !== cur.owner) add('Ownership change', cur.title, { type: 'update', entity: 'actionables', id: cur.id, patch: { owner: own } }, 'A different owner was named', ts, cur.experimentId);
        if (due !== '-' && due !== cur.due) add('Timeline change', cur.title, { type: 'update', entity: 'actionables', id: cur.id, patch: { due } }, cur.due ? 'A new due date was agreed' : 'A due date was agreed', ts, cur.experimentId);
      }
    } else if (type === 'T') {
      const [key, ts, status, text] = f;
      const cur = findTarget(db, { entity: 'actionables', key });
      if (!cur && !rows.some((r) => r.type === 'A' && r.f[0] === key)) throw new Error(`Line ${line}: action "${key}" does not exist.`);
      add('Update to actionable', cur?.title || key, { type: 'update', entity: 'actionables', key, patch: { status, latestUpdate: text, latestUpdateDate: meeting.date, ...(status === 'Completed' ? { completedDate: meeting.date } : {}) } }, text, ts, cur?.experimentId);
    } else if (type === 'D') {
      add('Decision', f[2], { type: 'create', entity: 'decisions', record: { experimentId: exp(f[0]), meetingId, date: meeting.date, text: f[2], source: src(f[1]) } }, 'Decision confirmed in the meeting', f[1], exp(f[0]));
    } else if (type === 'R' || type === 'X') {
      const [e, key, ts, text] = f;
      const cur = db.risks.find((r) => r.key === key && r.experimentId === exp(e) && r.status === 'Open');
      if (type === 'X') {
        if (!cur) add('Risk or dependency', text, { type: 'create', entity: 'risks', record: { key, experimentId: exp(e), meetingId, date: meeting.date, lastRaised: meeting.date, text, status: 'Resolved', resolvedDate: meeting.date, resolution: text, source: src(ts) } }, 'Dependency reported as resolved', ts, exp(e));
        else add('Risk or dependency', cur.text, { type: 'update', entity: 'risks', id: cur.id, patch: { status: 'Resolved', resolvedDate: meeting.date, resolution: text } }, text, ts, exp(e));
      } else if (cur) add('Risk or dependency', cur.text, { type: 'update', entity: 'risks', id: cur.id, patch: { text, lastRaised: meeting.date } }, 'Risk raised again', ts, exp(e));
      else add('Risk or dependency', text, { type: 'create', entity: 'risks', record: { key, experimentId: exp(e), meetingId, date: meeting.date, lastRaised: meeting.date, text, status: 'Open', source: src(ts) } }, 'New risk or dependency', ts, exp(e));
    } else if (type === 'L') {
      add('Timeline change', f[2], { type: 'create', entity: 'milestones', record: { experimentId: exp(f[0]), meetingId, recorded: meeting.date, date: f[1] === '-' ? null : f[1], text: f[2], source: src('') } }, 'Date or commitment mentioned in the meeting', '', exp(f[0]));
    } else if (type === 'K') {
      add('New result', f[1], { type: 'create', entity: 'results', record: { experimentId: exp(f[0]), meetingId, date: meeting.date, metric: f[1], value: f[2], source: src('') } }, 'Result reported in the meeting', '', exp(f[0]));
    } else if (type === 'G') {
      const su = db.scaleups.find((s) => s.experimentId === f[0]);
      add('Scale-up update', expName(f[0]), { type: 'create', entity: 'scaleUpdates', record: { experimentId: f[0], scaleupId: su?.id || null, meetingId, date: meeting.date, text: f[2], source: src(f[1]) } }, 'Scale-up discussed in the meeting', f[1], f[0]);
    } else if (type === 'C') {
      add('Clarification', f[0], { type: 'note' }, 'Unclear or conflicting information in the meeting');
    }
  }
  return out;
}
