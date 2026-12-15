// Rezervasyonlar bu adrese e-posta olarak hazırlanır. Gerçek adresi yazın.
const REZERVASYON_EPOSTA = 'info@larivage.com';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const fine = matchMedia('(pointer:fine)').matches;

// Nav, ilerleme çubuğu, parallax
const nav = $('.nav'), prog = $('#prog'), par = $$('.parallax');
function onScroll() {
  nav.classList.toggle('solid', scrollY > 40);
  prog.style.transform = 'scaleX(' + scrollY / Math.max(1, document.body.scrollHeight - innerHeight) + ')';
  if (!reduce) par.forEach(el => { el.style.transform = `translate(calc(-50% + var(--mx,0px)),calc(-50% + var(--my,0px) + ${scrollY * .18}px)) rotate(${scrollY * .03}deg)`; });
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

// Mobil menü
const menu = $('#menu');
$('#burger').onclick = () => menu.classList.toggle('open');
menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));

// ---- Dil menüsü ve çeviri
const CODES = LRI.LANGS.map(l => l.c);
let LANG = 'tr';
const LT = k => (LANG === 'tr' || !LRI.L[k]) ? k : (LRI.L[k][CODES.indexOf(LANG) - 1] || k);
function setLang(c, save = true) {
  if (!CODES.includes(c)) c = 'tr';
  LANG = c; const info = LRI.LANGS.find(l => l.c === c);
  document.documentElement.lang = c; document.documentElement.dir = info.rtl ? 'rtl' : 'ltr';
  $$('[data-t]').forEach(el => { el.textContent = LT(el.dataset.t); });
  const tk = document.documentElement.dataset.ttl; if (tk) document.title = LT(tk) + ' | La Rivage';
  $('#langBtn .flag').innerHTML = $(`#langList li[data-lang="${c}"] .flag`).innerHTML;
  $('#langCode').textContent = info.code;
  $$('#langList li').forEach(li => li.setAttribute('aria-selected', li.dataset.lang === c));
  if (save) try { localStorage.setItem('lrLang', c); } catch (e) {}
}
const langBox = $('#lang'), langBtn = $('#langBtn');
const langOpen = o => { langBox.classList.toggle('open', o); langBtn.setAttribute('aria-expanded', o); };
langBtn.onclick = e => { e.stopPropagation(); langOpen(!langBox.classList.contains('open')); };
$$('#langList li').forEach(li => { li.onclick = e => { e.stopPropagation(); setLang(li.dataset.lang); langOpen(false); };
  li.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); li.click(); } }; });
document.addEventListener('click', () => langOpen(false));
addEventListener('keydown', e => { if (e.key === 'Escape') langOpen(false); });
let saved = null; try { saved = localStorage.getItem('lrLang'); } catch (e) {}
const nav2 = (navigator.language || 'tr').slice(0, 2).toLowerCase();
if (saved) setLang(saved, false); else if (nav2 !== 'tr' && CODES.includes(nav2)) setLang(nav2, false);

// Scroll reveal (sıralı)
$$('.three .reveal,.three > *').forEach((el, i) => el.style.setProperty('--i', i % 3));
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));
$$('.three > .card').forEach(el => { el.classList.add('reveal'); io.observe(el); });

// Manyetik butonlar, 3D eğilen kartlar
if (fine && !reduce) {
  $$('.btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px,${(e.clientY - r.top - r.height / 2) * .28}px)`; });
    b.addEventListener('pointerleave', () => b.style.transform = '');
  });
  $$('.card,.ph').forEach(c => {
    c.addEventListener('pointermove', e => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c.style.transform = `perspective(800px) rotateY(${x * 9}deg) rotateX(${-y * 9}deg) translateY(-6px)`; });
    c.addEventListener('pointerleave', () => c.style.transform = '');
  });
  // Hero simgesi fareyle hafifçe kayar
  const mark = $('.hero .mark');
  if (mark) addEventListener('pointermove', e => { mark.style.setProperty('--mx', ((e.clientX / innerWidth - .5) * -40) + 'px'); mark.style.setProperty('--my', ((e.clientY / innerHeight - .5) * -40) + 'px'); onScroll(); });
}

// Arka plan: yükselen adaçayı tozu
const cv = $('#bg'), g = cv.getContext('2d'); let W, H, P = [];
// Yükselen parçacıklar: logo simgesi (amblem)
const emblem = new Image(); emblem.src = 'img/simge-lacivert.png';
function rs() { W = cv.width = innerWidth; H = cv.height = innerHeight; P = Array.from({ length: Math.min(26, W / 55 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, s: Math.random() * 30 + 16, v: Math.random() * .3 + .08, a: Math.random() * 6.28, w: (Math.random() - .5) * .006, o: Math.random() * .16 + .1, ph: Math.random() * 6.28 })); }
if (!reduce) { addEventListener('resize', rs); rs(); (function f(t) { g.clearRect(0, 0, W, H);
  if (emblem.complete) P.forEach(p => { p.y -= p.v; p.a += p.w; if (p.y < -60) { p.y = H + 60; p.x = Math.random() * W; }
    g.save(); g.globalAlpha = p.o * (.7 + .3 * Math.sin(t * .001 + p.ph)); g.translate(p.x + Math.sin(t * .0005 + p.ph) * 14, p.y); g.rotate(p.a); g.drawImage(emblem, -p.s / 2, -p.s * .575, p.s, p.s * 1.15); g.restore(); });
  requestAnimationFrame(f); })(0); }

