// Kısa kalan kartların görev adımları: hastaliklar.js'deki sen / hekim / ilce listelerinin genişletilmiş hâli.
const ADIM = {
kizamikcik: {
  sen: ["İlçe / İl Sağlık'a <b>telefonla ihbar et</b>; kızamıkla aynı izleme programındadır.", "İlk sorun şu olsun: temaslılar arasında <b>gebe</b> var mı, kaç haftalık?", "Kan ve sürüntü örneğinin alındığını, istek formunun örnekle birlikte gittiğini kontrol et.", "Hastayla aynı saatte bekleyenlerin listesini çıkar; gebeleri en üste yaz.", "İZCİ'de hekim teyidini gir, Vaka İnceleme Formu'nu tamamla.", "Sınıfta ya da iş yerinde ikinci döküntülü var mı, son 23 güne bak."],
  hekim: ["Döküntülü hastada kızamık ve kızamıkçığı birlikte düşünür, örnek aldırır.", "Gebe hastayı ya da gebe temaslıyı kadın doğum ve enfeksiyon hekimine yönlendirir.", "Test sonucuna göre vaka tipini günceller; dışlandıysa kaydı düzeltir."],
  ilce: ["Saha incelemesi yapar: ev, okul, iş yeri.", "Gebe temaslıların listesini çıkarır, izler.", "Aşısız temaslıların KKK aşısını planlar (gebeye yapılmaz)."]
},
hepatita: {
  sen: ["Tanı B15 mi, testte anti-HAV IgM pozitif mi, bak.", "Aynı okul, köy ve evde başka sarılık var mı, <b>son 6 haftaya</b> bak; kuluçka uzundur.", "\"Bulaşıcı Akut Hepatit\" sendrom grafiğini de kontrol et.", "İçtiği suyu, okulunu ve tuvalet koşulunu kayda geçirt.", "İki ya da daha çok bağlantılı vaka varsa ilçeyi ara; bu artık salgın olabilir.", "Hasta gıda ya da kreş çalışanıysa ilçeye ayrıca söyle."],
  hekim: ["Anti-HAV IgM ister, sonuca göre vaka tipini günceller.", "Karaciğer yetmezliği belirtilerini arar, gerekirse yatırır ya da sevk eder.", "Riskli temaslıda aşı ya da immünglobulin kararını verir."],
  ilce: ["Saha incelemesi: su, tuvalet, okul, kreş.", "Temaslıların aşısını ve korunma kararını aşı birimiyle verir.", "Su örneği, klor ölçümü, hijyen eğitimi."]
},
hepatitb: {
  sen: ["Taşıyıcı hastaya B16 girilmiş mi bak; sayı en çok buradan şişer.", "Karaciğer testi (ALT) ve anti-HBc IgM sonucu var mı, laboratuvar ekranından gör.", "Tanı akut değilse hekimle konuş, tanıyı düzelttir, silme paketi gönderilsin.", "Akutsa olası bulaşma yolunu sor: ameliyat, diş tedavisi, dövme, cinsel temas, evde taşıyıcı.", "Vaka İnceleme Formu'nu tamamla.", "Hasta gebeyse kadın doğum ve ilçeye aynı gün haber ver."],
  hekim: ["Akut mu, kronik taşıyıcı mı ayırır: HBsAg, anti-HBc IgM.", "Gebeyse doğumda bebeğe aşı ve immünglobulini planlar.", "Altı ay sonra HBsAg kontrolü ister; hâlâ pozitifse kronikleşmiştir."],
  ilce: ["Ev içi ve cinsel temaslıların tetkik ve aşısını izler.", "Sağlık kuruluşu, kuaför ya da dövme öyküsü varsa kaynağı araştırır.", "Taşıyıcı annenin bebeğinin aşı takvimini takip eder."]
},
bogmaca: {
  sen: ["Evde 6 aydan küçük bebek, gebe var mı sorulsun; yanıtı ilçeye aynı gün ilet.", "Öksürüğün başladığı günü kayda yazdır; örnek zamanı ve bulaştırma süresi bu günden sayılır.", "Sürüntünün ilaçtan önce alındığını ve laboratuvara boğmaca istemiyle gittiğini kontrol et.", "Evde, sınıfta ve serviste uzun öksüren başka kişi var mı sor.", "Vaka İnceleme Formu'nu doldur.", "Temas eden personelin adını enfeksiyon kontrol ekibine ver."],
  hekim: ["Nazofarenks örneği aldırır, tedaviyi başlar.", "Küçük bebeği yatırır; nefes durması için izler.", "Yakın temaslılara koruyucu antibiyotik kararını verir."],
  ilce: ["Bütün yakın temaslıları 21 gün izler.", "Aşısı eksik çocukların aşısını tamamlatır.", "Okulda ikinci vaka varsa öğretmen ve velileri bilgilendirir."]
},
kabakulak: {
  sen: ["Şişliğin başladığı günü ve aşı dozlarını kayda yazdır.", "Aynı okuldan, yurttan ya da kışladan ikinci vaka var mı, <b>son 25 güne</b> bak.", "Bildirimi gönder; çoğu kez \"inceleme gerekmediği için otomatik kapatıldı\" durumunu alır, bu normaldir.", "Otomatik kapanan bildirimi yeniden gönderme; mükerrer olur.", "İki bağlantılı vaka varsa ilçeyi telefonla ara, vaka listesini başlat."],
  hekim: ["Bademcik iltihabı ve diş apsesinden ayırır.", "Erkekte testis ağrısı, herkeste baş ağrısı ve ense sertliği arar.", "Tek vakada muayene çoğu kez yeter; kümelenmede örnek aldırır."],
  ilce: ["Kümelenmede okul incelemesi yapar.", "KKK dozu eksik olanları tamamlatır.", "Hastanın şişlikten sonraki 5 gün okula gelmemesini okulla konuşur."]
},
meningokok: {
  sen: ["Mesai dışı bile olsa İlçe / İl'i <b>hemen ara</b>; konuştuğun kişiyi ve saati yaz.", "Yakın temaslı listesini hemen çıkar: ev halkı, aynı odada uyuyanlar, ağız yoluyla teması olanlar, entübasyon yapan personel.", "Geriye doğru 7 günü sor: yurt, kışla, okul, düğün, uçak yolculuğu.", "Hasta sevk edildiyse bile bildirimi siz gönderirsiniz; paketin gittiğini gör.", "İZCİ'de teyidi gir; ildeki süreç kapatma formu il kullanıcısındadır, beklerken \"inceleme devam ediyor\" kalır.", "Kültür ve serogrup sonucu gelince kaydı güncellet."],
  hekim: ["Tedaviyi hiç geciktirmez, kan ve beyin omurilik sıvısı örneği alır.", "Şok ve yayılan mor leke varsa sevki bekletmez; ilk antibiyotiği burada yapar.", "Yakın temaslılara koruyucu antibiyotik kararını verir."],
  ilce: ["Temaslıya ulaşır, ilaç aldığını doğrular, 10 gün belirti izler.", "Okul, kışla, yurt varsa kurumla görüşür; gereksiz kapatma ve paniği önler.", "İkinci vaka çıkarsa aşı kararını il ile değerlendirir."]
},
bruselloz: {
  sen: ["Yeni hasta mı, kontrol mü? Eski hastanın kontrol muayenesi yeni vaka gibi girilmesin; hekimle konuş.", "Tanı hangi teste dayanıyor, laboratuvar ekranından bak (Rose Bengal tek başına mı, tüp aglütinasyon ya da kültür var mı).", "Peyniri, sütü ve hayvan temasını sordur; köy adını yazdır.", "Aynı evden ya da köyden ikinci vakaya dikkat et; ortak peynir olabilir.", "İnceleme bekleyen vakada formu tamamla.", "Laboratuvarda çalışan biri örnekle korunmasız temas ettiyse enfeksiyon kontrol ekibine bildir."],
  hekim: ["Tüp aglütinasyon ya da kültürle vaka tipini netleştirir.", "Laboratuvar kesinleştirirse vaka tipini \"kesin\"e çıkarıp yeni paket gönderir.", "En az 6 haftalık birleşik tedavinin bitirilmesini izler, eklem ve kalp tutulumunu arar."],
  ilce: ["Saha incelemesi: peynir nereden, hayvanda düşük var mı?", "Kaynağı İlçe Tarım ve Orman Müdürlüğü'ne yazıyla bildirir.", "Aynı evde yaşayanları tarar."]
},
tifo: {
  sen: ["A01.0 ile bildirilen vakada kültür istenmiş mi bak; yalnız Widal varsa hekimle konuş.", "Hekim tifoyu doğruluyorsa telefonla ihbar et.", "Hasta gıda işinde, aşçılıkta ya da su işinde mi çalışıyor, öğren.", "Son iki ayda yurt dışı, köy suyu ve toplu yemek sorulsun.", "Aynı köyden uzun süren ateş var mı, acil ve dahiliye kayıtlarına bak.", "Vaka İnceleme Formu'nu tamamla; kültür sonucu gelince vaka tipini güncellet."],
  hekim: ["Kan ve dışkı kültürü aldırır. Yalnız Gruber-Widal testine dayanan tanı yanıltıcıdır.", "Antibiyotiği direnç testine göre düzenler.", "Karın ağrısı artarsa bağırsak delinmesini düşünür, cerrahiye danışır."],
  ilce: ["Su ve gıda kaynağını, ev halkını inceler.", "Taşıyıcı kontrolünü ve gıda işine dönüş koşulunu izler.", "Kaynak suysa klorlama ve kullanım kısıtlamasını sağlar."]
},
tularemi: {
  sen: ["Aynı köyden boyun bezesi ya da antibiyotikle geçmeyen boğaz ağrısı artmış mı, bak.", "İçtiği suyu tam yaz: hangi çeşme, hangi depo?", "Av, kemirgen ve kene öyküsü sorulsun.", "Laboratuvarı <b>önceden ara</b>; etken laboratuvarda bulaşabilir.", "Vaka İnceleme Formu'nu ve bildirimi tamamla.", "İki vaka aynı suyu içiyorsa ilçeyi aynı gün ara; su örneği klorlamadan önce alınsın."],
  hekim: ["Serum ve doku örneği alır, uygun antibiyotiği seçer.", "Penisilin türevi işe yaramayan boğaz ağrısında tularemiyi düşünür.", "Büyüyen bezeyi gerekirse boşaltılması için yönlendirir."],
  ilce: ["Çeşme, kaynak, depo incelemesi, su örneği, klorlama.", "Kemirgen ve av öyküsü araştırması.", "Köyde benzer şikâyeti olanları tarar."]
},
kkka: {
  sen: ["Yalnız kene tutunması mı, yoksa ateşli hasta mı? Kene tek başına A98.0 değildir.", "Hastanın tek odaya alındığını, kapıda koruyucu ekipman olduğunu gör.", "Laboratuvarı önceden ara; tüpe \"KKKA şüphesi\" yazılsın.", "Örnek ve vaka bilgi formunun birlikte gittiğini kontrol et.", "Hastaya temas eden personeli (kan alan, laboratuvar, ambulans) listele; enfeksiyon kontrol ekibine ver.", "Sevk edildiyse gidilen hastaneye ve ambulansa şüphe önceden bildirilsin.", "Vaka İnceleme Formu'nu tamamla, laboratuvar sonucunu izle."],
  hekim: ["Vaka bilgi formunu doldurur, örnek gönderir, sevk kararını verir.", "Kan sayımını sık yineler; trombosit düşüşünü izler.", "İğne ve cerrahi girişimi en aza indirir, aspirin ve benzeri kanama artıran ilaçlardan kaçınır."],
  ilce: ["Vaka incelemesini tamamlar.", "Hastanın kanına ve sıvılarına dokunan ev halkını 14 gün izler.", "Köyde kene bilgilendirmesi yapar, Tarım ekibine haber verir."]
},
sark: {
  sen: ["Kod B55.1 mi? B55.0 iç organ tutulumudur, yanlış seçilmesin.", "Beyan adresi önemli: hastalık evin çevresinde bulaşır, ilaçlama adrese göre yapılır. Yaz ayında kaldığı köyü de sor.", "Yayma sonucu kayda geçmiş mi, bak.", "Aynı evden ve sokaktan başka vaka var mı bak.", "Hastanın tedavi alacağı merkezi ve sonraki randevusunu yazdır.", "Saha inceleme sürecinin ilçede açıldığını İZCİ'den gör."],
  hekim: ["Yaradan yayma aldırır; parazit görülürse kesin vaka olur.", "Yerel ya da genel tedaviyi yaranın yerine ve sayısına göre seçer.", "Tedaviden sonra yaranın kapanmasını aylarca izler."],
  ilce: ["Saha incelemesi: ev, ahır, çöp ve nemli duvarlar.", "Aynı evde yarası olanları muayeneye getirir, tedavinin tamamlanmasını izler.", "Belediye ile ilaçlama ve çevre temizliği."]
},
sarbon: {
  sen: ["Yara mı, akciğer ya da bağırsak mı? <b>Deri dışı şüphede hemen ara.</b>", "Aynı hayvanla uğraşan başkaları var mı, isim listesi iste.", "Etin dağıtıldığı evleri sor; her evi listeye yaz.", "Örnek antibiyotikten önce alındı mı, tüpte \"şarbon şüphesi\" yazıyor mu, bak.", "İlçe Tarım'a aynı gün haber verildiğini doğrula.", "İki bağlantılı vaka varsa telefonla ihbar et ve vaka listesini başlat."],
  hekim: ["Yaradan örnek alır, tedaviyi başlar; yarayı kesip boşaltmaz.", "Yüz, boyun ya da yaygın şişlikte yatırır.", "Aynı eti yiyenlerde koruyucu ilaç kararını verir."],
  ilce: ["İlçe Tarım ile hayvanı, eti ve gömü yerini inceler.", "Eti tüketenleri belirler, belirti için izler.", "Köyde \"ölmek üzere olan hayvanı kesme\" uyarısını yapar."]
},
tb: {
  sen: ["Hastanın dispansere yönlendirildiğini yazılı olarak doğrula.", "Eczane verem ilacı çıkışlarını ve laboratuvar ARB pozitiflerini <b>her hafta</b> bildirimle karşılaştır; en çok burada kaçak olur.", "Tanı kodu hâlâ \"öksürük\" ise hekime güncellet, bildirimi gönder.", "Evde 5 yaş altı çocuk ya da bağışıklığı düşük kişi varsa dispansere ayrıca söyle.", "Hasta serviste izole edilmeden kaldıysa oda arkadaşlarını ve personeli listele.", "Hasta ortadan kaybolduysa telefon ve adresiyle dispansere aynı gün haber ver."],
  hekim: ["Balgam yayması, PCR ve kültür ister; tedaviyi dispanserle birlikte başlatır.", "İlaçtan önce karaciğer testlerine bakar, HIV testi önerir.", "Bulaştırıcı hastayı hava yolu önlemiyle yatırır."],
  ilce: ["Dispanser: temaslı muayenesi, tercihen ilk hafta içinde.", "Doğrudan gözetimli tedavi: her doz bir görevlinin gözü önünde.", "Okul, yurt, iş yeri temaslılarını tarar; koruyucu tedaviyi planlar."]
},
polio: {
  sen: ["<b>Derhal telefonla ihbar et</b>; polio kanıtı bekleme, gevşek felç yeterlidir.", "Felcin başladığı günü yaz; 14 günlük örnek süresi o gün başlar.", "İki dışkı örneğinin tarihini ve soğuk zincirini izle: 24–48 saat arayla, buz aküsüyle.", "Hasta sevk edildiyse ikinci örneği kimin alacağını karşı hastaneyle konuş.", "Aşı kartının fotoğrafını ya da aşı kaydını dosyaya koydur.", "Çocuk nöroloji ve yoğun bakım kayıtlarında G61.0 (Guillain-Barré) gibi tanıları tara.", "60. gün kontrol muayenesini takvimine yaz."],
  hekim: ["15 yaş altı her ani gevşek felci bildirir.", "Felcin ilk 14 günü içinde, 24–48 saat arayla 2 dışkı örneği aldırır.", "Solunumu ve yutmayı izler, kötüleşirse sevk eder."],
  ilce: ["Saha incelemesini il programıyla birlikte yapar.", "Yeterli örnek yoksa temaslı dışkı örneği alır.", "Çevredeki 5 yaş altı çocukların aşısını kontrol eder, 60. gün muayenesini sağlar."]
},
difteri: {
  sen: ["<b>Hemen ihbar et</b>, antitoksin temini için il ile bağlantı kur.", "Laboratuvarı önceden ara: difteri için özel besiyeri gerekir.", "Hastanın ayrı odada ve maskeyle bakıldığını gör.", "Temaslı listesini çıkar: ev, sınıf, muayene eden personel; aşı dozlarını yanına yaz.", "İZCİ'de teyidi gir, Vaka İnceleme Formu'nu tamamla.", "İzolasyonu bitiren iki negatif kültürün tarihini izle."],
  hekim: ["Antitoksini kültürü beklemeden düşünür, sevk eder.", "Sürüntüyü zarın altından ve antibiyotikten önce alır.", "Kalp ritmini ve solunum yolunu yakından izler."],
  ilce: ["Temaslılardan boğaz kültürü alır, 10 gün izler.", "Koruyucu antibiyotiği ve aşı tamamlamayı sağlar.", "Okulda aşı eksiklerini tarar."]
},
tetanoz: {
  sen: ["Aşı tedbiri için gelen yaralıya tetanoz (A35) kodu girilmediğini kontrol et; en sık hata budur.", "Hatalıysa hekimle konuş, tanıyı düzelttir, silme paketi gönderilsin.", "Bebekte A33 ise <b>hemen ara</b>; tek vaka bile ihbar edilir.", "Gerçek hastada yara tarihi ve aşı öyküsünü yazdır.", "Vaka İnceleme Formu'nu tamamla.", "Nöbetçi hekimlere \"aşı için gelene A35 girilmez\" notunu bir kez daha gönder."],
  hekim: ["İmmünglobulin, yara bakımı, aşı kararını verir.", "Kasılma başlayan hastayı yoğun bakımı olan merkeze sevk eder.", "Tanıyı muayeneyle koyar; laboratuvar sonucu beklemez."],
  ilce: ["Yenidoğan tetanozunda annenin gebelik aşılarını ve doğum koşullarını inceler.", "Aynı köydeki gebelerin ve doğurganlık çağındaki kadınların aşısını tamamlar.", "Erişkinlerde 10 yılda bir rapeli hatırlatır."]
},
kuduz: {
  sen: ["A82 gördüğünde ilk soru: gerçekten hastalık mı, yoksa ısırık mı? Hekimi hemen ara.", "Isırıksa teyitte \"Vaka Doğrulanmadı\" seç, paketi sildir, KRT ekranından yeni kayıt açılsın.", "Gerçekse derhal ihbar et; saat ve kişi adını yaz.", "Hastanın salyasıyla teması olan ev halkını ve personeli listele.", "Aynı hayvanın ısırdığı başka kişi var mı, hemen sor; onlar hâlâ kurtarılabilir.", "Gerçek vakada Vaka İnceleme Formu'nu ilçeyle birlikte tamamla."],
  hekim: ["Şüphelendiği anda bildirir, sevk eder.", "Salya, ense derisi, kan ve BOS örneklerini il ile planlar.", "Temaslılara aşı ve gerekirse immünglobulin başlatır."],
  ilce: ["Hayvanı ve ısırılan diğer kişileri arar, hepsine aşı planlar.", "Tarım ekibiyle hayvan incelemesi ve karantina yürütür.", "Mahallede sahipsiz ve aşısız hayvanlar için belediyeyi bilgilendirir."]
},
influenza: {
  sen: ["GBH (grip benzeri hastalık) grafiğini haftada en az bir kez oku, geçen yılla karşılaştır.", "J10 kodu test olmadan girilmiş mi, arada bir örnekle bak.", "Serviste ya da bakımevinde iki bağlantılı vaka varsa enfeksiyon kontrol ekibine haber ver.", "Kanatlı teması ya da yurt dışı öyküsü olan ağır zatürreyi hekime sor; yeni alt tip şüphesinde hemen telefon.", "Kasım gelmeden personel aşısı duyurusunu enfeksiyon kontrol ekibiyle hazırla."],
  hekim: ["J10 kodunu etken testle gösterildiyse kullanır.", "Riskli ve ağır hastada ilk 48 saatte antiviral düşünür.", "Virüse antibiyotik yazmaz; bakteri zatürresi eklenirse başlar."],
  ilce: ["Kapalı kurumlarda artışı izler.", "Risk gruplarının aşısını duyurur.", "Okul devamsızlığını ve komşu ilçelerin grafiğini karşılaştırır."]
},
covid: {
  sen: ["Kod <b>U07.3</b> mü, bak. U07.1 ya da U07.2 ise hemen hekimi ara, düzelttir.", "Açık listede aramana gerek yok; \"E-Nabız'a Gönderilmiş\" ya da kapalı listede görünür.", "Paketin gerçekten gittiğini HBYS'den kontrol et.", "Aynı serviste ya da bakımevinde iki vaka varsa enfeksiyon kontrol ekibine ve ilçeye haber ver."],
  hekim: ["Testle gösterdiği hastayı U07.3 ile bildirir.", "Risk grubunda antiviral gereğini ilk günlerde değerlendirir.", "Oksijen düşüklüğünde yatırır ya da sevk eder."],
  ilce: ["Kapalı kurumlarda kümelenmeyi izler.", "Güncel yazıya göre temaslı ve aşı önerisini duyurur.", "Bakımevlerine havalandırma ve ziyaret kuralını hatırlatır."]
},
lejyoner: {
  sen: ["Son 14 günde otel, hastane, kaplıca var mı sordur; giriş ve çıkış tarihlerini yaz.", "Yatış tarihiyle ilk belirti tarihini karşılaştır. 2 günden uzun yatmışsa hastane suyu da şüphelidir.", "Hastane kökenli şüphede enfeksiyon kontrol ve teknik birime haber ver.", "Hastanın kaldığı oda, duş ve bölümleri listele; su örneği klordan önce alınsın.", "Vaka İnceleme Formu'nu tamamla.", "Aynı dönemde açıklanamayan başka zatürre var mı, yatan hasta listesine bak."],
  hekim: ["İdrar antijeni ve kültür ister.", "Penisilin türevi işe yaramayan ağır zatürrede etkene uygun antibiyotiği bekletmez.", "Solunum ve böbrek işlevini izler, gerekirse yoğun bakıma alır."],
  ilce: ["Su sistemi örneği, konaklama yeri incelemesi.", "Otel başka ildeyse o ile haber verilmesini sağlar.", "Sıcak su derecesi ve klor kayıtlarını ister, dezenfeksiyonu izler."]
},
botulismus: {
  sen: ["<b>Hemen ara</b>; antitoksin il üzerinden gelir, her saat önemlidir.", "Aynı yemeği yiyen herkesin adını iste; iyi olanlar da aynı gün hastaneye çağrılsın.", "Yemek ve kavanoz atılmasın; ağzı kapalı, buzdolabında saklansın.", "Kan örneğinin antitoksinden önce alındığını kontrol et.", "Aynı gün yapılan öteki kavanozlar kime verildi, sor.", "Hazır ürünse markasını ve parti numarasını yaz; ilçe başka illeri uyarabilir."],
  hekim: ["Antitoksin ve yoğun bakım ihtiyacını değerlendirir.", "Solunum kapasitesini saat saat izler; kan gazının bozulmasını beklemez.", "Aynı yemeği yiyen şikâyetsiz kişileri de muayene eder."],
  ilce: ["Kalan gıdaya el koyar, örneği laboratuvara gönderir.", "Yiyenleri bulur ve izler.", "Köyde güvenli konserve eğitimi verir."]
},
sitma: {
  sen: ["Ülke, dönüş tarihi ve koruyucu ilaç kullanımını kayda geçirt.", "<b>Hemen ihbar et</b>; ilaç il üzerinden sağlanır.", "Kan yaymasının <b>aynı gün</b> bakıldığını laboratuvardan doğrula.", "Yayma camının doğrulama için saklandığını sor.", "Birlikte dönenlerin adını ve telefonunu al; ateşi olan varsa çağrılsın.", "Hasta kan verdiyse kan merkezine haber verilmesini sağla."],
  hekim: ["Kalın damla ve ince yayma ister, seyahat öyküsü alır.", "Türü öğrenir; falciparumda dakika kaybetmez, ağırsa sevk eder.", "Tedavi süresince yaymayı yineler."],
  ilce: ["Vaka araştırması, çevrede kan taraması.", "Sivrisinek üreme alanı ve vektör kontrolü.", "Tedavinin tamamlandığını ve sonraki kontrolleri izler."]
},
mpox: {
  sen: ["Önce kodu kontrol et: hekim suçiçeği ararken B04 seçmiş olabilir.", "Hekim doğruluyorsa il ile <b>telefonla görüş</b>, güncel yazıyı iste.", "Hastanın tek odaya alındığını ve lezyonların örtüldüğünü gör.", "Temaslı listesini hazırla: ev halkı, yakın ve cinsel temaslılar, korunmasız personel.", "Listeyi yalnız ilgili birimle paylaş; bu tanıda gizlilik daha da önemlidir.", "Laboratuvar sonucu gelince kaydı güncellet."],
  hekim: ["Suçiçeğinden ayırır: mpoxta döküntüler aynı evrededir.", "Lezyon sürüntüsü aldırır; HIV ve cinsel yolla bulaşan hastalık testlerini önerir.", "Göz, ağız ya da makat tutulumunda ilgili uzmana danışır."],
  ilce: ["Temaslıları 21 gün izler.", "Riskli temaslı için aşı olanağını ile sorar.", "Hastanın evde ayrı kalabildiğini kontrol eder."]
},
kolera: {
  sen: ["Hekimi ara: gerçekten kolera mı düşündü, yoksa ishal için yanlış kod mu seçti?", "Yanlışsa <b>aynı gün</b> A09 olarak düzelttir, paketi sildir.", "Doğruysa derhal telefonla ihbar et; bu, uluslararası önemde bir alarmdır.", "Laboratuvara \"kolera şüphesi\" yazılsın; rutin dışkı kültürü bu bakteriyi aramaz.", "Son 5 gündeki seyahati, içtiği suyu ve birlikte yediği kişileri yazdır.", "Aynı su kaynağından gelen bütün ishalleri vaka listesine al."],
  hekim: ["Sıvı tedavisini hemen başlar, laboratuvar beklemez.", "Dışkı kültürü ister (laboratuvara şüphe yazılır).", "Kaybedilen sıvıyı ölçtürür, idrar çıkışını izler."],
  ilce: ["Salgın incelemesini il ile birlikte başlatır.", "Su, kanalizasyon ve gıda kaynağını inceler; şüpheli suyu kapatır.", "Temaslıları 5 gün izler, temiz su ve ORS sağlar."]
}
};
HASTALIKLAR.forEach(h => Object.assign(h, ADIM[h.id]));
