// ============================================================ İzolasyon, temaslı personel, sevk, mevsim
const IZ_YOL = {
  s: { ad: 'Standart', renk: '#3F5752', oda: 'Ayrı oda gerekmez', maske: 'Sıçrama bekleniyorsa', giysi: 'Kan ve vücut sıvısına değilecekse eldiven, önlük', hasta: 'Ek önlem yok' },
  t: { ad: 'Temas', renk: '#A3231C', isaret: 'Kırmızı yıldız', oda: 'Tek oda; yoksa aynı hastalıktan olanlar bir arada', maske: 'Sıçrama bekleniyorsa', giysi: 'Girerken eldiven; hastaya, yatağa değilecekse önlük', hasta: 'Yarası örtülü, elleri yıkanmış çıkar' },
  d: { ad: 'Damlacık', renk: '#1C4C86', isaret: 'Mavi çiçek', oda: 'Tek oda; yoksa yataklar arası en az 1 metre. Kapı açık kalabilir', maske: 'Girerken cerrahi maske', giysi: 'Standart önleme göre', hasta: 'Cerrahi maskeyle çıkar' },
  h: { ad: 'Hava yolu', renk: '#7A4600', isaret: 'Sarı yaprak', oda: 'Negatif basınçlı oda; yoksa kapısı kapalı tek oda ve sevk kararı', maske: 'Girmeden önce N95/FFP2, yüze oturmuş', giysi: 'Standart önleme göre', hasta: 'Zorunlu değilse çıkmaz; cerrahi maskeyle' }
};
// kart: [yollar, göz koruması mı, işlemde N95 mi, ne kadar sürer, personel notu]
const IZ = {
  sucicegi: ['ht', 0, 0, 'Bütün kesecikler kabuklanana kadar', 'Yalnız suçiçeği geçirmiş ya da iki doz aşılı personel girer'],
  kizamik: ['h', 0, 0, 'Döküntüden sonra 5. güne kadar; bağışıklığı baskılanmış hastada hastalık boyunca', 'Yalnız iki doz aşılı ya da bağışık personel girer; oda boşalınca 2 saat havalandırılır'],
  kizamikcik: ['d', 0, 0, 'Döküntüden sonra 7 gün', 'Gebe personel girmez'],
  krt: ['', 0, 0, 'Gerekmez', 'Hastalık değil, risktir'],
  abe: ['t', 0, 0, 'İshal ve kusma bittikten sonra 48 saat', 'Eller su ve sabunla yıkanır; alkol norovirüste yetmez'],
  hepatita: ['s', 0, 0, 'Bezli ya da dışkısını tutamayan hastada temas önlemi', 'Tuvalet her gün klorlu ürünle silinir'],
  hepatitb: ['s', 0, 0, 'Süre yok', 'İğne kapağı kapatılmaz'],
  hepatitbk: ['s', 0, 0, 'Süre yok', 'Kapıya ya da dosyaya uyarı asılmaz'],
  bogmaca: ['d', 0, 0, 'Etkili antibiyotiğin 5. günü bitene kadar', 'Öksüren personel bebek servisinde çalışmaz'],
  kabakulak: ['d', 0, 0, 'Şişlikten sonra 5 gün', 'İki doz KKK aşısı olmayan personel bakmaz'],
  meningokok: ['d', 0, 1, 'Etkili antibiyotiğin ilk 24 saati', 'Entübasyon yapan yazılır'],
  bruselloz: ['s', 0, 0, 'Süre yok', 'Asıl risk laboratuvardadır'],
  tifo: ['s', 0, 0, 'Bezli hastada temas önlemi', 'Tuvalet temizliği ve el yıkama'],
  tularemi: ['s', 0, 0, 'Süre yok', 'Laboratuvara şüphe yazılır'],
  kkka: ['td', 1, 1, 'Hekim ve enfeksiyon kontrol ekibi kaldırana kadar', 'Giren herkes yazılır; ziyaretçi alınmaz'],
  sark: ['s', 0, 0, 'Gerekmez', 'Yara üstü örtülür'],
  sarbon: ['s', 0, 0, 'Akıntılı yarada temas önlemi', 'Eller sabunla yıkanır; alkol sporu öldürmez'],
  tb: ['h', 0, 0, 'Hekim bulaştırıcılığın bittiğini yazana kadar', 'Yalnız akciğer ve gırtlak tüberkülozunda'],
  polio: ['t', 0, 0, 'Hastalık boyunca', 'Bez ve tuvalet atığına dikkat'],
  difteri: ['d', 0, 0, '24 saat arayla iki kültür negatif olana kadar; deri difterisinde temas önlemi', 'Boğaz muayenesi zorlanmadan yapılır'],
  tetanoz: ['s', 0, 0, 'Süre yok', 'Sessiz oda hastanın kasılması içindir'],
  kuduz: ['td', 1, 1, 'Hastalık boyunca', 'Bakıma giren herkes yazılır'],
  influenza: ['d', 0, 1, 'Belirtiler başladıktan sonra 7 gün ya da ateş düştükten sonra 24 saat; hangisi uzunsa', 'Ateşli personel çalışmaz'],
  covid: ['td', 1, 1, 'Süreyi enfeksiyon kontrol ekibi söyler', 'Riskli servisten ayrı oda'],
  lejyoner: ['s', 0, 0, 'Kişiden kişiye bulaşmaz', 'Riskli hastaya musluk suyu yerine steril su'],
  botulismus: ['s', 0, 0, 'Kişiden kişiye bulaşmaz', 'Yutma bozuksa ağızdan verilmez'],
  sitma: ['s', 0, 0, 'Süre yok', 'Akşam cibinlik ve kapalı pencere'],
  mpox: ['td', 1, 0, 'Bütün kabuklar düşüp yeni deri gelene kadar', 'Odaya N95 ile girilir; çarşaf silkelenmez'],
  kolera: ['t', 0, 0, 'İshal bitene ya da kültür negatif olana kadar', 'Dışkı ve kusmuk klorlu ürünle dezenfekte edilir'],
  rotavirus: ['t', 0, 0, 'İshal bittikten sonra 48 saat; bezli bebekte hastalık boyunca', 'Alt değiştirmede eldiven ve önlük']
};
const izAd = id => IZ[id][0] ? [...IZ[id][0]].map(k => IZ_YOL[k].ad).join(' + ') : 'Gerekmez', izN95 = id => IZ[id][0].includes('h') || id === 'mpox';
const izMaske = id => izN95(id) ? 'N95/FFP2' : IZ[id][0].includes('d') ? 'Cerrahi maske' + (IZ[id][2] ? '; tüp takma, aspirasyon gibi işlemde N95' : '') : 'Sıçrama bekleniyorsa';
const izEkipman = id => { const y = IZ[id][0]; if (!y) return 'Ek ekipman gerekmez'; const a = [izN95(id) ? 'N95/FFP2 maske' : y.includes('d') ? 'cerrahi maske' : '', y.includes('t') ? 'eldiven, önlük' : '', IZ[id][1] ? 'yüz koruyucu' : ''].filter(Boolean); return a.length ? a.join(', ').replace(/^./, c => c.toLocaleUpperCase('tr')) + (IZ[id][2] && !izN95(id) ? '; solunum yoluna işlemde N95' : '') : 'Kan ve vücut sıvısına değilecekse eldiven, önlük'; };
const izIsaret = k => ({ h: '<path d="M10 52C8 24 26 8 52 8c2 28-14 46-36 45M10 56c6-16 16-26 30-34" fill="#F2C84B" stroke="#7A5A00" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>', d: `${[0, 72, 144, 216, 288].map(a => `<ellipse cx="30" cy="15" rx="9" ry="12" fill="#4B8FE0" stroke="#17407A" stroke-width="2" transform="rotate(${a} 30 31)"/>`).join('')}<circle cx="30" cy="31" r="7" fill="#fff" stroke="#17407A" stroke-width="2"/>`, t: '<path d="m30 4 7.600 17 18.400 2-13.700 12.500L46 54 30 44.500 14 54l3.700-18.500L4 23l18.400-2Z" fill="#D9322A" stroke="#7A130E" stroke-width="2.500" stroke-linejoin="round"/>', s: '<circle cx="30" cy="30" r="22" fill="none" stroke="currentColor" stroke-width="3"/><path d="m20 31 7 7 14-16" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' }[k]);
const izSvg = k => `<svg class="izsim" viewBox="0 0 60 60" aria-hidden="true">${izIsaret(k)}</svg>`;
$('#izYol').innerHTML = Object.entries(IZ_YOL).map(([k, y]) => `<div class="kart izkart">${izSvg(k)}<h3>${k === 's' ? 'Standart önlem' : y.ad + ' önlemi'}</h3>${y.isaret ? `<p class="soluk kucuk">Kapı işareti: ${y.isaret.toLocaleLowerCase('tr')}</p>` : '<p class="soluk kucuk">Her hastada, her zaman</p>'}<dl>${[['Oda', y.oda], ['Maske', y.maske], ['Eldiven, önlük', y.giysi], ['Hasta odadan çıkarsa', y.hasta]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`).join('');
let izF = '', izQ = '';
function izCiz() {
  const l = HASTALIKLAR.filter(h => IZ[h.id] && (!izF || (izF === 'h' ? izN95(h.id) : IZ[h.id][0].includes(izF))) && sade(h.ad + ' ' + izAd(h.id)).includes(sade(izQ))).sort((a, b) => nmAd(a.id).localeCompare(nmAd(b.id), 'tr'));
  $('#izCip').innerHTML = [['', 'Hepsi'], ['h', 'N95 gerekenler'], ['d', 'Damlacık'], ['t', 'Temas'], ['s', 'Standart yeter']].map(([k, a]) => `<button class="cip ${k === izF ? 'acik' : ''}" data-iz="${k}" aria-pressed="${k === izF}">${a}</button>`).join(''); $('#izSayac').textContent = l.length + ' hastalık';
  $('#izTablo').innerHTML = l.map(h => { const z = IZ[h.id]; return `<tr><td><a href="#/hastaliklar/${h.id}/onlem">${nmAd(h.id)}</a></td><td><span class="izyol">${[...z[0]].map(k => izSvg(k)).join('')}${izAd(h.id)}</span></td><td>${izEkipman(h.id)}</td><td>${z[3]}</td><td>${z[4]}</td></tr>`; }).join('') || '<tr><td colspan="5">Bu aramaya uyan hastalık yok.</td></tr>';
}
$('#izCip').onclick = e => { const b = e.target.closest('[data-iz]'); if (b) { izF = b.dataset.iz; izCiz(); $('#izCip .acik').focus({ preventScroll: true }); } }; $('#izAra').oninput = e => { izQ = e.target.value.trim(); izCiz(); };
// giyme ve çıkarma sırası (HSGM Laboratuvar Güvenliği Rehberi 2021, Kutu 11.14 ve 11.15)
const KKE_CIZ = { onluk: '<path d="M22 8h16l12 8-5 11-5-3v28H20V24l-5 3-5-11Z M30 8v44 M24 32h12"/>', maske: '<circle cx="30" cy="27" r="20"/><path d="M16 27q14-8 28 0v9q-14 14-28 0Z M16 29l-6-4 M44 29l6-4 M22 33h16"/>', gozluk: '<path d="M6 24h48v10q-2 12-14 12-8 0-10-9-2 9-10 9-12 0-14-12Z M6 27l-3-6 M54 27l3-6"/>', eldiven: '<path d="M20 54V34L11 25q-2-4 2-5l9 7V9q3-4 5 0v14l1-17q3-3 5 0v17l2-14q4-2 5 1l-1 15 3-9q4-1 4 2l-4 20v16Z M20 47h22"/>', el: '<path d="M8 40q10-14 22-8l14-9q5 0 3 5L33 42q-9 9-25 8Z M40 8q-6 8 0 11 6-3 0-11Z M51 13q-4 5 0 7 4-2 0-7Z"/>' };
const kkeSvg = k => `<svg viewBox="0 0 60 60" aria-hidden="true">${KKE_CIZ[k]}</svg>`;
const KKE_GIY = [['el', 'El hijyeni', 'Takı ve saat önceden çıkar'], ['onluk', 'Önlük', 'Boyun ve bel bağlanır, sırt kapanır'], ['maske', 'Maske', 'Burun teli sıkılır; N95\'te hava kaçağı denenir'], ['gozluk', 'Gözlük ya da siper', 'Maskenin üstüne'], ['eldiven', 'Eldiven', 'Önlüğün bileğini örter']];
const KKE_CIK = [['eldiven', 'Eldiven', 'En kirli parça. İçi dışa çevrilir'], ['gozluk', 'Gözlük ya da siper', 'Arkadaki banttan tutulur, öne dokunulmaz'], ['onluk', 'Önlük', 'İçi dışa katlanır, omuzdan sıyrılır'], ['maske', 'Maske', 'Oda kapısının dışında, en son. Önce alt bağ, sonra üst'], ['el', 'El hijyeni', 'Arada el kirlendiyse hemen, sonunda mutlaka']];
const kkeHtml = l => `<ol class="kke">${l.map(([k, a, m]) => `<li>${kkeSvg(k)}<b>${a}</b><span>${m}</span></li>`).join('')}</ol>`;
$('#izGiy').innerHTML = kkeHtml(KKE_GIY); $('#izCik').innerHTML = kkeHtml(KKE_CIK);
// oda kapısı kartları: hastalık ve hasta adı yazılmaz
const KP = [['h', 'HAVA YOLU ÖNLEMİ', ['Kapı kapalı kalır', 'Girmeden önce N95 tak, kaçağı dene', 'Yalnız bağışık ya da görevli personel girer'], ['Önlük ve eldiveni içeride çıkar', 'Maskeyi kapının dışında çıkar', 'Ellerini yıka']], ['d', 'DAMLACIK ÖNLEMİ', ['Girerken cerrahi maske tak', 'Hastaya 1 metreden yakınsan mutlaka maskeli ol', 'Solunum yoluna işlem varsa N95 ve yüz koruyucu'], ['Maskeyi bağından tutup çıkar', 'Ellerini yıka', 'Hasta çıkacaksa ona da maske tak']], ['t', 'TEMAS ÖNLEMİ', ['Girerken eldiven giy', 'Hastaya ya da yatağa değeceksen önlük giy', 'Tansiyon aleti ve derece bu odada kalır'], ['Eldiven ve önlüğü içeride çıkar', 'Ellerini su ve sabunla yıka', 'Yıkadıktan sonra odada bir yere dokunma']]];
const kapiHtml = ([k, ad, g, c]) => `<article class="poster kapi" style="--pr:${IZ_YOL[k].renk}"><header><p>Oda önlem kartı</p><h1>${ad}</h1></header><div class="pgovde"><div class="kpsim">${izSvg(k)}</div><div class="kpiki"><div><b>Girerken</b><ol>${g.map(x => `<li><span>${x}</span></li>`).join('')}</ol></div><div><b>Çıkarken</b><ol>${c.map(x => `<li><span>${x}</span></li>`).join('')}</ol></div></div><div class="pkutu"><b>Ziyaretçi</b><span>İçeri girmeden önce hemşireye sor.</span></div></div><p class="ponay">Kurum: ${dvNokta(F('kurum'))} · Enfeksiyon kontrol ekibi onayı: …………………… · Hastalık ve hasta adı yazılmaz · Taslak</p></article>`;
const kpCiz = () => { $('#kpOn').innerHTML = KP.map(kapiHtml).join(''); };
function izHesapla() { const a = ['Hasta', 'Giris', 'Gun', 'Pay'].map(k => parseFloat($('#izk' + k).value)); $('#izkSonuc').innerHTML = a.some(x => !(x >= 0)) ? GIR : (() => { const n = Math.ceil(a[0] * a[1] * a[2] * (1 + a[3] / 100)); return sonuc('', sayi(n, 0) + ' takım', `Önlük, maske, eldiven çifti. ${sayi(a[0], 0)} hasta × günde ${sayi(a[1], 0)} giriş × ${sayi(a[2], 0)} gün, %${sayi(a[3], 0)} yedekle.`); })(); }
$('#izHesap').addEventListener('input', izHesapla);

