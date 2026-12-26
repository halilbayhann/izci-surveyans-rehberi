// ============================================================ Hastalık Raporları: uydurma veriyle alıştırma (dinamik tablo)
const RP_AY = AY, RP_BOYUT = {
  'Hastalık': r => r.h, 'İlçe': r => r.ilce, 'Mahalle': r => r.mah, 'Vaka tipi': r => r.tip, 'Klinik/Birim': r => r.birim, 'Cinsiyet': r => r.cins, 'Yaş grubu': r => r.yas, 'Kurum basamağı': r => r.bas,
  'Tarihe ait yıl': r => r.yil, 'Tarihe ait ay': r => r.ay, 'Hafta Numarası': r => r.hafta, 'Sebep Olan Hayvan': r => r.hayvan, 'Profilaksi Durumu': r => r.prof
};
const RP_SIRA = {
  'Hastalık': ['Suçiçeği', 'Hepatit A', 'Kronik Hepatit B', '(Enf.Etk) Rotavirus', 'Kuduz Riskli Temas', 'ABE'], 'İlçe': ['A ilçesi', 'B ilçesi', 'C ilçesi'], 'Mahalle': ['Dere Mah.', 'Pınar Mah.', 'Yayla Mah.', 'Çarşı Mah.', 'Bahçe Mah.', 'İstasyon Mah.'], 'Vaka tipi': ['Şüpheli', 'Olası', 'Kesin'],
  'Klinik/Birim': ['Acil', 'Çocuk', 'Dahiliye', 'Aile hekimliği'], 'Cinsiyet': ['Erkek', 'Kadın'], 'Yaş grubu': ['0–4', '5–14', '15–44', '45–64', '65+'], 'Kurum basamağı': ['1. basamak', '2. basamak', '3. basamak'], 'Tarihe ait yıl': ['Geçen yıl', 'Bu yıl'], 'Tarihe ait ay': RP_AY, 'Hafta Numarası': Array.from({ length: 52 }, (_, i) => i + 1 + '. hafta'),
  'Sebep Olan Hayvan': ['Köpek', 'Kedi', 'Büyükbaş', 'Yabani hayvan'], 'Profilaksi Durumu': ['Sürüyor', 'Tamamlandı', 'Gözlemle bitti', 'Yarım kaldı']
};
// [yıllık sayı, ay ağırlıkları, yaş, cins, tip, birim, mahalle]
const RP_H = {
  'Suçiçeği': [150, [9, 10, 14, 13, 12, 7, 2, 1, 2, 5, 9, 11], [5, 11, 2, 1, 0], [1, 1], [1, 9, 0], [3, 8, 1, 4], [3, 2, 9, 3, 2, 1]],
  'Hepatit A': [24, [2, 1, 1, 1, 1, 1, 2, 4, 6, 6, 4, 3], [2, 8, 3, 1, 0], [6, 5], [1, 2, 7], [2, 6, 3, 1], [1, 6, 2, 1, 1, 1]],
  'Kronik Hepatit B': [62, [6, 5, 5, 5, 5, 5, 4, 4, 5, 5, 5, 5], [0, 0, 6, 9, 3], [6, 4], [0, 0, 1], [1, 0, 8, 2], [2, 3, 2, 4, 3, 2]],
  '(Enf.Etk) Rotavirus': [58, [10, 12, 11, 7, 4, 2, 1, 1, 1, 2, 4, 7], [14, 2, 1, 0, 1], [6, 5], [0, 0, 1], [4, 9, 1, 0], [3, 3, 3, 2, 2, 2]],
  'Kuduz Riskli Temas': [180, [5, 5, 7, 9, 11, 12, 12, 11, 9, 7, 6, 5], [2, 6, 9, 5, 2], [7, 4], [0, 0, 1], [9, 0, 0, 2], [2, 2, 4, 3, 2, 3]],
  'ABE': [900, [6, 6, 6, 7, 8, 11, 14, 14, 11, 7, 6, 6], [8, 7, 10, 5, 3], [1, 1], [0, 1, 0], [12, 4, 3, 3], [3, 4, 3, 4, 3, 2]]
};
let RP_VERI = null;
function rpVeri() {
  if (RP_VERI) return RP_VERI; let t = 424242; const r = () => (t = (t * 1103515245 + 12345) % 2147483648) / 2147483648, sec = (l, w) => { let x = r() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { x -= w[i]; if (x < 0) return l[i]; } return l[l.length - 1]; };
  RP_VERI = []; const S = RP_SIRA;
  S['Tarihe ait yıl'].forEach((yil, yi) => S['Hastalık'].forEach(h => { const [n, ay, yas, cins, tip, birim, mah] = RP_H[h], adet = Math.round(n * (yi ? 1 : .82));
    for (let i = 0; i < adet; i++) { const a = sec(RP_AY, ay), ai = RP_AY.indexOf(a), g = 1 + Math.floor(r() * 28), m = sec(S.Mahalle, mah), mi = S.Mahalle.indexOf(m), o = { h, yil, ay: a, gun: g, hafta: Math.min(52, Math.ceil((ai * 30.4 + g) / 7)) + '. hafta', mah: m, ilce: S['İlçe'][mi < 3 ? 0 : mi < 5 ? 1 : 2], tip: sec(S['Vaka tipi'], tip), birim: sec(S['Klinik/Birim'], birim), cins: sec(S.Cinsiyet, cins), yas: sec(S['Yaş grubu'], yas) };
      o.bas = o.birim === 'Aile hekimliği' ? '1. basamak' : sec(S['Kurum basamağı'].slice(1), [8, 2]); if (h === 'Kuduz Riskli Temas') { o.hayvan = sec(S['Sebep Olan Hayvan'], [12, 9, 1, 1]); o.prof = sec(S['Profilaksi Durumu'], [2, 9, 4, 1]); } RP_VERI.push(o); } }));
  return RP_VERI;
}
const RP_ZAMAN = { 'Bugün': () => false, 'Son 30 Gün': r => r.yil === 'Bu yıl' && r.ay === 'Aralık', 'Bu Yıl': r => r.yil === 'Bu yıl', 'Geçen Yıl': r => r.yil === 'Geçen yıl', 'Tüm Data': () => true };
const RP_HAZIR = [['Kendim belirleyeceğim', null], ['İlçe vaka sayıları', ['İlçe']], ['Yaş grubu ve cinsiyete göre', ['Yaş grubu', 'Cinsiyet']], ['Yıl, ay ve vaka tipine göre', ['Tarihe ait yıl', 'Tarihe ait ay', 'Vaka tipi']]];
const RP_GOSTER = ['Tablo', 'Tablo Çubuk Grafiği', 'Sıcaklık Haritası'];
let rp = { z: 'Bu Yıl', h: 'Suçiçeği', tur: 0, sec: ['Tarihe ait ay', 'Cinsiyet'], satir: ['Tarihe ait ay'], sutun: ['Cinsiyet'], g: 0, son: null, eski: false };
const rpDugme = h => Object.keys(RP_BOYUT).filter(b => (b !== 'Hastalık' || h === 'Hepsi') && (h === 'Kuduz Riskli Temas' || !['Sebep Olan Hayvan', 'Profilaksi Durumu'].includes(b)));

