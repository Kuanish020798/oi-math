// Басты экран (мұғалім)
const rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), x => 'abcdefghjkmnpqrstuvwxyz23456789'[x % 31]).join('');
const SET = document.body.dataset.set || '', BASE = new URL('../', document.currentScript.src);  // SET: '' – 2–3-сынып, '45' – 4–5-сынып
const url = new URL(location.href);
const ROOM = url.searchParams.get('b') || store.get('arqan-room' + SET) || rnd(6);
const KEY = url.searchParams.get('k') || store.get('arqan-key-' + ROOM) || rnd(16);
store.set('arqan-room' + SET, ROOM); store.set('arqan-key-' + ROOM, KEY);
url.searchParams.set('b', ROOM); url.searchParams.set('k', KEY);
history.replaceState(null, '', url);
const linkFor = dir => { const u = new URL(dir + '/', BASE); u.search = '?b=' + ROOM; return u.href; };

const stage = $('stage');
const fit = () => { const s = Math.min(innerWidth / 1600, innerHeight / 900); stage.style.transform = `scale(${s}) translate(-50%,-50%)`; };
addEventListener('resize', fit); fit();

const S = 1.1, AX = 330, HY = 800 - 183 * S;   // арқан биіктігі
const HX = AX + 285 * S;
$('bg').innerHTML = scene() + `<g id="field" style="display:none">
  <path d="M800 768V834" stroke="#e8304a" stroke-width="10" stroke-linecap="round"/><path d="M560 816H1040" stroke="#8fb4da" stroke-width="5" stroke-dasharray="4 36" stroke-linecap="round"/>
  <g id="rig"><ellipse cx="${AX + 150}" cy="802" rx="160" ry="15" fill="#5d87b8" opacity=".35"/><ellipse cx="${1450 - AX}" cy="802" rx="160" ry="15" fill="#5d87b8" opacity=".35"/>
  <path d="M${HX - 45} ${HY}H${1645 - HX}" stroke="#7a4a1c" stroke-width="19" stroke-linecap="round"/><path d="M${HX - 45} ${HY}H${1645 - HX}" stroke="#e3ad62" stroke-width="12" stroke-dasharray="15 5"/>
  <path d="M800 ${HY - 14}v28" stroke="#b51d33" stroke-width="22"/><path d="M800 ${HY + 8}l-24 66 24 -15 24 15z" fill="#e8304a" stroke="#a51429" stroke-width="4" stroke-linejoin="round"/>
  <g transform="translate(${AX} ${800 - 400 * S}) scale(${S})"><g class="tug" style="transform-origin:150px 400px"><g transform="rotate(-10 150 400)">${ayaz()}</g></g></g>
  <g transform="translate(${1600 - AX} ${800 - 400 * S}) scale(${-S} ${S})"><g class="tug r" style="transform-origin:150px 400px"><g transform="rotate(-10 150 400)">${aqsha()}</g></g></g></g></g>`;
const fx = weather($('fx'), 90);

