/* ============================================================
   DapurSukamu — app.js  (frontend PWA, tanpa library eksternal)
   Bagian: 1 util · 2 API · 3 hitung laporan · 4 grafik · 5 tampilan
           6 kasir (catat penjualan) · 7 detail transaksi · 8 boot
   ============================================================ */
(function () {
'use strict';

/* ---------- 1. UTIL ---------- */
const $ = (s, el) => (el || document).querySelector(s);
const LS = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem(k); } catch (e) {} }
};
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => { n = Math.round(Number(n) || 0); return (n < 0 ? '-Rp ' : 'Rp ') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };
const rpShort = n => { n = Number(n) || 0; if (n >= 1e6) return (Math.round(n / 1e5) / 10).toString().replace('.', ',') + ' jt'; if (n >= 1e3) return Math.round(n / 1e3) + ' rb'; return String(Math.round(n)); };
const num = n => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const pct1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',') + '%';

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const p2 = n => ('0' + n).slice(-2);
const toD = iso => { const a = iso.split('-').map(Number); return new Date(a[0], a[1] - 1, a[2]); };
const toISO = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const todayISO = () => toISO(new Date());
const addDays = (iso, n) => { const d = toD(iso); d.setDate(d.getDate() + n); return toISO(d); };
const diffDays = (a, b) => Math.round((Date.UTC(...b.split('-').map((x, i) => i === 1 ? x - 1 : +x)) - Date.UTC(...a.split('-').map((x, i) => i === 1 ? x - 1 : +x))) / 864e5);
const monStart = iso => { const d = toD(iso); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); return toISO(d); };
const monthStart = iso => iso.slice(0, 8) + '01';
const tglLabel = iso => { if (!iso) return '—'; const d = toD(iso); return HARI[d.getDay()].slice(0, 3) + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); };
const tglShort = iso => { const d = toD(iso); return d.getDate() + ' ' + BLN[d.getMonth()]; };
const rangeLabel = r => r.from === r.to ? tglLabel(r.from) : tglShort(r.from) + (r.from.slice(0, 4) !== r.to.slice(0, 4) ? ' ' + r.from.slice(0, 4) : '') + ' – ' + tglShort(r.to) + ' ' + r.to.slice(0, 4);

const ICONS = {
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0Z"/><path d="M8 7c0-1.5 1.5-1.5 1.5-3M12 7c0-1.5 1.5-1.5 1.5-3M16 7c0-1.5 1.5-1.5 1.5-3"/>',
  chart: '<path d="M4 20V11M10 20V4M16 20v-6M22 20H2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  spark: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 17l.7 1.8L21.5 19.5l-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7L19 17Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  filter: '<path d="M3 5h18l-7 8v6l-4-2v-4L3 5Z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  alert: '<path d="M12 3l10 18H2L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
  chev: '<path d="M6 9l6 6 6-6"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
};
const ic = (n, cls) => '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';

/* ---------- STATE ---------- */
const S = {
  url: (window.POS_CONFIG && window.POS_CONFIG.API_URL) || '',
  pin: '', role: '', cfg: { metode: ['Tunai (Cash)', 'QRIS', 'Transfer Bank'], status: ['Lunas', 'Pending', 'Batal'] },
  menu: [], trx: [], sisa: null, loaded: false, loading: false, err: '', lastSync: 0,
  tab: 'laporan', preset: 'bulan', from: '', to: '', trendMode: 'harian', sel: {},
  f: { q: '', kat: '', metode: '', status: '', from: '', to: '', open: false }, shown: 30,
  installEvt: null
};
const METODE_COLOR = { 'Tunai (Cash)': '#c44a74', 'QRIS': '#4e9c86', 'Transfer Bank': '#8c7cd6' };
const isOwner = () => S.role === 'pemilik';

/* ---------- 2. API ---------- */
class ApiErr extends Error {}
async function api(action, payload) {
  if (!S.url) throw new ApiErr('Alamat server belum diisi.');
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30000);
  let txt;
  try {
    // text/plain = "simple request" -> tanpa preflight CORS (cara resmi yang berjalan di Apps Script)
    const res = await fetch(S.url, { method: 'POST', body: JSON.stringify({ action, pin: S.pin, payload: payload || {} }), signal: ctl.signal, redirect: 'follow' });
    txt = await res.text();
  } catch (e) {
    throw new ApiErr(e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi.' : 'Tidak bisa terhubung ke server. Periksa sinyal internet.');
  } finally { clearTimeout(timer); }
  let j;
  try { j = JSON.parse(txt); } catch (e) {
    throw new ApiErr('Jawaban server tidak dikenali. Pastikan Web App di-deploy dengan akses "Anyone" dan alamatnya berakhiran /exec.');
  }
  if (!j.ok) { const er = new ApiErr(j.error || 'Terjadi kesalahan.'); er.auth = /PIN/i.test(j.error || ''); throw er; }
  return j;
}

async function loadData(silent) {
  if (S.loading) return;
  S.loading = true; updateHeader();
  try {
    const r = await api('data');
    S.menu = r.menu; S.trx = r.trx; S.sisa = r.sisaBaris; S.cfg = r.cfg; S.role = r.role;
    S.lastSync = Date.now(); S.err = '';
    LS.set('pos_cache', { menu: S.menu, trx: S.trx, sisa: S.sisa, cfg: S.cfg, role: S.role, ts: S.lastSync });
  } catch (e) {
    if (e.auth) { S.loading = false; logout(e.message); return; }
    S.err = e.message;
    if (!silent) toast('err', 'Gagal memuat data', e.message);
  } finally {
    S.loading = false; S.loaded = true; updateHeader(); render();
  }
}

/* ---------- toast & dialog ---------- */
function toast(kind, msg, sub, ms) {
  const el = document.createElement('div');
  el.className = 'toast ' + kind;
  el.innerHTML = ic(kind === 'ok' ? 'check' : 'alert') + '<div>' + esc(msg) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  $('#toasts').appendChild(el);
  const kill = () => { el.classList.add('out'); setTimeout(() => el.remove(), 260); };
  el.addEventListener('click', kill);
  setTimeout(kill, ms || (kind === 'ok' ? 3200 : 6000));
}
function modalRoot() { let m = $('#modal-root'); if (!m) { m = document.createElement('div'); m.id = 'modal-root'; document.body.appendChild(m); } return m; }
function confirmBox(o) {
  return new Promise(res => {
    const wrap = document.createElement('div');
    wrap.innerHTML = '<div class="overlay" style="z-index:60"></div><div class="dialog" role="alertdialog" aria-modal="true"><h3>' + esc(o.title) + '</h3><p>' + esc(o.text) + '</p><div class="row"><button class="btn btn-ghost" data-r="0">Batal</button><button class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-r="1">' + esc(o.ok) + '</button></div></div>';
    modalRoot().appendChild(wrap);
    wrap.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b || e.target.classList.contains('overlay')) { wrap.remove(); res(b && b.dataset.r === '1'); } });
  });
}
function openSheet(html, full) {
  const wrap = document.createElement('div');
  wrap.innerHTML = '<div class="overlay"></div><div class="sheet' + (full ? ' full' : '') + '" role="dialog" aria-modal="true">' + (full ? '' : '<div class="grab"></div>') + html + '</div>';
  modalRoot().appendChild(wrap);
  document.body.style.overflow = 'hidden';
  const api2 = { el: wrap, sheet: wrap.lastElementChild, close() { wrap.remove(); if (!modalRoot().querySelector('.sheet')) document.body.style.overflow = ''; } };
  wrap.firstElementChild.addEventListener('click', () => { if (!full) api2.close(); });
  return api2;
}