// İmleç izi: adaçayı tozu
const dc = $('#dust');
if (fine && !reduce) {
  const x = dc.getContext('2d'); let dw, dh, D = [], lx = null, ly = null;
  const sz = () => { dw = dc.width = innerWidth; dh = dc.height = innerHeight; }; sz(); addEventListener('resize', sz);
  // İmleç izi: çatal ve kaşık (hafifçe dönerek süzülür, silinir)
  const COL = ['174,171,142', '138,135,101', '38,54,70'];
  let acc = 0, flip = 0;
  const spoon = (s) => { x.beginPath(); x.ellipse(0, -s * .38, s * .22, s * .3, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(0, -s * .08); x.lineTo(0, s * .62); x.stroke(); };
  const fork = (s) => { x.beginPath(); for (const k of [-.17, 0, .17]) { x.moveTo(k * s, -s * .66); x.lineTo(k * s, -s * .22); }
    x.moveTo(-.17 * s, -s * .22); x.quadraticCurveTo(0, s * .04, .17 * s, -s * .22); x.moveTo(0, -s * .02); x.lineTo(0, s * .62); x.stroke(); };
  addEventListener('pointermove', e => {
    if (lx !== null) acc += Math.hypot(e.clientX - lx, e.clientY - ly);
    lx = e.clientX; ly = e.clientY;
    if (acc > 34) { acc = 0; flip ^= 1;
      D.push({ f: flip, x: e.clientX, y: e.clientY, vx: (Math.random() - .5) * .7, vy: -.25 - Math.random() * .35, a: (Math.random() - .5) * 1.2, w: (Math.random() - .5) * .03, s: 22 + Math.random() * 12, l: 1, d: .011 + Math.random() * .006, c: COL[Math.random() * 3 | 0] });
      if (D.length > 60) D.shift(); }
  }, { passive: true });
  (function loop() { x.clearRect(0, 0, dw, dh);
    for (let i = D.length - 1; i >= 0; i--) { const p = D[i]; p.x += p.vx; p.y += p.vy; p.a += p.w; p.l -= p.d;
      if (p.l <= 0) { D.splice(i, 1); continue; }
      x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.min(1, p.l * 1.4) * .75; x.fillStyle = x.strokeStyle = `rgb(${p.c})`; x.lineWidth = p.s * .09; x.lineCap = 'round'; x.lineJoin = 'round';
      p.f ? fork(p.s) : spoon(p.s); x.restore(); }
    requestAnimationFrame(loop); })();
}

// Sayfa geçişi: lacivert perde + simge
const veil = $('#veil');
requestAnimationFrame(() => veil.classList.add('open'));
document.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a.target === '_blank') return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
  e.preventDefault(); veil.className = 'veil'; void veil.offsetHeight; veil.classList.add('close');
  setTimeout(() => location.href = a.href, reduce ? 0 : 380);
});
addEventListener('pageshow', e => { if (e.persisted) veil.className = 'veil open'; });

// Menü sekmeleri
const tabs = $$('.tabs button');
tabs.forEach(b => b.onclick = () => {
  tabs.forEach(x => x.classList.toggle('on', x === b));
  $$('.cat').forEach(c => c.classList.toggle('on', c.id === b.dataset.cat));
});

// Galeri büyütme
const lb = $('#lb');
if (lb) { $$('.grid .ph').forEach(p => p.onclick = () => { lb.innerHTML = p.innerHTML; lb.classList.add('on'); }); lb.onclick = () => lb.classList.remove('on'); addEventListener('keydown', e => e.key === 'Escape' && lb.classList.remove('on')); }

// Rezervasyon formu
const form = $('#form');
if (form) {
  form.querySelector('[name=tarih]').min = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  form.onsubmit = e => {
    e.preventDefault(); if (!form.reportValidity()) return;
    const d = Object.fromEntries(new FormData(form));
    const body = `Ad Soyad: ${d.ad}\nTelefon: ${d.telefon}\nKişi sayısı: ${d.kisi}\nTarih/Saat: ${d.tarih.replace('T', ' ')}\nNot: ${d.not || '-'}`;
    location.href = `mailto:${REZERVASYON_EPOSTA}?subject=${encodeURIComponent('Rezervasyon Talebi - ' + d.ad)}&body=${encodeURIComponent(body)}`;
    form.querySelector('.msg').textContent = LT('E-posta uygulamanız açılıyor. Gönder’e basarak talebinizi tamamlayabilirsiniz.');
  };
}