// Кіру беті
const [ja, jb] = document.querySelectorAll('.join');
[[ja, 'ayaz'], [jb, 'aqqar']].forEach(([el, dir]) => {
  const q = qrcode(0, 'M'); q.addData(linkFor(dir)); q.make();
  el.querySelector('.qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
  const b = el.querySelector('button');
  b.onclick = async () => {
    try { await navigator.clipboard.writeText(linkFor(dir)); b.textContent = 'Көшірілді'; }
    catch { b.textContent = linkFor(dir); }
    setTimeout(() => b.textContent = 'Сілтемені көшіру', 2500);
  };
});
$('lobby').insertAdjacentHTML('beforeend', solo('a', 'cheer').replace('"solo"', '"solo l"') + solo('b', 'cheer').replace('"solo"', '"solo rr"'));
let count = +(store.get('arqan-count') || 20);
const counts = [10, 20, 30, 50];
const drawCounts = () => { $('setup').querySelector('div').innerHTML = counts.map(n => `<button class="btn n" aria-pressed="${n === count}">${n}</button>`).join(''); };
if (!counts.includes(count)) count = 20;
drawCounts();
$('setup').querySelector('div').onclick = e => { if (e.target.matches('.n')) { count = +e.target.textContent; store.set('arqan-count', count); drawCounts(); } };

let st = null, auto = store.get('arqan-auto') !== '0', timer = null, room;
const act = async (action, data = {}) => {
  try { room.take(await rpc('arqan_host', { p_room: ROOM, p_key: KEY, p_action: action, p_data: data })); net(null); }
  catch (e) { net(e); }
};
function net(e) {
  const n = $('net'); n.hidden = !e; if (!e) return;
  const big = e.missing || /bad_/.test(e.message);
  n.className = big ? '' : 'mini';
  if (e.missing) n.innerHTML = `Ойын базасы әлі қосылмаған.<br>Бір рет <a href="${BASE}ornatu/">орнату бетін</a> ашып, кодты Supabase-те іске қосыңыз да, осы бетті жаңартыңыз.`;
  else n.textContent = /bad_key/.test(e.message) ? 'Бұл бөлме басқа құрылғыда ашылған. Мұғалімге арналған толық сілтемемен кіріңіз.' : /bad_room/.test(e.message) ? 'Сілтеме толық емес. Мұғалімге арналған сілтемені қайта ашыңыз.' : 'Интернет байланысы әлсіз, қайта қосылып жатыр…';
}

const verdict = ok => ok == null ? 'Ойланып жатыр…' : ok ? 'Дұрыс! +1' : 'Қате жауап';
function render(s) {
  if (!s) return;
  const p = st; st = s;
  const on = s.status === 'playing' || s.status === 'paused';
  $('play').hidden = !on; $('lobby').hidden = s.status !== 'lobby'; $('finish').hidden = s.status !== 'finished';
  $('field').style.display = on ? '' : 'none';
  ja.querySelector('p').textContent = s.on_a ? 'Телефон қосылды ✓' : 'Телефонмен сканерлеңіз';
  jb.querySelector('p').textContent = s.on_b ? 'Телефон қосылды ✓' : 'Телефонмен сканерлеңіз';
  const d = s.score_a - s.score_b;
  const shift = -210 * Math.tanh(d / 6);
  $('rig').style.transform = `translateX(${shift}px)`; $('lead').style.marginLeft = shift + 'px';
  for (const [t, el] of [['a', $('sa')], ['b', $('sb')]]) {
    const b = el.querySelector('b'), v = String(s['score_' + t]);
    if (b.textContent !== v) { b.textContent = v; if (+v) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } }
    el.querySelector('p').textContent = verdict(s['ok_' + t]);
    const was = p && p.game === s.game && p.q_no === s.q_no ? p['ok_' + t] : null;
    if (p && on && was == null && s['ok_' + t] != null) play(s['ok_' + t] ? 'good' : 'bad');
  }
  const L = $('lead'); L.className = d > 0 ? 'a' : d < 0 ? 'b' : '';
  L.textContent = d ? `${d > 0 ? TEAMS.a : TEAMS.b} ${Math.abs(d)} ұпай алда` : 'Күштері тең!';
  $('veil').hidden = s.status !== 'paused';
  $('pause').textContent = s.status === 'paused' ? 'Жалғастыру' : 'Тоқтату';
  $('next').textContent = s.q_no >= s.total ? 'Нәтижені көрсету' : 'Келесі сұрақ';
  if (s.question && on) {
    const c = $('card'), q = s.question, ask = c.querySelector('.ask');
    c.querySelector('small').textContent = `${s.q_no}-сұрақ / ${s.total}`;
    const id = s.game + ':' + s.q_no;
    if (c.dataset.id !== id) {
      c.dataset.id = id; markSeen(q);
      ask.className = 'ask' + (q.t.length > (q.f ? 60 : 80) ? ' long xl' : q.t.length > 38 ? ' long' : q.t.length < 15 ? ' short' : '');
      ask.innerHTML = (q.f ? figure(q.f) : '') + '<span></span>'; put(ask.querySelector('span'), q, q.t);
      c.querySelector('.opts').style.fontSize = ask.style.fontSize = ''; c.classList.toggle('math', !!q.m);
      c.querySelector('.opts').replaceChildren(...q.o.map((o, i) => {
        const e = document.createElement('div'); e.className = 'opt';
        const l = document.createElement('i'); l.textContent = 'ABCD'[i]; const x = document.createElement('span'); put(x, q, o, true); e.append(l, x); return e;
      }));
      if (q.m) {
        ask.classList.remove('long', 'xl', 'short');
        ask.classList.toggle('long', q.t.replace(/[{}$^_]/g, '').length > 45);
        const ops = [...c.querySelectorAll('.opt')];
        shrink(c.querySelector('.opts'), () => !ops.some(optWide), 17);
        shrink(ask, () => !wide(ask) && c.offsetHeight <= 336, 24);
      }
    }
    c.querySelectorAll('.opt').forEach((e, i) => e.classList.toggle('right', s.correct === i));
  }
  // Екі команда да жауап берсе – келесі сұраққа өзі көшеді
  const ready = auto && s.status === 'playing' && s.ok_a != null && s.ok_b != null;
  if (!ready) { clearTimeout(timer); timer = null; }
  else if (!timer) { const q_no = s.q_no; const go = () => { timer = setTimeout(go, 3000); act('next', { q_no }); }; timer = setTimeout(go, 4000); }
  if (p && p.q_no !== s.q_no) { clearTimeout(timer); timer = null; if (ready) render(s); }

  if (s.status === 'finished' && (!p || p.status !== 'finished')) {
    const f = $('finish'), w = d > 0 ? 'a' : d < 0 ? 'b' : '';
    f.className = w || 'tie';
    f.querySelector('h1').textContent = w ? `${TEAMS[w]} командасы жеңді!` : 'Достық жеңді!';
    f.querySelector('.res').innerHTML = `<span class="a">Аяз ата ${+s.score_a}</span>:<span class="b">${+s.score_b} Ақшақар</span>`;
    $('hero').innerHTML = (w ? solo(w, 'cheer') : solo('a', 'cheer') + solo('b', 'cheer')).replaceAll('"solo"', '"solo jump"');
    play('win');
  }
  fx.party(s.status === 'finished'); $('fx').style.zIndex = s.status === 'finished' ? 5 : '';
}