// ------------------------------------------------------------ temaslı personel
// [kart, izlem günü, temas nedir, bağışık değilse, hastalanırsa, dayanak]
const PR = [
  ['kizamik', 21, 'Aynı havayı maskesiz solumak; hasta çıktıktan sonraki 2 saat dahil', '72 saat içinde aşı değerlendirilir. 5.–21. günler arasında riskli hastayla çalışmaz', 'Döküntüden sonra 7 gün çalışmaz', 'HSGM 2025 yazısı; Erciyes Üniv. enfeksiyon kontrol el kitabı'],
  ['sucicegi', 21, 'Aynı odada bulunmak ya da kabarcığa dokunmak', 'İlk günlerde aşı değerlendirilir. 10.–21. günler arasında çalışmaz ya da riskli servise girmez', 'Bütün kabuklar kuruyana kadar çalışmaz', 'Erciyes Üniv. enfeksiyon kontrol el kitabı'],
  ['kizamikcik', 23, 'Maskesiz yakın bakım', 'Gebe ise hemen hekime. Riskli servisten uzak tutma kararı ekibin', 'Döküntüden sonra 5–7 gün çalışmaz', 'Erciyes Üniv. el kitabı (5 gün); hastalık kartı (7 gün)'],
  ['kabakulak', 25, 'Maskesiz yakın bakım', 'Eksik KKK dozu tamamlanır; şikâyet izlenir', 'Şişlikten sonra 5–9 gün çalışmaz', 'Erciyes Üniv. el kitabı 9 gün der, güncel izolasyon süresi 5 gündür'],
  ['bogmaca', 21, '1–2 metreden, 5 dakikadan uzun maskesiz temas ya da solunum salgısı', 'Koruyucu ilaç kararını hekim verir. Almazsa bebek ve gebeden uzak tutulur', 'Antibiyotiğin ilk 5 günü çalışmaz', 'Erciyes Üniv. sağlık çalışanı sunumu'],
  ['meningokok', 10, 'Maskesiz entübasyon, aspirasyon, ağız salgısı teması', 'Koruyucu ilaç kararı ilk 24 saatte. Yalnız aynı odada bulunmak temas sayılmaz', 'Hemen acile; tedaviyi hekim yürütür', 'HSGM Mücadele Rehberi'],
  ['kkka', 14, 'Kan ya da vücut sıvısının deriye, göze değmesi; iğne batması', 'Ateş günde iki kez ölçülür, kan sayımı izlenir. İlaç kararı hekimin', '38 °C ve üstünde hemen yatırılır', 'HSGM KKKA sunumu 2025'],
  ['difteri', 10, 'Maskesiz yakın bakım, zar örneği alma', 'Boğaz örneği, koruyucu ilaç ve rapel değerlendirilir', 'Kültür negatif olana kadar çalışmaz', 'HSGM Mücadele Rehberi'],
  ['tb', 70, 'N95 takmadan kapalı odada uzun süre bulunmak', 'İlk test hemen, ikincisi 8–10 hafta sonra. Dispanserle birlikte', 'Bulaştırıcılık bitene kadar çalışmaz', 'Hastalık kartı; Erciyes Üniv. el kitabı'],
  ['mpox', 21, 'Kabarcığa ya da çarşafa korunmasız dokunmak', 'Günlük ateş ve döküntü sorulur', 'Kabuklar düşene kadar çalışmaz', 'Hastalık kartı'],
  ['kuduz', 0, 'Salya ya da sinir dokusunun göze, ağza, açık yaraya değmesi', 'Aynı gün temas sonrası koruma başlar; doz günleri izlenir', '–', 'HSGM Kuduz Profilaksi Rehberi'],
  ['influenza', 5, 'Maskesiz yakın bakım', 'Şikâyet izlenir; riskli serviste çalışan önce hekime sorar', 'Ateş bitene kadar, riskli serviste belirti bitene kadar çalışmaz', 'Erciyes Üniv. el kitabı'],
  ['abe', 3, 'Kusmuk ya da dışkıyla eldivensiz temas', 'Şikâyet izlenir', 'Son ishal ya da kusmadan sonra 48 saat çalışmaz; mutfakta özellikle', 'Hastalık kartı']
];
const PR_AD = Object.fromEntries(PR.map(p => [p[0], nmAd(p[0])])); PR_AD.igne = 'İğne batması, kan sıçraması';
$('#prTablo').innerHTML = PR.map(p => `<tr><td><a href="#/hastaliklar/${p[0]}">${PR_AD[p[0]]}</a></td><td>${p[2]}</td><td>${p[1] ? p[1] + ' gün' : 'Doz takvimi'}</td><td>${p[3]}</td><td>${p[4]}</td><td class="soluk">${p[5]}</td></tr>`).join('');
const PI_ASI = { tam: 'Tam ya da bağışık', eksik: 'Eksik ya da aşısız', yok: 'Bilinmiyor' }, piGun = h => h === 'igne' ? 180 : (PR.find(p => p[0] === h) || [0, 21])[1] || 14;
function piTemiz(v) {
  const o = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  return { kayit: (Array.isArray(o.kayit) ? o.kayit : []).filter(k => k && typeof k === 'object' && gunOku(k.t) && PR_AD[k.h]).map((k, i) => ({ id: Number.isInteger(k.id) ? k.id : i + 1, r: metinAl(k.r, 30), birim: metinAl(k.birim, 60), h: k.h, t: k.t, asi: PI_ASI[k.asi] ? k.asi : 'yok', g: k.g > 0 && k.g < 400 ? Math.round(k.g) : piGun(k.h), n: metinAl(k.n, 200), son: k.son ? 1 : 0, k: Object.fromEntries(Object.entries(k.k && typeof k.k === 'object' && !Array.isArray(k.k) ? k.k : {}).filter(([a, b]) => gunOku(a) && (b === 'iyi' || b === 'var'))) })) };
}
D.pi = piTemiz(D.pi);
let piOrnek = null, piDuzen = 0; const piV = () => piOrnek || D.pi;
// iğne batmasında günlük soru yok; kan testi günleri var. Test, gününden 7 gün önce ile bir sonraki testten 7 gün önce arasında yapıldıysa sayılır
const PI_TEST = [[0, 'İlk gün'], [42, '6. hafta'], [84, '12. hafta'], [180, '6. ay']];
function piTest(k, b) {
  const t = gunOku(k.t), l = PI_TEST.filter(x => x[0] <= k.g), yap = Object.keys(k.k).map(g => Math.round((gunOku(g) - t) / 864e5)), kal = l.filter(([g], i) => !yap.some(y => y >= g - 7 && y < (l[i + 1] ? l[i + 1][0] - 7 : 1e9))), n = Math.round((b - t) / 864e5);
  const v = Object.values(k.k).includes('var'); if (!kal.length) return { c: 'iyi', y: 'Testler tamam', is: 'Kapat', n, sor: 0, bitti: 1, acil: 0 };
  const [g, ad] = kal[0], tar = kisaGun(ekle(t, g)); return { ...(v ? { c: 'gec', y: 'Şikâyeti var', is: 'Hekime gönder', acil: 1 } : n >= g ? { c: n > g + 7 ? 'gec' : 'yasal', y: 'Kan testi zamanı', is: `${ad}, ${tar}` } : { c: 'bekler', y: 'Sıradaki test ' + tar, is: ad }), n, sor: n >= g ? 1 : 0 };
}
function piDurum(k, simdi) {
  const b = simdi || bugun(), n = Math.round((b - gunOku(k.t)) / 864e5), bg = isoGun(b), var_ = Object.values(k.k).includes('var');
  if (k.son) return { c: 'disi', y: 'Kapandı', n, sor: 0 }; if (k.h === 'igne') return piTest(k, b); if (n > k.g) return { c: 'iyi', y: 'İzlem bitti', is: 'Kapat', n, sor: 0, bitti: 1 };
  if (var_) return { c: 'gec', y: 'Şikâyeti var', is: 'Hekime gönder, işe gelmesin', n, sor: k.k[bg] ? 0 : 1, acil: 1 };
  return k.k[bg] ? { c: 'iyi', y: 'Bugün soruldu', is: `${n}. gün / ${k.g}`, n, sor: 0 } : { c: 'bekler', y: 'Bugün sorulacak', is: `${n}. gün / ${k.g}`, n, sor: 1 };
}
const piSatirGun = k => { const t = gunOku(k.t), b = bugun(), n = Math.min(k.g, 21); return `<span class="pigun" role="img" aria-label="İlk ${n} günde ${Object.keys(k.k).length} kez soruldu">${Array.from({ length: n }, (_, i) => { const d = ekle(t, i + 1), v = k.k[isoGun(d)]; return `<i class="${v || (+d < +b ? 'bos' : +d === +b ? 'bugun' : '')}" title="${kisaGun(d)}: ${v === 'iyi' ? 'şikâyet yok' : v === 'var' ? 'şikâyet var' : +d < +b ? 'sorulmamış' : 'bekliyor'}"></i>`; }).join('')}</span>`; };
const piSira = l => l.slice().sort((a, b) => { const x = piDurum(a), y = piDurum(b); return (a.son - b.son) || ((y.acil || 0) - (x.acil || 0)) || (y.sor - x.sor) || (a.t < b.t ? 1 : -1); });
function piCiz() {
  const v = piV(), l = piSira(v.kayit), a = l.filter(k => !k.son).map(k => piDurum(k)), kutu = (ad, n, c, s) => `<div class="ozkutu sabit ${s}"><span>${ad}</span><b>${n}</b><small>${c}</small></div>`, sor = a.filter(d => d.sor).length, var_ = a.filter(d => d.acil).length, bit = a.filter(d => d.bitti).length;
  $('#piOzet').innerHTML = kutu('İzlenen', a.length - bit, 'Süresi dolmamış kişi', '') + kutu('Bugün sorulacak', sor, sor ? 'Şikâyet ya da test günü' : 'Hepsi soruldu', sor ? 'orta' : 'iyi') + kutu('Şikâyeti olan', var_, var_ ? 'Hekime gönder' : 'Şikâyet yok', var_ ? 'kotu' : 'iyi') + kutu('Süresi biten', bit, bit ? 'Satırı kapat' : 'Kapatılacak yok', bit ? 'orta' : 'iyi');
  $('#piTablo').innerHTML = l.length ? `<div class="tablokap uzun"><table class="cztablo"><thead><tr><th>Rumuz</th><th>Neyle temas etti?</th><th>Son temas</th><th>Bağışıklık</th><th>Günlük soru</th><th>Durum</th><th><span class="gizli">İşlem</span></th></tr></thead><tbody>${l.map(k => { const d = piDurum(k), g = gunOku(k.t), b = (i, a) => `<button class="dugme ince" data-pii="${i}" data-id="${k.id}">${a}</button>`; return `<tr class="${k.son ? 'bitik' : ''}"><td><b>${kacir(k.r)}</b><br><span class="soluk">${kacir(k.birim) || '–'}</span></td><td>${PR_AD[k.h]}${k.n ? `<br><span class="soluk">${kacir(k.n)}</span>` : ''}</td><td>${kisaGun(g)}.${g.getFullYear()}<br><span class="soluk">Bitiş ${kisaGun(ekle(g, k.g))}</span></td><td>${PI_ASI[k.asi]}</td><td>${k.h === 'igne' ? '<span class="soluk">Kan testi: ilk gün, 6. ve 12. hafta, 6. ay</span>' : piSatirGun(k)}</td><td><span class="sure ${d.c}">${d.y}</span>${d.is ? `<br><span class="soluk">${d.is}</span>` : ''}</td><td class="islem">${piOrnek ? '' : (d.sor && !k.son ? b('iyi', k.h === 'igne' ? 'Test yapıldı' : 'Şikâyet yok') + b('var', 'Şikâyet var') : '') + (d.bitti && !k.son ? b('son', 'Kapat') : '') + b('duz', 'Düzenle') + b('sil', 'Sil')}</td></tr>`; }).join('')}</tbody></table></div>` : `<div class="kart bos"><p>Liste boş. Hastayla korunmasız temas eden her çalışanı bir satır yaz.</p><button class="dugme ince" data-is="piornek">Örnek veriyle gör</button></div>`;
  $('#piOrnekNot').hidden = !piOrnek; $('#piForm').hidden = !!piOrnek;
}
$('#piF_h').innerHTML = '<option value="">Seç</option>' + Object.entries(PR_AD).map(([k, a]) => `<option value="${k}">${a}</option>`).join(''); $('#piF_asi').innerHTML = Object.entries(PI_ASI).map(([k, a]) => `<option value="${k}">${a}</option>`).join('');
const PI_ALAN = ['r', 'birim', 'h', 't', 'asi', 'g', 'n'];
function piIpucu() { const p = PR.find(x => x[0] === $('#piF_h').value), h = $('#piF_h').value; $('#piIpucu').innerHTML = h === 'igne' ? '<b class="uyariyazi">Hemen:</b> su ve sabunla yıka, sıkma ve kanatma. Kaynak hastanın testleri aynı gün istenir; aşı ve ilaç kararı hekimindir. Çalışan sağlığı birimine bildir.' : p ? `<b>Temas sayılır:</b> ${p[2]}. <b>Bağışık değilse:</b> ${p[3]}.` : ''; }
function piBosalt() { piDuzen = 0; PI_ALAN.forEach(a => $('#piF_' + a).value = { t: isoGun(bugun()), asi: 'yok', g: 21 }[a] || ''); $('#piBaslik').textContent = 'Yeni kişi'; $('#piKaydet').textContent = 'Listeye ekle'; $('#piVazgec').hidden = true; $('#piHata').textContent = ''; piIpucu(); }
$('#piF_h').onchange = () => { if ($('#piF_h').value) $('#piF_g').value = piGun($('#piF_h').value); piIpucu(); };
function piEkle() {
  const o = {}; PI_ALAN.forEach(a => o[a] = $('#piF_' + a).value.trim()); o.g = +o.g; const t = gunOku(o.t), h = !o.r ? 'Rumuz yaz. Örnek: H1, L2.' : kimlikVar([o.r, o.birim, o.n].join('¦')) ? '11 haneli numara yazma.' : !o.h ? 'Neyle temas ettiğini seç.' : !t ? 'Son temas gününü yaz.' : t > new Date() ? 'Temas günü ileride olamaz.' : !(o.g >= 1 && o.g <= 365) ? 'İzlem süresini 1 ile 365 gün arasında yaz.' : '';
  $('#piHata').textContent = h; if (h) return; const l = D.pi.kayit; if (piDuzen) { const k = l.find(x => x.id === piDuzen); if (k) Object.assign(k, o); } else l.push({ id: Math.max(0, ...l.map(x => x.id)) + 1, k: {}, son: 0, ...o });
  D.pi = piTemiz(D.pi); kaydet(); bildir(piDuzen ? 'Kişi güncellendi.' : 'Kişi listeye eklendi.'); piBosalt(); piCiz();
}
$('#piForm').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); piEkle(); } });
$('#p-personel').addEventListener('click', e => {
  const b = e.target.closest('[data-pii]'); if (!b || piOrnek) return; const id = +b.dataset.id, i = b.dataset.pii, k = D.pi.kayit.find(x => x.id === id); if (!k) return;
  if (i === 'duz') { piDuzen = id; PI_ALAN.forEach(a => $('#piF_' + a).value = k[a]); $('#piBaslik').textContent = k.r + ' kaydını düzenle'; $('#piKaydet').textContent = 'Değişikliği kaydet'; $('#piVazgec').hidden = false; $('#piHata').textContent = ''; piIpucu(); $('#piForm').scrollIntoView({ block: 'center' }); $('#piF_r').focus({ preventScroll: true }); return; }
  if (i === 'sil') { if (!confirm(`${k.r} (${PR_AD[k.h]}) listeden silinsin mi?`)) return; D.pi.kayit = D.pi.kayit.filter(x => x.id !== id); if (piDuzen === id) piBosalt(); } else if (i === 'son') k.son = 1; else { k.k[isoGun(bugun())] = i; bildir(i === 'var' ? 'Yazıldı. Hekime gönder, enfeksiyon kontrol ekibini ara.' : 'Bugün için yazıldı.'); }
  kaydet(); piCiz(); belgeCiz();
});
function piOrnekKur() { const b = bugun(), g = n => isoGun(ekle(b, -n)), gun = (a, s, x) => Object.fromEntries(Array.from({ length: s }, (_, i) => [g(a - 1 - i), 'iyi']).concat(x || [])); return piTemiz({ kayit: [{ id: 1, r: 'H1', birim: 'Acil, hemşire', h: 'kizamik', t: g(8), asi: 'eksik', g: 21, k: gun(8, 7), n: 'Aşı 2. gün yapıldı' }, { id: 2, r: 'H2', birim: 'Acil, hekim', h: 'kizamik', t: g(8), asi: 'tam', g: 21, k: gun(8, 8) }, { id: 3, r: 'L1', birim: 'Laboratuvar', h: 'kkka', t: g(5), asi: 'yok', g: 14, k: gun(5, 4, [[g(0), 'var']]), n: 'Tüp kırıldı, ateş 38,2' }, { id: 4, r: 'T1', birim: 'Temizlik', h: 'igne', t: g(20), asi: 'tam', g: 180, k: { [g(20)]: 'iyi' } }, { id: 5, r: 'H3', birim: 'Çocuk servisi', h: 'bogmaca', t: g(24), asi: 'yok', g: 21, k: gun(24, 21) }] }); }
const piKagit = l => `<article class="yataykagit pikagit"><h1>Temaslı personel günlük izlem çizelgesi</h1><p>${F('kurum').startsWith('[') ? 'Kurum: ………………………………' : kacir(F('kurum'))} &nbsp; Hastalık: ${l.length ? [...new Set(l.map(k => PR_AD[k.h]))].join(', ') : '……………………………'}</p><table><thead><tr><th>Rumuz, birim</th><th>Son temas</th><th>Aşı</th>${Array.from({ length: 21 }, (_, i) => `<th>${i + 1}</th>`).join('')}</tr></thead><tbody>${(l.length ? l : Array(18).fill(null)).map(k => k ? `<tr><td>${kacir(k.r)}<br>${kacir(k.birim)}</td><td>${kisaGun(gunOku(k.t))}</td><td>${PI_ASI[k.asi]}</td>${Array.from({ length: 21 }, (_, i) => { const v = k.k[isoGun(ekle(gunOku(k.t), i + 1))]; return `<td>${i + 1 > k.g ? '–' : v === 'iyi' ? '✓' : v === 'var' ? 'Ş' : ''}</td>`; }).join('')}</tr>` : `<tr>${'<td></td>'.repeat(24)}</tr>`).join('')}</tbody></table><p class="alt">✓ şikâyet yok, Ş şikâyet var. Sayılar son temastan sonraki gündür. Ad yerine rumuz yazılır; rumuzun kim olduğu enfeksiyon kontrol ekibinde durur.</p></article>`;

