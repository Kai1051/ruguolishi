/* 如果历史 — WebSocket 联机客户端 */

export class NetworkClient {
  constructor(handlers) {
    this.handlers = handlers || {};
    this.ws = null;
    this.id = null;
    this.joined = false;
    this.room = null;
    this.lastError = null;
  }

  get url() {
    const scheme = location.protocol === 'https:' ? 'wss:' : 'ws:';
    return scheme + '//' + location.host + '/ws';
  }

  connect(name, room, year) {
    this.close(false);
    return new Promise((resolve, reject) => {
      let settled = false;
      let ws;
      try {
        ws = new WebSocket(this.url);
      } catch (err) {
        reject(err);
        return;
      }
      this.ws = ws;
      this.joined = false;
      this.room = room;
      this.emit('status', 'connecting');
      const timeout = setTimeout(() => {
        if (settled) return;
        settled = true;
        this.lastError = '连接超时，请确认联机服务已启动';
        this.emit('status', 'error', this.lastError);
        try { ws.close(); } catch (e) {}
        reject(new Error(this.lastError));
      }, 5000);

      ws.onopen = () => {
        clearTimeout(timeout);
        if (settled) return;
        settled = true;
        this.emit('status', 'open');
        this.send({ type: 'join', room: room, name: name, year: year });
        resolve(true);
      };
      ws.onmessage = (ev) => {
        let msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        this.handle(msg);
      };
      ws.onerror = () => {
        if (!settled) {
          clearTimeout(timeout);
          settled = true;
          this.lastError = '无法连接联机服务';
          this.emit('status', 'error', this.lastError);
          reject(new Error(this.lastError));
        }
      };
      ws.onclose = () => {
        clearTimeout(timeout);
        const wasJoined = this.joined;
        this.joined = false;
        this.ws = null;
        if (!settled) {
          settled = true;
          reject(new Error('connection closed'));
        }
        this.emit('status', 'closed', wasJoined);
      };
    });
  }

  handle(msg) {
    if (!msg || !msg.type) return;
    if (msg.type === 'welcome') {
      this.id = msg.id;
      this.room = msg.room;
      this.joined = true;
      this.emit('welcome', msg);
      return;
    }
    if (msg.type === 'room') {
      this.emit('room', msg);
      return;
    }
    if (msg.type === 'error') {
      this.lastError = msg.message || '联机错误';
      this.emit('error', this.lastError, msg.code);
      return;
    }
    if (msg.type === 'pong') {
      this.emit('pong', msg);
      return;
    }
    if (msg.type === 'chat' || msg.type === 'action' || msg.type === 'battle' || msg.type === 'year' || msg.type === 'system') {
      this.emit(msg.type, msg);
    }
  }

  send(obj) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try { this.ws.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
  }

  close(notify) {
    if (this.ws) {
      try { this.ws.close(); } catch (e) {}
    }
    this.ws = null;
    this.joined = false;
    if (notify !== false) this.emit('status', 'closed', false);
  }

  emit(name, ...args) {
    const fn = this.handlers[name];
    if (typeof fn === 'function') {
      try { fn(...args); } catch (err) { console.error(err); }
    }
  }
}
