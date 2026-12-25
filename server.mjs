/* 如果历史 — static server + room relay */
import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = __dirname;
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';
const MAX_ROOM = 8;
const rooms = new Map();
const gzipCache = new Map();
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8'
};

function securityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
}

function jsonResponse(res, status, value) {
  const body = Buffer.from(JSON.stringify(value));
  securityHeaders(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': body.length, 'Cache-Control': 'no-store' });
  res.end(body);
}

async function serveStatic(req, res) {
  if (req.url && req.url.startsWith('/api/health')) {
    return jsonResponse(res, 200, { ok: true, rooms: rooms.size, uptime: Math.round(process.uptime()) });
  }
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch (e) { res.writeHead(400); res.end('Bad request'); return; }
  if (pathname === '/') pathname = '/index.html';
  const filePath = path.resolve(ROOT, '.' + pathname);
  if (!filePath.startsWith(ROOT + path.sep) && filePath !== ROOT) { res.writeHead(403); res.end('Forbidden'); return; }
  let stat;
  try { stat = await fsp.stat(filePath); } catch (e) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not found'); return; }
  if (stat.isDirectory()) { res.writeHead(302, { Location: pathname + '/index.html' }); res.end(); return; }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME[ext] || 'application/octet-stream';
  const etag = '"' + stat.size.toString(16) + '-' + stat.mtimeMs.toString(16) + '"';
  if (req.headers['if-none-match'] === etag) { res.writeHead(304); res.end(); return; }
  const isVendor = filePath.includes(path.sep + 'vendor' + path.sep);
  const cacheable = isVendor || (!['.html', '.js', '.css'].includes(ext) && !filePath.includes('borders.json'));
  securityHeaders(res);
  res.setHeader('Content-Type', mime);
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', cacheable ? 'public, max-age=3600' : 'no-cache');
  if (ext === '.json' && /gzip/.test(req.headers['accept-encoding'] || '')) {
    const gzPath = filePath + '.gz';
    try {
      const gzStat = await fsp.stat(gzPath);
      if (gzStat.mtimeMs >= stat.mtimeMs) {
        const gz = await fsp.readFile(gzPath);
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Content-Length', gz.length);
        res.writeHead(200);
        if (req.method === 'HEAD') res.end(); else res.end(gz);
        return;
      }
    } catch (e) {}
    const key = filePath + ':' + stat.mtimeMs;
    let gz = gzipCache.get(key);
    if (!gz) {
      const buf = await fsp.readFile(filePath);
      gz = zlib.gzipSync(buf, { level: 6 });
      gzipCache.set(key, gz);
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', gz.length);
    res.writeHead(200);
    if (req.method === 'HEAD') res.end(); else res.end(gz);
    return;
  }
  res.setHeader('Content-Length', stat.size);
  res.writeHead(200);
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  serveStatic(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) { res.writeHead(500); res.end('Server error'); }
    else res.end();
  });
});

/* ---------------- WebSocket relay ---------------- */
function wsAccept(key) {
  return crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
}

function encodeFrame(data, opcode) {
  const payload = Buffer.isBuffer(data) ? data : Buffer.from(String(data), 'utf8');
  const len = payload.length;
  let header;
  if (len < 126) {
    header = Buffer.from([0x80 | (opcode || 1), len]);
  } else if (len < 65536) {
    header = Buffer.alloc(4);
    header[0] = 0x80 | (opcode || 1);
    header[1] = 126;
    header.writeUInt16BE(len, 2);
  } else {
    header = Buffer.alloc(10);
    header[0] = 0x80 | (opcode || 1);
    header[1] = 127;
    header.writeBigUInt64BE(BigInt(len), 2);
  }
  return Buffer.concat([header, payload]);
}