/* ---------- 3. HITUNG LAPORAN ---------- */
const valid = rows => rows.filter(t => t.status !== 'Batal');
const inRange = (rows, r) => rows.filter(t => t.tgl && t.tgl >= r.from && t.tgl <= r.to);
function agg(rows) {
  const a = { omzet: 0, modal: 0, laba: 0, qty: 0, n: 0, pending: 0 };
  const seen = new Set();
  rows.forEach(t => {
    a.omzet += t.omzet; a.modal += t.modal || 0; a.laba += t.laba || 0; a.qty += t.qty;
    if (t.status === 'Pending') a.pending += t.omzet;
    seen.add(t.kode || 'r' + t.row);
  });
  a.n = seen.size; a.margin = a.omzet ? a.laba / a.omzet : 0;
  return a;
}
function currentRange() {
  const today = todayISO();
  if (S.preset === 'hari') return { from: today, to: today };
  if (S.preset === 'minggu') return { from: monStart(today), to: today };
  if (S.preset === 'bulan') return { from: monthStart(today), to: today };
  let f = S.from || monthStart(today), t = S.to || today;
  if (f > t) { const x = f; f = t; t = x; }
  return { from: f, to: t };
}
function prevRange(r) {
  if (S.preset === 'hari') { const y = addDays(r.from, -1); return { from: y, to: y }; }
  if (S.preset === 'minggu') return { from: addDays(r.from, -7), to: addDays(r.to, -7) };
  if (S.preset === 'bulan') {
    const pe = addDays(r.from, -1), ps = monthStart(pe), len = diffDays(r.from, r.to);
    const to = addDays(ps, len); return { from: ps, to: to > pe ? pe : to };
  }
  const len = diffDays(r.from, r.to) + 1; const to = addDays(r.from, -1);
  return { from: addDays(to, -(len - 1)), to };
}
function delta(cur, prev, onHero) {
  if (!prev) return cur > 0 ? '<span class="delta ' + (onHero ? '' : 'plain') + '">Baru</span>' : '';
  const d = (cur - prev) / prev * 100;
  if (Math.abs(d) < 0.05) return '<span class="delta ' + (onHero ? '' : 'plain') + '">Sama</span>';
  return '<span class="delta ' + (onHero ? '' : 'plain ') + (d > 0 ? 'up' : 'down') + '">' + (d > 0 ? '▲ ' : '▼ ') + pct1(Math.abs(d)) + '</span>';
}
function groupBy(rows, keyFn) { const m = new Map(); rows.forEach(t => { const k = keyFn(t); if (!m.has(k)) m.set(k, []); m.get(k).push(t); }); return m; }
function groupTrx(rows) {
  const m = new Map();
  rows.forEach(t => {
    const k = t.kode || 'row' + t.row;
    let g = m.get(k);
    if (!g) { g = { key: k, kode: t.kode || '—', tgl: t.tgl, jam: '', items: [], omzet: 0, modal: 0, laba: 0, qty: 0, metode: t.metode, status: t.status, catatan: '', kats: new Set() }; m.set(k, g); }
    g.items.push(t); g.omzet += t.omzet; g.modal += t.modal || 0; g.laba += t.laba || 0; g.qty += t.qty; g.kats.add(t.kat);
    if (t.jam && !g.jam) g.jam = t.jam; if (t.catatan && !g.catatan) g.catatan = t.catatan;
  });
  const out = Array.from(m.values());
  const n = g => parseInt((g.kode.match(/(\d+)\s*$/) || [0, 0])[1], 10) || 0;
  out.sort((a, b) => (a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : n(b) - n(a)));
  return out;
}

/* ---------- 4. GRAFIK (SVG sederhana) ---------- */
function niceMax(v) { const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; }
function barChart(pts, o) {
  o = o || {};
  const W = 320, H = 150, pl = 36, pr = 4, pt = 10, pb = 22, iw = W - pl - pr, ih = H - pt - pb;
  const max = niceMax(Math.max(1, ...pts.map(p => p.v))), n = pts.length, slot = iw / n, bw = Math.min(26, slot * 0.62);
  const fmt = o.fmt || rpShort, step = n > 14 ? Math.ceil(n / 7) : 1;
  let s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="' + esc(o.label || 'Grafik batang') + '">';
  [0, .5, 1].forEach(g => { const y = pt + ih - g * ih; s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '" stroke="#f6e1ea" stroke-width="1"/><text class="axis" x="' + (pl - 5) + '" y="' + (y + 3) + '" text-anchor="end">' + (g ? fmt(max * g) : '0') + '</text>'; });
  pts.forEach((p, i) => {
    const h = p.v / max * ih, x = pl + slot * i + (slot - bw) / 2, y = pt + ih - h;
    const on = o.sel === i;
    if (p.v > 0) s += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(h, 2).toFixed(1) + '" rx="' + Math.min(6, bw / 2).toFixed(1) + '" fill="' + (on ? (o.color || '#c44a74') : (o.dim || '#f6c3d4')) + '"/>';
    else s += '<rect x="' + x.toFixed(1) + '" y="' + (pt + ih - 2) + '" width="' + bw.toFixed(1) + '" height="2" rx="1" fill="#ecc9d8"/>';
    if (i % step === 0 || i === n - 1 && step === 1) s += '<text class="axis" x="' + (pl + slot * i + slot / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle"' + (on ? ' style="font-weight:700;fill:#3b2a31"' : '') + '>' + esc(p.label) + '</text>';
    s += '<rect class="bar-hit" data-act="barsel" data-chart="' + o.id + '" data-i="' + i + '" x="' + (pl + slot * i).toFixed(1) + '" y="0" width="' + slot.toFixed(1) + '" height="' + H + '" fill="transparent"/>';
  });
  return s + '</svg>';
}
function donut(segs, centerTop, centerBot) {
  const tot = segs.reduce((a, s) => a + s.v, 0);
  let svg = '<svg viewBox="0 0 42 42" width="128" height="128" role="img" aria-label="Proporsi metode pembayaran"><circle cx="21" cy="21" r="15.9155" fill="none" stroke="#f6e1ea" stroke-width="6"/>';
  let off = 25;
  if (tot > 0) segs.forEach(s => { if (!s.v) return; const p = s.v / tot * 100; svg += '<circle cx="21" cy="21" r="15.9155" fill="none" stroke="' + s.c + '" stroke-width="6" stroke-dasharray="' + p.toFixed(3) + ' ' + (100 - p).toFixed(3) + '" stroke-dashoffset="' + off.toFixed(3) + '"/>'; off -= p; });
  svg += '<text x="21" y="20.5" text-anchor="middle" font-size="6.2" font-weight="700" fill="#3b2a31" font-family="Fraunces,Nunito,serif">' + esc(centerTop) + '</text><text x="21" y="26" text-anchor="middle" font-size="3.4" fill="#8a707c">' + esc(centerBot) + '</text></svg>';
  return svg;
}
function hbars(items, fmtV, fmtS) {
  const max = Math.max(1, ...items.map(i => i.v));
  return items.map((it, i) => '<div class="hbar"><div class="rk">' + (i + 1) + '</div><div><div class="nm">' + esc(it.name) + '</div><div class="tr"><i style="width:' + Math.max(4, it.v / max * 100) + '%"></i></div></div><div class="vl">' + fmtV(it) + (fmtS ? '<small>' + fmtS(it) + '</small>' : '') + '</div></div>').join('');
}

/* ---------- 5. TAMPILAN ---------- */
const app = $('#app');

function empty(icon, title, text) { return '<div class="empty"><div class="ill">' + ic(icon) + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p></div>'; }
function skeleton() { return '<div class="sk" style="height:128px;margin-bottom:12px"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="sk" style="height:84px"></div><div class="sk" style="height:84px"></div><div class="sk" style="height:84px"></div><div class="sk" style="height:84px"></div></div><div class="sk" style="height:190px;margin-top:12px"></div>'; }

/* --- login --- */
function renderLogin(msg) {
  document.title = 'Masuk — DapurSukamu';
  app.innerHTML = '<div class="login"><div class="logo">' + ic('bowl') + '</div><div><h1>DapurSukamu</h1><p>Catat penjualan & pantau laba langsung dari HP.</p></div>' +
    (msg ? '<div class="note bad" role="alert">' + esc(msg) + '</div>' : '') +
    '<form id="loginForm" autocomplete="on">' +
    (CFGHasUrl() ? '' : '<label class="field"><span>Alamat server (dari Apps Script)</span><input class="input" id="inUrl" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(S.url) + '" required></label>') +
    '<label class="field"><span>PIN / kata sandi</span><input class="input" id="inPin" type="password" autocomplete="current-password" placeholder="Masukkan PIN" required></label>' +
    '<button class="btn btn-primary btn-block" id="btnLogin" type="submit">Masuk</button></form>' +
    '<p style="font-size:12.5px">Hanya perangkat yang tahu PIN yang bisa membuka data penjualan.</p></div>';
  $('#loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('#btnLogin'); const pin = $('#inPin').value.trim();
    const urlEl = $('#inUrl'); if (urlEl) S.url = urlEl.value.trim();
    S.pin = pin; btn.disabled = true; btn.textContent = 'Memeriksa…';
    try {
      const r = await api('login');
      S.role = r.role; S.cfg = r.cfg;
      LS.set('pos_conn', { url: S.url, pin: S.pin });
      S.tab = isOwner() ? 'laporan' : 'riwayat';
      mountShell(); loadData();
    } catch (er) {
      S.pin = ''; renderLogin(er.message);
    }
  });
}
const CFGHasUrl = () => !!(window.POS_CONFIG && window.POS_CONFIG.API_URL);

function logout(msg) {
  LS.del('pos_conn'); LS.del('pos_cache'); S.pin = ''; S.role = ''; S.menu = []; S.trx = []; S.loaded = false;
  renderLogin(msg);
}

/* --- shell --- */
function mountShell() {
  const owner = isOwner();
  const nav = owner ? [['laporan', 'chart', 'Laporan'], ['riwayat', 'list', 'Riwayat'], 'FAB', ['insight', 'spark', 'Insight'], ['akun', 'user', 'Akun']]
                    : [['riwayat', 'list', 'Riwayat'], 'FAB', ['akun', 'user', 'Akun']];
  app.innerHTML = '<header class="topbar"><div class="brand"><div class="logo">' + ic('bowl') + '</div><div><h1 id="ttl">DapurSukamu</h1><small id="sync"></small></div></div><button class="icon-btn" data-act="sync" aria-label="Sinkronkan data">' + ic('refresh') + '</button></header>' +
    '<main id="view"></main>' +
    '<nav class="bottom-nav" style="grid-template-columns:' + (owner ? '1fr 1fr 1.8fr 1fr 1fr' : '1fr 1.8fr 1fr') + '" aria-label="Navigasi utama">' +
    nav.map(n => n === 'FAB'
      ? '<div class="fab-wrap"><button class="fab" data-act="catat" aria-label="Catat penjualan">' + ic('plus') + '</button><span class="fab-label">Catat Penjualan</span></div>'
      : '<button class="nav-item" data-tab="' + n[0] + '" data-act="tab" data-v="' + n[0] + '">' + ic(n[1]) + '<span>' + n[2] + '</span></button>').join('') + '</nav>';
  if (S.tab === 'laporan' && !owner) S.tab = 'riwayat';
  updateHeader(); render(true);
}
function updateHeader() {
  const sy = $('#sync'); if (!sy) return;
  const ic2 = $('[data-act="sync"] svg'); if (ic2) ic2.classList.toggle('spin', S.loading);
  const st = S.loading ? 'Menyinkronkan…' : S.err ? 'Offline — data terakhir' : S.lastSync ? 'Sinkron ' + p2(new Date(S.lastSync).getHours()) + ':' + p2(new Date(S.lastSync).getMinutes()) : '';
  sy.textContent = (TITLES[S.tab] ? TITLES[S.tab] + ' · ' : '') + st;
}
const TITLES = { laporan: 'Laporan Penjualan', riwayat: 'Riwayat Transaksi', insight: 'Insight Bisnis', akun: 'Akun & Pengaturan' };
function render(anim) {
  const v = $('#view'); if (!v) return;
  document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.tab === S.tab));
  updateHeader();
  document.title = (TITLES[S.tab] || 'Kasir') + ' — DapurSukamu';
  if (!S.loaded && !S.trx.length) { v.innerHTML = skeleton(); return; }
  const html = S.tab === 'laporan' ? viewLaporan() : S.tab === 'riwayat' ? viewRiwayat() : S.tab === 'insight' ? viewInsight() : viewAkun();
  v.innerHTML = '<div class="' + (anim ? 'view' : '') + '">' + (S.err && S.tab !== 'akun' ? '<div class="note" role="status">' + esc(S.err) + ' <a href="#" data-act="sync" style="color:inherit;font-weight:700">Coba lagi</a></div>' : '') + html + '</div>';
  if (S.tab === 'riwayat') renderHistList();
}

