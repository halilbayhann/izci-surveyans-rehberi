(function () {
'use strict';
const $ = (s, k) => (k || document).querySelector(s), $$ = (s, k) => [...(k || document).querySelectorAll(s)];
const kacir = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sade = s => String(s).replace(/<[^>]+>/g, '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c => ({ 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c]));
const ANAHTAR = 'izci-rehberi.v1';

// ------------------------------------------------------------ kayıt (yalnız bu tarayıcı)
let D = { isaret: {}, okundu: {}, tel: null, not: '', tema: '', yazi: 0, kart: {} };
try { const k = JSON.parse(localStorage.getItem(ANAHTAR)); if (k && typeof k === 'object') D = Object.assign(D, k); } catch (e) { }
if (!D.isaret || typeof D.isaret !== 'object') D.isaret = {};
if (!D.okundu || typeof D.okundu !== 'object') D.okundu = {};
let kayitHatasi = false;
const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(D)); kayitHatasi = false; } catch (e) { if (!kayitHatasi) bildir('Tarayıcı kaydı kabul etmedi; işaretler kalıcı olmayabilir.'); kayitHatasi = true; } };

let bz;
function bildir(m) { const b = $('#bildiri'); b.textContent = m; b.classList.add('acik'); clearTimeout(bz); bz = setTimeout(() => b.classList.remove('acik'), 3200); }
async function kopyala(m) {
  try { await navigator.clipboard.writeText(m); bildir('Kopyalandı.'); return; } catch (e) { }
  const t = document.createElement('textarea'); t.value = m; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } t.remove(); bildir(ok ? 'Kopyalandı.' : 'Kopyalanamadı; metni seçip elle kopyala.');
}
function indir(ad, icerik, tur) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([icerik], { type: tur })); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }

// ------------------------------------------------------------ tarih
const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const iki = n => String(n).padStart(2, '0');
const isoGun = d => d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
const gunOku = s => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], m[2] - 1, +m[3]) : null; };
const ekle = (d, n) => { const y = new Date(d); y.setDate(y.getDate() + n); return y; };
const uzunGun = d => d.getDate() + ' ' + AY[d.getMonth()] + ' ' + GUN[d.getDay()];
const kisaGun = d => iki(d.getDate()) + '.' + iki(d.getMonth() + 1);
const GK = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const saatli = d => d.getDate() + ' ' + AY[d.getMonth()].slice(0, 3) + ' ' + GK[d.getDay()] + ' ' + iki(d.getHours()) + '.' + iki(d.getMinutes());
const bugun = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const sayi = (n, k) => n.toLocaleString('tr-TR', { maximumFractionDigits: k === undefined ? 1 : k });

// ------------------------------------------------------------ gezinme
const MENULER = [
  ['', ['panel']],
  ['Günlük iş', ['cizelge', 'takip', 'listeler', 'mevsim', 'araclar', 'defter']],
  ['Vaka geldiğinde', ['bul', 'hastaliklar', 'kiyas', 'kuduz', 'matris', 'icd', 'salgin', 'asi']],
  ['Örnek ve korunma', ['numune', 'pozitif', 'izolasyon', 'personel', 'sevk']],
  ['Öğren', ['temel', 'gorev', 'yonerge', 'izci', 'formlar', 'hbys', 'abe']],
  ['Ölç ve çöz', ['raporlar', 'performans', 'sorunlar', 'olaylar']],
  ['Ekibine anlat', ['sunum', 'duvar']],
  ['Çalış ve ara', ['kartlar', 'sinav', 'sozluk', 'kaynaklar']]
];
const SIRA = MENULER.flatMap(m => m[1]), YOL = ['temel', 'gorev', 'yonerge', 'izci', 'hbys', 'formlar', 'abe', 'hastaliklar', 'kuduz', 'sorunlar', 'raporlar', 'performans', 'salgin', 'numune', 'izolasyon', 'olaylar'];
const adi = id => $('#p-' + id).dataset.ad;
if (!D.menu || typeof D.menu !== 'object' || Array.isArray(D.menu)) D.menu = {};
$('#yan').innerHTML = MENULER.map(([b, l], g) => `<div class="mgrup ${b && D.menu[g] ? 'kapali' : ''}">${b ? `<button data-mgrup="${g}" aria-expanded="${!D.menu[g]}">${b}</button>` : ''}<div>${l.map(id => `<a href="#/${id}" data-git="${id}">${adi(id)}<i title="Okundu"></i></a>`).join('')}</div></div>`).join('');
$('#yan').addEventListener('click', e => { const b = e.target.closest('[data-mgrup]'); if (!b) return; const k = b.parentNode.classList.toggle('kapali'); b.setAttribute('aria-expanded', !k); if (k) D.menu[b.dataset.mgrup] = 1; else delete D.menu[b.dataset.mgrup]; kaydet(); });
// Sayfa içi gezinti: doğrudan alt başlıklardan kurulur, kaydırdıkça bulunduğun bölüm işaretlenir
SIRA.forEach(id => { const s = $('#p-' + id), l = $$(':scope>h2', s); l.forEach(h => { if (!h.id) h.id = id + '-' + sade(h.textContent).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30); }); if (l.length < 3 || id === 'panel') return; const n = document.createElement('nav'); n.className = 'bolumler'; n.setAttribute('aria-label', 'Bu sayfada'); n.innerHTML = l.map(h => `<a href="#/${id}/${h.id.slice(id.length + 1)}" data-h="${h.id}">${h.dataset.k || h.textContent}</a>`).join(''); l[0].before(n); s.classList.add('icli'); });
let izZ; function izle() {
  izZ = 0; const n = $('.sayfa.acik nav.bolumler'); if (!n || !n.offsetParent && getComputedStyle(n).position !== 'fixed') return; const l = $$('a', n); let k = 0; l.forEach((a, i) => { const h = document.getElementById(a.dataset.h); if (h && h.getBoundingClientRect().top < 190) k = i; }); if (scrollY > 200 && innerHeight + scrollY > document.documentElement.scrollHeight - 6) k = l.length - 1;
  l.forEach((a, i) => { if (a.classList.contains('acik') === (i === k)) return; a.classList.toggle('acik', i === k); if (i === k && n.scrollWidth > n.clientWidth) n.scrollLeft = a.offsetLeft - n.clientWidth / 2 + a.offsetWidth / 2; });
}
addEventListener('scroll', () => { if (!izZ) izZ = requestAnimationFrame(izle); }, { passive: true });
SIRA.forEach((id, i) => { if (id === 'panel') return; const o = SIRA[i - 1], s = SIRA[i + 1], n = document.createElement('div'); n.className = 'sonraki'; n.innerHTML = `<a href="#/${o}">Önceki: ${adi(o)}</a>` + (s ? `<a href="#/${s}">Sonraki: ${adi(s)}</a>` : ''); $('#p-' + id).appendChild(n); });

