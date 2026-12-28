// МС жарысы: оқушы телефоны. Бір QR – бір жұп, жақты оқушы өзі таңдайды.
// Әр жақтың өз бөлмесі бар (жұп коды + a/b), сондықтан оқушы қарсыласын күтпейді. Бөлме ішінде ол әрқашан «a».
const main = $('main'), ROOM = (new URL(location.href).searchParams.get('b') || '').toLowerCase(), PAIR = ROOM.slice(-1);
const SIDE = 'arqan-side-' + ROOM;
weather($('fx'), 20);
let TEAM = '', view = '', room, sending = false, clock;
$('pair').textContent = PAIR + '-жұп';

const mark = ok => `<svg class="mark" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff"/><path d="${ok ? 'M32 62l20 20 38 -42' : 'M40 40l40 40M80 40l-40 40'}" fill="none" stroke="${ok ? '#1d9a50' : '#c9341f'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const msg = (id, html, tone = '') => {
  if (view === id) return false; view = id; clearInterval(clock); $('time').textContent = '';
  document.body.classList.remove('good', 'bad'); if (tone) document.body.classList.add(tone);
  main.innerHTML = `<div class="msg">${html}</div>`; scrollTo(0, 0); return true;
};
const net = e => {
  $('net').hidden = !e;
  if (e) $('net').textContent = e.missing ? 'Ойын базасы әлі қосылмаған. Мұғалімге айт.' : 'Интернет байланысы әлсіз, қайта қосылып жатыр…';
};

const peek = t => rpc('arqan_state', { p_room: ROOM + t, p_who: '' });
const seats = async () => { const [a, b] = await Promise.all([peek('a'), peek('b')]); return a && b && { on_a: a.on_a, on_b: b.on_a }; };
async function choose() {
  let s = null;
  try { s = await seats(); net(null); } catch (e) { net(e); }
  if (TEAM) return;
  if (!s) msg('none', '<h2>Күте тұр</h2><p>Мұғалім ойынды ашқанда қосыласың.</p>');
  else {
    if (view !== 'side') {
      msg('side', `<h2>Жағыңды таңда</h2><div class="sides"><button class="a" data-t="a">${face('a')}<b>Аяз ата</b><small></small></button><button class="b" data-t="b">${face('b')}<b>Ақшақар</b><small></small></button></div><p>Қарсыласың екінші жақты алады.</p>`);
      main.querySelectorAll('.sides button').forEach(b => b.onclick = () => join(b.dataset.t));
    }
    main.querySelectorAll('.sides button').forEach(b => { const busy = !!s['on_' + b.dataset.t]; b.disabled = busy; b.querySelector('small').textContent = busy ? 'Бос емес' : 'Бос'; });
  }
  setTimeout(choose, 1200);
}
async function join(t, again) {
  if (TEAM) return;
  if (!again) { try { const s = await seats(); if (s?.['on_' + t] || TEAM) return; } catch (e) { return net(e); } }
  TEAM = t; store.set(SIDE, t); view = '';
  document.body.classList.add(t); $('face').innerHTML = face(t); $('name').textContent = TEAMS[t]; $('score').hidden = false;
  room = watchRoom(ROOM + t, 'a', render, net);
}
// Екеуі абайсызда бір жақты басса, біреуі осы арқылы ауысады
const leave = () => { store.set(SIDE, ''); location.reload(); };

async function answer(btn, s, pick) {
  if (sending) return; sending = true;
  const box = main.querySelector('.opts'); box.classList.add('wait'); btn.classList.add('sent');
  for (let i = 0; ; i++) {
    try {
      const send = team => rpc('arqan_answer', { p_room: ROOM + TEAM, p_team: team, p_game: s.game, p_q: s.q_no, p_pick: pick });
      const r = await send('a'); net(null); sending = false; room.take(r.state);
      send('b').then(x => room.take(x.state), () => {});   // база дұрыс жауапты екі орын да толғанда ғана ашады
      return;
    } catch (e) {
      net(e);
      if (i < 4) { await new Promise(r => setTimeout(r, 1200)); continue; }
      sending = false; box.classList.remove('wait'); btn.classList.remove('sent'); return;
    }
  }
}

function tick(s) {
  const lim = s.question.s; clearInterval(clock); if (!lim) return;
  const key = 'arqan-t-' + ROOM, id = s.game + ':' + s.q_no;
  let at = Date.now(); const was = (store.get(key) || '').split('|'); if (was[0] === id) at = +was[1]; else store.set(key, id + '|' + at);
  const draw = () => {
    const r = Math.max(0, Math.ceil(lim - (Date.now() - at) / 1000));
    $('time').textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; $('time').classList.toggle('low', r <= 20);
  };
  draw(); clock = setInterval(draw, 500);
}

// Соңында қарсыласының нәтижесін күтіп, жеңімпазды көрсетеді
async function result(s, rival) {
  const here = view;
  while (view === here) {
    try {
      const o = await peek(TEAM === 'a' ? 'b' : 'a'); if (view !== here) return;
      const play1 = o && o.status !== 'lobby', done = !play1 || o.status === 'finished', d = s.score_a - (o?.score_a || 0);
      main.querySelector('.chip span').textContent = play1 ? `${rival}: ${+o.score_a}` + (done ? '' : ' (әлі шығарып жатыр)') : '';
      if (done) { if (play1) main.querySelector('h2').textContent = d > 0 ? 'Сен жеңдің!' : d < 0 ? 'Жарайсың!' : 'Тең түсті!'; return; }
    } catch {}
    await new Promise(r => setTimeout(r, 2500));
  }
}
function render(s) {
  if (!s) return msg('none', '<h2>Күте тұр</h2><p>Мұғалім ойынды ашқанда қосыласың.</p>');
  $('score').textContent = +s.score_a;
  const ok = s.ok_a, id = s.game + ':' + s.q_no, rival = TEAMS[TEAM === 'a' ? 'b' : 'a'];
  if (s.status === 'lobby') {
    if (msg('lobby', solo(TEAM, 'cheer') + '<h2>Дайынсың ба?</h2><p>Қағаз бен қаламыңды ал. 20 сұрақ, дұрыс жауап – арқан саған қарай тартылады. Қарсыласыңды күтпейсің.</p><button class="chip" id="leave">Жақты ауыстыру</button>')) $('leave').onclick = leave;
    return;
  }
  if (s.status === 'finished') {
    if (msg('end' + s.game, solo(TEAM, 'cheer') + `<h2>Аяқтадың!</h2><p class="chip">Сенің ұпайың: ${+s.score_a}<br><span></span></p>`)) result(s, rival);
    return;
  }
  if (ok != null) {
    msg('r' + id, mark(ok) + `<h2>${ok ? 'Дұрыс! +1 ұпай' : 'Қате'}</h2><p class="chip" id="right" hidden></p><p id="hint"></p>`, ok ? 'good' : 'bad');
    if (s.correct != null && !ok) { $('right').hidden = false; $('right').innerHTML = 'Дұрыс жауабы: ' + msText(s.question.o[s.correct]); }
    $('hint').textContent = 'Келесі сұрақ қазір шығады!';
    if (render.heard !== id) { render.heard = id; play(ok ? 'good' : 'bad'); }
    return;
  }
  if (s.status === 'paused') { store.set('arqan-t-' + ROOM, ''); return msg('p' + id, '<h2>Үзіліс</h2><p>Мұғалімді тыңдаймыз.</p>'); }
  if (view === 'q' + id) return;
  view = 'q' + id; document.body.classList.remove('good', 'bad'); tick(s); scrollTo(0, 0);
  const q = s.question, wideOpt = q.o.some(o => o.length > 11);
  main.innerHTML = `<div class="q"><small>${+s.q_no}-сұрақ / ${+s.total}</small><p>${msText(q.t)}</p>${msFigure(q.f)}</div><div class="opts wait${wideOpt ? ' one' : ''}"></div>`;
  const box = main.querySelector('.opts');
  q.o.forEach((o, i) => {
    const b = document.createElement('button'); b.className = 'opt';
    b.innerHTML = `<i>${'ABCD'[i]}</i><span>${msText(o)}</span>`; b.onclick = () => answer(b, s, i); box.append(b);
  });
  if ([...box.children].some(e => e.scrollWidth > e.clientWidth)) box.classList.add('one'); // тар экранда бір бағанға түседі
  setTimeout(() => box.classList.remove('wait'), 600);
}

if (!/^[a-z0-9]{3,11}[1-5]$/.test(ROOM)) { $('pair').textContent = ''; msg('bad', '<h2>Сілтеме толық емес</h2><p>Басты экрандағы өз жұбыңның QR-кодын қайта сканерле.</p>'); }
else if (/^[ab]$/.test(store.get(SIDE) || '')) join(store.get(SIDE), true);
else choose();
