// ============================================================ Yönerge ve görevlendirme
// Kaynak: Yataklı Tedavi Kurumlarında Bulaşıcı Hastalık Sürveyans Görevlilerinin Çalışma Usul ve Esasları Hakkında Yönerge (2025)
const YON_AD = 'Yataklı Tedavi Kurumlarında Bulaşıcı Hastalık Sürveyans Görevlilerinin Çalışma Usul ve Esasları Hakkında Yönerge';
if (!D.yon || typeof D.yon !== 'object') D.yon = {};
D.yon = Object.assign({ yatak: 50, meslek: 'saglik', ekk: false, f: {} }, D.yon);
if (!D.yon.f || typeof D.yon.f !== 'object') D.yon.f = {};

// ------------------------------------------------------------ yatak sayısı → yapı (m.5, m.6)
const YON_SATIR = [[1, 99, 'Hastane sürveyans sorumlusu', 1], [100, 199, 'Sürveyans birimi', 1], [200, 499, 'Sürveyans birimi', 2], [500, 999, 'Sürveyans birimi', 3], [1000, Infinity, 'Sürveyans birimi', 4]];
function yonHesap(y, meslek, ekk) {
  if (!Number.isInteger(y) || y < 1 || y > 9999) return null;
  const s = YON_SATIR.find(r => y >= r[0] && y <= r[1]), birim = y >= 100, o = { birim, yapi: s[2], enaz: s[3], satir: YON_SATIR.indexOf(s), yardimci: y >= 150 ? 'zorunlu' : birim ? 'serbest' : 'gerekirse' };
  if (meslek === 'hekim') o.sen = birim ? ['iyi', 'Sorumlu hekim olabilirsin', 'Branş sırası aşağıda (m.6/7).'] : ['orta', 'Asıl görevli hekim değil', 'Yönerge bu görevi hekim dışı sağlık personeline veriyor (m.5/2). Danışılan hekim olman iyi olur; bunu görev yazısına yazdır.'];
  else if (meslek === 'idari') o.sen = ['orta', 'Yardımcı personel olabilirsin', birim ? (y >= 150 ? 'Asıl görevli sağlık personeli olur. 150 yataktan itibaren sekretarya için yardımcı personel verilmesi gerekir (m.6/6).' : 'Asıl görevli sağlık personeli olur (2015/18 Genelge, 2. bent); sen sekretaryaya destek verirsin.') : 'Asıl sorumlu hekim dışı sağlık meslek mensubu olmalı (m.5/2). Tıbbi sekreter, memur ve veri hazırlama işletmeni onun yanında görevlendirilebilir (m.5/3).'];
  else if (ekk) o.sen = ['kotu', 'Bu göreve verilemezsin', `Enfeksiyon kontrol komitesinde görevli hekim dışı sağlık meslek mensubu sürveyansa görevlendirilemez (${birim ? 'm.6/2' : 'm.5/2'}).`];
  else o.sen = birim ? ['iyi', 'Birim personeli olabilirsin', 'Bu birimde çalışırken sana ek görev verilmez (m.6/8).'] : ['iyi', 'Hastane sürveyans sorumlusu olabilirsin', (meslek === 'diger' ? 'Öncelik hemşire, ebe, sağlık memuru ve sağlık teknikeri/teknisyenindedir (m.5/2). ' : 'Öncelikli meslek grubundasın (m.5/2). ') + 'Asıl işini de yürütmeye devam edersin (m.5/4).'];
  return o;
}
$('#ynYatakTablo').innerHTML = YON_SATIR.map((r, i) => `<tr><td><b>${r[0] === 1 ? '100\'den az' : r[1] === Infinity ? '1000 ve üzeri' : r[0] + '–' + r[1]}</b></td><td>${r[2]}</td><td>${i ? 'Var' : 'Yönerge istemiyor'}</td><td>${i ? 'En az ' + r[3] : '1 sorumlu'}</td><td>${i === 0 ? 'İhtiyaç olursa' : i === 1 ? '150 yataktan itibaren zorunlu' : 'Zorunlu'}</td><td>${i ? 'Verilmez' : 'Asıl işini de yapar'}</td></tr>`).join('');

function yonCiz() {
  const o = yonHesap(D.yon.yatak, D.yon.meslek, D.yon.ekk);
  $('#ynEkkKap').hidden = D.yon.meslek === 'hekim' || D.yon.meslek === 'idari';
  $$('#ynYatakTablo tr').forEach((t, i) => t.classList.toggle('secili', !!o && i === o.satir));
  $('#ynSonuc').innerHTML = !o ? '<p class="soluk">Yatak sayısını 1 ile 9999 arasında bir sayı olarak yaz.</p>' : `<div class="bakis">
    <div><span>Kurulacak yapı</span><b>${o.yapi}</b></div><div><span>Görevli sayısı</span><b>${o.birim ? 'En az ' + o.enaz + ' personel' : '1 sorumlu'}</b></div>
    <div><span>Sorumlu hekim</span><b>${o.birim ? 'Gerekir' : 'Yönerge istemiyor'}</b></div><div><span>Yardımcı personel</span><b>${{ zorunlu: 'Gerekir', serbest: 'Zorunlu değil', gerekirse: 'İhtiyaç olursa' }[o.yardimci]}</b></div>
    <div><span>Başka iş verilir mi?</span><b>${o.birim ? 'Hayır' : 'Evet, asıl işin sürer'}</b></div></div>
    <div class="sonuc ${o.sen[0]}"><b>${o.sen[1]}</b><span>${o.sen[2]}</span></div>`;
  yonListe(); belgeCiz();
}