/* --- filter periode (dipakai Laporan & Insight) --- */
function periodBar() {
  const P = [['hari', 'Hari Ini'], ['minggu', 'Minggu Ini'], ['bulan', 'Bulan Ini'], ['custom', 'Custom']];
  const r = currentRange();
  return '<div class="chips" role="tablist">' + P.map(p => '<button class="chip' + (S.preset === p[0] ? ' on' : '') + '" data-act="preset" data-v="' + p[0] + '">' + p[1] + '</button>').join('') + '</div>' +
    (S.preset === 'custom' ? '<div class="filter-row" style="margin:8px 0 2px"><label class="field"><span>Dari</span><input class="input" type="date" data-bind="from" value="' + r.from + '" max="' + todayISO() + '"></label><label class="field"><span>Sampai</span><input class="input" type="date" data-bind="to" value="' + r.to + '" max="' + todayISO() + '"></label></div>' : '') +
    '<div style="margin:8px 2px 14px;color:var(--muted);font-size:13px">' + rangeLabel(r) + '</div>';
}

/* --- LAPORAN --- */
function viewLaporan() {
  const r = currentRange(), pr = prevRange(r);
  const cur = agg(inRange(valid(S.trx), r)), prev = agg(inRange(valid(S.trx), pr));
  let h = periodBar();
  if (!cur.n) h += empty('receipt', 'Belum ada penjualan', 'Tidak ada transaksi pada periode ini. Ketuk "Catat Penjualan" untuk mulai mencatat.');
  h += '<div class="hero"><div class="lbl">Total Omzet</div><div class="big num">' + rp(cur.omzet) + '</div>' + delta(cur.omzet, prev.omzet, true) + ' <span style="font-size:12.5px;opacity:.9;margin-left:4px">vs periode sebelumnya</span></div>' +
    '<div class="kpis">' +
    kpi('Total Modal (HPP)', rp(cur.modal), delta(cur.modal, prev.modal)) +
    kpi('Laba Kotor', rp(cur.laba), delta(cur.laba, prev.laba)) +
    kpi('Margin Keuntungan', pct1(cur.margin * 100), 'sebelumnya ' + pct1(prev.margin * 100)) +
    kpi('Porsi / Cup Terjual', num(cur.qty), delta(cur.qty, prev.qty)) +
    kpi('Jumlah Transaksi', num(cur.n), 'rata-rata ' + rp(cur.n ? cur.omzet / cur.n : 0)) +
    kpi('Belum Lunas', rp(cur.pending), cur.pending ? 'masih Pending' : 'semua lunas') + '</div>';
  if (cur.n || true) h += trendCard(r) + kategoriCard(r) + metodeCard(r);
  return h;
}
const kpi = (l, v, sub) => '<div class="kpi glass"><div class="lbl">' + l + '</div><div class="val num">' + v + '</div><div class="sub">' + sub + '</div></div>';

