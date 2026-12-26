// ------------------------------------------------------------ hastalık kartları (uygulama.js içine derlenir)
const GRUPLAR = ['Tümü', 'Önce telefon', ...new Set(HASTALIKLAR.map(h => h.grup))]; let grup = 'Tümü', sira = '';
const IHBAR = { 0: 'Telefonla ihbar gerekmez', 1: 'Hemen telefonla ihbar', 4: 'Özel durumda ihbar', 5: 'İl ile telefonla görüş' };
const hasta = id => HASTALIKLAR.find(h => h.id === id), once = h => h.ihbar === 1 || h.ihbar === 5;
const olcek = (n, ad, tur) => `<span class="olcek ${tur}" role="img" aria-label="${ad}: 5 üzerinden ${n}">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'dolu' : ''}"></i>`).join('')}</span>`;
const ASI_KISA = {}; 'sucicegi kizamik kizamikcik kabakulak bogmaca hepatita hepatitb polio difteri tetanoz tb'.split(' ').forEach(k => ASI_KISA[k] = 'Çocuk takviminde'); 'krt kuduz'.split(' ').forEach(k => ASI_KISA[k] = 'Temastan sonra'); 'influenza covid meningokok tifo mpox kolera'.split(' ').forEach(k => ASI_KISA[k] = 'Var, takvimde değil'); ASI_KISA.sitma = 'Ülkemizde rutin değil'; ASI_KISA.rotavirus = 'Var, takvimde değil'; ASI_KISA.hepatitbk = 'Yakınlarına yapılır';
const asiKisa = id => ASI_KISA[id] || 'Yok';
function hastaListe() {
  $('#hastaSuzgec').innerHTML = '<div class="cipler">' + GRUPLAR.map(g => `<button class="cip ${g === grup ? 'acik' : ''}" data-grup="${g}">${g}</button>`).join('') + `</div><label>Sırala <select id="hastaSira">${[['', 'Sık görülen önce'], ['risk', 'En bulaşıcı önce'], ['agir', 'En ağır önce'], ['ad', 'Alfabetik']].map(([v, a]) => `<option value="${v}" ${v === sira ? 'selected' : ''}>${a}</option>`).join('')}</select></label>`;
  const l = HASTALIKLAR.filter(h => grup === 'Tümü' || h.grup === grup || (grup === 'Önce telefon' && once(h)));
  if (sira === 'ad') l.sort((a, b) => a.ad.localeCompare(b.ad, 'tr')); else if (sira) l.sort((a, b) => DETAY[b.id][sira] - DETAY[a.id][sira]);
  $('#hastaKartlar').innerHTML = l.map(h => `<a class="hkart" href="#/hastaliklar/${h.id}"><b>${h.ad}</b><p>${h.ozet}</p><div class="hkolcek"><span>Bulaşma</span>${olcek(DETAY[h.id].risk, 'Kişiden kişiye bulaşma', 'bulas')}<span>Ağırlık</span>${olcek(DETAY[h.id].agir, 'Tedavisiz ağırlık', 'agir')}</div><div class="rozetler">${once(h) ? '<span class="rozet tel">Önce telefon</span>' : ''}${h.m && h.m[2] === 2 ? '<span class="rozet kume">Kümelenmeye bak</span>' : ''}<span class="rozet">${h.icd.split(/[,·(]/)[0].trim()}</span><span class="rozet">${h.grup}</span></div></a>`).join('');
}
$('#hastaSuzgec').onclick = e => { const b = e.target.closest('[data-grup]'); if (b) { grup = b.dataset.grup; hastaListe(); } };
$('#hastaSuzgec').onchange = e => { if (e.target.id === 'hastaSira') { sira = e.target.value; hastaListe(); } };

const EH = v => v === 1 ? 'Gerekir' : v === 2 ? 'Artış ya da kümelenmede' : v === 3 ? 'Tek vakada bile' : v === 4 ? 'Özel durumda' : 'Gerekmez';
const BOLUM = [['nedir', 'Nedir?'], ['isler', 'Ne yapacağım?'], ['risk', 'Bulaşma riski'], ['seyir', 'Gün gün'], ['tani', 'Tanı'], ['tedavi', 'Tedavi'], ['onlem', 'Önlem'], ['yapmazsan', 'Yapılmazsa'], ['izcide', 'İZCİ\'de'], ['sonra', 'Bildirim sonrası'], ['tarih', 'Tarih hesabı'], ['hasta', 'Hastaya söyle']];
const madd = (a, s) => `<ul class="liste sik ${s || ''}">${a.map(x => '<li>' + x + '</li>').join('')}</ul>`;
const adimla = a => '<ol class="adimlar sik">' + a.map(x => '<li>' + x + '</li>').join('') + '</ol>';
const tablo = (b, l) => `<div class="tablokap"><table><thead><tr>${b.map(x => '<th>' + x + '</th>').join('')}</tr></thead><tbody>${l.map(r => '<tr>' + r.map((x, i) => `<td>${i ? x : '<b>' + x + '</b>'}</td>`).join('') + '</tr>').join('')}</tbody></table></div>`;
function hastaGoster(id) {
  const h = hasta(id), k = $('#hastaDetay'); $$('#p-hastaliklar>h1,#p-hastaliklar>.giris,#hastaSuzgec,#hastaKartlar').forEach(x => x.hidden = !!h); k.hidden = !h; if (!h) { k.dataset.id = ''; hastaListe(); return; }
  document.title = h.ad + ' · İZCİ Sürveyans Rehberi'; if (k.dataset.id === id) return; k.dataset.id = id;
  const d = DETAY[id], b = i => `<h2 id="h-${BOLUM[i][0]}">`;
  k.innerHTML = `<a href="#/hastaliklar">Bütün hastalıklar</a><h1>${h.ad}</h1><p class="giris">${h.ozet}</p>
  ${h.ihbar === 1 ? '<div class="not acil"><b>Önce telefon.</b> İlçe / İl Sağlık Müdürlüğü\'nü hemen ara. Elektronik bildirim telefonun yerine geçmez.</div>' : h.ihbar === 5 ? '<div class="not acil"><b>İl ile telefonla görüş.</b> Bu hastalık 2018 tablosunda yok; güncel yazıyı ilden iste.</div>' : ''}
  <div class="bakis">
    <div><span>Kişiden kişiye bulaşma</span>${olcek(d.risk, 'Kişiden kişiye bulaşma', 'bulas')}<b>${RISK_AD[d.risk]}</b></div>
    <div><span>Tedavisiz kalırsa</span>${olcek(d.agir, 'Tedavisiz ağırlık', 'agir')}<b>${AGIR_AD[d.agir]}</b></div>
    <div><span>Kuluçka</span><b>${h.kulucka}</b></div><div><span>Telefonla ihbar</span><b>${IHBAR[h.ihbar]}</b></div><div><span>Aşı</span><b>${asiKisa(id)}</b></div></div>
  <nav class="bolumler" aria-label="Kart bölümleri">${BOLUM.filter(x => x[0] !== 'izcide' || h.ozel).map(([s, a]) => `<a href="#/hastaliklar/${id}/${s}" data-h="h-${s}">${a}</a>`).join('')}</nav>
  ${b(0)}Nedir?</h2><div class="iki genis-sol"><div class="kart"><p>${d.tanim}</p><p class="soluk"><b>Etken:</b> ${d.etken}</p></div><div class="kart ornekhasta"><h3>Örnek hasta</h3><p>${d.vaka}</p><p class="soluk kucuk">Uydurma örnektir.</p></div></div>
  ${b(1)}Senin yapacağın</h2><div class="kart">${adimla(h.sen)}</div>
  <div class="iki"><div class="kart"><h3>Hekimin yapacağı</h3>${adimla(h.hekim)}</div><div class="kart"><h3>İlçe Sağlık'ın yapacağı</h3>${adimla(h.ilce)}</div></div>
  <div class="not ornek"><b>Örnek.</b> ${h.ornek}</div><div class="not dikkat"><b>En sık hata.</b> ${h.hata}</div>
  ${b(2)}Bulaşma riski</h2><div class="iki"><div class="kart"><h3>Ne kadar bulaşıcı?</h3><p class="buyukolcek">${olcek(d.risk, 'Kişiden kişiye bulaşma', 'bulas')} <b>${RISK_AD[d.risk]}</b></p><p>${d.riskNe}</p>${d.r0 ? `<p><b>Bir hasta kaç kişiye bulaştırır?</b> Kimsenin bağışık olmadığı toplulukta (R0): ${d.r0}. <a href="#/asi/deneme">Aşı bunu nasıl değiştirir?</a></p>` : ''}</div>
  <div class="kart"><h3>Kim ağır geçirir, kim önce korunur?</h3>${madd(d.kimler)}</div></div>
  <dl class="bilgi">${[['Bulaşma yolu', h.yol], ['Ne zaman bulaştırır?', h.bulastirma], ['Temaslı kimdir?', h.temasli]].map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}</dl>
  ${b(3)}Gün gün ne olur?</h2><ol class="seyir">${d.seyir.map(([z, n]) => `<li><b>${z}</b><span>${n}</span></li>`).join('')}</ol>
  ${b(4)}Nasıl tanınır?</h2><p><b>Belirti:</b> ${h.belirti}</p><h3>Hangi örnek, ne zaman?</h3>${tablo(['Örnek', 'Ne zaman?', 'Ne işe yarar?'], d.numune)}${nmBul(id) ? `<p><a class="dugme ince" href="#/numune/${id}">Hangi kap, hangi ısı, kaç saat?</a></p>` : NM_YOK[id] ? `<p class="soluk">${NM_YOK[id]}</p>` : ''}<h3>Neyle karışır, nasıl ayrılır?</h3>${tablo(['Benzer durum', 'Farkı'], d.karisan)}<p><b>Tanı kodları:</b> ${h.icd}</p>
  ${b(5)}Tedavi süreci</h2><div class="kart"><ol class="adimlar">${d.tedavi.map(([a, n]) => `<li><b>${a}</b><br>${n}</li>`).join('')}</ol><p><b>İyileşme:</b> ${d.iyilesme}</p></div><p class="soluk kucuk">Tedaviyi hekim seçer. Burada ilaç dozu bilerek yazılmadı; sen süreci bil, hastayı doğru yere yönlendir.</p>
  ${b(6)}Önlemler</h2><div class="iki"><div class="kart"><h3>Hastanede</h3><p><b>${h.izolasyon}</b></p>${madd(d.hastane)}</div><div class="kart"><h3>Evde ve çevrede</h3>${madd(d.ev)}</div></div>
  <dl class="bilgi">${[['Odaya giren ne takar?', izEkipman(id) + '. <a href="#/izolasyon/sira">Giyme sırası</a>'], ['Okula ve işe dönüş', d.okul], ['Sağlık personeli', d.personel + (PR.some(p => p[0] === id) ? ' <a href="#/personel/kural">İzlem kuralı</a>' : '')], ['Aşı', d.asi]].map(([a, c]) => `<div><dt>${a}</dt><dd>${c}</dd></div>`).join('')}</dl>
  ${b(7)}Yapılırsa ne olur, yapılmazsa ne olur?</h2><div class="yaplar">${d.yap.map(([i, y, n]) => `<div class="yap"><h3>${i}</h3><p class="olur"><b>Yapılırsa</b>${y}</p><p class="olmaz"><b>Yapılmazsa</b>${n}</p></div>`).join('')}</div>
  ${h.ozel ? `${b(8)}${h.ozel[0]}</h2><div class="kart ozelkart">${h.ozel[1]}</div>` : ''}
  ${b(9)}Bildirimden sonra ne gerekir?</h2>${h.m ? `<div class="dortlu">${['Saha incelemesi', 'Vaka incelemesi', 'Salgın incelemesi', 'Telefonla ihbar'].map((a, i) => `<div><span>${a}</span><b>${h.mFarkli && h.mFarkli[i] || EH(h.m[i])}</b></div>`).join('')}</div>${h.mNot ? `<p>${h.mNot}</p>` : ''}` : `<p>${h.mYok || 'Bakanlığın 2018 tablosunda bu hastalık yok.'}</p>`}<p><b>Form:</b> ${h.form}</p>
  ${b(10)}Tarih hesabı</h2>${d.takvim ? `<div class="kart"><div class="alanlar"><label>${d.takvim.ref} <input type="date" id="vkTarih"></label></div><div id="vkSonuc">${vakaHtml(h, null)}</div></div>` : id === 'krt' ? '<p>Doz günleri için <a href="#/kuduz">kuduz riskli temas</a> sayfasındaki takvimi kullan.</p>' : h.takvimYok ? `<p>${h.takvimYok}</p>` : '<p>Kuluçka aylar, yıllar sürebildiği için gün hesabı yapılmaz. Temaslılar hastalığa göre süreyle değil, muayeneyle değerlendirilir.</p>'}
  ${b(11)}Hastaya ve yakınına</h2><div class="iki"><div class="kart"><h3>Sor</h3>${madd(d.sor)}</div><div class="kart"><h3>Söyle</h3>${madd(d.soyle)}</div></div>
  <div class="not acil"><b>Bunlardan biri olursa beklemeden acile:</b>${madd(d.acil)}</div>
  <p><button class="dugme" data-is="notyaz" data-h="${id}">Hasta bilgi notunu yazdır</button> <button class="dugme ince" data-is="notal" data-h="${id}">Notu kopyala</button> <a class="dugme ince" href="#/kartlar/${id}">Bu hastalığı soru kartlarıyla çalış</a></p>
  ${h.not ? `<p class="soluk">${h.not}</p>` : ''}<p class="soluk kucuk">İnceleme ve ihbar bilgisi HSGM Mücadele Rehberi 2018, Tablo 2'dendir. Seyir, tanı, tedavi ve önlem bilgileri genel tıbbi bilgidir (<a href="#/kaynaklar">kaynaklar</a>). Bulaşma ve ağırlık göstergeleri bu rehberin kendi derecelendirmesidir, resmî sınıflama değildir. Tedavi ve korunma kararı hekimindir; il yazısı farklıysa o geçerlidir.</p>`;
  const v = $('#vkTarih'); if (v) v.oninput = () => { $('#vkSonuc').innerHTML = vakaHtml(h, gunOku(v.value)); };
}

