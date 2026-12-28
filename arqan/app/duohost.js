// МС жарысы: басты экран. Әр оқушы – бөлек бөлме (негізгі код + жұп нөмірі + a/b):
// әркім өз қарқынымен жүреді, қарсыласын күтпейді. Арқан екі бөлменің ұпайын салыстырады.
const PAIRS = [1, 2, 3, 4, 5], SEATS = PAIRS.flatMap(n => [n + 'a', n + 'b']);
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
const BASE = new URL('../', document.currentScript.src), url = new URL(location.href);
const ROOM = url.searchParams.get('b') || store.get('arqan-room-ms') || rnd(6);
const KEY = url.searchParams.get('k') || store.get('arqan-key-' + ROOM) || rnd(16);
store.set('arqan-room-ms', ROOM); store.set('arqan-key-' + ROOM, KEY);
url.searchParams.set('b', ROOM); url.searchParams.set('k', KEY); history.replaceState(null, '', url);
const linkFor = n => { const u = new URL('ms/jup/', BASE); u.search = '?b=' + ROOM + n; return u.href; };
const load = (k, d) => { try { return JSON.parse(store.get(k)) ?? d; } catch { return d; } };
const save = (k, v) => store.set(k, JSON.stringify(v));
const names = load('arqan-ms-names', {}), nameOf = (n, t) => (names[n + t] || '').trim() || TEAMS[t];

const stage = $('stage');
const fit = () => { const s = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `scale(${s}) translate(-50%,-50%)`; };
addEventListener('resize', fit); fit();
$('bg').innerHTML = scene();
const fx = weather($('fx'), 60);

// ---- Кіру беті
$('cards').innerHTML = PAIRS.map(n => `<div class="pair" data-n="${n}"><h2>${n}-жұп</h2><div class="qr"></div>
  <label class="a"><i></i><input maxlength="16" placeholder="Аяз ата" aria-label="${n}-жұп, Аяз ата жағындағы оқушы" data-t="a"></label>
  <label class="b"><i></i><input maxlength="16" placeholder="Ақшақар" aria-label="${n}-жұп, Ақшақар жағындағы оқушы" data-t="b"></label>
  <button class="btn">Сілтемені көшіру</button></div>`).join('');
document.querySelectorAll('.pair').forEach(el => {
  const n = +el.dataset.n, q = qrcode(0, 'M'); q.addData(linkFor(n)); q.make();
  el.querySelector('.qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  el.querySelectorAll('input').forEach(i => { i.value = names[n + i.dataset.t] || ''; i.oninput = () => { names[n + i.dataset.t] = i.value; save('arqan-ms-names', names); drawNames(); }; });
  const b = el.querySelector('button');
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(linkFor(n)); b.textContent = 'Көшірілді'; } catch { b.textContent = linkFor(n); }
    setTimeout(() => b.textContent = 'Сілтемені көшіру', 2500);
  };
});
let limit = load('arqan-ms-limit', 180);
const LIMITS = [[120, '2 минут'], [180, '3 минут'], [300, '5 минут'], [0, 'Шексіз']];
const drawLimits = () => { $('limits').innerHTML = LIMITS.map(([v, l]) => `<button class="btn n" data-v="${v}" aria-pressed="${v === limit}">${l}</button>`).join(''); };
drawLimits();
$('limits').onclick = e => { if (e.target.dataset.v) { limit = +e.target.dataset.v; save('arqan-ms-limit', limit); drawLimits(); } };

// ---- Ойын жолдары
$('lanes').innerHTML = PAIRS.map(n => `<div class="lane" data-n="${n}">
  <div class="who a"><span><em></em><small></small></span><b>0</b></div>
  <svg viewBox="0 0 900 140" aria-hidden="true"><path d="M450 120v18" stroke="#e8304a" stroke-width="7" stroke-linecap="round"/><g class="rig">
    <path d="M190 78H710" stroke="#7a4a1c" stroke-width="10" stroke-linecap="round"/><path d="M190 78H710" stroke="#e3ad62" stroke-width="6" stroke-dasharray="10 4"/>
    <path d="M450 70v16" stroke="#b51d33" stroke-width="14"/><path d="M450 84l-14 34 14-8 14 8z" fill="#e8304a"/>
    <g transform="translate(108 8) scale(.32)"><g class="tug" style="transform-origin:150px 400px"><g transform="rotate(-10 150 400)">${ayaz()}</g></g></g>
    <g transform="translate(792 8) scale(-.32 .32)"><g class="tug r" style="transform-origin:150px 400px"><g transform="rotate(-10 150 400)">${aqsha()}</g></g></g></g></svg>
  <div class="who b"><b>0</b><span><em></em><small></small></span></div>
  <p class="info"></p><button class="btn skip"></button></div>`).join('');
