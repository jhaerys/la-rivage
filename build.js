// Sayfaları üretir:  node build.js
// Metinler i('Türkçe metin') ile işaretlenir; çevirileri i18n.js içindedir. Eksik çeviri varsa derleme durur.
const fs = require('fs'), path = require('path');
const D = require('./i18n.js');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const i = k => { if (!D.L[k]) throw new Error('Çeviri eksik: ' + k); return `<span data-t="${esc(k)}">${k}</span>`; };
const NAV = [['index.html', 'Ana Sayfa'], ['menu.html', 'Menü'], ['hakkimizda.html', 'Hakkımızda'], ['galeri.html', 'Galeri'], ['rezervasyon.html', 'Rezervasyon']];
const flag = c => `<span class="flag"><svg viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${D.FLAGS[c]}</svg></span>`;

const head = (file, title, desc, titleKey) => `<!DOCTYPE html>
<html lang="tr"${titleKey ? ` data-ttl="${esc(titleKey)}"` : ''}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:type" content="website">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;1,400&family=Jost:wght@300;400&family=Noto+Naskh+Arabic:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Restaurant","name":"La Rivage","servesCuisine":"À la carte","address":{"@type":"PostalAddress","addressLocality":"Konya","addressCountry":"TR"}}</script>
<link rel="icon" href="img/simge.png">
</head><body>
<div class="veil" id="veil"><img src="img/logo-acik.png" alt=""></div><div class="progress" id="prog"></div><canvas class="fx" id="bg"></canvas><canvas class="fx" id="dust"></canvas>
<header class="nav"><a class="logo" href="index.html"><img src="img/logo.png" alt="La Rivage Café &amp; Restaurant"></a>
<nav id="menu">${NAV.map(([f, t]) => `<a href="${f}"${f === file ? ' class="on"' : ''}>${i(t)}</a>`).join('')}</nav>
<div class="nav-r"><div class="lang" id="lang"><button class="lang-btn" id="langBtn" type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="Language">${flag('tr')}<span class="lang-code" id="langCode">TR</span><svg class="chev" viewBox="0 0 10 6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg></button>
<ul class="lang-list" id="langList" role="listbox" aria-label="Language">${D.LANGS.map(l => `<li role="option" tabindex="-1" data-lang="${l.c}"${l.c === 'tr' ? ' aria-selected="true"' : ''}>${flag(l.c)}<span class="nm">${l.n}</span><span class="cd">${l.code}</span></li>`).join('')}</ul></div>
<button class="burger" id="burger" aria-label="Menu"><i></i><i></i></button></div></header>
<main>`;

const foot = `</main>
<footer><a href="index.html"><img src="img/logo-acik.png" alt="La Rivage"></a>
<div class="links">${NAV.map(([f, t]) => `<a href="${f}">${i(t)}</a>`).join('')}</div>
<p class="copy">${i('© 2026 La Rivage. Tüm hakları saklıdır.')}</p></footer>
<div class="lb" id="lb"></div><script src="i18n.js"></script><script src="app.js"></script></body></html>`;

const ph = (t, cls = '', file = '') => `<div class="ph ${cls}">${file ? `<img class="photo" src="img/${file}.jpg" alt="${t}" loading="lazy">` : `<span>${t}</span>`}</div>`;
const hero = (e, h, p) => `<section class="pagehero"><img class="mark parallax" src="img/simge.png" alt=""><p class="eyebrow">${i(e)}</p><h1>${i(h)}</h1><div class="rule"></div><p class="lead">${i(p)}</p></section>`;

// Menü içeriği ÖRNEKTİR: gerçek yemek ve fiyatlarla değiştirin (yeni metinlerin çevirisini i18n.js'e ekleyin).
const MENU = {
  baslangic: ['Başlangıçlar', [
    ['Ördek Konfi', 'Elma püresi, kızarmış brioche, portakal reduksiyonu', '480'],
    ['Deniz Mahsulü Carpaccio', 'Levrek, limon yağı, turşu şalot, taze otlar', '420'],
    ['Burrata', 'Semizotu pesto, kurutulmuş domates, fındık', '390'],
    ['Günün Çorbası', 'Şefin günlük seçimi, ev yapımı ekmek', '240']]],
  ana: ['Ana Yemekler', [
    ['Dana Antrikot', '250 g, trüf patates püresi, demi-glace', '1.150'],
    ['Kuzu Pirzola', 'Kekik jus, közlenmiş sebze, nar ekşisi', '980'],
    ['Izgara Levrek', 'Safran sos, bebek ıspanak, kaşar köpüğü', '760'],
    ['Mantarlı Risotto', 'Arborio pirinç, porcini, parmesan', '620']]],
  tatli: ['Tatlılar', [
    ['Çikolata Fondan', 'Vanilya dondurma, ahududu', '330'],
    ['Crème Brûlée', 'Madagaskar vanilyası, mevsim meyveleri', '300'],
    ['Antep Fıstıklı Sufle', 'Fıstık dondurması, sıcak sos', '350']]],
  icecek: ['İçecekler', [
    ['Türk Kahvesi', 'Közde, lokum ile', '140'],
    ['Flat White', 'Çift shot, taze süt', '180'],
    ['Ev Yapımı Limonata', 'Nane, taze limon', '170'],
    ['Şarap Seçkisi', 'Kadeh ve şişe, servis sırasında önerilir', '—']]]
};

