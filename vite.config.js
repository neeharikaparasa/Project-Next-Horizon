import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Local only: while the app runs on this computer it reads and saves its data in
// private/data/, which git ignores. None of this is part of the published site.
const DATA = path.resolve('private/data/master.pnh.json');
const BACKUPS = path.resolve('private/data/backups');
const INBOX = path.resolve('private/proposals');

function localData() {
  const send = (res, code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json'); res.setHeader('Cache-Control', 'no-store'); res.end(typeof body === 'string' ? body : JSON.stringify(body)); };
  const isLocal = (req) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(req.headers.host || '') && req.headers['x-pnh'] === '1';
  return {
    name: 'pnh-local-data',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__pnh', (req, res) => {
        if (!isLocal(req)) return send(res, 403, { error: 'Not allowed' });
        const url = (req.url || '').split('?')[0];
        if (req.method === 'GET' && url === '/data') return fs.existsSync(DATA) ? send(res, 200, fs.readFileSync(DATA, 'utf8')) : send(res, 404, { error: 'No data file' });
        if (req.method === 'GET' && url === '/inbox') {
          const files = fs.existsSync(INBOX) ? fs.readdirSync(INBOX).filter((f) => f.endsWith('.json')).sort() : [];
          return send(res, 200, files.map((f) => ({ name: f, ...JSON.parse(fs.readFileSync(path.join(INBOX, f), 'utf8')) })));
        }
        if (req.method === 'PUT' && url === '/data') {
          const chunks = [];
          req.on('data', (c) => chunks.push(c));
          req.on('end', () => {
            try {
              const text = Buffer.concat(chunks).toString('utf8');
              const db = JSON.parse(text);
              if (!Array.isArray(db.experiments) || !Array.isArray(db.audit)) throw new Error('Not a project data file');
              // Refuse to overwrite a newer save made in another window.
              const cur = fs.existsSync(DATA) ? JSON.parse(fs.readFileSync(DATA, 'utf8')) : null;
              if (cur && (cur.meta.revision || 0) !== (db.meta.revision || 0) - 1) return send(res, 409, { error: 'The data was changed in another window.' });
              fs.mkdirSync(BACKUPS, { recursive: true });
              if (cur) {
                const day = path.join(BACKUPS, `${new Date().toISOString().slice(0, 10)}.pnh.json`);
                if (!fs.existsSync(day)) fs.copyFileSync(DATA, day);
              }
              fs.writeFileSync(`${DATA}.tmp`, text);
              fs.renameSync(`${DATA}.tmp`, DATA);
              send(res, 200, { ok: true });
            } catch (e) { send(res, 400, { error: e.message }); }
          });
          return undefined;
        }
        return send(res, 404, { error: 'Not found' });
      });
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), localData()],
  server: { host: 'localhost', port: 5190, watch: { ignored: ['**/private/**', '**/material/**'] }, fs: { deny: ['.env', '.env.*', '**/private/**', '**/material/**', '**/.git/**'] } },
  build: { chunkSizeWarningLimit: 700 },
});
