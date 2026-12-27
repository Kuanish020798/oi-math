// Барлық экранға ортақ бөлік: сервермен байланыс, сурет, дыбыс
const SB_URL = 'https://vkmtzhrftsvfgsdlsmuz.supabase.co';
const SB_KEY = 'sb_publishable_cPD8i14oo2n6fiN1J0wneA_jsU4eMLk';
const TEAMS = { a: 'Аяз ата', b: 'Ақшақар' };
const $ = id => document.getElementById(id);
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} },
};
const API = window.ARQAN_URL || SB_URL;

async function rpc(name, args) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000);
  try {
    const r = await fetch(`${API}/rest/v1/rpc/${name}`, { method: 'POST', signal: stop.signal,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
    const data = await r.json();
    if (r.ok) return data;
    const e = new Error(data.message || 'server');
    e.missing = data.code === 'PGRST202' || data.code === '42883';
    throw e;
  } finally { clearTimeout(t); }
}

// Бөлмені бақылау: Realtime + қосалқы сұрау. Realtime кешіксе, сұрау өзі жиілейді.
function watchRoom(room, who, onState, onNet) {
  let last = null, live = false, timer, busy = false;
  const take = s => {
    if (!s) return onState(null);
    if (last && s.ver < last.ver) return;
    last = { ...last, ...s };
    onState(last);
  };
  const poll = async () => {
    clearTimeout(timer);
    if (busy) return;
    busy = true;
    try {
      const s = await rpc('arqan_state', { p_room: room, p_who: who });
      if (live && last && s && s.ver > last.ver) live = false; // Realtime бұл өзгерісті әкелмеді
      take(s); onNet(null);
    } catch (e) { onNet(e); }
    busy = false;
    timer = setTimeout(poll, live ? 4000 : 1000);
  };
  // Realtime кітапханасы жүктелмесе де, ойын сұрау арқылы жұмыс істей береді.
  // Сессия сақталмайды: осы сайттағы KUANMATH кіру деректерімен араласпайды.
  const connect = () => supabase.createClient(API, SB_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'arqan' },
  }).channel('arqan-' + room)
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'arqan_rooms', filter: 'room=eq.' + room },
      p => { live = true; take(p.new); })
    .subscribe(st => { if (st !== 'SUBSCRIBED') live = false; });
  if (window.supabase) connect(); else addEventListener('load', () => window.supabase && connect());
  document.addEventListener('visibilitychange', () => { if (!document.hidden) poll(); });
  addEventListener('online', poll);
  poll();
  return { take, poll };
}

const figure = f => {
  const wrap = s => `<svg viewBox="0 0 120 120" role="img" aria-label="Сұрақ суреті">${s}</svg>`;
  const st = 'fill="#ffd45e" stroke="#7a3f12" stroke-width="5" stroke-linejoin="round"';
  if (f.startsWith('clock:')) {
    const [, h, m] = f.split(':').map(Number);
    const hand = (deg, len, w, c) => `<line x1="60" y1="60" x2="${60 + len * Math.sin(deg * Math.PI / 180)}" y2="${60 - len * Math.cos(deg * Math.PI / 180)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    let s = '<circle cx="60" cy="60" r="56" fill="#fff" stroke="#c4203a" stroke-width="6"/>';
    for (let i = 1; i <= 12; i++) {
      const a = i * Math.PI / 6;
      s += `<text x="${60 + 43 * Math.sin(a)}" y="${60 - 43 * Math.cos(a) + 5}" font-size="14" font-weight="800" text-anchor="middle" fill="#17315c">${i}</text>`;
    }
    return wrap(s + hand(h * 30 + m / 2, 23, 7, '#17315c') + hand(m * 6, 34, 4, '#c4203a') + '<circle cx="60" cy="60" r="5" fill="#17315c"/>');
  }
  const poly = n => Array.from({ length: n }, (_, i) => {
    const a = 2 * Math.PI * i / n; return `${60 + 52 * Math.sin(a)},${62 - 52 * Math.cos(a)}`;
  }).join(' ');
  if (f === 'circle') return wrap(`<circle cx="60" cy="60" r="50" ${st}/>`);
  if (f === 'square') return wrap(`<rect x="15" y="15" width="90" height="90" ${st}/>`);
  const n = { triangle: 3, pentagon: 5, hexagon: 6 }[f];
  return n ? wrap(`<polygon points="${poly(n)}" ${st}/>`) : '';
};

// Дыбыс
let ac, muted = store.get('arqan-mute') === '1';
const wakeAudio = () => { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch {} };
addEventListener('pointerdown', wakeAudio);
const play = kind => {
  if (muted || !ac) return;
  const seq = { good: [[523, 0], [659, .1], [784, .2]], bad: [[233, 0], [185, .16]], next: [[880, 0]],
    win: [[523, 0], [523, .15], [523, .3], [698, .45], [880, .7], [784, .95], [880, 1.1], [1047, 1.3]] }[kind];
  for (const [f, t] of seq) {
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
    o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(.22, at + .02); g.gain.exponentialRampToValueAtTime(.001, at + .35);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + .4);
  }
};

const keepAwake = async () => { try { await navigator.wakeLock.request('screen'); } catch {} };
addEventListener('pointerdown', keepAwake, { once: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

// Қар және конфетти
function weather(canvas, flakes) {
  const cx = canvas.getContext('2d'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let W, H, bits = [], party = false;
  const size = () => { W = canvas.width = canvas.clientWidth; H = canvas.height = canvas.clientHeight; };
  size(); addEventListener('resize', size);
  const snow = Array.from({ length: flakes }, () => ({ x: Math.random(), y: Math.random(), r: 1.5 + Math.random() * 3.5, s: Math.random() * 6 }));
  const colors = ['#ffd23f', '#e8304a', '#3aa7ff', '#4cc46a', '#ffffff', '#ff8fb1'];
  let t0 = 0;
  const frame = t => {
    const dt = Math.min(50, t - t0) / 1000; t0 = t;
    cx.clearRect(0, 0, W, H);
    cx.fillStyle = 'rgba(255,255,255,.85)';
    for (const f of snow) {
      f.y += dt * (.03 + f.r * .014); if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
      cx.beginPath(); cx.arc(f.x * W + Math.sin(t / 1400 + f.s) * 14, f.y * H, f.r, 0, 7); cx.fill();
    }
    if (party && bits.length < 220) for (let i = 0; i < 4; i++) bits.push({ x: Math.random() * W, y: -20, v: 120 + Math.random() * 170, a: Math.random() * 6, w: 7 + Math.random() * 9, c: colors[Math.floor(Math.random() * 6)] });
    bits = bits.filter(b => b.y < H + 20);
    for (const b of bits) {
      b.y += b.v * dt; b.a += dt * 5;
      cx.save(); cx.translate(b.x + Math.sin(b.a) * 16, b.y); cx.rotate(b.a); cx.scale(1, Math.cos(b.a * 1.7));
      cx.fillStyle = b.c; cx.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * .66); cx.restore();
    }
    if (!calm) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return { party(on) { party = on && !calm; if (!on) bits = []; } };
}
