import React, { useMemo, useState } from 'react';
import { useStore } from '../lib/store.jsx';
import { REPORTS, buildReport } from '../lib/reports.js';
import { exportExcel, exportPdf } from '../lib/export.js';
import { Badge, Card, Head, Icon, Stats, Tabs } from '../ui/kit.jsx';
import { TONE } from '../lib/model.js';

export default function Reports() {
  const { db, t, say } = useStore(); const [k, setK] = useState('weekly'); const [busy, setBusy] = useState(false); const r = useMemo(() => buildReport(db, k, t), [db, k, t]);
  const run = async (f) => { setBusy(true); try { await f(r, t); say('Report downloaded'); } catch (e) { say(`The report could not be created: ${e.message}`, true); } setBusy(false); };
  return <><Head title="Reports" sub="Reports use the approved records at the time you download them."><button className="btn" disabled={busy} onClick={() => run(exportExcel)}><Icon n="down" s={15} />Download Excel</button><button className="btn pri" disabled={busy} onClick={() => run(exportPdf)}><Icon n="down" s={15} />Download PDF</button></Head>
    <Tabs value={k} onChange={setK} items={Object.entries(REPORTS)} /><div><h2 style={{ fontSize: '1.3rem' }}>{r.title}</h2><p className="mut">{r.subtitle}. {r.basis}.</p></div><Stats items={r.stats.map(([label, value]) => ({ label, value }))} />
    {r.sections.map((s) => <Card key={s.title} title={s.title} flush={!!s.rows?.length}>{s.rows?.length ? <><div style={{ height: 10 }} /><div className="tw" style={{ maxHeight: 420 }}><table><thead><tr>{s.cols.map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{s.rows.map((x, i) => <tr key={i}>{x.map((v, j) => <td key={j}>{TONE[v] ? <Badge>{v}</Badge> : v}</td>)}</tr>)}</tbody></table></div></> : <div className="stack" style={{ gap: 6 }}>{(s.lines || [s.empty]).map((l, i) => <p key={i} style={{ maxWidth: '100ch' }}>{l}</p>)}</div>}</Card>)}</>;
}