const lane = n => document.querySelector(`.lane[data-n="${n}"]`);
const drawNames = () => PAIRS.forEach(n => ['a', 'b'].forEach(t => lane(n).querySelector(`.who.${t} em`).textContent = nameOf(n, t)));
drawNames();

const st = {}, rooms = {}, timers = {}, errs = {};
let set = load('arqan-ms-set', []), log = load('arqan-ms-log', {}), starts = load('arqan-ms-starts', {});
const on = s => s && (s.status === 'playing' || s.status === 'paused');
const act = async (n, action, data = {}) => {
  try { rooms[n].take(await rpc('arqan_host', { p_room: ROOM + n, p_key: KEY, p_action: action, p_data: data })); net(n, null); return true; }
  catch (e) { net(n, e); return false; }
};
function net(n, e) {
  errs[n] = e; e = Object.values(errs).find(Boolean);
  const el = $('net'); el.hidden = !e; if (!e) return;
  const big = e.missing || /bad_/.test(e.message);
  el.className = big ? '' : 'mini';
  if (e.missing) el.innerHTML = `Ойын базасы әлі қосылмаған.<br><a href="${BASE}ornatu/">Орнату бетін</a> ашып, кодты іске қосыңыз.`;
  else el.textContent = /bad_key/.test(e.message) ? 'Бұл бөлме басқа құрылғыда ашылған. Мұғалімге арналған толық сілтемемен кіріңіз.' : big ? 'Сілтеме толық емес. Мұғалімге арналған сілтемені қайта ашыңыз.' : 'Интернет байланысы әлсіз, қайта қосылып жатыр…';
}

// Әр түрден бұрын шықпаған бір сұрақ
function pick() {
  const seen = new Set(load('arqan-seen-ms', []));
  const kinds = [...new Set(MS.map(q => q.kind))].map(kind => {
    let c = MS.filter(q => q.kind === kind && !seen.has(q.k));
    if (!c.length) { c = MS.filter(q => q.kind === kind); c.forEach(q => seen.delete(q.k)); }
    const q = c[Math.floor(Math.random() * c.length)]; seen.add(q.k); return q.k;
  });
  save('arqan-seen-ms', [...seen]);
  return kinds;
}
// Сұрақтар бәріне бірдей, бірақ реті мен жауап әріптері әр оқушыда бөлек: ешкім көшіре алмайды
const pack = () => shuffle(set).map(k => {
  const q = MS[k], o = shuffle(q.o);
  return { k, t: q.t, o, c: o.indexOf(q.o[0]), ...(q.f && { f: q.f }), ...(limit && { s: limit }) };
});
const start = n => { log[n] = {}; delete starts[n]; save('arqan-ms-log', log); return act(n, 'start', { questions: pack() }); };