function trendCard(r) {
  const rows = valid(S.trx); let pts = [], title;
  if (S.trendMode === 'harian') {
    let from = r.from; const len = diffDays(r.from, r.to) + 1;
    if (len < 7) from = addDays(r.to, -6); if (len > 31) from = addDays(r.to, -30);
    const m = {}; rows.forEach(t => { if (t.tgl >= from && t.tgl <= r.to) m[t.tgl] = (m[t.tgl] || 0) + t.omzet; });
    for (let d = from; d <= r.to; d = addDays(d, 1)) pts.push({ v: m[d] || 0, label: String(toD(d).getDate()), cap: tglLabel(d) });
    title = len > 31 ? 'Omzet harian (31 hari terakhir periode)' : 'Omzet harian';
  } else {
    const end = r.to.slice(0, 7), m = {}; rows.forEach(t => { if (t.tgl) m[t.tgl.slice(0, 7)] = (m[t.tgl.slice(0, 7)] || 0) + t.omzet; });
    let y = +end.slice(0, 4), mo = +end.slice(5, 7); const keys = [];
    for (let i = 0; i < 6; i++) { keys.unshift(y + '-' + p2(mo)); mo--; if (!mo) { mo = 12; y--; } }
    pts = keys.map(k => ({ v: m[k] || 0, label: BLN[+k.slice(5) - 1], cap: BLN[+k.slice(5) - 1] + ' ' + k.slice(0, 4) }));
    title = 'Omzet bulanan (6 bulan)';
  }
  let sel = S.sel.trend; if (sel == null || sel >= pts.length) sel = pts.length - 1;
  const p = pts[sel];
  return '<div class="section-title"><h2>Tren Omzet</h2></div><div class="card"><div class="chart-head"><h3>' + title + '</h3><div class="seg" style="min-width:150px"><button class="' + (S.trendMode === 'harian' ? 'on' : '') + '" data-act="trendmode" data-v="harian">Harian</button><button class="' + (S.trendMode === 'bulanan' ? 'on' : '') + '" data-act="trendmode" data-v="bulanan">Bulanan</button></div></div>' +
    '<div class="chart-cap">' + esc(p.cap) + ' — <b>' + rp(p.v) + '</b></div>' + barChart(pts, { sel: sel, id: 'trend', label: title }) + '</div>';
}
function kategoriCard(r) {
  const rows = inRange(valid(S.trx), r), mk = agg(rows.filter(t => t.kat === 'Makanan')), mn = agg(rows.filter(t => t.kat === 'Minuman'));
  const tot = mk.omzet + mn.omzet, pm = tot ? mk.omzet / tot * 100 : 0;
  const box = (t, a, cls, col) => '<div class="box ' + cls + '"><div class="t" style="color:' + col + '">' + t + '</div><div class="v num">' + rp(a.omzet) + '</div><div class="s">' + num(a.qty) + ' porsi' + (isOwner() ? ' · laba ' + rpShort(a.laba) : '') + '</div></div>';
  return '<div class="section-title"><h2>Makanan vs Minuman</h2></div><div class="card">' +
    (tot ? '<div class="split" role="img" aria-label="Makanan ' + Math.round(pm) + ' persen, Minuman ' + Math.round(100 - pm) + ' persen"><div style="width:' + pm + '%;background:var(--terra)"></div><div style="width:' + (100 - pm) + '%;background:var(--teal)"></div></div>' : '<div class="split"></div>') +
    '<div class="cmp">' + box('Makanan ' + (tot ? Math.round(pm) + '%' : ''), mk, 'b-makanan', 'var(--terra)') + box('Minuman ' + (tot ? Math.round(100 - pm) + '%' : ''), mn, 'b-minuman', 'var(--teal)') + '</div></div>';
}
function metodeCard(r) {
  const rows = inRange(valid(S.trx), r), by = groupBy(rows, t => t.metode);
  const segs = S.cfg.metode.map(m => { const a = by.get(m) || []; const g = agg(a); return { name: m, v: g.omzet, n: g.n, c: METODE_COLOR[m] || '#999' }; });
  const tot = segs.reduce((a, s) => a + s.v, 0), n = segs.reduce((a, s) => a + s.n, 0);
  return '<div class="section-title"><h2>Metode Pembayaran</h2></div><div class="card"><div style="display:flex;gap:16px;align-items:center">' + donut(segs, num(n), 'transaksi') +
    '<div class="legend" style="flex:1;margin:0">' + segs.map(s => '<div class="row"><i style="background:' + s.c + '"></i><div class="nm">' + esc(s.name) + '<div class="pc">' + s.n + ' trx · ' + rpShort(s.v) + '</div></div><b>' + (tot ? Math.round(s.v / tot * 100) : 0) + '%</b></div>').join('') + '</div></div></div>';
}

/* --- INSIGHT --- */
function viewInsight() {
  const r = currentRange(), pr = prevRange(r), today = todayISO();
  const rowsR = inRange(valid(S.trx), r), cur = agg(rowsR), prev = agg(inRange(valid(S.trx), pr));
  const elapsed = Math.max(1, diffDays(r.from, r.to > today ? today : r.to) + 1), aktif = new Set(rowsR.map(t => t.tgl)).size;
  let h = periodBar();
  if (!cur.n) h += empty('spark', 'Belum ada data untuk dianalisis', 'Insight muncul otomatis setelah ada penjualan pada periode ini.');
  h += '<div class="mini-stats"><div class="kpi"><div class="lbl">Rata-rata omzet / hari</div><div class="val num">' + rp(cur.omzet / elapsed) + '</div><div class="sub">' + aktif + ' dari ' + elapsed + ' hari ada penjualan</div></div>' +
       '<div class="kpi"><div class="lbl">Rata-rata / transaksi</div><div class="val num">' + rp(cur.n ? cur.omzet / cur.n : 0) + '</div><div class="sub">' + cur.n + ' transaksi</div></div></div>';
  // perbandingan
  const row = (l, a, b, f) => '<tr><td>' + l + '<span class="was">sebelumnya ' + f(b) + '</span></td><td><b class="num">' + f(a) + '</b><br>' + delta(a, b) + '</td></tr>';
  h += '<div class="section-title"><h2>Dibanding Periode Sebelumnya</h2><span>' + rangeLabel(pr) + '</span></div><div class="card"><table class="cmp-table">' +
    row('Omzet', cur.omzet, prev.omzet, rp) + (isOwner() ? row('Laba kotor', cur.laba, prev.laba, rp) : '') + row('Porsi terjual', cur.qty, prev.qty, num) + row('Transaksi', cur.n, prev.n, num) + '</table></div>';
  // menu
  const byMenu = Array.from(groupBy(rowsR, t => t.menu).entries()).map(e => { const g = agg(e[1]); return { name: e[0], qty: g.qty, omzet: g.omzet, laba: g.laba }; });
  const best = byMenu.slice().sort((a, b) => b.qty - a.qty).slice(0, 5);
  h += '<div class="section-title"><h2>Menu Terlaris</h2><span>berdasar jumlah terjual</span></div><div class="card">' + (best.length ? hbars(best.map(b => ({ name: b.name, v: b.qty, o: b.omzet })), i => num(i.v) + ' porsi', i => rpShort(i.o)) : '<p style="color:var(--muted);margin:0">Belum ada data.</p>') + '</div>';
  if (isOwner()) {
    const prof = byMenu.slice().sort((a, b) => b.laba - a.laba).slice(0, 5);
    h += '<div class="section-title"><h2>Menu Paling Menguntungkan</h2><span>total laba kotor</span></div><div class="card">' + (prof.length ? hbars(prof.map(b => ({ name: b.name, v: b.laba, q: b.qty })), i => rp(i.v), i => num(i.q) + ' porsi') : '<p style="color:var(--muted);margin:0">Belum ada data.</p>') + '</div>';
  }
  // hari & jam ramai (90 hari terakhir)
  const r90 = { from: addDays(today, -89), to: today }, rows90 = inRange(valid(S.trx), r90);
  const trxHari = Array(7).fill(0), seenD = new Set();
  rows90.forEach(t => { const k = (t.kode || t.row) + '|' + t.tgl; if (seenD.has(k)) return; seenD.add(k); trxHari[toD(t.tgl).getDay()]++; });
  const order = [1, 2, 3, 4, 5, 6, 0], ptsH = order.map(d => ({ v: trxHari[d], label: HARI[d].slice(0, 3), cap: HARI[d] }));
  const topH = order.reduce((b, d) => trxHari[d] > trxHari[b] ? d : b, order[0]);
  let selH = S.sel.hari; if (selH == null) selH = order.indexOf(topH);
  h += '<div class="section-title"><h2>Hari Paling Ramai</h2><span>90 hari terakhir</span></div><div class="card">' +
    (seenD.size ? '<div class="chart-cap">Teramai: <b>' + HARI[topH] + '</b> · ' + trxHari[topH] + ' transaksi</div>' + barChart(ptsH, { sel: selH, id: 'hari', fmt: v => String(Math.round(v)), label: 'Transaksi per hari' }) : '<p style="color:var(--muted);margin:0">Belum ada data.</p>') + '</div>';
  const jam = Array(24).fill(0), seenJ = new Set();
  rows90.forEach(t => { if (!t.jam) return; const k = (t.kode || t.row) + '|' + t.tgl; if (seenJ.has(k)) return; seenJ.add(k); jam[parseInt(t.jam, 10)]++; });
  h += '<div class="section-title"><h2>Jam Paling Ramai</h2><span>90 hari terakhir</span></div><div class="card">';
  if (seenJ.size) {
    const hs = jam.map((v, i) => v ? i : -1).filter(i => i >= 0), lo = Math.max(0, Math.min(...hs) - 1), hi = Math.min(23, Math.max(...hs) + 1);
    const ptsJ = []; for (let i = lo; i <= hi; i++) ptsJ.push({ v: jam[i], label: p2(i), cap: p2(i) + ':00–' + p2(i) + ':59' });
    const topJ = jam.indexOf(Math.max(...jam)); let selJ = S.sel.jam; if (selJ == null) selJ = topJ - lo;
    h += '<div class="chart-cap">Teramai sekitar jam <b>' + p2(topJ) + ':00</b> · ' + jam[topJ] + ' transaksi</div>' + barChart(ptsJ, { sel: selJ, id: 'jam', fmt: v => String(Math.round(v)), label: 'Transaksi per jam', color: '#4e9c86', dim: '#b9dccf' });
  } else h += '<p style="color:var(--muted);margin:0">Belum ada data jam. Jam tercatat otomatis untuk transaksi yang dicatat lewat aplikasi ini.</p>';
  return h + '</div>';
}

