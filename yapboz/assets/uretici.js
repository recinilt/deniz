/*!
 * uretici.js — Site üretici (yalnız yonetim.html kullanır; ziyaretçiye gönderilmez)
 * Girdi : { ayarlar, urunler, tarih }
 * Çıktı : { dosyalar: { "yol": "içerik" }, uyarilar: [], ozet }
 * Tüm bağlantılar göreli; site bir alt klasörde (ör. kullanici.github.io/depo/yapboz/) de çalışır.
 */
(function (kok, fabrika) {
  if (typeof module === "object" && module.exports) module.exports = fabrika();
  else kok.Uretici = fabrika();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ---------------- yardımcılar ---------------- */
  const TR_HARF = { "ç": "c", "ğ": "g", "ı": "i", "ö": "o", "ş": "s", "ü": "u", "â": "a", "î": "i", "û": "u" };
  function sadelestir(s) {
    return String(s == null ? "" : s).toLocaleLowerCase("tr").replace(/[çğıöşüâîû]/g, (h) => TR_HARF[h]).normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
  }
  function slugla(s) { return sadelestir(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function jsonGom(obj) { return JSON.stringify(obj).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026"); }
  function tl(n) {
    const sayi = Number(n) || 0;
    return new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", minimumFractionDigits: sayi % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(sayi);
  }
  function sonEgik(u) { u = String(u || "").trim(); return !u ? "" : u.endsWith("/") ? u : u + "/"; }
  function waNo(s) { return String(s || "").replace(/\D/g, "").replace(/^00/, ""); }
  function waLink(ayarlar, mesaj) { return "https://wa.me/" + waNo(ayarlar.whatsapp) + (mesaj ? "?text=" + encodeURIComponent(mesaj) : ""); }
  const STOK = {
    stokta: { ad: "Stokta", schema: "https://schema.org/InStock" },
    uretimde: { ad: "Siparişe üretim", schema: "https://schema.org/MadeToOrder" },
    tukendi: { ad: "Tükendi", schema: "https://schema.org/OutOfStock" },
  };
  function stokBilgi(u) { return STOK[u.stok] || STOK.uretimde; }
  function kisaAd(u) { return u.ad || u.baslik; }
  function paragraflar(metin) {
    return String(metin || "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean).map((p) => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join("\n");
  }

  /* ---------------- şablon, talimat, doğrulama ---------------- */
  function urunSablonu() {
    return {
      id: "", slug: "", baslik: "", ad: "", kisa_aciklama: "", aciklama: "",
      kategori: "", etiketler: [], fiyat: 0, eski_fiyat: null,
      stok: "uretimde", uretim_suresi_gun: 3,
      parca_sayisi: 0, katman_sayisi: 0, zorluk: "", olcu_mm: "", agirlik_g: 0,
      malzeme: "PLA", renk: "", renkler: [], ozellikler: [],
      shopier_url: "", gorseller: [], video: "", video_poster: "",
      sss: [{ soru: "", cevap: "" }],
      seo_baslik: "", seo_aciklama: "", guncelleme: ""
    };
  }
  function claudeTalimati() {
    return [
      "Aşağıdaki JSON şablonunu, verdiğim yapboz bilgisine göre doldur. SADECE geçerli JSON döndür (açıklama yazma).",
      "Birden fazla yapboz varsa JSON dizisi ([...]) döndür.",
      "",
      "Kurallar:",
      "- id, gorseller, video ve video_poster alanlarını BOŞ bırak (panel dolduracak).",
      "- slug: Türkçe karaktersiz, küçük harf, tireli (ör. elma-3d-yapboz-37-parca).",
      "- baslik: \"<Ad> 3D Yapboz — <N> Parça\" biçiminde, en fazla 90 karakter. ad: yalnız kısa ad (ör. \"Elma\").",
      "- kisa_aciklama: 1-2 cümle, en fazla 160 karakter. Yapboz, puzzle ve parça sayısını doğal biçimde geçir.",
      "- aciklama: 2-4 paragraf, düz metin; paragraf arası boş satır. Nasıl kurulduğunu ve neden sağlam durduğunu anlat; uydurma özellik yazma.",
      "- kategori: tek/iki kelime (ör. \"Meyve serisi\", \"Hayvanlar\", \"Araçlar\").",
      "- fiyat ve eski_fiyat: TL, sayı (ör. 249.9). eski_fiyat yoksa null.",
      "- stok: \"stokta\" | \"uretimde\" | \"tukendi\". uretim_suresi_gun: tam sayı.",
      "- parca_sayisi ve katman_sayisi: tam sayı. zorluk: \"Çok kolay\" | \"Kolay\" | \"Orta\" | \"Zor\" | \"Çok zor\" (+ parça aralığı). olcu_mm: \"75 × 78 × 100\". agirlik_g: gram.",
      "- malzeme: PLA / PETG / TPU gibi. renk: kısa metin. ozellikler: 2-4 kısa etiket (ör. \"Yapıştırıcısız\", \"Pimli geçme\").",
      "- renkler: isteğe bağlı liste; her biri {ad, hex (#RRGGBB), durum: \"elimde\" | \"siparis\", gorsel: \"img/<id>/renk-<slug>.webp\", silk: true|false}. Doluysa ürün sayfasında renk seçimi zorunlu olur ve seçilen rengin görseli galeride açılır; boşsa renk seçici gösterilmez.",
      "- sss: 3-5 kısa soru-cevap (kurulum, dayanıklılık, yaş uygunluğu, parça karışması).",
      "- seo_baslik: en fazla 60 karakter. seo_aciklama: en fazla 155 karakter.",
      "- shopier_url: verdiysem yaz (https://www.shopier.com/123456), vermediysem \"\".",
      "",
      "Şablon:",
      JSON.stringify(urunSablonu(), null, 2),
    ].join("\n");
  }
  function dogrula(u, tum) {
    const hata = [], uyari = [];
    if (!u.id) hata.push("id boş");
    if (!u.baslik || u.baslik.trim().length < 5) hata.push("Başlık çok kısa");
    if (!u.slug) hata.push("slug boş");
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(u.slug)) hata.push("slug yalnız a-z, 0-9 ve tire içermeli");
    if (tum) {
      const ayniSlug = tum.filter((x) => x !== u && x.slug === u.slug && x.id !== u.id);
      if (ayniSlug.length) hata.push("Aynı slug başka üründe var: " + ayniSlug.map((x) => x.id).join(", "));
      if (tum.filter((x) => x !== u && x.id === u.id).length) hata.push("Aynı id iki kez var");
    }
    if (!STOK[u.stok]) hata.push("stok değeri geçersiz: " + u.stok);
    if (!(Number(u.fiyat) > 0)) uyari.push("Fiyat 0 — fiyat gösterilmez, Google ürün verisi (Offer) üretilmez");
    if (u.eski_fiyat != null && u.eski_fiyat !== "" && Number(u.eski_fiyat) <= Number(u.fiyat)) uyari.push("Eski fiyat, fiyattan büyük değil (üstü çizili gösterilmeyecek)");
    if (!u.kategori) uyari.push("Kategori boş");
    if (!u.gorseller || !u.gorseller.length) hata.push("En az 1 görsel gerekli");
    if (!(Number(u.parca_sayisi) > 0)) uyari.push("Parça sayısı girilmemiş");
    if (u.renkler && u.renkler.length) {
      u.renkler.forEach((k, i) => {
        if (!k || !k.ad) hata.push("Renk " + (i + 1) + ": ad boş");
        else {
          if (!/^#[0-9a-fA-F]{6}$/.test(k.hex || "")) hata.push("Renk '" + k.ad + "': hex #RRGGBB biçiminde olmalı");
          if (k.durum !== "elimde" && k.durum !== "siparis") hata.push("Renk '" + k.ad + "': durum 'elimde' ya da 'siparis' olmalı");
          if (!k.gorsel) uyari.push("Renk '" + k.ad + "': görsel yok — galeri değişmez");
        }
      });
    }
    if (u.shopier_url) {
      if (!/^https:\/\/(www\.)?shopier\.com\/[A-Za-z0-9_\-\/]+$/.test(u.shopier_url)) hata.push("Shopier linki https://www.shopier.com/... biçiminde olmalı");
    } else if (u.stok !== "tukendi") uyari.push("Shopier linki yok — 'Satın al' yerine 'WhatsApp ile sipariş' gösterilecek");
    if (u.video && !u.video_poster) uyari.push("Videonun kapak görseli yok");
    if (u.baslik && u.baslik.length > 90) uyari.push("Başlık 90 karakteri aşıyor (" + u.baslik.length + ")");
    if (u.kisa_aciklama && u.kisa_aciklama.length > 160) uyari.push("Kısa açıklama 160 karakteri aşıyor (" + u.kisa_aciklama.length + ")");
    if (u.seo_baslik && u.seo_baslik.length > 60) uyari.push("SEO başlık 60 karakteri aşıyor (" + u.seo_baslik.length + ")");
    if (u.seo_aciklama && u.seo_aciklama.length > 155) uyari.push("SEO açıklama 155 karakteri aşıyor (" + u.seo_aciklama.length + ")");
    if (!u.aciklama || u.aciklama.length < 80) uyari.push("Açıklama kısa (80+ karakter önerilir)");
    return { hata, uyari };
  }

  /* ---------------- ortak sayfa iskeleti ---------------- */
  function sayfa(o, ctx) {
    const a = ctx.ayarlar, r = o.kok, site = sonEgik(a.site_url);
    const tamBaslik = o.baslik ? (o.tip === "urun" ? o.baslik : o.baslik + " | " + a.site_adi) : a.site_adi + " — 3D yapboz (puzzle)";
    const aciklama = o.aciklama || a.site_aciklama || "";
    const robots = a.indekslensin && !o.noindex ? "index, follow, max-image-preview:large" : "noindex, nofollow";
    const kanonik = site && a.indekslensin && o.yol != null && !o.noindex ? '<link rel="canonical" href="' + esc(site + o.yol) + '">' : "";
    const og = o.ogResim ? (site ? site + o.ogResim : r + o.ogResim) : (site ? site + "assets/og.png" : r + "assets/og.png");
    const ld = (o.jsonld || []).map((j) => '<script type="application/ld+json">' + jsonGom(j) + "</script>").join("\n");
    const dogrulama = a.google_dogrulama ? '<meta name="google-site-verification" content="' + esc(a.google_dogrulama) + '">' : "";
    const wa = waLink(a, "Merhaba, bilgi almak istiyorum.");
    return `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(tamBaslik)}</title>
<meta name="description" content="${esc(aciklama)}">
<meta name="robots" content="${robots}">${kanonik}${dogrulama}
<meta name="theme-color" content="#f7f4ef">
<meta property="og:type" content="${o.tip === "urun" ? "product" : "website"}"><meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${esc(a.site_adi)}"><meta property="og:title" content="${esc(tamBaslik)}"><meta property="og:description" content="${esc(aciklama)}">
<meta property="og:image" content="${esc(og)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${r}assets/ikon.svg" type="image/svg+xml">
<link rel="manifest" href="${r}site.webmanifest">
<link rel="stylesheet" href="${r}assets/site.css?v=${ctx.surum}">
${ld}
</head><body>
<a class="skip" href="#icerik">İçeriğe geç</a>
<header class="top"><div class="wrap bar">
  <a class="brand" href="${r || "./"}">${esc(a.site_adi)}</a>
  <nav aria-label="Ana menü" class="nav"><a href="${r}#urunler">Yapbozlar</a><a href="${r}#nasil">Nasıl kurulur?</a><a href="${r}sss/">SSS</a><a href="${r}iletisim/">İletişim</a></nav>
  <a class="btn btn-wa small" href="${esc(wa)}" target="_blank" rel="noopener">WhatsApp</a>
</div></header>
<main id="icerik">${o.icerik}</main>
<footer class="foot"><div class="wrap foot-in">
  <div><strong>${esc(a.site_adi)}</strong><p class="muted">${esc(a.slogan || "")}</p></div>
  <div class="foot-links"><a href="${r}sss/">Sık sorulanlar</a><a href="${r}iade-teslimat/">İade ve teslimat</a><a href="${r}gizlilik/">Gizlilik / KVKK</a><a href="${r}iletisim/">İletişim</a></div>
  <p class="muted small-t">Ödeme Shopier üzerinden güvenle yapılır. © ${ctx.yil} ${esc(a.firma_unvan || a.site_adi)}</p>
</div></footer>
<script src="${r}assets/site.js?v=${ctx.surum}" defer></script>
</body></html>
`;
  }

  /* ---------------- bileşenler ---------------- */
  function renkVar(u) { return Array.isArray(u.renkler) && u.renkler.filter((k) => k && k.ad).length > 0; }
  function renkSecici(u, r) {
    if (!renkVar(u)) return "";
    const L = u.renkler.filter((k) => k && k.ad);
    const dugme = (k) => `<button type="button" class="rk" role="radio" aria-checked="false" data-ad="${esc(k.ad)}" data-durum="${esc(k.durum)}" data-src="${k.gorsel ? r + esc(k.gorsel) : ""}" style="--c:${esc(k.hex)}"><i class="dot${k.silk ? " silk" : ""}"></i><span>${esc(k.ad)}</span></button>`;
    const el = L.filter((k) => k.durum !== "siparis"), sp = L.filter((k) => k.durum === "siparis");
    return `<fieldset class="renkler" id="renkler" data-ek="2-3"><legend>Renk seçin <b class="zor" title="zorunlu">*</b></legend>
${el.length ? `<p class="rk-grup">Elimde — normal hazırlık süresi</p><div class="rk-list" role="radiogroup" aria-label="Elimdeki renkler">${el.map(dugme).join("")}</div>` : ""}
${sp.length ? `<p class="rk-grup">Sipariş üzerine — temin edilip basılır, hazırlık yaklaşık 2-3 iş günü uzar</p><div class="rk-list" role="radiogroup" aria-label="Sipariş üzerine renkler">${sp.map(dugme).join("")}</div>` : ""}
<p class="rk-not" id="rk-not" aria-live="polite">Sipariş için renk seçimi zorunludur. Silk renkler ışıltılı, saten görünümlüdür.</p></fieldset>`;
  }
  function satinAl(u, ctx, r) {
    const a = ctx.ayarlar;
    const msg = "Merhaba, \"" + u.baslik + "\" (" + u.id + ") hakkında bilgi / sipariş vermek istiyorum.";
    if (u.stok !== "tukendi" && renkVar(u)) {
      if (u.shopier_url) return '<a class="btn btn-main is-off" href="#renkler" data-sip data-mod="shop" data-url="' + esc(u.shopier_url) + '" data-on="Shopier ile satın al" data-off="Önce renk seçin" aria-disabled="true">Önce renk seçin</a><a class="btn btn-ghost" href="' + esc(waLink(a, msg)) + '" target="_blank" rel="noopener">WhatsApp\'tan sor</a><p class="muted small-t rk-shop" hidden></p>';
      return '<a class="btn btn-main btn-wa is-off" href="#renkler" data-sip data-mod="wa" data-url="' + esc(waLink(a, "")) + '" data-msg="' + esc("Merhaba, \"" + u.baslik + "\" (" + u.id + ") sipariş vermek istiyorum.") + '" data-on="WhatsApp ile sipariş ver" data-off="Önce renk seçin" aria-disabled="true">Önce renk seçin</a><p class="muted small-t">Shopier satın alma bağlantısı yakında eklenecek.</p>';
    }
    if (u.stok === "tukendi") return '<p class="muted"><b>Şu an tükendi.</b> Yeniden basım için WhatsApp\'tan yazın.</p><a class="btn btn-ghost" href="' + esc(waLink(a, msg)) + '" target="_blank" rel="noopener">WhatsApp\'tan sor</a>';
    if (u.shopier_url) return '<a class="btn btn-main" href="' + esc(u.shopier_url) + '" target="_blank" rel="noopener">Shopier ile satın al</a><a class="btn btn-ghost" href="' + esc(waLink(a, msg)) + '" target="_blank" rel="noopener">WhatsApp\'tan sor</a>';
    return '<a class="btn btn-main btn-wa" href="' + esc(waLink(a, msg)) + '" target="_blank" rel="noopener">WhatsApp ile sipariş ver</a><p class="muted small-t">Shopier satın alma bağlantısı yakında eklenecek.</p>';
  }
  function fiyatHtml(u, boyut) {
    if (!(Number(u.fiyat) > 0)) return boyut === "kart" ? '<span class="price soft">Yakında satışta</span>' : "";
    const eski = Number(u.eski_fiyat) > Number(u.fiyat) ? '<s class="old">' + tl(u.eski_fiyat) + "</s>" : "";
    return boyut === "kart" ? '<span class="price">' + tl(u.fiyat) + " " + eski + "</span>" : '<p class="price big">' + tl(u.fiyat) + " " + eski + "</p>";
  }
  function kart(u, r) {
    const g = (u.gorseller || [])[0];
    return `<a class="card" href="${r}urun/${esc(u.slug)}/">
  <div class="card-img">${g ? `<img src="${r}${esc(g)}" alt="${esc(u.baslik)}" width="800" height="800" loading="lazy">` : ""}</div>
  <div class="card-b"><h3>${esc(u.baslik)}</h3>
  <p class="muted">${Number(u.parca_sayisi) > 0 ? esc(u.parca_sayisi) + " parça · " : ""}${esc(u.malzeme || "")}${u.stok === "tukendi" ? " · Tükendi" : ""}</p>${fiyatHtml(u, "kart")}</div></a>`;
  }
  function sssHtml(liste) {
    return (liste || []).filter((q) => q.soru && q.cevap).map((q) => "<details><summary>" + esc(q.soru) + "</summary><p>" + esc(q.cevap) + "</p></details>").join("");
  }
  const GENEL_SSS = [
    { soru: "Yapbozlar hazır mı geliyor?", cevap: "Evet. Parçalar basılmış ve temizlenmiş halde, numaralı olarak gelir; yalnızca kurarsınız." },
    { soru: "Nasıl sipariş veririm?", cevap: "Ürün sayfasındaki düğmeden Shopier'e geçip güvenle ödeme yapabilir ya da WhatsApp'tan yazabilirsiniz." },
    { soru: "Kargo ve iade nasıl işliyor?", cevap: "Ayrıntılar İade ve teslimat sayfasındadır. Sorunuz olursa WhatsApp'tan yazın." },
    { soru: "Başka yapbozlar gelecek mi?", cevap: "Evet, yeni modeller eklenecek. Haberdar olmak için WhatsApp'tan yazabilirsiniz." },
  ];
  function breadcrumbLd(ctx, adimlar) {
    const s = sonEgik(ctx.ayarlar.site_url); if (!s) return null;
    return { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: adimlar.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x[0], item: s + x[1] })) };
  }

  /* ---------------- sayfalar ---------------- */
  function anaSayfa(ctx) {
    const a = ctx.ayarlar, u0 = ctx.urunler[0];
    const hero = u0 ? `<section class="hero"><div class="wrap hero-in">
  <div class="hero-t"><p class="eyebrow">3D baskı yapboz · puzzle</p>
  <h1>${esc(a.vitrin_baslik || "Elde kurulan, sergilenen 3D yapbozlar")}</h1>
  <p class="lead">${esc(a.vitrin_metin || "Katman katman kurulan, yapıştırıcısız 3D yapbozlar. Tamamlayınca raf süsü, hediye ve gurur.")}</p>
  <div class="actions"><a class="btn btn-main" href="urun/${esc(u0.slug)}/">${esc(kisaAd(u0))} yapbozunu incele</a><a class="btn btn-ghost" href="#nasil">Nasıl kurulur?</a></div></div>
  ${(u0.gorseller || [])[0] ? `<a class="hero-img" href="urun/${esc(u0.slug)}/"><img src="${esc(u0.gorseller[0])}" alt="${esc(u0.baslik)}" width="1600" height="1600" fetchpriority="high"></a>` : ""}
</div></section>` : `<section class="hero"><div class="wrap"><h1>${esc(a.site_adi)}</h1><p class="lead">Ürünler yakında.</p></div></section>`;
    const vu = ctx.urunler.find((x) => x.video);
    const video = vu ? `<section class="sec"><div class="wrap narrow"><h2>Montajı izleyin</h2>
<video controls preload="none" playsinline${vu.video_poster ? ` poster="${esc(vu.video_poster)}"` : ""} width="1280" height="720"><source src="${esc(vu.video)}" type="video/mp4"></video>
<p class="muted center">${esc(kisaAd(vu))} yapbozunun parçalarının sırayla yerine oturuşu.</p></div></section>` : "";
    const icerik = `${hero}
<section id="urunler" class="sec"><div class="wrap"><h2>Yapbozlar</h2><div class="grid">${ctx.urunler.map((u) => kart(u, "")).join("")}</div></div></section>
<section id="nasil" class="sec alt"><div class="wrap"><h2>Nasıl kurulur?</h2>
<ol class="steps">
 <li><b>1</b><h3>Parçaları dizin</h3><p>Her parçanın üzerinde numara var. Taban parçasını masaya koyun.</p></li>
 <li><b>2</b><h3>Katman katman kurun</h3><p>Alttan üste ilerleyin. Parçalar kendi yerine geçer, yanlış yere girmez.</p></li>
 <li><b>3</b><h3>Son parçayı takın</h3><p>Son parça oturunca yapboz tek parça gibi durur.</p></li>
</ol></div></section>
${video}
<section class="sec alt"><div class="wrap narrow"><h2>Sık sorulanlar</h2>${sssHtml(GENEL_SSS)}<p class="center"><a href="sss/">Tüm sorular →</a></p></div></section>
<section class="sec"><div class="wrap narrow center"><h2>Aklınıza takılan mı var?</h2><p class="lead">WhatsApp'tan yazın, hemen yanıtlayalım.</p><a class="btn btn-main btn-wa" href="${esc(waLink(a, "Merhaba, bilgi almak istiyorum."))}" target="_blank" rel="noopener">WhatsApp ile yazın</a></div></section>`;
    const site = sonEgik(a.site_url);
    return sayfa({ kok: "", yol: "", baslik: "", icerik, ogResim: null, tip: "ana",
      jsonld: [{ "@context": "https://schema.org", "@type": "WebSite", name: a.site_adi, inLanguage: "tr", ...(site ? { url: site } : {}) }] }, ctx);
  }

  function urunLd(u, ctx) {
    const a = ctx.ayarlar, s = sonEgik(a.site_url);
    const abs = (p) => (s ? s + p : p);
    const ld = {
      "@context": "https://schema.org", "@type": "Product", name: u.baslik, description: u.kisa_aciklama || u.baslik,
      image: (u.gorseller || []).map(abs), sku: u.id, category: "3D yapboz", brand: { "@type": "Brand", name: a.site_adi },
    };
    if (u.malzeme) ld.material = u.malzeme;
    if (renkVar(u)) ld.color = u.renkler.filter((k) => k && k.ad).map((k) => k.ad).join(", "); else if (u.renk) ld.color = u.renk;
    if (s) ld.url = s + "urun/" + u.slug + "/";
    if (Number(u.fiyat) > 0 && s) {
      ld.offers = { "@type": "Offer", price: Number(u.fiyat).toFixed(2), priceCurrency: "TRY", itemCondition: "https://schema.org/NewCondition", availability: stokBilgi(u).schema, url: u.shopier_url || ld.url };
    }
    return ld;
  }

  function urunSayfasi(u, ctx) {
    const a = ctx.ayarlar, r = "../../", g = u.gorseller || [];
    const ozel = (u.ozellikler || []).filter(Boolean);
    const satirlar = [
      ["Parça sayısı", Number(u.parca_sayisi) > 0 ? u.parca_sayisi + " parça" : ""], ["Katman", Number(u.katman_sayisi) > 0 ? u.katman_sayisi + " katman" : ""],
      ["Zorluk", u.zorluk], ["Tamamlanmış boyut", u.olcu_mm ? "yaklaşık " + u.olcu_mm + " mm" : ""], ["Malzeme", u.malzeme], ["Renk", renkVar(u) ? u.renkler.filter((k) => k && k.ad).map((k) => k.ad).join(", ") : u.renk],
      ["Ağırlık", Number(u.agirlik_g) > 0 ? u.agirlik_g + " g" : ""], ["Ürün kodu", u.id],
    ].filter((x) => x[1]).map((x) => "<tr><th>" + esc(x[0]) + "</th><td>" + esc(x[1]) + "</td></tr>").join("");
    const chips = [Number(u.parca_sayisi) > 0 ? u.parca_sayisi + " parça" : "", Number(u.katman_sayisi) > 0 ? u.katman_sayisi + " katman" : "", u.malzeme].concat(ozel).filter(Boolean).map((x) => "<li>" + esc(x) + "</li>").join("");
    const thumbs = g.map((x, i) => `<button class="th${i === 0 ? " on" : ""}" type="button" data-src="${r}${esc(x)}" data-alt="${esc(u.baslik)} ${i + 1}" aria-label="Görsel ${i + 1}"><img src="${r}${esc(x)}" alt="" width="120" height="120" loading="lazy"></button>`).join("");
    const stickyBtn = u.stok !== "tukendi" && renkVar(u)
      ? (u.shopier_url ? `<a class="btn btn-main small is-off" href="#renkler" data-sip data-mod="shop" data-url="${esc(u.shopier_url)}" data-on="Satın al" data-off="Renk seçin" aria-disabled="true">Renk seçin</a>`
        : `<a class="btn btn-main small is-off" href="#renkler" data-sip data-mod="wa" data-url="${esc(waLink(a, ""))}" data-msg="${esc("Merhaba, \"" + u.baslik + "\" (" + u.id + ") sipariş vermek istiyorum.")}" data-on="Sipariş ver" data-off="Renk seçin" aria-disabled="true">Renk seçin</a>`)
      : "";
    const adimlar = [["Ana sayfa", ""], [u.baslik, "urun/" + u.slug + "/"]];
    const msg = "Merhaba, \"" + u.baslik + "\" (" + u.id + ") hakkında soru sormak istiyorum.";
    const sticky = u.shopier_url && u.stok !== "tukendi" ? ["Satın al", u.shopier_url] : ["Sipariş ver", waLink(a, msg)];
    const stickyNormal = `<a class="btn btn-main small" href="${esc(sticky[1])}" target="_blank" rel="noopener">${sticky[0]}</a>`;
    const video = u.video ? `<section class="sec"><div class="wrap narrow"><h2>Montaj videosu</h2>
<video controls preload="none" playsinline${u.video_poster ? ` poster="${r}${esc(u.video_poster)}"` : ""} width="1280" height="720"><source src="${r}${esc(u.video)}" type="video/mp4"></video>
<p class="muted center">Parçalar sırayla yükselir ve yerine oturur; tamamlanan yapboz 360° döner.</p></div></section>` : "";
    const benzer = ctx.urunler.filter((x) => x.id !== u.id).slice(0, 3);
    const icerik = `
<div class="wrap crumbs"><a href="${r}">Ana sayfa</a> › <a href="${r}#urunler">Yapbozlar</a> › <span>${esc(u.baslik)}</span></div>
<section class="wrap prod">
  <div class="gal">${g[0] ? `<img id="ana" src="${r}${esc(g[0])}" alt="${esc(u.baslik)}" width="1600" height="1600" fetchpriority="high">` : ""}${g.length > 1 ? `<div class="ths">${thumbs}</div>` : ""}</div>
  <div class="info">
    <p class="eyebrow">${esc(u.kategori || "3D yapboz")} · 3D yapboz · puzzle</p>
    <h1>${esc(u.baslik)}</h1>
    <p class="lead">${esc(u.kisa_aciklama || "")}</p>
    <ul class="chips">${chips}</ul>
    ${fiyatHtml(u, "buyuk")}
    ${renkSecici(u, r)}
    <div class="actions col">${satinAl(u, ctx, r)}</div>
    <p class="muted small-t">Siparişe göre basılır · hazırlık yaklaşık ${Number(u.uretim_suresi_gun) || 3} iş günü${a.kargo_bilgi ? " · " + esc(a.kargo_bilgi) : ""} · Shopier ile güvenli ödeme</p>
    <table class="spec"><tbody>${satirlar}</tbody></table>
  </div>
</section>
<section class="sec alt"><div class="wrap narrow"><h2>Ürün hakkında</h2><div class="prose">${paragraflar(u.aciklama)}</div></div></section>
${video}
${(u.sss || []).some((q) => q.soru && q.cevap) ? `<section class="sec alt"><div class="wrap narrow"><h2>Sık sorulanlar</h2>${sssHtml(u.sss)}</div></section>` : ""}
${benzer.length ? `<section class="sec"><div class="wrap"><h2>Diğer yapbozlar</h2><div class="grid">${benzer.map((x) => kart(x, r)).join("")}</div></div></section>` : ""}
<section class="sec ${benzer.length ? "alt" : ""}"><div class="wrap narrow center"><div class="actions">${satinAl(u, ctx, r)}</div></div></section>
<div class="sticky"><span class="st-ad">${esc(kisaAd(u))} · ${Number(u.parca_sayisi) > 0 ? esc(u.parca_sayisi) + " parça" : "yapboz"}</span>${stickyBtn || stickyNormal}</div>`;
    const ld = [urunLd(u, ctx), breadcrumbLd(ctx, adimlar)];
    const sss = (u.sss || []).filter((q) => q.soru && q.cevap);
    if (sss.length) ld.push({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: sss.map((q) => ({ "@type": "Question", name: q.soru, acceptedAnswer: { "@type": "Answer", text: q.cevap } })) });
    return sayfa({ kok: r, yol: "urun/" + u.slug + "/", tip: "urun", baslik: u.seo_baslik || u.baslik, aciklama: u.seo_aciklama || u.kisa_aciklama,
      ogResim: u.og_resim || (g[0] ? g[0].replace(/\/[^/]+$/, "/og.jpg") : null), icerik, jsonld: ld.filter(Boolean) }, ctx);
  }

  function bilgiSayfasi(ctx, yol, baslik, govde, aciklama) {
    return sayfa({ kok: "../", yol, tip: "bilgi", baslik, aciklama, 
      icerik: `<section class="sec"><div class="wrap narrow prose"><h1>${esc(baslik)}</h1>${govde}</div></section>` }, ctx);
  }
  function doldur(v, etiket) { return v ? esc(v) : '<mark class="doldur">[' + esc(etiket) + ' — doldurun]</mark>'; }
  function saticiBlok(a) {
    return `<p><b>Satıcı:</b> ${doldur(a.firma_unvan, "Firma unvanı / ad soyad")}<br><b>Adres:</b> ${doldur(a.firma_adres, "Adres")}<br><b>WhatsApp:</b> +${esc(waNo(a.whatsapp))}${a.eposta ? "<br><b>E-posta:</b> " + esc(a.eposta) : ""}</p>`;
  }
  function yasalSayfalar(ctx) {
    const a = ctx.ayarlar, gun = Number(a.iade_gun) || 14, s = {};
    const not = '<p class="note">Bu sayfa genel bir taslaktır; yayına almadan önce bir hukukçuya kontrol ettirin ve firma bilgilerinizi Ayarlar\'dan doldurun.</p>';
    s["sss/index.html"] = bilgiSayfasi(ctx, "sss/", "Sık sorulan sorular", sssHtml(GENEL_SSS.concat(ctx.urunler.flatMap((u) => u.sss || []))), "3D yapboz siparişi, kurulum, kargo ve iade hakkında sık sorulan sorular.");
    s["iletisim/index.html"] = bilgiSayfasi(ctx, "iletisim/", "İletişim",
      `<p>Sorularınız, özel sipariş ve toplu talepleriniz için yazın.</p><p><a class="btn btn-main btn-wa" href="${esc(waLink(a, "Merhaba, bilgi almak istiyorum."))}" target="_blank" rel="noopener">WhatsApp: +${esc(waNo(a.whatsapp))}</a></p>` +
      (a.eposta ? `<p>E-posta: <a href="mailto:${esc(a.eposta)}">${esc(a.eposta)}</a></p>` : "") + (a.instagram ? `<p>Instagram: <a href="${esc(a.instagram)}" rel="noopener">${esc(a.instagram)}</a></p>` : ""), "WhatsApp ve e-posta ile bize ulaşın.");
    s["iade-teslimat/index.html"] = bilgiSayfasi(ctx, "iade-teslimat/", "İade ve teslimat",
      not + saticiBlok(a) + `<h2>Teslimat</h2><p>Ürünler siparişe göre basılır. Hazırlık süresi ürün sayfasında belirtilir; ardından kargoya verilir. Gönderim ve takip bilgisi Shopier üzerinden iletilir.${a.kargo_bilgi ? " " + esc(a.kargo_bilgi) : ""}</p>` +
      `<h2>Cayma ve iade</h2><p>Tüketici, teslim tarihinden itibaren ${gun} gün içinde cayma hakkını kullanabilir. Ürün kullanılmamış ve parçaları eksiksiz olmalıdır. Kişiye özel hazırlanan ürünlerde cayma hakkı kanunda belirtilen istisnalara tabidir.</p>` +
      `<h2>Hasarlı ya da eksik ürün</h2><p>Kargoda hasar gören veya eksik parça çıkan ürünler için WhatsApp'tan fotoğrafla yazın; ücretsiz yenisini basıp gönderelim.</p>`, "3D baskı yapbozların teslimat, cayma ve iade koşulları.");
    s["gizlilik/index.html"] = bilgiSayfasi(ctx, "gizlilik/", "Gizlilik ve KVKK",
      not + "<p>Bu site çerez ve izleme kodu kullanmaz, form toplamaz. Sipariş sırasında verdiğiniz ad, adres ve iletişim bilgileri Shopier üzerinde ve siparişin yerine getirilmesi için bizde işlenir. WhatsApp'tan yazdığınızda numaranız yalnızca yanıt vermek için kullanılır.</p><p>Haklarınız ve başvuru için iletişim sayfasındaki kanalları kullanabilirsiniz.</p>", "Kişisel verilerin korunması hakkında bilgilendirme.");
    return s;
  }
  function sayfa404(ctx) {
    const site = sonEgik(ctx.ayarlar.site_url);
    const kok = site ? site : "./";
    return sayfa({ kok: site || "", yol: "404.html", tip: "404", noindex: true, baslik: "Sayfa bulunamadı",
      icerik: `<section class="sec"><div class="wrap narrow center"><h1>Sayfa bulunamadı</h1><p class="lead">Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir.</p><a class="btn btn-main" href="${esc(kok)}">Ana sayfaya dön</a></div></section>` }, ctx);
  }

  /* ---------------- ana üretim ---------------- */
  function uret(veri) {
    const ayarlar = Object.assign({ site_adi: "Yapboz Atölyesi", slogan: "", site_url: "", indekslensin: false, whatsapp: "", iade_gun: 14 }, veri.ayarlar || {});
    const tarih = veri.tarih || new Date().toISOString().slice(0, 10);
    const uyarilar = [];
    const urunler = (veri.urunler || []).filter((u) => u && u.id && u.slug && !u.taslak);
    (veri.urunler || []).forEach((u) => {
      const d = dogrula(u, veri.urunler);
      d.hata.forEach((h) => uyarilar.push({ tur: "hata", urun: u.id, mesaj: h }));
      d.uyari.forEach((h) => uyarilar.push({ tur: "uyari", urun: u.id, mesaj: h }));
    });
    if (!waNo(ayarlar.whatsapp)) uyarilar.push({ tur: "hata", urun: "-", mesaj: "Ayarlar: WhatsApp numarası boş" });
    if (ayarlar.indekslensin && !ayarlar.site_url) uyarilar.push({ tur: "hata", urun: "-", mesaj: "İndeksleme açık ama site adresi boş" });
    if (!ayarlar.site_url) uyarilar.push({ tur: "uyari", urun: "-", mesaj: "Site adresi boş — paylaşım görseli, canonical ve Google ürün verisi (JSON-LD) üretilmedi" });
    ["firma_unvan", "firma_adres"].forEach((k) => { if (!ayarlar[k]) uyarilar.push({ tur: "uyari", urun: "-", mesaj: "Ayarlar: " + k + " boş — yasal sayfada [doldurun] işareti görünür" }); });
    urunler.sort((x, y) => (Number(x.sira) || 9999) - (Number(y.sira) || 9999));
    const ctx = { ayarlar, urunler, yil: tarih.slice(0, 4), surum: tarih.replace(/-/g, "") + "-" + urunler.length };
    const dosyalar = {};
    dosyalar["index.html"] = anaSayfa(ctx);
    urunler.forEach((u) => { dosyalar["urun/" + u.slug + "/index.html"] = urunSayfasi(u, ctx); });
    Object.assign(dosyalar, yasalSayfalar(ctx));
    dosyalar["404.html"] = sayfa404(ctx);
    const site = sonEgik(ayarlar.site_url);
    dosyalar["robots.txt"] = ayarlar.indekslensin ? "User-agent: *\nAllow: /\nDisallow: /yonetim.html\n" + (site ? "\nSitemap: " + site + "sitemap.xml\n" : "") : "User-agent: *\nDisallow: /\n";
    if (site && ayarlar.indekslensin) {
      const yollar = [["", tarih]].concat(urunler.map((u) => ["urun/" + u.slug + "/", String(u.guncelleme || tarih).slice(0, 10)]), ["sss/", "iletisim/", "iade-teslimat/", "gizlilik/"].map((y) => [y, tarih]));
      dosyalar["sitemap.xml"] = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + yollar.map((y) => "  <url><loc>" + esc(site + y[0]) + "</loc><lastmod>" + y[1] + "</lastmod></url>").join("\n") + "\n</urlset>\n";
    }
    dosyalar["site.webmanifest"] = JSON.stringify({ name: ayarlar.site_adi, short_name: String(ayarlar.site_adi).slice(0, 12), lang: "tr", start_url: ".", display: "browser", background_color: "#f7f4ef", theme_color: "#f7f4ef", icons: [{ src: "assets/ikon.svg", sizes: "any", type: "image/svg+xml" }] }, null, 2);
    return { dosyalar, uyarilar, ozet: { urun: urunler.length, dosya: Object.keys(dosyalar).length } };
  }

  return { uret, dogrula, urunSablonu, claudeTalimati, slugla, sadelestir, esc, tl, waLink, waNo, STOK };
});