class Client {
  constructor(socket, server) {
    this.socket = socket;
    this.server = server;
    this.buffer = Buffer.alloc(0);
    this.id = crypto.randomBytes(5).toString('hex');
    this.name = '无名';
    this.room = null;
    this.alive = true;
    this.rate = [];
    this.closed = false;
    socket.setNoDelay(true);
    socket.on('data', (chunk) => this.onData(chunk));
    socket.on('close', () => this.onClose());
    socket.on('error', () => this.onClose());
    socket.on('pong', () => { this.alive = true; });
  }
  send(obj) {
    if (this.closed) return;
    try { this.socket.write(encodeFrame(JSON.stringify(obj), 1)); } catch (e) { this.onClose(); }
  }
  sendRaw(buf, opcode) {
    if (this.closed) return;
    try { this.socket.write(encodeFrame(buf, opcode)); } catch (e) { this.onClose(); }
  }
  boom(message, code) {
    this.send({ type: 'error', code: code || 'error', message: message });
  }
  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    if (this.buffer.length > 256 * 1024) { this.socket.destroy(); return; }
    while (this.buffer.length >= 2) {
      const b0 = this.buffer[0];
      const b1 = this.buffer[1];
      const opcode = b0 & 0x0f;
      const masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f;
      let offset = 2;
      if (len === 126) {
        if (this.buffer.length < 4) return;
        len = this.buffer.readUInt16BE(2); offset = 4;
      } else if (len === 127) {
        if (this.buffer.length < 10) return;
        const big = this.buffer.readBigUInt64BE(2);
        if (big > BigInt(256 * 1024)) { this.socket.destroy(); return; }
        len = Number(big); offset = 10;
      }
      const maskOffset = offset;
      if (masked) offset += 4;
      if (this.buffer.length < offset + len) return;
      let payload = this.buffer.subarray(offset, offset + len);
      if (masked) {
        const mask = this.buffer.subarray(maskOffset, maskOffset + 4);
        const out = Buffer.allocUnsafe(len);
        for (let i = 0; i < len; i++) out[i] = payload[i] ^ mask[i % 4];
        payload = out;
      }
      this.buffer = this.buffer.subarray(offset + len);
      if (opcode === 0x8) { this.socket.end(); return; }
      if (opcode === 0x9) { this.sendRaw(payload, 0xA); continue; }
      if (opcode === 0xA) { this.alive = true; continue; }
      if (opcode === 0x1) {
        let msg;
        try { msg = JSON.parse(payload.toString('utf8')); } catch (e) { this.boom('消息格式错误'); continue; }
        this.onMessage(msg);
      }
    }
  }
  onMessage(msg) {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;
    const now = Date.now();
    this.rate = this.rate.filter((t) => now - t < 1000);
    if (this.rate.length > 45) { this.boom('操作过于频繁，请稍后再试'); return; }
    this.rate.push(now);
    switch (msg.type) {
      case 'join': return joinRoom(this, msg);
      case 'claim': return claimCountry(this, msg);
      case 'year': return hostYear(this, msg);
      case 'action': return relayAction(this, msg);
      case 'battle': return relayBattle(this, msg);
      case 'chat': return chat(this, msg);
      case 'ping': return this.send({ type: 'pong', t: now });
      default: return;
    }
  }
  onClose() {
    if (this.closed) return;
    this.closed = true;
    if (this.room) leaveRoom(this);
  }
}

function cleanName(name) {
  return String(name || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 16) || '无名统帅';
}
function cleanCode(code) {
  return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
}

function joinRoom(client, msg) {
  if (client.room) { client.boom('已经在房间中'); return; }
  const code = cleanCode(msg.room);
  if (code.length < 4) { client.boom('房间口令至少 4 位', 'bad_room'); return; }
  let room = rooms.get(code);
  if (!room) {
    room = {
      code, hostId: client.id, year: clampYear(msg.year), clients: new Map(), claims: new Map(),
      events: [], createdAt: Date.now()
    };
    rooms.set(code, room);
  }
  if (room.clients.size >= MAX_ROOM) { client.boom('房间已满（最多 8 人）', 'room_full'); return; }
  client.name = cleanName(msg.name);
  client.room = room;
  room.clients.set(client.id, client);
  if (room.clients.size === 1) room.hostId = client.id;
  addEvent(room, { kind: 'system', text: client.name + ' 进入房间', at: Date.now() });
  client.send({ type: 'welcome', id: client.id, room: code, hostId: room.hostId, year: room.year });
  broadcastRoom(room);
  broadcastSystem(room, client.name + ' 加入了房间', client.id);
}

function claimCountry(client, msg) {
  const room = client.room;
  if (!room) { client.boom('尚未加入房间', 'no_room'); return; }
  const faction = String(msg.faction || '').slice(0, 100);
  if (!faction) { client.boom('请选择一个国家', 'bad_faction'); return; }
  const owner = room.claims.get(faction);
  if (owner && owner !== client.id) { client.boom('这个国家已经被其他统帅认领', 'claimed'); return; }
  for (const [f, id] of room.claims.entries()) {
    if (id === client.id && f !== faction) room.claims.delete(f);
  }
  room.claims.set(faction, client.id);
  addEvent(room, { kind: 'system', text: client.name + ' 认领了 ' + faction, at: Date.now() });
  broadcastRoom(room);
}

