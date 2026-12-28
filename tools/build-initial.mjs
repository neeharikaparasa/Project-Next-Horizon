// Builds the first dataset from the private notes. Output stays in private/, which git ignores.
import fs from 'node:fs';
import { emptyDb, applyProposal, audit, nextId, createRecord } from '../src/lib/approvals.js';
import { parseNotes, buildProposals } from '../src/lib/ingest.js';

const P = 'private';
const out = `${P}/data/master.pnh.json`;
if (fs.existsSync(out) && !process.argv.includes('--force')) {
  console.error(`${out} already exists and may hold your approvals. Run with --force to replace it (a backup is kept).`);
  process.exit(1);
}
const read = (f) => fs.readFileSync(f, 'utf8');
const cfg = JSON.parse(read(`${P}/config/overrides.json`));
const db = emptyDb();
Object.assign(db.meta, cfg.project, { primaryUser: cfg.primaryUser, scaleupActions: cfg.scaleupActions });
const at = new Date().toISOString();
const ctx = { at, by: 'Initial import', approval: 'Baseline', origin: 'AI-extracted' };
db.members = cfg.members;
db.charts = cfg.charts;
for (const e of JSON.parse(read(`${P}/config/experiments.json`))) {
  createRecord(db, 'experiments', { stores: [], outcome: 'Not Yet Evaluated', status: 'Not Started', actualStart: null, plannedStart: null, expectedEnd: null, actualEnd: null, progress: null, links: cfg.links[e.id] || [], ...e }, ctx);
}
for (const s of cfg.scaleups) createRecord(db, 'scaleups', { plannedStart: null, targetEnd: null, progress: null, ...s }, ctx);

const extra = read(`${P}/config/status.txt`).split(/\r?\n/).filter((l) => l && !l.startsWith('#')).map((l) => l.split('|'));
for (const file of fs.readdirSync(`${P}/extraction`).sort()) {
  const notes = parseNotes(read(`${P}/extraction/${file}`));
  const { date } = notes.meeting;
  const transcript = read(`${P}/transcripts/${file}`);
  const run = (list) => list.forEach((p) => p.kind !== 'Clarification' && applyProposal(db, p, { by: ctx.by, at, approval: 'Baseline', quiet: true }));
  const props = buildProposals(notes, db, { transcript, scaleupActions: cfg.scaleupActions });
  run(props);
  const meetingId = `MTG-${date}`;
  for (const [t, d, ...r] of extra.filter((x) => x[1] === date)) {
    if (t === 'T') run([{ op: { type: 'update', entity: 'actionables', key: r[0], patch: { status: r[1], latestUpdate: r[2], latestUpdateDate: d, ...(r[1] === 'Completed' ? { completedDate: d } : {}) } }, date: d, meetingId }]);
    if (t === 'X') {
      const risk = db.risks.find((k) => k.key === r[1] && k.experimentId === r[0] && k.status === 'Open');
      if (!risk) throw new Error(`No open risk ${r[1]} on ${d}`);
      run([{ op: { type: 'update', entity: 'risks', id: risk.id, patch: { status: 'Resolved', resolvedDate: d, resolution: r[2] } }, date: d, meetingId }]);
    }
  }
  for (const p of props.filter((x) => x.kind === 'Clarification')) db.proposals.push({ ...p, id: nextId(db, 'proposals') });
}
for (const x of extra) if (!db.meetings.some((m) => m.date === x[1])) throw new Error(`status.txt: no meeting on ${x[1]}`);

// Statuses taken from the inventory file belong to the import, not to a meeting.
for (const [id, o] of Object.entries(cfg.experiments)) {
  const e = db.experiments.find((x) => x.id === id);
  for (const [k, v] of Object.entries(o)) if (k !== 'status') e[k] = v;
  if (o.status && e.status !== o.status) applyProposal(db, { op: { type: 'update', entity: 'experiments', id, patch: { status: o.status } }, date: at.slice(0, 10), meetingId: null }, { by: ctx.by, at, quiet: true });
}
for (const r of cfg.extraResults) createRecord(db, 'results', { ...r, meetingId: null, source: { file: cfg.extraResultsFile } }, ctx);

const names = new Set(db.members.map((m) => m.name));
for (const a of db.actionables) if (a.owner && !names.has(a.owner)) throw new Error(`Unknown owner ${a.owner} on ${a.id}`);
const meetingOf = (d) => db.meetings.find((m) => m.date === d);
const push = (p) => db.proposals.push({ id: nextId(db, 'proposals'), status: 'Pending', ts: '', excerpt: '', meetingId: meetingOf(p.date)?.id || null, file: meetingOf(p.date)?.file || '', ...p });
for (const r of cfg.review) {
  if (!meetingOf(r.date)) throw new Error(`review: no meeting on ${r.date}`);
  const rec = db[r.entity].find((x) => x.id === r.id);
  push({ kind: r.kind, title: r.question || rec.name, experimentId: rec.experimentId || rec.id, date: r.date, reason: r.question ? 'Conflicting or missing information in the source files' : r.reason, op: r.patch ? { type: 'update', entity: r.entity, id: r.id, patch: r.patch } : { type: 'note', entity: r.entity, id: r.id } });
}
for (const [t, d, key, status, text] of extra) {
  if (t !== 'P') continue;
  const a = db.actionables.find((x) => x.key === key);
  if (!a) throw new Error(`status.txt: no action ${key}`);
  if (['Completed', 'Cancelled'].includes(a.status)) throw new Error(`${key} is already ${a.status}`);
  push({ kind: 'Update to actionable', title: a.title, experimentId: a.experimentId, date: d, reason: text, op: { type: 'update', entity: 'actionables', id: a.id, patch: { status, completedDate: d } } });
}
audit(db, { at, by: ctx.by, action: 'Initial import', title: `${db.experiments.length} experiments and ${db.meetings.length} meetings imported`, note: 'Records are marked as baseline until reviewed.' });
if (fs.existsSync(out)) { fs.mkdirSync(`${P}/data/backups`, { recursive: true }); fs.copyFileSync(out, `${P}/data/backups/${at.replace(/[:.]/g, '-')}.pnh.json`); }
fs.mkdirSync(`${P}/data`, { recursive: true });
fs.writeFileSync(out, JSON.stringify(db));
const count = (k) => db[k].reduce((o, r) => ({ ...o, [r.status]: (o[r.status] || 0) + 1 }), {});
console.log('Written', out, Object.fromEntries(['experiments', 'actionables', 'meetings', 'updates', 'decisions', 'risks', 'milestones', 'results', 'scaleUpdates', 'proposals'].map((k) => [k, db[k].length])));
console.log('Actionables', count('actionables'), 'Risks', count('risks'), 'Experiments', count('experiments'));
