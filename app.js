// كل الصفحات بتستخدم الملف ده: المشهد اللي مش في الصفحة بيرجع عنصر فاضي، فمش محتاجين شرط قدام كل سطر
const $ = (s, r = document) => r.querySelector(s) ?? document.createElement('i'), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const motion = document.documentElement.classList.contains('motion'), S = window.SITE;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ph = (p, a, b) => clamp((p - a) / (b - a));           // جزء من المشهد
const io = (x) => x * x * (3 - 2 * x);
const back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const only = (els, i) => els.forEach((e, j) => e.classList.toggle('on', i === j));

/* الرقم والأسعار */
const phoneOk = /^201\d{9}$/.test(S.whatsapp);
const say = (a, text) => { if (phoneOk) a.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(text)}`; };
$$('.wa').forEach((a) => {
  a.textContent = phoneOk ? a.dataset.label : a.classList.contains('small') ? 'واتساب' : 'رقم الواتساب يُضاف هنا';
  if (phoneOk) say(a, a.dataset.text); else a.classList.add('empty');
});
$$('[data-price]').forEach((d) => { d.textContent = S.prices[d.dataset.price] || 'السعر يُضاف هنا'; d.classList.toggle('blank', !S.prices[d.dataset.price]); });
$('.ways').innerHTML = [S.email && `<li><a href="mailto:${S.email}">${S.email}</a></li>`, S.instagram && `<li><a href="https://instagram.com/${S.instagram}" dir="ltr">@${S.instagram}</a></li>`].filter(Boolean).join('');

/* الأسعار: كل اختيار ليه رسالته، والرسالة ظاهرة قبل ما تتبعت */
$$('.menu').forEach((m) => {
  const pick = () => { const o = $('input:checked', m), text = `السلام عليكم، أرغب في ${o.value} بسعر ${S.prices[o.dataset.key]}.`; $('.bub', m).textContent = text; say($('.wa', m), text); };
  m.addEventListener('change', () => { pick(); const b = $('.bub', m); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); }); if ($$('input', m).length) pick();
});

/* شات التواصل: الزائر بيختار، والرسالة بتتكتب لوحدها، وهو اللي بيبعتها من واتساب عنده */
$$('.dm').forEach((d) => {
  const log = $('.log', d), box = $('.dm-in span', d), go = $('.wa', d), pickd = {}; let run = 0;
  const ASK = [['ما نوع نشاطك؟', 'kind', [['مطعم', 'لمطعم'], ['مقهى', 'لمقهى'], ['حلويات', 'لمحل حلويات'], ['متجر', 'لمتجر'], ['عقارات', 'لوحدة عقارية']]], [d.dataset.kind ? 'ما الذي تحتاجه؟' : 'وما الذي تحتاجه؟', 'what', () => pickd.kind === 'لوحدة عقارية' ? [['وحدة واحدة', 'فيديو إعلاني'], ['باقة 5 وحدات', 'باقة فيديوهات لـ5 وحدات عقارية'], ['استفسار فقط', '']] : [['فيديو واحد', 'فيديو إعلاني'], ['باقة 3 فيديوهات', 'باقة 3 فيديوهات'], ['استفسار فقط', '']]]];
  const add = (cls, html) => { log.insertAdjacentHTML('beforeend', `<div class="bub pop ${cls}">${html}</div>`); log.scrollTop = log.scrollHeight; return log.lastElementChild; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const write = async (text) => { const me = ++run; say(go, text); for (let i = 1; i <= text.length && me === run; i++) { box.textContent = text.slice(0, i); await wait(16); } if (me === run) d.classList.add('ready'); };
  const step = async (n) => {
    const dots = add('', '<i></i><i></i><i></i>'); dots.classList.add('dots'); await wait(750); dots.remove();
    if (n === ASK.length) { add('', 'رسالتك جاهزة. اضغط زر الإرسال لنكمل على واتساب.'); return write(pickd.what ? `السلام عليكم، أرغب في ${pickd.what}${pickd.what.includes('عقارية') ? '' : ' ' + pickd.kind}.` : `السلام عليكم، لديّ استفسار عن فيديو إعلاني ${pickd.kind}.`); }
    const [q, key, opts] = ASK[n]; add('', q); const row = add('chips', '');
    row.innerHTML = (typeof opts === 'function' ? opts() : opts).map(([t, v]) => `<button type="button" value="${v}">${t}</button>`).join(''); log.scrollTop = log.scrollHeight;
    row.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; pickd[key] = b.value; row.remove(); add('mine', b.textContent); step(n + 1); });
  };
  const hello = () => { add('', 'أهلاً بك'); if (d.dataset.kind) pickd.kind = d.dataset.kind; step(d.dataset.kind ? 1 : 0); }; // صفحة القسم عارفة النشاط، فبتسأل سؤال واحد
  $('.again', d).addEventListener('click', () => { run++; d.classList.remove('ready'); log.innerHTML = ''; box.textContent = go.dataset.text; say(go, go.dataset.text); hello(); });
  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); hello(); } }, {threshold: .3}).observe(d);
});
const days = Math.ceil((new Date(S.ramadan + 'T00:00') - Date.now()) / 864e5);
if (days > 0) { $('.count b').textContent = days; $('.count').hidden = false; }

/* خيامية: نفس رسمة الفيديو (src/Khayma.jsx) */
const K = {navy: '#17254f', ink: '#0e1530', red: '#b4232c', teal: '#1b8a8f', gold: '#eaa61f', cream: '#f8e9c9'};
const petal = (a, b, w) => `M0 ${-a}C${w * .75} ${-a - (b - a) * .12} ${w} ${-a - (b - a) * .6} 0 ${-b}C${-w} ${-a - (b - a) * .6} ${-w * .75} ${-a - (b - a) * .12} 0 ${-a}Z`;
const star = (n, R, r) => Array.from({length: n * 2}, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, q = i % 2 ? r : R; return `${(q * Math.cos(a)).toFixed(1)},${(q * Math.sin(a)).toFixed(1)}`; }).join(' ');
const ring = (a, b, w, fills, inner, seam, off = 0) => `<g filter="url(#lift)">${Array.from({length: 16}, (_, i) => `<g transform="rotate(${off + i * 22.5})"><path d="${petal(a, b, w)}" fill="${fills[i % 2]}"/><path d="${petal(a + (b - a) * .09, b - (b - a) * .11, w * .78)}" fill="none" stroke="${seam}" stroke-width="3.4" stroke-dasharray="11 8"/><path d="${petal(a + (b - a) * .24, b - (b - a) * .34, w * .44)}" fill="${inner}"/></g>`).join('')}</g>`;
const starG = (R, r, fill, seam, t = 0) => `<g transform="rotate(${t})" filter="url(#lift)"><polygon points="${star(8, R, r)}" fill="${fill}"/><polygon points="${star(8, R * .9, r * .9)}" fill="none" stroke="${seam}" stroke-width="3.4" stroke-dasharray="11 8"/></g>`;
const svg = (x) => `<svg viewBox="-700 -700 1400 1400">${x}</svg>`;
$('.m-ring').innerHTML = svg(ring(330, 690, 92, [K.red, K.gold], K.navy, K.cream) + ring(300, 560, 78, [K.teal, K.cream], K.red, K.ink, 11.25));
$('.m-star').innerHTML = svg(`<circle r="470" fill="${K.navy}" filter="url(#lift)"/><circle r="452" fill="none" stroke="${K.gold}" stroke-width="9"/><circle r="436" fill="none" stroke="${K.cream}" stroke-width="3.4" stroke-dasharray="11 8"/>` + starG(424, 330, K.red, K.cream) + starG(330, 256, K.gold, K.ink, 22.5) + `<circle r="222" fill="${K.cream}" filter="url(#lift)"/><circle r="205" fill="none" stroke="${K.red}" stroke-width="3.4" stroke-dasharray="11 8"/>`);
$('.field').style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180"><g transform="translate(90 90)"><polygon points="${star(8, 46, 29)}" fill="${K.teal}"/><polygon points="${star(8, 27, 14)}" fill="${K.gold}"/><circle r="7" fill="${K.red}"/></g>${[[0, 0], [180, 0], [0, 180], [180, 180]].map(([x, y]) => `<g transform="translate(${x} ${y})"><polygon points="${star(4, 50, 17)}" fill="${K.red}"/><polygon points="${star(4, 27, 9)}" fill="${K.cream}"/></g>`).join('')}<path d="M90 0V32M90 148V180M0 90H32M148 90H180" stroke="${K.cream}" stroke-width="3" stroke-dasharray="9 7" opacity=".6"/></svg>`)}")`;
const SW = ['nest', 'bak-a', 'pile', 'bak-b'];
$('.m-sweets').innerHTML = [...SW, ...SW].map((n) => `<img src="i/${n}.webp" alt="">`).join('');