// ------------------------------------------------------------ vaka takvimi
const tarihYaz = d => d.getDate() + ' ' + AY[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + ' ' + GUN[d.getDay()];
const goreli = n => n === 0 ? 'aynı gün' : n < 0 ? -n + ' gün önce' : n + '. gün';
function vakaHesap(id, t) {
  const T = DETAY[id].takvim, d = n => ekle(t, n), o = { maruz: [d(-T.kul[1]), d(-T.kul[0])], ek: (T.ek || []).map(([n, a]) => [d(n), a]) };
  if (T.bul) { o.bulas = [d(T.bul[0]), d(T.bul[1])]; o.ikinci = [d(T.bul[0] + T.kul[0]), d(T.bul[1] + T.kul[1])]; } return o;
}
function vakaHtml(h, t) {
  const T = DETAY[h.id].takvim, ekson = (T.ek || []).map(x => x[0]), bas = -T.kul[1], son = Math.max(T.bul ? T.bul[1] : 0, ...ekson, Math.ceil(T.kul[1] * .06), 1), yer = n => (n - bas) / (son - bas) * 100;
  const aralik = (a, b) => t ? tarihYaz(ekle(t, a)) + ' – ' + tarihYaz(ekle(t, b)) : a < 0 && b < 0 ? -a + ' – ' + -b + ' gün önce' : a < 0 && b === 0 ? -a + ' gün önce – aynı gün' : goreli(a) + ' – ' + goreli(b);
  const seritSatir = (ad, a, b, c) => `<div class="cs"><p><b>${ad}</b> ${aralik(a, b)}</p><div class="iz"><i class="${c}" style="left:${yer(a).toFixed(2)}%;width:${Math.max(yer(b) - yer(a), .8).toFixed(2)}%"></i><em style="left:${yer(0).toFixed(2)}%"></em></div></div>`;
  let s = `<div class="cizelge">${seritSatir('Mikrobu aldığı aralık:', -T.kul[1], -T.kul[0], 'aldi')}${T.bul ? seritSatir('Bulaştırdığı dönem:', T.bul[0], T.bul[1], 'verdi') : `<div class="cs"><p><b>Bulaştırdığı dönem:</b> ${T.bulNot}</p></div>`}<div class="eksen"><span>${bas === 0 ? '' : t ? kisaGun(ekle(t, bas)) : -bas + ' gün önce'}</span><b style="left:${Math.min(yer(0), 99).toFixed(2)}%">${T.ref}${t ? ': ' + kisaGun(t) : ''}</b></div></div>`;
  if (T.bul && T.bulNot) s += `<p class="soluk kucuk">${T.bulNot}</p>`;
  if (!t) return s + `<p class="soluk">Tarihi yaz; gün gün takvim çıksın.</p>${ekson.length ? madd(T.ek.map(([n, a]) => `${a}: ${n}. gün`)) : ''}${T.izlem ? `<p>Temaslı, hastayla son görüştüğü günden sonra <b>${T.izlem} gün</b> izlenir.</p>` : ''}`;
  const o = vakaHesap(h.id, t), li = (a, m, c) => `<li class="${c || ''}"><b>${Array.isArray(a) ? tarihYaz(a[0]) + ' – ' + tarihYaz(a[1]) : tarihYaz(a)}</b><span>${m}</span></li>`;
  return s + '<ul class="takvim">' + li(o.maruz, 'Mikrobu bu aralıkta aldı. O günlerdeki yer, yemek, su ve kişileri sor.') + (o.bulas ? li(o.bulas, 'Bu aralıkta yakınında bulunan herkes temaslıdır.', 'gecti') : '') + o.ek.map(([g, a]) => li(g, a + (g < bugun() ? ' (geçti)' : ''))).join('') + (o.ikinci && DETAY[h.id].risk ? li(o.ikinci, 'Ondan bulaşan kişiler bu aralıkta hastalanır. Yeni vakayı bu günlerde ara.', 'bugun') : '') + '</ul>' + (T.izlem ? `<p>Temaslı, hastayla son görüştüğü günden sonra <b>${T.izlem} gün</b> izlenir. <a href="#/araclar/temasli">İzlem takvimi</a></p>` : '');
}
const TAKVIMLI = HASTALIKLAR.filter(h => DETAY[h.id].takvim), secenek = (l, s) => l.map(h => `<option value="${h.id}" ${h.id === s ? 'selected' : ''}>${h.ad}</option>`).join('');
$('#vtHastalik').innerHTML = secenek(TAKVIMLI, 'sucicegi'); $('#bgHastalik').innerHTML = secenek(TAKVIMLI, 'kizamik');
function vtCiz() { const h = hasta($('#vtHastalik').value); $('#vtEtiket').textContent = DETAY[h.id].takvim.ref; $('#vtSonuc').innerHTML = vakaHtml(h, gunOku($('#vtTarih').value)); }
$('#vtTarih').value = isoGun(bugun()); $('#vtTarih').oninput = $('#vtHastalik').onchange = vtCiz;

// iki vaka bağlantılı olabilir mi?
function bagla(id, a, b) {
  const T = DETAY[id].takvim, r = DETAY[id].risk; if (b < a) [a, b] = [b, a]; const f = Math.round((b - a) / 864e5), o = { fark: f, ortak: f <= T.kul[1] - T.kul[0] };
  if (r && T.bul) { o.alt = Math.max(0, T.bul[0] + T.kul[0]); o.ust = T.bul[1] + T.kul[1]; o.kisi = f >= o.alt && f <= o.ust; } return o;
}
function bgCiz() {
  const h = hasta($('#bgHastalik').value), d = DETAY[h.id], a = gunOku($('#bgA').value), b = gunOku($('#bgB').value); if (!a || !b) { $('#bgSonuc').innerHTML = '<div class="sonuc">İki tarihi de yaz.</div>'; return; }
  const o = bagla(h.id, a, b), kisi = o.kisi === undefined ? (d.risk ? ['', 'Bu hastalıkta bulaştırma süresi kişiden kişiye çok değiştiği için gün hesabı yapılamaz: ' + d.takvim.bulNot] : ['', 'Bu hastalık kişiden kişiye bulaşmaz; ortak kaynak ara.']) : o.kisi ? ['orta', `Tarihler uyuyor. İlk hastadan bulaşan kişi ${o.alt}–${o.ust} gün sonra hastalanabilir; arada ${o.fark} gün var.`] : ['iyi', `Tarihler uymuyor. İlk hastadan bulaşsaydı fark ${o.alt}–${o.ust} gün olurdu; arada ${o.fark} gün var.`];
  $('#bgSonuc').innerHTML = `<div class="iki"><div class="sonuc ${kisi[0]}"><b>Birinden ötekine geçmiş olabilir mi?</b><span>${kisi[1]}</span></div><div class="sonuc ${o.ortak ? 'orta' : 'iyi'}"><b>Aynı gün, aynı yerden almış olabilirler mi?</b><span>${o.ortak ? `Olabilir. Kuluçka ${d.takvim.kul[0]}–${d.takvim.kul[1]} gün olduğu için ${o.fark} günlük fark ortak kaynakla açıklanabilir.` : `Beklenmez. Tek bir günlük ortak kaynakta fark en çok ${d.takvim.kul[1] - d.takvim.kul[0]} gün olur.`}</span></div></div><p class="soluk kucuk">Tarih uyumu bağlantıyı kanıtlamaz; ortak okul, ev, su, yemek ya da hayvan sorulmalıdır.</p>`;
}
$('#bgA').value = isoGun(ekle(bugun(), -12)); $('#bgB').value = isoGun(bugun()); $('#bgA').oninput = $('#bgB').oninput = $('#bgHastalik').onchange = bgCiz;

// ------------------------------------------------------------ hasta bilgi notu
const duz = s => String(s).replace(/<[^>]+>/g, ''), ilkCumle = s => s.split(/(?<=[a-zçğıöşü)]\.)\s/)[0];
const notParca = id => { const d = DETAY[id]; return [['Bu hastalık nedir?', [duz(d.tanim)], 1], ['Ne yapmalısın?', d.soyle], ['Evde', d.ev], ['Okul ve iş', [ilkCumle(d.okul)], 1], ['Beklemeden acile başvur', d.acil]]; };
function notDuz(id) { return hasta(id).ad.toLocaleUpperCase('tr') + ': HASTA BİLGİ NOTU\n\n' + notParca(id).map(([b, l, t]) => b + '\n' + l.map(x => (t ? '' : '- ') + duz(x)).join('\n')).join('\n\n') + '\n\nBu not genel bilgidir, hekiminin söylediğinin yerine geçmez.\nSoruların için: …………………………'; }
const notHtml = id => `<article><h1>${hasta(id).ad}</h1><p>Hasta ve yakını için bilgi notu</p>${notParca(id).map(([b, l, t], i) => `<section class="${i === 4 ? 'acilkutu' : ''}"><h2>${b}</h2>${t ? `<p>${duz(l[0])}</p>` : madd(l)}</section>`).join('')}<p class="alt">Soruların için: ……………………………………………… &nbsp; Tarih: …… / …… / …………</p><p class="alt">Bu not genel bilgidir, hekiminin söylediğinin yerine geçmez.</p></article>`;
function notYazdir(id) {
  $('#bilgiNotu').innerHTML = notHtml(id); document.body.classList.add('notbas'); print();
}
addEventListener('afterprint', () => document.body.classList.remove('notbas'));

