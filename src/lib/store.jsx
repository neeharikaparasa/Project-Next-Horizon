import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { audit, createRecord, decide, nextId, patchRecord, COLLECTIONS } from './approvals.js';
import { today } from './dates.js';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);

// --- saving: a file on this computer when run locally, otherwise this browser only ---
const HEAD = { 'x-pnh': '1' };
const LOCAL = import.meta.env.DEV;
const idb = (mode, fn) => new Promise((ok, no) => {
  const r = indexedDB.open('project-next-horizon', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('kv');
  r.onerror = () => no(r.error);
  r.onsuccess = () => { const tx = r.result.transaction('kv', mode); const q = fn(tx.objectStore('kv')); tx.oncomplete = () => { r.result.close(); ok(q.result); }; tx.onerror = () => no(tx.error); };
});
async function load() {
  if (LOCAL) { const r = await fetch('/__pnh/data', { headers: HEAD }); if (r.ok) return r.json(); return null; }
  return (await idb('readonly', (s) => s.get('db'))) || null;
}
async function save(db) {
  if (LOCAL) {
    const r = await fetch('/__pnh/data', { method: 'PUT', headers: { ...HEAD, 'Content-Type': 'application/json' }, body: JSON.stringify(db) });
    if (!r.ok) { const e = new Error((await r.json().catch(() => ({}))).error || 'The data file could not be written.'); e.conflict = r.status === 409; throw e; }
    return;
  }
  await idb('readwrite', (s) => s.put(db, 'db'));
}
export function checkFile(d) {
  if (!d || typeof d !== 'object' || !d.meta) throw new Error('This is not a Project Next Horizon data file.');
  for (const c of COLLECTIONS) if (!Array.isArray(d[c])) throw new Error(`This file is missing "${c}".`);
  return d;
}

export function StoreProvider({ children }) {
  const [db, setDb] = useState(null);
  const [state, setState] = useState('loading');
  const [toast, setToast] = useState(null);
  const [day, setDay] = useState(today());
  const ref = useRef(null);
  const queue = useRef(Promise.resolve());
  const timer = useRef();
  const say = useCallback((text, bad) => { clearTimeout(timer.current); setToast({ text, bad }); timer.current = setTimeout(() => setToast(null), bad ? 8000 : 3000); }, []);

  useEffect(() => { load().then((d) => { ref.current = d; setDb(d); setState(d ? 'ready' : 'empty'); }).catch(() => setState('empty')); }, []);
  useEffect(() => { const i = setInterval(() => setDay(today()), 60000); return () => clearInterval(i); }, []);

  const commit = useCallback((next, msg) => {
    next.meta.revision = (next.meta.revision || 0) + 1;
    ref.current = next; setDb(next); setState('ready');
    queue.current = queue.current.then(() => save(next)).then(() => msg && say(msg)).catch((e) => say(e.conflict ? 'Not saved: the data was changed in another window. Reload this page.' : `Not saved: ${e.message}`, true));
  }, [say]);

  /** Run one change against a copy. If it throws, nothing is kept. */
  const change = useCallback((fn, msg) => {
    const next = structuredClone(ref.current);
    try { const r = fn(next); commit(next, msg); return r ?? true; } catch (e) { say(e.message, true); return false; }
  }, [commit, say]);

  const api = useMemo(() => {
    const me = () => ref.current.meta.primaryUser;
    const ctx = () => ({ by: me(), at: new Date().toISOString(), date: today(), approval: 'Approved', origin: 'Manual' });
    return {
      say,
      load: (d, msg) => { const n = structuredClone(checkFile(d)); if (LOCAL) n.meta.revision = ref.current?.meta.revision || 0; commit(n, msg); },
      add: (entity, record, msg) => change((d) => { const r = createRecord(d, entity, record, ctx()); audit(d, { by: me(), action: 'Added', entity, recordId: r.id, title: r.title || r.name || r.text }); return r.id; }, msg),
      update: (entity, id, patch, msg, note) => change((d) => { const c = patchRecord(d, entity, id, patch, ctx()); if (!c.length && !note) return; const r = d[entity].find((x) => x.id === id); audit(d, { by: me(), action: 'Edited', entity, recordId: id, title: r.title || r.name || r.text, changes: c, note }); }, msg),
      updateTask: (id, patch, msg) => change((d) => {
        const p = { ...patch };
        const cur = d.actionables.find((a) => a.id === id);
        if (p.status === 'Completed' && cur.status !== 'Completed') p.completedDate = p.completedDate || today();
        if (p.status && p.status !== 'Completed') p.completedDate = null;
        const c = patchRecord(d, 'actionables', id, p, ctx());
        if (c.length) audit(d, { by: me(), action: 'Edited', entity: 'actionables', recordId: id, title: cur.title, changes: c });
      }, msg),
      note: (id, text) => change((d) => {
        const a = d.actionables.find((x) => x.id === id);
        a.notes = [...(a.notes || []), { at: new Date().toISOString(), by: me(), text }];
        patchRecord(d, 'actionables', id, { latestUpdate: text, latestUpdateDate: today() }, ctx());
        audit(d, { by: me(), action: 'Note added', entity: 'actionables', recordId: id, title: a.title, note: text });
      }, 'Note saved'),
      decide: (id, decision, opts, msg) => change((d) => decide(d, id, decision, { by: me(), ...opts }), msg),
      decideMany: (ids, decision, msg) => change((d) => ids.forEach((id) => decide(d, id, decision, { by: me() })), msg),
      confirmBaseline: (meetingId) => change((d) => {
        let n = 0;
        for (const c of ['meetings', 'updates', 'actionables', 'decisions', 'risks', 'milestones', 'results', 'scaleUpdates']) for (const r of d[c]) if (r.approval === 'Baseline' && (r.meetingId === meetingId || r.id === meetingId)) { r.approval = 'Approved'; n += 1; }
        audit(d, { by: me(), action: 'Baseline confirmed', entity: 'meetings', recordId: meetingId, title: `${n} imported records confirmed` });
      }, 'Marked as reviewed'),
      addProposals: (batch) => change((d) => {
        for (const p of batch.proposals) {
          if (d.proposals.some((x) => x.meetingId === p.meetingId && x.kind === 'Meeting record') && p.kind === 'Meeting record') throw new Error('This meeting has already been added for review.');
          d.proposals.push({ ...p, id: nextId(d, 'proposals'), status: 'Pending' });
        }
        audit(d, { by: me(), action: 'Proposals added', title: `${batch.proposals.length} proposed changes added for review` });
      }, 'Added for review'),
    };
  }, [change, commit, say]);

  const inbox = useCallback(async () => { if (!LOCAL) return []; const r = await fetch('/__pnh/inbox', { headers: HEAD }); return r.ok ? r.json() : []; }, []);
  return <Ctx.Provider value={{ db, state, t: day, toast, inbox, local: LOCAL, ...api }}>{children}</Ctx.Provider>;
}
