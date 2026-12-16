const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
// Menü verisindeki HTML kaçışlarını çöz, sonra ekrana basarken yeniden kaçır
const dec = s => { const t = document.createElement('textarea'); t.innerHTML = s || ''; return t.value; };
const esc = s => dec(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SECS = window.MENU, ALL = SECS.flatMap(s => s.items.map(i => ({ ...i, sec: s })));
const bySlug = Object.fromEntries(ALL.map(i => [i.slug, i]));

let lang = store.get('lr2Lang', 'tr'); if (!LANGS.some(l => l[0] === lang)) lang = 'tr';
const tr = k => (T[k] || [k])[LANGS.findIndex(l => l[0] === lang)] || k;
const secName = s => lang === 'tr' ? s.name : (s.en || s.name);
const descOf = i => lang === 'tr' ? i.desc : (i.en || '');
const tagOf = i => lang === 'tr' ? i.tag : (i.tag_en || i.tag);
const flag = c => `<span class="flag"><svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice">${FLAGS[c]}</svg></span>`;

// Fotoğraflarda tabağın boyutu/konumu değişiyor: [yakınlaştırma, yatay %, dikey %] (yoksa 1.34, ortada)
const CROP = { serpme:[1.15], 'nordik-kahvalti':[1.14], 'sicak-kahvalti':[1.36,-3], granola:[1.36,6], 'omlet-beyaz':[1.27], 'citir-tabak':[1.19,3], gyoza:[1.28], humus:[1.29,-5], bolognese:[1.36,6], 'burger-rivage':[1.22,-6], 'pizza-sebze':[1.16], bonfile:[1.4], frikadeller:[1.43], 'gunun-baligi':[1.66], somon:[1.45,-2], piccata:[1.31,3], tartar:[1.46], 'pirzola-izgara':[1.29,4], burrata:[1.46], aebleskiver:[1.33,4], profiterol:[1.27,3], 'islak-kek':[1.28,3], brownie:[1.43,-1.5], dondurma:[1.76,2] };
const crop = u => { const c = CROP[(u || '').split('/').pop().replace('.webp', '')]; return c ? ` style="--s:${c[0]};--x:${c[1] || 0}%;--y:${c[2] || 0}%"` : ''; };
// Yuvarlak tabak görseli: fotoğrafın lacivert zemini kırpılır; üzerine gelince büyür
const disc = i => i.sm ? `<span class="disc"><img${crop(i.sm)} src="${esc(i.sm)}" data-hd="${esc(i.hd || i.sm)}" alt="" loading="lazy"></span>` : '';
document.addEventListener('pointerover', e => { const img = e.target.closest('.dish,.card,.plate')?.querySelector('.disc img'); if (img?.dataset.hd) { img.src = img.dataset.hd; delete img.dataset.hd; } });

/* ---- Menü sayfası ---- */
let fav = store.get('lr2Fav', []).filter(s => bySlug[s]), active = new Set();
const FILTERS = { fVeg: /vejetaryen|vegan/, fVegan: /vegan/, fGf: /glütensiz/, fSig: /imza/, fDk: /danimarka/, fShare: /2 kişilik|paylaş/ };
const low = s => dec(s).toLocaleLowerCase('tr');
function renderMenu() {
  if (!$('#menu')) return;
  const q = low($('#q').value.trim());
  const match = i => (!q || low([i.name, i.desc, i.en, i.sub].join(' ')).includes(q)) && [...active].every(f => FILTERS[f].test(low(i.tag + ' ' + i.note)));
  let cats = '', html = '';
  SECS.forEach(s => {
    const items = s.items.filter(match); if (!items.length) return;
    cats += `<a href="#${s.id}">${esc(secName(s))}</a>`;
    html += `<section class="msec" id="${s.id}"><h2>${esc(secName(s))}</h2><ul class="dishes">${items.map(i => `<li class="dish"><button class="open" type="button" data-open="${i.slug}">${disc(i)}<div><h3>${esc(i.name)}</h3><p>${esc(descOf(i))}</p>${i.tag ? `<span class="tag">${esc(tagOf(i))}</span>` : ''}</div></button><button class="fav" type="button" data-fav="${i.slug}" aria-pressed="${fav.includes(i.slug)}" aria-label="${tr('add')}">${fav.includes(i.slug) ? '✓' : '+'}</button></li>`).join('')}</ul></section>`;
  });
  $('#menu').innerHTML = html; $('#cats').innerHTML = cats; $('#none').hidden = !!html; $('#count').textContent = fav.length;
  $('#q').placeholder = tr('search');
  $('#filters').innerHTML = Object.keys(FILTERS).map(f => `<button type="button" data-filter="${f}" aria-pressed="${active.has(f)}">${tr(f)}</button>`).join('');
  spy();
}
function spy() {
  let cur = null; $$('section.msec').forEach(s => { if (s.getBoundingClientRect().top < 260) cur = s.id; });
  $$('#cats a').forEach(a => { const on = a.hash === '#' + cur; if (on && !a.classList.contains('on')) a.parentNode.scrollTo({ left: a.offsetLeft - 80, behavior: 'smooth' }); a.classList.toggle('on', on); });
}

/* ---- Ayrıntı ve liste penceresi ---- */
const dlg = $('#dlg'); let openSlug = null;
function showDish(slug) {
  const i = bySlug[slug]; openSlug = slug;
  dlg.innerHTML = `<button class="x" data-close aria-label="×">✕</button>${i.hd || i.sm ? `<img class="big" src="${esc(i.hd || i.sm)}" alt="">` : ''}<div class="in"><p class="ey">${esc(secName(i.sec))}</p><h3>${esc(i.name)}</h3><p>${esc(descOf(i))}</p><p class="hint">${tr('allergen')}</p><button class="btn sm" data-fav="${slug}">${tr(fav.includes(slug) ? 'remove' : 'add')}</button></div>`;
  if (!dlg.open) dlg.showModal();
}
function showList() {
  openSlug = null;
  dlg.innerHTML = `<button class="x" data-close aria-label="×">✕</button><div class="in"><h3>${tr('myList')}</h3><p class="hint">${tr('listHint')}</p><ul>${fav.map(s => `<li><span>${esc(bySlug[s].name)}</span><button class="fav" data-fav="${s}" aria-label="${tr('remove')}">×</button></li>`).join('') || '<li>—</li>'}</ul></div>`;
  if (!dlg.open) dlg.showModal();
}

/* ---- Ana sayfa ---- */
function card(i) { return `<button class="card" type="button" data-open="${i.slug}">${disc(i)}<div><h3>${esc(i.name)}</h3><p>${esc(descOf(i))}</p>${i.tag ? `<span class="tag">${esc(tagOf(i))}</span>` : ''}</div></button>`; }
function renderHome() {
  if (!$('#steakCards')) return;
  $('#steakCards').innerHTML = SECS.find(s => s.id === 'steak').items.map(i => card(bySlug[i.slug])).join('');
  $('#sigCards').innerHTML = ALL.filter(i => /imza/.test(low(i.tag))).map(card).join('');
  $$('[data-chips]').forEach(el => el.innerHTML = el.dataset.chips.split(',').map(id => SECS.find(s => s.id === id)).filter(Boolean).map(s => `<a href="menu.html#${s.id}">${esc(secName(s))}</a>`).join(''));
  const g = `<div class="grp">${[1, 2].map(() => SECS.slice(0, 12).map(s => `<span>${esc(secName(s))}</span><b>✦</b>`).join('')).join('')}</div>`;
  $('#track').innerHTML = g + g;
}

/* ---- Rezervasyon (demo) ---- */
const form = $('#form');
const iso = d => new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
if (form) {
  const radios = (id, name, list, def) => $(id).innerHTML = list.map(v => `<label><input type="radio" name="${name}" value="${v}"${v === def ? ' checked' : ''}><span>${v}</span></label>`).join('');
  radios('#times', 'time', Array.from({ length: 28 }, (_, i) => `${String(9 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`), '19:30');
  radios('#guests', 'guests', Array.from({ length: 12 }, (_, i) => String(i + 1)), '2');
  $('#date').min = $('#date').value = iso(new Date());
  form.addEventListener('input', () => { enforceSat(); ticket(); });
  form.addEventListener('submit', e => { e.preventDefault(); ticket(); const t = $('#ticket'); t.classList.remove('done'); void t.offsetWidth; t.classList.add('done'); t.scrollIntoView({ block: 'center' }); });
  $('#steakBtn').addEventListener('click', () => { form.querySelector('[value=steakNav]').checked = true; enforceSat(); ticket(); });
}
function enforceSat() {
  const d = $('#date'), occ = form.querySelector('[name=occ]:checked').value, x = new Date(d.value + 'T12:00');
  if (occ !== 'steakNav') { $('#hint').textContent = ''; return; }
  const t = form.querySelector('[name=time]:checked');
  if (t && t.value < '18:00') form.querySelector('[value="19:30"]').checked = true;
  if (d.value && x.getDay() !== 6) { x.setDate(x.getDate() + (6 - x.getDay())); d.value = iso(x); $('#hint').textContent = tr('satOnly'); }
}
function ticket() {
  if (!form) return; const d = new FormData(form);
  $('#tName').textContent = d.get('name') || '—';
  $('#tDate').textContent = d.get('date') ? new Date(d.get('date') + 'T12:00').toLocaleDateString(lang, { day: 'numeric', month: 'long', weekday: 'short' }) : '—';
  $('#tTime').textContent = d.get('time'); $('#tGuests').textContent = d.get('guests'); $('#tOcc').textContent = tr(d.get('occ'));
}

/* ---- Dil ---- */
function setLang(c) {
  lang = c; store.set('lr2Lang', c);
  document.documentElement.lang = c; document.documentElement.dir = c === 'ar' ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(el => el.textContent = tr(el.dataset.t));
  $('#lang').innerHTML = `<button type="button" id="langBtn" aria-label="Language">${flag(c)}${c}</button><ul>${LANGS.map(([k, n]) => `<li><button type="button" data-lang="${k}" aria-current="${k === c}">${flag(k)}${n}</button></li>`).join('')}</ul>`;
  renderHome(); renderMenu(); ticket();
}

/* ---- Tek tıklama yöneticisi ---- */
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!e.target.closest('#langBtn')) $('#lang').classList.remove('open');
  if (e.target === dlg) dlg.close();
  if (!b) return;
  if (b.id === 'langBtn') $('#lang').classList.toggle('open');
  else if (b.dataset.lang) setLang(b.dataset.lang);
  else if (b.dataset.open) showDish(b.dataset.open);
  else if ('close' in b.dataset) dlg.close();
  else if (b.id === 'listBtn') showList();
  else if (b.dataset.filter) { active.has(b.dataset.filter) ? active.delete(b.dataset.filter) : active.add(b.dataset.filter); renderMenu(); }
  else if (b.dataset.fav) {
    const s = b.dataset.fav; fav = fav.includes(s) ? fav.filter(x => x !== s) : [...fav, s]; store.set('lr2Fav', fav);
    const y = scrollY; renderMenu(); scrollTo({ top: y, behavior: 'instant' });
    if (dlg.open) openSlug ? showDish(openSlug) : showList();
  }
});
$('#q')?.addEventListener('input', renderMenu);
addEventListener('keydown', e => { if (e.key === 'Escape') $('#lang').classList.remove('open'); });