// ------------------------------------------------------------ belirtiden bul
const BGRUP = [['Genel', 'ates titreme halsizlik kas basagrisi terleme eklem'], ['Deri ve bezeler', 'kirmizidokuntu kesecik kasinti morleke yara siyahyara beze yanak'], ['Solunum, boğaz, göz', 'oksuruk uzunoksuruk burun goz bogaz zar nefes kanlibalgam tatkoku'], ['Sindirim', 'ishal suluishal kanliishal kusma karin sarilik'], ['Sinir sistemi ve kanama', 'ense bilinc felc ciftgorme yutma kasilma sukorkusu kanama']].map(([a, k]) => [a, k.split(' ')]);
const KIRMIZI = 'morleke ense bilinc felc ciftgorme yutma kasilma sukorkusu nefes kanama zar suluishal'.split(' '), HAZIR = [['Kesecikli çocuk', 'kesecik kasinti ates'], ['Ateşli döküntü', 'ates kirmizidokuntu oksuruk goz asisiz'], ['Kene ve kanama', 'kene ates kas kanama'], ['Çiğ süt ve uzayan ateş', 'cigsut ates terleme eklem'], ['Köyde ishal', 'ishal kusma su'], ['Kusan bebek', 'bebek kusma ishal ates']];
const secilen = new Set(), bAd = k => BELIRTILER[k] || OYKULER[k];
function eslestir(s) {
  return HASTALIKLAR.map(h => { const w = DETAY[h.id].bel, v = s.filter(k => w[k]), y = s.filter(k => !w[k]), puan = v.reduce((a, k) => a + w[k], 0) - y.reduce((a, k) => a + (BELIRTILER[k] ? .8 : .5), 0); return { h, v, y, puan, oran: v.length / (s.length || 1), sor: Object.keys(w).filter(k => !s.includes(k)).sort((a, b) => w[b] - w[a]).slice(0, 3) }; }).filter(x => x.v.length && x.puan > 0).sort((a, b) => b.puan - a.puan || b.oran - a.oran);
}
function bulCiz() {
  const s = [...secilen]; $$('#bulAlan [data-b]').forEach(b => { const v = secilen.has(b.dataset.b); b.classList.toggle('acik', v); b.setAttribute('aria-pressed', v); });
  if (!s.length) { $('#bulSonuc').innerHTML = '<div class="kart"><p>Bildiğin belirtileri ve öyküyü işaretle. Olası hastalıklar burada sıralanır.</p></div>'; return; }
  const l = eslestir(s).slice(0, 6), tepe = l.length ? l[0].puan : 1, k = s.filter(x => KIRMIZI.includes(x));
  $('#bulSonuc').innerHTML = (k.length ? `<div class="not acil"><b>Önce hekim görsün.</b> ${k.map(bAd).join(', ')}: beklemeden değerlendirilmesi gereken bir belirtidir.</div>` : '') + (l.length ? l.map((x, i) => `<div class="eslesme"><div class="esbas"><h3>${i + 1}. <a href="#/hastaliklar/${x.h.id}">${x.h.ad}</a></h3>${once(x.h) ? '<span class="rozet tel">Önce telefon</span>' : ''}<span class="sayac">${x.v.length} / ${s.length} işaret uyuyor</span></div><div class="ilerleme"><i style="width:${Math.max(6, x.puan / tepe * 100).toFixed(0)}%"></i></div><p><b>Uyan:</b> ${x.v.map(bAd).join(', ')}.${x.y.length ? ` <span class="soluk"><b>Beklenmeyen:</b> ${x.y.map(bAd).join(', ')}.</span>` : ''}</p>${x.sor.length ? `<p><b>Bir de şunu sor:</b> ${x.sor.map(k2 => `<button class="cip" data-b="${k2}">${bAd(k2)}</button>`).join(' ')}</p>` : ''}</div>`).join('') + (l.length > 1 ? `<p><a class="dugme ince" href="#/kiyas/${l[0].h.id}+${l[1].h.id}">İlk ikisini yan yana karşılaştır</a></p>` : '') : `<div class="kart"><p>Rehberdeki ${HASTALIKLAR.length} hastalıktan hiçbiri bu işaretlerle uyuşmuyor. Birkaçını kaldır ya da hekime danış.</p></div>`) + '<p class="soluk kucuk">Bu bir tanı değildir; yalnız neyi soracağını hatırlatır. Rehberdeki hastalıkların dışında pek çok hastalık aynı belirtileri verir. İşaretlerin saklanmaz.</p>';
}
$('#bulAlan').innerHTML = [...BGRUP, ['Öykü', Object.keys(OYKULER)]].map(([a, l]) => `<fieldset class="isaretgrup"><legend>${a}</legend><div class="cipler">${l.map(k => `<button class="cip" data-b="${k}" aria-pressed="false">${bAd(k)}</button>`).join('')}</div></fieldset>`).join('');
$('#bulHazir').innerHTML = HAZIR.map(([a], i) => `<button class="cip" data-hazir="${i}">${a}</button>`).join('');
$('#p-bul').addEventListener('click', e => { const b = e.target.closest('[data-b]'), z = e.target.closest('[data-hazir]'); if (b) { const k = b.dataset.b; secilen.has(k) ? secilen.delete(k) : secilen.add(k); bulCiz(); } else if (z) { secilen.clear(); HAZIR[z.dataset.hazir][1].split(' ').forEach(k => secilen.add(k)); bulCiz(); } });