// Kayıtları satır ve sütun değişkenlerine göre sayar
function rpHesap(l, satir, sutun) {
  const anahtar = (r, b) => b.map(x => RP_BOYUT[x](r)), sirala = b => (p, q) => { for (let i = 0; i < b.length; i++) { const s = RP_SIRA[b[i]], f = s.indexOf(p[i]) - s.indexOf(q[i]); if (f) return f; } return 0; }, SK = new Map(), KK = new Map(), H = new Map();
  l.forEach(r => { const s = anahtar(r, satir), k = anahtar(r, sutun), a = s.join('¦'), b = k.join('¦'); SK.set(a, s); KK.set(b, k); H.set(a + '§' + b, (H.get(a + '§' + b) || 0) + 1); });
  const S = [...SK.values()].sort(sirala(satir)), K = [...KK.values()].sort(sirala(sutun)), M = S.map(s => K.map(k => H.get(s.join('¦') + '§' + k.join('¦')) || 0));
  return { S, K, M, satirT: M.map(m => m.reduce((a, b) => a + b, 0)), sutunT: K.map((_, j) => M.reduce((a, m) => a + m[j], 0)), toplam: l.length };
}
const rpSuz = (z, h) => rpVeri().filter(r => RP_ZAMAN[z](r) && (h === 'Hepsi' || r.h === h));
function rpUygula() {
  const izin = rpDugme(rp.h); rp.sec = rp.sec.filter(b => izin.includes(b)); rp.satir = rp.satir.filter(b => rp.sec.includes(b)); rp.sutun = rp.sutun.filter(b => rp.sec.includes(b));
  rp.sec.forEach(b => { if (!rp.satir.includes(b) && !rp.sutun.includes(b)) rp.satir.push(b); }); rp.son = { z: rp.z, h: rp.h }; rp.eski = false; rpCiz();
}
function rpTablo() {
  const l = rpSuz(rp.son.z, rp.son.h); if (!l.length) return '<div class="not dikkat"><b>Sonuç boş.</b> "Muayene Zamanı" alanında Bugün seçili. Gerçek ekran da ilk açılışta yalnız bugünü seçer; boş raporun en sık nedeni budur. Zamanı değiştirip yeniden Tamam\'a bas.</div>';
  const o = rpHesap(l, rp.satir, rp.sutun), enB = Math.max(...o.M.flat(), 1), g = rp.g, sb = rp.satir.length || 1, tek = !rp.sutun.length;
  const hc = v => g === 1 ? `<td class="rs cubuklu"><span>${v || ''}</span><i style="width:${(v / enB * 100).toFixed(1)}%"></i></td>` : g === 2 ? `<td class="rs" ${v ? `style="background:rgba(37,125,224,${(.06 + v / enB * .4).toFixed(3)})"` : ''}>${v || ''}</td>` : `<td class="rs">${v || ''}</td>`;
  let onceki = [];
  const satir = o.S.map((s, i) => { let ayni = true; const h = (s.length ? s : ['Tümü']).map((x, j) => { ayni = ayni && onceki[j] === x; return `<th scope="row">${ayni && j < s.length - 1 ? '' : kacir(x)}</th>`; }).join(''); onceki = s; return `<tr>${h}${tek ? '' : o.M[i].map(hc).join('')}${tek ? hc(o.satirT[i]) : `<td class="rs"><b>${o.satirT[i]}</b></td>`}</tr>`; }).join('');
  return `<div class="tablokap uzun"><table class="rptablo"><thead><tr>${(rp.satir.length ? rp.satir : ['']).map(x => `<th>${x}</th>`).join('')}${tek ? '' : o.K.map(k => `<th class="rs">${k.map(kacir).join('<br>')}</th>`).join('')}<th class="rs">Toplam</th></tr></thead><tbody>${satir}<tr class="rptoplam"><th scope="row" colspan="${sb}">Toplam Vaka Sayısı</th>${tek ? '' : o.sutunT.map(v => `<td class="rs"><b>${v}</b></td>`).join('')}<td class="rs"><b>${o.toplam}</b></td></tr></tbody></table></div>`;
}
function rpCiz() {
  const s = (id, l, v) => $(id).innerHTML = l.map(([d, a]) => `<option value="${kacir(d)}" ${String(d) === String(v) ? 'selected' : ''}>${kacir(a)}</option>`).join('');
  s('#rpZaman', Object.keys(RP_ZAMAN).map(x => [x, x]), rp.z); s('#rpHastalik', [...RP_SIRA['Hastalık'].map(x => [x, x]), ['Hepsi', 'Altısı birden']], rp.h); s('#rpTur', RP_HAZIR.map((x, i) => [i, x[0]]), rp.tur);
  $('#rpDugme').innerHTML = rpDugme(rp.h).map(b => { const v = rp.sec.includes(b); return `<button class="rpd ${v ? 'secildi' : ''}" data-rpb="${b}" aria-pressed="${v}"><i>${v ? '✓' : '✕'}</i>${b}</button>`; }).join('');
  $('#rpUyari').textContent = rp.eski ? 'Seçim değişti. Sonucu görmek için Tamam\'a bas.' : '';
  const kutu = (b, i, y, n) => `<span class="rpk"><b>${b}</b>${i ? `<button data-rpo="${y}|${b}" title="Öne al" aria-label="${b}: öne al">←</button>` : ''}<button data-rpt="${y}|${b}">${y === 'satir' ? 'Sütuna' : 'Satıra'}</button></span>`;
  $('#rpYerlesim').innerHTML = [['satir', 'Satırda'], ['sutun', 'Sütunda']].map(([y, a]) => `<div><span class="soluk kucuk">${a}</span>${rp[y].map((b, i) => kutu(b, i, y)).join('') || '<span class="soluk">Boş</span>'}</div>`).join('');
  $('#rpGoster').innerHTML = RP_GOSTER.map((a, i) => `<button class="cip ${i === rp.g ? 'acik' : ''}" data-rpg="${i}" aria-pressed="${i === rp.g}">${a}</button>`).join('');
  $('#rpSonuc').innerHTML = rp.son ? rpTablo() : '';
  $('#rpOzet').textContent = rp.son ? `${rp.son.h === 'Hepsi' ? 'Altı hastalık' : rp.son.h}, ${rp.son.z}` : '';
}
$('#rpAlan').addEventListener('change', e => { const i = e.target.id; if (i === 'rpZaman') rp.z = e.target.value; else if (i === 'rpHastalik') { rp.h = e.target.value; if (rp.h === 'Hepsi' && !rp.sec.includes('Hastalık')) rp.sec = ['Hastalık', ...rp.sec]; } else if (i === 'rpTur') { rp.tur = +e.target.value; if (RP_HAZIR[rp.tur][1]) { rp.sec = RP_HAZIR[rp.tur][1].slice(); rp.satir = rp.sec.slice(); rp.sutun = []; if (rp.sec.length > 1) rp.sutun = [rp.satir.pop()]; } } else return; rp.eski = true; rpCiz(); $('#' + i).focus(); });
$('#rpAlan').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset; let odak = '';
  if (d.rpb) { rp.sec = rp.sec.includes(d.rpb) ? rp.sec.filter(x => x !== d.rpb) : [...rp.sec, d.rpb]; rp.tur = 0; rp.eski = true; rpCiz(); odak = `[data-rpb="${d.rpb}"]`; }
  else if (d.rpt) { const [y, k] = d.rpt.split('|'), z = y === 'satir' ? 'sutun' : 'satir'; rp[y] = rp[y].filter(x => x !== k); rp[z].push(k); rpCiz(); odak = `[data-rpt="${z}|${k}"]`; }
  else if (d.rpo) { const [y, k] = d.rpo.split('|'), i = rp[y].indexOf(k); rp[y].splice(i, 1); rp[y].splice(i - 1, 0, k); rpCiz(); odak = `[data-rpt="${y}|${k}"]`; }
  else if (d.rpg) { rp.g = +d.rpg; rpCiz(); odak = `[data-rpg="${d.rpg}"]`; } else if (d.rptamam) { rpUygula(); odak = '[data-rptamam]'; }
  const o = odak && $('#rpAlan ' + odak); if (o) o.focus({ preventScroll: true });
});
const RP_TARIF = [
  ['Altı aylık rapora sayı', 'Başhekimliğe verdiğin raporun ilk tablosu.', ['Muayene Zamanı: Özel Tarih Aralığı, 1 Ocak – 30 Haziran', 'Hastalık: raporda yazacağın hastalıklar', 'Düğme: Vaka tipi', 'Satırda Hastalık, sütunda Vaka tipi', 'Aynısını önceki altı ay için tekrarla'], { z: 'Bu Yıl', h: 'Hepsi', satir: ['Hastalık'], sutun: ['Vaka tipi'], g: 0 }],
  ['Suçiçeği hangi mahallede arttı?', 'Bir okul ya da mahallede toplanma var mı, bakarken.', ['Muayene Zamanı: Bu Yıl', 'Hastalık: Suçiçeği', 'Düğmeler: Mahalle, Tarihe ait ay', 'Satırda Mahalle, sütunda ay', 'Gösterim: Sıcaklık Haritası. Koyu kutuya bak'], { z: 'Bu Yıl', h: 'Suçiçeği', satir: ['Mahalle'], sutun: ['Tarihe ait ay'], g: 2 }],
  ['Rotavirüs hangi aylarda artıyor?', 'Çocuk servisini mevsimden önce uyarmak için.', ['Muayene Zamanı: Tüm Data ya da son iki yıl', 'Hastalık: (Enf.Etk) Rotavirus. 14D_ ile başlayanı seçme', 'Düğmeler: yıl ve ay', 'Satırda ay, sütunda yıl'], { z: 'Tüm Data', h: '(Enf.Etk) Rotavirus', satir: ['Tarihe ait ay'], sutun: ['Tarihe ait yıl'], g: 1 }],
  ['Kronik hepatit B kimlerde?', 'Yaş ve cinsiyete göre yük.', ['Muayene Zamanı: Bu Yıl', 'Hastalık: Kronik Hepatit B ("Hepatit B" akut olanıdır)', 'Rapor türü: yaş grubu ve cinsiyete göre hazır tablo', 'Genç yaşta çok varsa kod karışıklığı ara'], { z: 'Bu Yıl', h: 'Kronik Hepatit B', satir: ['Yaş grubu'], sutun: ['Cinsiyet'], g: 0 }],
  ['Isırıklar ve yarım kalan aşı', 'Hangi hayvan, kaç kişinin aşısı yarım?', ['Hastalık: Kuduz Riskli Temas', 'Düğmeler: Sebep Olan Hayvan, Profilaksi Durumu (yalnız bu hastalıkta çıkar)', 'Satırda hayvan, sütunda durum'], { z: 'Bu Yıl', h: 'Kuduz Riskli Temas', satir: ['Sebep Olan Hayvan'], sutun: ['Profilaksi Durumu'], g: 0 }],
  ['İshal geçen yıldan fazla mı?', 'C4 sinyalinden sonra "mevsimsel mi?" sorusuna.', ['Hastalık: ABE (Sendromikler grubunda)', 'Muayene Zamanı: Tüm Data ya da son üç yıl', 'Düğmeler: Hafta Numarası, yıl. Sinyal grafiğiyle karşılaştıracaksan Klinik/Birim: Acil', 'Satırda hafta, sütunda yıl'], { z: 'Tüm Data', h: 'ABE', satir: ['Hafta Numarası'], sutun: ['Tarihe ait yıl'], g: 1 }]
];
$('#rpTarif').innerHTML = RP_TARIF.map((t, i) => `<div class="kart tarif"><h3>${t[0]}</h3><p class="soluk">${t[1]}</p><ol class="adimlar sik">${t[2].map(x => `<li>${x}</li>`).join('')}</ol><button class="dugme ince" data-is="rptarif" data-i="${i}">Alıştırmada aç</button></div>`).join('');
const RP_SORU = [['Suçiçeği bu yıl en çok hangi ayda görülmüş?', 'Hastalık: Suçiçeği, düğme: Tarihe ait ay', 'Suçiçeği', 'Tarihe ait ay'], ['Kronik hepatit B en çok hangi yaş grubunda?', 'Hastalık: Kronik Hepatit B, düğme: Yaş grubu', 'Kronik Hepatit B', 'Yaş grubu'], ['Riskli temasa en çok hangi hayvan yol açmış?', 'Hastalık: Kuduz Riskli Temas, düğme: Sebep Olan Hayvan', 'Kuduz Riskli Temas', 'Sebep Olan Hayvan']];
const rpCevap = i => { const o = rpHesap(rpSuz('Bu Yıl', RP_SORU[i][2]), [RP_SORU[i][3]], []), m = Math.max(...o.satirT); return [o.S[o.satirT.indexOf(m)][0], m]; };
$('#rpSoru').innerHTML = RP_SORU.map((s, i) => `<li><b>${s[0]}</b> <span class="soluk">${s[1]}.</span> <button class="dugme ince" data-is="rpcevap" data-i="${i}">Cevap</button> <span id="rpC${i}" aria-live="polite"></span></li>`).join('');
Object.assign(IS, {
  rptarif(b) { const a = RP_TARIF[b.dataset.i][3]; rp = { z: a.z, h: a.h, tur: 0, satir: a.satir.slice(), sutun: a.sutun.slice(), sec: [...a.satir, ...a.sutun], g: a.g, son: null, eski: false }; rpUygula(); $('#raporlar-deneme').scrollIntoView({ block: 'start' }); bildir('Tarif alıştırmaya kuruldu.'); },
  rpcevap(b) { const c = rpCevap(+b.dataset.i); $('#rpC' + b.dataset.i).innerHTML = `<b>${c[0]}</b>, ${c[1]} kayıt`; }
});
RP_TARIF.forEach(t => DIZIN.push([t[0], 'Hastalık Raporları · hazır tarif', 'raporlar/tarif', sade('rapor sayı çıkar pivot ' + t[0] + ' ' + t[1] + ' ' + t[2].join(' ')), 2]));
