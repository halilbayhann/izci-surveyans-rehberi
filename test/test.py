"""İzci Sürveyans Rehberi başsız Edge testi.  python test/test.py [ekran görüntüsü klasörü]"""
import base64, json, re, shutil, sys, tempfile, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent)); sys.stdout.reconfigure(encoding="utf-8")
from cdp import Tarayici
if len(sys.argv) < 3:  # parçasız çağrı: sekiz parça, üçer üçer
    import subprocess
    kl = sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir(); bas = time.time()
    from concurrent.futures import ThreadPoolExecutor
    kos = lambda i: subprocess.run([sys.executable, "-X", "utf8", __file__, kl, str(i)], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, encoding="utf-8")
    with ThreadPoolExecutor(3) as h: P = list(h.map(kos, (8, 7, 2, 6, 3, 4, 1, 5)))
    C = [p.stdout for p in P]  # aynı anda üç tarayıcı: hepsi birden işlemciyi doldurup hepsini yavaşlatıyor
    for i, c in zip((8, 7, 2, 6, 3, 4, 1, 5), C): print(f"[{i}] " + c.strip())
    n = [re.findall(r"(\d+) geçti, (\d+) kaldı", c) for c in C]; print(f"\nTOPLAM {sum(int(x[0][0]) for x in n if x)} geçti, {sum(int(x[0][1]) for x in n if x)} kaldı, {sum(not x for x in n)} parça çöktü, {time.time() - bas:.0f} sn"); sys.exit(any(p.returncode for p in P))
BASLA = time.time(); PARCA = int(sys.argv[2]); KOK = Path(__file__).resolve().parent.parent; HTML = KOK / "İzci Sürveyans Rehberi.html"
CIK = Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.gettempdir()) / "izci-test" / str(PARCA)
shutil.rmtree(CIK, ignore_errors=True); (CIK / "indir").mkdir(parents=True)
PROFIL = Path(tempfile.mkdtemp(prefix="izci-edge-")); t = Tarayici(str(PROFIL)); gec = 0; kalan = []; q = json.dumps
def kontrol(ad, kosul, ek=""):
    global gec
    if kosul: gec += 1
    else: kalan.append(ad); print("  KALDI:", ad, "|", str(ek)[:500])
def boyut(w, h, m=False): t.call("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": m}); time.sleep(.1)
def foto(ad, tam=False):
    p = {"format": "png"}
    if tam: p["captureBeyondViewport"] = True; b = t.js("({w:innerWidth,h:Math.min(7600,document.documentElement.scrollHeight)})"); p["clip"] = {"x": 0, "y": 0, "width": b["w"], "height": b["h"], "scale": 1}
    (CIK / f"{ad}.png").write_bytes(base64.b64decode(t.call("Page.captureScreenshot", p)["data"]))
def ac(dosya=HTML, ek=""):
    t.call("Page.navigate", {"url": "about:blank"}); time.sleep(.1); t.call("Page.navigate", {"url": Path(dosya).as_uri() + ek})
    for _ in range(80):
        time.sleep(.1)
        try:
            if t.js("document.readyState==='complete'&&!!window.__REHBER"): return
        except Exception: pass
    raise RuntimeError("açılmadı " + str(t.js("JSON.stringify(window.__h||[])")))
def git(r): t.js(f"new Promise(c=>{{const h='#/{r}',b=()=>requestAnimationFrame(()=>setTimeout(c,15));if(location.hash===h)return b();addEventListener('hashchange',b,{{once:true}});location.hash=h}})")
def metin(s): return t.js(f"(document.querySelector({q(s)})||{{}}).innerText")or ""
def yaz(s, v): t.js(f"(()=>{{const e=document.querySelector({q(s)});e.value={q(v)};e.dispatchEvent(new Event('input',{{bubbles:true}}));e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()")
def tik(s, n=0):
    r = t.js(f"(()=>{{const e=[...document.querySelectorAll({q(s)})].filter(x=>x.offsetParent!==null||getComputedStyle(x).position==='fixed')[{n}];if(!e)return null;e.scrollIntoView({{block:'center'}});const b=e.getBoundingClientRect(),x=b.left+Math.min(b.width/2,60),y=b.top+b.height/2,u=document.elementFromPoint(x,y);return {{x,y,ust:!!u&&(u===e||e.contains(u))}}}})()")
    assert r and r["ust"], ("tıklanamadı", s, r)
    for tip in ("mousePressed", "mouseReleased"): t.call("Input.dispatchMouseEvent", {"type": tip, "x": r["x"], "y": r["y"], "button": "left", "clickCount": 1})
    time.sleep(.05)
def indi(uz):
    for _ in range(60):
        l = [p for p in (CIK / "indir").iterdir() if p.suffix == uz]
        if l: time.sleep(.2); return max(l, key=lambda p: p.stat().st_mtime)
        time.sleep(.1)