setLang(lang);
if ($('#menu') && location.hash) setTimeout(() => $(location.hash)?.scrollIntoView(), 80);

/* ---- Kaydırma: belirme ve gün saati ---- */
const io = new IntersectionObserver(es => es.forEach(x => x.isIntersecting && x.target.classList.add('in')), { threshold: .08 });
$$('.rev,[data-fx]').forEach(el => io.observe(el));
addEventListener('scroll', () => {
  spy();
  let cur = -1; $$('[data-time]').forEach(s => { const r = s.getBoundingClientRect(); if (r.top < innerHeight / 2 && r.bottom > innerHeight / 2) cur = +s.dataset.time; });
  $('#rail')?.classList.toggle('on', cur >= 0); $$('#rail a').forEach((a, i) => a.classList.toggle('on', i === cur));
}, { passive: true });

/* ---- İmleç izi: çatal ve kaşık, lacivert amblemler ---- */
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const cv = $('#fx'), x = cv.getContext('2d'); let D = [], lx = null, ly = null, acc = 0, flip = 0;
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; }; size(); addEventListener('resize', size);
  const spoon = s => { x.beginPath(); x.ellipse(0, -s * .38, s * .22, s * .3, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(0, -s * .08); x.lineTo(0, s * .62); x.stroke(); };
  const fork = s => { x.beginPath(); for (const k of [-.17, 0, .17]) { x.moveTo(k * s, -s * .66); x.lineTo(k * s, -s * .22); } x.moveTo(-.17 * s, -s * .22); x.quadraticCurveTo(0, s * .04, .17 * s, -s * .22); x.moveTo(0, -s * .02); x.lineTo(0, s * .62); x.stroke(); };
  addEventListener('pointermove', e => {
    if (lx !== null) acc += Math.hypot(e.clientX - lx, e.clientY - ly); lx = e.clientX; ly = e.clientY;
    if (acc > 60) { acc = 0; flip ^= 1; D.push({ f: flip, x: lx, y: ly, a: Math.random() - .5, s: 18 + Math.random() * 8, l: 1 }); }
  }, { passive: true });
  (function loop() {
    x.clearRect(0, 0, cv.width, cv.height); D = D.filter(p => p.l > 0);
    for (const p of D) { p.l -= .018; p.y -= .4; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, p.l) * .7; x.fillStyle = x.strokeStyle = '#8f8c6c'; x.lineWidth = p.s * .09; x.lineCap = 'round'; p.f ? fork(p.s) : spoon(p.s); x.restore(); }
    requestAnimationFrame(loop);
  })();
}