let acikSayfa = '', okumaZ;
// açılışta yeniden çizilen sayfalar: süre, gün ve başka sayfada yazılan bilgi değişmiş olabilir
const SAYFACIZ = { takip: () => { if (!nuDuzen) { const s = $('#nuF_cz').value; nuCzListe(); $('#nuF_cz').value = s; if (!$('#nuF_cz').value) $('#nuF_cz').value = '0'; } nuCiz(); }, cizelge: () => czCiz(), numune: () => etKur(), pozitif: () => pzCiz(), izolasyon: () => kpCiz(), personel: () => piCiz(), sevk: () => svCiz(), mevsim: () => mvCiz() };
function git() {
  const [sayfa0, alt, bolum] = location.hash.replace(/^#\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch (h) { return x; } });
  const sayfa = SIRA.includes(sayfa0) ? sayfa0 : 'panel';
  const degisti = sayfa !== acikSayfa; acikSayfa = sayfa;
  $$('.sayfa').forEach(s => s.classList.toggle('acik', s.id === 'p-' + sayfa));
  $$('#yan a').forEach(a => { const v = a.dataset.git === sayfa; a.classList.toggle('acik', v); v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  document.body.classList.remove('menuacik'); $('.menuac').setAttribute('aria-expanded', 'false');
  document.title = (sayfa === 'panel' ? '' : adi(sayfa) + ' · ') + 'İZCİ Sürveyans Rehberi';
  let hedef = null;
  if (sayfa === 'hastaliklar') { hastaGoster(alt); if (bolum) hedef = $('#h-' + CSS.escape(bolum)); }
  else if (sayfa === 'kiyas') kiyasCiz(alt);
  else if (sayfa === 'duvar' && DV.some(p => p.id === alt)) { dvId = alt; dvCiz(); }
  else if (sayfa === 'numune' && nmBul(alt)) { nmSec(alt); hedef = $('#numune-sec'); }
  else if (sayfa === 'pozitif' && PZ_ID.includes(alt)) { pzId = alt; pzCiz(); hedef = $('#pzAlan'); }
  else if (sayfa === 'kartlar') { if (alt && hasta(alt)) kartBasla(alt); else if (degisti && !ks.sira.length) kartBasla(); }
  else if (sayfa === 'sorunlar' && alt) { sorunSuz('', ''); hedef = $('#sorun-' + CSS.escape(alt)); if (hedef) hedef.open = true; }
  else if (sayfa === 'olaylar' && alt) { hedef = $('#olay-' + CSS.escape(alt)); if (hedef) hedef.open = true; }
  else if (sayfa === 'icd' && alt) { $('#icdAra').value = alt; icdCiz(); }
  else if (sayfa === 'sozluk' && alt) { $('#sozlukAra').value = alt; sozlukCiz(); }
  else if (sayfa === 'matris' && alt) { $('#matrisAra').value = alt; matrisCiz(); }
  else if (alt) { const g = $('.sekme[data-g="' + sayfa + '"][data-s="' + CSS.escape(alt) + '"]'); if (g) sekmeAc(sayfa, alt); hedef = $('#' + CSS.escape(sayfa + '-' + alt)); }
  if (hedef) requestAnimationFrame(() => hedef.scrollIntoView({ block: 'start' })); else if (degisti || !alt || sayfa === 'hastaliklar') scrollTo(0, 0);
  clearTimeout(okumaZ); if (YOL.includes(sayfa) && !D.okundu[sayfa]) okumaZ = setTimeout(() => { D.okundu[sayfa] = 1; kaydet(); okumaCiz(); }, 20000);
  if (degisti) { const a = $('#yan a.acik'); if (a) { const g = a.closest('.mgrup'); g.classList.remove('kapali'); const u = $('button', g); if (u) u.setAttribute('aria-expanded', 'true'); const r = a.getBoundingClientRect(), y = $('#yan').getBoundingClientRect(); if (r.top < y.top || r.bottom > y.bottom) $('#yan').scrollTop += r.top - y.top - y.height / 2; } if (sayfa === 'sunum') snCiz(); if (sayfa === 'duvar') dvCiz(); if (sayfa === 'panel') panelCizelge(); if (SAYFACIZ[sayfa]) SAYFACIZ[sayfa](); }
  okumaCiz(); yenidenCiz(); requestAnimationFrame(izle);
}
addEventListener('hashchange', git);
function sekmeAc(g, s) { $$('.sekmeler[data-sekme="' + g + '"] button').forEach(b => b.classList.toggle('acik', b.dataset.s === s)); $$('.sekme[data-g="' + g + '"]').forEach(b => b.classList.toggle('acik', b.dataset.s === s)); }
$$('.sekmeler button').forEach(b => b.onclick = () => sekmeAc(b.parentNode.dataset.sekme, b.dataset.s));

function okumaCiz() {
  const n = YOL.filter(y => D.okundu[y]).length;
  $('#okumaSayac').textContent = n + ' / ' + YOL.length + ' bölüm'; $('#okumaCubuk').style.width = n / YOL.length * 100 + '%';
  $('#ogrenmeYolu').innerHTML = YOL.map(y => `<a href="#/${y}" class="${D.okundu[y] ? 'okundu' : ''}"><span>${D.okundu[y] ? '✓' : ''}</span>${adi(y)}</a>`).join('');
  $$('#yan a').forEach(a => a.classList.toggle('okundu', !!D.okundu[a.dataset.git]));
}

// ------------------------------------------------------------ görünüm
function temaUygula() { const k = D.tema || (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik'); document.documentElement.dataset.tema = k; }
const YAZI = [16, 17.5, 19.5];
const yaziUygula = () => document.documentElement.style.setProperty('--boy', YAZI[D.yazi] + 'px');
if (!YAZI[D.yazi]) D.yazi = 0;

// ------------------------------------------------------------ panel
const IKON = {
  dalga: '<path d="M2 15h4l2-4 3 7 4-13 3 10h4"/>', telefon: '<path d="M6 3h3l2 5-2.500 1.500a11 11 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z"/>', nokta: '<circle cx="7" cy="8" r="2.500"/><circle cx="16" cy="7" r="2"/><circle cx="13" cy="15" r="3"/><circle cx="6" cy="17" r="1.500"/><circle cx="19" cy="17" r="1.500"/>',
  pati: '<circle cx="6" cy="11" r="1.800"/><circle cx="10" cy="6" r="1.800"/><circle cx="15" cy="6" r="1.800"/><circle cx="19" cy="11" r="1.800"/><path d="M12.500 11c3 0 5.500 3.500 5.500 6 0 1.800-1.500 2.500-3 2.500-1 0-1.600-.500-2.500-.500s-1.500.500-2.500.500c-1.500 0-3-.700-3-2.500 0-2.500 2.500-6 5.500-6Z"/>',
  tup: '<path d="M8 3h8M9.500 3v14a2.500 2.500 0 0 0 5 0V3M9.500 11h5"/>', arti: '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M12 12v5M9.500 14.500h5"/>', kalkan: '<path d="m12 3 8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6ZM12 8v7M8.500 11.500h7"/>',
  kalem: '<path d="m4 20 1-4L16 5l3 3L8 19l-4 1ZM14 7l3 3"/>', ok: '<path d="M4 12h9M10 8l4 4-4 4M18 5v14"/>', esit: '<path d="M5 9h14M5 15h14M16 4 8 20"/>', mercek: '<circle cx="10.500" cy="10.500" r="6"/><path d="m15 15 5 5M8 10.500h5M10.500 8v5"/>', konusma: '<path d="M4 5h16v11h-9l-4 4v-4H4zM8 9h8M8 12h5"/>', saat: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', grup: '<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.300"/><path d="M2.500 19c.500-3.500 2.700-5.500 5.500-5.500s5 2 5.500 5.500M15 13.700c3 0 5.500 1.500 6 4.300"/>'
};
$('#durumlar').innerHTML = [...DURUMLAR.filter(d => d.acil), ...DURUMLAR.filter(d => !d.acil)].map(d => `<a href="#/${d.git}" class="${d.acil ? 'acil' : ''}"><svg viewBox="0 0 24 24" aria-hidden="true">${IKON[d.ikon]}</svg><b>${d.ad}</b><span>${d.alt}</span>${d.acil ? '<em>Önce telefon</em>' : ''}</a>`).join('');
{ const d = new Date(); $('#gunKutu').innerHTML = `<b>${d.getDate()} ${AY[d.getMonth()]}</b>${GUN[d.getDay()]}`; }

const CETVEL = [
  [0, 'Hemen', 'Özellikli hastalıkta telefonla ihbar (tanıdan)', 1], [6, '6 saat', 'Bildirimin hedef süresi (tanıdan)', 1], [24, '24 saat', 'Bildirimin yasal sınırı (tanıdan)', 1],
  [72, '72 saat', 'Kızamık temaslısına aşının son saati (temastan) ve kaydedilen formun kilitlenmesi (kayıttan)', 0], [168, '7 gün', 'Kuduz immünglobulininin son günü (ilk dozdan)', 0],
  [504, '21 gün', 'Kızamık ve boğmaca temaslı izleminin sonu (son temastan)', 0], [720, '30 gün', 'Bildirim artık "çok geç" sayılır (tanıdan)', 0]
];
function cetvelCiz() {
  const v = $('#cetvelZaman').value, t = v ? new Date(v) : null, simdi = Date.now();
  $('#cetvel').innerHTML = CETVEL.map(([s, e, a, k]) => { const d = t && !isNaN(t) ? new Date(t.getTime() + s * 36e5) : null; return `<li class="${k ? 'kirmizi' : ''} ${d && s && s < 72 && d < simdi ? 'gecti' : ''}"><b>${e}</b><span>${a}</span><time>${d ? saatli(d) + (s && s < 72 && d < simdi ? ' · geçti' : '') : ''}</time></li>`; }).join('');
}
{ const d = new Date(); $('#cetvelZaman').value = isoGun(d) + 'T' + iki(d.getHours()) + ':' + iki(d.getMinutes()); }
$('#cetvelZaman').oninput = cetvelCiz;

// ------------------------------------------------------------ işaret listeleri
const donem = { gunluk: () => isoGun(new Date()), haftalik: () => { const d = bugun(); return 'h' + isoGun(ekle(d, -((d.getDay() + 6) % 7))); }, aylik: () => isoGun(new Date()).slice(0, 7), yarim: () => new Date().getFullYear() + (new Date().getMonth() < 6 ? '-ilk' : '-son'), yillik: () => 'y' + new Date().getFullYear(), tek: () => 'tek' };
const isaretli = (t, id) => D.isaret[id] === donem[t]();
const madde = (t, [id, ad, g]) => `<li><label><input type="checkbox" data-t="${t}" data-id="${id}" ${isaretli(t, id) ? 'checked' : ''}><span>${ad}${g ? ` <a href="#/${g}">Aç</a>` : ''}</span></label></li>`;
const ILK = {
  ilkGun: [['i1', 'İZCİ\'ye kendi hesabınla gir, profilindeki telefonu kontrol et'], ['i2', 'HBYS\'de sürveyans sorumlusu listesinin açıldığını gör; açılmıyorsa yetki iste'], ['i3', 'Önceki sorumludan telefonları ve bekleyen işleri al'], ['i4', 'İl ve ilçe bulaşıcı hastalıklar biriminin numarasını kaydet'], ['i5', '2025 Yönergesi\'ni oku, çıktısını klasöre koy', 'yonerge/nerede'], ['i6', 'Görev yazını al: kim, hangi tarihten, yedeğin kim?', 'yonerge/belgeler']],
  ilkHafta: [['i7', 'Son 30 günün gönderilmiş bildirimlerini oku'], ['i8', 'Açık listede bekleyen eski vakaları kapat'], ['i9', 'ABE grafiğini aç, son bir yılın sinyallerine bak'], ['i10', 'Acil, çocuk ve dahiliye hekimleriyle tanış'], ['i11', 'Laboratuvarla günlük pozitif listesinde ve telefonla söylenecek sonuçlarda anlaş', 'pozitif/anlasma'], ['i22', 'Örneğin hangi laboratuvara, hangi araçla, hangi gün gittiğini ile sor ve yaz', 'numune/akis'], ['i12', 'Bir suçiçeği formunu yanında bilen biriyle doldur'], ['i19', '"Kurumun hazır mı?" listesini doldur', 'yonerge/denetim']],
  ilkAy: [['i13', 'Bildirim oranı ve zamanındalığı kendin hesapla'], ['i14', 'Kurum içi talimatı ve nöbet talimatını hazırla', 'yonerge/kurumici'], ['i15', 'Kod listesinin güncelliğini firmaya doğrulat'], ['i16', 'KRT yetkini kontrol et'], ['i17', 'İlçe ekibiyle bir saha incelemesine katıl'], ['i23', 'Bir paketi laboratuvarla birlikte baştan sona hazırla', 'numune/paket'], ['i24', 'İzolasyon odasını, kapı kartını ve N95 dolabını yerinde gör', 'izolasyon/kapi'], ['i20', 'Gelen her vakayı çizelgeye yazmaya başla', 'cizelge'], ['i21', 'Acil hekimlerine on dakikalık sunumu yap, duvar kartlarını as', 'sunum'], ['i18', 'Mini sınavda 20 soruluk denemeden 18 ve üstü al', 'sinav']]
};
function listeleriCiz() {
  $('#gunListe').innerHTML = LISTELER.gunluk.maddeler.map(m => madde('gunluk', m)).join('');
  $('#listeAlan').innerHTML = Object.entries(LISTELER).map(([t, l]) => `<div class="kart"><h3>${l.ad}</h3><p class="soluk kucuk">${l.aciklama}</p><ul class="isaretli">${l.maddeler.map(m => madde(t, m)).join('')}</ul></div>`).join('');
  for (const k in ILK) $('#' + k).innerHTML = ILK[k].map(m => madde('tek', m)).join('');
  gunSay();
}
function gunSay() { const l = LISTELER.gunluk.maddeler, n = l.filter(m => isaretli('gunluk', m[0])).length; $('#gunSayac').textContent = n + ' / ' + l.length; $('#gunCubuk').style.width = n / l.length * 100 + '%'; }
document.addEventListener('change', e => { const k = e.target; if (!k.dataset || !k.dataset.id) return; if (k.checked) D.isaret[k.dataset.id] = donem[k.dataset.t](); else delete D.isaret[k.dataset.id]; $$('input[data-id="' + k.dataset.id + '"]').forEach(x => x.checked = k.checked); kaydet(); gunSay(); });

// ------------------------------------------------------------ sinyal hesabı (EARS C1–C3; C4 öğretici yaklaşım)
const ort = a => a.reduce((x, y) => x + y, 0) / a.length;
const sap = a => { const o = ort(a); return Math.sqrt(a.reduce((x, y) => x + (y - o) ** 2, 0) / (a.length - 1)); };
function sinyaller(v, i) {
  const s = [], z = (t, bas, son) => { if (t + bas < 0) return null; const p = v.slice(t + bas, t + son + 1); return (v[t] - ort(p)) / Math.max(sap(p), .5); };
  const c1 = z(i, -7, -1), c2 = z(i, -9, -3);
  if (c1 !== null && c1 > 3) s.push('C1');
  if (c2 !== null && c2 > 3) s.push('C2');
  if (i >= 11) { let t = 0; for (let k = i - 2; k <= i; k++) t += Math.max(0, z(k, -9, -3) - 1); if (t > 2 && v[i] > ort(v.slice(i - 9, i - 2))) s.push('C3'); }
  if (i >= 63) { const p = []; for (let k = 1; k <= 9; k++) p.push(v[i - 7 * k]); if (v[i] > ort(p) + 3 * Math.max(sap(p), 1)) s.push('C4'); }
  return s;
}
const ort7 = (v, i) => { const p = v.slice(Math.max(0, i - 6), i + 1); return ort(p); };
// sabit tohumlu örnek seri: hafta sonu düşük, pazartesi yüksek
function seri(n) { let t = 20261226; const r = () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648; const C = [.62, 1.45, 1.12, 1, .98, 1.02, .7]; const son = bugun(), v = [], g = []; for (let i = 0; i < n; i++) { const d = ekle(son, i - n); g.push(d); v.push(Math.max(0, Math.round(8 * C[d.getDay()] + (r() - .5) * 4.500))); } return { v, g }; }

const CIZIM = new Map();
const yenidenCiz = () => CIZIM.forEach((f, k) => { const w = k.clientWidth; if (w && Math.abs(w - (k._w || 0)) > 4) { k._w = w; f(); } });
let boyZ; addEventListener('resize', () => { clearTimeout(boyZ); boyZ = setTimeout(yenidenCiz, 150); });
function cizgiGrafik(kap, v, g, bas, etiket) {
  CIZIM.set(kap, () => cizgiGrafik(kap, v, g, bas, etiket));
  const W = Math.max(300, Math.round(kap.clientWidth || 760)), H = W < 520 ? 230 : 260, sol = 34, sag = 14, ust = 34, alt = 28, n = v.length - bas;
  const enB = Math.max(10, ...v.slice(bas)), adim = enB > 40 ? 20 : enB > 20 ? 10 : 5, tepe = Math.ceil(enB * 1.12 / adim) * adim;
  const x = k => sol + (W - sol - sag) * k / (n - 1), y = d => ust + (H - ust - alt) * (1 - d / tepe);
  const yol = f => Array.from({ length: n }, (_, k) => (k ? 'L' : 'M') + x(k).toFixed(1) + ' ' + y(f(bas + k)).toFixed(1)).join('');
  let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${etiket}">`;
  for (let d = 0; d <= tepe; d += adim) s += `<line x1="${sol}" x2="${W - sag}" y1="${y(d)}" y2="${y(d)}" stroke="var(--izgara)"/><text x="${sol - 7}" y="${y(d) + 4}" text-anchor="end">${d}</text>`;
  for (let k = 0; k < n; k += W / n * 7 < 52 ? 14 : 7) s += `<text x="${x(k)}" y="${H - 8}" text-anchor="${k ? 'middle' : 'start'}">${kisaGun(g[bas + k])}</text>`;
  s += `<path d="${yol(i => ort7(v, i))}" fill="none" stroke="var(--seri2)" stroke-width="2" stroke-linejoin="round"/><path d="${yol(i => v[i])}" fill="none" stroke="var(--seri1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  const satir = []; let sonIm = null;
  for (let k = 0; k < n; k++) {
    const i = bas + k, c = sinyaller(v, i); satir.push([g[i], v[i], ort7(v, i), c]); if (!c.length) continue;
    const cx = Math.min(Math.max(x(k), sol + 16), W - sag - 4); let cy = y(v[i]);
    if (sonIm && cx - sonIm[0] < 27 && Math.abs(cy - sonIm[1]) < 26) cy = sonIm[1] - 27; if (cy < 36) cy = 36; sonIm = [cx, cy];
    if (c.includes('C4')) s += `<line x1="${x(k)}" x2="${x(k)}" y1="${y(v[i])}" y2="${cy - 9}" stroke="#C22A2B"/><circle cx="${cx}" cy="${cy - 19}" r="12.500" fill="#C22A2B" stroke="var(--yuzey)" stroke-width="2"/><text x="${cx}" y="${cy - 15}" text-anchor="middle" style="fill:#fff;font-weight:600;font-size:11px">C4</text>`;
    else { const m = c.join('-'), w = m.length * 7 + 8, bx = Math.min(cx - w / 2, W - sag - w); s += `<line x1="${x(k)}" x2="${x(k)}" y1="${y(v[i])}" y2="${cy - 7}" stroke="var(--seri2)"/><rect x="${bx}" y="${cy - 25}" width="${w}" height="18" rx="3" fill="var(--yuzey)" stroke="var(--seri2)"/><text x="${bx + w / 2}" y="${cy - 12}" text-anchor="middle" style="fill:var(--yazi);font-size:11px">${m}</text>`; }
  }
  s += `<line class="imlec" y1="${ust}" y2="${H - alt}" stroke="var(--ikincil)" visibility="hidden"/><rect class="yakala" x="${sol}" y="0" width="${W - sol - sag}" height="${H}" fill="transparent"/></svg>`;
  kap.className = 'grafik';
  kap.innerHTML = '<div class="lejant"><span><i style="background:var(--seri1)"></i>Günlük vaka</span><span><i style="background:var(--seri2)"></i>7 günlük ortalama</span><span><i class="nokta"></i>C4</span><span><i class="kutu"></i>C1, C2, C3</span></div>' + s + '<div class="balon" hidden></div><details><summary>Tablo olarak göster</summary><div class="tablokap"><table><thead><tr><th>Tarih</th><th>Vaka</th><th>Ortalama</th><th>Sinyal</th></tr></thead><tbody>' + satir.slice().reverse().map(r => `<tr><td>${uzunGun(r[0])}</td><td>${r[1]}</td><td>${sayi(r[2])}</td><td>${r[3].join(', ') || '–'}</td></tr>`).join('') + '</tbody></table></div></details>';
  const svg = $('svg', kap), im = $('.imlec', kap), b = $('.balon', kap);
  const oynat = e => { const r = svg.getBoundingClientRect(), k = Math.max(0, Math.min(n - 1, Math.round(((e.clientX - r.left) / r.width * W - sol) / (W - sol - sag) * (n - 1)))), q = satir[k]; im.setAttribute('x1', x(k)); im.setAttribute('x2', x(k)); im.setAttribute('visibility', 'visible'); b.hidden = false; b.innerHTML = `${uzunGun(q[0])}<br>Vaka sayısı: <b>${q[1]}</b><br>Ortalama: <b>${sayi(q[2], 2)}</b>${q[3].length ? '<br>Sinyal: <b>' + q[3].join(', ') + '</b>' : ''}`; const px = x(k) / W * r.width; b.style.top = '34px'; b.style.left = (px > r.width / 2 ? px - b.offsetWidth - 14 : px + 14) + 'px'; };
  const yak = $('.yakala', kap); yak.addEventListener('pointermove', oynat); yak.addEventListener('pointerdown', oynat); yak.addEventListener('pointerleave', () => { b.hidden = true; im.setAttribute('visibility', 'hidden'); });
}
const S = seri(112);
{ const o = { v: S.v.slice(), g: S.g }, n = o.v.length; // öyküsü olan örnek: önce yavaş artış, sonra belirgin sıçrama
  o.v[n - 24] += 4; o.v[n - 23] += 5; o.v[n - 22] += 6; o.v[n - 4] = 21; o.v[n - 3] = 15; o.v[n - 2] = 10; o.v[n - 1] = 8;
  cizgiGrafik($('#panelGrafik'), o.v, o.g, n - 42, 'Örnek ABE grafiği: günlük vaka, ortalama ve sinyaller'); cizgiGrafik($('#ornekGrafik'), o.v, o.g, n - 56, 'Örnek ABE grafiği, son 8 hafta'); }
// sinyal deneme
{ const n = S.v.length, ad = ['Üç gün önce', 'Önceki gün', 'Dün'], bas = [S.v[n - 3], S.v[n - 2], S.v[n - 1]];
  $('#simAlan').innerHTML = ad.map((a, k) => `<label>${a} (${GUN[S.g[n - 3 + k].getDay()]}): <b id="simD${k}"></b><input type="range" min="0" max="40" value="${bas[k]}" id="sim${k}"></label>`).join('');
  const ANLAM = { C1: 'ani artış', C2: 'süren artış', C3: 'birkaç günlük birikim', C4: 'aynı haftanın günlerine göre de fazla' };
  const c = () => { const v = S.v.slice(); [0, 1, 2].forEach(k => { v[n - 3 + k] = +$('#sim' + k).value; $('#simD' + k).textContent = v[n - 3 + k] + ' vaka'; }); cizgiGrafik($('#simGrafik'), v, S.g, n - 35, 'Sinyal deneme grafiği'); const r = sinyaller(v, n - 1);
    $('#simSonuc').innerHTML = '<b>Dün için:</b> ' + (r.length ? r.map(q => `<span><span class="sinyal ${q === 'C4' ? 'c4' : ''}">${q}</span> ${ANLAM[q]}</span>`).join(' ') : 'sinyal yok, sayı olağan sınırda.'); };
  [0, 1, 2].forEach(k => $('#sim' + k).oninput = c); c(); }

// ------------------------------------------------------------ C4 karar yardımcısı
const AGAC = {
  b: ['Sinyalin olduğu günden önce sayılar birden sıfıra ya da çok düşük değere inmiş mi?', [['Evet, kesinti var gibi', 'v'], ['Hayır, düzenli', 'm']]],
  v: ['Listedeki hastaların muayene tarihleri farklı günlere mi ait?', [['Evet, eski günler topluca gönderilmiş', 'k'], ['Hayır, hepsi o gün', 'm']]],
  k: ['Yığılanları ayırınca kalan sayı hâlâ olağanın üstünde mi?', [['Evet', 'm'], ['Hayır', 'S1']]],
  m: ['Hastaların arasında ortak yer, yemek, su, okul ya da etkinlik var mı?', [['Evet', 'a'], ['Hayır', 'y'], ['Bilmiyorum, kayıtta yazmıyor', 'S5']]],
  a: ['Aşağıdakilerden biri var mı: kanlı ishal, ağır hasta ya da ölüm, okul / yurt / hastane, aynı sudan şüphe?', [['Evet', 'S2'], ['Hayır', 'S3']]],
  y: ['Bugünkü başvurular da olağanın üstünde mi?', [['Evet, sürüyor', 'g'], ['Hayır, düştü', 'S4'], ['Henüz belli değil', 'S6']]],
  g: ['Geçmiş 3 yılın aynı haftalarında da benzer artış var mı?', [['Evet, her yıl oluyor', 'S7'], ['Hayır ya da bakamadım', 'S3']]],
  S1: ['orta', 'Veri yığılması', ['Neden topluca gittiğini bilgi işlemden öğren.', 'Notuna "veri yığılması" yaz.', 'Yarının sayısına yeniden bak.'], 'Veri yığılması; gerçek artış saptanmadı.'],
  S2: ['kotu', 'Hemen telefon: İlçe Sağlık, başhekimlik, enfeksiyon kontrol ekibi', ['Yer, sayı, başlangıç saati ve belirtiyi söyle; konuştuğun kişiyi ve saati yaz.', 'Hekimden dışkı örneği istemesini rica et.', 'Şüpheli su ve yemeğin kullanımı durdurulsun; su örneği klorlamadan önce alınsın.', 'Vaka listesini başlat.'], 'Ortak kaynak düşündüren kümelenme; ivedi bildirim yapıldı.'],
  S3: ['kotu', 'Aynı gün İlçe Sağlık\'a haber ver', ['Vaka listesini hazırla ve gönder.', 'Öğleden sonra yeniden say.', 'Örnek alınmasını hekimle konuş.', 'Artış sürerse salgın incelemesi sayfasına geç.'], 'Olağan üstü artış; ilçeye bildirildi, izleniyor.'],
  S4: ['iyi', 'Geçici artış: yaz ve izle', ['Değerlendirme notunu doldur.', 'İki gün daha grafiğe bak.'], 'Ortak nokta yok, ertesi gün düştü; geçici artış.'],
  S5: ['orta', 'Önce bilgiyi tamamla', ['Beş–on hastayı ya da yakınını ara: nerede yaşıyor, son 3 günde ne yedi, hangi suyu içiyor, evde başka hasta var mı?', 'Nöbetçi hekime sor.', 'Yanıtlarla bu soruya yeniden dön.'], 'Kayıtlarda maruziyet bilgisi yok; hastalardan soruluyor.'],
  S6: ['orta', '12–24 saat izle', ['Öğlen ve akşam yeniden say.', 'Yeni gelenlere köy, su ve yemek sorulmasını iste.', 'Yarın sabah bu yardımcıyı tekrar çalıştır.'], 'Ortak nokta saptanmadı; 24 saat izlemde.'],
  S7: ['iyi', 'Mevsimsel artış olabilir', ['Üç yılın sayısını notuna yaz.', 'İlçeye bilgi ver; komşu ilçelerde de var mı sor.', 'Sayılar geçen yılların da üstüne çıkarsa ilçeyle yeniden değerlendir.'], 'Geçmiş yılların aynı dönemiyle uyumlu mevsimsel artış.']
};
let c4Yol = [];
function c4Ciz(id) {
  const k = $('#c4Yardimci'), d = AGAC[id];
  if (/^S/.test(id)) k.innerHTML = `<div class="sonuc ${d[0]}"><b>${d[1]}</b></div><ol class="adimlar sik">${d[2].map(x => '<li>' + x + '</li>').join('')}</ol><button class="dugme" data-c4not="${id}">Sonucu değerlendirme notuna yaz</button> <button class="dugme ince" data-c4="b">Baştan başla</button>`;
  else k.innerHTML = `<p class="soluk kucuk">Soru ${c4Yol.length + 1}</p><h3>${d[0]}</h3><div class="secenekler">${d[1].map(([a, g]) => `<button data-c4="${g}">${a}</button>`).join('')}</div>${c4Yol.length ? '<button class="dugme ince" data-c4geri="1">Geri</button>' : ''}`;
  k.dataset.id = id;
}
$('#c4Yardimci').onclick = e => { const b = e.target.closest('button'); if (!b) return; const k = $('#c4Yardimci');
  if (b.dataset.c4geri) c4Ciz(c4Yol.pop()); else if (b.dataset.c4not) { $('#nt_karar').value = AGAC[b.dataset.c4not][3]; notCiz(); $('#abe-not').scrollIntoView(); }
  else if (b.dataset.c4) { if (b.dataset.c4 === 'b') c4Yol = []; else c4Yol.push(k.dataset.id); c4Ciz(b.dataset.c4); } };
c4Ciz('b');

// ------------------------------------------------------------ değerlendirme notu
const NOTALAN = [['tarih', 'Sinyal tarihi', 'date'], ['grup', 'Grup', ['ABE', 'Grip benzeri hastalık', 'Bulaşıcı akut hepatit', 'Makülopapüler döküntülü', 'Veziküllü']], ['sinyal', 'Sinyal', ['C4', 'C1', 'C2', 'C3', 'C2-C3', 'C1-C2-C3']], ['vaka', 'Vaka sayısı', 'number'], ['ort', 'Ortalama', 'text'], ['mukerrer', 'Ayıklanan mükerrer', 'number'], ['ortak', 'Ortak nokta', 'text'], ['haber', 'Haber verilen kişi ve saat', 'text'], ['karar', 'Karar', 'text']];
$('#notAlan').innerHTML = NOTALAN.map(([id, a, t]) => `<label>${a} ${Array.isArray(t) ? `<select id="nt_${id}">${t.map(o => `<option>${o}</option>`).join('')}</select>` : `<input type="${t}" id="nt_${id}" ${t === 'number' ? 'min="0"' : ''}>`}</label>`).join('');
$('#nt_tarih').value = isoGun(ekle(bugun(), -1));
function notCiz() {
  const a = {}; NOTALAN.forEach(([id]) => a[id] = $('#nt_' + id).value.trim()); const t = gunOku(a.tarih), bos = '…………';
  $('#notCikti').textContent = `SİNYAL DEĞERLENDİRME NOTU\nDüzenlenme: ${uzunGun(new Date())} ${new Date().getFullYear()}\n\n1. Sinyal: ${t ? uzunGun(t) : bos}, ${a.grup}, ${a.sinyal}. Vaka sayısı ${a.vaka || bos}, 7 günlük ortalama ${a.ort || bos}.\n2. İncelenen kayıt: Acil servis muayeneleri tek tek incelendi. Mükerrer kayıt: ${a.mukerrer || '0'}.\n3. Ortak nokta: ${a.ortak || 'Saptanmadı.'}\n4. Haber verilen: ${a.haber || bos}\n5. Karar: ${a.karar || bos}\n\nDeğerlendiren: ${bos}`;
}
$('#notAlan').addEventListener('input', notCiz); notCiz();

/*KLINIK*/

// ------------------------------------------------------------ tablolar
$('#surecTablo').innerHTML = SURECLER.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
$('#menuTablo').innerHTML = MENU.map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
$('#etkenTablo').innerHTML = ETKENLER.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');
const hucre = (v, tel) => v === 'T' ? '<span class="t">Tek vakada</span>' : v[0] === 'E' ? `<span class="e ${tel ? 'tel' : ''}">Evet${kacir(v.slice(1))}</span>` : `<span class="h">Hayır${kacir(v.slice(1)).replace(/E\)/, 'evet)')}</span>`;
function matrisCiz() { const q = sade($('#matrisAra').value), y = $('#matrisIhbar').checked, l = MATRIS.filter(r => sade(r[0]).includes(q) && (!y || r[4] !== 'H')); $('#matrisSayac').textContent = l.length + ' hastalık'; $('#matrisTablo').innerHTML = l.map(r => `<tr><td>${r[0]}</td>${r.slice(1, 4).map(v => `<td>${hucre(v)}</td>`).join('')}<td>${hucre(r[4], 1)}</td></tr>`).join('') || '<tr><td colspan="5">Bu adla hastalık bulunamadı.</td></tr>'; }
$('#matrisAra').oninput = $('#matrisIhbar').onchange = matrisCiz;
function icdCiz() { const q = sade($('#icdAra').value.trim()), l = ICD.filter(r => sade(r.join(' ')).includes(q)); $('#icdSayac').textContent = l.length + ' kod'; $('#icdTablo').innerHTML = l.map(r => `<tr><td><b>${r[1]}</b></td><td>${r[0]}</td><td>${r[2]}</td></tr>`).join('') || '<tr><td colspan="3">Bu kod listede yok. Bildirimi zorunlu olmayabilir ya da ayrı ekrandan bildirilir (kuduz riskli temas, laboratuvar etkeni).</td></tr>'; }
$('#icdAra').oninput = icdCiz;
SOZLUK.sort((a, b) => a[0].localeCompare(b[0], 'tr'));
function sozlukCiz() { const q = sade($('#sozlukAra').value); $('#sozlukListe').innerHTML = SOZLUK.filter(r => sade(r[0] + ' ' + r[1]).includes(q)).map(r => `<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('') || '<p>Terim bulunamadı.</p>'; }
$('#sozlukAra').oninput = sozlukCiz;

// ------------------------------------------------------------ sorunlar
const KONULAR = ['Tümü', 'En sık', ...new Set(SORUNLAR.map(s => s.konu))]; let konu = 'Tümü';
$('#sorunListe').innerHTML = SORUNLAR.map(s => `<details id="sorun-${s.id}"><summary>${s.soru}<span class="rozet">${s.konu}</span></summary><div><h3>Neden olur?</h3><ul class="liste sik">${s.neden.map(x => '<li>' + x + '</li>').join('')}</ul><h3>Ne yaparsın?</h3><ol class="adimlar sik">${s.cozum.map(x => '<li>' + x + '</li>').join('')}</ol>${s.ipucu ? `<div class="not ipucu">${s.ipucu}</div>` : ''}</div></details>`).join('') + '<p id="sorunYok" hidden>Bu aramaya uyan sorun yok. Başka bir sözcük dene ya da konuyu "Tümü" yap.</p>';
function sorunSuz(q, k) {
  if (q !== undefined) $('#sorunAra').value = q; if (k !== undefined) konu = k || 'Tümü';
  const s = sade($('#sorunAra').value); let n = 0;
  SORUNLAR.forEach(x => { const v = (konu === 'Tümü' || x.konu === konu || (konu === 'En sık' && x.cok)) && sade([x.soru, x.konu, ...x.neden, ...x.cozum, x.ipucu].join(' ')).includes(s); $('#sorun-' + x.id).hidden = !v; if (v) n++; });
  $('#sorunYok').hidden = n > 0; $('#sorunCip').innerHTML = KONULAR.map(g => `<button class="cip ${g === konu ? 'acik' : ''}" data-konu="${g}">${g}</button>`).join('');
}
$('#sorunAra').oninput = () => sorunSuz(); $('#sorunCip').onclick = e => { const b = e.target.closest('[data-konu]'); if (b) sorunSuz(undefined, b.dataset.konu); };

// ------------------------------------------------------------ olaylar
$('#olayListe').innerHTML = OLAYLAR.map(o => `<details id="olay-${o.id}"><summary>${o.ad}<span class="rozet">${o.sure}</span></summary><div><p>${o.giris}</p><ol class="adimlar">${o.adimlar.map((a, i) => `<li ${i ? 'hidden' : ''}><b>${a[0]}</b><br>${a[1]}</li>`).join('')}</ol><button class="dugme ince" data-olay="1">Sonraki adım</button><div class="not ornek" hidden><b>Bu olaydan kalan.</b> ${o.ders}</div></div></details>`).join('');
$('#olayListe').onclick = e => { const b = e.target.closest('[data-olay]'); if (!b) return; const k = b.parentNode, s = $$('.adimlar>li', k).find(x => x.hidden); if (s) s.hidden = false; if (!$$('.adimlar>li', k).some(x => x.hidden)) { b.hidden = true; $('.not', k).hidden = false; } };

// ------------------------------------------------------------ hesaplar
const oku = id => { const v = parseFloat($('#' + id).value); return isFinite(v) && v >= 0 ? v : NaN; };
const sonuc = (cls, buyuk, m) => `<div class="sonuc ${cls}"><b class="buyuk">${buyuk}</b><span>${m}</span></div>`;
const GIR = '<div class="sonuc">Sayıları yaz.</div>';
function hesapla() {
  let t = oku('hoTani'), b = oku('hoBil'), y = b / t * 100;
  if (!(t > 0) || isNaN(b)) $('#hoSonuc').innerHTML = GIR; else { const i = y < 80 ? 0 : y < 85 ? 1 : y < 90 ? 2 : y < 95 ? 3 : 4, gerek = Math.ceil(t * .95 - 1e-9) - b; $('#hoSonuc').innerHTML = sonuc(y > 100 ? 'orta' : i === 4 ? 'iyi' : i > 1 ? 'orta' : 'kotu', '%' + sayi(y), y > 100 ? 'Bildirim tanıdan fazla: mükerrer ya da silinmemiş paket ara.' : `İl puanı ${i}, ilçe puanı ${[0, 3, 7, 11, 15][i]}. ` + (gerek > 0 ? `%95 için ${gerek} bildirim eksik.` : 'Hedefte.')); }
  t = oku('hzTop'); b = oku('hzAlti'); y = b / t * 100;
  if (!(t > 0) || isNaN(b)) $('#hzSonuc').innerHTML = GIR; else if (b > t) $('#hzSonuc').innerHTML = '<div class="sonuc kotu">İlk 6 saatte giden, toplamdan fazla olamaz.</div>'; else { const p = y < 75 ? 0 : y < 85 ? 1 : y < 95 ? 3 : 4, gerek = Math.ceil(t * .95 - 1e-9) - b; $('#hzSonuc').innerHTML = sonuc(p === 4 ? 'iyi' : p ? 'orta' : 'kotu', '%' + sayi(y), `Puan ${p}. ` + (gerek > 0 ? `Bu ay ${gerek} bildirim daha zamanında gitseydi %95 olurdu.` : 'Hedefte.')); }
  const m = MUD.map(q => oku('hm_' + q[0]) || 0), top = m.reduce((a, c) => a + c, 0), yap = m.slice(0, 4).reduce((a, c) => a + c, 0); y = top ? yap / top * 100 : 100;
  $('#hmSonuc').innerHTML = sonuc(y >= 90 ? 'iyi' : y >= 75 ? 'orta' : 'kotu', '%' + sayi(y), `Puan ${y >= 90 ? 2000 : y >= 75 ? 1000 : 0}. ` + (top ? `${top} vakanın ${yap} tanesinde iş yapılmış.` : 'İnceleme gerektiren vaka yok.'));
  const Y = oku('ahY'), YH = oku('ahYH'), N = oku('ahN'), NH = oku('ahNH');
  if (!(Y > 0) || !(N > 0) || isNaN(YH) || isNaN(NH)) $('#ahSonuc').innerHTML = GIR; else if (YH > Y || NH > N) $('#ahSonuc').innerHTML = '<div class="sonuc kotu">Hastalanan sayısı kişi sayısını geçemez.</div>'; else { const a = YH / Y * 100, c = NH / N * 100, r = c ? a / c : Infinity; $('#ahSonuc').innerHTML = sonuc(r >= 2 ? 'kotu' : 'iyi', '%' + sayi(a) + ' / %' + sayi(c), `Yiyenlerde %${sayi(a)}, yemeyenlerde %${sayi(c)} hastalanmış. ` + (a === 0 && c === 0 ? 'Hasta yok.' : isFinite(r) ? `Yiyenlerde ${sayi(r)} kat. ` : 'Yemeyenlerde hiç hasta yok. ') + (r >= 2 && a > 0 ? 'Bu yemek güçlü şüpheli.' : a || c ? 'Bu yemek tek başına açıklamıyor.' : '')); }
}
const MUD = [['a', 'İnceleme tamamlandı', 18], ['b', 'İnceleme devam ediyor', 3], ['c', 'Görüşme kabul edilmedi', 0], ['d', 'Ulaşılamadı', 1], ['e', 'Yeni bildirim', 2], ['f', 'Teyit ve inceleme bekleyen', 1], ['g', 'Yönlendirilen, işlem yok', 0]];
$('#hmAlan').innerHTML = MUD.map(q => `<label>${q[1]} <input type="number" min="0" id="hm_${q[0]}" value="${q[2]}"></label>`).join('');
$$('.hesap input').forEach(i => i.oninput = hesapla); hesapla();

const gunSinif = d => +d === +bugun() ? 'bugun' : '';
function krtCiz() {
  const t = gunOku($('#krtTarih').value), s = $('#krtSema').value; if (!t) { $('#krtSonuc').innerHTML = GIR; return; }
  const l = s === '4' ? [[0, '1. doz'], [3, '2. doz'], [7, '3. doz'], [14, '4. doz', 28]] : s === '211' ? [[0, '1. ve 2. doz, ayrı kollara'], [7, '3. doz'], [21, '4. doz']] : [[0, '1. doz'], [3, '2. doz']];
  $('#krtSonuc').innerHTML = '<ul class="takvim">' + l.map(([g, a, son]) => { const d = ekle(t, g); return `<li class="${gunSinif(d)}"><b>${uzunGun(d)}</b>${son ? `<b>– ${uzunGun(ekle(t, son))}</b>` : ''}<span>${a} (${son ? g + '–' + son : g}. gün)</span></li>`; }).join('') + `<li><b>${uzunGun(ekle(t, 7))}</b><span>İmmünglobulin gerekiyorsa son gün</span></li></ul><p class="soluk kucuk">Hayvanın 10 günlük gözlemi temas gününden sayılır. Şemayı hekim seçer.</p>`;
}
$('#krtTarih').value = isoGun(bugun()); $('#krtTarih').oninput = $('#krtSema').onchange = krtCiz;
const TEMAS = [['Kızamık', 21, 'Son temastan sonra 72 saat: aşı için son saat. 3. günden itibaren maske ve ateş takibi (HSGM 2025).', 3], ['Boğmaca', 21, 'Koruyucu antibiyotik kararını hekim verir (HSGM 2018).', 0], ['Suçiçeği', 21, 'Genel kuluçka süresi. Gebe, yenidoğan ve bağışıklığı baskılanmış kişi hemen hekime.', 0], ['Kızamıkçık', 23, 'Genel kuluçka süresi. Gebe temaslı önce.', 0], ['Kabakulak', 25, 'Genel kuluçka süresi.', 0], ['Meningokok', 10, 'Koruyucu antibiyotik için ilk 24 saat en iyisidir.', 1], ['Hepatit A', 45, 'Kuluçka 15–45 gün (HSGM 2018).', 0], ['KKKA (hasta kanı teması)', 14, 'Günde iki kez ateş ölçümü.', 0], ['Difteri', 10, 'Boğaz kültürü ve koruyucu tedavi hekim kararı.', 0], ['Kolera', 5, 'Genel kuluçka süresi.', 0], ['Mpox', 21, 'Güncel yazıyı ilden iste.', 0]];
$('#tmHastalik').innerHTML = TEMAS.map((t, i) => `<option value="${i}">${t[0]}</option>`).join('');
function temasCiz() { const t = gunOku($('#tmTarih').value), h = TEMAS[+$('#tmHastalik').value]; $('#tmSonuc').innerHTML = t ? `<ul class="takvim"><li><b>${uzunGun(t)}</b><span>Son temas (0. gün)</span></li>${h[3] ? `<li><b>${uzunGun(ekle(t, h[3]))}</b><span>${h[0] === 'Kızamık' ? 'Aşı için 72 saatin sonu' : 'Koruyucu ilaç için en iyi sürenin sonu'}</span></li>` : ''}<li class="bugun"><b>${uzunGun(ekle(t, h[1]))}</b><span>İzlemin son günü (${h[1]}. gün)</span></li></ul><p class="soluk">${h[2]}</p>` : GIR; }
$('#tmTarih').value = isoGun(bugun()); $('#tmTarih').oninput = $('#tmHastalik').onchange = temasCiz;
function kizCiz() { const t = gunOku($('#kzTarih').value); $('#kzSonuc').innerHTML = t ? `<ul class="takvim"><li class="gecti"><b>${uzunGun(ekle(t, -4))}</b><span>Bulaştırmaya başladığı gün</span></li><li><b>${uzunGun(t)}</b><span>Döküntü başladı</span></li><li class="gecti"><b>${uzunGun(ekle(t, 5))}</b><span>Bulaştırmanın ve izolasyonun son günü</span></li><li><b>${uzunGun(ekle(t, -18))} – ${uzunGun(ekle(t, -7))}</b><span>Mikrobu almış olabileceği aralık (7–18 gün kuluçka)</span></li></ul><p class="soluk">Bu dört gün öncesi ile beş gün sonrası arasında temas ettiği herkes temaslıdır.</p>` : GIR; }
$('#kzTarih').value = isoGun(bugun()); $('#kzTarih').oninput = kizCiz;

// iki listeyi karşılaştırma
function karsilastir() {
  const al = id => $('#' + id).value.split(/[\s,;]+/).map(x => x.trim()).filter(Boolean), a = al('krA'), b = al('krB'); if (!a.length || !b.length) { $('#krSonuc').innerHTML = '<div class="sonuc orta">İki kutuya da numaraları yapıştır.</div>'; return; }
  const tekrar = l => [...new Set(l.filter((x, i) => l.indexOf(x) !== i))], A = new Set(a), B = new Set(b), eksik = [...A].filter(x => !B.has(x)), fazla = [...B].filter(x => !A.has(x)), ortak = [...A].filter(x => B.has(x)).length;
  const kutu = (ad, l, m) => `<div class="kart"><h3>${ad}: ${l.length}</h3><p class="soluk kucuk">${m}</p>${l.length ? `<pre class="cikti" tabindex="0">${l.map(kacir).join('\n')}</pre>` : ''}</div>`;
  $('#krSonuc').innerHTML = sonuc(eksik.length ? 'orta' : 'iyi', ortak + ' / ' + A.size, 'HBYS kaydı karşı listede bulundu.') + '<div class="iki">' + kutu('HBYS\'de var, karşıda yok', eksik, 'Eksik bildirim: hata mesajına bak, yeniden gönder.') + kutu('Karşıda var, HBYS\'de yok', fazla, 'Tarih aralığı farklı olabilir ya da HBYS\'de tanı sonradan değişmiştir.') + kutu('HBYS listesinde tekrar eden', tekrar(a), 'Aynı numara iki kez listelenmiş.') + kutu('Karşı listede tekrar eden', tekrar(b), 'Hastane ve saha süreci iki satır olabilir ya da mükerrer bildirimdir.') + '</div>';
}

// hazır metinler
const METIN = [
  ['hekim', 'Hekime: eksik bildirim', 'Sayın Hocam, [tarih] günü saat [saat]\'te [tanı kodu] tanısı girdiğiniz hastanın bulaşıcı hastalık bildiriminde [vaka tipi / belirti başlama tarihi / tanı zamanı] alanı eksik. Dosya no: [protokol no]. Bildirimin ilk 6 saat içinde gitmesi gerekiyor, tamamlayabilir misiniz? Teşekkür ederim.'],
  ['ihbar', 'İlçe Sağlık\'a: özellikli vaka (telefon metni)', '[Hastane adı] sürveyans sorumlusuyum. [Hastalık adı] şüpheli bir vakamız var. Yaş [..], cinsiyet [..], [köy/mahalle]. Belirtiler [tarih]\'te başladı, [aşı durumu]. Hasta [izole edildi / yatırıldı / sevk edildi]. Örnek [alındı / alınacak]. Elektronik bildirim [gönderildi / gönderiliyor]. Kiminle görüşüyorum? Saati not alıyorum: [saat].'],
  ['kume', 'İlçe Sağlık\'a: kümelenme', '[Tarih aralığı] içinde acil servisimize [belirti] ile başvuran [sayı] kişinin [sayı] tanesi [köy / okul / etkinlik] ile bağlantılıdır. İlk şikâyet [tarih, saat]. Yaş aralığı [..]. Ağır hasta: [var / yok]. Örnek: [alındı / istendi]. Vaka listesi ektedir. Su ve gıda yönünden değerlendirilmesini arz ederim.'],
  ['firma', 'HBYS firmasına: gönderim hatası', 'Bulaşıcı hastalık bildirim paketi (214) e-Nabız\'a gönderilemiyor.\nEkran: [ekran adı]\nTarih ve saat: [..]\nSYS takip no: [..]\nHata metni: [aynen]\nTek kayıtta mı, tümünde mi: [..]\nMuayene paketi gitti mi: [evet / hayır]\nBildirim süresi yasal olarak sınırlı olduğundan ivedi dönüş rica ederim.'],
  ['sil', 'HBYS firmasına: hatalı bildirimi silme', 'Hatalı tanı ile gönderilen bulaşıcı hastalık bildiriminin (paket 214) silme paketiyle (200) e-Nabız\'dan silinmesi gerekiyor.\nSYS takip no: [..]\nGönderilen tanı: [..]\nDoğru tanı: [..]\nMuayenedeki tanı hekim tarafından düzeltildi: [evet / hayır]'],
  ['yetki', 'İl kullanıcı yöneticisine: yetki isteği', '[Hastane / İlçe] bünyesinde [tarih] itibarıyla bulaşıcı hastalık sürveyans sorumlusu olarak görevlendirildim. İZCİ\'de kurum kullanıcısı olarak tanımlanmamı, HSTS analizleri, Bildirim Zamanındalık Raporu ve Kuduz Riskli Temas ekranları için yetki verilmesini arz ederim. Görevlendirme yazısı ektedir.']
];
$('#metinListe').innerHTML = METIN.map(m => `<details><summary>${m[1]}</summary><div><pre class="cikti" tabindex="0">${kacir(m[2])}</pre><button class="dugme ince" data-is="metin" data-m="${m[0]}">Kopyala</button></div></details>`).join('');

// salgın eğrileri
function sutun(kap, v, ad) { const W = 380, H = 150, tb = 20, m = Math.max(...v), g = (W - 30) / v.length, y = d => 8 + (H - tb - 8) * (1 - d / (m + 1)); kap.className = 'grafik'; kap.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${ad}: günlere göre ${v.join(', ')} vaka"><line x1="24" x2="${W - 4}" y1="${y(0)}" y2="${y(0)}" stroke="var(--cizgi)"/>${v.map((d, i) => { const w = Math.min(20, g - 2), x = 26 + i * g + (g - 2 - w) / 2, h = y(0) - y(d); return d ? `<path d="M${x} ${y(0)}v${-(h - 4)}q0-4 4-4h${w - 8}q4 0 4 4v${h - 4}z" fill="var(--seri2)"><title>${i + 1}. gün: ${d} vaka</title></path>` : ''; }).join('')}<text x="26" y="${H - 4}">1. gün</text><text x="${W - 4}" y="${H - 4}" text-anchor="end">${v.length}. gün</text><text x="${26 + v.indexOf(m) * g + g / 2}" y="${y(m) - 4}" text-anchor="middle" style="fill:var(--yazi)">${m}</text></svg>`; }
sutun($('#egri1'), [1, 14, 22, 9, 3, 1, 0, 0, 0, 0, 0, 0], 'Tek kaynak eğrisi'); sutun($('#egri2'), [1, 1, 0, 0, 4, 5, 2, 0, 0, 8, 11, 6], 'Kişiden kişiye eğrisi');

// ------------------------------------------------------------ telefon ve notlar
const TEL0 = ['İlçe Sağlık / TSM bulaşıcı hastalıklar', 'İl Sağlık bulaşıcı hastalıklar', 'İl Halk Sağlığı mesai dışı / nöbetçi', 'İl İZCİ kullanıcı yöneticisi', 'Halk sağlığı laboratuvarı', 'Verem Savaşı Dispanseri', 'İlçe Tarım ve Orman', 'HBYS (Fonet) destek', 'Hastane bilgi işlem', 'Enfeksiyon kontrol hemşiresi', 'Laboratuvar', 'Nöbetçi idareci'].map(a => [a, '', '']);
if (!Array.isArray(D.tel)) D.tel = TEL0;
function telCiz() { $('#telTablo').innerHTML = D.tel.map((r, i) => '<tr>' + [0, 1, 2].map(k => `<td><input type="text" data-tel="${i}-${k}" value="${kacir(r[k] || '')}" aria-label="${['Birim', 'Kişi', 'Telefon'][k]} ${i + 1}"></td>`).join('') + '</tr>').join(''); }
$('#telTablo').oninput = e => { const [i, k] = e.target.dataset.tel.split('-'); D.tel[i][k] = e.target.value; kaydet(); };
$('#notlarim').value = D.not || ''; $('#notlarim').oninput = e => { D.not = e.target.value; kaydet(); $('#notDurum').textContent = 'Kaydedildi ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); };
$('#yedekDosya').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const v = JSON.parse(await f.text()); if (v.uygulama !== 'izci-rehberi' || typeof v.veri !== 'object') throw 0; if (!confirm('Bu bilgisayardaki işaret, telefon ve notların yerine yedektekiler gelecek. Devam edilsin mi?')) return; localStorage.setItem(ANAHTAR, JSON.stringify(v.veri)); location.reload(); } catch (h) { bildir('Bu dosya rehberin yedeği değil ya da bozuk. Başka dosya seç.'); } };

// ------------------------------------------------------------ sınav
if (!D.sinav || typeof D.sinav !== 'object' || Array.isArray(D.sinav)) D.sinav = {};
const SV_KONU = [...new Set(SINAV.map(s => s[4]))], karistir = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let sv = { mod: 'deneme', sira: [], i: 0, d: 0, yanit: false, yanlis: [] };
function svSec(m) {
  const hep = SINAV.map((_, i) => i); if (m === 'hepsi') return karistir(hep); if (m !== 'deneme') return karistir(hep.filter(i => SINAV[i][4] === m));
  const bir = SV_KONU.map(k => karistir(hep.filter(i => SINAV[i][4] === k))[0]); return karistir([...bir, ...karistir(hep.filter(i => !bir.includes(i))).slice(0, 20 - bir.length)]);
}
function sinavBasla(m, sira) { sv = { mod: m || sv.mod, sira: sira || svSec(m || sv.mod), i: 0, d: 0, yanit: false, yanlis: [], tekrar: !!sira }; sinavCiz(); }
function sinavCiz() {
  $('#sinavMod').innerHTML = [['deneme', '20 soruluk deneme'], ['hepsi', `Hepsi (${SINAV.length})`], ...SV_KONU.map(k => [k, `${k} (${SINAV.filter(s => s[4] === k).length})`])].map(([k, a]) => `<button class="cip ${k === sv.mod ? 'acik' : ''}" data-svmod="${k}" aria-pressed="${k === sv.mod}">${a}</button>`).join('');
  const e = D.sinav[sv.mod]; $('#sinavEnIyi').textContent = e && e.n ? `Bu bölümde en iyi sonucun: ${e.d} / ${e.n}` : ''; const k = $('#sinavAlan'), n = sv.sira.length;
  if (sv.i >= n) {
    const y = sv.d / n; if (!sv.tekrar && !sv.yazildi) { sv.yazildi = 1; if (!e || sv.d / n >= e.d / e.n) { D.sinav[sv.mod] = { d: sv.d, n, t: isoGun(new Date()) }; kaydet(); } }
    k.innerHTML = `<div class="kart">${sonuc(y >= .9 ? 'iyi' : y >= .7 ? 'orta' : 'kotu', sv.d + ' / ' + n, y === 1 ? 'Hepsi doğru.' : y >= .9 ? 'Görevin başına geçmeye hazırsın.' : y >= .7 ? 'İyi. Aşağıdaki yanlışların bölümünü bir kez daha oku.' : 'Önce aşağıdaki bölümleri oku, sonra yeniden dene.')}${sv.yanlis.length ? `<h3 class="araad">Yanlışların</h3><ul class="liste">${sv.yanlis.map(i => `<li><b>${SINAV[i][0]}</b><br>${SINAV[i][1][SINAV[i][2]]}. <a href="#/${SINAV[i][5]}">Bölümü oku</a></li>`).join('')}</ul>` : ''}<p><button class="dugme" data-sinav="bas">Yeni sorularla başla</button> ${sv.yanlis.length ? '<button class="dugme ince" data-sinav="yanlis">Yanlışlarımı yeniden sor</button>' : ''}</p></div>`; return;
  }
  const s = SINAV[sv.sira[sv.i]]; k.innerHTML = `<div class="kart sinavkart"><div class="kartbas"><span class="sayac">Soru ${sv.i + 1} / ${n}</span><span class="sayac">${s[4]} · Doğru ${sv.d}</span></div><div class="ilerleme"><i style="width:${sv.i / n * 100}%"></i></div><h3>${s[0]}</h3><div class="secenekler">${karistir(s[1].map((_, i) => i)).map(i => `<button data-sec="${i}">${s[1][i]}</button>`).join('')}</div><div id="sinavAcik" aria-live="polite"></div></div>`; sv.yanit = false;
}
$('#sinavMod').onclick = e => { const b = e.target.closest('[data-svmod]'); if (b) { sinavBasla(b.dataset.svmod); $('#sinavMod .acik').focus({ preventScroll: true }); } };
$('#sinavAlan').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sinav === 'bas') sinavBasla(); else if (b.dataset.sinav === 'yanlis') sinavBasla(sv.mod, karistir(sv.yanlis)); else if (b.dataset.sinav) { sv.i++; sinavCiz(); } else if (b.dataset.sec && !sv.yanit) { sv.yanit = true; const no = sv.sira[sv.i], s = SINAV[no], y = +b.dataset.sec; if (y === s[2]) sv.d++; else sv.yanlis.push(no); $$('#sinavAlan [data-sec]').forEach(x => { x.disabled = true; if (+x.dataset.sec === s[2]) x.classList.add('dogru'); else if (x === b) x.classList.add('yanlis'); }); $('#sinavAcik').innerHTML = `<div class="not ${y === s[2] ? 'ipucu' : 'dikkat'}"><b>${y === s[2] ? 'Doğru.' : 'Yanlış.'}</b> ${s[3]} <a href="#/${s[5]}">Bölümü oku</a></div><button class="dugme" data-sinav="ileri">${sv.i + 1 < sv.sira.length ? 'Sonraki soru' : 'Sonucu gör'}</button>`; $('#sinavAcik .dugme').focus(); } };

// ------------------------------------------------------------ arama
const DIZIN = [];
SIRA.forEach(id => { DIZIN.push([adi(id), 'Bölüm', id, sade(adi(id)), 3]); if (id === 'hastaliklar') return; $$('#p-' + id + ' h2').forEach(h => { const alt = h.id && h.id.startsWith(id + '-') ? '/' + h.id.slice(id.length + 1) : ''; DIZIN.push([h.textContent, adi(id), id + alt, sade(h.textContent), 2]); }); });
HASTALIKLAR.forEach(h => DIZIN.push([h.ad, 'Hastalık kartı · ' + h.icd.slice(0, 40), 'hastaliklar/' + h.id, sade(h.ad + ' ' + h.icd + ' ' + h.belirti), 4]));
HASTALIKLAR.forEach(h => { const d = DETAY[h.id]; [['tani', 'tanı, örnek alma, karıştığı hastalıklar', 'numune test laboratuvar ' + d.numune.join(' ') + d.karisan.join(' ')], ['tedavi', 'tedavi süreci', 'ilaç antibiyotik iyileşme ' + d.tedavi.join(' ')], ['onlem', 'önlem, okula dönüş, aşı', 'izolasyon okul iş maske personel korunma ' + d.okul + d.asi + d.ev.join(' ') + d.hastane.join(' ')], ['risk', 'bulaşma riski', 'bulaşıcılık r0 kimler ' + d.riskNe + d.kimler.join(' ')], ['hasta', 'hastaya söylenecekler, acil belirtiler', 'bilgi notu ' + d.soyle.join(' ') + d.acil.join(' ')]].forEach(([b, a, m]) => DIZIN.push([h.ad + ': ' + a, 'Hastalık kartı', 'hastaliklar/' + h.id + '/' + b, sade(h.ad + ' ' + a + ' ' + m), 2])); });
HASTALIKLAR.filter(h => h.ozel).forEach(h => DIZIN.push([h.ad + ': İZCİ\'de ve raporda', 'Hastalık kartı', 'hastaliklar/' + h.id + '/izcide', sade(h.ad + ' izci rapor etken bildirimi 14d kronik akut fark ' + h.ozel[1]), 2]));
SORUNLAR.forEach(s => DIZIN.push([s.soru, 'Sorun ve çözüm · ' + s.konu, 'sorunlar/' + s.id, sade([s.soru, ...s.neden, ...s.cozum].join(' ')), 3]));
OLAYLAR.forEach(o => DIZIN.push([o.ad, 'Örnek olay', 'olaylar/' + o.id, sade(o.ad + ' ' + o.giris), 1]));
SOZLUK.forEach(s => DIZIN.push([s[0], 'Sözlük · ' + s[1].replace(/<[^>]+>/g, '').slice(0, 70), 'sozluk/' + encodeURIComponent(s[0]), sade(s[0] + ' ' + s[1]), 1]));
MENU.forEach(m => DIZIN.push([m[1], 'İZCİ menüsü · ' + m[0], 'izci/menu', sade(m[1] + ' ' + m[2]), 1]));
METIN.forEach(m => DIZIN.push([m[1], 'Hazır metin', 'araclar/metin', sade(m[1] + ' ' + m[2]), 1]));
ICD.forEach(r => DIZIN.push([r[1] + ' ' + r[2], 'Tanı kodu · ' + r[0], 'icd/' + encodeURIComponent(r[1]), sade(r.join(' ')), 0]));
MATRIS.forEach(r => DIZIN.push([r[0], 'Ne gerekir? tablosu', 'matris/' + encodeURIComponent(r[0].split(/[ (]/)[0]), sade(r[0]), 1]));
let sonuclar = [], secili = 0;
// cümle gibi yazılan soruda işe yaramayan sözcükler
const DURAK = new Set('nasil ne neden nicin nerede nereye nereden hangi kac kim kime kimi mi mu ya ye da de ve ile icin bir bu su o en cok var yok olur olursa yapilir yapacagim yapmaliyim ederim'.split(' '));
const kokAl = w => w.length > 6 ? w.slice(0, 5) : w.length > 4 ? w.slice(0, 4) : w;
function ara(q) {
  const hep = sade(q).split(/\s+/).filter(Boolean), oz = hep.filter(w => !DURAK.has(w)), k = oz.length ? oz : hep, kutu = $('#aramaSonuc'); if (!k.length) { kutu.hidden = true; return; }
  const tum = hep.join(' ');
  sonuclar = DIZIN.map(d => { const b = sade(d[0]); if (!k.every(w => d[3].includes(w) || b.includes(w))) return null; return [d, d[4] + (b === tum ? 30 : b.startsWith(tum) ? 16 : k.every(w => b.includes(w)) ? 9 : 0)]; }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 14).map(x => x[0]); secili = 0;
  // hiçbir satırda bütün sözcükler yoksa: soru sözcüklerini at, ekleri kırp, en çok sözcüğü tutan satırları getir
  if (!sonuclar.length) { const g = k.map(w => w.replace(/[^a-z0-9]/g, '')).filter(w => w.length > 1 && !DURAK.has(w)).map(kokAl), en = Math.ceil(g.length / 2); if (g.length) sonuclar = DIZIN.map(d => { const b = sade(d[0]), n = g.filter(w => d[3].includes(w) || b.includes(w)).length; return n >= en ? [d, n * 20 + g.filter(w => b.includes(w)).length * 8 + d[4]] : null; }).filter(Boolean).sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x[0]); }
  kutu.hidden = false; kutu.innerHTML = sonuclar.length ? sonuclar.map((d, i) => `<a href="#/${d[2]}" class="${i ? '' : 'secili'}">${kacir(d[0])}<small>${kacir(d[1])}</small></a>`).join('') : `<p>"${kacir(q)}" için sonuç yok. Daha kısa yaz: örneğin "tifo", "paket", "B01".</p>`;
}
const ak = $('#aramaKutusu'); ak.oninput = () => ara(ak.value); ak.onfocus = () => { if (ak.value) ara(ak.value); };
ak.onkeydown = e => { const l = $$('#aramaSonuc a'); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!l.length) return; secili = (secili + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; l.forEach((a, i) => a.classList.toggle('secili', i === secili)); l[secili].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && l[secili]) { l[secili].click(); } else if (e.key === 'Escape') { $('#aramaSonuc').hidden = true; ak.blur(); } };
$('#aramaSonuc').onclick = e => { if (e.target.closest('a')) { $('#aramaSonuc').hidden = true; ak.blur(); if (e.target.closest('a').getAttribute('href') === location.hash) git(); } };
addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); ak.focus(); ak.select(); } });
document.addEventListener('click', e => { if (!e.target.closest('.ara')) $('#aramaSonuc').hidden = true; const a = e.target.closest('main a[href^="#/"]'); if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); git(); } });

