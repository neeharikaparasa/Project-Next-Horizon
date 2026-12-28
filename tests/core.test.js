import test from 'node:test';
import assert from 'node:assert/strict';
import { applyProposal, createRecord, decide, emptyDb, nextId } from '../src/lib/approvals.js';
import { buildProposals, excerptAt, parseNotes } from '../src/lib/ingest.js';
import * as M from '../src/lib/model.js';
import { buildReport } from '../src/lib/reports.js';
import { weekEnd, weekStart } from '../src/lib/dates.js';

const seed = () => {
  const db = emptyDb();
  const ctx = { by: 'x', at: '2026-01-01T00:00:00Z', approval: 'Baseline' };
  createRecord(db, 'experiments', { id: 'P1-01', phase: 'Phase 1', name: 'Alpha', owner: 'Ann, Bob', status: 'Not Started', outcome: 'Not Yet Evaluated', stores: [], kpis: [], links: [] }, ctx);
  return db;
};
const n1 = 'M|2026-01-06|a.docx\nS|First meeting\nU|P1-01|1:00|Started|In Progress\nA|k1|P1-01|Ann|2026-01-10|2:00|Do the thing\nR|P1-01|r1|3:00|A risk';
const n2 = 'M|2026-01-13|b.docx\nS|Second\nA|k1|P1-01|Bob|2026-01-20|2:00|Do the thing again\nX|P1-01|r1|3:00|Fixed\nC|What is the date?';
const load = (db, text) => { for (const p of buildProposals(parseNotes(text), db)) db.proposals.push({ ...p, id: nextId(db, 'proposals') }); };
const approveAll = (db) => { for (const p of db.proposals) if (p.status === 'Pending') decide(db, p.id, 'Approved', { by: 'N', note: p.op.type === 'note' ? 'ok' : '' }); };

test('proposals do not change the master records until approved', () => {
  const db = seed(); load(db, n1);
  assert.equal(db.actionables.length, 0); assert.equal(db.meetings.length, 0); assert.equal(db.experiments[0].status, 'Not Started');
  approveAll(db);
  assert.equal(db.actionables.length, 1); assert.equal(db.experiments[0].status, 'In Progress');
  assert.equal(db.actionables[0].approval, 'Approved');
  assert.equal(db.audit.length, db.proposals.length);
});
test('rejecting leaves records alone and is logged', () => {
  const db = seed(); load(db, n1);
  const before = JSON.stringify([db.experiments, db.actionables]);
  for (const p of db.proposals) decide(db, p.id, 'Rejected', { by: 'N' });
  assert.equal(JSON.stringify([db.experiments, db.actionables]), before);
  assert.ok(db.audit.every((a) => a.action === 'Rejected'));
  assert.throws(() => decide(db, db.proposals[0].id, 'Approved', { by: 'N' }));
});
test('a repeated task is updated, not duplicated, and keeps its history', () => {
  const db = seed(); load(db, n1); approveAll(db); load(db, n2);
  assert.deepEqual(db.proposals.slice(-6).map((p) => p.kind), ['Meeting record', 'Update to actionable', 'Ownership change', 'Timeline change', 'Risk or dependency', 'Clarification']);
  approveAll(db);
  assert.equal(db.actionables.length, 1);
  const a = db.actionables[0];
  assert.equal(a.owner, 'Bob'); assert.equal(a.due, '2026-01-20');
  assert.equal(M.valueAt(a, 'owner', '2026-01-06'), 'Ann'); assert.equal(M.valueAt(a, 'due', '2026-01-06'), '2026-01-10');
  assert.equal(db.risks[0].status, 'Resolved');
  const ch = M.changesFor(db, 'MTG-2026-01-13');
  assert.ok(ch.list.some((c) => c.type === 'Delayed' && c.area === 'Due date'));
  assert.ok(ch.list.some((c) => c.type === 'Resolved'));
  assert.equal(ch.before['Open risks and dependencies'], 1); assert.equal(ch.after['Open risks and dependencies'], 0);
});
test('edits made before approval are what gets saved', () => {
  const db = seed(); load(db, n1);
  const p = db.proposals.find((x) => x.kind === 'New actionable');
  decide(db, p.id, 'Approved', { by: 'N', edited: { owner: 'Bob', due: null } });
  assert.equal(db.actionables[0].owner, 'Bob'); assert.equal(db.actionables[0].due, null);
  assert.equal(db.audit.at(-1).action, 'Approved with edits');
});
test('the same meeting cannot be added twice, and bad notes are refused', () => {
  const db = seed(); load(db, n1);
  assert.throws(() => load(db, n1), /already recorded/);
  assert.throws(() => load(seed(), 'M|2026-01-06|a\nS|s\nU|P9-99|1:00|x'), /does not exist/);
  assert.throws(() => load(seed(), 'M|2026-01-06|a\nS|s\nA|k|P1-01|Ann|soon|1:00|x'), /due date/);
});
test('update proposal for a missing record fails without side effects', () => {
  const db = seed();
  assert.throws(() => applyProposal(db, { op: { type: 'update', entity: 'actionables', key: 'zz', patch: { status: 'Completed' } } }, { by: 'N' }));
});
test('shown status follows due dates', () => {
  const a = { status: 'Pending', due: '2026-01-10' };
  assert.equal(M.shownStatus(a, '2026-01-11'), 'Overdue'); assert.equal(M.shownStatus(a, '2026-01-10'), 'Due Soon'); assert.equal(M.shownStatus(a, '2026-01-01'), 'Pending');
  assert.equal(M.shownStatus({ ...a, status: 'Completed' }, '2026-02-01'), 'Completed');
  assert.equal(M.shownStatus({ status: 'Pending', due: null }, '2026-02-01'), 'Pending');
});
test('weeks run Monday to Sunday', () => { assert.equal(weekStart('2026-12-27'), '2026-12-21'); assert.equal(weekEnd('2026-12-28'), '2027-01-03'); });
test('excerpts come from the line at or before the timestamp', () => {
  const t = 'Ann 0:30: hello\nBob 1:05: agreed\nAnn 1:02:00: late';
  assert.equal(excerptAt(t, '1:10'), 'Bob: agreed'); assert.equal(excerptAt(t, '1:02:01'), 'Ann: late'); assert.equal(excerptAt(t, '-'), '');
});
test('every report builds with and without data', () => {
  const db = seed(); load(db, n1); approveAll(db);
  for (const d of [db, emptyDb()]) for (const k of ['weekly', 'monthly', 'actions']) {
    const r = buildReport(d, k, '2026-01-15');
    for (const s of r.sections) if (s.rows) for (const row of s.rows) assert.equal(row.length, s.cols.length, s.title);
  }
});