/* ---- Amblem yağmuru (aşağıdan yukarı). Açık zeminde lacivert, koyu zeminde adaçayı ---- */
if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const cv = document.createElement('canvas'); cv.className = 'fx rain'; document.body.appendChild(cv);
  const g = cv.getContext('2d'), navy = new Image(), sage = new Image();
  navy.src = 'img/simge-lacivert.png'; sage.src = 'img/simge.png';
  let P = [];
  const born = (y) => { const depth = Math.random(); return { x: Math.random() * innerWidth, y, s: 12 + depth * 26, v: .45 + depth * 1.3, o: .1 + depth * .22, a: Math.random() * 6.28, w: (Math.random() - .5) * .012 }; };
  const size = () => { cv.width = innerWidth; cv.height = innerHeight; P = Array.from({ length: Math.min(46, innerWidth / 30 | 0) }, () => born(Math.random() * innerHeight)); };
  size(); addEventListener('resize', size);
  (function rain() {
    g.clearRect(0, 0, cv.width, cv.height);
    const dark = $$('.dark,.trust,.marquee,footer').map(el => el.getBoundingClientRect()).filter(r => r.bottom > 0 && r.top < innerHeight);
    for (const p of P) {
      p.y -= p.v; p.a += p.w; if (p.y < -50) Object.assign(p, born(innerHeight + 50));
      const img = dark.some(r => p.y > r.top && p.y < r.bottom) ? sage : navy; if (!img.complete) continue;
      g.save(); g.globalAlpha = p.o; g.translate(p.x, p.y); g.rotate(p.a); g.drawImage(img, -p.s / 2, -p.s * .575, p.s, p.s * 1.15); g.restore();
    }
    requestAnimationFrame(rain);
  })();
}
/* Yedek belirme: gözlemci tetiklenmese de ekrana gelen bölüm mutlaka görünür */
function reveal() { $$('.rev:not(.in),[data-fx]:not(.in)').forEach(el => { if (el.getBoundingClientRect().top < innerHeight * .85) el.classList.add('in'); }); }
addEventListener('scroll', reveal, { passive: true }); addEventListener('resize', reveal); addEventListener('load', reveal); reveal();