// ------------------------------------------------------------ bulaşıcı hastanın sevki
$('#svH').innerHTML = HASTALIKLAR.filter(h => IZ[h.id] && IZ[h.id][0]).sort((a, b) => nmAd(a.id).localeCompare(nmAd(b.id), 'tr')).map(h => `<option value="${h.id}" ${h.id === 'kkka' ? 'selected' : ''}>${nmAd(h.id)}</option>`).join('');
let svSecildi = false; // sevk sayfasına dokunulmadıysa basılan form boş kalır
const svVal = (k, b) => $('#sv' + k).value.trim() || b;
function svMetin() {
  const id = $('#svH').value, ad = nmAd(id), z = IZ[id], tip = $('#svTip').value, yas = svVal('Yas', '[yaş]'), dur = svVal('Durum', '[bilinç, solunum, tansiyon]'), ned = svVal('Neden', '[sevk nedeni]'), or = $('#svOrnek').value, kur = F('kurum'), maske = z[0].includes('h') || z[0].includes('d'), ek = izEkipman(id).toLocaleLowerCase('tr').replace(/n95\/ffp2/g, 'N95/FFP2').replace(/n95/g, 'N95');
  return [`${kur}. ${yas} yaşında, ${ad} ${tip} hastamız var. Sevk nedeni: ${ned}.`, `Durumu: ${dur}.`, `Bulaş önlemi: ${izAd(id).toLocaleLowerCase('tr')}. Ekip için: ${ek}.`, maske ? 'Hastaya solunumu elveriyorsa cerrahi maske takılacak.' : 'Hastaya maske gerekmiyor.', `Örnek: ${or}`, z[4] + '.', 'Kabul eden hekim ve saat: [ad, saat].'].join('\n');
}
function svCiz() {
  const id = $('#svH').value, z = IZ[id]; $('#svMetin').textContent = svMetin();
  $('#svOzel').innerHTML = `<h3>${nmAd(id)}: ekip ne giyer?</h3><p class="izyol">${[...z[0]].map(izSvg).join('')}<b>${izAd(id)}</b></p><p>${izEkipman(id)}.</p><p class="soluk">${z[4]}. Önlem süresi: ${z[3].toLocaleLowerCase('tr')}.</p>${PR.some(p => p[0] === id) ? `<p>Ambulansta korunmasız temas eden çıkarsa <a href="#/personel">personel izlemine</a> yazılır.</p>` : ''}`;
}
$('#svForm').addEventListener('input', () => { svSecildi = true; svCiz(); });