// ------------------------------------------------------------ hastalıkları karşılaştır
let kiyas = ['sucicegi', 'mpox', ''];
const CIFT = [['sucicegi', 'mpox'], ['kizamik', 'kizamikcik'], ['tifo', 'bruselloz'], ['influenza', 'covid'], ['sarbon', 'sark'], ['tetanoz', 'kuduz'], ['abe', 'kolera'], ['rotavirus', 'abe'], ['hepatita', 'hepatitb'], ['hepatitb', 'hepatitbk']];
function kiyasCiz(alt) {
  if (alt) { const l = alt.split(/[+ ]/).filter(hasta); if (l.length > 1) kiyas = [l[0], l[1], l[2] || '']; }
  $('#kiyasSec').innerHTML = kiyas.map((k, i) => `<label>${i + 1}. hastalık <select data-kiyas="${i}">${i === 2 ? '<option value="">Yok</option>' : ''}${secenek(HASTALIKLAR, k)}</select></label>`).join('');
  $('#kiyasHazir').innerHTML = CIFT.map(c => `<a class="cip" href="#/kiyas/${c.join('+')}">${c.map(k => hasta(k).ad.split(' (')[0]).join(' – ')}</a>`).join('');
  const l = kiyas.filter(Boolean).map(hasta), D2 = h => DETAY[h.id], lst = a => a.map(x => x[0] + (x[1] && x[1] !== '–' ? ': ' + x[1] : '')).join('<br>');
  const S = [['Etken', h => D2(h).etken], ['Kişiden kişiye bulaşma', h => olcek(D2(h).risk, 'Bulaşma', 'bulas') + '<br>' + RISK_AD[D2(h).risk]], ['Tedavisiz kalırsa', h => olcek(D2(h).agir, 'Ağırlık', 'agir') + '<br>' + AGIR_AD[D2(h).agir]], ['Belirti', h => h.belirti], ['Kuluçka', h => h.kulucka], ['Bulaşma yolu', h => h.yol], ['Ne zaman bulaştırır?', h => h.bulastirma], ['Örnek ve zamanı', h => lst(D2(h).numune)], ['Tedavinin ilk adımı', h => '<b>' + D2(h).tedavi[0][0] + '.</b> ' + D2(h).tedavi[0][1]], ['Hastanede önlem', h => h.izolasyon], ['Okula ve işe dönüş', h => D2(h).okul], ['Aşı', h => asiKisa(h.id)], ['Telefonla ihbar', h => IHBAR[h.ihbar]], ['Tanı kodu', h => h.icd], ['En sık hata', h => h.hata]];
  $('#kiyasTablo').innerHTML = `<table class="kiyas"><thead><tr><th></th>${l.map(h => `<th><a href="#/hastaliklar/${h.id}">${h.ad}</a></th>`).join('')}</tr></thead><tbody>${S.map(([a, f]) => `<tr><th scope="row">${a}</th>${l.map(h => '<td>' + f(h) + '</td>').join('')}</tr>`).join('')}</tbody></table>`;
}
$('#kiyasSec').onchange = e => { kiyas[e.target.dataset.kiyas] = e.target.value; kiyasCiz(); };