// n – жұп, t – жақ, id – орын («3a»). Оқушы өз бөлмесінде әрқашан «a» болып жауап береді.
const score = id => +(st[id]?.score_a || 0), off = s => !s || s.status === 'lobby';
function render(id, s) {
  if (!s) return;
  const n = +id[0], t = id[1]; st[id] = s;
  if (s.question && on(s) && s.ok_a != null && (log[id] ||= {})[s.question.k] !== s.ok_a) { log[id][s.question.k] = s.ok_a; save('arqan-ms-log', log); }
  document.querySelector(`.pair[data-n="${n}"] .${t}`).classList.toggle('on', !!s.on_a);
  const w = lane(n).querySelector('.who.' + t), b = w.querySelector('b'), v = String(score(id));
  if (b.textContent !== v) { b.textContent = v; if (+v) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); play('good'); } }

  const q = s.game + ':' + s.q_no;
  if (s.status === 'playing') { if (starts[id]?.id !== q) { starts[id] = { id: q, at: Date.now() }; save('arqan-ms-starts', starts); } }
  else if (starts[id]) { delete starts[id]; save('arqan-ms-starts', starts); }
  // Жауап берген бойда келесі сұраққа өзі көшеді; қате болса, дұрыс жауабын оқып үлгеруге уақыт беріледі
  const ready = s.status === 'playing' && s.ok_a != null;
  if (timers[id] && (!ready || timers[id].id !== q)) { clearTimeout(timers[id].t); delete timers[id]; }
  if (ready && !timers[id]) { const T = timers[id] = { id: q }, go = () => { T.t = setTimeout(go, 3000); act(id, 'next', { q_no: s.q_no }); }; T.t = setTimeout(go, s.ok_a ? 1500 : 4000); }
  info(n); whole();
}
function info(n) {
  const L = lane(n), A = st[n + 'a'], B = st[n + 'b'], d = score(n + 'a') - score(n + 'b'), two = [A, B].filter(s => !off(s));
  const over = two.length > 0 && two.every(s => s.status === 'finished');
  L.querySelector('.rig').style.transform = `translateX(${-120 * Math.tanh(d / 5)}px)`;
  L.classList.toggle('idle', !two.length); L.classList.toggle('over', over);
  for (const t of ['a', 'b']) {
    const id = n + t, s = st[id], w = L.querySelector('.who.' + t); let x = '';
    if (off(s)) x = s?.on_a ? 'Телефон қосылды' : 'Қосылмаған';
    else if (s.status === 'finished') x = 'Аяқтады';
    else {
      x = `${+s.q_no}-сұрақ / ${+s.total}`;
      const lim = s.question?.s, at = starts[id]?.at;
      if (s.status === 'paused') x = 'Үзіліс';
      else if (lim && at && s.ok_a == null) { const r = Math.max(0, Math.ceil(lim - (Date.now() - at) / 1000)); x += ` · ${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; }
    }
    w.querySelector('small').textContent = x;
    w.classList.toggle('win', over && two.length === 2 && (t === 'a' ? d > 0 : d < 0));
  }
  L.querySelector('.info').textContent = !two.length ? '' : over ? two.length < 2 ? 'Аяқтады' : !d ? 'Тең түсті!' : nameOf(n, d > 0 ? 'a' : 'b') + ' жеңді!'
    : !d ? 'Күштері тең' : `${nameOf(n, d > 0 ? 'a' : 'b')} ${Math.abs(d)} ұпай алда`;
  const skip = L.querySelector('.skip');   // кешігіп қосылған оқушыға
  if (!skip.classList.contains('ask2')) skip.textContent = 'Бастау';
  skip.hidden = !late0(n).length;
}
const late0 = n => ['a', 'b'].map(t => n + t).filter(id => st[id] && off(st[id]) && st[id].on_a);
// Уақыт біткен сұрақ: жауап бермеген оқушыға ұпай қосылмайды
const late = {};
setInterval(() => {
  PAIRS.forEach(info);
  SEATS.forEach(id => {
    const s = st[id], lim = s?.question?.s, w = starts[id];
    if (s?.status === 'playing' && lim && w && !timers[id] && Date.now() - w.at > (lim + 2) * 1000 && !(late[id] > Date.now())) {
      late[id] = Date.now() + 3000; (log[id] ||= {})[s.question.k] = false; save('arqan-ms-log', log); act(id, 'next', { q_no: s.q_no });
    }
  });
}, 500);

let review = false, ended = false;
function whole() {
  const all = SEATS.map(id => st[id]).filter(Boolean), live = all.filter(on), fin = all.filter(s => s.status === 'finished');
  const lobby = !live.length && !fin.length, end = !live.length && fin.length > 0;
  $('lobby').hidden = !lobby || review; $('play').hidden = lobby || review; $('review').hidden = !review;
  const paused = live.length && live.every(s => s.status === 'paused');
  $('pause').hidden = $('stop').hidden = !live.length; $('talda').hidden = $('new').hidden = !end;
  $('pause').textContent = paused ? 'Жалғастыру' : 'Бәрін тоқтату';
  $('head').textContent = end ? 'Жарыс аяқталды!' : 'Арқан тартыс: мат сауаттылық';
  $('best').textContent = '';
  if (end) {
    const r = SEATS.filter(id => st[id]?.status === 'finished').map(id => [score(id), `${nameOf(id[0], id[1])} (${id[0]}-жұп)`]), m = Math.max(...r.map(x => x[0]));
    if (m > 0) $('best').textContent = `Ең көп ұпай, ${m}: ` + r.filter(x => x[0] === m).map(x => x[1]).join(', ');
  }
  if (end && !ended) play('win');
  ended = end; fx.party(end && !review); $('fx').style.zIndex = end && !review ? 5 : '';
}

const twice = (b, fn) => { let label, t; const reset = () => { b.classList.remove('ask2'); b.textContent = label; }; b.onclick = () => {
  if (b.classList.contains('ask2')) { clearTimeout(t); reset(); fn(); }
  else { label = b.textContent; b.classList.add('ask2'); b.textContent = 'Растаймын'; t = setTimeout(reset, 3000); }
}; };
const each = (f, fn) => Promise.all(SEATS.filter(id => st[id] && f(st[id])).map(fn));
$('go').onclick = async () => {
  const has = SEATS.filter(id => st[id]?.on_a);
  if (!has.length) { $('hintgo').textContent = 'Алдымен кемінде бір телефон қосылсын'; return; }
  $('hintgo').textContent = ''; $('go').disabled = true;
  set = pick(); save('arqan-ms-set', set); log = {};
  await Promise.all(has.map(start)); $('go').disabled = false;
};
$('pause').onclick = () => { const p = SEATS.filter(id => on(st[id])).every(id => st[id].status === 'paused'); each(s => s.status === (p ? 'paused' : 'playing'), n => act(n, p ? 'resume' : 'pause')); };
twice($('stop'), () => each(on, n => act(n, 'finish')));
twice($('new'), () => each(s => s.status !== 'lobby', n => act(n, 'reset')));
document.querySelectorAll('.lane').forEach(L => { const n = +L.dataset.n; twice(L.querySelector('.skip'), () => late0(n).forEach(start)); });

// ---- Талдау: ең көп қате кеткен сұрақтан бастап
let at = 0, order = [];
const tally = k => { let ok = 0, all = 0; for (const n in log) { const v = log[n][k]; if (v != null) { all++; ok += v === true; } } return [ok, all]; };
function show() {
  const q = MS[order[at]], [ok, all] = tally(q.k);
  $('rno').textContent = `${at + 1} / ${order.length}`; $('rstat').textContent = `${all} оқушыдан ${ok} дұрыс`;
  $('rq').innerHTML = `<p>${msText(q.t)}</p>${msFigure(q.f)}`;
  $('ra').innerHTML = `<b>Жауабы: ${msText(q.o[0])}</b><span>${msText(q.sol)}</span>`; $('ra').hidden = true; $('rshow').hidden = false;
  $('rprev').disabled = !at; $('rnext').disabled = at === order.length - 1;
}
$('talda').onclick = () => {
  order = set.filter(k => tally(k)[1]).sort((x, y) => { const [a, b] = tally(x), [c, d] = tally(y); return a / b - c / d; });
  if (!order.length) return; at = 0; review = true; show(); whole();
};
$('rshow').onclick = () => { $('ra').hidden = false; $('rshow').hidden = true; };
$('rprev').onclick = () => { at--; show(); }; $('rnext').onclick = () => { at++; show(); };
$('rback').onclick = () => { review = false; whole(); };

const mutes = document.querySelectorAll('.mute'), drawMute = () => mutes.forEach(b => b.textContent = muted ? 'Дыбыс: жоқ' : 'Дыбыс: иә');
mutes.forEach(b => b.onclick = () => { muted = !muted; store.set('arqan-mute', muted ? '1' : '0'); drawMute(); }); drawMute();
document.querySelectorAll('.full').forEach(b => {
  if (!document.documentElement.requestFullscreen) b.hidden = true;
  b.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
});

SEATS.forEach(async function boot(n) {
  try {
    const s = await rpc('arqan_host', { p_room: ROOM + n, p_key: KEY, p_action: 'open', p_data: {} });
    net(n, null); rooms[n] = watchRoom(ROOM + n, '', x => render(n, x), e => net(n, e)); rooms[n].take(s);
  } catch (e) { net(n, e); if (!/bad_/.test(e.message)) setTimeout(boot, 3000, n); }
});
