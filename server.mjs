import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, 'dist');
const PORT = Number(process.env.PORT || 3000);

const CRAFTY_URL = (process.env.CRAFTY_URL || 'https://149.130.181.44:8443').replace(/\/+$/, '');
const SERVER_ID = process.env.CRAFTY_SERVER_ID || '270c473f-20dc-4244-83fe-ba29577c6193';
const CRAFTY_TOKEN =
  process.env.CRAFTY_TOKEN ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoxLCJpYXQiOjE3OTcwNDI1ODAsInRva2VuX2lkIjoxfQ.PNXJezAys2ohqfbDcrdGTiJH9K3kl1jpzKwub_yHNLw';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
};

function craftyRequest(method, endpoint, body, contentType = 'application/json') {
  const url = new URL(`/api/v2${endpoint}`, CRAFTY_URL);
  const isHttps = url.protocol === 'https:';
  const payload =
    body === undefined
      ? undefined
      : Buffer.isBuffer(body)
        ? body
        : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body), 'utf8');

  return new Promise((resolve, reject) => {
    const req = (isHttps ? https : http).request(
      {
        hostname: url.hostname,
        port: url.port || (isHttps ? 443 : 80),
        path: url.pathname + url.search,
        method,
        rejectUnauthorized: false,
        agent: false,
        timeout: 15000,
        headers: {
          Authorization: `Bearer ${CRAFTY_TOKEN}`,
          Connection: 'close',
          ...(payload !== undefined
            ? { 'Content-Type': contentType, 'Content-Length': String(payload.length) }
            : {}),
        },
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const text = Buffer.concat(chunks).toString('utf8');
          try {
            const parsed = JSON.parse(text);
            if ((res.statusCode || 500) >= 400) reject(new Error(parsed?.error_data || parsed?.error || text));
            else resolve(parsed);
          } catch {
            if ((res.statusCode || 500) >= 400) reject(new Error(text));
            else resolve({ raw: text });
          }
        });
      },
    );
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Crafty API timeout'));
    });
    if (payload !== undefined) req.write(payload);
    req.end();
  });
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    res.end();
    return;
  }

  try {
    if (url.pathname === '/api/overview' && req.method === 'GET') {
      const [srv, host, logs] = await Promise.all([
        craftyRequest('GET', `/servers/${SERVER_ID}/stats`),
        craftyRequest('GET', `/crafty/stats`).catch(() => ({ data: {} })),
        craftyRequest('GET', `/servers/${SERVER_ID}/logs?raw=true&colors=false`),
      ]);
      sendJson(res, 200, {
        ok: true,
        server: srv?.data || {},
        host: host?.data || {},
        logs: Array.isArray(logs?.data) ? logs.data.slice(-60) : [],
      });
      return;
    }

    if (url.pathname === '/api/command' && req.method === 'POST') {
      const { command } = await readJsonBody(req);
      if (!command || typeof command !== 'string') {
        sendJson(res, 400, { ok: false, error: 'Missing command' });
        return;
      }
      await craftyRequest('POST', `/servers/${SERVER_ID}/stdin`, command.trim(), 'text/plain');
      sendJson(res, 200, { ok: true, command: command.trim() });
      return;
    }

    if (url.pathname === '/api/mods' && req.method === 'GET') {
      const files = await craftyRequest('POST', `/servers/${SERVER_ID}/files`, {
        path: `/crafty/servers/${SERVER_ID}/mods`,
      });
      const raw = files?.data || {};
      const mods = Object.entries(raw)
        .filter(([k, v]) => k !== 'root_path' && v && !v.dir)
        .map(([name, info]) => ({
          name,
          enabled: !name.endsWith('.disabled'),
          size: info.size || '',
          modified: info.modified || '',
        }))
        .sort((a, b) => (b.modified || '').localeCompare(a.modified || ''));
      sendJson(res, 200, { ok: true, total: mods.length, mods });
      return;
    }

    if (url.pathname === '/api/players' && req.method === 'GET') {
      const [ucRes, opsRes] = await Promise.all([
        craftyRequest('POST', `/servers/${SERVER_ID}/files`, { path: `/crafty/servers/${SERVER_ID}/usercache.json` }).catch(() => null),
        craftyRequest('POST', `/servers/${SERVER_ID}/files`, { path: `/crafty/servers/${SERVER_ID}/ops.json` }).catch(() => null),
      ]);
      let users = [];
      let ops = [];
      try { users = JSON.parse(ucRes?.data?.content || '[]'); } catch {}
      try { ops = JSON.parse(opsRes?.data?.content || '[]'); } catch {}
      const opUuids = new Set(ops.map((o) => String(o.uuid || '').toLowerCase()));
      const seen = new Set();
      const players = [];
      for (const u of users) {
        if (!u?.uuid || !u?.name || seen.has(u.uuid)) continue;
        seen.add(u.uuid);
        players.push({
          uuid: u.uuid,
          name: u.name,
          isOp: opUuids.has(String(u.uuid).toLowerCase()),
          expiresOn: u.expiresOn || '',
        });
      }
      sendJson(res, 200, { ok: true, players });
      return;
    }

    if (url.pathname === '/api/player-details' && req.method === 'GET') {
      const uuid = url.searchParams.get('uuid') || '';
      if (!/^[a-f0-9-]{32,36}$/i.test(uuid)) {
        sendJson(res, 400, { ok: false, error: 'Invalid UUID' });
        return;
      }
      const stRes = await craftyRequest('POST', `/servers/${SERVER_ID}/files`, {
        path: `/crafty/servers/${SERVER_ID}/world/stats/${uuid}.json`,
      }).catch(() => null);
      let raw = {};
      try { raw = JSON.parse(stRes?.data?.content || '{}'); } catch {}
      const stats = raw.stats || {};
      const custom = stats['minecraft:custom'] || {};
      const mined = stats['minecraft:mined'] || {};
      const crafted = stats['minecraft:crafted'] || {};
      const used = stats['minecraft:used'] || {};
      const killed = stats['minecraft:killed'] || {};

      const topN = (obj, n = 10) =>
        Object.entries(obj)
          .sort((a, b) => Number(b[1]) - Number(a[1]))
          .slice(0, n)
          .map(([id, count]) => ({ id, count: Number(count) }));

      const playTicks = Number(custom['minecraft:play_time'] || 0);
      sendJson(res, 200, {
        ok: true,
        summary: {
          playHours: Number((playTicks / 72000).toFixed(1)),
          deaths: Number(custom['minecraft:deaths'] || 0),
          mobKills: Number(custom['minecraft:mob_kills'] || 0),
          playerKills: Number(custom['minecraft:player_kills'] || 0),
          walkKm: Number((Number(custom['minecraft:walk_one_cm'] || 0) / 100000).toFixed(1)),
          jumps: Number(custom['minecraft:jump'] || 0),
        },
        topMined: topN(mined, 10),
        topCrafted: topN(crafted, 10),
        topUsed: topN(used, 10),
        topKilled: topN(killed, 10),
      });
      return;
    }

    if (url.pathname === '/api/player-inventory' && req.method === 'GET') {
      const name = (url.searchParams.get('name') || '').trim();
      if (!/^[a-zA-Z0-9_]{1,16}$/.test(name)) {
        sendJson(res, 400, { ok: false, error: 'Invalid player name' });
        return;
      }

      const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
      const readLogs = async () => {
        const logsRes = await craftyRequest('GET', `/servers/${SERVER_ID}/logs?raw=true&colors=false`);
        return Array.isArray(logsRes?.data) ? logsRes.data.slice(-120).map(String) : [];
      };

      const beforeCount = (await readLogs()).length;

      const runDataGet = async (pathExpr) => {
        const preLines = await readLogs();
        const marker = preLines.length > 0 ? preLines[preLines.length - 1] : '';
        await craftyRequest('POST', `/servers/${SERVER_ID}/stdin`, `data get entity ${name} ${pathExpr}`, 'text/plain');
        for (let attempt = 0; attempt < 5; attempt++) {
          await sleep(350);
          const nowLines = await readLogs();
          const markerIdx = marker ? nowLines.lastIndexOf(marker) : -1;
          const fresh = markerIdx >= 0 ? nowLines.slice(markerIdx + 1) : nowLines.slice(-20);
          if (fresh.some((l) => l.includes('No entity was found'))) {
            return { offline: true, line: '' };
          }
          const hit = fresh.reverse().find((l) => l.includes(`${name} has the following entity data:`));
          if (hit) return { offline: false, line: hit };
        }
        return { offline: false, line: '' };
      };

      const parseSnbtItems = (arrStr) => {
        const items = [];
        let depth = 0, start = -1, inStr = false, esc = false;
        for (let i = 0; i < arrStr.length; i++) {
          const ch = arrStr[i];
          if (esc) { esc = false; continue; }
          if (ch === '\\') { esc = true; continue; }
          if (ch === '"') { inStr = !inStr; continue; }
          if (inStr) continue;
          if (ch === '{') {
            if (depth === 0) start = i;
            depth++;
          } else if (ch === '}') {
            depth--;
            if (depth === 0 && start !== -1) {
              const obj = arrStr.slice(start, i + 1);
              const slotM = obj.match(/\bSlot:\s*(-?\d+)b?/);
              const idM = obj.match(/\bid:\s*"([^"]+)"/);
              const cntM = obj.match(/\bCount:\s*(\d+)b?/);
              if (slotM && idM) {
                items.push({
                  slot: Number(slotM[1]),
                  id: idM[1],
                  count: cntM ? Number(cntM[1]) : 1,
                });
              }
              start = -1;
            }
          }
        }
        return items;
      };

      const invRes = await runDataGet('Inventory');
      if (invRes.offline) {
        sendJson(res, 200, {
          ok: true,
          online: false,
          xpLevel: null,
          inventory: [],
          enderItems: [],
          message: `${name} está desconectado ahora mismo. Cuando entre al servidor podrás leer su inventario en vivo aquí (o usar /invsee ${name} dentro del juego).`,
        });
        return;
      }

      const [enderRes, xpRes] = await Promise.all([
        runDataGet('EnderItems'),
        runDataGet('XpLevel'),
      ]);

      const invArr = invRes.line && invRes.line.includes('[') ? invRes.line.slice(invRes.line.indexOf('[')) : '[]';
      const enderArr = enderRes.line && enderRes.line.includes('[') ? enderRes.line.slice(enderRes.line.indexOf('[')) : '[]';
      const xpM = xpRes.line ? xpRes.line.match(/entity data:\s*(\d+)/) : null;

      sendJson(res, 200, {
        ok: true,
        online: Boolean(invRes.line || enderRes.line || xpM),
        xpLevel: xpM ? Number(xpM[1]) : null,
        inventory: parseSnbtItems(invArr),
        enderItems: parseSnbtItems(enderArr),
        message: !invRes.line && beforeCount >= 0 ? `No se recibió respuesta aún para ${name}. Pulsa Leer Inventario de nuevo.` : undefined,
      });
      return;
    }

    if (url.pathname === '/api/files' && req.method === 'GET') {
      const folder = url.searchParams.get('path') || `/crafty/servers/${SERVER_ID}`;
      const files = await craftyRequest('POST', `/servers/${SERVER_ID}/files`, { path: folder });
      sendJson(res, 200, { ok: true, data: files?.data || {} });
      return;
    }

    if (url.pathname === '/api/mods/toggle' && req.method === 'POST') {
      const { filename } = await readJsonBody(req);
      if (!filename || typeof filename !== 'string') {
        sendJson(res, 400, { ok: false, error: 'Missing filename' });
        return;
      }
      const safe = path.basename(filename);
      const modsDir = `/crafty/servers/${SERVER_ID}/mods`;
      const isDisabled = safe.endsWith('.disabled');
      const targetName = isDisabled ? safe.slice(0, -'.disabled'.length) : `${safe}.disabled`;
      await craftyRequest('POST', `/servers/${SERVER_ID}/files/move`, {
        file_system_objects: [{ source_path: `${modsDir}/${safe}`, target_path: `${modsDir}/${targetName}` }],
      });
      sendJson(res, 200, { ok: true, from: safe, to: targetName, enabled: isDisabled });
      return;
    }

    if (url.pathname === '/api/backups' && req.method === 'GET') {
      const b = await craftyRequest('GET', `/servers/${SERVER_ID}/backups`).catch(() => ({ data: [] }));
      sendJson(res, 200, { ok: true, backups: Array.isArray(b?.data) ? b.data : [] });
      return;
    }

    if (url.pathname === '/api/backup' && req.method === 'POST') {
      await craftyRequest('POST', `/servers/${SERVER_ID}/action/backup_server`);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (url.pathname === '/api/power' && req.method === 'POST') {
      const { action } = await readJsonBody(req);
      if (!['start_server', 'restart_server', 'stop_server', 'kill_server'].includes(action)) {
        sendJson(res, 400, { ok: false, error: 'Invalid action' });
        return;
      }
      await craftyRequest('POST', `/servers/${SERVER_ID}/action/${action}`);
      sendJson(res, 200, { ok: true, action });
      return;
    }
  } catch (err) {
    sendJson(res, 502, { ok: false, error: err?.message || 'Crafty API error' });
    return;
  }

  let filePath = path.join(DIST_DIR, url.pathname === '/' ? 'index.html' : url.pathname);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Crafty Studio OS running on http://0.0.0.0:${PORT}`);
});