try:
    for d in ("Page", "Runtime", "Network"): t.call(d + ".enable")
    t.call("Page.addScriptToEvaluateOnNewDocument", {"source": "window.__h=[];window.confirm=m=>{(window.__c=window.__c||[]).push(m);return true};addEventListener('error',e=>__h.push(String(e.message)));addEventListener('unhandledrejection',e=>__h.push(String(e.reason)));addEventListener('securitypolicyviolation',e=>__h.push('CSP '+e.violatedDirective+' '+e.blockedURI))"})
    t.call("Browser.setDownloadBehavior", {"behavior": "allow", "downloadPath": str(CIK / "indir")})
    boyut(1366, 768); ac(); SAYFALAR = t.js("[...document.querySelectorAll('.sayfa')].map(s=>s.id.slice(2))")
    kontrol("37 bölüm", len(SAYFALAR) == 37, SAYFALAR); kontrol("menü=bölüm", t.js("document.querySelectorAll('#yan a').length") == len(SAYFALAR))
    H = t.js("HASTALIKLAR.map(h=>({id:h.id,ad:h.ad,icd:h.icd,m:h.m,ihbar:h.ihbar,alan:Object.keys(h).length,bos:['ozet','belirti','kulucka','bulastirma','yol','izolasyon','temasli','form','hata','ornek'].filter(k=>!h[k]),sen:h.sen.length,hekim:h.hekim.length,ilce:h.ilce.length}))")
    ICD = json.loads((KOK / "src/icd.json").read_text(encoding="utf-8"))
    if PARCA == 1:
        # 1) her sayfa: açılır, yatay taşma yok (masaüstü + telefon), başlık var
        for (w, h, m) in ((1366, 768, False), (390, 844, True)):
            boyut(w, h, m)
            for s in SAYFALAR:
                git(s); r = t.js("({a:[...document.querySelectorAll('.sayfa.acik')].map(x=>x.id.slice(2)).join(),t:Math.max(document.documentElement.scrollWidth,innerWidth)-%d,h:document.querySelectorAll('.sayfa.acik h1').length,k:[...document.querySelectorAll('.sayfa.acik *')].filter(e=>e.offsetParent&&!e.closest('.tablokap,.akis,.bolumler,svg')&&e.getBoundingClientRect().right>innerWidth+1).slice(0,3).map(e=>e.tagName+'.'+e.className)})" % w)
                kontrol(f"{s} {w}px", r["a"] == s and r["t"] <= 0 and r["h"] >= 1 and not r["k"], r)
                if m and s in ("panel", "abe", "hastaliklar", "kuduz", "izci", "bul", "kiyas", "asi", "kartlar", "yonerge", "listeler", "raporlar", "cizelge", "sunum", "duvar", "takip", "numune", "pozitif", "izolasyon", "personel", "sevk", "mevsim"): foto(f"tel-{s}", s == "yonerge")
        boyut(1366, 768)
        git('panel'); m = metin('#cetvel'); yaz('#cetvelZaman', '2026-12-25T10:40'); m = metin('#cetvel'); kontrol('cetvel', all(x in m for x in ('25 Ara Cum 16.40', '26 Ara Cmt 10.40', '28 Ara Pzt 10.40', '1 Oca Cum 10.40')), m)
        kontrol('arama simgesi yazıyı örtmez', t.js("parseFloat(getComputedStyle(document.querySelector('#aramaKutusu')).paddingLeft)") >= 36)
        kontrol('gizli öğe görünmez', t.js("[...document.querySelectorAll('[hidden]')].every(e=>getComputedStyle(e).display==='none')"))
        # 2) bütün iç bağlantılar geçerli bir yere gider
        R = t.js("""(()=>{const s=new Set();document.querySelectorAll('a[href^="#/"]').forEach(a=>s.add(a.getAttribute('href').slice(2)));__REHBER.DIZIN.forEach(d=>s.add(d[2]));SINAV.forEach(x=>s.add(x[5]));return [...s]})()""")
        kotu = t.js("""(l=>l.filter(r=>{const [s,a,b]=r.split('/').map(decodeURIComponent);if(!document.getElementById('p-'+s))return true;if(!a)return false;if(b&&!['nedir','isler','risk','seyir','tani','tedavi','onlem','yapmazsan','izcide','sonra','tarih','hasta'].includes(b))return true;if(s==='kiyas')return !a.split('+').every(k=>DETAY[k]);if(s==='kartlar')return !DETAY[a];if(s==='duvar'&&__REHBER.DV.some(p=>p.id===a)||s==='numune'&&__REHBER.NM.some(n=>n.id===a)||s==='pozitif'&&__REHBER.PZ.some(p=>p[0]===a))return false;if(b==='izcide'&&!HASTALIKLAR.find(h=>h.id===a).ozel)return true;
      if(s==='hastaliklar')return !HASTALIKLAR.some(h=>h.id===a);if(s==='sorunlar')return !document.getElementById('sorun-'+a);if(s==='olaylar')return !document.getElementById('olay-'+a);if(['icd','sozluk','matris'].includes(s))return false;return !document.getElementById(s+'-'+a)}))(""" + q(R) + ")")
        kontrol("iç bağlantılar", not kotu and len(R) > 400, kotu)
        dis = t.js("[...document.querySelectorAll('a[href^=\"http\"]')].map(a=>new URL(a.href).host+(a.rel.includes('noopener')?'':'!'))"); kontrol("dış bağlantılar bilinen kaynak", sorted(set(dis)) == ["dosyaism.saglik.gov.tr", "hastaneler.erciyes.edu.tr", "hsgm.saglik.gov.tr", "istanbulism.saglik.gov.tr", "www.resmigazete.gov.tr"], sorted(set(dis)))
        # 3) içerik kaynakla uyuşuyor
        T2 = json.loads((Path(__file__).parent / "tablo2.json").read_text()); M = t.js("MATRIS"); fark = []
        for i, (k, m) in enumerate(zip(T2, M)):
            bek = ["T", "T", "T"] if k == ["T"] else k[:3]; gor = [v[0] for v in m[1:4]]
            ihb = "E" if k == ["T"] else (k[3] if len(k) > 3 else None)
            if gor != bek[:len(gor)] and len(k) in (1, 4): fark.append((i + 1, m, k))
            if ihb and m[4][0] != ihb: fark.append((i + 1, "ihbar", m, k))
        kontrol("Tablo 2 = resmî tablo (76)", len(M) == 76 == len(T2) and not fark, fark)
        kontrol("ICD tam", t.js("ICD.length") == len(ICD) == 376, len(ICD))
        kontrol("kart alanları dolu", all(not h["bos"] and h["sen"] >= 4 and h["hekim"] >= 2 and h["ilce"] >= 3 for h in H), [(h["id"], h["sen"], h["hekim"], h["ilce"], h["bos"]) for h in H if h["bos"] or h["sen"] < 4 or h["hekim"] < 2 or h["ilce"] < 3])
        kodlar = {r[1] for r in ICD}; yok = []
        for h in H:
            if h["id"] in ("abe", "krt", "rotavirus", "hepatitbk"): continue
            for c in re.findall(r"\b[A-Z]\d\d(?:\.\d+)?", h["icd"]):
                if c not in kodlar: yok.append((h["id"], c))
        kontrol("kart kodları resmî listede", not yok, yok); kontrol("bildirim ekranı açmayan kodlar listede yok", not {k for k in kodlar if k.startswith("B18") or k == "A08.0"} and next(h for h in H if h["id"] == "hepatitbk")["m"] is None)
        ESLE = {"sucicegi": "Suçiçeği", "kizamik": "Kızamık", "kizamikcik": "Kızamıkçık", "krt": "Kuduz riskli temas", "abe": "Akut gastroenterit", "hepatita": "Hepatit A", "hepatitb": "Hepatit B", "rotavirus": "Rotavirüs", "bogmaca": "Boğmaca", "kabakulak": "Kabakulak", "meningokok": "İnvaziv meningokok", "bruselloz": "Bruselloz", "tifo": "Tifo", "tularemi": "Tularemi", "kkka": "Kırım Kongo kanamalı ateşi", "sark": "Şark çıbanı", "sarbon": "Şarbon", "tb": "Tüberküloz", "polio": "Poliomiyelit (çocuk felci)", "difteri": "Difteri", "tetanoz": "Tetanoz", "kuduz": "Kuduz", "influenza": "İnfluenza (grip)", "lejyoner": "Lejyoner hastalığı", "botulismus": "Botulismus", "sitma": "Sıtma", "kolera": "Kolera"}
        MM = {m[0]: m[1:] for m in M}; celiski = []
        for h in H:
            if h["m"] is None: continue
            m = MM[ESLE[h["id"]]]
            for a, b in zip(h["m"][:3], m[:3]):
                if (b[0] == "T") != (a == 3) or (b[0] == "H") != (a == 0): celiski.append((h["id"], h["m"], m))
            if (m[3][0] == "E") != (h["ihbar"] in (1, 4)) and h["id"] not in ("hepatita", "tetanoz"): celiski.append((h["id"], "ihbar", h["ihbar"], m[3]))
        kontrol("kart = tablo", not celiski, celiski)
        git('hastaliklar/sucicegi'); m = metin('main'); kontrol('suçiçeği kartı formla çelişmez', 'Form var (2025)' in m and 'yatan ya da vefat eden' in m, m[:300])
    if PARCA == 2:
        # 4) hastalık kartlarının hepsi açılır
        for h in H:
            git("hastaliklar/" + h["id"]); m = metin("#hastaDetay"); kontrol("kart " + h["id"], not t.js("[...document.querySelectorAll('.hkart')].some(e=>e.offsetParent)") and h["ad"] in m and "Senin yapacağın" in m and "undefined" not in m and "null" not in m and all(x in m for x in ("Nedir?", "Örnek hasta", "Bulaşma riski", "Gün gün ne olur?", "Nasıl tanınır?", "Tedavi süreci", "Önlemler", "Yapılırsa", "Yapılmazsa", "Hastaya ve yakınına")), m[:200])
        # 4b) ayrıntı katmanı: alanlar, biçim, tutarlılık
        DT = t.js("DETAY"); BEL = t.js("({...BELIRTILER,...OYKULER})"); TM = {"Kızamık": "kizamik", "Boğmaca": "bogmaca", "Suçiçeği": "sucicegi", "Kızamıkçık": "kizamikcik", "Kabakulak": "kabakulak", "Meningokok": "meningokok", "Hepatit A": "hepatita", "KKKA (hasta kanı teması)": "kkka", "Difteri": "difteri", "Kolera": "kolera", "Mpox": "mpox"}
        ZOR = "tanim vaka etken riskNe kimler seyir numune karisan tedavi iyilesme hastane ev okul personel asi yap sor soyle acil bel".split(); BOY = {"seyir": 2, "numune": 3, "karisan": 2, "tedavi": 2, "yap": 3}
        kontrol("30 hastalıkta ayrıntı", sorted(DT) == sorted(h["id"] for h in H) and len(DT) == 30, set(DT) ^ {h["id"] for h in H})
        hata = [(k, a) for k, d in DT.items() for a in ZOR if not d.get(a)] + [(k, a, len(x)) for k, d in DT.items() for a, n in BOY.items() for x in d[a] if len(x) != n or not all(x)] + [(k, "ölçek") for k, d in DT.items() if not (0 <= d["risk"] <= 5 and 1 <= d["agir"] <= 5)] + [(k, b) for k, d in DT.items() for b in d["bel"] if b not in BEL]
        kontrol("ayrıntı alanları tam", not hata, hata); kullanilan = {b for d in DT.values() for b in d["bel"]}; kontrol("boşa duran belirti yok", kullanilan == set(BEL), set(BEL) - kullanilan)
        hata = [(k, d["takvim"]) for k, d in DT.items() if d.get("takvim") and not (d["takvim"]["kul"][0] <= d["takvim"]["kul"][1] and (d["takvim"]["bul"] is None and d["takvim"].get("bulNot") or d["takvim"]["bul"] and d["takvim"]["bul"][0] <= d["takvim"]["bul"][1]))]; kontrol("takvimler tutarlı", not hata and {k for k, d in DT.items() if not d.get("takvim")} == {"krt", "tb", "sark", "hepatitbk"}, hata)
        kaynak = (KOK / "src/uygulama.js").read_text(encoding="utf-8"); TT = dict((a, int(b)) for a, b in re.findall(r"\['([^']+)', (\d+), '", kaynak[kaynak.index("const TEMAS"):kaynak.index("$('#tmHastalik')")])); fark = {a: (TT.get(a), DT[k]["takvim"].get("izlem")) for a, k in TM.items() if TT.get(a) != DT[k]["takvim"].get("izlem")}; kontrol("izlem süresi iki yerde aynı", not fark and len(TT) == 11, (fark, TT))
        tum = json.dumps(DT, ensure_ascii=False); doz = re.findall(r"\d+(?:[.,]\d+)?\s?(?:mg|mcg|µg|gram|IU|ünite)\b(?:/kg)?", tum); kontrol("ilaç dozu yazılmamış", not doz, doz)
        # 4c) bölüm bağlantısı, kart içi tarih hesabı, göstergeler
        git("hastaliklar/kizamik"); time.sleep(.1); git("hastaliklar/kizamik/tedavi"); time.sleep(.25); r = t.js("({y:document.querySelector('#h-tedavi').getBoundingClientRect().top,c:document.querySelector('#hastaDetay .bolumler').getBoundingClientRect().bottom,k:scrollY})"); kontrol("bölüm çipi doğru yere iner", r["k"] > 300 and r["c"] - 2 <= r["y"] < r["c"] + 80, r)
        yaz("#vkTarih", "2026-12-20"); m = metin("#vkSonuc"); kontrol("kızamık vaka takvimi", all(x in m for x in ("2 Aralık", "13 Aralık", "16 Aralık", "25 Aralık", "24 Aralık", "27 Aralık", "17 Ocak", "23 Aralık", "12 Ocak", "21 gün")), m)
        git("hastaliklar/kizamik/tarih"); time.sleep(.1); kontrol("bölüm değişince tarih silinmez", t.js("document.querySelector('#vkTarih').value") == "2026-12-20"); kontrol("gösterge", t.js("document.querySelectorAll('.bakis .olcek.bulas i.dolu').length") == DT["kizamik"]["risk"])
        git("hastaliklar"); yaz("#hastaSira", "risk"); r = t.js("[...document.querySelectorAll('.hkart')].map(a=>DETAY[a.hash.split('/')[2]].risk)"); kontrol("en bulaşıcı önce", r == sorted(r, reverse=True) and len(r) == 30, r); yaz("#hastaSira", "")
        # 4d) belirtiden bul: her hastalık kendi işaretleriyle ilk sırada
        r = t.js("Object.keys(DETAY).map(k=>{const l=__REHBER.eslestir(Object.keys(DETAY[k].bel));return [k,l.findIndex(x=>x.h.id===k),l[0].h.id]})"); kotu = [x for x in r if x[1] != 0]; kontrol("belirtiden bul: kendi tablosu ilk sırada", not kotu, kotu)
        git("bul"); tik("[data-hazir='0']"); m = metin("#bulSonuc"); kontrol("kesecikli çocuk", "1. Suçiçeği" in m and "tanı değildir" in m, m[:300]); tik("[data-is=bultemizle]"); kontrol("temizle", "işaretle" in metin("#bulSonuc") and not t.js("document.querySelectorAll('#bulAlan .acik').length"))
        tik("#bulAlan [data-b=morleke]"); tik("#bulAlan [data-b=ense]"); m = metin("#bulSonuc"); kontrol("tehlikeli belirti uyarısı", "Önce hekim görsün" in m and "1. " in m and "ening" in m.split("işaret uyuyor")[0], m[:300]); tik("#bulAlan [data-b=morleke]"); kontrol("işaret geri alınır", t.js("document.querySelectorAll('#bulAlan .acik').length") == 1); kontrol("işaretler saklanmaz", "morleke" not in (t.js("localStorage['izci-rehberi.v1']||''")))
        # 4e) karşılaştırma
        git("kiyas/tifo+bruselloz"); m = metin("#kiyasTablo"); kontrol("karşılaştırma", "Tifo" in m and "Bruselloz" in m and "Mpox" not in m and "undefined" not in m, m[:200]); yaz("[data-kiyas='2']", "tularemi"); kontrol("üçüncü hastalık", t.js("document.querySelectorAll('#kiyasTablo thead a').length") == 3)
        # 4f) iki vaka bağlantısı: bağımsız hesap
        hata = []
        F = (0, 1, 3, 6, 11, 14, 20, 27, 45); BG = t.js(f"Object.fromEntries(Object.keys(DETAY).filter(k=>DETAY[k].takvim).map(k=>[k,{q(F)}.map(f=>__REHBER.bagla(k,new Date(2026,10,1),new Date(2026,10,1+f)))]))")
        for k, l in BG.items():
            T = DT[k]["takvim"]; a, b = T["kul"]
            for f, r in zip(F, l):
                ort = f <= b - a; kis = any(T["bul"][0] <= f - ku <= T["bul"][1] for ku in range(a, b + 1)) if T["bul"] and DT[k]["risk"] else None
                if r["ortak"] != ort or r.get("kisi") != kis or r["fark"] != f: hata.append((k, f, r, ort, kis))
        kontrol("iki vaka bağlantısı", not hata, hata[:4])
        git("araclar"); yaz("#bgHastalik", "kizamik"); yaz("#bgA", "2026-12-01"); yaz("#bgB", "2026-12-12"); m = metin("#bgSonuc"); kontrol("kızamıkta 11 gün uyar", "Tarihler uyuyor" in m and "11 gün" in m, m); yaz("#bgB", "2026-12-30"); kontrol("29 gün uymaz", "Tarihler uymuyor" in metin("#bgSonuc"), metin("#bgSonuc")); yaz("#bgHastalik", "lejyoner"); kontrol("lejyoner ortak kaynak", "kişiden kişiye bulaşmaz" in metin("#bgSonuc")); yaz("#bgB", ""); kontrol("tek tarih", "İki tarihi de yaz" in metin("#bgSonuc"))
        yaz("#vtHastalik", "sucicegi"); yaz("#vtTarih", "2026-12-20"); m = metin("#vtSonuc"); kontrol("suçiçeği vaka takvimi", all(x in m for x in ("29 Kasım", "10 Aralık", "18 Aralık", "25 Aralık", "28 Aralık", "15 Ocak")), m)
        # 4g) aşı modeli: bağımsız çözüm (ikiye bölme)
        import math; MO = t.js("MODEL"); hata = []
        def kok(s, r):
            if r * s <= 1: return 0
            a, b = 1e-9, s
            for _ in range(200):
                c = (a + b) / 2
                if s * (1 - math.exp(-r * c)) - c > 0: a = c
                else: b = c
            return (a + b) / 2
        V, N = (0, .5, .8, .95, 1), (0, .4, .8); YY = t.js(f"MODEL.map(m=>{q(V)}.map(v=>{q(N)}.map(n=>__REHBER.yayil(m,v,n))))")
        for i, mo in enumerate(MO):
            for iv, v in enumerate(V):
                for jn, n in enumerate(N):
                    r = YY[i][iv][jn]; z = kok(1 - v * mo[3], mo[1] * (1 - n))
                    if abs(r["hasta"] - max(1, z * 100)) > .6 or r["hasta"] + r["bagisik"] + r["kalan"] != 100 or r["yayilir"] != (z > 0): hata.append((mo[0], v, n, r, z * 100))
        kontrol("aşı modeli", not hata, hata[:4]); git("asi"); m = metin("#yhSonuc"); kontrol("aşı sayfası", "Aşı ve önlem olmazsa" in m and "kişi hastalanmaktan kurtulur" in m and t.js("document.querySelectorAll('.noktalar i').length") == 200, m)
        yaz("#asDogum", "2025-01-31"); m = metin("#asTablo"); kontrol("aşı takvimi", "31 Mart 2025" in m and "31 Temmuz 2026" in m and "31 Ocak 2027" in m and m.count("Sıradaki") == 1 and "31 Ocak 2038" in m, m); yaz("#asDogum", "2024-12-31"); kontrol("ay sonu taşmaz", "28 Şubat 2025" in metin("#asTablo")); yaz("#asDogum", "2030-01-01"); kontrol("ileri doğum tarihi", "ileride olamaz" in metin("#asDurum"))
        # 4h) soru kartları: tur biter, bilinen saklanır, bilinmeyen geri gelir
        git("kartlar"); kontrol("deste", "/ 64 kart" in metin("#kaSayac"), metin("#kaSayac")); tik("[data-ka=goster]"); tik("[data-ka=tekrar]"); n = 0
        while t.js("!!document.querySelector('[data-ka=goster]')") and n < 30: tik("[data-ka=goster]"); tik("[data-ka=bildim]"); n += 1
        m = metin("#kaAlan"); kontrol("tur sonu", n == 12 and "12 kartın 11 tanesini" in m, (n, m)); kontrol("bilinen sayısı", "Bildiğin 12 / 64" in metin("#kaSayac"), metin("#kaSayac"))
        ac(ek="#/kartlar/tifo"); kontrol("kart ilerlemesi kalıcı", t.js("Object.keys(JSON.parse(localStorage['izci-rehberi.v1']).kart).length") == 12 and "/ 8 kart" in metin("#kaSayac"), metin("#kaSayac"))
        # 4i) hasta bilgi notu: her hastalıkta tek sayfa
        t.js("window.print=()=>{window.__bas=(window.__bas||0)+1}"); hata = []
        def baski(ad): p = base64.b64decode(t.call("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True, "paperWidth": 8.27, "paperHeight": 11.69})["data"]); (CIK / f"{ad}.pdf").write_bytes(p); return len(re.findall(rb"/Type\s*/Page\b", p))
        git("hastaliklar/sucicegi"); tik("[data-is=notyaz]"); r = t.js("[window.__bas,document.body.classList.contains('notbas'),document.querySelector('#bilgiNotu h1').textContent]"); n1 = baski("bilgi-notu"); kontrol("bilgi notu düğmesi", n1 == 1 and r == [1, True, "Suçiçeği (Varisella)"], (n1, r))
        kontrol("baskı bitince sayfa geri gelir", not t.js("document.body.classList.contains('notbas')")); t.js("document.body.classList.add('notbas');document.querySelector('#bilgiNotu').innerHTML=HASTALIKLAR.map(h=>__REHBER.notHtml(h.id)).join('')"); n = baski("bilgi-notlari"); kontrol("30 bilgi notunun her biri tek sayfa", n == 30, n)
        kontrol("baskı sonrası normale döner", not t.js("document.body.classList.contains('notbas')"))
        m = t.js("__REHBER.notDuz('sucicegi')"); kontrol("bilgi notu metni", "SUÇİÇEĞİ (VARİSELLA): HASTA BİLGİ NOTU" in m and "<" not in m and "Beklemeden acile başvur" in m, m[:200])
        git("hastaliklar/kizamik"); n = baski("kart"); kontrol("kart baskısı en çok 4 sayfa", n <= 4, n)
        git("hastaliklar"); kontrol("liste geri gelir", t.js("document.querySelectorAll('.hkart').length") == len(H) and t.js("document.querySelector('#hastaDetay').hidden"))
        tik("[data-grup='Önce telefon']"); kontrol("önce telefon süzgeci", t.js("document.querySelectorAll('.hkart').length") == sum(h["ihbar"] in (1, 5) for h in H))
    if PARCA == 3:
        # 5) arama
        for s, bek in (("suçiçeği", "Suçiçeği"), ("sucicegi", "Suçiçeği"), ("B01.9", "B01.9"), ("silme paketi", "Yanlış tanı"), ("c4", "C4 geldi"), ("kilitli", "kilitli"), ("SKRS", "SKRS"), ("ısırık", "ısırık"), ("kızamık tedavi", "Kızamık: tedavi"), ("suçiçeği okul", "okula dönüş"), ("aşı takvimi", "aşı takvimi")):
            yaz("#aramaKutusu", s); r = t.js("__REHBER.sonuc().slice(0,4).map(d=>d[0])"); kontrol("ara " + s, any(bek.lower() in x.lower() for x in r), r)
        yaz("#aramaKutusu", "zzzz"); kontrol("arama boş durumu", "sonuç yok" in metin("#aramaSonuc")); yaz("#aramaKutusu", "tifo"); tik("#aramaSonuc a"); kontrol("arama tıklama", t.js("location.hash") == "#/hastaliklar/tifo", t.js("location.hash"))
        # 6) hesaplar
        git("performans"); kontrol("bildirim oranı", "%82,5" in metin("#hoSonuc") and "İl puanı 1, ilçe puanı 3" in metin("#hoSonuc") and "5 bildirim eksik" in metin("#hoSonuc"), metin("#hoSonuc"))
        for a, b, p in ((100, 95, "İl puanı 4, ilçe puanı 15"), (100, 94, "İl puanı 3, ilçe puanı 11"), (100, 85, "İl puanı 2, ilçe puanı 7"), (100, 79, "İl puanı 0, ilçe puanı 0"), (10, 12, "fazla")):
            yaz("#hoTani", str(a)); yaz("#hoBil", str(b)); kontrol(f"oran {b}/{a}", p in metin("#hoSonuc"), metin("#hoSonuc"))
        yaz("#hoTani", ""); kontrol("boş giriş", "Sayıları yaz" in metin("#hoSonuc"))
        kontrol("zamanındalık", "%88" in metin("#hzSonuc") and "Puan 3" in metin("#hzSonuc"), metin("#hzSonuc")); yaz("#hzAlti", "60"); kontrol("zamanındalık aşım", "fazla olamaz" in metin("#hzSonuc"))
        kontrol("müdahale", "%88" in metin("#hmSonuc") and "1000" in metin("#hmSonuc"), metin("#hmSonuc"))
        git("salgin"); kontrol("atak hızı", "%55" in metin("#ahSonuc") and "%10" in metin("#ahSonuc") and "5,5 kat" in metin("#ahSonuc"), metin("#ahSonuc"))
        git("kuduz"); yaz("#krtTarih", "2026-12-26"); m = metin("#krtSonuc"); kontrol("KRT 4 doz", all(x in m for x in ("26 Aralık Cumartesi", "29 Aralık Salı", "2 Ocak Cumartesi", "9 Ocak Cumartesi", "23 Ocak Cumartesi")), m)
        yaz("#krtSema", "211"); m = metin("#krtSonuc"); kontrol("KRT 2-1-1", "2 Ocak" in m and "16 Ocak Cumartesi" in m and "29 Aralık" not in m, m)
        git("araclar"); yaz("#kzTarih", "2026-12-20"); m = metin("#kzSonuc"); kontrol("kızamık penceresi", "16 Aralık" in m and "25 Aralık" in m and "2 Aralık" in m and "13 Aralık" in m, m)
        yaz("#tmTarih", "2026-12-10"); m = metin("#tmSonuc"); kontrol("temaslı 21 gün", "31 Aralık" in m and "13 Aralık" in m, m)
        tik("[data-is=karsilastirornek]"); m = metin("#krSonuc"); kontrol("liste karşılaştırma", "2 / 4" in m and "HBYS'de var, karşıda yok: 2" in m and "karşıda var, hbys'de yok: 1".lower() in m.lower() and "SYS1009" in m, m)
        # 7) sinyal: bağımsız yeniden hesap
        r = t.js("(()=>{const v=__REHBER.seri.v.slice(),n=v.length,o=[];for(const s of [2,8,14,20,30,40]){v[n-1]=s;o.push([s,__REHBER.sinyaller(v,n-1)])}return {v:__REHBER.seri.v,o}})()")
        import statistics as st
        def bek(v):
            n = len(v) - 1; z = lambda k, a, b: (v[k] - st.mean(v[k + a:k + b + 1])) / max(st.stdev(v[k + a:k + b + 1]), .5); o = []
            if z(n, -7, -1) > 3: o.append("C1")
            if z(n, -9, -3) > 3: o.append("C2")
            if sum(max(0, z(k, -9, -3) - 1) for k in (n - 2, n - 1, n)) > 2 and v[n] > st.mean(v[n - 9:n - 2]): o.append("C3")
            p = [v[n - 7 * k] for k in range(1, 10)]
            if v[n] > st.mean(p) + 3 * max(st.stdev(p), 1): o.append("C4")
            return o
        kontrol("sinyal hesabı", all(bek(r["v"][:-1] + [s]) == o for s, o in r["o"]) and "C4" in r["o"][-1][1] and not r["o"][0][1], r["o"])
        kontrol("örnek grafikte C4", t.js("document.querySelectorAll('#panelGrafik circle').length") >= 1 and t.js("document.querySelectorAll('#ornekGrafik rect[rx]').length") >= 1)
        git("abe"); yaz("#sim2", "40"); kontrol("simülatör sonucu", "C4" in metin("#simSonuc"), metin("#simSonuc")); [yaz(f"#sim{k}", "6") for k in range(3)]; kontrol("simülatör sakin", "sinyal yok" in metin("#simSonuc"), metin("#simSonuc"))
        # 8) C4 yardımcısı: her yol bir sonuca varır
        A = t.js("""(()=>{const k=document.querySelector('#c4Yardimci'),son=new Set();let adim=0;const gez=(yol)=>{adim++;if(yol.length>8)throw 'uzun';[...Array(9)].forEach(()=>0);
      k.querySelector('[data-c4="b"]')&&k.querySelector('[data-c4="b"]').click();while(k.dataset.id!=='b')(k.querySelector('[data-c4geri]')||k.querySelector('[data-c4="b"]')).click();for(const i of yol)k.querySelectorAll('.secenekler button')[i].click();
      if(k.dataset.id[0]==='S'){son.add(k.dataset.id);return}const n=k.querySelectorAll('.secenekler button').length;for(let i=0;i<n;i++)gez([...yol,i])};gez([]);return [...son].sort()})()""")
        kontrol("C4 yolları", A == ["S1", "S2", "S3", "S4", "S5", "S6", "S7"], A)
        git("abe"); tik("#c4Yardimci button[data-c4not]"); kontrol("nota aktarım", len(t.js("document.querySelector('#nt_karar').value")) > 10); yaz("#nt_vaka", "19"); kontrol("not metni", "Vaka sayısı 19" in metin("#notCikti"))
        # 9) işaretler kalıcı, günlük sıfırlanır
        git("panel"); tik("#gunListe input"); kontrol("sayaç", metin("#gunSayac") == "1 / 9", metin("#gunSayac")); git("defter"); yaz("#notlarim", "GİZLİNOT-42"); yaz("#telTablo input[data-tel='0-2']", "0555-GIZLITEL")
        ac(); kontrol("işaret kalıcı", metin("#gunSayac") == "1 / 9"); kontrol("not kalıcı", t.js("document.querySelector('#notlarim').value") == "GİZLİNOT-42")
        t.js("(()=>{const d=JSON.parse(localStorage['izci-rehberi.v1']);d.isaret.g1='2020-01-01';localStorage['izci-rehberi.v1']=JSON.stringify(d)})()"); ac(); kontrol("ertesi gün sıfır", metin("#gunSayac") == "0 / 9")
        t.js("localStorage['izci-rehberi.v1']='{bozuk'"); ac(); kontrol("bozuk kayıtla açılır", metin("#gunSayac") == "0 / 9"); t.js("localStorage['izci-rehberi.v1']=JSON.stringify({isaret:null,tel:'x',yazi:9})"); ac(); kontrol("eksik kayıtla açılır", t.js("document.querySelectorAll('#telTablo tr').length") == 12)
        git("defter"); yaz("#notlarim", "GİZLİNOT-42"); yaz("#telTablo input[data-tel='0-2']", "0555-GIZLITEL")
        tik("[data-is=yedekal]"); p = indi(".json"); kontrol("yedek", p and "GİZLİNOT-42" in p.read_text(encoding="utf-8"))
        tik("[data-is=paylas]"); p = indi(".html"); s = p.read_text(encoding="utf-8") if p else ""; kontrol("paylaşım kopyası temiz", p and "GİZLİNOT" not in s and "GIZLITEL" not in s and len(s) > 200000, len(s))
        git("salgin"); tik("[data-is=linelist]"); c = indi(".csv"); kontrol("vaka listesi", c and c.read_bytes()[:3] == b"\xef\xbb\xbf" and len(c.read_text(encoding="utf-8-sig").splitlines()) == 31)
        # 10) sınav, sorunlar, olaylar
        git("sinav"); SV = t.js("SINAV"); kontrol("soru biçimi", len(SV) >= 60 and all(len(x) == 6 and len(x[1]) == 3 and len(set(x[1])) == 3 and 0 <= x[2] < 3 and x[3] and x[4] and x[5] for x in SV) and len({x[0] for x in SV}) == len(SV), len(SV))
        KN = list(dict.fromkeys(x[4] for x in SV)); sd = lambda: t.js("__REHBER.sinavDurum()")
        ONCE = "(n=>{const v=__REHBER.sinavDurum();for(let i=v.i;i<n;i++){document.querySelector(`#sinavAlan [data-sec='${SINAV[v.sira[i]][2]}']`).click();document.querySelector('#sinavAlan [data-sinav=ileri]').click()}})"
        v = sd(); kontrol("20 soruluk deneme her konudan", len(v["sira"]) == 20 == len(set(v["sira"])) and {SV[i][4] for i in v["sira"]} == set(KN), v["sira"])
        x = SV[v["sira"][0]]; tik(f"#sinavAlan [data-sec='{(x[2] + 1) % 3}']"); m = metin("#sinavAcik"); kontrol("yanlış yanıt açıklanır", "Yanlış." in m and "Bölümü oku" in m and t.js("document.querySelectorAll('#sinavAlan .dogru').length") == 1 == t.js("document.querySelectorAll('#sinavAlan .yanlis').length")); tik("#sinavAlan [data-sinav]"); t.js(ONCE + "(20)")
        m = metin("#sinavAlan"); kontrol("sonuç ve yanlış listesi", "19 / 20" in m and x[0] in m and "Yanlışlarımı yeniden sor" in m, m[:300]); kontrol("en iyi sonuç saklanır", t.js("JSON.parse(localStorage['izci-rehberi.v1']).sinav.deneme.d") == 19)
        tik("[data-sinav=yanlis]"); kontrol("yalnız yanlışlar", sd()["sira"] == [SV.index(x)]); t.js(ONCE + "(1)"); kontrol("tekrar en iyiyi bozmaz", "1 / 1" in metin("#sinavAlan") and t.js("JSON.parse(localStorage['izci-rehberi.v1']).sinav.deneme.n") == 20)
        for k in KN: t.js(f"document.querySelector('[data-svmod={q(k)}]').click()"); kontrol("konu " + k, sorted(sd()["sira"]) == [i for i, y in enumerate(SV) if y[4] == k])
        tik("[data-svmod=hepsi]"); t.js(ONCE + f"({len(SV)})"); kontrol("sınav tam puan", f"{len(SV)} / {len(SV)}" in metin("#sinavAlan") and "Hepsi doğru" in metin("#sinavAlan"), metin("#sinavAlan")); t.js("localStorage.clear()")
        git("sorunlar"); yaz("#sorunAra", "mükerrer"); n = t.js("[...document.querySelectorAll('#sorunListe details')].filter(d=>!d.hidden).length"); kontrol("sorun arama", 1 < n < 15, n); yaz("#sorunAra", "qqq"); kontrol("sorun boş durum", not t.js("document.querySelector('#sorunYok').hidden"))
        git("sorunlar/sahte-gecikme"); kontrol("sorun doğrudan açılır", t.js("document.querySelector('#sorun-sahte-gecikme').open&&!document.querySelector('#sorun-sahte-gecikme').hidden"))
        git("olaylar/o1"); [tik("#olay-o1 [data-olay]") for _ in range(7)]; kontrol("olay sonu", t.js("!document.querySelector('#olay-o1 .not').hidden"))
        git("gorev/ilce"); kontrol("ilçe sekmesi", t.js("document.querySelector('#gorev-ilce').offsetParent!==null"))
    if PARCA == 5:
        # 13) yönerge ve görevlendirme
        Y = t.js("[1,50,99,100,149,150,199,200,499,500,999,1000,9999].map(y=>{const o=__REHBER.yonHesap(y,'saglik',false);return [y,o.birim,o.enaz,o.yardimci]})")
        kontrol("yatak tablosu = m.5–6", Y == [[1, False, 1, "gerekirse"], [50, False, 1, "gerekirse"], [99, False, 1, "gerekirse"], [100, True, 1, "serbest"], [149, True, 1, "serbest"], [150, True, 1, "zorunlu"], [199, True, 1, "zorunlu"], [200, True, 2, "zorunlu"], [499, True, 2, "zorunlu"], [500, True, 3, "zorunlu"], [999, True, 3, "zorunlu"], [1000, True, 4, "zorunlu"], [9999, True, 4, "zorunlu"]], Y)
        kontrol("geçersiz yatak", t.js("[0,-5,2.5,10000,NaN].every(y=>__REHBER.yonHesap(y,'saglik',false)===null)"))
        S = t.js("['saglik','diger','hekim','idari'].map(m=>[50,300].map(y=>[false,true].map(e=>__REHBER.yonHesap(y,m,e).sen[0])))")
        kontrol("kim olabilir", S == [[["iyi", "kotu"], ["iyi", "kotu"]], [["iyi", "kotu"], ["iyi", "kotu"]], [["orta", "orta"], ["iyi", "iyi"]], [["orta", "orta"], ["orta", "orta"]]], S)
        B = [x.strip() for x in ",".join(t.js("__REHBER.YON_GOREV.flatMap(g=>g[1].map(m=>m[0]))")).split(",")]
        kontrol("28 bent", sorted(B) == sorted("a b c ç d e f g ğ h ı i j k l m n o ö p r s ş t u ü v y".split()), B)
        git("yonerge"); m = metin("#ynSonuc"); kontrol("araç 50 yatak", "Hastane sürveyans sorumlusu" in m and "1 sorumlu" in m and "m.5/2" in m, m); kontrol("50 yatakta satır", t.js("[...document.querySelectorAll('#ynYatakTablo tr')].findIndex(r=>r.classList.contains('secili'))") == 0)
        n50 = t.js("document.querySelectorAll('#ynDenetim input').length"); tik("#ynEkk"); kontrol("komite uyarısı", "verilemezsin" in metin("#ynSonuc")); tik("#ynEkk")
        yaz("#ynYatak", "620"); m = metin("#ynSonuc"); kontrol("araç 620 yatak", "En az 3 personel" in m and "Sürveyans birimi" in m, m); n620 = t.js("document.querySelectorAll('#ynDenetim input').length"); kontrol("liste yatağa göre", (n50, n620) == (14, 17), (n50, n620))
        kontrol("birim yazısı", t.js("__REHBER.belgeDuz('gorev').split('Birim personeli').length") == 4 and "sorumlu hekimi" in t.js("__REHBER.belgeDuz('gorev')")); yaz("#ynMeslek", "idari"); kontrol("komite sorusu gizlenir", t.js("document.querySelector('#ynEkkKap').hidden")); yaz("#ynYatak", ""); kontrol("boş yatak", "sayı olarak yaz" in metin("#ynSonuc")); yaz("#ynYatak", "50"); m = metin("#ynSonuc"); kontrol("memur", "Yardımcı personel olabilirsin" in m and "m.5/3" in m, m); yaz("#ynMeslek", "saglik")
        kontrol("denetim sıfır", metin("#ynSayac") == "0 / 14 uygun", metin("#ynSayac")); tik("#ynDenetim input[data-id=y8]"); kontrol("denetim işareti", metin("#ynSayac") == "1 / 14 uygun"); E = t.js("document.querySelector('#ynEksik').textContent"); kontrol("eksikler yazısı", "13. " in E and "14. " not in E and "Polikliniklere" not in E and "(m.8)" in E, E)
        # belgeler: on üçü de açılır, bilgiler yerleşir, zararlı metin çalışmaz
        ID = t.js("__REHBER.YON_BELGE.map(b=>b[0])"); kontrol("on üç belge", len(ID) == 13, ID); once = {i: t.js(f"__REHBER.belgeDuz('{i}').split('[').length") for i in ID}
        for k, v in (("kurum", "Örnek <img src=x onerror=__h.push('XSS')> Hastanesi"), ("ad", "A|B Deneme"), ("unvan", "Hemşire"), ("yad", "Yedek Deneme"), ("bashekim", "Uzm. Dr. Deneme"), ("hekim", "Dr. Danışman"), ("ilce", "Örnekilçe"), ("basla", "2027-01-04")): yaz(f"#ynAlan [data-yon={k}]", v)
        for i in ID:
            tik(f"#ynCip [data-belge={i}]"); m = metin("#ynKagit"); d = t.js(f"__REHBER.belgeDuz('{i}')"); kontrol(f"belge {i}", "TASLAK" in m and "Hastanesi" in m and "undefined" not in m + d and "NaN" not in m and d.count("[") + 1 < once[i] and not t.js("document.querySelectorAll('#ynKagit img').length") and t.js("[...document.querySelectorAll('#ynKagit table:not(.imza)')].every(x=>new Set([...x.rows].map(r=>r.cells.length)).size===1)"), (once[i], d[:400]))
        m = t.js("__REHBER.belgeDuz('gorev')"); kontrol("görev yazısı içeriği", all(x in m for x in ("04.01.2027", "A B Deneme", "Yedek Deneme", "madde 5", "m.5/4", "HASTANE SÜRVEYANS SORUMLUSU")), m)
        m = t.js("__REHBER.belgeDuz('nobet')"); kontrol("nöbet listesi = kartlar", all(h["ad"].split(" (")[0] in m for h in H if h["ihbar"] in (1, 4, 5)) and "Suçiçeği" not in m, m[:700])
        yaz("#telTablo input[data-tel='0-2']", "0555-DENEME"); kontrol("telefon defterden", "0555-DENEME" in t.js("__REHBER.belgeDuz('nobet')")); yaz("#telTablo input[data-tel='0-2']", "")
        tik("#ynCip [data-belge=talimat]"); tik("[data-is=ynword]"); w = indi(".doc"); ws = w.read_text(encoding="utf-8") if w else ""; kontrol("Word dosyası", "BULAŞICI HASTALIK SÜRVEYANSI TALİMATI" in ws and ws.rstrip().endswith("</html>") and "<img" not in ws, ws[:200])
        SAY = {}
        for i in ID:
            t.js(f"(()=>{{const b=document.querySelector('#bilgiNotu');b.innerHTML='<article class=\"belge\">'+__REHBER.belgeHtml('{i}')+'</article>';document.body.classList.add('notbas')}})()"); pdf = base64.b64decode(t.call("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True})["data"]); (CIK / f"belge-{i}.pdf").write_bytes(pdf); SAY[i] = len(re.findall(rb"/Type\s*/Page\b", pdf))
        kontrol("baskı sayfa sayısı", SAY["nobet"] <= 1 and SAY["gorev"] <= 1 and SAY["bildirim"] <= 1 and SAY["devir"] <= 1 and SAY["talimat"] <= 3 and SAY["rapor"] <= 2 and SAY["toplanti"] <= 1 and SAY["katilim"] <= 1 and all(SAY[x] <= 1 for x in ("tutanak", "sicaklik", "perizlem", "sevk", "gunluk")), SAY); t.js("document.body.classList.remove('notbas')")
        ac("%s" % HTML, "#/yonerge"); kontrol("yönerge kalıcı", t.js("document.querySelector('#ynAlan [data-yon=yad]').value") == "Yedek Deneme" and metin("#ynSayac") == "1 / 14 uygun", metin("#ynSayac"))
        git("defter"); tik("[data-is=paylas]"); p = indi(".html"); s = p.read_text(encoding="utf-8") if p else ""; kontrol("paylaşımda ad yok", p and "Yedek Deneme" not in s and "Örnekilçe" not in s and "yonerge-belgeler" in s); [x.unlink() for x in (CIK / "indir").iterdir()]
        git("listeler"); kontrol("beş liste", t.js("document.querySelectorAll('#listeAlan .kart').length") == 5); tik("#listeAlan input[data-id=b1]"); tik("#listeAlan input[data-id=c1]"); kontrol("dönem damgası", bool(re.fullmatch(r"\d{4}-(ilk|son)\|y\d{4}", t.js("(()=>{const i=JSON.parse(localStorage['izci-rehberi.v1']).isaret;return i.b1+'|'+i.c1})()"))))
        t.js("ara('görevlendirme yazısı')") if t.js("typeof ara") == "function" else None; kontrol("aramada belge", t.js("__REHBER.DIZIN.some(d=>d[2]==='yonerge/belgeler'&&d[0]==='Nöbet talimatı (duvara)')") and t.js("__REHBER.DIZIN.filter(d=>d[2].startsWith('yonerge')).length") > 40)
        git("sorunlar"); kontrol("görevlendirme sorunları", t.js("SORUNLAR.filter(s=>s.konu==='Görevlendirme').length") == 8 == t.js("document.querySelectorAll('#ynSorun li').length"))
        t.js("localStorage['izci-rehberi.v1']=JSON.stringify({yon:{yatak:'x',meslek:'yok',f:[]}})"); ac(); git("yonerge"); kontrol("bozuk yönerge kaydı", t.js("document.querySelector('#ynMeslek').value") == "saglik" and "sayı olarak yaz" in metin("#ynSonuc")); t.js("localStorage.clear()"); ac()
        kontrol("betik hatası yok (3)", t.js("JSON.stringify(window.__h)") == "[]", t.js("JSON.stringify(window.__h)"))
    if PARCA == 6:
        # 14) bildirim çizelgesi: süre, kümelenme, kayıt, rapor
        from datetime import datetime, timedelta
        Z = lambda d: d.strftime("%Y-%m-%dT%H:%M"); T0 = datetime(2026, 3, 1, 10, 0)
        r = t.js(f"{q([[h, Z(T0), Z(T0 + timedelta(minutes=m)) if m is not None else ''] for h, m in (('Suçiçeği', 0), ('Suçiçeği', 360), ('Suçiçeği', 361), ('Suçiçeği', 1440), ('Suçiçeği', 1441), ('Suçiçeği', -1), ('Kuduz riskli temas', 5000), ('Kronik hepatit B', 5000), ('Rotavirüs', 5000))])}.map(([h,t,b])=>__REHBER.czSure({{h,t,b}}).c)")
        kontrol("süre sınırları", r == ["iyi", "iyi", "yasal", "yasal", "gec", "hata", "disi", "disi", "disi"], r)
        r = t.js("[0,360,361,1440,1441].map(m=>__REHBER.czSure({h:'Suçiçeği',t:'2026-03-01T10:00',b:''},new Date(2026,2,1,10,m)).c)"); kontrol("bekleyenin süresi", r == ["bekler", "bekler", "yasal", "yasal", "gec"], r)
        K = lambda i, gun, h="Suçiçeği", yer="Örnek okul", s="acik", b=30: {"id": i, "t": Z(T0 + timedelta(days=gun)), "h": h, "tip": "Olası", "birim": "", "yer": yer, "b": Z(T0 + timedelta(days=gun, minutes=b)) if b is not None else "", "i": "", "f": "yok", "s": s, "n": ""}
        km = lambda l: [(x["h"], x["n"]) for x in t.js(f"__REHBER.czKume({q(l)}).map(k=>({{h:k.h,n:k.n}}))")]
        kontrol("kümelenme 21 gün", km([K(1, 0), K(2, 21)]) == [("Suçiçeği", 2)] and km([K(1, 0), K(2, 22)]) == [] and km([K(1, 0), K(2, 3, yer="Başka okul")]) == [] and km([K(1, 0), K(2, 3, s="hatali")]) == [] and km([K(1, 0), K(2, 3, yer=" ÖRNEK OKUL ")]) == [("Suçiçeği", 2)] and km([K(1, 0), K(2, 15), K(3, 30), K(4, 33)]) == [("Suçiçeği", 3)] and km([K(1, 0, h="Hepatit A"), K(2, 3)]) == [] and km([K(1, 0, yer=""), K(2, 3, yer="")]) == [])
        kontrol("resmî adlar", t.js("__REHBER.CZ_AD.length") == 80 and t.js("Object.entries(__REHBER.CZ_KART).every(([a,k])=>__REHBER.CZ_AD.includes(a)&&HASTALIKLAR.some(h=>h.id===k))") and t.js("HASTALIKLAR.every(h=>Object.values(__REHBER.CZ_KART).includes(h.id))"), t.js("__REHBER.CZ_AD.length"))
        git("cizelge/yeni"); dun = datetime.now() - timedelta(days=1); D0 = dun.replace(hour=10, minute=0)
        kayit = lambda: t.js("JSON.parse(localStorage['izci-rehberi.v1']||'{}').cz") or {"kayit": [], "olay": []}
        tik("#czKaydet"); kontrol("hastalık zorunlu", "Hastalığı seç" in metin("#czHata") and not kayit()["kayit"])
        yaz("#czF_h", "Kızamık"); kontrol("telefon uyarısı", "Önce telefon" in metin("#czIpucu") and t.js("document.querySelector('#czF_f').value") == "bekliyor", metin("#czIpucu"))
        yaz("#czF_t", Z(D0)); yaz("#czF_b", Z(D0 - timedelta(minutes=5))); tik("#czKaydet"); kontrol("bildirim tanıdan önce olamaz", "önce olamaz" in metin("#czHata")); yaz("#czF_b", Z(datetime.now() + timedelta(days=2))); tik("#czKaydet"); kontrol("ileri saat", "İleri" in metin("#czHata")); yaz("#czF_b", Z(D0 + timedelta(minutes=30)))
        for x in ("12345678901", "123 456 789 01", "123-456-78901"): yaz("#czF_n", "tc " + x); tik("#czKaydet"); kontrol("kimlik no reddi " + x, "11 haneli" in metin("#czHata") and not kayit()["kayit"], metin("#czHata"))
        yaz("#czF_n", "=1+1;\"x\""); yaz("#czF_birim", "<img src=x onerror=__h.push('XSS')>"); yaz("#czF_yer", "Gizliköy"); tik("#czKaydet"); m = metin("#czTablo")
        kontrol("kayıt eklenir", len(kayit()["kayit"]) == 1 and "Kızamık" in m and "30 dk" in m and "Zamanında" in m and "<img" in m and not t.js("document.querySelectorAll('#p-cizelge img').length"), m); kontrol("telefon notu eksik sayılır", t.js("document.querySelector('[data-czs=ihbar] b').textContent") == "1")
        yaz("#czF_h", "Suçiçeği"); yaz("#czF_t", Z(D0 - timedelta(days=1))); yaz("#czF_yer", "gizliköy"); t.js("document.querySelector('#czF_yer').focus()"); [t.call("Input.dispatchKeyEvent", {"type": k, "key": "Enter", "code": "Enter", "windowsVirtualKeyCode": 13, "text": "\r"}) for k in ("keyDown", "keyUp")]; time.sleep(.1); kontrol("Enter ile eklenir", len(kayit()["kayit"]) == 2)
        kontrol("bekleyen kırmızı", t.js("document.querySelector('[data-czs=bekleyen] b').textContent") == "1" and "Gitmedi" in metin("#czTablo")); git("panel"); m = metin("#pcDurum"); kontrol("panelde özet", "1\nbildirim bekliyor, 1 tanesi 24 saati geçti" in m.replace("\n\n", "\n"), m); git("cizelge")
        tik("[data-czi=git]"); kontrol("Gitti düğmesi", kayit()["kayit"][1]["b"][:10] == Z(datetime.now())[:10] and "24 saati geçti" in metin("#czTablo"))
        yaz("#czF_h", "Suçiçeği"); yaz("#czF_t", Z(D0)); yaz("#czF_yer", "Gizliköy"); tik("#czKaydet"); kontrol("kümelenme uyarısı", "Kümelenme olabilir: " in metin("#czKume") and "2 vaka" in metin("#czKume"), metin("#czKume"))
        tik("[data-czi=duz][data-id='1']"); kontrol("düzenlemeye açılır", "1 numaralı" in metin("#czBaslik") and t.js("document.querySelector('#czF_yer').value") == "Gizliköy"); yaz("#czF_s", "hatali"); tik("#czKaydet"); kontrol("düzenleme", len(kayit()["kayit"]) == 3 and kayit()["kayit"][0]["s"] == "hatali" and "1 hatalı" in metin("#czOzet"), metin("#czOzet"))
        yaz("#czsH", "Kızamık"); kontrol("hastalık süzgeci", t.js("document.querySelectorAll('#czTablo tbody tr').length") == 1); tik("[data-is=czcsv]"); c = indi(".csv"); L = c.read_text(encoding="utf-8-sig").splitlines() if c else []; kontrol("Excel dosyası", c.read_bytes()[:3] == b"\xef\xbb\xbf" and len(L) == 2 and "'=1+1" in L[1] and '""x""' in L[1] and L[1].count("Kızamık") == 1, L); yaz("#czsH", "")
        yaz("#czsS", "bekleyen"); kontrol("durum süzgeci", t.js("document.querySelectorAll('#czTablo tbody tr').length") == 1); yaz("#czsS", "")
        tik("[data-czi=sil][data-id='2']"); kontrol("silme sorar ve siler", len(kayit()["kayit"]) == 2 and any("2 numaralı" in x for x in t.js("window.__c")))
        yaz("#czO_m", "ABE, C4, 19 vaka"); yaz("#czO_s", "İlçe | arandı [x]"); tik("[data-is=czolay]"); kontrol("olay günlüğü", kayit()["olay"][0]["tur"] == "Sinyal" and "19 vaka" in metin("#czOlayTablo"))
        git("abe"); yaz("#nt_vaka", "23"); tik("[data-is=notcizelge]"); kontrol("ABE notundan günlüğe", len(kayit()["olay"]) == 2 and "23 vaka" in kayit()["olay"][1]["m"], kayit()["olay"])
        # altı aylık rapor: bağımsız sayım
        import random; random.seed(7); AD = ["Suçiçeği", "Kızamık", "Hepatit A", "Kuduz riskli temas", "Kronik hepatit B"]; V = []
        for i in range(1, 241):
            b0 = datetime(2026, 1, 1) + timedelta(minutes=random.randrange(364 * 1440)); g = random.choice([None, 5, 300, 360, 361, 1500]); V.append({"id": i, "t": Z(b0), "h": random.choice(AD), "tip": "Kesin", "birim": "", "yer": "", "b": Z(b0 + timedelta(minutes=g)) if g is not None else "", "i": "", "f": random.choice(["yok", "bekliyor", "tamam"]), "s": random.choice(["acik", "kapandi", "hatali", "mukerrer"]), "n": "", "_g": g})
        r = t.js(f"__REHBER.czRapor('2026-2',__REHBER.czTemiz({{kayit:{q(V)}}}))"); y2 = [k for k in V if int(k["t"][5:7]) > 6]; y1 = [k for k in V if int(k["t"][5:7]) <= 6]; gc = lambda l: [k for k in l if k["s"] in ("acik", "kapandi")]
        S = {a[1]: (int(a[2]), int(a[3])) for a in (x.split("|") for x in r["sayilar"])}; bek = {h: (sum(k["h"] == h for k in gc(y1)), sum(k["h"] == h for k in gc(y2))) for h in AD}; bek["Toplam"] = (len(gc(y1)), len(gc(y2))); kontrol("rapor sayıları", S == bek, (S, bek))
        g = [k for k in y2 if k["b"] and k["h"] in AD[:3]]; z = sum(k["_g"] <= 360 for k in g); o = f"%{z / len(g) * 100:.1f}".replace(".0", "").replace(".", ","); kontrol("rapor zamanındalık", f"|{o}|{len(g)} bildirimin {z} tanesi" in r["zaman"], (r["zaman"], o)); f = [k for k in gc(y2) if k["f"] != "yok"]; kontrol("rapor form oranı", f"Form gereken {len(f)} vakanın {sum(k['f'] == 'tamam' for k in f)} tanesi" in r["form"], r["form"])
        git("cizelge/rapor"); tik("[data-is=czrapor]"); time.sleep(.2); m = metin("#ynKagit"); d = t.js("__REHBER.belgeDuz('rapor')"); kontrol("rapor taslağı dolar", t.js("location.hash") == "#/yonerge/belgeler" and "19 vaka" in m and "İlçe arandı (x)" in m and "Suçiçeği" in m and "undefined" not in d and "NaN" not in d, m[:900])
        tablo = t.js("[...document.querySelectorAll('#ynKagit table:not(.imza)')].every(x=>new Set([...x.rows].map(r=>r.cells.length)).size===1)"); kontrol("rapor tabloları düzgün", tablo)
        # örnek veri kaydedilmez, kayıt bozuksa açılır, paylaşımda çıkmaz
        git("defter"); tik("[data-is=paylas]"); p = indi(".html"); s = p.read_text(encoding="utf-8") if p else ""; kontrol("paylaşımda çizelge yok", p and "izliköy" not in s and "cizelge-kayitlar" in s, len(s))
        once = t.js("localStorage['izci-rehberi.v1']"); t.js("localStorage.clear()"); ac(ek="#/cizelge"); tik("[data-is=czornek]"); kontrol("örnek görünür", t.js("document.querySelectorAll('#czTablo tbody tr').length") == 10 and "Örnek veri görüyorsun" in metin("#czOrnekNot") and t.js("document.querySelector('#czForm').hidden") and "Örnek ilkokulu" in metin("#czKume"), metin("#czKume")); foto("cizelge-ornek", True)
        git("cizelge/rapor"); tik("[data-is=czrapor]"); kontrol("örnekten rapor olmaz", "örneği kapat" in metin("#bildiri") and "Örnek ilkokulu" not in (t.js("localStorage['izci-rehberi.v1']||''"))); tik("[data-is=czornekkapat]"); kontrol("örnek kapanır", "Çizelge boş" in metin("#czTablo"))
        t.js("localStorage['izci-rehberi.v1']=JSON.stringify({cz:{kayit:[null,5,{t:'x',h:'Kızamık'},{t:'2026-05-01T10:00',h:'Yok böyle'},{id:'a',t:'2026-05-01T10:00',h:'Kızamık',tip:9,birim:{},s:'?'}],olay:'x',donem:7},sinav:[1],menu:'x'})"); ac(ek="#/cizelge"); yaz("#czsD", "hepsi"); kontrol("bozuk çizelge kaydı", t.js("document.querySelectorAll('#czTablo tbody tr').length") == 1 and "undefined" not in metin("#p-cizelge")); t.js("localStorage.clear()"); ac()
        # 15) rapor alıştırması: bağımsız sayım
        from collections import Counter; ALAN = {"Hastalık": "h", "İlçe": "ilce", "Mahalle": "mah", "Vaka tipi": "tip", "Klinik/Birim": "birim", "Cinsiyet": "cins", "Yaş grubu": "yas", "Kurum basamağı": "bas", "Tarihe ait yıl": "yil", "Tarihe ait ay": "ay", "Hafta Numarası": "hafta", "Sebep Olan Hayvan": "hayvan", "Profilaksi Durumu": "prof"}; hata = []
        TR = t.js("__REHBER.RP_TARIF.map(x=>x[3])") + [{"z": "Bu Yıl", "h": "Hepsi", "satir": ["Hastalık", "Yaş grubu"], "sutun": ["Vaka tipi", "Cinsiyet"]}, {"z": "Tüm Data", "h": "ABE", "satir": [], "sutun": ["Klinik/Birim"]}]
        for a in TR:
            l = t.js(f"__REHBER.rpSuz({q(a['z'])},{q(a['h'])})"); o = t.js(f"__REHBER.rpHesap(__REHBER.rpSuz({q(a['z'])},{q(a['h'])}),{q(a['satir'])},{q(a['sutun'])})"); c = Counter((tuple(k[ALAN[x]] for x in a["satir"]), tuple(k[ALAN[x]] for x in a["sutun"])) for k in l)
            g = {(tuple(sx), tuple(kx)): v for sx, mx in zip(o["S"], o["M"]) for kx, v in zip(o["K"], mx) if v}
            if g != dict(c) or o["toplam"] != len(l) or sum(o["satirT"]) != len(l) or sum(o["sutunT"]) != len(l) or not l: hata.append((a["h"], len(l), o["toplam"]))
        kontrol("alıştırma tablosu = bağımsız sayım", not hata and len(TR) == 8, hata)
        git("raporlar/deneme"); yaz("#rpZaman", "Bugün"); kontrol("Tamam'a basmadan değişmez", "Tamam'a bas" in metin("#rpUyari") and "Suçiçeği, Bu Yıl" in metin("#rpOzet")); tik("[data-rptamam]"); kontrol("Bugün boş döner", "Sonuç boş" in metin("#rpSonuc") and not metin("#rpUyari")); yaz("#rpZaman", "Bu Yıl"); yaz("#rpHastalik", "Kuduz Riskli Temas"); kontrol("kuduza özel düğmeler", t.js("!!document.querySelector('[data-rpb=\"Sebep Olan Hayvan\"]')")); yaz("#rpTur", "2"); tik("[data-rptamam]"); m = metin("#rpSonuc"); kontrol("hazır tablo", "Erkek" in m and "0–4" in m and "Toplam Vaka Sayısı" in m, m[:200])
        tik("[data-rpt='satir|Yaş grubu']"); kontrol("sütuna taşıma", t.js("document.querySelectorAll('#rpYerlesim>div')[0].textContent.includes('Boş')") and "Tümü" in metin("#rpSonuc")); yaz("#rpHastalik", "Suçiçeği"); kontrol("özel düğme kaybolur", not t.js("!!document.querySelector('[data-rpb=\"Sebep Olan Hayvan\"]')"))
        for i in range(6): t.js(f"document.querySelector('[data-is=rptarif][data-i=\"{i}\"]').click()"); kontrol(f"tarif {i + 1}", t.js("document.querySelectorAll('#rpSonuc tbody tr').length") > 2 and "undefined" not in metin("#rpSonuc"))
        for i, (h, a) in enumerate((("Suçiçeği", "ay"), ("Kronik Hepatit B", "yas"), ("Kuduz Riskli Temas", "hayvan"))): bek = Counter(k[a] for k in t.js(f"__REHBER.rpSuz('Bu Yıl',{q(h)})")).most_common(2); c = t.js(f"__REHBER.rpCevap({i})"); t.js(f"document.querySelector('[data-is=rpcevap][data-i=\"{i}\"]').click()"); kontrol(f"soru cevabı {i + 1}", c[0] in metin(f"#rpC{i}") and c == list(bek[0]) and bek[0][1] > bek[1][1], (c, bek))
        kontrol("betik hatası yok (6)", t.js("JSON.stringify(window.__h)") == "[]", t.js("JSON.stringify(window.__h)"))
    if PARCA == 7:
        # 16) hekim sunumu
        t.js("window.print=()=>{window.__bas=(window.__bas||0)+1}")
        def bas(ad): p = base64.b64decode(t.call("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True, "paperWidth": 8.27, "paperHeight": 11.69})["data"]); (CIK / f"{ad}.pdf").write_bytes(p); k = [tuple(round(float(x)) for x in b.split()[2:]) for b in re.findall(rb"/MediaBox\s*\[([^\]]+)\]", p)]; return len(re.findall(rb"/Type\s*/Page\b", p)), sorted(set(k))
        def tus(k, kod=0): [t.call("Input.dispatchKeyEvent", {"type": x, "key": k, "code": k, "windowsVirtualKeyCode": kod}) for x in ("keyDown", "keyUp")]; time.sleep(.06)
        SI = lambda: metin("#snSayac"); kontrol("sunum 10 dakika", t.js("__REHBER.SN.length") == 14 and abs(t.js("__REHBER.SN.reduce((a,s)=>a+s.dk,0)") - 10) < .01, t.js("__REHBER.SN.reduce((a,s)=>a+s.dk,0)"))
        TASMA = "[...document.querySelectorAll('KAP .snic')].map((e,i)=>{const r=e.getBoundingClientRect(),k=[...e.querySelectorAll('*')].filter(x=>{const b=x.getBoundingClientRect();return b.width&&(b.bottom>r.bottom+1||b.right>r.right+1)}).slice(0,2).map(x=>x.tagName+' '+x.textContent.slice(0,20)),a=e.querySelector('.snalt'),o=a&&a.previousElementSibling;return [i,k,!!(o&&o.getBoundingClientRect().bottom>a.getBoundingClientRect().top+1)]}).filter(x=>x[1].length||x[2])"
        git("sunum"); kontrol("liste 14 slayt", t.js("document.querySelectorAll('#snListe>button').length") == 14 and not t.js("document.querySelectorAll('#snListe button button').length")); r = t.js(TASMA.replace("KAP", "#snListe")); kontrol("slaytta taşma yok (küçük)", not r, r)
        t.js("document.querySelector('#snSahne').focus()"); tus("ArrowRight", 39); tus("ArrowRight", 39); kontrol("ok tuşu", SI() == "3 / 14", SI()); tus("ArrowLeft", 37); tus("End", 35); kontrol("son slayt", SI() == "14 / 14" and t.js("document.querySelector('[data-sn=\"1\"]').disabled")); tus("ArrowRight", 39); kontrol("sondan taşmaz", SI() == "14 / 14"); tus("Home", 36); kontrol("başa döner", SI() == "1 / 14")
        for i in range(14): t.js(f"document.querySelectorAll('#snListe>button')[{i}].click()"); r = t.js(TASMA.replace("KAP", "#snSlayt")); kontrol(f"slayt {i + 1}", not r and SI() == f"{i + 1} / 14" and len(metin("#snNot")) > 60, r)
        tik("#snListe>button", 12); tik("#snSlayt [data-sncevap='1']"); kontrol("cevap açılır", t.js("getComputedStyle(document.querySelectorAll('#snSlayt em')[1]).visibility") == "visible" and t.js("getComputedStyle(document.querySelectorAll('#snSlayt em')[0]).visibility") == "hidden")
        tik("[data-is=snac]"); time.sleep(.5); r = t.js("(()=>{const s=document.querySelector('#snSlayt').getBoundingClientRect();return [document.querySelector('#snSahne').classList.contains('tam'),getComputedStyle(document.querySelector('#snSahne')).position,s.width,s.height,s.bottom<=innerHeight,Math.abs(s.width/s.height-16/9)<.02,innerWidth,innerHeight]})()"); kontrol("tam ekran", r[0] and r[1] == "fixed" and r[4] and r[5] and r[2] > .85 * r[6], r); foto("sunum-tam")
        kontrol("süre işler", re.fullmatch(r"00\.0\d", metin("#snSure") or ""), metin("#snSure")); tus("n", 78); kontrol("not tuşu", t.js("document.querySelector('#snNot').offsetParent!==null||getComputedStyle(document.querySelector('#snNot')).display==='block'")); foto("sunum-not"); tus("Escape", 27); time.sleep(.3); kontrol("Esc kapatır", not t.js("document.querySelector('#snSahne').classList.contains('tam')||document.body.classList.contains('sunumda')"))
        tik("[data-is=snpdf]"); r = bas("slaytlar"); kontrol("slayt PDF", r == (14, [(960, 540)]), r); kontrol("baskı sonrası sayfa döner", not t.js("document.body.classList.contains('baskida')")); tik("[data-is=snnotpdf]"); r = bas("notlar"); kontrol("not baskısı", r[0] <= 3, r); tik("[data-is=snliste]"); time.sleep(.1); kontrol("katılım listesi", "Eğitim" in metin("#ynKagit") and t.js("document.querySelectorAll('#ynKagit table')[0].rows.length") >= 10 or "KATILIM" in metin("#ynKagit").upper(), metin("#ynKagit")[:200])
        # 17) duvar kartları: boş ve uzun bilgilerle tek sayfaya sığar
        SIG = "[...document.querySelectorAll('#baski .poster')].map(p=>{const g=p.querySelector('.pgovde'),r=p.getBoundingClientRect(),y=[...p.querySelectorAll('*')].some(x=>{const b=x.getBoundingClientRect();return b.width&&(b.right>r.right+1||b.bottom>r.bottom+1)}),k=[...g.children].map(x=>x.getBoundingClientRect());return [g.scrollHeight<=g.clientHeight+1,!y,k.every((a,i)=>!i||a.top>=k[i-1].bottom-1),k[k.length-1].bottom<=p.querySelector('footer').getBoundingClientRect().top+1]})"
        for ad in ("boş", "dolu"):
            if ad == "dolu":
                git("yonerge/belgeler"); [yaz(f"#ynAlan [data-yon={k}]", v) for k, v in (("kurum", "Uzun Adlı Örnekilçe Devlet Hastanesi <b>x</b>"), ("ad", "Örnek Uzunsoyadlıoğlu"), ("yad", "Yedek Uzunsoyadlıoğlu"), ("bashekim", "Uzm. Dr. Örnek Uzunsoyadlıoğlu"), ("adtel", "0555 000 00 01"), ("yadtel", "0555 000 00 02"))]; git("defter")
                TB = t.js("[...document.querySelectorAll('#telTablo tr')].map((r,i)=>[i,r.querySelector('input').value||r.textContent])"); sat = {a: next((i for i, x in TB if a in x), None) for a in ("İlçe Sağlık / TSM bulaşıcı", "mesai dışı / nöbetçi")}; kontrol("telefon satırları var", None not in sat.values(), TB); yaz(f"#telTablo input[data-tel='{sat['İlçe Sağlık / TSM bulaşıcı']}-2']", "0400 000 00 11"); yaz(f"#telTablo input[data-tel='{sat['mesai dışı / nöbetçi']}-2']", "0400 000 00 22")
            git("duvar"); kontrol(f"kart uyarısı {ad}", ("Boş kalan" in metin("#dvEksik")) == (ad == "boş"), metin("#dvEksik"))
            for p in t.js("__REHBER.DV.map(p=>p.id)"): git("duvar/" + p); kontrol(f"kart {p} {ad}", t.js("document.querySelectorAll('#dvOn .poster').length") == 1 and "undefined" not in metin("#dvOn") and "[" not in metin("#dvOn") and (ad == "boş" or "0400 000 00 11" in metin("#dvOn") and "0555 000 00 01" in metin("#dvOn")), metin("#dvOn")[-300:])
            tik("[data-is=dvhepsi]"); r = bas("kartlar-" + ad); kontrol(f"sekiz kart sekiz sayfa {ad}", r == (8, [(595, 842)]), r)
            t.js("document.querySelector('#baski').style.cssText='display:block;width:733px;position:absolute;left:0;top:0;visibility:hidden'"); r = t.js(SIG); t.js("document.querySelector('#baski').style.cssText=''"); kontrol(f"kart içeriği sığar {ad}", len(r) == 8 and all(all(x) for x in r), r)
        tik("[data-is=dvyazdir]"); r = bas("tek-kart"); kontrol("tek kart", r[0] == 1, r); git("sunum"); t.js("document.querySelectorAll('#snListe>button')[13].click()"); m = metin("#snSlayt"); kontrol("numaralar slaytta", all(x in m for x in ("0555 000 00 01", "0555 000 00 02", "0400 000 00 11", "0400 000 00 22", "Örnek Uzunsoyadlıoğlu")) and "[" not in m, m); r = t.js(TASMA.replace("KAP", "#snListe")); kontrol("dolu bilgilerle taşma yok", not r, r); kontrol("adda HTML çalışmaz", not t.js("document.querySelectorAll('.slayt small b,.ponay b').length"))
        git("cizelge"); tik("[data-is=czbos]"); r = bas("bos-cizelge"); kontrol("boş çizelge yatay tek sayfa", r == (1, [(842, 595)]), r)
        # 18) menü ve sayfa içi gezinti
        git("panel"); n = t.js("document.querySelectorAll('.mgrup>button').length"); tik(".mgrup>button", 3); kontrol("grup kapanır", n == 7 and not t.js("document.querySelector('#yan a[data-git=temel]').offsetParent")); ac(); kontrol("kapalı grup hatırlanır", not t.js("document.querySelector('#yan a[data-git=temel]').offsetParent")); git("temel"); kontrol("açılan sayfanın grubu görünür", t.js("!!document.querySelector('#yan a[data-git=temel]').offsetParent"))
        git("raporlar"); git("raporlar/hata"); time.sleep(.3); r = t.js("[document.querySelector('#p-raporlar .bolumler .acik').textContent,document.querySelector('#raporlar-hata').getBoundingClientRect().top,document.querySelector('#p-raporlar .bolumler').getBoundingClientRect().bottom]"); kontrol("bulunduğun bölüm işaretli", r[0] == "Takılınca" and r[1] > 30, r); kontrol("bölüm bağlantıları", t.js("[...document.querySelectorAll('.icli>.bolumler a')].every(a=>document.getElementById(a.dataset.h))") and t.js("document.querySelectorAll('.icli').length") > 12, t.js("document.querySelectorAll('.icli').length"))
        boyut(1920, 1000); hata = []
        for s in SAYFALAR:
            git(s); r = t.js("(()=>{const n=document.querySelector('.sayfa.acik .bolumler'),s=document.querySelector('.sayfa.acik').getBoundingClientRect();return [document.documentElement.scrollWidth-innerWidth,n&&n.offsetWidth?n.getBoundingClientRect().left-s.right:99,n&&n.offsetWidth?innerWidth-n.getBoundingClientRect().right:99]})()"); hata += [(s, r)] if r[0] > 0 or r[1] < 10 or r[2] < 0 else []
        kontrol("geniş ekranda sütun üst üste binmez", not hata, hata); git("hastaliklar/hepatitbk"); foto("genis-hepatitbk"); boyut(1510, 800); git("raporlar"); r = t.js("document.querySelector('.sayfa.acik .bolumler').getBoundingClientRect().left-document.querySelector('.sayfa.acik').getBoundingClientRect().right"); kontrol("1510 px", r >= 10, r); boyut(1366, 768)
        kontrol("betik hatası yok (7)", t.js("JSON.stringify(window.__h)") == "[]", t.js("JSON.stringify(window.__h)"))
    if PARCA == 8:
        # 20) örnek tablosu: bütünlük, metin ile saat uyumu, yetişir mi hesabı
        import math, random
        from datetime import datetime, timedelta
        Z = lambda d: d.strftime("%Y-%m-%dT%H:%M"); BU = datetime.now().replace(second=0, microsecond=0); RH = lambda x: t.js("__REHBER." + x); KD = lambda k: (t.js("JSON.parse(localStorage['izci-rehberi.v1']||'{}')") or {}).get(k)
        NM = RH("NM"); NY = RH("NM_YOK"); kontrol("her kart tabloda", {n["id"] for n in NM} | set(NY) == {h["id"] for h in H} and not {n["id"] for n in NM} & set(NY) and len(NM) == 28, len(NM))
        hata = []
        for n in NM:
            if not all(n.get(a) for a in ("yer", "form", "sonuc", "b", "o")): hata.append((n["id"], "alan"))
            for o in n["o"]:
                m = re.search(r"en geç (\d+) saat|(\d+) saatten önce", o[4]); g = re.search(r"en (?:geç|çok) (\d+) gün", o[4]); bek = int(m[1] or m[2]) if m else int(g[1]) * 24 if g else 0
                if len(o) != 8 or o[7] not in ("soguk", "oda", "yasak", "donuk", "sor") or not all(o[:5]): hata.append((n["id"], o[0], "biçim"))
                if o[5] != bek or bool(o[5]) != bool(o[6]) and o[7] != "sor": hata.append((n["id"], o[0], o[5], bek, o[6]))
                if o[7] == "soguk" and not re.search(r"\+[24]", o[4]) or o[7] in ("oda", "yasak") and "oda ısısı" not in o[4].replace("O", "o"): hata.append((n["id"], o[0], o[7], o[4]))
        kontrol("saat ve ısı metinle uyuşur", not hata, hata)
        random.seed(5); hata = []
        for _ in range(120):
            a = datetime(2027, 1, 4) + timedelta(minutes=random.randrange(0, 60 * 24 * 21)); c = a + timedelta(minutes=random.randrange(0, 60 * 40)); y = random.choice([0, 1.5, 6, 12, 24, 30]); sa = random.choice([0, 24, 48, 72]); v = c + timedelta(hours=y)
            r = t.js(f"(r=>[r.yetisir,r.pay,r.kapali])(__REHBER.nmYol({sa},new Date({q(Z(a))}),new Date({q(Z(c))}),{y}))"); pay = (a + timedelta(hours=sa) - v).total_seconds() / 3600
            if r[0] != (pay >= 0 if sa else None) or sa and abs(r[1] - pay) > .001 or r[2] != (v.weekday() >= 5 or v.hour * 60 + v.minute > 960 or v.hour < 8): hata.append((Z(a), Z(c), y, sa, r, pay))
        kontrol("yetişir mi hesabı (120 deneme)", not hata, hata[:3])
        git("numune/bogmaca"); kontrol("adresten hastalık seçilir", t.js("document.querySelector('#nmH').value") == "bogmaca" and "geniz sürüntüsü" in metin("#nmSonuc")); yaz("#nmT", "2027-01-05T09:00"); yaz("#nmC", "2027-01-05T12:00"); yaz("#nmY", "10"); m = metin("#nmSonuc"); kontrol("yetişir", "Yetişir" in m and "7 Ocak, 09.00" in m and "Mesai dışına" in m, m[:300])
        yaz("#nmY", "60"); kontrol("yetişmez", "Yetişmez" in metin("#nmSonuc") and "15 saat geç" in metin("#nmSonuc") and "Yeni örnek al" in metin("#nmSonuc"), metin("#nmSonuc")[:200]); yaz("#nmC", "2027-01-08T12:00"); yaz("#nmY", "24"); kontrol("hafta sonu uyarısı", "Hafta sonuna" in metin("#nmSonuc")); yaz("#nmC", "2027-01-04T12:00"); kontrol("çıkış alımdan önce olamaz", "önce olamaz" in metin("#nmSonuc")); yaz("#nmY", ""); kontrol("boş yol süresi", "yol süresini yaz" in metin("#nmSonuc"))
        yaz("#nmH", "kkka"); yaz("#nmY", "12"); yaz("#nmC", "2027-01-05T12:00"); kontrol("önce telefon uyarısı", "Önce telefon" in metin("#nmSonuc") and "UN 2814" in metin("#nmSonuc"))
        n = sum(len(x["o"]) for x in NM); kontrol("tablo satırı", t.js("document.querySelectorAll('#nmTablo tr').length") == n and f"{n} örnek" in metin("#nmSayac")); tik("[data-nmisi=yasak]"); y = sum(o[7] == "yasak" for x in NM for o in x["o"]); kontrol("ısı süzgeci", t.js("document.querySelectorAll('#nmTablo tr').length") == y >= 3 and "Beyin omurilik" in metin("#nmTablo")); tik("[data-nmisi='']"); yaz("#nmAra", "cary"); kontrol("tablo araması", "Kolera" in metin("#nmTablo") and "Kızamık" not in metin("#nmTablo")); yaz("#nmAra", "")
        t.js("document.querySelectorAll('#pakListe input').forEach(x=>x.click())"); kontrol("paket listesi", "Dokuzu da" in metin("#bildiri") and t.js("document.querySelectorAll('#pakListe input:checked').length") == 9); tik("[data-is=paktemiz]"); kontrol("paket listesi temizlenir", t.js("document.querySelectorAll('#pakListe input:checked').length") == 0)
        # 21) örnek takibi: durum sınırları ve uçtan uca akış
        T0 = datetime(2027, 1, 4, 9, 0); D8 = lambda k, sa: t.js(f"(d=>[d.a,d.c,d.g])(__REHBER.nuDurum({q({'id': 1, 'cz': 0, 'h': 'Kızamık', 'o': '', 'p': '', 'y': '', 'u': '', 's': '', 'sn': '', 'v': 0, 'b': 3, 'sa': 48, 't': Z(T0), **k})},new Date({q(Z(T0 + timedelta(hours=sa)))})))")
        kontrol("takip sınırları", [D8({}, 20), D8({}, 25), D8({}, 48), D8({"p": Z(T0)}, 10), D8({"y": Z(T0)}, 48), D8({"y": Z(T0)}, 49), D8({"y": Z(T0), "sa": 0}, 72), D8({"y": Z(T0), "sa": 0}, 73), D8({"sa": 0}, 24), D8({"sa": 0}, 25), D8({"u": Z(T0)}, 95), D8({"u": Z(T0)}, 96), D8({"sn": "poz", "s": Z(T0)}, 1), D8({"sn": "neg", "s": Z(T0), "v": 1}, 999)] == [[0, "bekler", 0], [0, "yasal", 0], [0, "gec", 1], [1, "bekler", 0], [2, "bekler", 0], [2, "gec", 1], [2, "bekler", 0], [2, "gec", 1], [0, "bekler", 0], [0, "gec", 1], [3, "bekler", 0], [3, "gec", 1], [4, "gec", 0], [5, "iyi", 0]])
        git("cizelge/yeni"); yaz("#czF_h", "Kızamık"); yaz("#czF_t", Z(BU - timedelta(hours=5))); yaz("#czF_tip", "Şüpheli"); yaz("#czF_i", Z(BU - timedelta(hours=5))); tik("#czKaydet"); tik("[data-czi=ornek]"); time.sleep(.15)
        kontrol("çizelgeden örneğe", t.js("location.hash") == "#/takip/yeni" and t.js("document.querySelector('#nuF_cz').value") == "1" and t.js("document.querySelector('#nuF_h').value") == "Kızamık" and t.js("document.querySelector('#nuF_o').value") == "Kan (serum)" and t.js("document.querySelector('#nuF_b').value") == "3", t.js("[location.hash,...['cz','h','o','b'].map(a=>document.querySelector('#nuF_'+a).value)]"))
        yaz("#nuF_t", Z(BU + timedelta(days=1))); tik("#nuKaydet"); kontrol("ileri alınma saati", "İleri" in metin("#nuHata")); yaz("#nuF_t", Z(BU - timedelta(hours=4)))
        for a in ("n", "kod", "lab"): yaz("#nuF_" + a, "123 456 789 01"); tik("#nuKaydet"); kontrol(f"takipte kimlik no reddi {a}", "11 haneli" in metin("#nuHata") and not (KD("nu") or {}).get("kayit"), metin("#nuHata")); yaz("#nuF_" + a, "")
        yaz("#nuF_lab", "<img src=x onerror=__h.push('XSS')>"); yaz("#nuF_kod", "=1+1"); yaz("#nuF_n", "gizlinotum"); tik("#nuKaydet"); m = metin("#nuTablo"); kontrol("örnek eklenir", "Yola çıkacak" in m and re.search("4[34] sa kaldı", m) and "çizelge 1" in m and "<img" in m and not t.js("document.querySelectorAll('#nuTablo img').length"), m)
        for i, b in (("p", "Paketlendi"), ("y", "Yola çıktı"), ("u", "Ulaştı")): kontrol(f"sıradaki düğme {b}", b in metin("#nuTablo .islem")); tik(f"[data-nui={i}]")
        kontrol("aşama saatleri yazılır", all(KD("nu")["kayit"][0][a] for a in "tpyu") and "Sonuç bekleniyor" in metin("#nuTablo")); git("cizelge"); kontrol("çizelgede örnek durumu", "Örnek: sonuç bekleniyor" in metin("#czTablo") and not t.js("document.querySelectorAll('[data-czi=ornek]').length"), metin("#czTablo")); git("takip")
        tik("[data-nui=poz]"); kontrol("pozitif uyarısı", "Pozitif: Kızamık" in metin("#nuUyari") and t.js("document.querySelector('#nuUyari a').getAttribute('href')") == "#/pozitif/kizamik" and KD("cz")["kayit"][0]["tip"] == "Şüpheli"); git("panel"); kontrol("panelde örnek", "1\nörnek ilgi bekliyor" in metin("#pcDurum"), metin("#pcDurum")); git("takip"); tik("[data-nui=v]"); kontrol("sonuç çizelgeye geçer", KD("cz")["kayit"][0]["tip"] == "Kesin" and KD("nu")["kayit"][0]["v"] == 1 and "Bitti" in metin("#nuTablo") and not metin("#nuUyari"))
        tik("[data-nui=duz]"); yaz("#nuF_y", Z(BU - timedelta(days=2))); tik("#nuKaydet"); kontrol("aşama sırası denetimi", "önceki aşamadan önce" in metin("#nuHata"), metin("#nuHata")); tik("#nuVazgec")
        [x.unlink() for x in (CIK / "indir").iterdir()]; tik("[data-is=nucsv]"); c = indi(".csv"); L = c.read_text(encoding="utf-8-sig").splitlines() if c else []; kontrol("takip CSV", len(L) == 2 and "'=1+1" in L[1] and "Pozitif;Evet" in L[1], L)
        r = RH("nuRapor(new Date().getFullYear()+'-'+(new Date().getMonth()<6?1:2))"); kontrol("rapora örnek satırı", "|1|Reddedilen 0" in r and "Ortalama sonuç süresi" in r, r); ac(ek="#/takip"); kontrol("takip kalıcı", "gizlinotum" in metin("#nuTablo"))
        git("cizelge"); tik("[data-czi=sil]"); kontrol("vaka silinince bağ kopar", KD("nu")["kayit"][0]["cz"] == 0 and not KD("cz")["kayit"]); git("takip"); once = q(KD("nu")); tik("[data-nui=sil]"); tik("[data-is=nuornek]"); m = metin("#nuTablo"); kontrol("örnek veri kaydedilmez", all(x in m for x in ("Sonuç 4 gün gecikti", "Reddedildi", "Pozitif", "Bitti", "Yolda")) and not KD("nu")["kayit"] and t.js("document.querySelector('#nuForm').hidden"), m); foto("takip-ornek", True); tik("[data-is=nuornekkapat]")
        git("numune/abe"); yaz("#nmO", "1"); tik("[data-is=nmtakip]"); time.sleep(.15); kontrol("tablodan takibe", t.js("document.querySelector('#nuF_h').value") == "Akut gastroenterit" and t.js("document.querySelector('#nuF_o').value") == "Dışkı, virüs için", t.js("document.querySelector('#nuF_o').value")); t.js("document.querySelector('#nuF_t').value=''"); tik("[data-nusimdi]"); kontrol("Şimdi düğmesi", t.js("document.querySelector('#nuF_t').value.length") == 16); tik("#nuKaydet"); kontrol("süre örnekten gelir", KD("nu")["kayit"][0]["sa"] == 48)
        # 22) pozitif sonuç zinciri
        PZ = RH("PZ"); kontrol("pozitif zinciri verisi", len(PZ) == 21 and all(p[1] in (1, 2) and p[2] and p[3] for p in PZ)); ih = {h["id"]: h["ihbar"] for h in H}; kontrol("telefon hızı ihbarla uyumlu", {p[0] for p in PZ if p[1] == 1} >= {h for h, i in ih.items() if i == 1 and h in {p[0] for p in PZ}} and {p[0] for p in PZ if p[1] == 1 and ih[p[0]] != 1} <= {"kkka", "sarbon", "mpox", "tifo", "botulismus", "sitma", "kuduz", "difteri", "polio", "kolera"}, [(p[0], p[1], ih[p[0]]) for p in PZ if (p[1] == 1) != (ih[p[0]] == 1)])
        git("pozitif/kkka"); kontrol("adresten sonuç", "Kırım Kongo kanamalı ateşi pozitif" in metin("#pzAlan") and "0 / 7" in metin("#pzAlan")); tik("[data-is=pzgunluk]"); kontrol("boş kayıt eklenmez", "en az bir adımda" in metin("#pzHata"))
        yaz("[data-pzk=lab]", "Nöbetçi hekim"); tik("[data-pzs=lab]"); tik("[data-pzs=ilce]"); kontrol("saat yazılır", "2 / 7" in metin("#pzAlan") and re.search(r"\d\d\.\d\d, geri al", metin("#pzAlan"))); yaz("[data-pzk=ilce]", "12345678901"); kontrol("zincirde kimlik no reddi", "11 haneli" in metin("#pzHata") and "12345678901" not in q(KD("pz"))); tik("[data-is=pzgunluk]"); o = KD("cz")["olay"]; kontrol("günlüğe geçer", len(o) == 1 and o[0]["tur"] == "Pozitif sonuç" and "Nöbetçi hekim" in o[0]["s"] and "Kırım" in o[0]["m"], o)
        ac(ek="#/pozitif/kkka"); kontrol("zincir kalıcı", "2 / 7" in metin("#pzAlan")); tik("[data-pz=tb]"); kontrol("başka hastalıkta boş başlar", "0 / 7" in metin("#pzAlan") and "Aynı gün" in metin("#pzAlan")); r = t.js("JSON.stringify(__REHBER.czRapor(new Date().getFullYear()+'-'+(new Date().getMonth()<6?1:2)))"); kontrol("raporda pozitif arama", "Kırım Kongo kanamalı ateşi pozitif. Aramalar" in r, r)
        # 23) izolasyon: tablo, kartların önlem metniyle uyum, hesap
        IZ = RH("IZ"); kontrol("izolasyon 30 hastalık", set(IZ) == {h["id"] for h in H} and all(len(v) == 5 and v[3] and v[4] for v in IZ.values())); KM = {h: s.lower().replace("i̇", "i") for h, s in t.js("HASTALIKLAR.map(h=>[h.id,h.izolasyon])")}
        fark = [(h, v[0], KM[h][:70]) for h, v in IZ.items() if ("hava yolu" in KM[h]) != ("h" in v[0]) and h not in ("mpox",) or "damlacık" in KM[h] and "d" not in v[0]]; kontrol("izolasyon kartla uyumlu", not fark, fark)
        git("izolasyon"); tik("[data-iz=h]"); m = metin("#izTablo"); kontrol("N95 süzgeci", all(x in m for x in ("Kızamık", "Suçiçeği", "Tüberküloz", "Mpox")) and "Kabakulak" not in m and t.js("document.querySelectorAll('#izTablo tr').length") == sum("h" in v[0] for v in IZ.values()) + 1, m[:200]); yaz("#izkHasta", "2"); yaz("#izkGiris", "10"); yaz("#izkGun", "3"); yaz("#izkPay", "25"); kontrol("ekipman hesabı", "75 takım" in metin("#izkSonuc"), metin("#izkSonuc")); kontrol("giyme, çıkarma sırası", RH("KKE_GIY.map(x=>x[0]).join()") == "el,onluk,maske,gozluk,eldiven" and RH("KKE_CIK.map(x=>x[0]).join()") == "eldiven,gozluk,onluk,maske,el")
        git("hastaliklar/kizamik"); kontrol("kartta örnek ve ekipman", t.js("!!document.querySelector('#hastaDetay a[href=\"#/numune/kizamik\"]')") and "N95" in metin("#hastaDetay") and t.js("!!document.querySelector('#hastaDetay a[href=\"#/personel/kural\"]')"))
        # 24) temaslı personel
        G = lambda n: (BU - timedelta(days=n)).strftime("%Y-%m-%d"); P8 = lambda k, n: t.js(f"(d=>[d.c,d.sor,d.bitti||0,d.acil||0])(__REHBER.piDurum({q({'id': 1, 'r': 'H1', 'birim': '', 'h': 'kizamik', 't': '2027-01-01', 'asi': 'yok', 'g': 21, 'n': '', 'son': 0, 'k': {}, **k})},new Date(2027,0,{1 + n})))")
        kontrol("izlem sınırları", [P8({}, 0), P8({}, 21), P8({}, 22), P8({"k": {"2027-01-06": "iyi"}}, 5), P8({"k": {"2027-01-06": "iyi"}}, 6), P8({"k": {"2027-01-06": "var"}}, 8), P8({"son": 1}, 3)] == [["bekler", 1, 0, 0], ["bekler", 1, 0, 0], ["iyi", 0, 1, 0], ["iyi", 0, 0, 0], ["bekler", 1, 0, 0], ["gec", 1, 0, 1], ["disi", 0, 0, 0]])
        I = {"h": "igne", "g": 180}; kontrol("iğne batması test günleri", [P8(I, 0), P8({**I, "k": {"2027-01-01": "iyi"}}, 10), P8({**I, "k": {"2027-01-01": "iyi"}}, 42), P8({**I, "k": {"2027-01-01": "iyi"}}, 50), P8({**I, "k": {"2027-01-01": "iyi", "2027-02-10": "iyi"}}, 60), P8({**I, "k": {"2027-01-01": "iyi", "2027-02-12": "iyi", "2027-03-26": "iyi", "2027-06-30": "iyi"}}, 181)] == [["yasal", 1, 0, 0], ["bekler", 0, 0, 0], ["yasal", 1, 0, 0], ["gec", 1, 0, 0], ["bekler", 0, 0, 0], ["iyi", 0, 1, 0]])
        git("personel"); tik("#piKaydet"); kontrol("rumuz zorunlu", "Rumuz" in metin("#piHata")); yaz("#piF_r", "H1"); yaz("#piF_birim", "gizlibirim"); yaz("#piF_h", "bogmaca"); kontrol("izlem süresi gelir", t.js("document.querySelector('#piF_g').value") == "21" and "Temas sayılır" in metin("#piIpucu")); yaz("#piF_t", G(3)); yaz("#piF_n", "12345678901"); tik("#piKaydet"); kontrol("personelde kimlik no reddi", "11 haneli" in metin("#piHata") and not (KD("pi") or {}).get("kayit")); yaz("#piF_n", ""); tik("#piKaydet"); kontrol("kişi eklenir", "Bugün sorulacak" in metin("#piTablo") and len(KD("pi")["kayit"]) == 1)
        git("panel"); kontrol("panelde personel", "1\ntemaslı personel bugün" in metin("#pcDurum"), metin("#pcDurum")); git("personel"); tik("[data-pii=var]"); kontrol("şikâyet öne çıkar", "Şikâyeti var" in metin("#piTablo") and "Hekime gönder" in metin("#piOzet") and list(KD("pi")["kayit"][0]["k"].values()) == ["var"])
        # 25) sevk metni, belgeler ve devir notu
        d = RH("belgeDuz('sevk')"); kontrol("boş sevk formunda hastalık yok", "[hastalık]" in d and not any(h["ad"].split(" (")[0] in d for h in H), d); git("sevk"); yaz("#svH", "kizamik"); yaz("#svTip", "kesin"); yaz("#svYas", "4"); yaz("#svDurum", "Bilinç açık | [deneme]"); m = metin("#svMetin"); kontrol("sevk metni", "4 yaşında, Kızamık kesin hastamız" in m and "hava yolu" in m and "N95/FFP2" in m and "cerrahi maske takılacak" in m, m); tik("[data-is=svbelge]"); time.sleep(.1); m = metin("#ynKagit"); kontrol("sevk formu dolar", "Kızamık, kesin" in m and "Bilinç açık" in m and "SEVK BİLGİ FORMU" in m, m[:300])
        git("takip"); tik("[data-is=devirnotu]"); time.sleep(.1); m = metin("#ynKagit"); kontrol("devir notu", "Akut gastroenterit, Dışkı, virüs için" in m and "H1, Boğmaca: şikâyeti var" in m and "Bekleyen bildirim yok" in m, m); d = RH("belgeDuz('tutanak')"); kontrol("tutanak takipten dolar", "Akut gastroenterit: Dışkı, virüs için" in d and "+2…+8 °C" in d, d[:500]); d = RH("belgeDuz('perizlem')"); kontrol("personel listesi dolar", "H1, gizlibirim" in d and "Boğmaca" in d)
        # 26) mevsim
        MV = RH("MV"); MA = RH("MA"); kontrol("mevsim verisi", all(re.fullmatch("[012]{12}", x[2]) and x[2].count("2") >= 2 and (x[1] == "krt" or x[1] in ih) for x in MV) and len(MA) == 12 and all(2 <= len(a) <= 3 for a in MA)); git("mevsim"); tik("[data-mv='5']"); m = metin("#mvAy"); bek = [x[0] for x in MV if x[2][5] == "2"]; kontrol("ay seçilir", "Haziran" in m and all(b in m for b in bek), m); t.js("document.querySelector('#mvAy input').click()"); kontrol("ay hazırlığı işaretlenir", "mv5_0" in q(KD("isaret"))); kontrol("panelde ay", len(metin("#panelAy") or t.js("document.querySelector('#panelAy').textContent")) > 40)
        # 27) etiket ve baskılar
        t.js("window.print=()=>{window.__bas=(window.__bas||0)+1}")
        def bas(ad): p = base64.b64decode(t.call("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True, "paperWidth": 8.27, "paperHeight": 11.69})["data"]); (CIK / f"{ad}.pdf").write_bytes(p); k = [tuple(round(float(x)) for x in b.split()[2:]) for b in re.findall(rb"/MediaBox\s*\[([^\]]+)\]", p)]; return len(re.findall(rb"/Type\s*/Page\b", p)), sorted(set(k))
        def olc(js): t.js("document.querySelector('#baski').style.cssText='display:block;width:733px;position:absolute;left:0;top:0;visibility:hidden'"); r = t.js(js); t.js("document.querySelector('#baski').style.cssText=''"); return r
        git("numune/etiket"); yaz("#et_al", "Örnek Halk Sağlığı Laboratuvarı\nMikrobiyoloji Birimi\nUzun Mahalle Adı, Deneme Bulvarı No 123, Örnekşehir"); yaz("#et_gon", "Örnek Hastane <b>x</b>\nLaboratuvar"); yaz("#et_altel", "0400 000 00 33"); yaz("#et_gontel", "0400 000 00 44"); kontrol("etiket önizleme", "0400 000 00 33" in metin("#etOn") and "<b>x</b>" in metin("#etOn") and "SOĞUK TUT" in metin("#etOn")); tik("[data-is=etyazdir]"); r = bas("etiket"); kontrol("etiket tek sayfa", r == (1, [(595, 842)]), r)
        t.js("document.querySelector('.etkagit').style.cssText='width:733px;container-type:inline-size'"); r = olc("(()=>{const e=document.querySelector('#baski .etiket'),r=e.getBoundingClientRect(),mm=194/733,u=e.querySelector('.un').getBoundingClientRect().width*mm,b=parseFloat(getComputedStyle(e.querySelector('.etsag>b')).fontSize)*mm*.716;return [u*.46*Math.SQRT2,u*.17*.716,b,u*.03,[...e.querySelectorAll('*')].filter(x=>{const y=x.getBoundingClientRect();return y.width&&(y.right>r.right+1||y.bottom>r.bottom+1)}).length]})()"); kontrol("UN 3373 ölçüsü: kenar ≥50, harf ≥6, çizgi ≥2 mm", r[0] >= 50 and r[1] >= 6 and r[2] >= 6 and r[3] >= 2 and r[4] == 0, r)
        ac(ek="#/numune/etiket"); t.js("window.print=()=>{}"); kontrol("etiket kalıcı", "0400 000 00 44" in metin("#etOn")); yaz("#et_isi", "oda"); kontrol("ısı değişir", "ODA ISISI" in metin("#etOn"))
        git("izolasyon/kapi"); tik("[data-is=kpyazdir]"); r = bas("kapi-kartlari"); kontrol("kapı kartı üç sayfa", r == (3, [(595, 842)]), r); r = olc("[...document.querySelectorAll('#baski .poster')].map(p=>{const g=p.querySelector('.pgovde'),r=p.getBoundingClientRect();return g.scrollHeight<=g.clientHeight+1&&![...p.querySelectorAll('*')].some(x=>{const b=x.getBoundingClientRect();return b.width&&(b.right>r.right+1||b.bottom>r.bottom+1)})})"); kontrol("kapı kartı sığar", r == [True] * 3, r); kontrol("kapı kartında tanı yok", not any(h["ad"].split(" (")[0] in metin("#kpOn") for h in H))
        git("numune"); tik("[data-is=nmyazdir]"); r = bas("ornek-tablosu"); kontrol("örnek tablosu baskısı", r[0] <= 6 and r[1] == [(842, 595)], r); tik("[data-is=nubos]"); r = bas("bos-takip"); kontrol("boş takip tek sayfa", r == (1, [(842, 595)]), r); git("takip"); tik("[data-is=nuyazdir]"); r = bas("takip"); kontrol("takip baskısı", r[0] == 1, r)
        git("personel"); tik("[data-is=pibos]"); r = bas("bos-personel"); kontrol("boş izlem tek sayfa", r == (1, [(842, 595)]), r); tik("[data-is=piyazdir]"); r = bas("personel"); kontrol("izlem baskısı", r[0] == 1, r)
        # 28) gizlilik, bozuk kayıt, arama
        git("defter"); [x.unlink() for x in (CIK / "indir").iterdir()]; tik("[data-is=paylas]"); p = indi(".html"); s = p.read_text(encoding="utf-8") if p else ""; kontrol("paylaşımda takip ve personel yok", p and "gizlibirim" not in s and "0400 000 00 44" not in s and "p-personel" in s)
        for a, b in (("örnek nasıl gider", "numune"), ("iğne battı", "personel/igne"), ("un 3373", "numune/etiket"), ("kızamık pozitif", "pozitif/kizamik"), ("devir notu", "yonerge/belgeler"), ("112 ye ne söylerim", "sevk/metin"), ("bu ay ne artar", "mevsim"), ("tüp kırıldı ne yapacağım", "sorunlar/ornek-kirik"), ("köpek ısırdı", "hastaliklar/krt")): r = t.js(f"(()=>{{__REHBER.ara({q(a)});return __REHBER.sonuc().slice(0,8).map(x=>x[2]||(x.d&&x.d[2])||JSON.stringify(x).slice(0,120))}})()"); kontrol(f"arama: {a}", any(b in str(x) for x in r), r)
        t.js("localStorage['izci-rehberi.v1']=JSON.stringify({nu:{kayit:[null,5,{t:'x',h:'Kızamık'},{t:'2026-05-01T10:00',h:'Yok'},{id:'a',t:'2026-05-01T10:00',h:'Kızamık',sn:'?',b:-3,o:{}}],et:7},pi:{kayit:'x'},pz:{id:'yok',s:5}})"); ac(ek="#/takip"); kontrol("bozuk takip kaydı", t.js("document.querySelectorAll('#nuTablo tbody tr').length") == 1 and "undefined" not in metin("#nuTablo") + metin("#piTablo")); git("personel"); git("pozitif"); git("numune/etiket"); kontrol("betik hatası yok (8)", t.js("JSON.stringify(window.__h)") == "[]", t.js("JSON.stringify(window.__h)")); t.js("localStorage.clear()")
    if PARCA == 4:
        # 11) karşıtlık (iki tema) ve başlıklar
        KAR = """(()=>{const L=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]},P=s=>{const m=s.match(/[\\d.]+/g).map(Number);return m.length>3?m:[...m,1]},o=[];
      document.querySelectorAll('.ust *,.yan *,.sayfa.acik *').forEach(e=>{if(!e.offsetParent||e.closest('svg')||![...e.childNodes].some(n=>n.nodeType===3&&n.data.trim()))return;let k=e,b=[255,255,255,1];while(k){const c=P(getComputedStyle(k).backgroundColor);if(c[3]>.9){b=c;break}k=k.parentElement}const c=P(getComputedStyle(e).color),a=L(c),d=L(b),r=(Math.max(a,d)+.05)/(Math.min(a,d)+.05);if(r<4.4)o.push(e.tagName+'.'+e.className+' '+e.textContent.trim().slice(0,24)+' '+r.toFixed(2))});return [...new Set(o)].slice(0,6)})()"""
        for tema in ("acik", "koyu"):
            t.js(f"document.documentElement.dataset.tema='{tema}'")
            for s in ("panel", "izci", "hbys", "abe", "hastaliklar", "hastaliklar/kizamik", "matris", "kuduz", "performans", "araclar", "bul", "kiyas", "asi", "kartlar", "yonerge", "gorev", "raporlar", "cizelge", "sunum", "duvar", "sinav", "hastaliklar/hepatitbk", "takip", "numune", "pozitif", "izolasyon", "personel", "sevk", "mevsim"): git(s); (s in ("takip", "personel") and t.js("(b=>b&&b.click())(document.querySelector('.sayfa.acik .bos [data-is$=ornek]'))")); (s == "bul" and tik("[data-hazir='2']")); (s == "cizelge" and t.js("(b=>b&&b.click())(document.querySelector('[data-is=czornek]'))")); r = t.js(KAR); kontrol(f"karşıtlık {tema} {s}", not r, r)
            for s in ("panel", "hastaliklar", "hastaliklar/sucicegi", "hastaliklar/lejyoner", "bul", "kiyas", "asi", "araclar", "kartlar", "yonerge", "listeler", "gorev", "raporlar", "cizelge", "sunum", "hbys", "salgin", "performans", "kaynaklar", "takip", "numune", "pozitif", "izolasyon", "personel", "sevk", "mevsim"):
                if tema == "koyu" and s not in ("panel", "hastaliklar/sucicegi", "asi", "yonerge", "raporlar", "cizelge", "takip", "numune", "pozitif", "izolasyon", "personel", "mevsim"): continue
                git(s); foto(f"{tema}-{s.replace('/', '-')}", True)
        # 12) gizlilik ve internetsizlik
        s = HTML.read_text(encoding="utf-8"); yer = KOK / "test/yerel-adlar.txt"; adlar = yer.read_text(encoding="utf-8").split() if yer.exists() else []; kisi = [w for w in ["@gmail", "@hotmail", *adlar] if w.lower() in s.lower()]; kontrol("kişi/kurum adı yok", not kisi, kisi)
        kontrol("11 haneli kimlik no yok", not re.search(r"(?<!\d)[1-9]\d{10}(?!\d)", s)); kontrol("dış kaynak yok", not re.search(r"(?:src|href)=[\"'](?:https?:)?//(?!(?:(?:hsgm|dosyaism|istanbulism)\.saglik|www\.resmigazete)\.gov\.tr|hastaneler\.erciyes\.edu\.tr)", s))
        kontrol("betik hatası yok", t.js("JSON.stringify(window.__h)") == "[]", t.js("JSON.stringify(window.__h)"))
        t.js("document.documentElement.dataset.tema='acik'"); git("listeler"); pdf = base64.b64decode(t.call("Page.printToPDF", {"printBackground": True, "preferCSSPageSize": True})["data"]); (CIK / "listeler.pdf").write_bytes(pdf); kontrol("yazdırma", len(pdf) > 8000)
finally:
    t.kapat(); shutil.rmtree(PROFIL, ignore_errors=True)
print(f"\n{gec} geçti, {len(kalan)} kaldı ({time.time() - BASLA:.0f} sn)"); [print(" -", k) for k in kalan]; sys.exit(bool(kalan))