/* --- RIWAYAT --- */
function viewRiwayat() {
  const f = S.f, chip = (key, val, label, cls) => '<button class="chip ' + (cls || '') + (f[key] === val ? ' on' : '') + '" data-act="filt" data-k="' + key + '" data-v="' + esc(val) + '">' + esc(label) + '</button>';
  const active = ['kat', 'metode', 'status', 'from', 'to'].filter(k => f[k]).length;
  return '<div class="searchbox">' + ic('search') + '<input class="input" id="hq" type="search" placeholder="Cari menu atau kode (TRX-001)" value="' + esc(f.q) + '" data-bind="q" autocomplete="off"></div>' +
    '<div style="display:flex;gap:8px;margin-top:10px"><button class="chip' + (f.open || active ? ' on' : '') + '" data-act="filtopen">' + ic('filter') + ' Filter' + (active ? ' (' + active + ')' : '') + '</button>' +
    '<div class="chips" style="flex:1">' + chip('status', 'Pending', 'Pending') + chip('status', 'Lunas', 'Lunas') + chip('status', 'Batal', 'Batal') + '</div></div>' +
    (f.open ? '<div class="card filter-panel"><div><div class="lbl-mini">Kategori</div><div class="chips">' + chip('kat', '', 'Semua') + chip('kat', 'Makanan', 'Makanan', 'terra') + chip('kat', 'Minuman', 'Minuman', 'teal') + '</div></div>' +
      '<div><div class="lbl-mini">Metode bayar</div><div class="chips">' + chip('metode', '', 'Semua') + S.cfg.metode.map(m => chip('metode', m, m)).join('') + '</div></div>' +
      '<div class="filter-row"><label class="field"><span>Dari tanggal</span><input class="input" type="date" data-bind="fFrom" value="' + f.from + '"></label><label class="field"><span>Sampai</span><input class="input" type="date" data-bind="fTo" value="' + f.to + '"></label></div>' +
      '<button class="btn btn-ghost" data-act="filtreset">Reset filter</button></div>' : '') +
    '<div id="hist-list" style="margin-top:12px"></div>';
}
function renderHistList() {
  const box = $('#hist-list'); if (!box) return;
  const f = S.f, q = f.q.trim().toLowerCase();
  let g = groupTrx(S.trx).filter(x =>
    (!q || x.kode.toLowerCase().includes(q) || x.items.some(i => i.menu.toLowerCase().includes(q))) &&
    (!f.kat || x.kats.has(f.kat)) && (!f.metode || x.metode === f.metode) && (!f.status || x.status === f.status) &&
    (!f.from || x.tgl >= f.from) && (!f.to || x.tgl <= f.to));
  if (!g.length) { box.innerHTML = empty('receipt', S.trx.length ? 'Tidak ada hasil' : 'Belum ada transaksi', S.trx.length ? 'Coba ubah kata kunci atau filter.' : 'Transaksi yang Anda catat akan muncul di sini.'); return; }
  const total = g.filter(x => x.status !== 'Batal').reduce((a, x) => a + x.omzet, 0);
  const shown = g.slice(0, S.shown); let h = '<div style="color:var(--muted);font-size:13px;margin:0 2px 4px">' + g.length + ' transaksi · ' + rp(total) + '</div>', day = '';
  const dayTot = {}; g.forEach(x => { if (x.status !== 'Batal') dayTot[x.tgl] = (dayTot[x.tgl] || 0) + x.omzet; });
  shown.forEach(x => {
    if (x.tgl !== day) { day = x.tgl; h += '<div class="day-head"><span>' + tglLabel(day) + '</span><span>' + rp(dayTot[day] || 0) + '</span></div>'; }
    h += '<button class="trx" data-act="detail" data-key="' + esc(x.key) + '"><div class="r1"><span class="code">' + esc(x.kode) + '</span><span class="when">' + (x.jam || '') + '</span></div>' +
      '<div class="items">' + esc(x.items.map(i => i.qty + '× ' + i.menu).join(', ')) + '</div><div class="r3"><div class="badges"><span class="badge b-' + x.status.toLowerCase() + '">' + esc(x.status) + '</span><span class="badge b-metode">' + esc(x.metode) + '</span></div><span class="tot num">' + rp(x.omzet) + '</span></div></button>';
  });
  if (g.length > shown.length) h += '<button class="btn btn-ghost btn-block load-more" data-act="more">Tampilkan lebih banyak (' + (g.length - shown.length) + ')</button>';
  box.innerHTML = h;
}

/* --- AKUN --- */
function viewAkun() {
  const host = (() => { try { return new URL(S.url).host; } catch (e) { return S.url; } })();
  return '<div class="card"><div class="acct-row"><span>Peran</span><b>' + (isOwner() ? 'Pemilik (akses penuh)' : 'Kasir') + '</b></div>' +
    '<div class="acct-row"><span>Server</span><b>' + esc(host) + '</b></div>' +
    '<div class="acct-row"><span>Sinkron terakhir</span><b>' + (S.lastSync ? new Date(S.lastSync).toLocaleString('id-ID') : '—') + '</b></div>' +
    '<div class="acct-row"><span>Menu terbaca</span><b>' + S.menu.length + '</b></div>' +
    '<div class="acct-row"><span>Baris kosong di sheet</span><b>' + (S.sisa == null ? '—' : S.sisa) + '</b></div></div>' +
    (S.sisa != null && S.sisa < 10 ? '<div class="note" style="margin-top:12px">Baris kosong di sheet hampir habis. Tidak masalah — aplikasi akan menambah baris baru otomatis lengkap dengan rumusnya.</div>' : '') +
    '<div style="display:grid;gap:10px;margin-top:16px">' + (S.installEvt ? '<button class="btn btn-primary" data-act="install">Pasang ke layar utama</button>' : '') +
    '<button class="btn btn-ghost" data-act="autostruk">Tampilkan opsi cetak setelah simpan: ' + (LS.get('pos_autostruk') === false ? 'MATI' : 'HIDUP') + '</button><button class="btn btn-ghost" data-act="sync">Sinkronkan sekarang</button><button class="btn btn-danger" data-act="logout">Keluar dari perangkat ini</button></div>' +
    '<p style="color:var(--muted);font-size:12.5px;margin-top:16px">iPhone: buka lewat Safari → tombol Bagikan → "Tambah ke Layar Utama". Android: menu ⋮ Chrome → "Instal aplikasi".</p>';
}