// ------------------------------------------------------------ madde 7: 28 bent
const YON_GOREV = [
  ['Her gün', [
    ['a', 'Giden vaka ve etken bildirimlerinin eksiksiz ve doğru olduğunu kontrol et; yanlışı düzelttirip yeniden gönderilmesini sağla', 'hbys/liste'],
    ['ç', 'Hastanede tanı alanlarla Bakanlığa gidenleri karşılaştır; gitmeyeni hemen bildirt', 'araclar/karsilastir'],
    ['j, k', 'Aktif sürveyans hastalıklarını ara: akut gevşek felç, döküntülü hastalıklar, yenidoğan tetanozu, invaziv bakteriyel hastalık, lejyonella. Kayıtları tara ya da servis sorumlularına sor', 'hastaliklar/polio'],
    ['l, m', 'Aktif sürveyansın yazılımı varsa oraya, yoksa formuna yaz. Hasta yoksa "vaka yoktur" diye sıfır vaka bildir', 'sozluk/S%C4%B1f%C4%B1r%20vaka'],
    ['ö', 'İshal ve grip benzeri tanıların günlük sayısını izle; olağan dışıysa ilçeye haber ver', 'abe/grafik']]],
  ['Vaka çıkınca', [
    ['i', 'İhbarı zorunlu hastalıkta, şüphe bile olsa, ilçeyi ya da toplum sağlığı merkezini en hızlı yolla ara', 'gorev/hastane'],
    ['b', 'Özellikli bildirim mesajı gelince hekimle görüş, sonucu teyit sayfasına yaz', 'izci/teyit'],
    ['c', 'Hatalı tanı ya da bildirimin silinmesini ve düzeltilmesini sağla', 'sorunlar/yanlis-tani'],
    ['e, g', 'Laboratuvar sonucunu hastane içinde ve dışında izle; çıkınca vaka tipini ve formu güncellet', 'hbys/lab'],
    ['f, n', 'Dışarı gidecek örneğin zamanında ve uygun koşulda alınmasını, il koordinasyonunda gönderilmesini sağla', ''],
    ['h', 'Vaka İnceleme Formu\'nu hekimle görüşerek doldur', 'formlar'],
    ['ı', 'Hastane içindeki temaslıları araştır, her kişi için ayrı temaslı formu doldur', 'araclar/temasli'],
    ['ğ', 'Testi doğrulanan hastayı bilgi alması için ilgili polikliniğe yönlendir', ''],
    ['p', 'KKKA, tularemi, grip ve HIV/AIDS gibi hastalıkların özel yazılımına bilgi girilmesini sağla', '']]],
  ['Olağan dışı bir şey görünce', [
    ['r', 'Beklenenden çok ya da az vaka, beklenmeyen yer, hastalığın özelliğinin değişmesi, tuhaf test sonuçları, yeni etken: yönetime ve il ya da ilçeye ilet', 'salgin'],
    ['s', 'Salgında örnek alınmasını, hastanede çalışılmasını ya da ilçe aracılığıyla gönderilmesini sağla', 'salgin'],
    ['ş', 'İl ya da ilçe isterse vaka listesini HBYS\'den çıkarıp gönder', 'salgin'],
    ['o', 'Aktif sürveyans bitince değerlendirme ve sonuçları ilçeye bildir', '']]],
  ['Belirli aralıkla ve istenince', [
    ['v', 'Altı ayda bir başhekimliğe rapor ver, yılda bir yönetimle değerlendirme toplantısı yap', 'yonerge/belgeler'],
    ['ü', 'Kurumdaki sağlık personeline sürveyans ve bildirim eğitimi ver', ''],
    ['u', 'Bakanlık, il ve ilçenin toplantı ve eğitimlerine katıl', ''],
    ['d', 'HBYS bildirim ekranlarının ölçütlere uyduğunu kontrol et, aksayanı başhekimliğe yaz', 'hbys/bildirim'],
    ['t, y', 'İstenen bilgi ve belgeleri hazırla; verilen diğer sürveyans işlerini yap', '']]]
];
$('#ynGorev').innerHTML = YON_GOREV.map(([b, l]) => `<div class="kart"><h3>${b}</h3><ul class="liste">${l.map(([n, m, g]) => `<li>${m} <span class="soluk">(m.7/${n})</span>${g ? ` <a href="#/${g}">Aç</a>` : ''}</li>`).join('')}</ul></div>`).join('');

// ------------------------------------------------------------ kim ne yapar?
const YON_ROL = [
  ['Tanı koyar, bildirim ekranını doldurur', 'Hekim', 'Sen eksiği söylersin', 'Muayene bitmeden'],
  ['Bildirimi kontrol eder, gittiğini izler', 'Sen', 'Bilgi işlem hatayı giderir', 'Gün bitmeden'],
  ['İhbar telefonunu açar', 'Hekim ya da sen; mesai dışında başhekimin belirlediği kişi', 'Sorumlu hekim', 'Hemen'],
  ['Özellikli bildirimi teyit eder', 'Sen', 'Tanıyı koyan hekim', 'Mesaj gelince'],
  ['Örneği alır ve hazırlar', 'Hekim ister, laboratuvar hazırlar', 'Sen gönderimi izlersin, il yönlendirir', 'Hastalığın örnek süresinde'],
  ['Vaka İnceleme Formu\'nu doldurur', 'Sen', 'Tanıyı koyan hekim', 'Tanıdan sonra, bekletmeden'],
  ['Hastane içi temaslıyı bulur', 'Sen', 'Servis sorumlusu, enfeksiyon kontrol ekibi', 'Aynı gün'],
  ['Hastayı ayırır, izolasyonu kurar', 'Servis ve hekim', 'Enfeksiyon kontrol ekibi', 'Hemen'],
  ['Ev, okul, su ve gıdayı inceler', 'İlçe Sağlık / TSM', 'Sen hastane bilgisini verirsin', 'İhbar sonrası'],
  ['Görevlileri belirler, oda ve yetki verir', 'Başhekim', 'Bilgi işlem, idari birimler', 'Göreve başlarken'],
  ['İZCİ kullanıcısını tanımlar, kapatır', 'İl Sağlık Müdürlüğü', 'Başhekimlik ilçe üzerinden bildirir', 'Ayrılışta 2 gün içinde bildirim']
];
$('#ynRol').innerHTML = YON_ROL.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('');

