// Кейіпкерлер. Екеуі де 300×400 өлшемде, оңға қарап тұр; табаны y=400.
const mitten = (x, y, c, d) => `<g transform="translate(${x} ${y})"><circle r="23" fill="${c}" stroke="${d}" stroke-width="3"/><ellipse cx="-3" cy="-19" rx="8" ry="12" fill="${c}" stroke="${d}" stroke-width="3" transform="rotate(28)"/></g>`;
const sleeve = (d, c, dark, cx, cy, rot) => `<path d="${d}" fill="none" stroke="${dark}" stroke-width="54" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="47" stroke-linecap="round" stroke-linejoin="round"/><rect x="-12" y="-30" width="24" height="60" rx="12" fill="#fff" stroke="#c9dcf0" stroke-width="2" transform="translate(${cx} ${cy}) rotate(${rot})"/>`;
// Қошқар мүйіз өрнегі
const horn = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 16V0M0 0C-3 -16 -22 -16 -22 -3C-22 6 -10 7 -10 -1M0 0C3 -16 22 -16 22 -3C22 6 10 7 10 -1" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`;
const eye = (x, y, r = 7) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="#2b1c17"/><circle cx="${x + 2.4}" cy="${y - 3.4}" r="${r * .38}" fill="#fff"/>`;

function arms(pose, red) {
  const [c, d, m, md] = red ? ['#dc2a40', '#a51429', '#2f9e57', '#1d7440'] : ['#3b9df2', '#1c6cbb', '#fff', '#a9c8e6'];
  if (pose === 'cheer') return {
    back: sleeve('M190 205L248 120', c, d, 254, 108, -55) + mitten(268, 86, m, md),
    front: sleeve('M108 205L46 124', c, d, 40, 112, 235) + mitten(26, 90, m, md),
  };
  return {
    back: sleeve('M185 205L272 232', c, d, 286, 234, 12) + mitten(310, 238, m, md),
    front: sleeve('M118 205Q140 262 212 246', c, d, 226, 243, -8) + mitten(250, 239, m, md),
  };
}

function ayaz(pose = 'pull') {
  const A = arms(pose, true);
  return `<g class="fig">
  <path d="M62 356h56v26q0 14 -14 14H60q-12 0 -12 -10z" fill="#5b3420"/><path d="M178 356h56l26 24q8 16 -10 16h-72z" fill="#6b3f27"/>
  ${A.back}
  <path d="M100 165C66 225 42 300 34 358Q140 396 254 358C246 296 226 225 196 165Z" fill="#dc2a40" stroke="#a51429" stroke-width="4"/>
  <path d="M100 172C68 230 46 300 38 354Q66 366 96 370C92 300 96 230 116 175Z" fill="#b91a32" opacity=".55"/>
  ${horn(86, 326, .8, '#ffd45e')}${horn(134, 334, .8, '#ffd45e')}
  <path d="M184 178C200 236 208 300 208 366" fill="none" stroke="#fff" stroke-width="26"/>
  <path d="M36 360Q140 398 254 360" fill="none" stroke="#c9dcf0" stroke-width="36" stroke-linecap="round"/><path d="M36 358Q140 396 254 358" fill="none" stroke="#fff" stroke-width="31" stroke-linecap="round"/>
  <path d="M66 272Q150 298 232 270" fill="none" stroke="#7a4a12" stroke-width="22"/><path d="M66 271Q150 297 232 269" fill="none" stroke="#ffc83d" stroke-width="14"/><rect x="180" y="264" width="34" height="32" rx="7" fill="#fff3c4" stroke="#b97b12" stroke-width="5" transform="rotate(-7 197 280)"/>
  <ellipse cx="164" cy="112" rx="58" ry="52" fill="#ffd9bd"/>
  <path d="M108 104C92 150 96 206 134 236C150 262 184 266 198 240C228 216 240 160 222 112C214 134 200 142 182 138C152 146 122 140 108 104Z" fill="#fff" stroke="#c9dcf0" stroke-width="4" stroke-linejoin="round"/>
  <path d="M136 176q8 32 30 46M168 176q4 30 14 44M202 168q0 26 -8 42" fill="none" stroke="#d5e4f3" stroke-width="5" stroke-linecap="round"/>
  <ellipse cx="138" cy="126" rx="13" ry="9" fill="#ff9d8a" opacity=".75"/><ellipse cx="216" cy="124" rx="9" ry="8" fill="#ff9d8a" opacity=".75"/>
  ${eye(162, 103)}${eye(202, 102)}
  <path d="M146 87q14 -12 28 -3M190 84q12 -8 22 2" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <path d="M168 152q18 20 34 0z" fill="#a3303a"/>
  <path d="M184 136C166 128 146 140 134 158C156 166 178 160 187 146C196 160 216 162 232 150C222 134 202 128 184 136Z" fill="#fff" stroke="#c9dcf0" stroke-width="3.5" stroke-linejoin="round"/>
  <circle cx="187" cy="126" r="14" fill="#ff8f77"/><circle cx="191" cy="121" r="4" fill="#ffd2c6"/>
  <path d="M104 76C106 14 150 -4 180 6C212 14 226 44 226 74Z" fill="#dc2a40" stroke="#a51429" stroke-width="4"/>${horn(170, 38, .8, '#ffd45e')}
  <path d="M106 78Q166 62 226 76" fill="none" stroke="#c9dcf0" stroke-width="35" stroke-linecap="round"/><path d="M106 76Q166 60 226 74" fill="none" stroke="#fff" stroke-width="30" stroke-linecap="round"/>
  <circle cx="160" cy="-2" r="20" fill="#fff" stroke="#c9dcf0" stroke-width="3"/>
  ${A.front}</g>`;
}

function aqsha(pose = 'pull') {
  const A = arms(pose, false);
  return `<g class="fig">
  <path d="M84 356h44v28q0 12 -12 12H78q-10 0 -10 -9z" fill="#e9f3ff" stroke="#a9c8e6" stroke-width="3"/><path d="M172 356h44l22 26q6 14 -8 14h-58z" fill="#fff" stroke="#a9c8e6" stroke-width="3"/>
  ${A.back}
  <path d="M116 168C98 214 66 290 50 352Q140 388 240 352C228 290 204 214 186 168Z" fill="#3b9df2" stroke="#1c6cbb" stroke-width="4"/>
  <path d="M116 174C98 222 70 292 56 348Q80 360 104 363C102 300 112 230 130 178Z" fill="#2380d6" opacity=".55"/>
  ${horn(98, 322, .8, '#fff')}${horn(142, 330, .8, '#fff')}
  <path d="M176 180C188 236 196 300 197 360" fill="none" stroke="#fff" stroke-width="22"/>
  <path d="M52 354Q140 390 240 354" fill="none" stroke="#a9c8e6" stroke-width="34" stroke-linecap="round"/><path d="M52 352Q140 388 240 352" fill="none" stroke="#fff" stroke-width="29" stroke-linecap="round"/>
  <path d="M92 252Q150 272 210 250" fill="none" stroke="#1c4f8f" stroke-width="18"/><path d="M92 251Q150 271 210 249" fill="none" stroke="#ffd45e" stroke-width="10"/>
  <path d="M110 70C86 120 92 160 112 172H214C230 150 230 110 220 78Z" fill="#4a2a1b"/>
  <ellipse cx="168" cy="116" rx="54" ry="54" fill="#ffdfc8"/>
  <path d="M112 96C120 70 160 62 190 74C172 92 140 96 118 124Z" fill="#5a3422"/><path d="M190 74Q214 82 222 112Q206 96 184 84Z" fill="#5a3422"/>
  <ellipse cx="138" cy="136" rx="13" ry="9" fill="#ff9aa2" opacity=".8"/><ellipse cx="208" cy="135" rx="9" ry="8" fill="#ff9aa2" opacity=".8"/>
  ${eye(156, 116, 8)}${eye(196, 115, 8)}
  <path d="M146 108l-9 -6M149 103l-6 -8M205 107l8 -6M203 102l5 -8" stroke="#2b1c17" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M147 95q9 -7 18 -2M189 93q9 -5 16 2" fill="none" stroke="#5a3422" stroke-width="4" stroke-linecap="round"/>
  <path d="M180 126q8 5 1 9" fill="none" stroke="#e9a184" stroke-width="4" stroke-linecap="round"/>
  <path d="M160 144q18 22 36 -1z" fill="#c22f4c"/><path d="M165 147q14 5 27 0" stroke="#fff" stroke-width="4" fill="none"/>
  <path d="M112 176Q160 200 206 174" fill="none" stroke="#a9c8e6" stroke-width="31" stroke-linecap="round"/><path d="M112 174Q160 198 206 172" fill="none" stroke="#fff" stroke-width="26" stroke-linecap="round"/>
  <path d="M106 74C108 24 142 8 170 10C202 12 222 38 224 72Z" fill="#3b9df2" stroke="#1c6cbb" stroke-width="4"/>${horn(168, 44, .75, '#fff')}
  <path d="M108 76Q166 60 224 74" fill="none" stroke="#a9c8e6" stroke-width="33" stroke-linecap="round"/><path d="M108 74Q166 58 224 72" fill="none" stroke="#fff" stroke-width="28" stroke-linecap="round"/>
  <path d="M160 12C146 -8 146 -26 158 -42C172 -28 178 -8 168 12Z" fill="#fff" stroke="#a9c8e6" stroke-width="3"/><path d="M163 10Q160 -14 159 -30M158 -8l-6 -6M161 -14l7 -7" stroke="#8a6a55" stroke-width="2.5" fill="none"/>
  <g class="braid"><path d="M104 150C70 180 78 214 66 246" fill="none" stroke="#3a1f13" stroke-width="28" stroke-linecap="round"/><path d="M104 150C70 180 78 214 66 246" fill="none" stroke="#5a3422" stroke-width="22" stroke-linecap="round" stroke-dasharray="1 20"/><path d="M50 254l16 -8 16 10 -6 14 -10 -8 -14 8z" fill="#e8304a"/></g>
  ${A.front}</g>`;
}

const person = { a: ayaz, b: aqsha };
const solo = (team, pose) => `<svg viewBox="-10 -50 330 460" class="solo" aria-hidden="true">${person[team](pose)}</svg>`;
const face = team => `<svg viewBox="72 -48 186 226" class="face" aria-hidden="true">${person[team]('cheer')}</svg>`;

function spruce(x, y, s, lit) {
  const balls = lit ? [[-20, -150, '#ffd23f'], [16, -128, '#e8304a'], [-38, -88, '#3aa7ff'], [10, -74, '#ffd23f'], [44, -62, '#ff8fb1'], [-54, -26, '#e8304a'], [-8, -22, '#ff8fb1'], [40, -16, '#3aa7ff']].map(([a, b, c], i) => `<circle class="bulb" style="animation-delay:${-i * .37}s" cx="${a}" cy="${b}" r="8" fill="${c}"/>`).join('') +
    '<path d="M0 -240l8 17 18 2 -13 13 3 18 -16 -9 -16 9 3 -18 -13 -13 18 -2z" fill="#ffd23f"/>' : '';
  return `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-8" width="20" height="26" fill="#5b3420"/>
  <path d="M0 -118L82 0Q0 18 -82 0Z" fill="#12634a"/><path d="M0 -172L64 -58Q0 -42 -64 -58Z" fill="#187a59"/><path d="M0 -222L46 -114Q0 -100 -46 -114Z" fill="#1f9069"/>
  <path d="M0 -222L20 -175Q8 -186 0 -174Q-8 -186 -20 -175ZM-64 -58L-44 -94Q-34 -78 -24 -84Q-30 -62 -64 -58ZM82 0L52 -44Q44 -24 30 -30Q40 -4 82 0Z" fill="#eef7ff"/>${balls}</g>`;
}

function scene() {
  const stars = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${(i * 173) % 360}" r="${1.2 + i % 3 * .8}" fill="#fff" opacity="${.45 + i % 4 * .15}"/>`).join('');
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#152a6e"/><stop offset=".45" stop-color="#3d5fb8"/><stop offset=".72" stop-color="#f08fa6"/><stop offset=".85" stop-color="#ffd0a1"/></linearGradient>
  <linearGradient id="snow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9d7f5"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="#fff6cf"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></radialGradient></defs>
  <rect width="1600" height="900" fill="url(#sky)"/>${stars}
  <circle cx="1330" cy="330" r="130" fill="url(#glow)"/><circle cx="1330" cy="330" r="44" fill="#fff6d8"/>
  <path d="M0 610L170 430L290 540L450 380L640 580L820 440L990 590L1180 400L1330 540L1470 440L1600 560V760H0Z" fill="#7f8fd0"/>
  <path d="M170 430L215 472L186 466L160 486L132 472ZM450 380L510 444L470 432L440 456L396 440ZM820 440L866 482L826 472L782 478ZM1180 400L1230 454L1190 444L1160 462L1128 456ZM1470 440L1512 480L1474 470L1436 474Z" fill="#fff"/>
  <path d="M0 640Q220 570 470 640T960 630T1600 620V900H0Z" fill="#d8e9fb"/>
  <g transform="translate(800 648)"><circle r="150" cy="-20" fill="url(#glow)" opacity=".7"/><path d="M-120 0V-56H120V0Q0 14 -120 0Z" fill="#fffaf0" stroke="#c9a77a" stroke-width="3"/><path d="M-128 -54Q-70 -124 0 -128Q70 -124 128 -54Q0 -40 -128 -54Z" fill="#fff" stroke="#c9a77a" stroke-width="3"/><ellipse cy="-128" rx="26" ry="8" fill="#a34a2a"/>
  <path d="M-120 -44Q0 -30 120 -44V-26Q0 -12 -120 -26Z" fill="#c8233c"/>${[-96, -62, 62, 96].map(x => horn(x, -31 + (120 - Math.abs(x)) * .06, .42, '#ffe9a8')).join('')}
  <rect x="-24" y="-50" width="48" height="58" rx="4" fill="#ffc34d" stroke="#8a3f1b" stroke-width="6"/><path d="M0 -50V8" stroke="#8a3f1b" stroke-width="4"/></g>
  ${spruce(90, 690, 1, 0)}${spruce(480, 655, .5, 0)}${spruce(560, 660, .62, 0)}${spruce(1050, 658, .6, 0)}${spruce(1130, 662, .48, 0)}${spruce(1500, 700, 1.25, 1)}${spruce(210, 690, 1.2, 1)}
  <path d="M0 712Q400 668 800 704T1600 700V900H0Z" fill="url(#snow)"/>`;
}
