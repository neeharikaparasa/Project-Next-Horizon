// Weekly helper. Never writes to the master records: it only prepares proposed changes for review.
//   node tools/weekly.mjs context              what is already recorded, for matching
//   node tools/weekly.mjs build YYYY-MM-DD     notes -> proposed changes
import fs from 'node:fs';
import { buildProposals, parseNotes } from '../src/lib/ingest.js';

const DATA = 'private/data/master.pnh.json';
const [cmd = 'context', date] = process.argv.slice(2);
if (!fs.existsSync(DATA)) { console.error(`${DATA} was not found.`); process.exit(1); }
const db = JSON.parse(fs.readFileSync(DATA, 'utf8'));
if (cmd === 'context') {
  const last = db.meetings.map((m) => m.date).sort().at(-1);
  console.log(`Last recorded meeting: ${last || 'none'}\n\nEXPERIMENTS id|name|owner|status`);
  for (const e of db.experiments) console.log([e.id, e.name, e.owner || '-', e.status].join('|'));
  console.log('\nTEAM\n' + db.members.map((m) => m.name).join(', '));
  console.log('\nOPEN ACTIONS key|experiment|owner|due|title');
  for (const a of db.actionables.filter((x) => !['Completed', 'Cancelled'].includes(x.status))) console.log([a.key || a.id, a.experimentId || 'GEN', a.owner || '-', a.due || '-', a.title].join('|'));
  console.log('\nOPEN RISKS experiment|key|text');
  for (const r of db.risks.filter((x) => x.status === 'Open')) console.log([r.experimentId || 'GEN', r.key, r.text].join('|'));
} else if (cmd === 'build' && /^\d{4}-\d{2}-\d{2}$/.test(date || '')) {
  const notes = parseNotes(fs.readFileSync(`private/extraction/${date}.txt`, 'utf8'));
  if (notes.meeting.date !== date) throw new Error('The date in the notes does not match the file name.');
  const tx = `private/transcripts/${date}.txt`;
  const proposals = buildProposals(notes, db, { transcript: fs.existsSync(tx) ? fs.readFileSync(tx, 'utf8') : '', scaleupActions: db.meta.scaleupActions || {} });
  const names = new Set(db.members.map((m) => m.name));
  const unknown = [...new Set(proposals.map((p) => p.op.record?.owner || p.op.patch?.owner).filter((o) => o && !names.has(o)))];
  fs.mkdirSync('private/proposals', { recursive: true });
  fs.writeFileSync(`private/proposals/${date}.json`, JSON.stringify({ meetingId: `MTG-${date}`, date, proposals }, null, 1));
  console.log(`private/proposals/${date}.json: ${proposals.length} proposed changes. Open Review & Approvals in the app to decide on them.`);
  if (unknown.length) console.log(`Check these owner names, they are not in the team list: ${unknown.join(', ')}`);
} else { console.error('Use: context, or build YYYY-MM-DD'); process.exit(1); }
