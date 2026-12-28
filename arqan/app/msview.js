// Сұрақты көрсету: басты экран мен телефонға ортақ
// Мәтін ішіндегі {a|b} ғана бөлшек болып жазылады, қалғаны – жай мәтін
const msText = s => s.split(/(\{[^{}]*\|[^{}]*\})/).map((p, i) => i % 2 ? formula(p) : escHtml(p.replace(/(\d) (?=(\d{3}(?!\d)|км|м|см|кг|г|теңге|минут|сағат|күн)(?![а-яәіңғүұқөһ]))/gi, '$1\u00a0'))).join('');

function msFigure(f) {
  if (!f) return '';
  const e = escHtml;
  if (f.t) return `<table>${f.t.map((r, i) => `<tr>${r.map(c => i ? `<td>${e(c)}</td>` : `<th>${e(c)}</th>`).join('')}</tr>`).join('')}</table>`;
  if (f.b) {
    const n = f.b.length, w = 320 / n, max = Math.max(...f.b.map(x => x[1]));
    return `<svg viewBox="0 0 330 170" role="img" aria-label="Бағанды диаграмма">${f.b.map(([l, v], i) => {
      const h = 112 * v / max, x = 5 + i * w;
      return `<rect x="${x + w * .18}" y="${140 - h}" width="${w * .64}" height="${h}" rx="5" fill="${['#1f7fdc', '#d3263d', '#1d9a50', '#d08a00', '#7a4fc4'][i]}"/><text x="${x + w / 2}" y="${133 - h}" text-anchor="middle" font-size="17">${+v}</text><text x="${x + w / 2}" y="160" text-anchor="middle" font-size="15">${e(l)}</text>`;
    }).join('')}<path d="M5 140H325" stroke="#17315c" stroke-width="2.5"/></svg>`;
  }
  const [A, B, a, m, b, out] = f.v;
  return `<svg viewBox="0 0 330 170" role="img" aria-label="Эйлер–Венн диаграммасы"><rect x="3" y="3" width="324" height="164" rx="12" fill="#f2f8ff" stroke="#17315c" stroke-width="2.5"/><g fill-opacity=".28" stroke-width="3"><circle cx="128" cy="96" r="60" fill="#d3263d" stroke="#d3263d"/><circle cx="202" cy="96" r="60" fill="#1f7fdc" stroke="#1f7fdc"/></g><g text-anchor="middle" font-size="22"><text x="100" y="104">${+a}</text><text x="165" y="104">${+m}</text><text x="230" y="104">${+b}</text><text x="298" y="152">${+out}</text></g><g font-size="16"><text x="98" y="27" text-anchor="middle">${e(A)}</text><text x="232" y="27" text-anchor="middle">${e(B)}</text></g></svg>`;
}