const pages = {};

pages['index.html'] = head('index.html', 'La Rivage | Café & Restaurant · Konya', 'Konya’da À la carte restoran ve kafe: La Rivage. Zarif atmosfer, özenli mutfak, seçkin servis.') + `
<section class="hero"><img class="mark parallax" src="img/simge.png" alt=""><div class="inner"><img class="biglogo" src="img/logo.png" alt="La Rivage Café &amp; Restaurant"><p class="sub">${i('Sofrada zarafetin adı · La Rivage')}</p>
<div class="btns"><a class="btn fill" href="rezervasyon.html">${i('Rezervasyon')}</a><a class="btn" href="menu.html">${i('Menüyü Keşfedin')}</a></div></div><div class="scroll"></div></section>
<div class="marquee" aria-hidden="true"><div class="track">${[1, 2].map(() => `<div class="grp">${[1, 2].map(() => ['Café', 'À la carte', 'Brunch', 'Kahve', 'Tatlı', 'Özel Davet'].map(w => `<span>${i(w)}</span><span>✦</span>`).join('')).join('')}</div>`).join('')}</div></div>

<section class="s center reveal"><p class="eyebrow">${i('Hoş geldiniz')}</p><h2>${i('Her ayrıntıda özen')}</h2><div class="rule"></div>
<p class="lead">${i('La Rivage; sakin bir atmosferde, özenle hazırlanan À la carte lezzetleri ve kusursuz servisi bir araya getirir. Sabah kahvesinden akşam yemeğine, her an özel bir deneyim.')}</p>
<div class="three"><div class="card"><div class="ic">I</div><h3>${i('Café')}</h3><p>${i('Taze kahve, el yapımı tatlılar ve sakin bir mola için zarif bir köşe.')}</p></div>
<div class="card"><div class="ic">II</div><h3>${i('À la carte')}</h3><p>${i('Mevsimin en iyi malzemeleriyle, şef tabaklarında sunulan seçkin menü.')}</p></div>
<div class="card"><div class="ic">III</div><h3>${i('Özel Davetler')}</h3><p>${i('Yıl dönümleri, iş yemekleri ve kutlamalar için size özel masa düzeni.')}</p></div></div></section>

<div class="dark"><section class="s split reveal">${ph('La Rivage salonu', '', 'mekan')}<div><p class="eyebrow">${i('Hikâyemiz')}</p><h2>${i('Konya’nın kalbinde, sade bir ihtişam')}</h2>
<p>${i('İsmini Fransızca “kıyı” anlamına gelen kelimeden alan La Rivage, huzurlu bir sahil sakinliğini şehre taşır. Işık, doku ve lezzet birlikte düşünülür.')}</p><a class="btn" href="hakkimizda.html">${i('Devamı')}</a></div></section></div>

<section class="s center reveal"><p class="eyebrow">${i('Rezervasyon')}</p><h2>${i('Masanızı ayırtın')}</h2><div class="rule"></div>
<p class="lead">${i('Özel bir akşam ya da sakin bir öğle yemeği için yerinizi önceden ayırtın.')}</p><p style="margin-top:36px"><a class="btn" href="rezervasyon.html">${i('Rezervasyon Yap')}</a></p></section>` + foot;

pages['menu.html'] = head('menu.html', 'Menü | La Rivage', 'La Rivage À la carte menüsü: başlangıçlar, ana yemekler, tatlılar ve içecekler.', 'Menü') +
  hero('À la carte', 'Menü', 'Mevsime göre şekillenen seçkimiz.') + `
<section class="s"><div class="tabs">${Object.entries(MENU).map(([k, [t]], n) => `<button data-cat="${k}"${n === 0 ? ' class="on"' : ''}>${i(t)}</button>`).join('')}</div>
${Object.entries(MENU).map(([k, [, items]], n) => `<div class="cat${n === 0 ? ' on' : ''}" id="${k}">${items.map(([a, d, p], j) => `<div class="item" style="--i:${j}"><div class="top"><h3>${i(a)}</h3><span class="dots"></span><span class="price">${p === '—' ? p : '₺' + p}</span></div><p>${i(d)}</p></div>`).join('')}</div>`).join('')}
<p class="note">${i('Fiyatlar ve içerik örnek amaçlıdır. Alerjen bilgisi için lütfen servis ekibimize danışın.')}</p></section>` + foot;

