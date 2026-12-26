"""Tek dosyalık HTML'i üretir.
    python derle.py            -> proje klasörüne yazar
    python derle.py --yayin    -> Projelerim\\Uygulamalar içine de kopyalar
"""
import json, shutil, sys
from pathlib import Path

KOK = Path(__file__).resolve().parent
# paylaşım modülü: ortak klasör varsa oradan, yoksa depodaki kopyadan
sys.path.insert(0, str(next(p for p in (KOK.parent / "_ortak", KOK / "ortak") if (p / "paylasim_ekle.py").exists())))
from paylasim_ekle import paylasim_ekle  # noqa: E402

AD = "İzci Sürveyans Rehberi.html"
oku = lambda a: (KOK / "src" / a).read_text(encoding="utf-8")

icd = json.dumps(json.loads(oku("icd.json"))[0:], ensure_ascii=False, separators=(",", ":"))
betik = "\n".join(["const ICD=" + icd + ";", oku("hastaliklar.js"), oku("detay1.js"), oku("detay2.js"), oku("detay3.js"), oku("detay4.js"), oku("veri.js"), oku("uygulama.js").replace("/*KLINIK*/", oku("klinik.js")).replace("/*YONERGE*/", oku("yonerge.js")).replace("/*EKLER*/", "\n".join(oku(a) for a in ("raporlar.js", "cizelge.js", "sunum.js", "duvar.js", "numune.js", "korunma.js")))])
assert "</script" not in betik.lower()

ikon = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230C5F58'/%3E"
        "%3Cpath d='M4 20h6l3-5 3 7 4-14 3 12h2' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linejoin='round' stroke-linecap='round'/%3E%3Ccircle cx='26' cy='20' r='3' fill='%23FF8078'/%3E%3C/svg%3E")
html = f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'">
<title>İZCİ Sürveyans Rehberi</title>
<link rel="icon" href="{ikon}">
<style>
{oku("stil.css")}
</style>
</head>
<body>
{oku("govde.html").replace("<!--EKSAYFALAR-->", oku("ekler.html") + oku("ekler2.html"))}
<script>
{betik}
</script>
</body>
</html>
"""
html = paylasim_ekle(html)
cikti = KOK / AD
cikti.write_text(html, encoding="utf-8", newline="\n")
print(f"{cikti.name}: {len(html.encode('utf-8')) // 1024} KB")
if "--yayin" in sys.argv:
    hedef = KOK.parent / "Uygulamalar" / AD
    hedef.parent.mkdir(exist_ok=True)
    shutil.copy2(cikti, hedef)
    print("yayın:", hedef)