/* فتافيت البرجر */
const rnd = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5; return x - Math.floor(x); };
$('.crumbs').innerHTML = Array.from({length: 26}, (_, i) => `<i style="width:${6 + rnd(i) * 12}px;height:${5 + rnd(i + 50) * 7}px;background:${['#fff4e6', '#ffc72c', '#7bb83a', '#5c2410'][i % 4]}"></i>`).join('');

/* عمارة فيديو الإيجار */
const facade = $('.facade'), D = '#1c0d3f';
const TALES = [
  `<circle cx="105" cy="88" r="22"/><path d="M70 190Q72 120 105 116Q138 120 140 190Z"/><path d="M80 140L48 96M130 140L164 96" stroke="${D}" stroke-width="13" stroke-linecap="round"/>`,
  `<rect x="24" y="96" width="78" height="54" rx="5"/><rect x="30" y="102" width="66" height="42" fill="#7fd6ff"/><path d="M60 150H66V166H82V172H44V166H60Z"/><circle cx="160" cy="120" r="19"/><path d="M132 190Q134 142 160 142T190 190Z"/>`,
  `<path d="M60 190Q58 146 92 146T128 190Z"/><circle cx="92" cy="130" r="20"/><path d="M76 118L78 98L92 112ZM108 118L106 98L92 112Z"/><path d="M126 186Q170 178 162 138" fill="none" stroke="${D}" stroke-width="9" stroke-linecap="round"/>`,
  `<path d="M102 0H108V44H102ZM72 74Q76 42 105 42T138 74ZM30 162H180V176H30Z"/><circle cx="66" cy="128" r="18"/><circle cx="144" cy="128" r="18"/><path d="M44 166Q46 146 66 146T88 166ZM122 166Q124 146 144 146T166 166Z"/>`,
  `<path d="M80 190V120H130V190ZM105 124C60 118 58 70 96 74C88 40 130 38 122 74C160 66 156 118 105 124Z"/>`,
];
const build = () => {
  const w = facade.clientWidth, h = facade.clientHeight, cw = w < 860 ? 118 : 178, ch = cw * 1.1, cols = Math.ceil(w / cw), rows = Math.ceil((h - 150) / ch), s = cw / 300;
  facade.innerHTML = `<rect y="150" width="${w}" height="${h}" fill="#a83f69"/><rect y="138" width="${w}" height="16" fill="#fff1d6"/>` + Array.from({length: cols * rows}, (_, i) => {
    const c = i % cols, r = Math.floor(i / cols), k = Math.floor(rnd(i) * 5);
    return `<g transform="translate(${c * cw} ${170 + r * ch}) scale(${s})"><rect x="31" y="46" width="238" height="218" fill="#fff1d6"/><rect x="45" y="60" width="210" height="190" fill="${D}"/><g class="w" data-r="${(rows - r + rnd(i + 9) * 3) / (rows + 3)}"><rect x="45" y="60" width="210" height="190" fill="${i % 3 ? '#ffd65c' : '#ff9f45'}"/><g transform="translate(45 60)" fill="${D}">${TALES[k]}</g></g><path d="M150 60V250" stroke="#fff1d6" stroke-width="7"/>${rnd(i + 70) > .5 ? `<path d="M20 272H280V284H20ZM20 326H280V334H20Z" fill="#fff1d6"/><path d="${Array.from({length: 12}, (_, j) => `M${30 + j * 22} 284V326`).join('')}" stroke="#fff1d6" stroke-width="6"/>` : ''}</g>`;
  }).join('');
};
build();
let lampEls = $$('.w', facade); const lamps = () => lampEls;
let W = innerWidth; addEventListener('resize', () => { if (innerWidth !== W) { W = innerWidth; build(); lampEls = $$('.w', facade); if (motion) measure(); } });