pages['hakkimizda.html'] = head('hakkimizda.html', 'Hakkımızda | La Rivage', 'La Rivage’ın hikâyesi, mutfak anlayışı ve servis felsefesi.', 'Hakkımızda') +
  hero('Hikâyemiz', 'Hakkımızda', 'Zarafet, sadelik ve özen.') + `
<section class="s split reveal"><div><p class="eyebrow">${i('Felsefemiz')}</p><h2>${i('Yemek bir sanat, servis bir nezaket')}</h2>
<p>${i('La Rivage’da her tabak, mevsimin taze malzemeleriyle ve titizlikle hazırlanır. Amacımız yalnızca doyurmak değil, hatırlanacak bir an yaşatmaktır.')}</p>
<p>${i('Ekibimiz, misafirlerimizi ağırlarken sessiz bir profesyonellik ve içten bir sıcaklığı bir arada sunar.')}</p></div>${ph('La Rivage salonu', '', 'salon')}</section>
<div class="dark"><section class="s center reveal"><p class="eyebrow">${i('Değerlerimiz')}</p><h2>${i('Bizi biz yapan')}</h2>
<div class="three"><div class="card"><h3>${i('Kalite')}</h3><p>${i('Seçilmiş malzeme, dengeli tarifler, tutarlı lezzet.')}</p></div><div class="card"><h3>${i('Atmosfer')}</h3><p>${i('Sakin ışık, şık detaylar, huzurlu bir ortam.')}</p></div><div class="card"><h3>${i('Misafirperverlik')}</h3><p>${i('Her misafir için kişiye özel ilgi.')}</p></div></div></section></div>` + foot;

pages['galeri.html'] = head('galeri.html', 'Galeri | La Rivage', 'La Rivage mekân ve tabaklardan kareler.', 'Galeri') +
  hero('Kareler', 'Galeri', 'Mekândan ve mutfaktan görüntüler.') + `
<section class="s"><div class="grid">${ph('Mekân', 'tall', 'mekan')}${ph('Tabak', '', 'tabak')}${ph('Kahve', '', 'kahve')}${ph('Tatlı', '', 'tatli')}${ph('Salon', 'tall', 'salon')}${ph('Servis', '', 'servis')}${ph('Detay', '', 'detay')}</div>
<p class="note">${i('Görseller yapay zekâ ile oluşturulmuş konsept örneklerdir.')}</p></section>` + foot;

pages['rezervasyon.html'] = head('rezervasyon.html', 'Rezervasyon | La Rivage', 'La Rivage Konya için masa rezervasyonu.', 'Rezervasyon') +
  hero('Masa Ayırtın', 'Rezervasyon', 'Bilgilerinizi bırakın, sizi teyit için arayalım.') + `
<section class="s"><form id="form" novalidate>
<label>${i('Ad Soyad')}<input name="ad" required autocomplete="name"></label>
<label>${i('Telefon')}<input name="telefon" type="tel" required autocomplete="tel"></label>
<label>${i('Kişi Sayısı')}<select name="kisi" required><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option><option>7</option><option>8+</option></select></label>
<label>${i('Tarih ve Saat')}<input name="tarih" type="datetime-local" required></label>
<label class="full">${i('Notunuz (isteğe bağlı)')}<textarea name="not" rows="3"></textarea></label>
<label class="check full"><input type="checkbox" required><span>${i('Kişisel verilerimin rezervasyon amacıyla işlenmesini kabul ediyorum.')}</span></label>
<button class="btn" type="submit">${i('Talebi Gönder')}</button><p class="msg"></p></form>
<div class="info"><div><h3>${i('Adres')}</h3><p>${i('[Adres eklenecek]')}<br>${i('Konya')}</p></div><div><h3>${i('Çalışma Saatleri')}</h3><p>${i('[Saatler eklenecek]')}</p></div><div><h3>${i('İletişim')}</h3><p>${i('[Telefon / e-posta eklenecek]')}</p></div></div></section>` + foot;

for (const [f, html] of Object.entries(pages)) fs.writeFileSync(path.join(__dirname, f), html);
console.log('Üretildi:', Object.keys(pages).join(', '));
