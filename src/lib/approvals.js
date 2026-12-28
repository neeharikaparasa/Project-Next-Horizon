// Every change to the master records goes through these functions.
// They change `db` in place, so callers pass a copy.
export const PREFIX = { experiments: 'EXP', actionables: 'ACT', meetings: 'MTG', updates: 'UPD', decisions: 'DEC', risks: 'RSK', milestones: 'MLS', results: 'RES', scaleups: 'SU', scaleUpdates: 'SUU', proposals: 'PRP', audit: 'AUD', followups: 'FUP' };
export const COLLECTIONS = [...Object.keys(PREFIX), 'members', 'charts'];

export function emptyDb() {
  const db = { version: 1, meta: { name: 'Project Next Horizon', primaryUser: 'Neeha' } };
  for (const c of COLLECTIONS) db[c] = [];
  return db;
}

export function nextId(db, entity) {
  const p = PREFIX[entity];
  const max = db[entity].reduce((m, r) => { const n = r.id.startsWith(p + '-') ? parseInt(r.id.slice(p.length + 1), 10) : 0; return Math.max(m, n || 0); }, 0);
  return `${p}-${String(max + 1).padStart(entity === 'scaleups' ? 2 : 3, '0')}`;
}

export function audit(db, e) {
  db.audit.push({ id: nextId(db, 'audit'), at: e.at || new Date().toISOString(), by: e.by, action: e.action, entity: e.entity || null, recordId: e.recordId || null, title: e.title || '', changes: e.changes || [], note: e.note || '' });
}

/** Apply a patch, keeping the previous value of every changed field. */
export function patchRecord(db, entity, id, patch, ctx) {
  const rec = db[entity].find((r) => r.id === id);
  if (!rec) throw new Error(`Record ${id} was not found.`);
  const changes = [];
  rec.history = rec.history || [];
  for (const [field, to] of Object.entries(patch)) {
    const from = rec[field] ?? null;
    if (JSON.stringify(from) === JSON.stringify(to ?? null)) continue;
    changes.push({ field, from, to: to ?? null });
    rec.history.push({ date: ctx.date, meetingId: ctx.meetingId || null, field, from, to: to ?? null, by: ctx.by, origin: ctx.origin || 'Manual' });
    rec[field] = to ?? null;
  }
  return changes;
}

export function createRecord(db, entity, record, ctx) {
  if (record.key && entity !== 'risks' && db[entity].some((r) => r.key === record.key)) throw new Error('This record already exists.');
  const rec = { ...record, id: record.id || nextId(db, entity), history: record.history || [], origin: ctx.origin || 'Manual', approval: ctx.approval, recordedAt: ctx.at.slice(0, 10) };
  if (db[entity].some((r) => r.id === rec.id)) throw new Error(`${rec.id} already exists.`);
  db[entity].push(rec);
  return rec;
}

export const findTarget = (db, op) => (op.entity && db[op.entity] ? db[op.entity].find((r) => (op.id ? r.id === op.id : op.key && r.key === op.key)) : null) || null;

/** Apply an approved proposal. `edited` replaces the proposed values. */
export function applyProposal(db, p, { by, at = new Date().toISOString(), approval = 'Approved', edited, note, quiet } = {}) {
  const date = p.date || at.slice(0, 10);
  const ctx = { by, at, date, meetingId: p.meetingId, origin: 'AI-extracted', approval };
  let changes = [];
  let recordId = null;
  if (p.op.type === 'create') {
    recordId = createRecord(db, p.op.entity, { ...p.op.record, ...(edited || {}) }, ctx).id;
  } else if (p.op.type === 'update') {
    const target = findTarget(db, p.op);
    if (!target) throw new Error('The related record does not exist yet. Approve the new record first.');
    recordId = target.id;
    changes = patchRecord(db, p.op.entity, target.id, { ...p.op.patch, ...(edited || {}) }, ctx);
  } else {
    recordId = p.op.id || null;
  }
  if (!quiet) audit(db, { at, by, action: edited ? 'Approved with edits' : 'Approved', entity: p.op.entity, recordId, title: p.title, changes, note });
  return { recordId, changes };
}

export function decide(db, proposalId, decision, { by, edited, note } = {}) {
  const p = db.proposals.find((x) => x.id === proposalId);
  if (!p) throw new Error('Proposal not found.');
  if (p.status === 'Approved' || p.status === 'Rejected') throw new Error('This change has already been decided.');
  const at = new Date().toISOString();
  if (decision === 'Approved') {
    if (p.op.type === 'note' && !note) throw new Error('Enter an answer first.');
    p.recordId = applyProposal(db, p, { by, at, edited, note }).recordId;
    if (edited) p.edited = edited;
  } else {
    audit(db, { at, by, action: decision, entity: p.op.entity, recordId: p.op.id || null, title: p.title, note });
  }
  p.status = decision;
  p.decidedAt = at;
  p.decidedBy = by;
  p.decisionNote = note || p.decisionNote || '';
}