/* ---------- 6. KASIR: CATAT PENJUALAN ---------- */
let C = null;   // state keranjang
function openCatat() {
  if (!S.menu.length) { toast('warn', 'Daftar menu belum termuat', 'Ketuk tombol sinkron dulu.'); return; }
  const last = LS.get('pos_last') || {};
  C = { cart: new Map(), kat: '', q: '', metode: S.cfg.metode.includes(last.metode) ? last.metode : S.cfg.metode[0], status: 'Lunas', tanggal: todayISO(), catatan: '', open: false, busy: false, reqId: '' };
  const sh = openSheet(
    '<div class="sheet-head"><h2>Catat Penjualan</h2><button class="icon-btn" data-c="close" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<div class="sheet-body"><div class="searchbox">' + ic('search') + '<input class="input" id="cq" type="search" placeholder="Cari menu…" autocomplete="off"></div>' +
    '<div class="chips" style="margin-top:10px"><button class="chip on" data-c="kat" data-v="">Semua</button><button class="chip terra" data-c="kat" data-v="Makanan">Makanan</button><button class="chip teal" data-c="kat" data-v="Minuman">Minuman</button></div>' +
    '<div class="menu-grid" id="cgrid"></div></div>' +
    '<div class="sheet-foot"><button class="cart-bar" data-c="toggle" id="cbar"></button><div class="cart-detail hidden" id="cdet"></div>' +
    '<div class="foot-grid"><div class="seg" id="cmet">' + S.cfg.metode.map(m => '<button data-c="metode" data-v="' + esc(m) + '">' + esc(m) + '</button>').join('') + '</div>' +
    '<div style="display:grid;grid-template-columns:.85fr 1.15fr;gap:8px"><div class="seg status" id="csta"><button data-c="status" data-v="Lunas">Lunas</button><button data-c="status" data-v="Pending">Pending</button></div><button class="btn btn-primary" data-c="save" id="csave">' + ic('check') + ' Simpan</button></div></div>' +
    '<div class="err-text" id="cerr" role="alert"></div></div>', true);
  C.sh = sh; const el = sh.sheet;
  el.addEventListener('click', onCatatClick);
  $('#cq', el).addEventListener('input', e => { C.q = e.target.value.toLowerCase(); drawGrid(); });
  el.addEventListener('input', e => {
    if (e.target.id === 'cdate') C.tanggal = e.target.value;
    if (e.target.id === 'cnote') C.catatan = e.target.value;
  });
  drawGrid(); drawCart();
}
function drawGrid() {
  const g = $('#cgrid', C.sh.sheet);
  const list = S.menu.map((m, i) => ({ m, i })).filter(x => (!C.kat || x.m.kat === C.kat) && (!C.q || x.m.nama.toLowerCase().includes(C.q)));
  if (!list.length) { g.innerHTML = '<div style="grid-column:1/-1">' + empty('search', 'Menu tidak ditemukan', 'Coba kata kunci lain.') + '</div>'; return; }
  g.innerHTML = list.map(({ m, i }) => {
    const stok = m.stok == null ? '' : m.stok <= 0 ? '<div class="st low">Habis</div>' : m.stok <= 5 ? '<div class="st low">Sisa ' + m.stok + '</div>' : '<div class="st">Stok ' + m.stok + '</div>';
    return '<div class="mcard ' + (m.kat === 'Minuman' ? 'mn' : 'mk') + '" role="button" tabindex="0" data-c="add" data-i="' + i + '"><div class="qbadge"><button data-c="dec" data-i="' + i + '" aria-label="Kurangi">−</button><span></span></div><div class="nm">' + esc(m.nama) + '</div><div><div class="pr">' + rp(m.harga) + '</div>' + stok + '</div></div>';
  }).join('');
  syncBadges();
}
function syncBadges() {
  C.sh.sheet.querySelectorAll('.mcard').forEach(c => {
    const q = C.cart.get(S.menu[+c.dataset.i].nama) || 0;
    c.classList.toggle('sel', q > 0); const s = c.querySelector('.qbadge span'); if (s) s.textContent = q;
  });
}
const cartTotal = () => { let t = 0, n = 0; C.cart.forEach((q, nama) => { const m = S.menu.find(x => x.nama === nama); t += q * (m ? m.harga : 0); n += q; }); return { t, n }; };
function drawCart() {
  const el = C.sh.sheet, { t, n } = cartTotal(), bar = $('#cbar', el);
  bar.classList.toggle('open', C.open);
  const names = Array.from(C.cart.entries()).map(e => e[1] + '× ' + e[0]).join(', ');
  bar.innerHTML = '<div class="l">' + ic('bag') + '<span>' + (n ? n + ' item · ' + esc(names) : 'Ketuk menu untuk menambah ke pesanan') + '</span></div><div style="display:flex;align-items:center;gap:6px"><b class="num" style="font-family:var(--font-display);font-size:17px">' + rp(t) + '</b>' + ic('chev', 'chev') + '</div>';
  const det = $('#cdet', el); det.classList.toggle('hidden', !C.open);
  if (C.open) {
    det.innerHTML = (C.cart.size ? Array.from(C.cart.entries()).map(e => { const m = S.menu.find(x => x.nama === e[0]) || { harga: 0 }, i = S.menu.indexOf(m);
      return '<div class="cart-line"><div><div class="nm">' + esc(e[0]) + '</div><div class="sub">' + rp(m.harga) + ' × ' + e[1] + ' = ' + rp(m.harga * e[1]) + '</div></div><div class="stepper"><button data-c="dec" data-i="' + i + '" aria-label="Kurangi">−</button><b>' + e[1] + '</b><button data-c="inc" data-i="' + i + '" aria-label="Tambah">+</button></div></div>'; }).join('') : '<p style="color:var(--muted);margin:6px 2px">Belum ada menu dipilih.</p>') +
      '<div class="grid2"><label class="field"><span>Tanggal</span><input class="input" id="cdate" type="date" value="' + C.tanggal + '"></label><label class="field"><span>Catatan pesanan (opsional)</span><textarea class="input" id="cnote" rows="2" maxlength="200" placeholder="Contoh: pedas, tanpa es">' + esc(C.catatan) + '</textarea></label></div>';
  }
  el.querySelectorAll('#cmet button').forEach(b => b.classList.toggle('on', b.dataset.v === C.metode));
  el.querySelectorAll('#csta button').forEach(b => b.classList.toggle('on', b.dataset.v === C.status));
  syncBadges();
  const over = []; C.cart.forEach((q, nama) => { const m = S.menu.find(x => x.nama === nama); if (m && m.stok != null && q > m.stok) over.push(nama); });
  $('#cerr', el).style.color = over.length ? 'var(--warn)' : '';
  $('#cerr', el).textContent = over.length ? 'Perhatian: stok ' + over.join(', ') + ' di sheet lebih sedikit dari jumlah ini.' : '';
}
function onCatatClick(e) {
  const b = e.target.closest('[data-c]'); if (!b || C.busy) return;
  const a = b.dataset.c, i = b.dataset.i != null ? +b.dataset.i : -1, m = i >= 0 ? S.menu[i] : null;
  if (a === 'close') { C.sh.close(); C = null; return; }
  if (a === 'kat') { C.kat = b.dataset.v; C.sh.sheet.querySelectorAll('[data-c="kat"]').forEach(x => x.classList.toggle('on', x === b)); drawGrid(); return; }
  if (a === 'add' || a === 'inc') { C.cart.set(m.nama, (C.cart.get(m.nama) || 0) + 1); if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {} drawCart(); return; }
  if (a === 'dec') { e.stopPropagation(); const q = (C.cart.get(m.nama) || 0) - 1; if (q <= 0) C.cart.delete(m.nama); else C.cart.set(m.nama, q); drawCart(); return; }
  if (a === 'toggle') { C.open = !C.open; drawCart(); return; }
  if (a === 'metode') { C.metode = b.dataset.v; drawCart(); return; }
  if (a === 'status') { C.status = b.dataset.v; drawCart(); return; }
  if (a === 'save') saveCatat();
}
async function saveCatat() {
  const err = m => { const x = $('#cerr', C.sh.sheet); x.style.color = 'var(--bad)'; x.textContent = m; };
  if (!C.cart.size) { err('Pilih minimal 1 menu dulu.'); return; }
  for (const q of C.cart.values()) if (!(q >= 1)) { err('Jumlah porsi minimal 1.'); return; }
  if (!C.tanggal) { C.open = true; drawCart(); err('Tanggal wajib diisi.'); return; }
  if (!C.reqId) C.reqId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const payload = { reqId: C.reqId, tanggal: C.tanggal, metode: C.metode, status: C.status, catatan: C.catatan.trim(), items: Array.from(C.cart.entries()).map(e => ({ menu: e[0], qty: e[1] })) };
  const btn = $('#csave', C.sh.sheet); C.busy = true; btn.disabled = true; btn.innerHTML = ic('refresh', 'spin') + ' Menyimpan…';
  try {
    const r = await api('simpan', payload);
    LS.set('pos_last', { metode: C.metode });
    // tampilkan langsung di aplikasi sambil menunggu sinkron penuh
    const now = new Date(); let row = 100000 + S.trx.length;
    payload.items.forEach(it => { const m = S.menu.find(x => x.nama === it.menu); const o = { row: row++, tgl: C.tanggal, kode: r.kode, menu: it.menu, kat: m.kat, qty: it.qty, harga: m.harga, omzet: it.qty * m.harga, metode: C.metode, status: C.status, jam: p2(now.getHours()) + ':' + p2(now.getMinutes()), catatan: payload.catatan }; if (isOwner()) { o.modal = it.qty * (m.hpp || 0); o.laba = o.omzet - o.modal; } if (!r.duplikat) S.trx.push(o); if (S.cfg && m.stok != null && !r.duplikat && C.status !== 'Batal') m.stok = Math.max(0, m.stok - it.qty); });
    C.sh.close(); C = null;
    toast('ok', 'Tersimpan ke Google Sheets · ' + r.kode, payload.items.reduce((a, x) => a + x.qty, 0) + ' porsi · ' + rp(r.total));
    if (r.warning) toast('warn', 'Periksa rumus di sheet', r.warning, 9000);
    const gBaru = groupTrx(S.trx).find(x => x.kode === r.kode);
    render(); loadData(true);
    if (gBaru && LS.get('pos_autostruk') !== false) openStruk(gBaru, true);
  } catch (e) {
    C.busy = false; btn.disabled = false; btn.innerHTML = ic('check') + ' Simpan';
    if (e.auth) { C.sh.close(); logout(e.message); return; }
    err('Gagal menyimpan: ' + e.message + ' Pesanan masih aman di layar — ketuk Simpan lagi.');
    toast('err', 'Gagal menyimpan ke Google Sheets', e.message);
  }
}

