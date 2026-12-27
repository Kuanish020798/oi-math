// Формуланы әдемі жазу: {a|b} – бөлшек, ^{} – дәреже, _{} – индекс, √{} не √[n]{} – түбір, ⃗a – вектор
const escHtml = s => s.replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function formula(s) {
  let i = 0;
  const FN = /^(arcsin|arccos|arctg|arcctg|sin|cos|ctg|tg|log|ln|lg)/;
  const group = () => { i++; const v = run('}'); i++; return v; };
  function run(stop) {
    let h = '';
    while (i < s.length && !stop.includes(s[i])) {
      const c = s[i], m = FN.exec(s.slice(i));
      if (m) { i += m[0].length; h += `<span class="fn">${m[0]}</span>`; }
      else if (c === '^' || c === '_') { i++; h += c === '^' ? `<sup>${group()}</sup>` : `<sub>${group()}</sub>`; }
      else if (c === '{') {
        i++; const a = run('|'); i++; const b = run('}'); i++;
        h += `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
      } else if (c === '√') {
        i++; let n = '';
        if (s[i] === '[') { i++; n = `<sup class="dg">${run(']')}</sup>`; i++; }
        h += `${n}<span class="rt"><svg viewBox="0 0 10 20" preserveAspectRatio="none"><path d="M0 12L2.5 10.5L5.5 19L9.8 .8" vector-effect="non-scaling-stroke"/></svg><span>${group()}</span></span>`;
      } else if (c === '⃗') { h += `<span class="ve"><i>${escHtml(s[i + 1])}</i></span>`; i += 2; }
      else if (/[a-zA-Zα-ωφ]/.test(c)) { h += `<i>${c}</i>`; i++; }
      else if (c === '∫') { h += '<span class="int">∫</span>'; i++; }
      else if (/[=<>≤≥≠±+−·]/.test(c) && h && !/([(\[;]|class="op">[^<]*<\/span>)$/.test(h.trimEnd())) { h = h.trimEnd() + `<span class="${c === '·' ? 'dot' : 'op'}">${escHtml(c)}</span>`; i++; while (s[i] === ' ') i++; }
      else { h += escHtml(c); i++; }
    }
    return h;
  }
  return `<span class="mx">${run('')}</span>`;
}
// Мәтін: $…$ арасы – формула. Жауапта қазақша сөз болмаса, бүкілі формула.
const rich = (s, option) => option && !s.includes('$') && !/[\u0400-\u04ff]/.test(s) ? formula(s)
  : s.split('$').map((p, k, a) => {
    if (k % 2) return `<span class="nb">${/\($/.test(a[k - 1]) ? '(' : ''}${formula(p)}${escHtml(/^[),.:;]*/.exec(a[k + 1] || '')[0])}</span>`;
    if (k) p = p.replace(/^[),.:;]+/, '');
    return escHtml(k < a.length - 1 ? p.replace(/\($/, '') : p);
  }).join('');
const put = (el, q, s, option) => { if (q.m) el.innerHTML = rich(s, option); else el.textContent = s; };
// Сыймаса, шрифтін кішірейтеді
function shrink(el, fits, min) {
  let z = parseFloat(getComputedStyle(el).fontSize);
  while (!fits() && z > min) el.style.fontSize = (z -= 1) + 'px';
  return fits();
}
const wide = el => el.scrollWidth > el.clientWidth + 1;
const optWide = e => wide(e) || e.lastChild.getBoundingClientRect().right > e.getBoundingClientRect().right - 6;
