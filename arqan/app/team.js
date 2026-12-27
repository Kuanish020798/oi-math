// Команда телефоны
const TEAM = document.body.dataset.team, KZ = TEAMS[TEAM], main = $('main');
const ROOM = (new URL(location.href).searchParams.get('b') || '').toLowerCase();
$('face').innerHTML = face(TEAM);
weather($('fx'), 28);
let view = '', st = null, sending = false, room;

const mark = ok => `<svg class="mark" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56" fill="#fff"/><path d="${ok ? 'M32 62l20 20 38 -42' : 'M40 40l40 40M80 40l-40 40'}" fill="none" stroke="${ok ? '#1d9a50' : '#c9341f'}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const msg = (id, html, tone = '') => {
  if (view === id) return; view = id;
  document.body.classList.remove('good', 'bad'); if (tone) document.body.classList.add(tone);
  main.innerHTML = `<div class="msg">${html}</div>`;
};
const net = e => {
  $('net').hidden = !e;
  if (e) $('net').textContent = e.missing ? 'Ойын базасы әлі қосылмаған. Мұғалімге айтыңыз.' : 'Интернет байланысы әлсіз, қайта қосылып жатыр…';
};

async function answer(btn, s, pick) {
  if (sending) return; sending = true;
  main.querySelector('.opts').classList.add('wait'); btn.classList.add('sent');
  for (let i = 0; ; i++) {
    try {
      const r = await rpc('arqan_answer', { p_room: ROOM, p_team: TEAM, p_game: s.game, p_q: s.q_no, p_pick: pick });
      net(null); sending = false; room.take(r.state); return;
    } catch (e) {
      net(e);
      if (i < 4) { await new Promise(r => setTimeout(r, 1200)); continue; }
      sending = false; main.querySelector('.opts')?.classList.remove('wait'); btn.classList.remove('sent'); return;
    }
  }
}

function render(s) {
  st = s;
  if (!s) return msg('none', solo(TEAM, 'cheer') + '<h2>Күте тұрыңдар</h2><p>Мұғалім ойынды ашқанда қосыламыз.</p>');
  $('score').textContent = s['score_' + TEAM];
  const ok = s['ok_' + TEAM], id = s.game + ':' + s.q_no;
  if (s.status === 'lobby') return msg('lobby', solo(TEAM, 'cheer') + '<h2>Дайынсыңдар ма?</h2><p>Кезекке тұрыңдар. Ойын қазір басталады!</p>');
  if (s.status === 'finished') {
    const d = (s.score_a - s.score_b) * (TEAM === 'a' ? 1 : -1);
    return msg('end' + s.game, solo(TEAM, 'cheer') + `<h2>${d > 0 ? 'Біз жеңдік!' : d < 0 ? 'Жарайсыңдар!' : 'Достық жеңді!'}</h2><p>${KZ}: ${+s['score_' + TEAM]} ұпай</p>`);
  }
  if (ok != null) {
    msg('r' + id, mark(ok) + `<h2>${ok ? 'Дұрыс! +1 ұпай' : 'Қате'}</h2><p class="chip" id="right" hidden></p><p id="hint"></p>`, ok ? 'good' : 'bad');
    if (s.correct != null && !ok) { $('right').hidden = false; $('right').innerHTML = 'Дұрыс жауабы: <span></span>'; put($('right').lastChild, s.question, s.question.o[s.correct], true); }
    $('hint').textContent = 'Телефонды келесі оқушыға бер. ' + (s.correct == null ? 'Екінші команданы күтеміз…' : 'Келесі сұрақ қазір шығады!');
    if (render.heard !== id) { render.heard = id; play(ok ? 'good' : 'bad'); }
    return;
  }
  if (s.status === 'paused') return msg('p' + id, '<h2>Үзіліс</h2><p>Мұғалімді тыңдаймыз.</p>');
  if (view === 'q' + id) return;
  view = 'q' + id; document.body.classList.remove('good', 'bad');
  const q = s.question, long = q.o.some(o => o.length > 7);
  main.classList.remove('math'); main.innerHTML = `<div class="q"><small>${+s.q_no}-сұрақ / ${+s.total}</small><div class="ask${q.t.length > 30 ? ' long' : q.t.length < 15 ? ' short' : ''}">${q.f ? figure(q.f) : ''}<span></span></div></div><div class="opts wait"></div>`;
  const ask = main.querySelector('.ask'); put(ask.querySelector('span'), q, q.t);
  const box = main.querySelector('.opts');
  q.o.forEach((o, i) => {
    const b = document.createElement('button'); b.className = 'opt' + (q.o.some(o => /\p{L}{6}/u.test(o)) ? ' word' : long || q.o.some(o => /\p{L}{5}|-күні/u.test(o)) ? ' txt' : '');
    const l = document.createElement('i'); l.textContent = 'ABCD'[i]; const x = document.createElement('span'); put(x, q, o, true); b.append(l, x);
    if (q.m) b.className = 'opt';
    b.onclick = () => answer(b, s, i); box.append(b);
  });
  if (q.m) {
    const ops = [...box.children], bad = () => ops.some(optWide);
    main.classList.add('math'); ask.classList.remove('long', 'short');
    if (q.o.some(o => /[\u0400-\u04ff]{3}/.test(o)) || bad()) box.classList.add('one');
    shrink(box, () => !bad(), 14);
    const tall = () => document.documentElement.scrollHeight > innerHeight + 1;
    shrink(ask, () => !wide(ask) && !tall(), 20);
    if (tall()) { box.classList.add('tight'); shrink(box, () => !tall(), 15); }
  }
  // Алдыңғы оқушының артық басуы жаңа сұраққа түспесін
  setTimeout(() => box.classList.remove('wait'), 600);
}

if (/^[a-z0-9]{4,12}$/.test(ROOM)) room = watchRoom(ROOM, TEAM, render, net);
else {
  main.innerHTML = '<form class="msg"><h2>Бөлме коды</h2><p>Басты экрандағы QR-кодты сканерле немесе кодты жаз.</p><input name="b" autocapitalize="none" autocomplete="off" maxlength="12" aria-label="Бөлме коды"><button class="chip">Кіру</button></form>';
}