// ------------------------------------------------------------ kurum içi belgenin bölümleri
$('#ynBolum').innerHTML = [
  ['Amaç, kapsam, dayanak', 'İki üç cümle; Yönetmelik m.5 ve 2025 Yönergesi', 'Denetimde "neye göre yapıyorsunuz?" sorusu yanıtsız kalır'],
  ['Görevliler', 'Asıl, yedek, varsa sorumlu hekim. Metinde unvan, adlar ekteki tek sayfada', 'Kişi değişince bütün belge eskir; izinde işe kimse bakmaz'],
  ['Bildirim akışı', 'Hekim ne zaman doldurur, sen günde kaç kez bakarsın, gün sonunda ne olur', '6 saatlik hedef ve 24 saatlik sınır kaçar'],
  ['İhbar', 'Hangi hastalıkta, kim, hangi numarayı arar, nereye yazar', 'Herkes ötekinin aradığını sanır'],
  ['Mesai dışı', 'Başhekimin belirlediği kişi, bir sayfalık nöbet talimatı, sabah teslimi', 'Cuma akşamı gelen kızamık pazartesi öğrenilir'],
  ['Laboratuvar ve örnek', 'Pozitif listesinin saati, örneğin nerede bekleyeceği, ile nasıl haber verileceği', 'Örnek alınır ama gönderilmez ya da bozulur'],
  ['Aktif sürveyans', 'Hangi servis, hangi gün; sıfır vaka nasıl bildirilir', '"Vaka yok" ile "bakılmadı" ayırt edilemez'],
  ['Arıza', 'HBYS ya da internet yokken telefon ve ilçenin isteyeceği form; açılınca sisteme giriş', 'Kesinti günlerinin vakaları kaybolur'],
  ['Gizlilik', 'Hasta bilgisi hangi yolla paylaşılır, liste nerede saklanır', 'Mesaj grubuna düşen liste kişisel veri ihlalidir'],
  ['Rapor, toplantı, eğitim', 'Altı aylık rapor, yıllık toplantı, yeni başlayan hekime anlatım', 'Yönergenin istediği rapor unutulur']
].map((r, i) => `<tr><td><b>${i + 1}. ${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');

// ------------------------------------------------------------ uygunluk listesi  [id, madde, metin, eksikse, en az yatak, en çok yatak]
const YON_DENETIM = [
  ['y1', 'm.5/2, 6/2', 'Görevliyi başhekim belirlemiş, yazısı var', 'Aşağıdaki görevlendirme yazısını doldurup başhekimliğe sun.'],
  ['y2', 'm.5/2', 'Asıl görevli hekim dışı sağlık meslek mensubu', 'Asıl görev sağlık personeline verilsin, diğer kişi yardımcı personel olsun.', 0, 99],
  ['y3', 'm.5/2, 6/2', 'Asıl görevli enfeksiyon kontrol komitesinde değil', 'Başka bir sağlık personeli görevlendirilsin; komite üyesi yalnız destek versin.'],
  ['y4', 'm.6/2, 6/7', 'Sürveyans sorumlu hekimi belirlenmiş', 'Branş sırasına göre bir hekim görevlendirilsin.', 100],
  ['y5', 'm.6/3', 'Birim personeli sayısı yeterli', 'Yatak sayısına göre en az sayı tamamlansın.', 100],
  ['y6', 'm.6/8', 'Birimdeki hekim dışı sağlık personeline ek görev verilmemiş', 'Diğer görevler yazıyla kaldırılsın.', 100],
  ['y7', 'm.6/6', 'Sekretarya için yardımcı personel verilmiş', 'Yardımcı personel görevlendirilsin.', 150],
  ['y8', 'm.8', 'Polikliniklere yakın, bağımsız bir oda ya da bölüm var', 'Oda yoksa ayrılmış bir bölüm istensin; hasta bilgisi açıkta kalmasın.'],
  ['y9', 'm.8', 'Bilgisayar, yazıcı, telefon ve internet var', 'Eksik cihaz idari birimden istensin.'],
  ['y10', 'm.10/1', 'HBYS\'de gereken ekran ve verilere yetki verilmiş', 'Başhekimlik bilgi işleme yetki yazısı yazsın.'],
  ['y11', 'm.10/2', 'Kimlik ve iletişim bilgisi ilçeye bildirilmiş, merkezî sistemlerde kullanıcı açılmış', 'İlçeye personel bildirimi yazısı gönderilsin.'],
  ['y12', 'm.9/1', 'Mesai dışında kimin bakacağını başhekim belirlemiş', 'Nöbet listesine sürveyans görevi yazılsın, nöbet talimatı asılsın.'],
  ['y13', 'm.11', 'Görevliler il koordinasyonundaki eğitimi almış', 'İlden eğitim tarihi istensin.'],
  ['y14', 'm.7/ü', 'Kurumdaki sağlık personeline eğitim verilmiş', 'Yılda en az bir eğitim planlansın, imza listesi saklansın.'],
  ['y15', 'm.7/v', 'Son altı ayda başhekimliğe rapor verilmiş', 'Aşağıdaki rapor taslağı doldurulsun.'],
  ['y16', 'm.7/v', 'Son bir yılda yönetimle değerlendirme toplantısı yapılmış', 'Toplantı tarihi alınsın, tutanağı saklansın.'],
  ['y17', 'm.10/3', 'Ayrılan görevlinin yetkisi kapatılmış', 'İlçeye ayrılış bilgisi verilsin.'],
  ['y18', 'm.12', 'Hasta bilgisi kilitli yerde, yalnız görevlilerin erişiminde', 'Dolap kilidi, ekran kilidi ve paylaşım yolu düzenlensin.']
];
const YON_EK = [
  ['y21', 'Yedek görevli yazıyla belirlenmiş'], ['y22', 'Onaylı kurum içi talimat var'], ['y23', 'Acilde ve nöbetçi hekim odasında bir sayfalık nöbet talimatı asılı'],
  ['y24', 'Telefon listesi son üç ayda denenmiş'], ['y25', 'Sürveyans klasörü güncel']
];
const yonMadde = () => { const y = D.yon.yatak; return YON_DENETIM.filter(m => (!m[4] || y >= m[4]) && (!m[5] || y <= m[5])); };
function yonListe() {
  const l = yonMadde(), e = l.filter(m => !isaretli('tek', m[0])), n = l.length - e.length;
  $('#ynDenetim').innerHTML = l.map(m => madde('tek', [m[0], m[2] + ` <span class="soluk">(${m[1]})</span>`])).join('');
  $('#ynEk').innerHTML = YON_EK.map(m => madde('tek', m)).join('');
  $('#ynSayac').textContent = n + ' / ' + l.length + ' uygun'; $('#ynCubuk').style.width = n / l.length * 100 + '%';
  $('#ynEksik').textContent = e.length ? `${YON_AD} hükümlerine göre yapılan kontrolde aşağıdaki eksikler görülmüştür:\n\n${e.map((m, i) => `${i + 1}. Aranan durum: ${m[2]} (${m[1]}).\n   Öneri: ${m[3]}`).join('\n')}\n\nEksiklerin giderilmesi hususunda gereğini arz ederim.` : 'Listede eksik kalmadı.';
}
document.addEventListener('change', e => { const k = e.target.dataset && e.target.dataset.id; if (k && /^y\d+$/.test(k)) { yonListe(); const x = $('#ynKart input[data-id="' + k + '"]'); if (x) x.focus({ preventScroll: true }); } });

// ------------------------------------------------------------ hazır belgeler
// Satır dili: "# " başlık, "## " ara başlık, "- " madde, "|a|b" tablo satırı (ilk satır başlıktır), "=a|b" imza satırı, diğerleri paragraf
const YON_ALAN = [['kurum', 'Hastane adı', '[Hastane adı]'], ['ilce', 'İlçe', '[İlçe]'], ['basla', 'Göreve başlama günü', '[gg.aa.yyyy]', 'date'], ['ad', 'Asıl görevlinin adı soyadı', '[Asıl görevlinin adı soyadı]'], ['unvan', 'Asıl görevlinin unvanı', '[unvanı]'], ['adtel', 'Asıl görevlinin iş telefonu', '[telefon]'], ['yad', 'Yedeğin adı soyadı', '[Yedek görevlinin adı soyadı]'], ['yunvan', 'Yedeğin unvanı', '[unvanı]'], ['yadtel', 'Yedeğin iş telefonu', '[telefon]'], ['hekim', 'Sorumlu ya da danışman hekim', '[Hekimin adı soyadı]'], ['bashekim', 'Başhekimin adı soyadı', '[Başhekimin adı soyadı]']];
const F = k => { const a = YON_ALAN.find(x => x[0] === k), v = String(D.yon.f[k] || '').replace(/[|\r\n]/g, ' ').trim(); if (!v) return a[2]; if (a[3] === 'date') { const d = gunOku(v); return d ? iki(d.getDate()) + '.' + iki(d.getMonth() + 1) + '.' + d.getFullYear() : a[2]; } return v; };
const telBul = ad => { const r = Array.isArray(D.tel) && D.tel.find(x => x && x[0] === ad); return r && String(r[2] || '').replace(/[|\r\n]/g, ' ').trim() || '[telefon]'; };
const TASLAK = 'TASLAK. İmza ve onay tamamlanmadan geçerli değildir.';
const ihbarAd = k => HASTALIKLAR.filter(h => h.ihbar === k).map(h => h.ad.replace(/ \((?:hastalık|konserve zehirlenmesi|menenjit, kan zehirlenmesi)\)/, '')).join(', ');
const YON_BELGE = [
  ['gorev', 'Görevlendirme yazısı', 'Başhekimlikten görevliye. Göreve başlarken.', () => {
    const o = yonHesap(D.yon.yatak, 'saglik', false) || { birim: false, enaz: 1 };
    return ['# ' + (o.birim ? 'SÜRVEYANS BİRİMİ GÖREVLENDİRMESİ' : 'HASTANE SÜRVEYANS SORUMLUSU GÖREVLENDİRMESİ'), F('kurum'),
      'İlgi: a) Bulaşıcı Hastalıklar Sürveyans ve Kontrol Esasları Yönetmeliği, madde 5', 'b) ' + YON_AD + ' (2025), madde ' + (o.birim ? '6' : '5') + ', 7, 9 ve 10',
      o.birim ? `Hastanemizde ilgi (a) Yönetmelik ve ilgi (b) Yönerge gereğince sürveyans birimi oluşturulmuştur. ${F('basla')} tarihinden itibaren birimde aşağıdaki personel görevlendirilmiştir:` : `Hastanemizde bulaşıcı hastalık sürveyans çalışmalarının ilgi (a) Yönetmelik ve ilgi (b) Yönerge hükümlerine göre yürütülmesi için ${F('basla')} tarihinden itibaren aşağıdaki personel görevlendirilmiştir:`,
      '|Görev|Adı soyadı|Unvanı', ...(o.birim ? [`|Sürveyans sorumlu hekimi|${F('hekim')}|[branşı]`] : []), `|${o.birim ? 'Birim personeli' : 'Hastane sürveyans sorumlusu'}|${F('ad')}|${F('unvan')}`, ...Array.from({ length: o.birim ? o.enaz - 1 : 0 }, () => '|Birim personeli|[adı soyadı]|[unvanı]'), `|Yedek (izin, rapor, görev dışı hâller)|${F('yad')}|${F('yunvan')}`,
      '- Görevliler, Yönergenin 7 nci maddesinde sayılan görevleri yerine getirir.', o.birim ? '- Birimde görevli hekim dışı sağlık meslek mensubuna ilave görev verilmez (m.6/8).' : '- Hastane sürveyans sorumlusu asli görevini de yürütür (m.5/4).',
      '- HBYS\'de görevle ilgili veri ve ekranlara erişim yetkisi bilgi işlem birimince tanımlanır (m.10/1).', '- Kimlik ve iletişim bilgileri, merkezî sistemlerde kullanıcı açılması için ilçe sağlık müdürlüğüne bildirilir (m.10/2).', '- Mesai saatleri dışındaki sürveyans işleri, nöbet listesinde belirtilen sağlık personelince yürütülür (m.9/1).',
      'Bilgilerinizi ve gereğini rica ederim.', `=|${F('bashekim')}, Başhekim`, 'Dağıtım: Görevliler, sağlık bakım hizmetleri müdürlüğü, acil servis, laboratuvar, bilgi işlem, kalite birimi']; }],
  ['bildirim', 'İlçeye personel bildirimi', 'Başhekimlikten ilçe sağlık müdürlüğüne. Görevlendirmeden hemen sonra; kişi değişince yeniden.', () => ['# SÜRVEYANS GÖREVLİSİ BİLGİLERİ VE KULLANICI TANIMI', F('ilce') + ' İlçe Sağlık Müdürlüğüne', 'İlgi: ' + YON_AD + ' (2025), madde 10/2',
    `${F('kurum')} bünyesinde ${F('basla')} tarihinden itibaren bulaşıcı hastalık sürveyansında görevlendirilen personelin bilgileri aşağıdadır. Bilgilerin İl Sağlık Müdürlüğüne iletilmesi ve merkezî sistemlerdeki kullanıcı tanımlarının (İZCİ, bildirim raporları, Kuduz Riskli Temas ekranları) yapılması hususunda gereğini arz ederim.`,
    '|Görev|Adı soyadı|Unvanı|Cep telefonu|E-posta', `|Asıl|${F('ad')}|${F('unvan')}|${F('adtel')}|[saglik.gov.tr adresi]`, `|Yedek|${F('yad')}|${F('yunvan')}|${F('yadtel')}|[saglik.gov.tr adresi]`, 'Eski görevli: [varsa adı soyadı]. Görevden ayrılış tarihi: [gg.aa.yyyy]. Kullanıcı yetkisinin kapatılması gerekmektedir (m.10/3).', `=|${F('bashekim')}, Başhekim`, 'Not: Kimlik numaraları yalnız EBYS yazısının ekinde gönderilir.']],
  ['nobet', 'Nöbet talimatı (duvara)', 'Acil, nöbetçi hekim odası ve laboratuvar için. Mesai dışında ne yapılacağını anlatır.', () => ['# MESAİ DIŞINDA BULAŞICI HASTALIK ŞÜPHESİ', `${F('kurum')} · Nöbetçi hekim, nöbetçi idareci ve nöbette sürveyansla görevli personel için`,
    '## Hemen telefonla ihbar edilecekler', ihbarAd(1) + '.', 'Özel durumda ya da il ile görüşülerek: ' + [ihbarAd(4), ihbarAd(5)].filter(Boolean).join(', ') + '. Aynı yerden gelen çok sayıda benzer hasta da telefonla bildirilir.',
    '## Sırayla yap', '- Hastayı ayrı odaya al; hastaya ve kendine maske tak. Kesin sonucu bekleme, şüphe yeterlidir.', '- İlçe ya da il nöbetçisini ara. Konuştuğun kişinin adını ve saati yaz.', '- HBYS bildirim ekranını muayene bitmeden doldur: vaka tipi, belirti başlangıç günü, tanı zamanı, adres, telefon.', '- Örnek gerekiyorsa ilin söylediği gibi al ve sakla. Üzerine tarih ve saat yaz.', '- Hastayla temas eden personelin ve yanındaki hastaların listesini tut.', '- Aşağıdaki çizelgeyi doldur, sabah sürveyans görevlisine teslim et.',
    '## Telefonlar', '|Kime|Numara', ...['İlçe Sağlık / TSM bulaşıcı hastalıklar', 'İl Halk Sağlığı mesai dışı / nöbetçi', 'Halk sağlığı laboratuvarı', 'Nöbetçi idareci'].map(a => `|${a}|${telBul(a)}`), `|Sürveyans görevlisi: ${F('ad')}|${F('adtel')}`, `|Yedek: ${F('yad')}|${F('yadtel')}`,
    '## Sabaha teslim çizelgesi', '|Tarih, saat|Protokol no|Şüphelenilen hastalık|Aranan kişi ve saat|Bildirim gitti mi?', ...Array(5).fill('| | | | | '), `Onaylayan: ${F('bashekim')}, Başhekim. Asılma tarihi: [gg.aa.yyyy]`]],
  ['talimat', 'Kurum içi talimat', 'Kalite birimine verilecek ana belge. Hastanende işin nasıl yürüdüğünü yazar.', () => { const o = yonHesap(D.yon.yatak, 'saglik', false) || { birim: false }, g = o.birim ? 'sürveyans birimi' : 'hastane sürveyans sorumlusu', G = o.birim ? 'Sürveyans birimi' : 'Hastane sürveyans sorumlusu'; return ['# BULAŞICI HASTALIK SÜRVEYANSI TALİMATI', F('kurum'),
    '|Doküman kodu|Yayın tarihi|Revizyon no / tarihi|Sayfa', '|[kalite birimi verir]|[gg.aa.yyyy]|[00 / –]|[1 / ..]',
    '## 1. Amaç', 'Hastanede görülen bulaşıcı hastalıkların erken fark edilmesini, eksiksiz bildirilmesini ve yayılmadan önlem alınmasını sağlamak.', '## 2. Kapsam', 'Poliklinik, acil, servis, yoğun bakım ve laboratuvarda çalışan bütün personeli kapsar.', '## 3. Dayanak', 'Bulaşıcı Hastalıklar Sürveyans ve Kontrol Esasları Yönetmeliği, 2015/18 sayılı Genelge ve ' + YON_AD + ' (2025).',
    '## 4. Görevliler', o.birim ? `Çalışmaları sürveyans sorumlu hekiminin denetiminde sürveyans birimi yürütür. Görevli adları ve telefonları Ek-1'dedir.` : `Çalışmaları hastane sürveyans sorumlusu yürütür. İzin ve rapor hâlinde yedek görevli bakar. Görevli adları ve telefonları Ek-1'dedir.`,
    '## 5. Bildirim', '- Hekim, bulaşıcı hastalık tanısı ya da şüphesinde bildirim ekranını muayene bitmeden doldurur.', `- ${G} bildirim listesini her iş günü [12.00] ve [16.00] saatlerinde kontrol eder; eksiği aynı gün hekime iletir.`, '- Gün bitmeden listede gönderilmemiş bildirim bırakılmaz. Gönderilemeyen kayıt bilgi işleme yazılı bildirilir.', '- Yanlış tanı ancak hekim tarafından düzeltilir; hatalı paket geri çekilir.',
    '## 6. İhbar', '- İhbarı zorunlu hastalıkta şüphe yeterlidir. İlçe sağlık müdürlüğü telefonla hemen aranır.', '- Arayan kişi, görüşülen kişinin adını ve saati [ihbar defterine] yazar. Telefon, elektronik bildirimin yerine geçmez.',
    '## 7. Laboratuvar ve örnek', '- Laboratuvar, günün pozitif sonuçlarını [15.00] saatinde ' + (o.birim ? 'sürveyans birimine' : 'sürveyans sorumlusuna') + ' verir.', '- Dışarı gidecek örnek il sağlık müdürlüğünün yönlendirdiği usulle gönderilir. Örnek gönderilene kadar [yer] içinde, uygun sıcaklıkta bekletilir. Gönderilen örnek takip listesine yazılır, ulaştığı telefonla doğrulanır.',
    '## 8. Aktif sürveyans', '- Akut gevşek felç, döküntülü hastalıklar, yenidoğan tetanozu, invaziv bakteriyel hastalık ve lejyonella için kayıtlar her iş günü taranır; ilgili servis sorumlularına sorulur.', '- Hasta yoksa sıfır vaka bildirilir ve kaydı saklanır.',
    '## 9. Vaka ve temaslı incelemesi', `- ${G} Vaka İnceleme Formu'nu tanıyı koyan hekimle görüşerek doldurur.`, '- Hastane içindeki temaslılar servis sorumlusu ve enfeksiyon kontrol ekibiyle belirlenir; her kişi için ayrı form doldurulur.', '- Ev, okul ve çevre incelemesini ilçe sağlık müdürlüğü yapar.',
    '## 10. Olağan dışı artış', `- İshal, grip benzeri hastalık ve döküntü sayıları her iş günü izlenir. Beklenmeyen artışta ${g} başhekimliğe ve ilçe sağlık müdürlüğüne haber verir.`,
    '## 11. Mesai dışı', '- Mesai dışında başhekimin nöbet listesinde belirlediği sağlık personeli görevlidir. Nöbet talimatı (Ek-2) uygulanır, sabah yazılı teslim yapılır.',
    '## 12. Arıza', '- HBYS ya da internet çalışmıyorsa ihbar telefonla yapılır, bildirim ilçe sağlık müdürlüğünün istediği formla gönderilir. Sistem açılınca kayıtlar aynı gün girilir.',
    '## 13. Gizlilik', '- Hasta bilgisi mesajlaşma gruplarında ve kişisel e-postada paylaşılmaz. Listeler kilitli dolapta saklanır.',
    '## 14. Rapor, toplantı ve eğitim', '- Altı ayda bir başhekimliğe rapor verilir, yılda bir yönetimle değerlendirme toplantısı yapılır.', '- Yeni başlayan hekime ilk hafta bildirim ekranı anlatılır; kurum personeline yılda en az bir eğitim verilir.',
    '## 15. Yürürlük', 'Talimat başhekim onayıyla yürürlüğe girer. Yılda bir ve görevli, telefon ya da mevzuat değiştiğinde gözden geçirilir.', 'Ekler: Ek-1 Görevli ve telefon listesi. Ek-2 Nöbet talimatı.', '=Hazırlayan: ' + F('ad') + `|Kontrol eden: ${F('hekim')} / Kalite birimi|Onaylayan: ${F('bashekim')}`]; }],
  ['devir', 'Görev devir tutanağı', 'Görev el değiştirirken iki tarafça doldurulur.', () => ['# SÜRVEYANS GÖREVİ DEVİR TUTANAĞI', `${F('kurum')} · Devir tarihi: [gg.aa.yyyy]`, `Devreden: [adı soyadı, unvanı]. Devralan: ${F('ad')}, ${F('unvan')}.`,
    '|Devredilen|Durum|Açıklama', '|HBYS\'de gönderilmemiş bildirim|[sayı]|[protokol no]', '|İZCİ açık bildirim listesi|[sayı]|[bekleyen iş]', '|Teyit bekleyen özellikli bildirim|[sayı]|', '|Süren vaka incelemesi|[sayı]|[İZCİ vaka no]', '|Süren temaslı izlemi|[sayı]|[bitiş günü]', '|Sonucu beklenen örnek|[sayı]|[laboratuvar, tarih]', '|Kuduz izleminde gelmeyen kişi|[sayı]|', '|Son altı aylık rapor|[tarihi]|', '|Sürveyans klasörü ve anahtarı|[teslim edildi]|', '|Telefon listesi|[güncel]|',
    '- Şifre devredilmez. Devralan kendi hesabıyla girer.', '- Ayrılış, iki gün içinde il sağlık müdürlüğüne iletilmek üzere ilçe sağlık müdürlüğüne bildirilir (m.10/3).', '=Devreden|Devralan|Başhekimlik']],
  ['rapor', 'Altı aylık rapor', 'Görevliden başhekimliğe. Yönerge altı ayda bir istiyor (m.7/v).', () => { const r = czRapor(), R = r || { ad: '[ay, yıl] – [ay, yıl]', sayilar: ['|[Suçiçeği]|[..]|[..]|', '|[Kuduz riskli temas]|[..]|[..]|', '|[..]|[..]|[..]|', '|Toplam|[..]|[..]|'], zaman: '|Zamanındalık (ilk 6 saat)|[%..]|[%..]|', form: '|Tamamlanan vaka incelemesi|[%..]|[%..]|', ozellikli: ['[Hastalık, sayı, ihbar süresi, sonuç. Hasta adı yazılmaz.]'], sinyal: ['[Tarih, belirti grubu, yapılan inceleme, sonuç]'], aktif: ['[Taranan servisler, bulunan vaka, sıfır vaka bildirimi yapılan haftalar]'], aksak: ['[HBYS hataları, geciken bildirimler, personel ve cihaz ihtiyacı]'], egitim: ['[Tarih, konu, katılan sayısı]'] };
    return ['# ALTI AYLIK SÜRVEYANS RAPORU', `${F('kurum')} · Dönem: ${R.ad}`, '## 1. Bildirim sayıları', '|Hastalık|Önceki dönem|Bu dönem|Yorum', ...R.sayilar, ...(r ? ['Kaynak: sürveyans takip çizelgesi' + (r.hatali ? `; hatalı ya da mükerrer ${r.hatali} kayıt sayılmadı` : '') + '. İZCİ Hastalık Raporları ile karşılaştırma: [tarih, sonuç].'] : []),
    '## 2. Göstergeler', '|Gösterge|Hedef|Sonuç|Açıklama', '|Bildirim oranı|[%95 ve üzeri]|[%..]|', R.zaman, R.form, nuRapor(r ? D.cz.donem : ''),
    '## 3. Özellikli vakalar ve ihbarlar', ...R.ozellikli, '## 4. Sinyal ve kümelenmeler', ...R.sinyal, '## 5. Aktif sürveyans', ...R.aktif, '## 6. Aksayan yönler', ...R.aksak, '## 7. Eğitim', ...R.egitim, '## 8. Başhekimlikten istenen karar', '[En çok üç madde]', `=Hazırlayan: ${F('ad')}, ${F('unvan')}|Tarih: [gg.aa.yyyy]`]; }],
  ['katilim', 'Eğitim katılım listesi', 'Hekim sunumunda dolaştırılacak imza listesi. Yönerge personele eğitim istiyor (m.7/ü).', () => ['# BULAŞICI HASTALIK SÜRVEYANSI EĞİTİMİ KATILIM LİSTESİ', `${F('kurum')} · Tarih ve saat: [gg.aa.yyyy, ..:..] · Yer: [..]`, 'Konu: Bulaşıcı hastalık bildirimi, ihbar ve sinyal. Süre: [10 dakika].', `Eğitimi veren: ${F('ad')}, ${F('unvan')}`, '|No|Adı soyadı|Unvanı, birimi|İmza', ...Array.from({ length: 20 }, (_, i) => `|${i + 1}| | | `), '=Eğitimi veren|Onaylayan']],
  ['toplanti', 'Yıllık toplantı tutanağı', 'Hastane yönetimiyle, yılda bir (m.7/v).', () => ['# YILLIK SÜRVEYANS DEĞERLENDİRME TOPLANTISI', `${F('kurum')} · Tarih ve saat: [..] · Yer: [..]`, '## Katılanlar', '|Adı soyadı|Görevi|İmza', `|${F('bashekim')}|Başhekim| `, `|${F('ad')}|Sürveyans görevlisi| `, '|[..]|Sağlık bakım hizmetleri müdürü| ', '|[..]|Laboratuvar sorumlusu| ', '|[..]|Enfeksiyon kontrol hemşiresi| ', '|[..]|Bilgi işlem| ',
    '## Gündem', '- Geçen yılın kararları yerine getirildi mi?', '- Yılın bildirim sayıları ve göstergeleri', '- Özellikli vakalar, sinyaller ve kümelenmeler: neyi iyi yaptık, nerede geciktik?', '- Yönergeye uygunluk: oda, cihaz, yetki, yedek, mesai dışı görevli', '- HBYS sorunları', '- Yeni yılın eğitim planı', '## Kararlar', '|Karar|Sorumlu|Son tarih', ...Array(4).fill('| | | '), '=Tutanağı tutan|Başhekim']],
  ['tutanak', 'Örnek teslim tutanağı', 'Örnek kuryeye verilirken iki nüsha. Takipte "yola çıkacak" görünen örnekler kendiliğinden gelir.', () => { const l = D.nu.kayit.filter(NU_SUZ.cikacak).sort((a, b) => a.t < b.t ? -1 : 1).slice(0, 7), n = nmIsi; return ['# BİYOLOJİK ÖRNEK TESLİM TUTANAĞI', `${F('kurum')} · Tarih: [gg.aa.yyyy] · Gönderi no: [..]`, `Alıcı laboratuvar: ${D.nu.et.al.trim() ? satirTemiz(D.nu.et.al) : '[adı, adresi]'}, telefon ${D.nu.et.altel.trim() ? satirTemiz(D.nu.et.altel) : '[telefon]'}. Paket sayısı: [..]. Paket sınıfı: [UN 3373, Kategori B].`,
    '|No|Örnek|Kap sayısı|Alındığı zaman|Taşıma ısısı', ...l.map((k, i) => `|${i + 1}|${satirTemiz(k.h)}: ${satirTemiz(k.o) || '[örnek türü]'}| |${kisaSaat(k.t)}|${n(k)}`), ...Array.from({ length: Math.max(1, 6 - l.length) }, (_, i) => `|${l.length + i + 1}| | | | `),
    '## Paketleyen kontrol etti', '- Kapaklar sıkı, her tüp emici kâğıda sarılı, ikinci kap kapalı. Buz aküsü tüpe değmiyor.', '- Dış kutuda alıcı, gönderen, telefon, sınıf işareti ve üst yön oku var.', '- İstek formları kutunun dışındaki zarfta.',
    '## Teslim zinciri', '|Aşama|Tarih, saat|Kutu ısısı|Adı soyadı|İmza', '|Teslim eden, hastane| | | | ', '|Taşıyan| | | | ', '|Teslim alan, laboratuvar| | | | ',
    'Varışta: [sağlam / hasarlı, açıklama].', '- Hasarlı ya da sızdıran paket açılmaz; gönderen telefonla aranır, dokunan kişiler yazılır.', '- Hasta adı bu tutanağa yazılmaz, istek formundadır.', 'Dayanak: Enfeksiyöz madde ile enfeksiyöz tanı ve klinik örneklerinin taşınması hakkındaki yönetmelik (Resmî Gazete 25.09.2010). Yönetmelik Ek-6 formunun ya da ilin formunun yerine geçmez, onların yanında tutulur.']; }],
  ['sicaklik', 'Taşıma sıcaklık kaydı', 'Soğuk giden pakette kuryeyle birlikte gider, varışta geri istenir.', () => ['# TAŞIMA SICAKLIK KAYDI', `${F('kurum')} · Gönderi no: [..]`, 'Alıcı: [laboratuvar]. İstenen aralık: [+2…+8 °C ya da oda ısısı]. Termometre no: [..].', '|Ne zaman|Tarih, saat|Okunan ısı (°C)|Okuyan', ...['Paketlerken', 'Yola çıkarken', 'Yolda, 1. okuma', 'Yolda, 2. okuma', 'Yolda, 3. okuma', 'Varışta'].map(x => `|${x}| | | `),
    '## Isı aralığın dışına çıkarsa', '- Saati ve okunan ısıyı yaz, kutuyu açma.', '- Gönderen laboratuvarı ara. Örneğin çalışılıp çalışılmayacağına alıcı laboratuvar karar verir.', '- Aküyü yalnız ikinci kabın dışına ekle. Örneği dondurma.', '## Laboratuvarın kararı', '|Karar|Söyleyen, saat', '|[çalışılır / yeni örnek gerekir]|[..]', '=Taşıyan|Teslim alan']],
  ['perizlem', 'Temaslı personel listesi', 'Hekime ve enfeksiyon kontrol ekibine, ilk gün. Personel izlemindeki açık satırlar kendiliğinden gelir.', () => { const l = D.pi.kayit.filter(k => !k.son).sort((a, b) => a.t < b.t ? -1 : 1).slice(0, 12); return ['# TEMASLI PERSONEL DEĞERLENDİRME LİSTESİ', `${F('kurum')} · Tarih: [gg.aa.yyyy]`, 'Kaynak hasta: [hastalık, vaka tipi, ilk başvuru günü]. Hasta adı yazılmaz.', '|Rumuz, birim|Neyle temas etti?|Son temas|İzlem bitişi|Bağışıklığı|Hekim kararı',
    ...l.map(k => { const g = gunOku(k.t), b = ekle(g, k.g), y = d => `${iki(d.getDate())}.${iki(d.getMonth() + 1)}.${d.getFullYear()}`; return `|${satirTemiz(k.r)}${k.birim ? ', ' + satirTemiz(k.birim) : ''}|${PR_AD[k.h]}|${y(g)}|${y(b)}|${PI_ASI[k.asi]}| `; }), ...Array(Math.max(2, 8 - l.length)).fill('| | | | | | '),
    '## Karar seçenekleri', '- Aşı: [bugün / gerekmez]. Koruyucu ilaç: [hekim yazar].', '- Çalışma: [aynı birimde / riskli hastadan uzak / rapor].', '- Günlük soru: ateş, döküntü, öksürük, ishal. Şikâyeti olan işe gelmeden telefonla haber verir.', 'Rumuzun kime ait olduğu ayrı bir kâğıtta, enfeksiyon kontrol ekibinde saklanır.', '=Sürveyans görevlisi|Enfeksiyon kontrol hemşiresi|Hekim']; }],
  ['sevk', 'Sevk bilgi formu', 'Bulaşıcı hastayla birlikte 112 ekibine ve karşı hastaneye. Sevk sayfasında yazdıkların gelir.', () => { const id = $('#svH').value, z = IZ[id], v = (k, b) => satirTemiz($('#sv' + k).value) || b; return ['# BULAŞICI HASTA SEVK BİLGİ FORMU', `${F('kurum')} · Tarih, saat: [gg.aa.yyyy, ..:..]`, '|Bilgi|Açıklama', `|Hastalık ve vaka tipi|${svSecildi ? nmAd(id) + ', ' + $('#svTip').value : '[hastalık], [şüpheli / olası / kesin]'}`, `|Yaş ve durumu|${v('Yas', '[yaş]')}; ${v('Durum', '[bilinç, solunum, tansiyon]')}`, `|Sevk nedeni|${v('Neden', '[sevk nedeni]')}`, `|Bulaş önlemi|${svSecildi ? izAd(id) : '[temas / damlacık / hava yolu]'}`, `|Ekip ne giyer?|${svSecildi ? izEkipman(id) : '[maske, eldiven, önlük, yüz koruyucu]'}`, `|Hastanın maskesi|${!svSecildi ? '[cerrahi maske / gerekmez]' : z[0].includes('h') || z[0].includes('d') ? 'Solunumu elveriyorsa cerrahi maske' : 'Gerekmez'}`, `|Unutma|${svSecildi ? z[4] : '[önemli not]'}`, `|Örnek|${!svSecildi ? '[alındı / alınmadı].' : satirTemiz($('#svOrnek').value).replace(/^./, c => c.toLocaleUpperCase('tr'))} Gittiği laboratuvar: [..]`, '|Aşı bilgisi|[doz sayısı, son doz tarihi]',
    '## Aranan yerler', '|Kim|Konuşulan kişi|Saat', '|Karşı hastane, kabul eden hekim| | ', '|112 komuta merkezi| | ', '|İlçe Sağlık| | ', '|Bildirim HBYS\'den gitti mi?| | ', '## Sonrası', `- Sonuç çıkınca aranacak: ${F('ad')}, ${F('adtel')}. Mesai dışı: ${telBul('Nöbetçi idareci')}.`, '- Ambulansta korunmasız temas eden olursa adı ve saati bize bildirilsin.', 'Hastanın adı ve kimliği bu formda yoktur; epikrizle birlikte görevliye verilir.', '=Sevk eden hekim|112 ekibi|Kabul eden']; }],
  ['gunluk', 'Günlük devir notu', 'İzne çıkarken yedeğine, akşam nöbetçiye. Açık işleri çizelge, örnek takibi ve personel izleminden kendisi toplar.', () => {
    const L = (l, f, bos) => l.length ? [...l.slice(0, 7).map(f), ...(l.length > 7 ? [`- Ayrıca ${l.length - 7} satır daha var, listeden bak.`] : [])] : [bos], yer = k => k.yer.trim() ? ', ' + satirTemiz(k.yer) : '', ac = D.cz.kayit.filter(k => czGecerli(k) && k.s === 'acik'), bek = D.cz.kayit.filter(czBekler), fo = ac.filter(k => k.f === 'bekliyor'), or = D.nu.kayit.filter(k => !k.v), pi = D.pi.kayit.filter(k => !k.son), ih = D.cz.kayit.filter(czIhbarEksik);
    return ['# SÜRVEYANS DEVİR NOTU', `${F('kurum')} · ${uzunGun(new Date())} ${new Date().getFullYear()}`, `Bırakan: ${F('ad')}, ${F('adtel')}. Devralan: ${F('yad')}, ${F('yadtel')}. Dönüş: [gg.aa.yyyy].`,
      '## 1. Gitmemiş bildirim', ...L(bek, k => `- ${kisaSaat(k.t)}, ${k.h}${yer(k)}: ${czSure(k).y.toLocaleLowerCase('tr')}.`, 'Bekleyen bildirim yok.'), ...(ih.length ? [`Telefon notu eksik: ${ih.slice(0, 6).map(k => `${k.id} numaralı ${k.h}`).join(', ')}.`] : []),
      '## 2. Doldurulacak form', ...L(fo, k => `- ${k.id} numaralı ${k.h}${yer(k)}${k.n ? '. Not: ' + satirTemiz(k.n) : ''}`, 'Eksik form yok.'),
      '## 3. Yoldaki örnek, beklenen sonuç', ...L(or, k => { const d = nuDurum(k); return `- ${k.h}, ${satirTemiz(k.o) || 'örnek'}${k.lab ? ' → ' + satirTemiz(k.lab) : ''}: ${d.y.toLocaleLowerCase('tr')}${d.is ? '. ' + d.is : ''}.`; }, 'Bekleyen örnek yok.'),
      '## 4. İzlemdeki personel', ...L(pi, k => { const d = piDurum(k); return `- ${satirTemiz(k.r)}, ${PR_AD[k.h]}: ${d.y.toLocaleLowerCase('tr')}, izlem ${kisaGun(ekle(gunOku(k.t), k.g))} günü biter.`; }, 'İzlenen personel yok.'),
      '## 5. Açık vaka', ac.length ? `Süreci açık ${ac.length} vaka var: ${[...new Set(ac.map(k => k.h))].slice(0, 8).join(', ')}.` : 'Süreci açık vaka yok.', '## 6. Elle eklenecekler', '- İlçenin ya da ilin beklediği yanıt: [..]', '- Bugün aranacak kişi: [ad, telefon, konu]', '- Kuduz izleminde gelmeyen: [sayı, protokol listesi HBYS\'de]', 'Şifre devredilmez; devralan kendi hesabıyla girer. Bu not hasta adı içermez.']; }]
];
const nmIsi = k => { const n = nmBul(CZ_KART[k.h]), r = n && (n.o.find(x => x[0] === k.o) || (n.o.length === 1 ? n.o[0] : null)); return r && r[7] !== 'sor' ? NM_ISI[r[7]][0] : '[ısı]'; };
let yonBelge = 'gorev';
const belgeSatir = id => YON_BELGE.find(b => b[0] === id)[3]();
const bosYer = s => kacir(s).replace(/\[[^\]]*\]/g, m => `<span class="bos">${m}</span>`);
function belgeHtml(id) {
  const o = [], l = belgeSatir(id); let i = 0;
  o.push(`<p class="taslak">${TASLAK}</p>`);
  while (i < l.length) {
    const s = l[i], blok = (p, f) => { const a = []; while (i < l.length && l[i].startsWith(p)) a.push(l[i++].slice(p.length)); return f(a); };
    if (s.startsWith('# ')) { o.push(`<h1>${bosYer(s.slice(2))}</h1>`); i++; }
    else if (s.startsWith('## ')) { o.push(`<h2>${bosYer(s.slice(3))}</h2>`); i++; }
    else if (s.startsWith('- ')) o.push(blok('- ', a => `<ul>${a.map(x => `<li>${bosYer(x)}</li>`).join('')}</ul>`));
    else if (s[0] === '|') o.push(blok('|', a => `<table border="1" cellspacing="0" cellpadding="5"><tr>${a[0].split('|').map(x => `<th>${bosYer(x)}</th>`).join('')}</tr>${a.slice(1).map(r => `<tr>${r.split('|').map(x => `<td>${x.trim() ? bosYer(x) : '&nbsp;'}</td>`).join('')}</tr>`).join('')}</table>`));
    else if (s[0] === '=') { o.push(`<table class="imza" cellspacing="0" cellpadding="5"><tr>${s.slice(1).split('|').map(x => `<td>${x ? bosYer(x) + '<br><br><br>İmza' : '&nbsp;'}</td>`).join('')}</tr></table>`); i++; }
    else { o.push(`<p>${bosYer(s)}</p>`); i++; }
  }
  return o.join('');
}
const belgeDuz = id => TASLAK + '\n\n' + belgeSatir(id).map(s => s.startsWith('# ') ? s.slice(2) + '\n' : s.startsWith('## ') ? '\n' + s.slice(3) : s[0] === '|' ? s.slice(1).split('|').map(x => x.trim() || '......').join(' | ') : s[0] === '=' ? '\n' + s.slice(1).split('|').filter(Boolean).join('          ') : s).join('\n');
const belgeWord = id => '\ufeff<html xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>' + kacir(YON_BELGE.find(b => b[0] === id)[1]) + '</title><style>@page b{size:21cm 29.7cm;margin:' + (id === 'nobet' ? '1.3cm 1.8cm' : '2cm') + '}div.b{page:b}body{font:11pt "Times New Roman",serif}ul{margin:2pt 0 2pt 16pt}li{margin:0}h1{font-size:14pt;text-align:center}h2{font-size:12pt;margin:10pt 0 3pt}p{margin:4pt 0}table{border-collapse:collapse;width:100%;margin:6pt 0}th{background:#eee;text-align:left}td,th{vertical-align:top;padding:2pt 5pt}.imza td{text-align:center;border:0}.taslak{color:#a00;font-size:9pt}</style></head><bo' + 'dy><div class="b">' + belgeHtml(id).replace(/ cellpadding="5"/g, '') + '</div></bo' + 'dy></ht' + 'ml>';
$('#ynAlan').innerHTML = YON_ALAN.map(a => `<label>${a[1]} <input type="${a[3] || 'text'}" data-yon="${a[0]}" value="${kacir(D.yon.f[a[0]] || '')}" autocomplete="off"></label>`).join('');
$('#ynAlan').oninput = e => { D.yon.f[e.target.dataset.yon] = e.target.value; kaydet(); belgeCiz(); };
$('#ynCip').onclick = e => { const b = e.target.closest('[data-belge]'); if (b) { yonBelge = b.dataset.belge; belgeCiz(); $('#ynCip [data-belge="' + yonBelge + '"]').focus({ preventScroll: true }); } };
function belgeCiz() {
  const b = YON_BELGE.find(x => x[0] === yonBelge);
  $('#ynCip').innerHTML = YON_BELGE.map(x => `<button class="cip ${x[0] === yonBelge ? 'acik' : ''}" data-belge="${x[0]}" aria-pressed="${x[0] === yonBelge}">${x[1]}</button>`).join('');
  $('#ynBelgeAd').textContent = b[2]; $('#ynKagit').innerHTML = belgeHtml(yonBelge);
}
Object.assign(IS, {
  ynkopya() { kopyala(belgeDuz(yonBelge)); }, yneksik() { kopyala($('#ynEksik').textContent); },
  ynyazdir() { $('#bilgiNotu').innerHTML = `<article class="belge">${belgeHtml(yonBelge)}</article>`; document.body.classList.add('notbas'); print(); },
  ynword() { indir(YON_BELGE.find(b => b[0] === yonBelge)[1].replace(/[()]/g, '') + '.doc', belgeWord(yonBelge), 'application/msword'); bildir('Word dosyası indirildi. Köşeli parantezleri doldur.'); }
});