/* ---------- 7. DETAIL TRANSAKSI ---------- */
function openDetail(key) {
  const g = groupTrx(S.trx).find(x => x.key === key); if (!g) return;
  const owner = isOwner();
  const sh = openSheet('<div class="sheet-head"><div><h2>' + esc(g.kode) + '</h2><div style="color:var(--muted);font-size:13px">' + tglLabel(g.tgl) + (g.jam ? ' · ' + g.jam : '') + '</div></div><button class="icon-btn" data-d="close" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<div class="sheet-body"><div class="badges" style="margin-bottom:8px"><span class="badge b-' + g.status.toLowerCase() + '">' + esc(g.status) + '</span><span class="badge b-metode">' + esc(g.metode) + '</span></div>' +
    g.items.map(i => '<div class="det-row"><span>' + i.qty + '× ' + esc(i.menu) + '<br><small>' + rp(i.harga) + ' / porsi</small></span><span class="num">' + rp(i.omzet) + '</span></div>').join('') +
    (g.catatan ? '<div class="det-row"><span>Catatan</span><span>' + esc(g.catatan) + '</span></div>' : '') +
    (owner ? '<div class="det-row"><span>Modal (HPP)</span><span class="num">' + rp(g.modal) + '</span></div><div class="det-row"><span>Laba kotor</span><span class="num" style="color:var(--good)">' + rp(g.laba) + '</span></div>' : '') +
    '<div class="det-total"><span>Total</span><b class="num">' + rp(g.omzet) + '</b></div>' +
    '<div class="actions"><button class="btn btn-primary" data-d="struk">' + ic('receipt') + ' Cetak Struk</button>' +
    (g.status === 'Pending' ? '<button class="btn btn-good" data-d="status" data-v="Lunas">' + ic('check') + ' Tandai Lunas</button>' : '') +
    (g.status === 'Lunas' ? '<button class="btn btn-ghost" data-d="status" data-v="Pending">Kembalikan ke Pending</button>' : '') +
    (g.status === 'Batal' && owner ? '<button class="btn btn-ghost" data-d="status" data-v="Pending">Aktifkan lagi (Pending)</button>' : '') +
    (owner && g.status !== 'Batal' ? '<button class="btn btn-ghost" data-d="status" data-v="Batal">Batalkan transaksi</button>' : '') +
    (owner ? '<button class="btn btn-danger" data-d="hapus">' + ic('trash') + ' Hapus transaksi</button>' : '') + '</div></div>');
  sh.sheet.addEventListener('click', async e => {
    const b = e.target.closest('[data-d]'); if (!b) return;
    if (b.dataset.d === 'close') { sh.close(); return; }
    if (b.dataset.d === 'struk') { openStruk(g); return; }
    let ok = true;
    if (b.dataset.d === 'hapus') ok = await confirmBox({ title: 'Hapus ' + g.kode + '?', text: 'Transaksi senilai ' + rp(g.omzet) + ' akan dihapus dari Google Sheets dan tidak bisa dikembalikan.', ok: 'Ya, hapus', danger: true });
    else if (b.dataset.v === 'Batal') ok = await confirmBox({ title: 'Batalkan ' + g.kode + '?', text: 'Transaksi tidak dihitung ke omzet, datanya tetap tersimpan di sheet.', ok: 'Ya, batalkan', danger: true });
    if (!ok) return;
    const orig = b.innerHTML; b.disabled = true; b.innerHTML = ic('refresh', 'spin') + ' Memproses…';
    try {
      if (b.dataset.d === 'hapus') { await api('hapus', { kode: g.kode }); toast('ok', g.kode + ' dihapus'); }
      else { await api('ubahStatus', { kode: g.kode, status: b.dataset.v }); toast('ok', g.kode + ' → ' + b.dataset.v); }
      sh.close(); await loadData(true);
    } catch (er) { b.disabled = false; b.innerHTML = orig; if (er.auth) { sh.close(); logout(er.message); return; } toast('err', 'Gagal', er.message); }
  });
}