const twice = (b, fn) => { const label = b.textContent; let t; b.onclick = () => {
  if (b.classList.contains('ask2')) { clearTimeout(t); reset(); fn(); }
  else { b.classList.add('ask2'); b.textContent = 'Растаймын'; t = setTimeout(reset, 3000); }
}; const reset = () => { b.classList.remove('ask2'); b.textContent = label; }; };
$('go').onclick = () => act('start', { questions: pickQuestions(count) });
$('next').onclick = () => { play('next'); act('next', { q_no: st.q_no }); };
$('pause').onclick = () => act(st.status === 'paused' ? 'resume' : 'pause');
twice($('end'), () => act('finish')); twice($('again'), () => act('reset'));
$('new').onclick = () => act('reset');
const drawAuto = () => $('auto').textContent = auto ? 'Өзі ауысады: иә' : 'Өзі ауысады: жоқ';
$('auto').onclick = () => { auto = !auto; store.set('arqan-auto', auto ? '1' : '0'); drawAuto(); render(st); }; drawAuto();
const mutes = document.querySelectorAll('.mute'), drawMute = () => mutes.forEach(b => b.textContent = muted ? 'Дыбыс: жоқ' : 'Дыбыс: иә');
mutes.forEach(b => b.onclick = () => { muted = !muted; store.set('arqan-mute', muted ? '1' : '0'); drawMute(); }); drawMute();
document.querySelectorAll('.full').forEach(b => {
  if (!document.documentElement.requestFullscreen) b.hidden = true;
  b.onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
});

(async function boot() {
  try {
    const s = await rpc('arqan_host', { p_room: ROOM, p_key: KEY, p_action: 'open', p_data: {} });
    net(null);
    room = watchRoom(ROOM, '', render, e => net(e)); room.take(s);
  } catch (e) { net(e); if (!/bad_/.test(e.message)) setTimeout(boot, 3000); }
})();