// ------------------------------------------------------------ aşı ve bulaşma
const zBul = (s, r) => { if (r * s <= 1) return 0; let z = s; for (let i = 0; i < 400; i++) z = s * (1 - Math.exp(-r * z)); return z; };
const esik = m => (1 - 1 / m[1]) / m[3];
function yayil(m, asili, onlem) { const bag = asili * m[3], z = zBul(1 - bag, m[1] * (1 - onlem)), b = Math.round(bag * 100), h = Math.min(100 - b, Math.max(1, Math.round(z * 100))); return { bagisik: b, hasta: h, kalan: 100 - b - h, yayilir: z > 0 }; }
$('#yhHastalik').innerHTML = MODEL.map((m, i) => `<option value="${i}">${m[0]}</option>`).join('');
const nokta = o => `<div class="noktalar" role="img" aria-label="100 kişiden ${o.hasta} hasta, ${o.bagisik} aşıyla korunan, ${o.kalan} bağışık olmadığı hâlde hastalanmayan">${'<i class="hs"></i>'.repeat(o.hasta)}${'<i class="bg"></i>'.repeat(o.bagisik)}${'<i></i>'.repeat(o.kalan)}</div>`;
function yhCiz() {
  const m = MODEL[$('#yhHastalik').value], a = +$('#yhAsi').value, n = +$('#yhOnlem').value, x = yayil(m, 0, 0), y = yayil(m, a / 100, n / 100), e = esik(m);
  $('#yhAsiD').textContent = '%' + a; $('#yhOnlemD').textContent = '%' + n;
  const kutu = (b, o) => `<div class="kart"><h3>${b}</h3><p class="yhsayi"><b>${o.hasta}</b> ${o.yayilir ? 'kişi hastalanır' : 'hasta; yayılmadan söner'}</p>${nokta(o)}</div>`;
  $('#yhSonuc').innerHTML = `<div class="lejant"><span><i class="kare hs"></i>Hastalanan</span><span><i class="kare bg"></i>Aşıyla korunan</span><span><i class="kare"></i>Bağışık değil ama hastalanmadı</span></div><div class="iki">${kutu('Aşı ve önlem olmazsa', x)}${kutu(`%${a} aşılı${n ? `, temas %${n} azalmış` : ''} olursa`, y)}</div>
  <div class="not ${y.yayilir ? 'dikkat' : 'ipucu'}"><b>${x.hasta - y.hasta} kişi hastalanmaktan kurtulur.</b> ${m[0]} salgınının başlamaması için ${e < 1 ? `100 kişide en az <b>${Math.ceil(e * 100 - 1e-9)}</b> aşılı gerekir.` : 'yalnız aşı yetmez; hastayı evde tutmak ve temaslıları izlemek de gerekir.'} <a href="#/hastaliklar/${m[4]}">${m[0]} kartı</a></div>`;
}
['yhHastalik', 'yhAsi', 'yhOnlem'].forEach(i => $('#' + i).oninput = yhCiz);
$('#modelTablo').innerHTML = MODEL.map(m => `<tr><td><a href="#/hastaliklar/${m[4]}">${m[0]}</a></td><td>${m[2]}</td><td>%${Math.round(m[3] * 100)}</td><td>${esik(m) < 1 ? '%' + Math.ceil(esik(m) * 100 - 1e-9) : 'Yalnız aşı yetmez'}</td></tr>`).join('');
const ASIAY = [0, 2, 4, 6, 9, 12, 18, 24, 48, 156], ayEkle = (d, n) => { const y = new Date(d.getFullYear(), d.getMonth() + n, 1), son = new Date(y.getFullYear(), y.getMonth() + 1, 0).getDate(); y.setDate(Math.min(d.getDate(), son)); return y; };
function asiCiz() {
  const d = gunOku($('#asDogum').value), b = bugun(), ileri = d && d > b;
  $('#asDurum').textContent = ileri ? 'Doğum tarihi ileride olamaz.' : ''; const t = d && !ileri ? ASIAY.map(a => ayEkle(d, a)) : null, sonraki = t ? t.findIndex(x => x > b) : -1;
  $('#asTablo').innerHTML = ASITAKVIM.map((r, i) => `<tr class="${t && i === sonraki ? 'siradaki' : ''}"><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${t ? `${t[i].getDate()} ${AY[t[i].getMonth()]} ${t[i].getFullYear()}<br><span class="soluk">${t[i] <= b ? 'Yapılmış olmalı' : i === sonraki ? 'Sıradaki' : 'Daha zamanı var'}</span>` : '–'}</td></tr>`).join('');
}
$('#asDogum').oninput = asiCiz;

