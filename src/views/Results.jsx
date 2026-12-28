import React, { useState } from 'react';
import { useStore } from '../lib/store.jsx';
import * as M from '../lib/model.js';
import { fmt } from '../lib/dates.js';
import { Badge, Card, Empty, Head, NA, Select, Stats } from '../ui/kit.jsx';
import { Chart } from '../ui/charts.jsx';

export const ResultChart = ({ c }) => <><p className="sm mut" style={{ marginBottom: 6 }}>{c.note}</p><Chart {...c} label={c.title} /><p className="sm mut" style={{ marginTop: 8 }}>{c.source}</p></>;
export default function Results() {
  const { db } = useStore(); const [ph, setPh] = useState(''); const [oc, setOc] = useState('');
  const list = db.experiments.filter((e) => (!ph || e.phase === ph) && (!oc || e.outcome === oc)); const ids = new Set(list.map((e) => e.id)); const n = M.countBy(db.experiments, (e) => e.outcome);
  const res = (id) => db.results.filter((r) => r.experimentId === id).sort((a, b) => b.date.localeCompare(a.date));
  const charts = db.charts.filter((c) => ids.has(c.experimentId)); const withR = list.filter((e) => res(e.id).length); const targets = [...charts.filter((c) => c.target).map((c) => ({ id: c.id, exp: c.experimentId, m: c.title, a: `${c.series[0].values.at(-1)}${c.unit}`, g: `${c.target.value}${c.unit}`, w: `${c.target.label}, actual as of ${c.categories.at(-1)}`, met: c.series[0].values.at(-1) >= c.target.value })), ...db.results.filter((r) => r.target && ids.has(r.experimentId)).map((r) => ({ id: r.id, exp: r.experimentId, m: r.metric, a: r.value, g: r.target, w: fmt(r.date) }))];
  const learn = list.flatMap((e) => [['observations', 'Observation'], ['learnings', 'Learning'], ['recommendations', 'Recommendation'], ['customerFeedback', 'Customer feedback'], ['businessImpact', 'Business impact']].filter(([k]) => e[k]).map(([k, l]) => ({ e, l, v: e[k] })));
  return <><Head title="Results & Insights" sub="Only results stated in the source files or meetings are shown. An experiment is marked successful only after your approval."><Select all="All phases" value={ph} onChange={setPh} options={M.PHASES} /></Head>
    <Stats items={[{ label: 'Completed', value: db.experiments.filter((e) => e.status === 'Completed').length, tone: 'green' }, ...M.OUTCOMES.map((o) => ({ label: o, value: n[o] || 0, on: oc === o, onClick: () => setOc(oc === o ? '' : o) }))]} />
    {charts.length > 0 && <div className="g2">{charts.map((c) => <Card key={c.id} title={c.title}><ResultChart c={c} /></Card>)}</div>}
    <Card title="Actual against target" flush><div style={{ height: 10 }} />{targets.length ? <table><thead><tr><th>Experiment</th><th>Measure</th><th>Actual</th><th>Target</th><th>Note</th></tr></thead><tbody>{targets.map((x) => <tr key={x.id}><td><a className="lk" href={`#/experiments/${x.exp}`}>{M.expName(db, x.exp)}</a></td><td>{x.m}</td><td className="str">{x.a}</td><td>{x.g}</td><td className="sm mut">{x.w}{x.met === false && '. Below target.'}{x.met === true && '. Target met.'}</td></tr>)}</tbody></table> : <Empty>No targets are recorded for this selection.</Empty>}</Card>
    <Card title="Compare experiments" flush><div style={{ height: 10 }} />{withR.length ? <div className="tw"><table><thead><tr><th>Experiment</th><th>Phase</th><th>Status</th><th>Outcome</th><th>Latest results</th></tr></thead><tbody>{withR.map((e) => <tr key={e.id}><td className="wide"><a className="lk ink" href={`#/experiments/${e.id}`}>{e.name}</a></td><td className="nw">{e.phase}</td><td><Badge>{e.status}</Badge></td><td><Badge>{e.outcome}</Badge></td><td>{res(e.id).slice(0, 3).map((r) => <div key={r.id} className="sm" style={{ marginBottom: 4 }}>{r.metric}: <b>{r.value}</b> <span className="mut">({fmt(r.date, false)})</span></div>)}</td></tr>)}</tbody></table></div> : <Empty>No results are recorded for this selection.</Empty>}</Card>
    <Card title="Learnings and recommendations">{learn.length ? <div className="list">{learn.map((x, i) => <div className="li" key={i}><div><b>{x.l}</b>: {x.v}<div className="sm"><a className="lk" href={`#/experiments/${x.e.id}`}>{x.e.name}</a></div></div></div>)}</div> : <p className="mut">None recorded yet. Add them on an experiment's "Results and learnings" tab.</p>}</Card></>;
}