// ------------------------------------------------------------ düğmeler
const IS = {
  menu() { const a = document.body.classList.toggle('menuacik'); $('.menuac').setAttribute('aria-expanded', a); },
  tema() { D.tema = document.documentElement.dataset.tema === 'koyu' ? 'acik' : 'koyu'; temaUygula(); kaydet(); },
  yazi() { D.yazi = (D.yazi + 1) % YAZI.length; yaziUygula(); kaydet(); },
  yazdir() { print(); },
  notkopya() { kopyala($('#notCikti').textContent); },
  metin(b) { kopyala(METIN.find(m => m[0] === b.dataset.m)[2]); },
  karsilastir, karsilastirornek() { $('#krA').value = 'SYS1001\nSYS1002\nSYS1003\nSYS1004'; $('#krB').value = 'SYS1002\nSYS1003\nSYS1003\nSYS1009'; karsilastir(); },
  linelist() { const b = ['Sıra', 'Rumuz (ad yazma)', 'Yaş', 'Cinsiyet', 'Köy / mahalle', 'Okul / iş yeri', 'Belirti başlangıç tarihi', 'Belirti başlangıç saati', 'İshal', 'Kusma', 'Ateş', 'Kanlı dışkı', 'Diğer belirti', 'İçtiği su', 'Ortak yemek / etkinlik', 'Evde başka hasta', 'Örnek alındı mı', 'Sonuç', 'Yatış', 'Not']; indir('vaka-listesi.csv', '\ufeff' + b.join(';') + '\r\n' + Array.from({ length: 30 }, (_, i) => (i + 1) + ';'.repeat(b.length - 1)).join('\r\n'), 'text/csv;charset=utf-8'); bildir('Boş vaka listesi indirildi.'); },
  telekle() { D.tel.push(['', '', '']); telCiz(); kaydet(); $$('#telTablo tr:last-child input')[0].focus(); },
  yedekal() { indir('izci-rehberi-yedek-' + isoGun(new Date()) + '.json', JSON.stringify({ uygulama: 'izci-rehberi', veri: D }, null, 1), 'application/json'); bildir('Yedek indirildi.'); },
  yedekyukle() { $('#yedekDosya').click(); },
  notyaz(b) { notYazdir(b.dataset.h); }, notal(b) { kopyala(notDuz(b.dataset.h)); }, bultemizle() { secilen.clear(); bulCiz(); },
  paylas() { try { PAYLASIM.indir('İzci Sürveyans Rehberi (paylaşım).html', h => h); bildir('Kişisel kayıtların olmadan bir kopya indirildi.'); } catch (e) { bildir('Paylaşım kopyası hazırlanamadı: ' + e.message); } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-is]'); if (b && IS[b.dataset.is]) IS[b.dataset.is](b); });
let acikDetay = []; addEventListener('beforeprint', () => { acikDetay = $$('.sayfa.acik details:not([open]):not([hidden])').filter(d => !d.closest('.grafik')); acikDetay.forEach(d => d.open = true); }); addEventListener('afterprint', () => acikDetay.forEach(d => d.open = false));

/*YONERGE*/
/*EKLER*/
// panelde çizelge özeti
function panelCizelge() {
  const l = D.cz.kayit, bek = l.filter(czBekler), fo = l.filter(CZ_SUZ.form).length, ih = l.filter(czIhbarEksik).length, km = czKume(l.filter(k => Date.now() - czZaman(k.t) < 30 * 864e5)), gec = bek.filter(k => czSure(k).c === 'gec').length;
  const satir = (n, a, c, g) => `<li class="${n ? c : ''}"><b>${n}</b><span>${n && g ? `<a href="#/${g}">${a}</a>` : a}</span></li>`;
  $('#pcDurum').innerHTML = `<ul class="pcsayi">${satir(bek.length, gec ? `bildirim bekliyor, ${gec} tanesi 24 saati geçti` : 'bildirim bekliyor', gec ? 'kotu' : 'orta')}${satir(fo, 'inceleme formu doldurulacak', 'orta')}${satir(ih, 'telefon notu eksik', 'kotu')}${satir(km.length, 'kümelenme uyarısı, son 30 gün', 'kotu')}${satir(D.nu.kayit.filter(NU_SUZ.geciken).length + D.nu.kayit.filter(NU_SUZ.gerek).length, 'örnek ilgi bekliyor: gecikmiş ya da sonucu işlenmemiş', 'kotu', 'takip')}${satir(D.pi.kayit.filter(k => piDurum(k).sor).length, 'temaslı personel bugün sorulacak', 'orta', 'personel')}</ul>${l.length ? '' : '<p class="soluk kucuk">Çizelgen henüz boş. Gelen her vakayı bir satır yaz, takip buradan görünsün.</p>'}`;
}
// ------------------------------------------------------------ başlat
temaUygula(); yaziUygula(); cetvelCiz(); listeleriCiz(); matrisCiz(); icdCiz(); sozlukCiz(); sorunSuz(); telCiz(); krtCiz(); temasCiz(); kizCiz(); sinavBasla('deneme'); vtCiz(); bgCiz(); bulCiz(); yhCiz(); asiCiz(); hastaListe(); yonCiz(); czCiz(); rpUygula(); dvCiz(); snCiz(); nuCiz(); pzCiz(); izCiz(); kpCiz(); piCiz(); svCiz(); mvCiz(); etKur(); git();
window.__REHBER = { sinyaller, seri: S, DIZIN, ara, sonuc: () => sonuclar, eslestir, bagla, vakaHesap, yayil, notDuz, notHtml, KART, yonHesap, belgeHtml, belgeDuz, belgeWord, YON_GOREV, YON_BELGE, rpHesap, rpSuz, rpCevap, rpDurum: () => rp, RP_BOYUT, RP_TARIF, czSure, czOran, czKume, czRapor, czTemiz, czCsv, czV, CZ_KART, CZ_AD, CZ_DISI, SN, DV, sinavDurum: () => sv, NM, NM_ISI, NM_YOK, NM_RET, nmYol, nuDurum, nuTemiz, nuOrnekKur, nuCsv, nuRapor, nuSaat, PZ, pzAdim, IZ, IZ_YOL, izAd, izEkipman, izN95, KKE_GIY, KKE_CIK, PR, PR_AD, piDurum, piTemiz, piGun, piOrnekKur, KP, MV, MA, svMetin };
})();
