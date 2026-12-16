/* Ana sayfa: tabaklar, etkileşimli Kopenhag – Konya rotası, bölüm efektleri */
const byName = n => ALL.find(i => dec(i.name) === n);
$$('.plate[data-dish]').forEach(p => { const i = byName(p.dataset.dish); if (i) p.innerHTML = `<span class="disc"><img${crop(i.sm)} src="${esc(i.hd || i.sm)}" alt="${esc(i.name)}"></span>`; });

// Kartlar sırayla dağıtılsın
const number = () => $$('.deal').forEach(d => [...d.children || []].forEach((c, i) => c.style.setProperty('--i', i)));
number(); new MutationObserver(number).observe($('#steakCards'), { childList: true });

// Işıklar ve kıvılcımlar
const scatter = (id, n, css) => { $(id).innerHTML = Array.from({ length: n }, () => `<i style="${css()}"></i>`).join(''); };
scatter('#lights', 22, () => `left:${Math.random() * 100}%;top:${Math.random() * 55}%;animation-delay:${-Math.random() * 3.5}s`);
scatter('#embers', 34, () => `left:${Math.random() * 100}%;animation-delay:${-Math.random() * 6}s;animation-duration:${4 + Math.random() * 5}s`);

/* ---- Rota ---- */
const STOPS = [
  { at: 0, name: 's1', text: 's1p', dish: 'Nordik Kahvaltı Tabağı' },
  { at: .5, name: 's2', text: 's2p', dish: 'Croque Madame' },
  { at: 1, name: 's3', text: 's3p', dish: 'Hünkâr Beğendi' }
];
const way = $('#way'), done = $('#done'), ship = $('#ship'), slider = $('#slider'), svg = $('#routeSvg');
const LEN = way.getTotalLength(), KM = 2480; // Kopenhag – Konya kuş uçuşu yaklaşık
let pos = 0, target = 0, current = -1, auto = true, drag = false, visible = false;
function paintStop(k) {
  const s = STOPS[k], i = byName(s.dish), card = $('#stopcard');
  $('#stopName').textContent = tr(s.name); $('#stopText').textContent = tr(s.text);
  if (i) $('#stopPlate').innerHTML = `<span class="disc"><img${crop(i.sm)} src="${esc(i.hd || i.sm)}" alt="${esc(i.name)}"></span>`;
  card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
  $$('.stops button').forEach((b, n) => b.classList.toggle('on', n === k));
}
function draw() {
  const p = way.getPointAtLength(pos * LEN);
  ship.setAttribute('transform', `translate(${p.x} ${p.y + Math.sin(performance.now() / 420) * 3})`);
  done.style.strokeDasharray = `${pos * LEN} ${LEN}`;
  $('#km').textContent = `${Math.round(pos * KM).toLocaleString(lang)} km`;
  slider.value = Math.round(pos * 1000);
  const k = pos < .25 ? 0 : pos < .75 ? 1 : 2;
  if (k !== current) { current = k; paintStop(k); }
}
const go = v => { auto = false; target = Math.min(1, Math.max(0, v)); };
slider.addEventListener('input', () => go(slider.value / 1000));
$$('.stops button').forEach(b => b.addEventListener('click', () => go(+b.dataset.stop)));
const fromPointer = e => { const r = svg.getBoundingClientRect(); go(((e.clientX - r.left) / r.width * 1000 - 70) / 860); };
svg.addEventListener('pointerdown', e => { drag = true; svg.setPointerCapture(e.pointerId); fromPointer(e); });
svg.addEventListener('pointermove', e => drag && fromPointer(e));
svg.addEventListener('pointerup', () => drag = false);
new IntersectionObserver(es => visible = es[0].isIntersecting).observe(svg);
// Dil değişince durak metni yenilensin
new MutationObserver(() => paintStop(current < 0 ? 0 : current)).observe(document.documentElement, { attributeFilter: ['lang'] });
let dir = 1, wait = 0;
(function frame() {
  if (visible) {
    if (auto) { // kendi kendine gidip gelir, duraklarda bekler
      if (wait > 0) wait--; else { const before = target; target = Math.min(1, Math.max(0, target + dir * .0032));
        if ((before - .5) * (target - .5) < 0) { target = .5; wait = 90; }
        if (target === 1 || target === 0) { dir *= -1; wait = 120; } }
    }
    pos += (target - pos) * (auto ? 1 : .09); draw();
  }
  requestAnimationFrame(frame);
})();
draw();

// Açılıştaki tabak fareyi hafifçe takip eder
if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
  $('#orbit').style.transform = `translate(${(e.clientX / innerWidth - .5) * 22}px,${(e.clientY / innerHeight - .5) * 22}px)`;
}, { passive: true });