// ------------------------------------------------------------ soru kartları
if (!D.kart || typeof D.kart !== 'object' || Array.isArray(D.kart)) D.kart = {};
const ARA_GUN = [0, 1, 3, 7, 16, 35], SIK = 'sucicegi kizamik krt abe hepatita bruselloz tb influenza'.split(' ');
const KART = HASTALIKLAR.flatMap(h => { const d = DETAY[h.id], c = l => madd(l.map(([a, x]) => `<b>${a}:</b> ${x}`)); return [
  ['kulucka', 'Kuluçka süresi ne kadar?', h.kulucka], ['yol', 'Nasıl bulaşır?', h.yol + '<br>' + d.riskNe], ['okul', 'Ne zaman bulaştırır, okula ve işe ne zaman döner?', h.bulastirma + '<br><b>Dönüş:</b> ' + d.okul], ['ilk', 'Telefonla ihbar gerekir mi, ilk işin ne?', '<b>' + IHBAR[h.ihbar] + '.</b> ' + h.sen[0]],
  ['numune', 'Hangi örnek, ne zaman alınır?', c(d.numune)], ['karisan', 'Neyle karışır, nasıl ayırırsın?', c(d.karisan)], ['tedavi', 'Tedavinin ilk adımı nedir?', `<b>${d.tedavi[0][0]}.</b> ${d.tedavi[0][1]}`], ['yapmazsan', `Şu iş yapılmazsa ne olur: "${d.yap[0][0]}"?`, `<b>Yapılmazsa:</b> ${d.yap[0][2]}<br><b>Yapılırsa:</b> ${d.yap[0][1]}`]].map(([s, soru, cevap]) => ({ id: h.id + '/' + s, h, s, soru, cevap })); });