// ------------------------------------------------------------ mevsim takvimi: 0 olağan, 1 artabilir, 2 en yoğun
const MV = [
  ['Grip ve solunum yolu hastalıkları', 'influenza', '222100000112', 'Grip benzeri hastalık grafiği'], ['Rotavirüs, norovirüs', 'rotavirus', '222210000012', 'Kreş, çocuk servisi'], ['Suçiçeği', 'sucicegi', '122221000011', 'Okul, kreş'], ['Kızamık', 'kizamik', '122221000001', 'Aşısız çocuk, yolculuk'], ['İnvaziv meningokok', 'meningokok', '222210000011', 'Yurt, kışla, umre dönüşü'], ['Hepatit A', 'hepatita', '110000001222', 'Okul açıldıktan sonra'], ['Tularemi', 'tularemi', '221000001122', 'Kaynak suyu içilen köyler'],
  ['Bruselloz', 'bruselloz', '001222211000', 'Kuzulama ve taze peynir'], ['KKKA ve kene', 'kkka', '000122211100', 'Tarla, hayvan bakımı'], ['Bakteriyel ishal, gıda zehirlenmesi', 'abe', '000012222100', 'Kuyu suyu, düğün yemeği'], ['Kuduz riskli temas', 'krt', '111112222111', 'Köyde ve parkta geçen saat artar'], ['Lejyoner hastalığı', 'lejyoner', '000001222100', 'Otel, kaplıca, soğutma kulesi'], ['Sıtma (yurt dışı kaynaklı)', 'sitma', '000001222100', 'Yaz yolculuğu dönüşü'], ['Şark çıbanı', 'sark', '221100000122', 'Yaz ısırığının yarası aylar sonra çıkar']
];
const MA = [
  ['Temmuz–Aralık raporunu başhekimliğe ver.', 'Çocuk servisinde klorlu temizlik ve ziyaretçi sınırını enfeksiyon kontrol ekibiyle konuş.'],
  ['Okulların ikinci dönemi açılırken suçiçeği ve kızamık için okul adlarını not et.', 'Bağışıklığı bilinmeyen acil ve çocuk servisi personelini listele.'],
  ['Kene döneminden önce önlük, yüz koruyucu ve N95 say.', 'Acil ve laboratuvara KKKA hatırlatması yap; "kan göndermeden ara" kuralını yaz.'],
  ['Kene duvar kartını acile, laboratuvar kapısına as.', 'Bruselloz tanılarında "aynı peynirden yiyen var mı?" sorusunu sordur.'],
  ['Cary-Blair ve taşıma kabı stokunu yazdan önce iste.', 'İlçeye su klorlama ölçümlerini ve sorunlu köyleri sor.'],
  ['Kümelenmeye karşı ishal duvar kartını yenile.', 'Ocak–Haziran raporu için çizelgedeki eksik satırları tamamla.'],
  ['Ocak–Haziran raporunu başhekimliğe ver.', 'Yazlık personel ve yeni hekimlere bildirim ekranını anlat.', 'İzne çıkacaksan yedeğine devir notu bırak.'],
  ['Düğün ve toplu yemek sonrası gelenlere yer ve saat sordur.', 'Aşı birimiyle okul öncesi eksik dozları konuş.'],
  ['Okullar açılıyor: suçiçeği ve ishalde okul adı yazılsın.', 'Personelin grip aşısı listesini çalışan sağlığı birimiyle çıkar.'],
  ['Grip benzeri hastalık grafiğini haftalık izlemeye başla.', 'Riskli serviste çalışanların grip aşısını tamamlat.'],
  ['Hepatit A için okul ve köy bağlantısı ara.', 'N95 yüze uyum denemesini yeni personele yaptır.'],
  ['Yıllık değerlendirme toplantısını planla.', 'Nöbet talimatındaki bütün telefonları arayıp dene.', 'Yeni yılın listesini ve klasörünü aç.']
];
const mvAy = (ay, d) => MV.filter(m => m[2][ay] === String(d));
let mvS = new Date().getMonth();
function mvCiz() {
  $('#mvTablo').innerHTML = `<thead><tr><th>Hastalık</th>${AY.map((a, i) => `<th class="${i === mvS ? 'secay' : ''}"><button data-mv="${i}" aria-label="${a}" aria-pressed="${i === mvS}">${a.slice(0, 3)}</button></th>`).join('')}</tr></thead><tbody>${MV.map(m => `<tr><th scope="row"><a href="#/${m[1] === 'krt' ? 'kuduz' : 'hastaliklar/' + m[1]}">${m[0]}</a></th>${[...m[2]].map((d, i) => `<td class="mv${d} ${i === mvS ? 'secay' : ''}" title="${m[0]}, ${AY[i]}: ${['olağan', 'artabilir', 'en yoğun'][d]}"><span class="gizli">${['olağan', 'artabilir', 'en yoğun'][d]}</span><i></i></td>`).join('')}</tr>`).join('')}</tbody>`;
  const y = mvAy(mvS, 2), o = mvAy(mvS, 1).filter(m => !(mvS > 0 && m[2][mvS - 1] === '2')), s = mvAy((mvS + 1) % 12, 2).filter(m => m[2][mvS] !== '2');
  $('#mvAy').innerHTML = `<h3>${AY[mvS]}</h3><div class="iki"><div><p><b>En yoğun olanlar</b></p><ul class="liste sik">${y.map(m => `<li>${m[0]} <span class="soluk">(${m[3].toLocaleLowerCase('tr')})</span></li>`).join('') || '<li>Belirgin yoğunluk yok</li>'}</ul>${o.length ? `<p><b>Artabilir</b></p><p>${o.map(m => m[0]).join(', ')}</p>` : ''}${s.length ? `<p><b>Gelecek ay yoğunlaşır</b></p><p>${s.map(m => m[0]).join(', ')}</p>` : ''}</div><div><p><b>Bu ayın hazırlığı</b></p><ul class="isaretli">${MA[mvS].map((a, i) => madde('yillik', [`mv${mvS}_${i}`, a])).join('')}</ul></div></div>`;
}
$('#mvTablo').onclick = e => { const b = e.target.closest('[data-mv]'); if (b) { mvS = +b.dataset.mv; mvCiz(); $('#mvTablo [data-mv="' + mvS + '"]').focus({ preventScroll: true }); } };
{ const a = new Date().getMonth(); $('#panelAy').innerHTML = `<b>${AY[a]} ayında gözün açık olsun:</b> ${mvAy(a, 2).map(m => /^KKKA/.test(m[0]) ? m[0] : m[0].replace(/^./, c => c.toLocaleLowerCase('tr'))).join('; ')}. <a href="#/mevsim">Aylık hazırlık</a>`; }