function hostYear(client, msg) {
  const room = client.room;
  if (!room) return;
  if (room.hostId !== client.id) { client.boom('只有房主可以调整共同时间轴', 'not_host'); return; }
  const year = clampYear(msg.year);
  room.year = year;
  for (const c of room.clients.values()) {
    if (c.id !== client.id) c.send({ type: 'year', year, from: client.id });
  }
}

function relayAction(client, msg) {
  const room = client.room;
  if (!room || !msg.action) return;
  for (const c of room.clients.values()) {
    if (c.id !== client.id) c.send({ type: 'action', from: client.id, fromName: client.name, action: msg.action });
  }
}

function relayBattle(client, msg) {
  const room = client.room;
  if (!room || !msg.payload) return;
  const payload = msg.payload;
  addEvent(room, { kind: 'battle', text: String(payload.text || '一场战斗结束了').slice(0, 200), at: Date.now() });
  for (const c of room.clients.values()) {
    if (c.id !== client.id) c.send({ type: 'battle', from: client.id, fromName: client.name, payload: payload });
  }
  broadcastRoom(room);
}

function chat(client, msg) {
  const room = client.room;
  if (!room) return;
  const text = String(msg.text || '').replace(/[\u0000-\u001f]/g, '').trim().slice(0, 160);
  if (!text) return;
  addEvent(room, { kind: 'chat', name: client.name, text: text, at: Date.now() });
  broadcastRoom(room);
}

function leaveRoom(client) {
  const room = client.room;
  if (!room) return;
  room.clients.delete(client.id);
  for (const [f, id] of room.claims.entries()) if (id === client.id) room.claims.delete(f);
  addEvent(room, { kind: 'system', text: client.name + ' 离开了房间', at: Date.now() });
  client.room = null;
  if (room.clients.size === 0) { rooms.delete(room.code); return; }
  if (room.hostId === client.id) room.hostId = room.clients.keys().next().value;
  broadcastRoom(room);
}

function addEvent(room, event) {
  room.events.push(event);
  if (room.events.length > 50) room.events.shift();
}
function broadcastSystem(room, text, exceptId) {
  for (const c of room.clients.values()) if (c.id !== exceptId) c.send({ type: 'system', level: 'info', text: text });
}
function roomPayload(room) {
  const members = [];
  for (const c of room.clients.values()) members.push({ id: c.id, name: c.name });
  const claims = {};
  for (const [faction, id] of room.claims.entries()) claims[faction] = id;
  return { code: room.code, hostId: room.hostId, year: room.year, members, claims, events: room.events.slice(-40) };
}
function broadcastRoom(room) {
  const payload = roomPayload(room);
  for (const c of room.clients.values()) c.send({ type: 'room', room: payload });
}
function clampYear(value) {
  let y = Number(value);
  if (!Number.isFinite(y)) return 1000;
  return Math.max(-3000, Math.min(2025, Math.round(y)));
}

server.on('upgrade', (req, socket, head) => {
  let pathname;
  try { pathname = new URL(req.url, 'http://localhost').pathname; } catch (e) { socket.destroy(); return; }
  if (pathname !== '/ws') { socket.write('HTTP/1.1 404 Not Found\r\n\r\n'); socket.destroy(); return; }
  const key = req.headers['sec-websocket-key'];
  if (!key) { socket.write('HTTP/1.1 400 Bad Request\r\n\r\n'); socket.destroy(); return; }
  const headers = [
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    'Sec-WebSocket-Accept: ' + wsAccept(key)
  ];
  socket.write(headers.join('\r\n') + '\r\n\r\n');
  if (head && head.length) socket.unshift(head);
  new Client(socket, server);
});

setInterval(() => {
  for (const room of rooms.values()) {
    for (const c of room.clients.values()) {
      if (!c.alive) { try { c.socket.terminate(); } catch (e) {} continue; }
      c.alive = false;
      try { c.socket.ping(); } catch (e) {}
    }
  }
}, 30000).unref();

server.listen(PORT, HOST, () => {
  console.log('如果历史 server listening on http://127.0.0.1:' + PORT);
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) for (const net of nets[name] || []) if (net.family === 'IPv4' && !net.internal) console.log('LAN: http://' + net.address + ':' + PORT);
  console.log('Data: ' + (fs.existsSync(path.join(ROOT, 'data', 'borders.json')) ? 'ok' : 'missing'));
});
server.on('error', (err) => {
  console.error('Server error:', err.message);
  process.exit(1);
});