/* الحيطة. عينة جديدة = اسم صورة جديد هنا. null = مكان فاضي لمحل العميل */
const WALL = [['s-r3', 's-m4', 's-c3', null, 's-s4', 's-j4', 's-b2', 's-y3', 's-c2', 's-r4', 's-m2'], ['s-j1', 's-b5', 's-maquette', 's-c4', 's-r2', 's-m1', null, 's-s5', 's-j3', 's-b3', 's-y1', 's-c1']];
$$('.row').forEach((r, i) => { const one = WALL[i].map((n) => n ? `<img loading="lazy" decoding="async" src="i/${n}.webp" alt="">` : '<a class="slot" href="#contact">مكان إعلانك</a>').join(''); r.innerHTML = motion ? one + one : one; });

$('.wave').innerHTML = Array.from({length: 34}, (_, i) => `<i style="--h:${22 + 78 * Math.abs(Math.sin(i * .55) * Math.cos(i * .21))};--d:${(rnd(i) * 2).toFixed(2)}"></i>`).join('');

/* المشغّل: الفيديو نضيف طول ما هو شغال. دوسة توقفه وتظهر أدوات التحريك، ودوسة تكمّله وتخفيها */
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const ICON = {play: '<path d="M7 4l14 8-14 8z"/>', mute: '<path d="M3 9v6h4l6 5V4L7 9zM16 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />', full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" class="o"/>'};
function player(box, v) {
  if (box.classList.contains('pl')) return; box.classList.add('pl'); v.controls = false; v.tabIndex = 0; v.setAttribute('aria-label', 'فيديو: اضغط للإيقاف أو المتابعة');
  const btn = (n, t) => `<button type="button" data-do="${n}" aria-label="${t}"><svg viewBox="0 0 24 24">${ICON[n]}</svg></button>`;
  box.insertAdjacentHTML('beforeend', `<div class="bar-pl">${btn('play', 'متابعة')}<input type="range" min="0" max="1000" value="0" aria-label="موضع الفيديو"><output>0:00</output>${btn('mute', 'كتم الصوت')}${btn('full', 'ملء الشاشة')}</div>`);
  const bar = $('.bar-pl', box), seek = $('input', bar), out = $('output', bar), toggle = () => v.paused ? v.play().catch(() => {}) : v.pause();
  const show = () => { const d = v.duration || 0; if (d) seek.value = v.currentTime / d * 1000; seek.style.setProperty('--p', seek.value / 10 + '%'); out.textContent = `${mmss(v.currentTime)} / ${mmss(d)}`; };
  v.addEventListener('click', toggle); v.addEventListener('pause', () => { show(); box.classList.add('held'); }); v.addEventListener('play', () => box.classList.remove('held')); v.addEventListener('seeked', show); v.addEventListener('loadedmetadata', show);
  v.addEventListener('volumechange', () => box.classList.toggle('mute', v.muted));
  seek.addEventListener('input', () => { if (v.duration) { v.currentTime = seek.value / 1000 * v.duration; show(); } });
  bar.addEventListener('click', (e) => {
    const n = e.target.closest('button')?.dataset.do;
    if (n === 'play') { toggle(); v.focus(); } else if (n === 'mute') v.muted = !v.muted;
    else if (n === 'full') document.fullscreenElement ? document.exitFullscreen() : box.requestFullscreen ? box.requestFullscreen() : v.webkitEnterFullscreen?.();
  });
  v.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } else if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); v.currentTime = clamp(v.currentTime + (e.key === 'ArrowRight' ? 5 : -5), 0, v.duration || 0); } });
}

/* الفيديوهات: لوب صامت وهو قدامك، والكامل بالصوت لما تدوس */
const loops = new IntersectionObserver((es) => es.forEach(({target: v, isIntersecting: on}) => {
  if (v.dataset.live) { if (!on) v.pause(); return; }
  if (!on) return v.pause();
  if (!motion) return;
  if (!v.src) v.src = v.dataset.loop + '.mp4';
  v.play().catch(() => {});
}), {rootMargin: '80px'});
const vids = $$('video[data-loop]'); vids.forEach((v) => loops.observe(v));
const full = (v, src) => {
  vids.forEach((o) => { if (o.dataset.live && o !== v) o.pause(); });
  v.dataset.live = 1; v.poster = v.dataset.poster; v.src = src; v.loop = false; v.muted = false; player(v.closest('.phone'), v);
  v.closest('.phone').classList.add('live'); v.play().catch(() => {});
};
$$('.play').forEach((b) => b.addEventListener('click', () => { const v = $('video', b.parentElement); full(v, v.dataset.full); v.focus(); }));
$$('.swap').forEach((b) => b.addEventListener('click', () => {
  const v = $('video', b.closest('.case')), quiet = !b.dataset.quiet;
  full(v, quiet ? v.dataset.quiet : v.dataset.full);
  b.dataset.first ??= b.textContent; b.dataset.quiet = quiet ? 1 : ''; b.textContent = quiet ? b.dataset.back : b.dataset.first;
}));
new IntersectionObserver((es, o) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('on'); o.disconnect(); } }), {threshold: .5}).observe($('.ads'));

/* فيديو عمر: بيشتغل بالصوت لما تدوس، بالعرض على اللاب وبالطول على الموبايل، ولما يخلص يرجع الغلاف */
$$('.intro').forEach((f) => {
  const v = $('video', f), b = $('button', f);
  b.addEventListener('click', () => { v.src ||= innerWidth < 860 ? v.dataset.tall : v.dataset.wide; player(f, v); f.classList.add('live'); v.play().catch(() => {}); v.focus(); });
  v.addEventListener('ended', () => { if (document.fullscreenElement) document.exitFullscreen(); f.classList.remove('live'); v.currentTime = 0; });
  new IntersectionObserver(([x]) => { if (!x.isIntersecting) v.pause(); }).observe(f);
});