Object.assign(IS, {
  kpyazdir() { kagitBas(`<div class="posterkagit">${KP.map(kapiHtml).join('')}</div>`); },
  piekle: piEkle, pivazgec() { piBosalt(); }, piornek() { piOrnek = piOrnekKur(); piCiz(); }, piornekkapat() { piOrnek = null; piCiz(); }, piyazdir() { kagitBas(piKagit(piSira(piV().kayit.filter(k => !k.son && k.h !== 'igne')))); }, pibos() { kagitBas(piKagit([])); },
  svkopya() { kopyala(svMetin()); }, svbelge() { svSecildi = true; yonBelge = 'sevk'; belgeCiz(); location.hash = '#/yonerge/belgeler'; }, devirnotu() { yonBelge = 'gunluk'; belgeCiz(); location.hash = '#/yonerge/belgeler'; }
});
piBosalt(); izHesapla();
HASTALIKLAR.filter(h => IZ[h.id]).forEach(h => DIZIN.push([nmAd(h.id) + ': hangi izolasyon, hangi maske?', 'İzolasyon ve koruyucu ekipman', 'izolasyon/hastalik', sade('izolasyon maske n95 önlük eldiven oda koruyucu ekipman ' + nmAd(h.id) + ' ' + izAd(h.id) + ' ' + IZ[h.id].slice(3).join(' ')), 1]));
PR.forEach(p => DIZIN.push([nmAd(p[0]) + ': temas eden personel ne yapar?', 'Temaslı personel', 'personel/kural', sade('personel temas izlem aşı çalışmaz rapor ' + nmAd(p[0]) + ' ' + p.slice(2, 5).join(' ')), 2]));
DIZIN.push(['İğne battı, ne yapılır?', 'Temaslı personel', 'personel/igne', sade('iğne batması kesici delici yaralanma kan sıçraması personel hepatit b hiv'), 3], ['112\'ye ne söylerim?', 'Sevk', 'sevk/metin', sade('112 ambulans sevk karşı hastane bulaşıcı hasta nakil telefon metni'), 3], ['Bu ay hangi hastalık artar?', 'Mevsim takvimi', 'mevsim', sade('mevsim ay takvim artış kene ishal grip okul açılışı yoğun'), 3], ['Yedeğime devir notu bırak', 'Hazır belge', 'yonerge/belgeler', sade('devir notu izin yedek teslim günlük bekleyen iş nöbet'), 3]);