const BOLUMU = { kulucka: 'seyir', yol: 'risk', okul: 'onlem', ilk: 'isler', numune: 'tani', karisan: 'tani', tedavi: 'tedavi', yapmazsan: 'yapmazsan' };
let ks = { deste: 'sik', sira: [], i: 0, acik: false, bildi: 0 };
const desteKart = d => KART.filter(k => d === 'hepsi' || (d === 'sik' ? SIK.includes(k.h.id) : d === 'tel' ? once(k.h) : k.h.id === d));
$('#kaDeste').innerHTML = '<option value="sik">Sık görülen 8 hastalık</option><option value="tel">Önce telefon gerekenler</option><option value="hepsi">Hepsi</option><optgroup label="Tek hastalık">' + secenek(HASTALIKLAR) + '</optgroup>';
function kartBasla(d) {
  if (d) ks.deste = d; $('#kaDeste').value = ks.deste; const g = isoGun(new Date()), l = desteKart(ks.deste), kar = a => a.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  ks.sira = [...kar(l.filter(k => D.kart[k.id] && D.kart[k.id][1] <= g)), ...kar(l.filter(k => !D.kart[k.id]))].slice(0, 12); ks.i = 0; ks.bildi = 0; ks.acik = false; ks.toplam = ks.sira.length; kartCiz();
}
function kartCiz() {
  const l = desteKart(ks.deste), bilinen = l.filter(k => D.kart[k.id] && D.kart[k.id][0] > 0).length; $('#kaSayac').textContent = `Bildiğin ${bilinen} / ${l.length} kart`; $('#kaCubuk').style.width = bilinen / l.length * 100 + '%';
  const k = ks.sira[ks.i], a = $('#kaAlan');
  if (!k) { a.innerHTML = `<div class="kart sorukart"><h3>${ks.toplam ? 'Bu tur bitti' : 'Bu destede bugünlük kart kalmadı'}</h3><p>${ks.toplam ? `${ks.toplam} kartın ${ks.bildi} tanesini ilk seferde bildin. Bildiklerin 1, 3, 7, 16 ve 35 gün sonra yeniden sorulur.` : 'Bildiğin kartlar günü gelince yeniden sorulur. Başka bir deste seçebilirsin.'}</p><button class="dugme" data-ka="bas">Yeni tur</button></div>`; return; }
  a.innerHTML = `<div class="kart sorukart"><p class="soluk kucuk">Kart ${ks.i + 1} / ${ks.sira.length}</p><p class="kahast">${k.h.ad}</p><h3>${k.soru}</h3>${ks.acik ? `<div class="kacevap">${k.cevap}</div><p><a href="#/hastaliklar/${k.h.id}/${BOLUMU[k.s]}">Kartta oku</a></p><button class="dugme" data-ka="bildim">Bildim</button> <button class="dugme ince" data-ka="tekrar">Tekrar sor</button>` : '<button class="dugme" data-ka="goster">Cevabı göster</button>'}</div>`;
}
$('#kaAlan').onclick = e => {
  const b = e.target.closest('[data-ka]'); if (!b) return; const n = b.dataset.ka, k = ks.sira[ks.i];
  if (n === 'bas') { kartBasla(); return; } if (n === 'goster') ks.acik = true;
  else { const v = n === 'bildim', ilk = !k.tekrar || k.tekrar !== ks.sira, kutu = v ? Math.min(ARA_GUN.length - 1, (ilk && D.kart[k.id] ? D.kart[k.id][0] : 0) + 1) : 0; D.kart[k.id] = [kutu, isoGun(ekle(bugun(), ARA_GUN[kutu]))]; if (v && ilk) ks.bildi++; if (!v) { k.tekrar = ks.sira; ks.sira.push(k); } kaydet(); ks.i++; ks.acik = false; }
  kartCiz(); const o = $('#kaAlan .dugme'); if (o) o.focus();
};
$('#kaDeste').onchange = e => kartBasla(e.target.value);
