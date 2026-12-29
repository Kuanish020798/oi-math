// Сұрақ таңдау: барлық сыныптың ойынына ортақ
const shuffle = a => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const SEEN = 'arqan-seen' + (document.body.dataset.set || '');
// Бұрын шыққан сұрақтар осы құрылғыда есте қалады: қор түгел біткенше ешқайсысы қайталанбайды
const keyOf = q => q[0] + (q[5] || '');
const seenSet = () => { try { return new Set(JSON.parse(store.get(SEEN) || '[]')); } catch { return new Set(); } };
const markSeen = q => {
  const s = seenSet(), k = q.t.replace(/\u00a0/g, ' ') + (q.f || '');
  if (!s.has(k)) { s.add(k); store.set(SEEN, JSON.stringify([...s])); }
};
function chooseFresh(n) {
  const seen = seenSet();
  let fresh = shuffle(QUESTIONS.filter(q => !seen.has(keyOf(q))));
  if (fresh.length < n) {            // қор бітті: қалғанын беріп, есепті басынан бастаймыз
    store.set(SEEN, '[]');
    fresh = fresh.concat(shuffle(QUESTIONS.filter(q => seen.has(keyOf(q)))));
    return shuffle(fresh.slice(0, n));
  }
  // Бір ойында тек саны өзгерген ұқсас сұрақтар қатар түспесін
  const kinds = new Set(), first = [], rest = [];
  for (const q of fresh) { const k = q[0].replace(/\d+/g, ''); (kinds.has(k) ? rest : first).push(q); kinds.add(k); }
  return shuffle(first.concat(rest).slice(0, n));
}
// Кездейсоқ ретпен n сұрақ; c — дұрыс жауаптың нөмірі
const pickQuestions = n => chooseFresh(n).map(([t, right, w1, w2, w3, f]) => {
  const o = shuffle([right, w1, w2, w3]);
  t = t.replace(/(\d) (?=(см|м|дм|мм|минут)[^а-я]?)/g, '$1\u00a0'); // сан мен өлшем бірлігі бір жолда тұрсын
  return { t, o, c: o.indexOf(right), ...(f && { f }), ...(typeof MATH !== 'undefined' && (MATH === true || MATH.test([t, ...o].join())) && { m: 1 }) };
});