/* ---------- 7b. STRUK (printer thermal 58 mm) ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
const RCFG = () => Object.assign({ NAMA_USAHA: 'DapurSukamu', ALAMAT: '', FOOTER: 'Terima kasih!', LEBAR: 32 }, window.POS_CONFIG || {});
const ascii = s => String(s == null ? '' : s).replace(/[×✕]/g, 'x').replace(/[–—]/g, '-').replace(/[^\x20-\x7E]/g, '?');

function strukLines(g) {
  const c = RCFG(), W = (c.LEBAR | 0) || 32, L = [], line = '-'.repeat(W);
  const center = t => { t = ascii(t); return t.length >= W ? t : ' '.repeat(Math.floor((W - t.length) / 2)) + t; };
  const wrap = t => { t = ascii(t).trim(); const o = []; while (t.length > W) { let i = t.lastIndexOf(' ', W); if (i <= 0) i = W; o.push(t.slice(0, i)); t = t.slice(i).trim(); } o.push(t); return o; };
  const lr = (a, b) => { a = ascii(a); b = ascii(b); const sp = W - a.length - b.length; return sp > 0 ? a + ' '.repeat(sp) + b : a + ' ' + b; };
  wrap(c.NAMA_USAHA).forEach(t => L.push(center(t)));
  if (c.ALAMAT) wrap(c.ALAMAT).forEach(t => L.push(center(t)));
  L.push(line);
  L.push(lr('No', g.kode));
  L.push(lr('Tgl', g.tgl.split('-').reverse().join('/') + (g.jam ? ' ' + g.jam : '')));
  L.push(line);
  g.items.forEach(i => { wrap(i.menu).forEach(t => L.push(t)); L.push(lr('  ' + i.qty + ' x ' + num(i.harga), num(i.omzet))); });
  L.push(line);
  L.push(lr('TOTAL', rp(g.omzet)));
  L.push(lr('Bayar', g.metode));
  L.push(lr('Status', g.status === 'Pending' ? 'BELUM LUNAS' : g.status.toUpperCase()));
  if (g.catatan) { L.push(line); wrap('Catatan: ' + g.catatan).forEach(t => L.push(t)); }
  L.push(line);
  wrap(c.FOOTER).forEach(t => L.push(center(t)));
  return L;
}
/** Perintah ESC/POS standar (didukung hampir semua printer thermal 58 mm). Hanya karakter ASCII. */
function escpos(lines) {
  const b = [0x1B, 0x40], firstLine = lines.findIndex(t => /^-+$/.test(t));
  let bold = false;
  lines.forEach((t, i) => {
    const want = i < firstLine || t.indexOf('TOTAL') === 0;
    if (want !== bold) { b.push(0x1B, 0x45, want ? 1 : 0); bold = want; }
    for (let k = 0; k < t.length; k++) b.push(t.charCodeAt(k) & 0x7F);
    b.push(0x0A);
  });
  b.push(0x1B, 0x45, 0, 0x0A, 0x0A, 0x0A, 0x0A);
  return new Uint8Array(b);
}
function printRawBT(bytes) {
  let s = ''; bytes.forEach(x => { s += String.fromCharCode(x); });
  location.href = 'intent:base64,' + btoa(s) + '#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;end;';
}
let BLE = null;
const BLE_SERVICES = ['000018f0-0000-1000-8000-00805f9b34fb', 'e7810a71-73ae-499d-8c15-faa9aef0c3f2', '49535343-fe7d-4ae5-8fa9-9fafd205e455', '0000ff00-0000-1000-8000-00805f9b34fb', '0000fee7-0000-1000-8000-00805f9b34fb', '0000ae30-0000-1000-8000-00805f9b34fb', '38eb4a80-c570-11e3-9507-0002a5d5c51b'];
async function printBLE(bytes) {
  if (!navigator.bluetooth) throw new Error('Browser ini tidak mendukung Bluetooth langsung. Gunakan Chrome di Android, atau pilih cara RawBT.');
  if (!BLE || !BLE.dev.gatt.connected) {
    const dev = await navigator.bluetooth.requestDevice({ acceptAllDevices: true, optionalServices: BLE_SERVICES });
    const srv = await dev.gatt.connect(); let ch = null;
    for (const s of await srv.getPrimaryServices()) { ch = (await s.getCharacteristics()).find(c => c.properties.write || c.properties.writeWithoutResponse); if (ch) break; }
    if (!ch) { try { dev.gatt.disconnect(); } catch (e) {} throw new Error('Printer terhubung tetapi tidak menerima data lewat Bluetooth LE. Gunakan cara RawBT.'); }
    BLE = { dev, ch };
  }
  for (let i = 0; i < bytes.length; i += 100) {
    const part = bytes.slice(i, i + 100);
    if (BLE.ch.properties.writeWithoutResponse) await BLE.ch.writeValueWithoutResponse(part); else await BLE.ch.writeValue(part);
    await sleep(40);
  }
}
function printDialog(lines) {
  let pa = $('#print-area'); if (!pa) { pa = document.createElement('pre'); pa.id = 'print-area'; document.body.appendChild(pa); }
  pa.textContent = lines.join('\n'); window.print();
}
function shareStruk(lines) {
  const text = lines.join('\n');
  if (navigator.share) navigator.share({ text }).catch(() => {});
  else window.open('https://wa.me/?text=' + encodeURIComponent('```' + text + '```'), '_blank');
}
const PM_HINT = {
  rawbt: 'Android: perlu aplikasi RawBT (gratis di Play Store) dan printer RPP02N sudah dipasangkan di dalamnya.',
  ble: 'Android Chrome: pilih printer RPP02N dari daftar. Jika tidak muncul, pakai cara RawBT.',
  dialog: 'Dialog cetak bawaan HP. Bisa juga disimpan sebagai PDF.'
};
function openStruk(g, after) {
  const lines = strukLines(g);
  let pm = LS.get('pos_pm') || (/Android/i.test(navigator.userAgent) ? 'rawbt' : 'dialog');
  if (pm === 'ble' && !navigator.bluetooth) pm = 'dialog';
  const methods = [['rawbt', 'RawBT'], ['ble', 'Bluetooth']].filter(m => m[0] !== 'ble' || navigator.bluetooth).concat([['dialog', 'Dialog / PDF']]);
  const sh = openSheet('<div class="sheet-head"><div><h2>Struk</h2>' + (after ? '<div style="color:var(--good);font-weight:700;font-size:13.5px">Tersimpan ✓ ' + esc(g.kode) + '</div>' : '<div style="color:var(--muted);font-size:13px">' + esc(g.kode) + '</div>') + '</div><button class="icon-btn" data-s="close" aria-label="Tutup">' + ic('x') + '</button></div>' +
    '<div class="sheet-body"><pre class="struk-prev" style="--w:' + ((RCFG().LEBAR | 0) || 32) + '">' + esc(lines.join('\n')) + '</pre></div>' +
    '<div class="sheet-foot"><div class="seg" id="spm">' + methods.map(m => '<button data-s="pm" data-v="' + m[0] + '">' + m[1] + '</button>').join('') + '</div>' +
    '<div class="lbl-mini" id="shint" style="margin:8px 2px 10px;text-transform:none;letter-spacing:0;font-weight:500"></div>' +
    '<div style="display:grid;grid-template-columns:1fr 1.4fr;gap:8px"><button class="btn btn-ghost" data-s="share">Bagikan</button><button class="btn btn-primary" data-s="print" id="sprint">' + ic('receipt') + ' Cetak Struk</button></div></div>');
  const el = sh.sheet, paint = () => { el.querySelectorAll('#spm button').forEach(b => b.classList.toggle('on', b.dataset.v === pm)); $('#shint', el).textContent = PM_HINT[pm]; };
  paint();
  el.addEventListener('click', async e => {
    const b = e.target.closest('[data-s]'); if (!b) return; const a = b.dataset.s;
    if (a === 'close') { sh.close(); return; }
    if (a === 'pm') { pm = b.dataset.v; LS.set('pos_pm', pm); paint(); return; }
    if (a === 'share') { shareStruk(lines); return; }
    if (a === 'print') {
      const btn = $('#sprint', el), orig = btn.innerHTML; btn.disabled = true; btn.innerHTML = ic('refresh', 'spin') + ' Mengirim…';
      try {
        if (pm === 'rawbt') { printRawBT(escpos(lines)); toast('ok', 'Membuka RawBT…', 'Struk dikirim ke printer.'); }
        else if (pm === 'ble') { await printBLE(escpos(lines)); toast('ok', 'Struk dikirim ke printer'); }
        else printDialog(lines);
      } catch (er) { if (er && er.name !== 'NotFoundError') toast('err', 'Gagal mencetak', er.message || String(er), 8000); }
      finally { btn.disabled = false; btn.innerHTML = orig; }
    }
  });
}

/* ---------- global events ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  if (a === 'tab') { S.tab = v; render(true); window.scrollTo(0, 0); }
  else if (a === 'catat') openCatat();
  else if (a === 'sync') { e.preventDefault(); loadData(); }
  else if (a === 'preset') { S.preset = v; if (v === 'custom' && !S.from) { S.from = monthStart(todayISO()); S.to = todayISO(); } render(); }
  else if (a === 'trendmode') { S.trendMode = v; S.sel.trend = null; render(); }
  else if (a === 'barsel') { S.sel[b.dataset.chart] = +b.dataset.i; render(); }
  else if (a === 'filtopen') { S.f.open = !S.f.open; render(); }
  else if (a === 'filt') { const k = b.dataset.k; S.f[k] = (S.f[k] === v && v !== '') ? '' : v; S.shown = 30; render(); }
  else if (a === 'filtreset') { Object.assign(S.f, { q: '', kat: '', metode: '', status: '', from: '', to: '' }); S.shown = 30; render(); }
  else if (a === 'more') { S.shown += 30; renderHistList(); }
  else if (a === 'detail') openDetail(b.dataset.key);
  else if (a === 'logout') confirmBox({ title: 'Keluar?', text: 'PIN di perangkat ini akan dihapus. Data tetap aman di Google Sheets.', ok: 'Keluar' }).then(ok => ok && logout());
  else if (a === 'autostruk') { LS.set('pos_autostruk', LS.get('pos_autostruk') === false); render(); }
  else if (a === 'install' && S.installEvt) { S.installEvt.prompt(); S.installEvt = null; }
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.bind;
  if (k === 'q') { S.f.q = e.target.value; S.shown = 30; renderHistList(); }
});
document.addEventListener('change', e => {
  const k = e.target.dataset && e.target.dataset.bind;
  if (k === 'from' || k === 'to') { S[k] = e.target.value; render(); }
  if (k === 'fFrom' || k === 'fTo') { S.f[k === 'fFrom' ? 'from' : 'to'] = e.target.value; S.shown = 30; renderHistList(); }
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installEvt = e; if (S.tab === 'akun') render(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.pin && Date.now() - S.lastSync > 60000 && !C) loadData(true); });

/* ---------- 8. BOOT ---------- */
function boot() {
  const conn = LS.get('pos_conn');
  if (conn && conn.pin && (conn.url || S.url)) {
    S.url = CFGHasUrl() ? S.url : conn.url; S.pin = conn.pin;
    const c = LS.get('pos_cache');
    if (c) { S.menu = c.menu; S.trx = c.trx; S.sisa = c.sisa; S.cfg = c.cfg; S.role = c.role; S.lastSync = c.ts; S.loaded = true; }
    S.tab = (S.role === 'pemilik') ? 'laporan' : 'riwayat';
    mountShell(); loadData(true);
  } else renderLogin();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}
boot();
})();
