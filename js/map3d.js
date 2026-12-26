/* 如果历史 — 3D globe renderer (Three.js) */
import * as THREE from '../vendor/three.module.js';
import { CITIES, cnName, subjectColor, eraColor, eraPolityName } from './data.js';

const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const TEX_W = 4096;
const TEX_H = 2048;
const SEG_W = 160;
const SEG_H = 80;
const CAMERA_DIST = 3.25;
const BASE_FOV = 46;
function getDistanceKm2(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

const MIN_ZOOM = 0.55;
const MAX_ZOOM = 9;

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function wrapLon(lon) { return ((lon + 180) % 360 + 360) % 360 - 180; }
function shortestLonDelta(to, from) { return ((to - from + 540) % 360 + 360) % 360 - 180; }
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
function hexA(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function makeSphereGeometry(radius, widthSegments, heightSegments) {
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let iy = 0; iy <= heightSegments; iy++) {
    const lat = 90 - (iy * 180) / heightSegments;
    const phi = (90 - lat) * DEG;
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);
    for (let ix = 0; ix <= widthSegments; ix++) {
      const lon = -180 + (ix * 360) / widthSegments;
      const theta = lon * DEG;
      positions.push(sinPhi * Math.sin(theta), cosPhi, sinPhi * Math.cos(theta));
      uvs.push(ix / widthSegments, 1 - iy / heightSegments);
    }
  }
  for (let iy = 0; iy < heightSegments; iy++) {
    for (let ix = 0; ix < widthSegments; ix++) {
      const a = iy * (widthSegments + 1) + ix;
      const b = a + 1;
      const c = a + widthSegments + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export class WorldMap {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.overlay = document.getElementById('map-overlay');
    this.ctx = this.overlay ? this.overlay.getContext('2d') : null;
    this.cb = callbacks || {};
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.lon = 45;
    this.lat = 8;
    this.zoom = 1;
    this.year = 1000;
    this.data = null;
    this.snapshotYear = null;
    this.snapshot = null;
    this.layer = null;
    this.rivers = [];
    this.riverTexPaths = [];
    this.armies = [];
    this.armiesVisible = true;
    this.capitalClickable = false;
    this.ports = [];
    this.forts = [];
    this.customCities = [];
    this.selectedArmy = null;
    this.selectedFaction = null;
    this.myFaction = null;
    this.commandAllowed = true;
    this.deployMode = false;
    this.claimMode = false;
    this.claimStroke = null;
    this.conquests = [];
    this.effects = [];
    this.cityHits = [];
    this.polityLabels = [];
    this.settings = { terrain: 0.9, borders: 0.42, labels: 1, graticule: true, polityLabels: true, animations: true };
    this.terrainReady = false;
    this.needsDraw = true;
    this.dragging = false;
    this.dragStart = null;
    this.moved = false;
    this.pointers = new Map();
    this.pinch = null;
    this.lastFrame = 0;
    this.time = 0;
    this.cameraAnim = null;
    this.cameraDir = new THREE.Vector3(0, 0, 1);
    this.raycaster = new THREE.Raycaster();
    this.tmpVec = new THREE.Vector3();
    this.baseCanvas = document.createElement('canvas');
    this.baseCanvas.width = TEX_W;
    this.baseCanvas.height = TEX_H;
    this.activeCanvas = document.createElement('canvas');
    this.activeCanvas.width = TEX_W;
    this.activeCanvas.height = TEX_H;
    this.baseCtx = this.baseCanvas.getContext('2d');
    this.activeCtx = this.activeCanvas.getContext('2d');
    this.selectionMask = document.createElement('canvas');
    this.selectionMask.width = 1536;
    this.selectionMask.height = 768;
    this.selectionCtx = this.selectionMask.getContext('2d', { willReadFrequently: true });
    this._outlineTimer = null;
    this.loopBound = (t) => this.loop(t);
    this.initScene();
    this.bind();
    this.resize();
    requestAnimationFrame(this.loopBound);
  }

  get selectedFaction() { return this._selectedFaction || null; }

  set selectedFaction(v) {
    const next = v || null;
    if (this._selectedFaction === next) return;
    this._selectedFaction = next;
    if (this.baseReady && this.politicalTexture) this.refreshPoliticalTexture();
    this.needsDraw = true;
  }

  initScene() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.05, 100);
    this.ambient = new THREE.AmbientLight(0xffffff, 1.35);
    this.scene.add(this.ambient);
    this.sun = new THREE.DirectionalLight(0xfff3dc, 2.2);
    this.sun.position.set(2, 3, 4);
    this.scene.add(this.sun);
    this.fill = new THREE.DirectionalLight(0x7bb5c8, 0.5);
    this.fill.position.set(-3, -1, 2);
    this.scene.add(this.fill);

    const geo = makeSphereGeometry(1, SEG_W, SEG_H);
    this.globeGeo = geo;
    this.terrainMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff, shininess: 4, specular: 0x081416
    });
    this.globe = new THREE.Mesh(geo, this.terrainMaterial);
    this.scene.add(this.globe);

    this.politicalTexture = new THREE.CanvasTexture(this.activeCanvas);
    this.politicalTexture.colorSpace = THREE.SRGBColorSpace;
    this.politicalMaterial = new THREE.MeshBasicMaterial({
      map: this.politicalTexture, transparent: true, depthWrite: false, side: THREE.FrontSide
    });
    this.politicalMesh = new THREE.Mesh(geo, this.politicalMaterial);
    this.politicalMesh.scale.setScalar(1.0025);
    this.politicalMesh.renderOrder = 2;
    this.scene.add(this.politicalMesh);

    // atmospheric rim
    const atmMat = new THREE.MeshBasicMaterial({ color: 0x2d7f92, transparent: true, opacity: 0.08, side: THREE.BackSide, depthWrite: false });
    this.atmosphere = new THREE.Mesh(makeSphereGeometry(1.055, 64, 32), atmMat);
    this.scene.add(this.atmosphere);

    // stars
    const starPos = [];
    for (let i = 0; i < 1500; i++) {
      const r = 18 + Math.random() * 20;
      const a = Math.random() * Math.PI * 2;
      const b = Math.acos(2 * Math.random() - 1);
      starPos.push(r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a));
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x9cc0c8, size: 0.07, transparent: true, opacity: 0.72, sizeAttenuation: true });
    this.stars = new THREE.Points(starGeo, starMat);
    this.scene.add(this.stars);

    this.buildGraticule();
    this.loadTerrain();
    this.updateCamera();
  }

  loadTerrain() {
    const loader = new THREE.TextureLoader();
    loader.load('assets/world_relief_equirect.jpg?v=5', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.terrainMaterial.map = tex;
      this.terrainMaterial.needsUpdate = true;
      this.terrainReady = true;
      this.needsDraw = true;
    });
    loader.load('assets/world_bump.jpg', (tex) => {
      tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
      this.terrainMaterial.bumpMap = tex;
      this.terrainMaterial.bumpScale = 0.014;
      this.terrainMaterial.needsUpdate = true;
      this.needsDraw = true;
    });
  }

  buildGraticule() {
    const coords = [];
    for (let lon = -150; lon <= 150; lon += 30) {
      let prev = null;
      for (let lat = -82; lat <= 82; lat += 4) {
        const p = this.spherePoint(lon, lat).multiplyScalar(1.004);
        if (prev) coords.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
        prev = p;
      }
    }
    for (let lat = -60; lat <= 60; lat += 30) {
      let prev = null;
      for (let lon = -180; lon <= 180; lon += 4) {
        const p = this.spherePoint(lon, lat).multiplyScalar(1.004);
        if (prev) coords.push(prev.x, prev.y, prev.z, p.x, p.y, p.z);
        prev = p;
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(coords, 3));
    const mat = new THREE.LineBasicMaterial({ color: 0xbdd1c9, transparent: true, opacity: 0.12, depthWrite: false });
    this.graticule = new THREE.LineSegments(geo, mat);
    this.graticule.visible = !!this.settings.graticule;
    this.scene.add(this.graticule);
  }

  bind() {
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => this.onPointerDown(e));
    c.addEventListener('pointermove', (e) => this.onPointerMove(e));
    c.addEventListener('pointerup', (e) => this.onPointerUp(e));
    c.addEventListener('pointercancel', (e) => this.onPointerUp(e));
    c.addEventListener('pointerleave', () => { this.hoverArmy = null; if (this.cb.onHover) this.cb.onHover(null); this.needsDraw = true; });
    c.addEventListener('wheel', (e) => this.onWheel(e), { passive: false });
    c.addEventListener('dblclick', (e) => this.onDoubleClick(e));
    c.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('keydown', (e) => {
      if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === '+' || e.key === '=') { this.zoomBy(1.25); e.preventDefault(); }
      if (e.key === '-' || e.key === '_') { this.zoomBy(0.8); e.preventDefault(); }
      if (e.key === '0') { this.resetView(); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { this.rotateBy(20, 0); e.preventDefault(); }
      if (e.key === 'ArrowRight') { this.rotateBy(-20, 0); e.preventDefault(); }
      if (e.key === 'ArrowUp') { this.rotateBy(0, -12); e.preventDefault(); }
      if (e.key === 'ArrowDown') { this.rotateBy(0, 12); e.preventDefault(); }
    });
    const ro = new ResizeObserver(() => this.resize());
    ro.observe(this.canvas.parentElement);
  }

  resize() {
    const parent = this.canvas.parentElement;
    const rect = parent.getBoundingClientRect();
    this.width = Math.max(320, rect.width);
    this.height = Math.max(320, rect.height);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    if (this.overlay) {
      this.overlay.width = Math.round(this.width * this.dpr);
      this.overlay.height = Math.round(this.height * this.dpr);
      this.overlay.style.width = this.width + 'px';
      this.overlay.style.height = this.height + 'px';
    }
    this.needsDraw = true;
  }

  spherePoint(lon, lat) {
    const phi = (90 - lat) * DEG;
    const theta = lon * DEG;
    const sp = Math.sin(phi);
    return new THREE.Vector3(sp * Math.sin(theta), Math.cos(phi), sp * Math.cos(theta));
  }

  updateCamera() {
    this.zoom = clamp(this.zoom, MIN_ZOOM, MAX_ZOOM);
    this.lat = clamp(this.lat, -82, 82);
    this.lon = wrapLon(this.lon);
    const aspect = this.width / Math.max(1, this.height);
    const angRadius = Math.asin(1 / CAMERA_DIST) * RAD;
    const fitFov = 2 * Math.atan(Math.tan(angRadius * DEG) / (0.86 * Math.min(1, aspect))) * RAD;
    const baseFov = Math.max(BASE_FOV, fitFov);
    const fov = clamp(baseFov / Math.pow(this.zoom, 0.62), 10.5, 96);
    this.camera.fov = fov;
    this.camera.aspect = this.width / Math.max(1, this.height);
    this.camera.updateProjectionMatrix();
    const cosLat = Math.cos(this.lat * DEG);
    const sinLat = Math.sin(this.lat * DEG);
    const lonR = this.lon * DEG;
    this.cameraDir.set(cosLat * Math.sin(lonR), sinLat, cosLat * Math.cos(lonR)).normalize();
    this.camera.position.copy(this.cameraDir).multiplyScalar(CAMERA_DIST);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateMatrixWorld();
    this.sun.position.copy(this.camera.position).add(new THREE.Vector3(-1.6, 1.7, 2.1));
    this.sun.target.position.set(0, 0, 0);
    this.sun.target.updateMatrixWorld();
    this.needsDraw = true;
  }

  isFront(lon, lat) {
    const p = this.spherePoint(lon, lat).normalize();
    return p.dot(this.cameraDir) > 0.08;
  }

  project(lon, lat) {
    const p = this.spherePoint(lon, lat);
    const v = p.clone().project(this.camera);
    return [(v.x * 0.5 + 0.5) * this.width, (-v.y * 0.5 + 0.5) * this.height];
  }

  unproject(x, y) {
    this.updateCamera();
    const ndc = new THREE.Vector2((x / this.width) * 2 - 1, -(y / this.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObject(this.globe, false);
    if (!hits.length) return null;
    const p = hits[0].point.clone().normalize();
    const lat = Math.asin(clamp(p.y, -1, 1)) * RAD;
    let lon = Math.atan2(p.x, p.z) * RAD;
    return [wrapLon(lon), clamp(lat, -85, 85)];
  }

  loadData(data) {
    this.data = data;
    this.buildSnapshotForYear(this.year);
  }

  buildSnapshotForYear(year) {
    if (!this.data) return null;
    const years = this.data.years;
    let sy = years[0];
    for (const y of years) if (y <= year) sy = y; else break;
    this.snapshotYear = sy;
    this.snapshot = this.data.snapshots[String(sy)];
    this.layer = this.buildLayer(this.snapshot);
    this.buildPoliticalBase();
    this.refreshPoliticalTexture();
    this.needsDraw = true;
    if (this.cb.onSnapshot) this.cb.onSnapshot(sy, this.snapshot, this.layer);
    return sy;
  }

  buildLayer(snapshot) {
    const groups = new Map();
    const features = [];
    for (const src of snapshot.features) {
      const subject = src.s || src.n;
      if (!subject) continue;
      let g = groups.get(subject);
      if (!g) {
        g = { subject, area: 0, features: [], color: eraColor(subject, this.snapshotYear || this.year), largest: null, weighX: 0, weighY: 0 };
        groups.set(subject, g);
      }
      const f = { name: src.n, subject, area: src.a, center: src.c, raw: src.g };
      features.push(f);
      g.features.push(f);
      g.area += src.a;
      if (!g.largest || src.a > g.largest.area) g.largest = f;
      g.weighX += src.c[0] * src.a;
      g.weighY += src.c[1] * src.a;
    }
    const list = Array.from(groups.values());
    for (const g of list) {
      g.cx = g.area ? g.weighX / g.area : (g.largest ? g.largest.center[0] : 0);
      g.cy = g.area ? g.weighY / g.area : (g.largest ? g.largest.center[1] : 0);
      g.name = eraPolityName(g.subject, this.snapshotYear || this.year);
    }
    list.sort((a, b) => b.area - a.area);
    return { groups: list, features, totalArea: list.reduce((n, g) => n + g.area, 0) };
  }

  textureX(lon) { return ((lon + 180) / 360) * TEX_W; }
  textureY(lat) { return ((90 - lat) / 180) * TEX_H; }

  makeTexturePath(raw) {
    const path = new Path2D();
    for (const poly of raw || []) {
      for (const ring of poly || []) {
        if (!Array.isArray(ring) || ring.length < 3) continue;
        let prevLon = Number(ring[0][0]);
        let unwrapped = prevLon;
        for (let i = 0; i < ring.length; i++) {
          const p = ring[i];
          if (!Array.isArray(p)) continue;
          let lon = Number(p[0]);
          const lat = Number(p[1]);
          if (i === 0) {
            prevLon = lon;
            unwrapped = lon;
            path.moveTo(this.textureX(lon), this.textureY(lat));
          } else {
            let d = lon - prevLon;
            if (d > 180) d -= 360;
            else if (d < -180) d += 360;
            unwrapped += d;
            prevLon = lon;
            path.lineTo(this.textureX(unwrapped), this.textureY(lat));
          }
        }
        path.closePath();
      }
    }
    return path;
  }

  makeRingPath(rings) {
    const path = new Path2D();
    for (const ring of rings || []) {
      if (!Array.isArray(ring) || ring.length < 3) continue;
      for (let i = 0; i < ring.length; i++) {
        const p = ring[i];
        if (!Array.isArray(p)) continue;
        const x = this.textureX(Number(p[0]));
        const y = this.textureY(Number(p[1]));
        if (i === 0) path.moveTo(x, y); else path.lineTo(x, y);
      }
      path.closePath();
    }
    return path;
  }

  fillPathWrapped(ctx, path, style, alpha, strokeStyle, lineWidth, dash) {
    const offsets = [-TEX_W, 0, TEX_W];
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const ox of offsets) {
      ctx.save();
      ctx.translate(ox, 0);
      if (style) { ctx.fillStyle = style; ctx.fill(path, 'evenodd'); }
      if (strokeStyle) {
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = lineWidth || 1;
        ctx.setLineDash(dash || []);
        ctx.stroke(path);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  buildPoliticalBase() {
    const ctx = this.baseCtx;
    ctx.clearRect(0, 0, TEX_W, TEX_H);
    if (!this.layer) return;
    const baseAlpha = Math.max(0.02, this.settings.borders);
    for (const g of this.layer.groups) {
      g.texPath = new Path2D();
      for (const f of g.features) {
        f.texPath = this.makeTexturePath(f.raw);
        g.texPath.addPath(f.texPath);
      }
    }
    for (const g of this.layer.groups) {
      this.fillPathWrapped(ctx, g.texPath, g.color, baseAlpha, null, 0);
    }
    ctx.save();
    ctx.globalAlpha = 0.62;
    ctx.setLineDash([14, 9]);
    ctx.strokeStyle = 'rgba(6, 14, 16, 0.9)';
    ctx.lineWidth = 1.2;
    for (const g of this.layer.groups) {
      for (const f of g.features) {
        for (const ox of [-TEX_W, 0, TEX_W]) {
          ctx.save(); ctx.translate(ox, 0); ctx.stroke(f.texPath); ctx.restore();
        }
      }
    }
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = 'rgba(249, 234, 201, 0.95)';
    ctx.lineWidth = 1.6;
    for (const g of this.layer.groups) {
      for (const ox of [-TEX_W, 0, TEX_W]) {
        ctx.save(); ctx.translate(ox, 0); ctx.stroke(g.texPath); ctx.restore();
      }
    }
    ctx.setLineDash([]);
    ctx.restore();
    this.baseReady = true;
  }

  clearPathWrapped(ctx, path) {
    const offsets = [-TEX_W, 0, TEX_W];
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    for (const ox of offsets) {
      ctx.save();
      ctx.translate(ox, 0);
      ctx.fillStyle = '#000';
      ctx.fill(path, 'evenodd');
      ctx.restore();
    }
    ctx.restore();
  }

  queueSelectionOutline() {
    if (this._outlineTimer) clearTimeout(this._outlineTimer);
    if (!this.selectedFaction) return;
    this._outlineTimer = setTimeout(() => {
      this._outlineTimer = null;
      if (!this.selectedFaction || !this.selectionCtx || !this.politicalTexture) return;
      this.drawSelectionOutline(this.activeCtx);
      this.politicalTexture.needsUpdate = true;
      this.needsDraw = true;
    }, 35);
  }

  drawSelectionOutline(ctx) {
    if (!this.selectedFaction || !this.layer || !this.selectionCtx) return;
    const group = this.layer.groups.find((g) => g.subject === this.selectedFaction);
    if (!group && !this.conquests.some((c) => c.owner === this.selectedFaction)) return;
    const mw = this.selectionMask.width;
    const mh = this.selectionMask.height;
    const mc = this.selectionCtx;
    mc.setTransform(1, 0, 0, 1, 0, 0);
    mc.clearRect(0, 0, mw, mh);
    mc.save();
    mc.scale(mw / TEX_W, mh / TEX_H);
    if (group && group.texPath) {
      mc.globalCompositeOperation = 'source-over';
      mc.fillStyle = '#fff';
      mc.fill(group.texPath, 'evenodd');
    }
    for (const c of this.conquests) {
      if (!c.rings || !c.rings.length) continue;
      mc.globalCompositeOperation = c.owner === this.selectedFaction ? 'source-over' : 'destination-out';
      mc.fillStyle = '#fff';
      mc.fill(this.makeRingPath(c.rings), 'evenodd');
    }
    mc.restore();
    const data = mc.getImageData(0, 0, mw, mh).data;
    let minX = mw, minY = mh, maxX = -1, maxY = -1;
    for (let y = 0; y < mh; y++) {
      const row = y * mw;
      for (let x = 0; x < mw; x++) {
        if (data[(row + x) * 4 + 3] < 128) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (maxX < minX || maxY < minY) return;
    const sx = TEX_W / mw;
    const sy = TEX_H / mh;
    ctx.save();
    ctx.fillStyle = 'rgba(242, 205, 131, 0.98)';
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const idx = (y * mw + x) * 4 + 3;
        if (data[idx] < 128) continue;
        const left = x === 0 || data[(y * mw + x - 1) * 4 + 3] < 128;
        const right = x === mw - 1 || data[(y * mw + x + 1) * 4 + 3] < 128;
        const up = y === 0 || data[((y - 1) * mw + x) * 4 + 3] < 128;
        const down = y === mh - 1 || data[((y + 1) * mw + x) * 4 + 3] < 128;
        if (!left && !right && !up && !down) continue;
        ctx.fillRect(x * sx - 0.7, y * sy - 0.7, sx + 1.4, sy + 1.4);
      }
    }
    ctx.restore();
  }

  refreshPoliticalTexture() {
    const ctx = this.activeCtx;
    ctx.clearRect(0, 0, TEX_W, TEX_H);
    if (this.baseReady) ctx.drawImage(this.baseCanvas, 0, 0);
    const territoryAlpha = Math.max(0.02, this.settings.borders);
    for (const c of this.conquests) {
      if (!c.rings || !c.rings.length) continue;
      const path = this.makeRingPath(c.rings);
      this.clearPathWrapped(ctx, path);
      this.fillPathWrapped(ctx, path, c.color || '#d8b26a', territoryAlpha, 'rgba(250, 235, 203, 0.9)', 3.6, [10, 8]);
    }
    // rivers
    if (this.riverTexPaths.length) {
      ctx.save();
      ctx.strokeStyle = 'rgba(126, 188, 194, 0.5)';
      ctx.lineWidth = 1.8;
      ctx.lineCap = 'round';
      for (const p of this.riverTexPaths) {
        for (const ox of [-TEX_W, 0, TEX_W]) {
          ctx.save(); ctx.translate(ox, 0); ctx.stroke(p); ctx.restore();
        }
      }
      ctx.restore();
    }
    this.queueSelectionOutline();
    this.politicalTexture.needsUpdate = true;
    this.needsDraw = true;
  }

  setYear(year, force) {
    const old = this.snapshotYear;
    this.year = year;
    if (!this.data) return;
    const years = this.data.years;
    let sy = years[0];
    for (const y of years) { if (y <= year) sy = y; else break; }
    if (sy !== old || force) {
      this.snapshotYear = sy;
      this.snapshot = this.data.snapshots[String(sy)];
      this.layer = this.buildLayer(this.snapshot);
      this.buildPoliticalBase();
      this.refreshPoliticalTexture();
      if (this.cb.onSnapshot) this.cb.onSnapshot(sy, this.snapshot, this.layer);
    }
    this.needsDraw = true;
  }

  loadRivers(data) {
    this.rivers = Array.isArray(data) ? data : [];
    this.riverTexPaths = [];
    for (const river of this.rivers) {
      const path = new Path2D();
      for (const line of river.lines || []) {
        if (!Array.isArray(line) || line.length < 2) continue;
        let started = false;
        for (const p of line) {
          if (!Array.isArray(p)) continue;
          const x = this.textureX(Number(p[0]));
          const y = this.textureY(Number(p[1]));
          if (!started) { path.moveTo(x, y); started = true; } else path.lineTo(x, y);
        }
      }
      this.riverTexPaths.push(path);
    }
    this.refreshPoliticalTexture();
  }

  setSettings(s) {
    const oldBorders = this.settings.borders;
    this.settings = Object.assign({}, this.settings, s || {});
    if (this.settings.borders !== oldBorders) {
      this.buildPoliticalBase();
      this.refreshPoliticalTexture();
    }
    if (this.settings.graticule !== undefined && this.graticule) this.graticule.visible = !!this.settings.graticule;
    if (this.terrainMaterial) {
      const v = 0.72 + this.settings.terrain * 0.28;
      this.terrainMaterial.color.setRGB(v, v, v);
    }
    this.needsDraw = true;
  }

  setArmies(armies) {
    this.armies = armies || [];
    if (this.selectedArmy) this.selectedArmy = this.armies.find((a) => a.id === this.selectedArmy.id) || null;
    this.needsDraw = true;
  }

  selectArmy(army) {
    this.selectedArmy = army || null;
    this.selectedFaction = army ? army.faction : this.selectedFaction;
    this.needsDraw = true;
  }

  setMyFaction(name) { this.myFaction = name || null; this.needsDraw = true; }

  setConquests(list) {
    this.conquests = (list || []).filter((c) => c && Array.isArray(c.rings) && c.rings.length);
    this.refreshPoliticalTexture();
  }

  addConquest(c) {
    if (!c || !Array.isArray(c.rings)) return;
    this.conquests.push(c);
    this.refreshPoliticalTexture();
  }

  addEffect(effect) {
    effect.t0 = performance.now();
    this.effects.push(effect);
    this.needsDraw = true;
  }

  rotateBy(dLon, dLat) {
    this.lon = wrapLon(this.lon + dLon / Math.max(0.6, this.zoom));
    this.lat = clamp(this.lat + dLat / Math.max(0.6, this.zoom), -82, 82);
    this.updateCamera();
  }

  zoomBy(factor) {
    this.zoom = clamp(this.zoom * factor, MIN_ZOOM, MAX_ZOOM);
    this.updateCamera();
  }

  resetView() {
    this.lon = 45;
    this.lat = 8;
    this.zoom = 1;
    this.updateCamera();
    if (this.cb.onView) this.cb.onView(this.lon, this.lat, this.zoom);
  }

  setView(lon, lat, zoom) {
    if (Number.isFinite(Number(lon))) this.lon = wrapLon(Number(lon));
    if (Number.isFinite(Number(lat))) this.lat = clamp(Number(lat), -82, 82);
    if (Number.isFinite(Number(zoom))) this.zoom = clamp(Number(zoom), MIN_ZOOM, MAX_ZOOM);
    this.updateCamera();
    if (this.cb.onView) this.cb.onView(this.lon, this.lat, this.zoom);
  }

  flyTo(lon, lat, zoom, duration) {
    const targetZoom = clamp(zoom == null ? this.zoom : zoom, MIN_ZOOM, MAX_ZOOM);
    if (!this.settings.animations) { this.setView(lon, lat, targetZoom); return; }
    this.cameraAnim = {
      fromLon: this.lon, fromLat: this.lat, fromZoom: this.zoom,
      toLon: lon, toLat: clamp(lat, -82, 82), toZoom: targetZoom,
      t0: performance.now(), dur: duration || 850
    };
  }

  onWheel(e) {
    e.preventDefault();
    this.zoomBy(Math.exp(-e.deltaY * 0.0015));
  }

  onDoubleClick(e) {
    this.zoomBy(1.55);
  }

  onPointerDown(e) {
    this.canvas.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.claimMode) {
      const rect = this.canvas.getBoundingClientRect();
      const ll = this.unproject(e.clientX - rect.left, e.clientY - rect.top);
      this.claimStroke = { pts: ll ? [ll] : [], x: e.clientX, y: e.clientY };
      this.dragging = false;
      this.dragStart = null;
      this.moved = false;
      this.needsDraw = true;
      return;
    }
    if (this.pointers.size === 2) {
      const pts = Array.from(this.pointers.values());
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      this.pinch = { dist: Math.sqrt(dx * dx + dy * dy) || 1 };
      this.dragging = false;
      return;
    }
    this.dragging = true;
    this.dragStart = { x: e.clientX, y: e.clientY, lon: this.lon, lat: this.lat };
    this.moved = false;
    this.canvas.classList.add('dragging');
  }

  onPointerMove(e) {
    const p = this.pointers.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (this.pinch && this.pointers.size >= 2) {
      const pts = Array.from(this.pointers.values());
      const dx = pts[0].x - pts[1].x;
      const dy = pts[0].y - pts[1].y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      this.zoomBy(dist / this.pinch.dist);
      this.pinch.dist = dist;
      return;
    }
    if (this.claimStroke) {
      const dx = e.clientX - this.claimStroke.x;
      const dy = e.clientY - this.claimStroke.y;
      if (dx * dx + dy * dy >= 9) {
        const rect = this.canvas.getBoundingClientRect();
        const ll = this.unproject(e.clientX - rect.left, e.clientY - rect.top);
        if (ll) {
          const pts = this.claimStroke.pts;
          const last = pts[pts.length - 1];
          if (!last || getDistanceKm2(last, ll) > 12) pts.push(ll);
          this.claimStroke.x = e.clientX;
          this.claimStroke.y = e.clientY;
          this.needsDraw = true;
        }
      }
      return;
    }
    if (this.dragging && this.dragStart) {
      const dx = e.clientX - this.dragStart.x;
      const dy = e.clientY - this.dragStart.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) this.moved = true;
      const scale = 0.28 / Math.pow(this.zoom, 0.35);
      this.lon = wrapLon(this.dragStart.lon - dx * scale);
      this.lat = clamp(this.dragStart.lat + dy * scale * 0.72, -82, 82);
      this.updateCamera();
      return;
    }
    const rect = this.canvas.getBoundingClientRect();
    this.hoverAt(e.clientX - rect.left, e.clientY - rect.top);
  }

  onPointerUp(e) {
    if (this.claimStroke) {
      const stroke = this.claimStroke;
      this.claimStroke = null;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size < 2) this.pinch = null;
      try { this.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
      this.needsDraw = true;
      if (stroke.pts.length >= 2 && this.cb.onClaim) this.cb.onClaim(stroke.pts);
      return;
    }
    this.pointers.delete(e.pointerId);
    if (this.pointers.size < 2) this.pinch = null;
    const wasDragging = this.dragging;
    const didMove = this.moved;
    this.dragging = false;
    this.dragStart = null;
    this.canvas.classList.remove('dragging');
    try { this.canvas.releasePointerCapture(e.pointerId); } catch (err) {}
    if (!wasDragging || didMove) return;
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (this.deployMode) {
      const ll = this.unproject(x, y);
      if (ll && this.cb.onDeploy) this.cb.onDeploy(ll);
      return;
    }
    // 建设模式：点击首都城市 → 交给 app 处理（可接管别国）
    if (this.capitalClickable) {
      for (const h of this.cityHits) {
        if (h.city && h.city.capital && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) {
          if (this.cb.onCityClick) this.cb.onCityClick(h.city, h.name);
          return;
        }
      }
    }
    // Built cities stay inspectable even while an army is selected, so clicking
    // their plaque never turns into an unintended march order.
    for (const h of this.cityHits) {
      if (h.city && !h.city.capital && !Array.isArray(h.city.names) && x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) {
        if (this.cb.onCityClick) this.cb.onCityClick(h.city, h.name);
        return;
      }
    }
    const commandable = !!(this.selectedArmy && this.commandAllowed);
    if (commandable) {
      const selected = this.selectedArmy;
      let target = null;
      if (this.armiesVisible) for (const a of this.armies) {
        if (!this.isFront(a.lon, a.lat)) continue;
        const p = this.project(a.lon, a.lat);
        if ((x - p[0]) ** 2 + (y - p[1] - 2) ** 2 >= 28 ** 2) continue;
        if (a.id === selected.id) {
          if (this.cb.onArmyClick) this.cb.onArmyClick(selected);
          return;
        }
        target = [a.lon, a.lat];
        break;
      }
      if (!target) target = this.unproject(x, y);
      if (target && this.cb.onMapOrder) this.cb.onMapOrder(target, selected);
      return;
    }
    if (this.armiesVisible) for (const a of this.armies) {
      if (!this.isFront(a.lon, a.lat)) continue;
      const p = this.project(a.lon, a.lat);
      if ((x - p[0]) ** 2 + (y - p[1] - 2) ** 2 < 28 ** 2) {
        if (this.cb.onArmyClick) this.cb.onArmyClick(a);
        return;
      }
    }
    if (!this.selectedArmy) {
      for (const h of this.cityHits) {
        if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) {
          if (this.cb.onCityClick) this.cb.onCityClick(h.city, h.name);
          return;
        }
      }
    }
    const ll = this.unproject(x, y);
    if (!ll) return;
    if (this.selectedArmy && this.cb.onMapOrder) this.cb.onMapOrder(ll, this.selectedArmy);
    else if (this.cb.onMapClick) this.cb.onMapClick(ll);
  }

  hoverAt(x, y) {
    let hit = null;
    if (this.armiesVisible) for (const a of this.armies) {
      if (!this.isFront(a.lon, a.lat)) continue;
      const p = this.project(a.lon, a.lat);
      if ((x - p[0]) ** 2 + (y - p[1] - 2) ** 2 < 28 ** 2) { hit = { kind: 'army', army: a, x: p[0], y: p[1] }; break; }
    }
    if (!hit) {
      for (const h of this.cityHits) {
        if (x >= h.x0 && x <= h.x1 && y >= h.y0 && y <= h.y1) { hit = { kind: 'city', city: h.city, name: h.name, x: h.x, y: h.y }; break; }
      }
    }
    this.canvas.classList.toggle('army-hover', !!(hit && hit.kind === 'army'));
    this.canvas.classList.toggle('order-mode', !!(this.selectedArmy && this.commandAllowed));
    if (this.cb.onHover) this.cb.onHover(hit);
    this.needsDraw = true;
  }

  animate(t) {
    let active = false;
    if (this.cameraAnim) {
      const a = this.cameraAnim;
      const p = clamp((t - a.t0) / a.dur, 0, 1);
      const q = easeInOutCubic(p);
      const dLon = shortestLonDelta(a.toLon, a.fromLon);
      this.lon = wrapLon(a.fromLon + dLon * q);
      this.lat = a.fromLat + (a.toLat - a.fromLat) * q;
      this.zoom = a.fromZoom + (a.toZoom - a.fromZoom) * q;
      this.updateCamera();
      if (p >= 1) this.cameraAnim = null;
      active = true;
    }
    for (const army of this.armies) {
      if (!army.march) continue;
      const m = army.march;
      const p = clamp((t - m.t0) / m.dur, 0, 1);
      const q = easeInOutCubic(p);
      if (m.path && m.path.length > 1 && m.pathDist) {
        let remain = q * m.pathDist;
        let lon = m.path[0][0];
        let lat = m.path[0][1];
        for (let i = 1; i < m.path.length; i++) {
          const seg = getDistanceKm2(m.path[i - 1], m.path[i]);
          if (remain <= seg || i === m.path.length - 1) {
            const f = seg > 0 ? Math.min(1, remain / seg) : 1;
            const dLon = shortestLonDelta(m.path[i][0], m.path[i - 1][0]);
            lon = wrapLon(m.path[i - 1][0] + dLon * f);
            lat = m.path[i - 1][1] + (m.path[i][1] - m.path[i - 1][1]) * f;
            break;
          }
          remain -= seg;
        }
        army.lon = lon;
        army.lat = lat;
      } else {
        const dLon = shortestLonDelta(m.to[0], m.from[0]);
        army.lon = wrapLon(m.from[0] + dLon * q);
        army.lat = m.from[1] + (m.to[1] - m.from[1]) * q;
      }
      this.needsDraw = true;
      active = true;
      if (p >= 1 && !m.done) {
        m.done = true;
        if (this.cb.onArmyArrive) this.cb.onArmyArrive(army);
      }
    }
    if (this.effects.length) {
      this.effects = this.effects.filter((e) => t - e.t0 < (e.dur || 2200));
      active = true;
      this.needsDraw = true;
    }
    if (this.selectedArmy && this.settings.animations) active = true;
    return active;
  }

  loop(t) {
    requestAnimationFrame(this.loopBound);
    if (t - this.lastFrame < 32) return;
    this.lastFrame = t;
    this.time = t;
    const active = this.animate(t);
    if (this.needsDraw || active) {
      this.draw(t);
      this.needsDraw = false;
    }
  }

  draw(t) {
    if (!this.ctx) return;
    this.updateCamera();
    this.renderer.render(this.scene, this.camera);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.drawPolityLabels(this.ctx);
    this.drawCities(this.ctx);
    this.drawCustomCities(this.ctx);
    this.drawPorts(this.ctx);
    this.drawForts(this.ctx);
    this.drawArmyHolds(this.ctx);
    this.drawArmies(this.ctx, t);
    this.drawClaimStroke(this.ctx);
    this.drawEffects(this.ctx, t);
    if (this.cb.onView) this.cb.onView(this.lon, this.lat, this.zoom);
  }

  drawArmyHolds(ctx) {
    if (!this.armiesVisible || !this.armies || this.zoom < 1.35) return;
    const width = this.width;
    const height = this.height;
    for (const a of this.armies) {
      const troops = Number(a.troops) || 0;
      if (a.naval || troops < 10000) continue;
      if (!this.isFront(a.lon, a.lat)) continue;
      const p = this.project(a.lon, a.lat);
      const radiusKm = Math.min(260, 50 + Math.min(troops, 160000) / 1000 * 1.7);
      const dLon = radiusKm / (111.32 * Math.max(0.2, Math.cos(a.lat * Math.PI / 180)));
      const q = this.project(a.lon + dLon, a.lat);
      const rpx = Math.hypot(q[0] - p[0], q[1] - p[1]);
      if (!(rpx > 3)) continue;
      if (p[0] + rpx < 0 || p[0] - rpx > width || p[1] + rpx < 0 || p[1] - rpx > height) continue;
      ctx.save();
      ctx.beginPath();
      ctx.arc(p[0], p[1], rpx, 0, Math.PI * 2);
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = 'rgba(245, 208, 132, 0.7)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawClaimStroke(ctx) {
    const s = this.claimStroke;
    if (!s || s.pts.length < 2) return;
    const pts = [];
    for (const p of s.pts) {
      if (!this.isFront(p[0], p[1])) continue;
      pts.push(this.project(p[0], p[1]));
    }
    if (pts.length < 2) return;
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = 'rgba(226, 186, 106, 0.3)';
    ctx.lineWidth = 22;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 240, 205, 0.98)';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([8, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(60, 40, 12, 0.55)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  setArmyVisibility(visible) {
    this.armiesVisible = !!visible;
    this.needsDraw = true;
  }

  setClaimMode(on) {
    this.claimMode = !!on;
    this.claimStroke = null;
    if (this.canvas) this.canvas.classList.toggle('claim-mode', this.claimMode);
    this.needsDraw = true;
  }

  drawPolityLabels(ctx) {
    if (!this.settings.polityLabels || !this.layer) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const zoom = this.zoom;
    const small = this.width < 720;
    const max = small ? 5 : zoom < 1.4 ? 8 : zoom < 2.2 ? 12 : zoom < 3.2 ? 18 : 26;
    const minArea = small ? 260 : zoom < 1.4 ? 80 : zoom < 2.2 ? 35 : 10;
    const genericRe = /hunter|gatherer|pastoral|farmer|marine mammal|nomadic|forager|fisher|reindeer|peoples|tribes|chiefdoms|city-states|culture|Siberians|Khoisan|Bantu|Inuit|Thule|Dorset/i;
    const stateRe = /empire|kingdom|khanate|caliphate|dynasty|sultanate|republic|confederation|duchy|principality|horde|emirate|shogunate|commonwealth|states|china|persia|rome|egypt/i;
    const cands = [];
    for (const g of this.layer.groups) {
      if (g.area < minArea) continue;
      if (!this.isFront(g.cx, g.cy)) continue;
      const generic = genericRe.test(g.subject);
      if (generic && (small || zoom < 1.8)) continue;
      const p = this.project(g.cx, g.cy);
      if (p[0] < 40 || p[0] > this.width - 40 || p[1] < 118 || p[1] > this.height - 112) continue;
      cands.push({ g, x: p[0], y: p[1], score: g.area * (generic ? 0.06 : 1) * (stateRe.test(g.subject) ? 1.8 : 1) });
    }
    cands.sort((a, b) => b.score - a.score);
    const rects = this.builtCityLabelBoxes(ctx);
    const drawn = [];
    for (const c of cands) {
      if (drawn.length >= max) break;
      const cn = c.g.name || cnName(c.g.subject);
      if (!cn) continue;
      const isCn = /[\u4e00-\u9fa5]/.test(cn);
      ctx.font = (isCn ? '600 12px "Microsoft YaHei", sans-serif' : '600 10px "Segoe UI", sans-serif');
      const txt = isCn ? cn : cn.toUpperCase();
      const tw = ctx.measureText(txt).width;
      const box = [c.x - tw / 2 - 4, c.y - 10, c.x + tw / 2 + 4, c.y + 10];
      let overlap = false;
      for (const r of rects) if (!(box[2] < r[0] || box[0] > r[2] || box[3] < r[1] || box[1] > r[3])) { overlap = true; break; }
      if (overlap) continue;
      rects.push(box);
      drawn.push({ x: c.x, y: c.y });
      ctx.globalAlpha = 0.48;
      ctx.fillStyle = 'rgba(245, 234, 210, 0.95)';
      ctx.strokeStyle = 'rgba(3, 11, 13, 0.85)';
      ctx.lineWidth = 3.2;
      ctx.strokeText(txt, c.x, c.y);
      ctx.fillText(txt, c.x, c.y);
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = 'rgba(245, 234, 210, 0.6)';
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.moveTo(c.x - 12, c.y + 11); ctx.lineTo(c.x + 12, c.y + 11); ctx.stroke();
    }
    this.polityLabels = drawn;
    ctx.restore();
  }

  activeCities() {
    const out = [];
    for (const c of CITIES) {
      if (this.year < c.from || this.year > c.to) continue;
      let label = null;
      for (const n of c.names) if (this.year >= n[0] && this.year <= n[1]) { label = { zh: n[2], en: n[3] }; break; }
      if (!label) label = { zh: c.names[c.names.length - 1][2], en: c.names[c.names.length - 1][3] };
      out.push({ city: c, zh: label.zh, en: label.en });
    }
    return out;
  }

  drawCities(ctx) {
    const zoom = this.zoom;
    const small = this.width < 720;
    const max = small ? 8 : Math.round((zoom < 1.3 ? 22 : zoom < 2 ? 34 : zoom < 3 ? 52 : 80) * this.settings.labels);
    const minRank = small ? 9 : zoom < 1.3 ? 8 : zoom < 2 ? 7 : zoom < 3 ? 5 : 3;
    const active = this.activeCities().filter((c) => c.city.rank >= minRank);
    active.sort((a, b) => b.city.rank - a.city.rank || a.city.id.localeCompare(b.city.id));
    const rects = this.polityLabels.map((p) => [p.x - 65, p.y - 10, p.x + 65, p.y + 10]);
    for (const r of this.builtCityLabelBoxes(ctx)) rects.push(r);
    const hits = [];
    ctx.save();
    ctx.textBaseline = 'middle';
    let count = 0;
    for (const item of active) {
      if (count >= max) break;
      if (!this.isFront(item.city.lon, item.city.lat)) continue;
      const p = this.project(item.city.lon, item.city.lat);
      const x = p[0], y = p[1];
      if (x < 12 || x > this.width - 12 || y < 118 || y > this.height - 112) continue;
      ctx.font = '600 12px "Songti SC", "SimSun", "Microsoft YaHei", serif';
      const tw = ctx.measureText(item.zh).width;
      const showEn = zoom > 1.4 || item.city.rank >= 10;
      ctx.font = '8px "Segoe UI", sans-serif';
      const ew = showEn ? ctx.measureText(item.en).width : 0;
      const w = Math.max(tw, ew) + 12;
      const box = [x + 5, y - 11, x + 5 + w, y + 11];
      let overlap = false;
      for (const r of rects) if (!(box[2] < r[0] || box[0] > r[2] || box[3] < r[1] || box[1] > r[3])) { overlap = true; break; }
      if (overlap) continue;
      rects.push(box);
      ctx.fillStyle = 'rgba(248, 235, 204, 0.95)';
      ctx.beginPath(); ctx.arc(x, y, item.city.rank >= 9 ? 2.5 : 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(16, 28, 28, 0.8)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.textAlign = 'left';
      ctx.font = '600 12px "Songti SC", "SimSun", "Microsoft YaHei", serif';
      ctx.lineWidth = 3.2; ctx.strokeStyle = 'rgba(3, 12, 14, 0.86)';
      ctx.strokeText(item.zh, x + 7, y - (showEn ? 3 : 0));
      ctx.fillStyle = 'rgba(248, 239, 218, 0.97)';
      ctx.fillText(item.zh, x + 7, y - (showEn ? 3 : 0));
      if (showEn) {
        ctx.font = '7.5px "Segoe UI", sans-serif';
        ctx.strokeStyle = 'rgba(3, 12, 14, 0.8)';
        ctx.strokeText(item.en, x + 7, y + 6);
        ctx.fillStyle = 'rgba(219, 208, 185, 0.65)';
        ctx.fillText(item.en, x + 7, y + 6);
      }
      hits.push({ x, y, x0: x - 5, y0: y - 12, x1: Math.max(box[2], x + 12), y1: y + 12, city: item.city, name: item.zh });
      count++;
    }
    this.cityHits = hits;
    ctx.restore();
  }

  setCustomCities(list) {
    this.customCities = Array.isArray(list) ? list.filter((c) => c && Number.isFinite(Number(c.lon)) && Number.isFinite(Number(c.lat))) : [];
    this.needsDraw = true;
  }

  drawCustomCities(ctx) {
    if (!this.customCities.length) return;
    const builtRects = this.builtCityLabelBoxes(ctx);
    ctx.save();
    ctx.textBaseline = 'middle';
    // Capitals sit underneath player-built cities so a newly built city is never
    // hidden by a capital label in a crowded region.
    for (const city of this.customCities) if (city.capital) this.drawCapitalCity(ctx, city, builtRects);
    for (const city of this.customCities) if (!city.capital) this.drawBuiltCity(ctx, city);
    ctx.restore();
  }

  builtCityLabelBoxes(ctx) {
    const boxes = [];
    if (!this.customCities || !this.customCities.length) return boxes;
    ctx.save();
    ctx.font = '600 10.5px "Songti SC", "SimSun", "Microsoft YaHei", serif';
    for (const city of this.customCities) {
      if (!city || city.capital) continue;
      if (!this.isFront(city.lon, city.lat)) continue;
      const [x, y] = this.project(city.lon, city.lat);
      if (x < 12 || x > this.width - 12 || y < 118 || y > this.height - 112) continue;
      const tw = ctx.measureText(city.name || '新城').width;
      boxes.push([x - 10, y - 12, x + 9 + tw + 14, y + 12]);
    }
    ctx.restore();
    return boxes;
  }

  drawCapitalCity(ctx, city, avoidRects) {
    if (!this.isFront(city.lon, city.lat)) return;
    const [x, y] = this.project(city.lon, city.lat);
    if (x < 12 || x > this.width - 12 || y < 118 || y > this.height - 112) return;
    ctx.fillStyle = 'rgba(248,235,204,0.94)';
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = city.color || '#d9b26b';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 5.2, 0, Math.PI * 2);
    ctx.strokeStyle = city.color || '#d9b26b'; ctx.lineWidth = 1.2; ctx.stroke();
    const label = city.name || '都城';
    ctx.font = '600 10px "Songti SC", "SimSun", "Microsoft YaHei", serif';
    const tw = ctx.measureText(label).width;
    const labelBox = [x + 4, y - 11, x + 10 + tw, y + 11];
    const blocked = (avoidRects || []).some((r) => !(labelBox[2] < r[0] || labelBox[0] > r[2] || labelBox[3] < r[1] || labelBox[1] > r[3]));
    if (blocked) {
      this.cityHits.unshift({ x, y, x0: x - 8, y0: y - 10, x1: x + 8, y1: y + 10, city: city, name: label });
      return;
    }
    ctx.textAlign = 'left';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,12,14,0.86)';
    ctx.strokeText(label, x + 6, y);
    ctx.fillStyle = 'rgba(250,236,196,0.98)';
    ctx.fillText(label, x + 6, y);
    this.cityHits.unshift({ x, y, x0: x - 9, y0: y - 12, x1: x + 88, y1: y + 12, city: city, name: label });
  }

  drawBuiltCity(ctx, city) {
    if (!this.isFront(city.lon, city.lat)) return;
    const [x, y] = this.project(city.lon, city.lat);
    if (x < 12 || x > this.width - 12 || y < 118 || y > this.height - 112) return;
    const color = /^#[0-9a-fA-F]{6}$/.test(String(city.color || '')) ? city.color : '#d9b26b';
    const label = city.name || '新城';
    ctx.save();
    // Soft owner-coloured halo plus a dark, gold-outlined city seal.
    ctx.beginPath(); ctx.arc(x, y, 8.8, 0, Math.PI * 2);
    ctx.fillStyle = hexA(color, 0.14); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y, 5.7, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4,15,18,0.95)'; ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.5; ctx.stroke();
    // A miniature battlement marks these as cities raised by a player.
    ctx.fillStyle = 'rgba(252,237,203,0.98)';
    ctx.fillRect(x - 3.1, y - 0.8, 6.2, 4.1);
    ctx.fillRect(x - 3.1, y - 2.9, 1.5, 2.4);
    ctx.fillRect(x - 0.75, y - 2.9, 1.5, 2.4);
    ctx.fillRect(x + 1.6, y - 2.9, 1.5, 2.4);
    // Always-visible name plaque, regardless of zoom or label density.
    ctx.font = '600 10.5px "Songti SC", "SimSun", "Microsoft YaHei", serif';
    const tw = ctx.measureText(label).width;
    const px = x + 9, py = y - 10, pw = tw + 11, ph = 20;
    roundRect(ctx, px, py, pw, ph, 4);
    ctx.fillStyle = 'rgba(3,16,19,0.9)'; ctx.fill();
    ctx.lineWidth = 1; ctx.strokeStyle = hexA(color, 0.68); ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(252,237,203,0.99)';
    ctx.fillText(label, px + 5.5, y + 0.6);
    this.cityHits.unshift({ x, y, x0: x - 10, y0: y - 12, x1: px + pw + 3, y1: y + 12, city: city, name: label });
    ctx.restore();
  }

  setPorts(list) {
    this.ports = Array.isArray(list) ? list.filter((p) => p && Number.isFinite(Number(p.lon)) && Number.isFinite(Number(p.lat))) : [];
    this.needsDraw = true;
  }

  drawPorts(ctx) {
    if (!this.ports.length) return;
    for (const port of this.ports) {
      if (!this.isFront(port.lon, port.lat)) continue;
      const [x, y] = this.project(port.lon, port.lat);
      if (x < -20 || x > this.width + 20 || y < 60 || y > this.height - 90) continue;
      ctx.save();
      ctx.fillStyle = 'rgba(5, 15, 17, 0.92)';
      ctx.strokeStyle = port.color || '#d9b26b';
      ctx.lineWidth = this.myFaction && port.owner === this.myFaction ? 1.8 : 1.2;
      ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(244,232,206,0.9)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, y - 3); ctx.lineTo(x, y + 3); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y - 2, 2.1, Math.PI, 0); ctx.stroke();
      if (this.zoom > 1.2) {
        ctx.font = '600 8px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,11,13,0.85)';
        ctx.strokeText(port.name || '港口', x, y - 9);
        ctx.fillStyle = 'rgba(233,218,187,0.9)';
        ctx.fillText(port.name || '港口', x, y - 9);
      }
      ctx.restore();
    }
  }

  setForts(list) {
    this.forts = Array.isArray(list) ? list.filter((f) => f && Number.isFinite(Number(f.lon)) && Number.isFinite(Number(f.lat))) : [];
    this.needsDraw = true;
  }

  drawForts(ctx) {
    if (!this.forts.length) return;
    for (const fort of this.forts) {
      if (!this.isFront(fort.lon, fort.lat)) continue;
      const [x, y] = this.project(fort.lon, fort.lat);
      if (x < -20 || x > this.width + 20 || y < 60 || y > this.height - 90) continue;
      const r = 4.5 + Math.min(3, Number(fort.level) || 1);
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = 'rgba(5,16,18,0.92)';
      ctx.strokeStyle = fort.color || '#c9a766';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(r, 0); ctx.lineTo(0, r); ctx.lineTo(-r, 0); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(246,230,196,0.9)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-r * 0.45, r * 0.25); ctx.lineTo(0, -r * 0.35); ctx.lineTo(r * 0.45, r * 0.25); ctx.stroke();
      if (this.zoom > 1.35) {
        ctx.font = '600 7px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3,11,13,0.85)';
        const label = 'Lv' + (Number(fort.level) || 1);
        ctx.strokeText(label, 0, -r - 3);
        ctx.fillStyle = 'rgba(233,218,187,0.9)';
        ctx.fillText(label, 0, -r - 3);
      }
      ctx.restore();
    }
  }

  drawArmies(ctx, t) {
    if (!this.armiesVisible || !this.armies.length) return;
    const pulse = (Math.sin(t / 420) + 1) / 2;
    const nameRects = [];
    ctx.save();
    for (const a of this.armies) {
      if (!this.isFront(a.lon, a.lat)) continue;
      const p = this.project(a.lon, a.lat);
      const x = p[0], y = p[1];
      if (x < -30 || x > this.width + 30 || y < 68 || y > this.height - 108) continue;
      const isSel = this.selectedArmy && this.selectedArmy.id === a.id;
      const isMine = this.myFaction && a.faction === this.myFaction;
      const color = a.color || subjectColor(a.faction);
      const dense = this.armies.length > 140;
      if (dense && this.zoom < 1.32 && !isMine && !isSel) {
        ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(x, y, 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(5, 13, 15, 0.65)'; ctx.lineWidth = 0.8; ctx.stroke();
        continue;
      }
      if (this.width < 720 && !isMine && !isSel) {
        ctx.fillStyle = 'rgba(7, 14, 16, 0.92)';
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(244, 232, 206, 0.8)';
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      const compact = this.zoom < 1.55 && !isSel;
      if (isSel) {
        ctx.globalAlpha = 0.28 + pulse * 0.28;
        ctx.strokeStyle = color; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y - 2, 22 + pulse * 7, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (isMine) {
        ctx.globalAlpha = 0.62;
        ctx.strokeStyle = '#f3d58d'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, y - 2, compact ? 14 : 19, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const label = a.troops >= 1000 ? Math.round(a.troops / 1000) + 'k' : String(a.troops);
      if (compact) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath(); ctx.ellipse(x, y + 8, 7, 2.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 7.5, 0, Math.PI * 2); ctx.fillStyle = 'rgba(8, 15, 16, 0.96)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 1.35; ctx.stroke();
        ctx.strokeStyle = 'rgba(244, 232, 206, 0.92)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - 2.6, y - 2.6); ctx.lineTo(x + 2.4, y + 2.4); ctx.moveTo(x + 2.6, y - 2.6); ctx.lineTo(x - 2.4, y + 2.4); ctx.stroke();
        if (!dense || isMine || isSel || this.zoom >= 1.8) {
          ctx.font = '600 8px "Segoe UI", sans-serif';
          const tw = ctx.measureText(label).width;
          ctx.fillStyle = 'rgba(5, 13, 15, 0.8)'; roundRect(ctx, x + 9, y - 4, tw + 8, 12, 3); ctx.fill();
          ctx.fillStyle = 'rgba(242, 231, 207, 0.9)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 13, y + 2);
        }
      } else {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath(); ctx.ellipse(x, y + 12, 9, 3.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fillStyle = 'rgba(8, 15, 16, 0.96)'; ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = isSel ? 2.2 : 1.6; ctx.stroke();
        ctx.strokeStyle = 'rgba(244, 232, 206, 0.92)'; ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(x - 3.5, y - 3.5); ctx.lineTo(x + 3.2, y + 3.2); ctx.moveTo(x + 3.5, y - 3.5); ctx.lineTo(x - 3.2, y + 3.2); ctx.stroke();
        ctx.font = '600 9px "Segoe UI", sans-serif';
        const tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(5, 13, 15, 0.84)'; roundRect(ctx, x + 12, y - 4, tw + 10, 14, 4); ctx.fill();
        ctx.fillStyle = 'rgba(242, 231, 207, 0.92)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(label, x + 17, y + 3);
        if (this.zoom > 1.45 || isSel) {
          ctx.font = '600 9px "Microsoft YaHei", sans-serif';
          ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(3, 11, 13, 0.8)';
          const name = a.shortTitle || a.title;
          const nw = ctx.measureText(name).width;
          const nx = x + 7, ny = y - 35;
          const box = [nx - nw / 2 - 4, ny - 7, nx + nw / 2 + 4, ny + 7];
          const overlap = nameRects.some((r) => !(box[2] < r[0] || box[0] > r[2] || box[3] < r[1] || box[1] > r[3]));
          if (!overlap || isSel) {
            ctx.strokeText(name, nx, ny);
            ctx.fillStyle = isSel ? '#f7dfA7' : 'rgba(243, 232, 208, 0.85)';
            ctx.fillText(name, nx, ny);
            nameRects.push(box);
          }
        }
      }
      if (a.march && !a.march.done && this.isFront(a.march.to[0], a.march.to[1])) {
        const q = this.project(a.march.to[0], a.march.to[1]);
        ctx.save();
        ctx.strokeStyle = hexA(color, 0.75); ctx.lineWidth = 1.3; ctx.setLineDash([4, 6]);
        ctx.beginPath(); ctx.moveTo(x + 5, y + 1); ctx.lineTo(q[0], q[1]); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = hexA(color, 0.9); ctx.beginPath(); ctx.arc(q[0], q[1], 3, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawEffects(ctx, t) {
    for (const e of this.effects) {
      if (!this.isFront(e.lon, e.lat)) continue;
      const p = this.project(e.lon, e.lat);
      const x = p[0], y = p[1];
      const pp = clamp((t - e.t0) / (e.dur || 2200), 0, 1);
      if (pp >= 1) continue;
      if (e.kind === 'battle') {
        const col = e.color || '#e8bd70';
        ctx.save();
        ctx.globalAlpha = (1 - pp) * 0.9;
        ctx.strokeStyle = '#d86c55'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y, 8 + pp * 44, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = (1 - pp) * 0.85;
        ctx.font = '700 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center'; ctx.fillStyle = e.textColor || '#f0c886';
        ctx.strokeStyle = 'rgba(2, 9, 10, .8)'; ctx.lineWidth = 4;
        ctx.strokeText(e.text || '交 战', x, y - 30 - pp * 22);
        ctx.fillText(e.text || '交 战', x, y - 30 - pp * 22);
        ctx.restore();
      } else if (e.kind === 'river') {
        ctx.save();
        ctx.globalAlpha = (1 - pp) * 0.8;
        ctx.strokeStyle = '#77bcc8'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(x, y, 7 + pp * 30, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = (1 - pp) * 0.9;
        ctx.font = '700 12px "Microsoft YaHei", sans-serif'; ctx.textAlign = 'center';
        ctx.fillStyle = '#a7dce4'; ctx.strokeStyle = 'rgba(2, 9, 10, .8)'; ctx.lineWidth = 4;
        ctx.strokeText(e.text || '渡河', x, y - 24 - pp * 18);
        ctx.fillText(e.text || '渡河', x, y - 24 - pp * 18);
        ctx.restore();
      } else if (e.kind === 'ping') {
        ctx.save(); ctx.globalAlpha = (1 - pp) * 0.8;
        ctx.strokeStyle = e.color || '#d9b26b'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(x, y, 4 + pp * 26, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      } else if (e.kind === 'capture') {
        ctx.save(); ctx.globalAlpha = (1 - pp) * 0.55; ctx.fillStyle = e.color || '#d8b26a';
        ctx.beginPath(); ctx.arc(x, y, 6 + pp * 30, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    }
  }

  compositeCanvas() {
    const c = document.createElement('canvas');
    c.width = this.canvas.width;
    c.height = this.canvas.height;
    const ctx = c.getContext('2d');
    ctx.drawImage(this.canvas, 0, 0);
    if (this.overlay) ctx.drawImage(this.overlay, 0, 0, c.width, c.height);
    return c;
  }
}