/* المشاهد: كل واحد بياخد p من 0 لـ 1 */
const wide = () => innerWidth >= 860;
const el = {
  mk: ['photo', 'cut', 'burger', 'price', 'video'].map((n) => $('.mk-' + n)), mkS: $$('.make li'),
  lay: $$('.stack img'), stack: $('.stack'), crumbs: $$('.crumbs i'), bCards: $$('.burger article'), dots: $$('.dots i'), word: $('.bg-word'), sh: $('.shadow'),
  ring: $('.m-ring'), star: $('.m-star'), sw: $$('.m-sweets img'), plate: $('.m-plate b'), medal: $('.medal'), sCards: $$('.sweets article'), field: $('.field'),
  L: $('.leaf.l'), R: $('.leaf.r'), room: $('.room'), glow: $('.glow'), dCards: $$('.door article'), tags: $$('.tag'),
  msgs: $$('.m'), arc: $('.arc'), hours: $('.clock b'), hS: $$('.how li'),
};
/* الفنجان والمترو والنشرة: نفس رسم الفيديوهات (src/Finjan.jsx وMetro.jsx وWeather.jsx) */
const spark = (r, c = '#e0a243') => `<path d="M0 ${-r}Q${r * .14} ${-r * .14} ${r} 0Q${r * .14} ${r * .14} 0 ${r}Q${-r * .14} ${r * .14} ${-r} 0Q${-r * .14} ${-r * .14} 0 ${-r}Z" fill="${c}"/>`;
const eye = '<path d="M-60 0Q0 -54 60 0Q0 54 -60 0Z" fill="#f7e8c9"/><circle r="22" fill="#0f4a3a"/><circle r="10" fill="#061d17"/>', moon = '<path d="M24 -44A50 50 0 1 0 24 44A38 38 0 1 1 24 -44Z" fill="#e0a243"/>';
$('.f-wheel').innerHTML = `<svg viewBox="-570 -570 1140 1140"><circle r="558" fill="#0f4a3a" stroke="#e0a243" stroke-width="6"/><circle r="408" fill="#0a2f26" stroke="#e0a243" stroke-width="6"/>${Array.from({length: 48}, (_, i) => `<path d="M0 -558V${i % 4 ? -542 : -528}" stroke="#e0a243" stroke-width="5" transform="rotate(${i * 7.5})"/>`).join('')}${[eye, spark(46), moon, spark(46, '#cf3b2b'), eye, spark(46), moon, spark(46, '#cf3b2b')].map((x, i) => `<g transform="rotate(${i * 45}) translate(0 -480)">${x}</g>`).join('')}</svg>`;
$('.f-stars').innerHTML = `<svg width="100%" height="100%">${Array.from({length: 40}, (_, i) => `<svg x="${(rnd(i) * 100).toFixed(1)}%" y="${(rnd(i + 60) * 100).toFixed(1)}%" overflow="visible" opacity="${(.25 + rnd(i + 20) * .5).toFixed(2)}">${spark(4 + rnd(i + 90) * 10)}</svg>`).join('')}</svg>`;
$('.f-signs').innerHTML = `<defs><radialGradient id="bun"><stop offset="0" stop-color="#6b3a1c"/><stop offset=".62" stop-color="#3a1c0c"/><stop offset="1" stop-color="#3a1c0c" stop-opacity="0"/></radialGradient></defs><circle r="312" fill="url(#bun)" opacity=".9"/>${Array.from({length: 22}, (_, i) => { const a = rnd(i + 5) * 6.28, q = 200 + rnd(i + 44) * 80; return `<circle cx="${q * Math.cos(a)}" cy="${q * Math.sin(a)}" r="${3 + rnd(i) * 9}" fill="#b9824a" opacity="${.25 + rnd(i + 7) * .35}"/>`; }).join('')}<g class="sg"><path d="M0 -125A125 125 0 1 1 -1 -125ZM0 -72V0L-54 34M0 -156V-140M0 140V156M-156 0H-140M140 0H156M-96 -116L-132 -150M96 -116L132 -150"/></g><g class="sg">${[[-30, -106], [40, 0], [-14, 106]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.95)" d="M-130 30V2Q-130 -14 -104 -18L-70 -56H46L84 -18Q124 -14 128 8V30ZM-94 34a20 20 0 1 0 40 0a20 20 0 1 0 -40 0M56 34a20 20 0 1 0 40 0a20 20 0 1 0 -40 0"/>`).join('')}</g><g class="sg"><path d="M-42 -122H42Q66 -122 66 -98V98Q66 122 42 122H-42Q-66 122 -66 98V-98Q-66 -122 -42 -122ZM-18 96H18M-106 -70Q-138 0 -106 70M106 -70Q138 0 106 70M-140 -100Q-190 0 -140 100M140 -100Q190 0 140 100"/></g>`;
const ROAD = [[540, 2640], [240, 2050], [840, 1400], [260, 750], [780, 160]], WAY = `M540 2640${[0, 1, 2, 3].map((i) => { const [x1, y1] = ROAD[i], [x2, y2] = ROAD[i + 1], d = Math.abs(x2 - x1), m = y1 - (y1 - y2 - d) / 2; return `V${m}L${x2} ${m - d}V${y2}`; }).join('')}`;
$('.w-map').innerHTML = `<path d="M-600 1500C200 1300 500 1900 1100 1650S1700 1100 2200 1250V1420C1700 1290 1500 1800 1100 1850S200 1500 -600 1710Z" fill="#a9d8ef"/>${[['M-900 2300H420L900 1820V1000L1500 400', '#ffc61a'], ['M1900 2500H1400L700 1800H-900', '#1157d6'], ['M-900 1150H380L1000 1770H2000', '#0d9a63'], ['M120 -300V380L700 960H2000', '#ffc61a'], ['M-900 500H-300L240 -40H2000', '#1157d6']].map(([d, c]) => `<path d="${d}" stroke="${c}" stroke-width="34" opacity=".5"/>`).join('')}<path d="${WAY}" stroke="#15151f" stroke-width="72"/><path d="${WAY}" stroke="#d9d3c2" stroke-width="48"/>`;
$('.w-line').innerHTML = `<path d="${WAY}" pathLength="100" stroke="#e8362c" stroke-width="48" stroke-dasharray="100" stroke-dashoffset="100"/>${ROAD.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="62" fill="#fffdf7" stroke="#15151f" stroke-width="20"/><circle class="st" cx="${x}" cy="${y}" r="30" fill="${['#15151f', '#e8362c', '#1157d6', '#0d9a63', '#e8362c'][i]}"/>`).join('')}`;
const gx = ([lon, lat]) => `${((lon - 24.6) * 78 + 60).toFixed(0)} ${((31.9 - lat) * 90 + 40).toFixed(0)}`, gp = (a) => 'M' + a.map(gx).join('L');
$('.map svg').innerHTML = `<path class="eg" d="${gp([[25, 31.6], [26, 31.45], [27.5, 31.2], [29, 30.85], [29.9, 31.2], [30.9, 31.55], [32.2, 31.25], [33.6, 31.1], [34.25, 31.3], [34.9, 29.5], [34.5, 28.3], [34.2, 27.75], [33.5, 28.3], [32.75, 29.5], [32.55, 29.95], [32.7, 29.1], [33.5, 27.8], [33.9, 26.9], [34.5, 25.6], [35.5, 24.1], [35.6, 23.2], [36.9, 22], [25, 22]])}Z"/><path class="nl" d="${gp([[31.3, 22], [32.9, 24.1], [32.6, 25.6], [32.75, 26.2], [31.7, 26.6], [31.1, 27.3], [30.75, 28.4], [31.25, 29.9], [31.2, 30.2]])}${gp([[31.2, 30.2], [30.4, 31.35]])}${gp([[31.2, 30.2], [31.8, 31.4]])}"/>`;
const nu = {
  zoom: $('.f-zoom'), wheel: $('.f-wheel'), sg: $$('.sg'), latte: $('.f-latte'), fC: $$('.finjan article'),
  world: $('.world'), line: $('.w-line path'), st: $$('.st'), shoe: $('.w-shoe'), mC: $$('.metro article'),
  hot: $('.hot'), map: $('.map'), city: $$('.map b'), num: $$('.map i'), jk: $('.j-main'), jt: $$('.j-tag'), wC: $$('.weather article'),
}, COLD = nu.num.map((n) => +n.textContent), HOPS = [.18, .38, .58, .78];
const LAND = [.3, .46, .62, .78], NAMES = ['عش البلبل', 'بقلاوة', 'جلاش', 'بالفستق'];
const scenes = {
  make(p) {
    const [photo, cut, burger, price, video] = el.mk, c = ph(p, .2, .36), off = io(ph(p, .36, .5)), pr = ph(p, .56, .68), v = ph(p, .8, .86);
    cut.style.opacity = c > 0 && off < 1 ? 1 - off : 0; cut.style.clipPath = `inset(0 0 0 ${100 - c * 100}%)`;
    photo.style.transform = `translateY(${off * 105}%) rotate(${off * 9}deg)`;
    burger.style.transform = `translateY(${pr * 22}%) scale(${1 + .06 * Math.sin(off * Math.PI)})`;
    price.style.opacity = pr > 0 ? 1 : 0; price.style.transform = `scale(${pr > 0 ? .3 + .7 * back(pr) : 0})`;
    video.style.opacity = v;
    only(el.mkS, p < .2 ? 0 : p < .54 ? 1 : p < .8 ? 2 : 3);
  },
  burger(p) {
    const H = el.stack.clientHeight, last = LAND[3];
    let hit = 0;
    el.lay.forEach((im, i) => {
      const k = ph(p, LAND[i] - .15, LAND[i]), e = k * k * (3 - 2 * k), wait = 1 - ph(p, 0, LAND[i] - .15);
      const lift = [.1, .28, .5, .74][i] * H * (wide() ? .74 : .62), side = i % 2 ? 1 : -1, bob = Math.sin(p * 30 + i * 1.7) * 5 * (1 - e);
      im.style.transform = `translate(${side * 7 * (1 - e)}%,${(i ? -lift : lift * .6) * (1 - e) - (i ? Math.sin(e * Math.PI) * H * .2 : 0) + bob}px) rotate(${side * (7 + 4 * wait) * (1 - e) + (i ? side * 360 * e : 0)}deg)`;
      const d = p - LAND[i]; if (d > 0) hit = Math.max(hit, Math.exp(-d * 55));
    });
    el.stack.style.transform = `scale(${1 + .05 * hit},${1 - .06 * hit})`; el.stack.style.transformOrigin = '50% 100%';
    el.sh.style.opacity = .4 + .6 * ph(p, .1, .3);
    const b = ph(p, last, .98);
    el.crumbs.forEach((c, i) => { const a = -Math.PI * rnd(i + 11), r = H * (.5 + rnd(i + 31) * .7); c.style.transform = `translate(${Math.cos(a) * r * b * 1.4}px,${Math.sin(a) * r * b + H * 1.1 * b * b}px) rotate(${b * 500}deg)`; c.style.opacity = b > 0 && b < 1 ? 1 - b ** 4 : 0; });
    el.word.style.transform = `translateX(${(p - .5) * 24}%)`;
    const n = LAND.filter((l) => p >= l - .1).length;
    only(el.bCards, p >= last + .08 ? 5 : n); el.dots.forEach((d, i) => d.classList.toggle('on', p >= LAND[i]));
  },
  sweets(p) {
    const s = el.medal.clientWidth, shut = io(ph(p, .74, .92)), turn = p * 230 + shut * 90;
    el.ring.style.transform = `rotate(${turn * .5}deg) scale(${(.72 + .28 * io(ph(p, 0, .22))) * (1 - .2 * shut)})`;
    el.star.style.transform = `rotate(${turn}deg)`;
    el.field.style.transform = `rotate(${p * 5}deg)`;
    let now = -1;
    el.sw.forEach((im, i) => {
      const a = .14 + i * .066, k = ph(p, a, a + .13), e = 1 - (1 - k) ** 3; if (k > .5) now = i;
      const ang = (turn + i * 45 - 90) * Math.PI / 180 - (1 - e) * 1.5, r = s * (.262 - .055 * shut + (1 - e) * .8);
      im.style.transform = `translate(${Math.cos(ang) * r}px,${Math.sin(ang) * r}px) rotate(${(1 - e) * 300}deg) scale(${k ? 1 + (1 - e) * .5 : 0})`;
    });
    el.medal.style.transform = `scale(${1 + .1 * shut})`;
    const t = shut > .4 ? '420\nجنيه' : now < 0 ? '' : NAMES[now % 4]; if (el.plate.textContent !== t) el.plate.textContent = t;
    only(el.sCards, p < .16 ? 0 : p < .72 ? 1 : 2);
  },
  door(p) {
    const o = io(ph(p, .16, .62)), z = io(ph(p, .2, .72));
    el.L.style.transform = `rotateY(${96 * o}deg)`; el.R.style.transform = `rotateY(${-96 * o}deg)`;
    el.L.style.visibility = el.R.style.visibility = o > .98 ? 'hidden' : 'visible';
    el.room.style.transform = `scale(${1.5 - .5 * z})`; el.room.style.filter = o < 1 ? `brightness(${1.7 - .7 * o})` : '';
    el.glow.style.opacity = ph(p, .06, .16) * (1 - ph(o, .02, .2));
    only(el.dCards, p < .24 ? 0 : p > .56 ? 1 : -1);
    el.tags.forEach((t, i) => t.classList.toggle('on', p > .7 + i * .07));
  },
  finjan(p) {
    const zin = io(ph(p, .1, .24)), out = io(ph(p, .74, .84)), up = ph(p, .78, .95);
    nu.zoom.style.transform = `scale(${1 + .3 * zin - .34 * out})`; nu.wheel.style.transform = `rotate(${p * 150}deg)`;
    nu.sg.forEach((g, i) => { const a = [.18, .4, .57][i], z = [.4, .57, .76][i]; g.style.opacity = p >= a && p < z ? 1 : 0; g.style.strokeDashoffset = 1000 * (1 - ph(p, a, a + .1)); });
    nu.latte.style.transform = `translateY(${(1 - back(up)) * 46}%) scale(${.35 + .65 * up})`; nu.latte.style.opacity = ph(up, 0, .12);
    only(nu.fC, p < .16 ? 0 : p < .4 ? 1 : p < .57 ? 2 : p < .76 ? 3 : 4);
  },
  metro(p) {
    let [x, y] = ROAD[0], air = 0, at = 0, run = 0;
    HOPS.forEach((h, i) => { const k = io(ph(p, h - .1, h)), a = ROAD[i], b = ROAD[i + 1]; if (p > h - .1) { x = a[0] + (b[0] - a[0]) * k; y = a[1] + (b[1] - a[1]) * k; air = Math.sin(k * Math.PI); } if (p >= h) at = i + 1; run += 25 * k; });
    const s = nu.world.clientWidth / 1080, cx = 540 + (x - 540) * .8;
    nu.world.style.transform = `translate(${(540 - cx) * s}px,${-y * s}px)`; nu.line.style.strokeDashoffset = 100 - run; nu.st.forEach((c, i) => { c.style.opacity = i <= at ? 1 : 0; });
    nu.shoe.style.transform = `translate(${x * s}px,${(y - 230 * air) * s}px) translate(-50%,-86%) rotate(${-8 + 22 * Math.sin(air * Math.PI) * (at % 2 ? -1 : 1)}deg)`;
    only(nu.mC, p > .9 ? 5 : p < .12 ? 0 : HOPS.filter((h) => p >= h - .05).length);
  },
  weather(p) {
    const cold = io(ph(p, .02, .26)), drop = ph(p, .36, .5), hot = io(ph(p, .46, .62)), near = io(ph(p, .68, .84));
    nu.num.forEach((n, i) => { const v = Math.round(24 - (24 - COLD[i]) * cold + (24 - COLD[i]) * hot) + '°'; if (n.textContent !== v) n.textContent = v; });
    nu.hot.style.transform = `scale(${hot})`; nu.map.classList.toggle('warm', hot > .4); nu.map.style.opacity = 1 - near;
    nu.jk.style.opacity = ph(drop, 0, .3); nu.jk.style.transform = `translate(-50%,-50%) scale(${(2.4 - 1.4 * drop * drop) * (.82 + .24 * near)}) rotate(${2 * Math.sin(p * 20)}deg)`;
    nu.jt.forEach((t, i) => t.classList.toggle('on', p > .84 + i * .05)); only(nu.wC, p < .4 ? 0 : p < .72 ? 1 : 2);
  },
  how(p) {
    const n = Math.floor(ph(p, .02, .92) * 7.99);
    el.msgs.forEach((m, i) => m.classList.toggle('on', i < Math.max(1, n)));
    const h = Math.round(24 * ph(p, .3, .56)); el.hours.textContent = h; el.arc.style.strokeDashoffset = 100 - h / .24;
    only(el.hS, p < .22 ? 0 : p < .44 ? 1 : p < .62 ? 2 : 3);
  },
};
if (!motion) { nu.sg.slice(0, 1).forEach((g) => { g.style.opacity = 1; }); nu.latte.style.display = 'none'; nu.line.style.strokeDashoffset = 0; }
if (!motion) { el.plate.textContent = '420\nجنيه'; el.hours.textContent = 24; el.sw.forEach((im, i) => { const a = (i * 45 - 90) * Math.PI / 180; im.style.transform = `translate(${Math.cos(a) * 158}%,${Math.sin(a) * 200}%)`; }); }

/* اللمس: السحبة الواحدة، صغيرة أو كبيرة، خطوة واحدة. المشهد شاشة واحدة، والـ snap في style.css بيوقف أي سكرول سريع عنده */
const stepping = motion && matchMedia('(hover: none) and (pointer: coarse)').matches;
const STOPS = {finjan: [.05, .32, .5, .66, 1], metro: [.04, .22, .42, .62, .82, 1], weather: [.3, .56, 1], make: [.08, .53, .76, 1], burger: [.04, .32, .48, .64, .82, 1], sweets: [.12, .7, 1], door: [.14, 1], how: [.2, .42, .6, 1]};
const MS = {finjan: 1300, metro: 1000, weather: 1700, make: 1100, burger: 950, sweets: 2600, door: 2400, how: 1300};
const steppers = [];
const goTo = (top) => scrollTo({top, behavior: 'smooth'});
function stepper(e) {
  const name = e.dataset.scene, stops = STOPS[name], pin = $('.pin', e), run = scenes[name], o = {e, i: 0, p: 0};
  pin.insertAdjacentHTML('beforeend', `<div class="stepper"><span aria-hidden="true">${stops.map(() => '<i></i>').join('')}</span><button type="button">تخطّي</button></div>`);
  const pips = $$('.stepper i', pin); let raf, since = 0;
  const top = () => e.getBoundingClientRect().top + scrollY;
  const leave = (d) => {
    if (d > 0) return goTo(top() + e.offsetHeight);
    const prev = e.previousElementSibling; goTo(prev?.matches('.scene') ? top() - prev.offsetHeight : top() - innerHeight);
  };
  o.play = (i, ms = MS[name]) => {
    cancelAnimationFrame(raf); const from = o.p, t0 = since = performance.now(); o.i = i; pips.forEach((x, j) => x.classList.toggle('on', j <= i));
    const tick = (t) => { const k = ms ? clamp((t - t0) / ms) : 1; run(o.p = from + (stops[i] - from) * (k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2)); if (k < 1) raf = requestAnimationFrame(tick); };
    tick(t0);
  };
  const move = (d) => {
    if (!set) return goTo(top());                                             // المشهد كان لسه داخل: يتظبط الأول من غير ما ياكل خطوة
    if (performance.now() - since < MS[name] * .55) return;                  // سحبة ورا سحبة ماتاكلش خطوة
    const i = o.i + d; if (i < 0 || i >= stops.length) leave(d); else o.play(i);
  };
  let y0 = null, x0 = 0, done = false, set = true;
  pin.addEventListener('touchstart', (t) => { y0 = t.touches.length > 1 ? null : t.touches[0].clientY; x0 = t.touches[0].clientX; done = false; set = Math.abs(top() - scrollY) <= 8; }, {passive: true});
  pin.addEventListener('touchmove', (t) => {
    if (y0 == null || t.touches.length > 1) return; if (t.cancelable) t.preventDefault();
    const dy = y0 - t.touches[0].clientY; if (!done && Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(x0 - t.touches[0].clientX)) { done = true; move(dy > 0 ? 1 : -1); }
  }, {passive: false});
  $('.stepper button', pin).addEventListener('click', () => leave(1));
  new IntersectionObserver(([x]) => { if (!x.isIntersecting && x.boundingClientRect.top > 0) o.play(0, 0); }).observe(e); // رجع فوق المشهد: يبدأ من الأول
  o.play(0, 0); return o;
}
if (stepping) { document.documentElement.classList.add('steps-on'); $$('.scene').forEach((e) => steppers.push(stepper(e))); }

/* محرّك واحد للسكرول: transform بس، واللي قدامك بس */
let list = [], pars = [], rows = [], rentBox;
const box = (e) => { const r = e.getBoundingClientRect(); return {top: r.top + scrollY, h: e.offsetHeight}; };
function measure() {
  list = stepping ? [] : $$('.scene').map((e) => ({...box(e), pin: $('.pin', e).offsetHeight, run: scenes[e.dataset.scene], p: list.find((o) => o.e === e)?.p ?? null, e}));
  pars = $$('[data-par]').map((e) => { e.style.transform = ''; return {...box(e), e, k: +e.dataset.par, s: +e.dataset.spin || 0}; });
  if (ball) ball.fit();
  rows = $$('.row').map((e) => ({...box(e.parentElement), e, d: +e.dataset.dir})); rentBox = box($('.c-rent'));
}
/* الكرة: بتنزل من اللوجو على الخط، تجري مع السكرول والخطوط بتطول مع السرعة، وفي آخر الصفحة تخبط زرار التواصل */
const ball = $$('.run').map((run) => {
  const nav = $('.nav'), im = $('img', run), lines = $('b', run), bars = $$('i', run), btn = $('.wa.small', nav), DROP = 260; let a, last = scrollY, v = 0, side = 1, want = 1, key;
  const mid = (e) => { const r = e.getBoundingClientRect(), n = nav.getBoundingClientRect(); return [r.left + r.width / 2 - n.left, r.top + r.height / 2 - n.top, r.width]; };
  return {
    fit() { btn.style.transform = ''; const [lx, ly, w] = mid($('.mark circle', nav)), [tx, ty, tw] = mid($('.track', nav)); a = {lx, ly, w, y0: ty - 5, bx: tx - tw / 2 + 13}; key = null; },
    to(y, max) {
      v += (clamp(Math.abs(y - last) / 60) - v) * .18; if (v < .004) v = 0;
      if (Math.abs(y - last) > .5) want = y > last ? 1 : -1; last = y;                   // الخطوط دايماً ورا الكرة: نازل = يمينها، طالع = شمالها
      side += (want - side) * .16; if (Math.abs(want - side) < .01) side = want;
      const k = y + '|' + v + '|' + max + '|' + side; if (k === key) return; key = k;
      const j = clamp(y / DROP), q = ph(y, DROP, max - 60), hit = ph(y, max - 60, max - 4), x0 = a.lx - 6;
      nav.classList.toggle('hop', y > 2);
      const x = j < 1 ? a.lx - 6 * j : x0 + (a.bx - x0) * q, yy = j < 1 ? a.ly + (a.y0 - a.ly) * j * j - 12 * Math.sin(j * Math.PI) : a.y0 - 7 * hit;
      const s = a.w / 26 * (1 - j) + j, st = j < 1 ? .16 * Math.sin(j * Math.PI * 2) : -.12 * v + .2 * hit;
      run.style.transform = `translate(${x}px,${yy}px)`; im.style.transform = `scale(${s * (1 - st)},${s * (1 + st)})`; lines.style.transform = `scaleX(${side})`;
      bars.forEach((b, i) => { b.style.transform = `scaleX(${(1 + v * [2.4, 3.4, 1.8][i]) * clamp(j * 2 - 1) * (1 - .6 * hit)})`; });
      btn.style.transform = hit ? `translateY(${-5 * hit}px) rotate(${3 * hit}deg)` : '';
    },
  };
})[0];

/* كرة الاسم لعبة: تتمسك وتترمي وتتزق بالماوس، وتخبط في حدود الشاشة، وبعد ما تسيبها ترجع مكان الـo والخطوط وراها عكس اتجاهها */
$$('.pill .o,.shape .o').forEach((hole) => {
  const pill = hole.parentElement, im = $('img', hole), REST = 3000, BIG = 46, goal = () => clamp(hole.offsetWidth * .8, BIG, 84);
  const toy = document.createElement('div'); toy.className = 'toy'; toy.setAttribute('aria-hidden', 'true'); toy.innerHTML = '<b><i></i><i></i><i></i></b><img src="i/dot.webp" alt="" draggable="false">'; document.body.append(toy);
  const ball = $('img', toy), lines = $('b', toy); let on = false, x, y, vx = 0, vy = 0, size, hold = null, touched = 0, home = false, sq = 0, sa = 0, t0, sy, lineK = 0, px, py, pt = 0;
  const spot = () => { const r = hole.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width]; };
  const wake = () => { touched = performance.now(); home = false; if (on) return; const r = im.getBoundingClientRect(); on = true; x = r.left + r.width / 2; y = r.top + r.height / 2; size = r.width; vx = vy = lineK = 0; sy = scrollY; t0 = touched; pill.classList.add('out'); toy.classList.add('on'); requestAnimationFrame(tick); };
  const bump = (v, a) => { if (Math.abs(v) > 160) { sq = Math.min(.38, Math.abs(v) / 3200); sa = a; } };
  function tick(t) {
    const dt = Math.min(.032, (t - t0) / 1000); t0 = t; const r = size / 2, top = $('.nav').offsetHeight + r, W = document.documentElement.clientWidth, H = innerHeight;
    vy -= hold ? 0 : clamp(scrollY - sy, -60, 60) * 9; sy = scrollY;
    if (hold) { size += (goal() - size) * .2; x += (hold.x - x) * .5; y += (hold.y - y) * .5; touched = t; }
    else if (home || t - touched > REST) {
      home = true; const [hx, hy, hw] = spot(), dx = hx - x, dy = hy - y, d = Math.hypot(dx, dy), sp = Math.min(1500, 260 + d * 4.2), k = 1 - Math.exp(-dt * 9);
      vx += (dx / (d || 1) * sp - vx) * k; vy += (dy / (d || 1) * sp - vy) * k; if (d < 90) size += (hw - size) * .25;
      if (d < Math.max(7, Math.hypot(vx, vy) * dt)) { on = false; toy.classList.remove('on'); pill.classList.remove('out'); pill.classList.add('got'); setTimeout(() => pill.classList.remove('got'), 500); return; }
      x += vx * dt; y += vy * dt;
    } else {
      size += (goal() - size) * .12; vy += 2300 * dt; vx *= 1 - .5 * dt; x += vx * dt; y += vy * dt;
      if (x < r || x > W - r) { bump(vx, 0); x = clamp(x, r, W - r); vx *= -.78; }
      if (y > H - r) { bump(vy, 90); y = H - r; vy *= Math.abs(vy) > 120 ? -.74 : 0; vx *= .97; } else if (y < top && vy < 0) { bump(vy, 90); y = top; vy *= -.7; }
    }
    sq *= Math.exp(-dt * 9); lineK += ((home ? 1 : 0) - lineK) * .15; const a = Math.atan2(vy, vx) * 180 / Math.PI, s = size / BIG;
    toy.style.transform = `translate(${x}px,${y}px) scale(${s})`; ball.style.transform = `rotate(${sa}deg) scale(${1 - sq},${1 + sq})`;
    lines.style.transform = `rotate(${a + 180}deg) scaleX(${lineK * (.7 + Math.hypot(vx, vy) / 1100)})`; lines.style.opacity = lineK > .05 ? 1 : 0;
    requestAnimationFrame(tick);
  }
  const grab = (e) => { if (e.button) return; e.preventDefault(); wake(); hold = {x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, vx: 0, vy: 0, t: e.timeStamp}; document.documentElement.classList.add('holding'); };
  hole.addEventListener('pointerdown', grab); toy.addEventListener('pointerdown', grab);
  addEventListener('pointermove', (e) => {
    const dt = Math.max(4, e.timeStamp - pt), mx = e.clientX - px, my = e.clientY - py; px = e.clientX; py = e.clientY; const fresh = pt && dt < 120; pt = e.timeStamp;
    if (hold) { if (e.pointerId !== hold.id) return; const d = Math.max(4, e.timeStamp - hold.t); hold.vx = hold.vx * .4 + (e.clientX - hold.x) / d * 600; hold.vy = hold.vy * .4 + (e.clientY - hold.y) / d * 600; hold.x = e.clientX; hold.y = e.clientY; hold.t = e.timeStamp; return; }
    if (e.pointerType !== 'mouse' || !fresh || e.buttons) return;
    const sp = Math.hypot(mx, my) / dt; if (sp < .7) return;                          // قرّبت بهدوء = تمسكها، بسرعة = تزقها
    let bx = x, by = y, r = size / 2; if (!on) { const q = im.getBoundingClientRect(); bx = q.left + q.width / 2; by = q.top + q.height / 2; r = q.width / 2; }
    const k = clamp(((bx - px + mx) * mx + (by - py + my) * my) / (mx * mx + my * my || 1)), near = Math.hypot(px - mx + mx * k - bx, py - my + my * k - by);
    if (near < r + 6) { wake(); vx = clamp(mx / dt * 700, -1700, 1700); vy = clamp(my / dt * 700, -1700, 1700) - 260; }
  }, {passive: true});
  const drop = (e) => {
    if (!hold || e.pointerId !== hold.id) return; const tap = Math.hypot(hold.x - hold.sx, hold.y - hold.sy) < 6, still = e.timeStamp - hold.t > 90;
    vx = tap ? (Math.random() < .5 ? -1 : 1) * (300 + Math.random() * 400) : still ? 0 : clamp(hold.vx, -2600, 2600); vy = tap ? -1050 : still ? 0 : clamp(hold.vy, -2600, 2600);
    hold = null; touched = performance.now(); document.documentElement.classList.remove('holding');
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
});
let y = scrollY;
const near = (o, vh) => o.top < y + vh * 1.2 && o.top + o.h > y - vh * .2;
function frame() {
  const vh = innerHeight; y = scrollY;
  for (const o of list) {
    if (!near(o, vh)) { o.p = null; continue; }
    const t = clamp((y - o.top) / (o.h - o.pin)), p = o.p == null ? t : Math.abs(t - o.p) < .0004 ? t : o.p + (t - o.p) * .16;
    if (p !== o.p) { o.p = p; o.run(p); }
  }
  for (const o of pars) if (near(o, vh)) { const d = (y + vh / 2 - o.top - o.h / 2); o.e.style.transform = `translateY(${d * o.k * -1}px) rotate(${o.s * d / vh}deg)`; }
  for (const o of rows) if (near(o, vh)) { const half = o.e.scrollWidth / 2; o.e.style.transform = `translateX(${(o.d > 0 ? 0 : half * .55) + o.d * half * .55 * ph(y, o.top - vh, o.top + o.h)}px)`; }
  if (near(rentBox, vh)) { const p = ph(y, rentBox.top - vh * .7, rentBox.top + rentBox.h * .45); lamps().forEach((l) => l.classList.toggle('on', +l.dataset.r < p)); }
  if (ball) ball.to(y, document.documentElement.scrollHeight - vh);
  requestAnimationFrame(frame);
}
if (motion) { measure(); new ResizeObserver(measure).observe(document.body); addEventListener('load', measure); document.fonts.ready.then(measure); requestAnimationFrame(frame); }
else { lamps().forEach((l) => l.classList.add('on')); $('.ads').classList.add('on'); }