// ------------------------------------------------------------ arama, alanlar ve sorunlar
YON_GOREV.forEach(([b, l]) => l.forEach(([n, m]) => DIZIN.push([m, 'Yönerge m.7/' + n + ' · ' + b, 'yonerge/gorevler', sade('yönerge görev ' + m), 1])));
YON_BELGE.forEach(b => DIZIN.push([b[1], 'Hazır belge', 'yonerge/belgeler', sade(b[1] + ' ' + b[2] + ' taslak örnek yazı yönerge'), 4]));
YON_DENETIM.forEach(m => DIZIN.push([m[2], 'Kurumun hazır mı? · ' + m[1], 'yonerge/denetim', sade(m[2] + ' yönerge ' + m[3]), 1]));
$('#ynYatak').value = D.yon.yatak || ''; $('#ynMeslek').value = D.yon.meslek; if (!$('#ynMeslek').value) $('#ynMeslek').value = D.yon.meslek = 'saglik'; $('#ynEkk').checked = !!D.yon.ekk;
$('#ynYatak').oninput = e => { D.yon.yatak = e.target.value === '' ? 0 : Number(e.target.value); kaydet(); yonCiz(); };
$('#ynMeslek').onchange = e => { D.yon.meslek = e.target.value; kaydet(); yonCiz(); };
$('#ynEkk').onchange = e => { D.yon.ekk = e.target.checked; kaydet(); yonCiz(); };
$('#ynSorun').innerHTML = SORUNLAR.filter(s => s.konu === 'Görevlendirme').map(s => `<li><a href="#/sorunlar/${s.id}">${s.soru}</a></li>`).join('');
