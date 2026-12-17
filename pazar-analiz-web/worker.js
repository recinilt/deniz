// Pazar Analiz – ara sunucu (Cloudflare Worker)
// Görevi: GitHub Pages'teki sayfanın Trendyol ve DataForSEO'ya ulaşmasını sağlamak.
// Yalnız aşağıdaki adreslere ve yalnız IZINLI_SITELER'deki sayfadan gelen isteklere hizmet verir.
//
// >>> TEK DEĞİŞTİRECEĞİNİZ SATIR: GitHub Pages adresiniz (sonunda / olmadan) <<<
const IZINLI_SITELER = ["https://KULLANICI-ADINIZ.github.io"];

const TY_ARA = "https://apigw.trendyol.com/discovery-sfint-search-service/api/search/v1/products/";
const TY_KATEGORI = "https://apigw.trendyol.com/integration/product/product-categories";
const DFS = {
  "/dfs/hacim": "https://api.dataforseo.com/v3/keywords_data/google_ads/search_volume/live",
  "/dfs/trends": "https://api.dataforseo.com/v3/keywords_data/google_trends/explore/live",
};
const SIRALAMALAR = new Set(["", "BEST_SELLER", "MOST_FAVOURITE", "MOST_RATED", "MOST_RECENT"]);
const TY_BASLIK = {
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "tr-TR,tr;q=0.9",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 PazarAnaliz/1.0",
};

function json(durum, veri, cors) {
  return new Response(JSON.stringify(veri), {status: durum, headers: {...cors, "Content-Type": "application/json; charset=utf-8"}});
}

export default {
  async fetch(istek, env, ctx) {
    const origin = istek.headers.get("Origin") || "";
    if (!IZINLI_SITELER.includes(origin)) {
      return new Response("Bu ara sunucu yalnız tanımlı siteye hizmet verir.", {status: 403});
    }
    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Vary": "Origin",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Max-Age": "86400",
    };
    if (istek.method === "OPTIONS") return new Response(null, {status: 204, headers: cors});

    const url = new URL(istek.url);
    let hedef, ayar, saklaSn = 0;
    if (url.pathname === "/saglik") {
      return json(200, {tamam: true}, cors);
    } else if (url.pathname === "/ty/ara" && istek.method === "GET") {
      const q = (url.searchParams.get("q") || "").trim().slice(0, 100);
      const pi = Math.max(1, Math.min(10, parseInt(url.searchParams.get("pi") || "1", 10) || 1));
      const sst = url.searchParams.get("sst") || "";
      if (!q || !SIRALAMALAR.has(sst)) return json(400, {hata: "Geçersiz arama."}, cors);
      const p = new URLSearchParams({q, qt: q, st: q, os: "1", pi: String(pi), culture: "tr-TR", countryCode: "TR", channelId: "1"});
      if (sst) p.set("sst", sst);
      hedef = TY_ARA + "?" + p.toString();
      ayar = {headers: TY_BASLIK};
      saklaSn = 12 * 3600;
    } else if (url.pathname === "/ty/kategori" && istek.method === "GET") {
      hedef = TY_KATEGORI;
      ayar = {headers: TY_BASLIK};
      saklaSn = 7 * 24 * 3600;
    } else if (DFS[url.pathname] && istek.method === "POST") {
      const govde = await istek.text();
      if (govde.length > 200000) return json(413, {hata: "İstek çok büyük."}, cors);
      hedef = DFS[url.pathname];
      ayar = {method: "POST", body: govde,
        headers: {"Authorization": istek.headers.get("Authorization") || "", "Content-Type": "application/json"}};
    } else {
      return json(404, {hata: "Bilinmeyen adres."}, cors);
    }

    // Trendyol yanıtları Cloudflare önbelleğinde tutulur: aynı arama Trendyol'a tekrar gitmez
    const onbellek = saklaSn && typeof caches !== "undefined" ? caches.default : null;
    const anahtar = new Request(hedef);
    if (onbellek) {
      const eski = await onbellek.match(anahtar);
      if (eski) return new Response(eski.body, {status: 200, headers: {...cors, "Content-Type": "application/json; charset=utf-8", "X-Onbellek": "HIT"}});
    }
    let cevap;
    try {
      cevap = await fetch(hedef, ayar);
    } catch (e) {
      return json(502, {hata: "Hedefe ulaşılamadı: " + e}, cors);
    }
    const govde = await cevap.arrayBuffer();
    const tur = cevap.headers.get("Content-Type") || "application/json; charset=utf-8";
    if (onbellek && cevap.status === 200) {
      ctx.waitUntil(onbellek.put(anahtar, new Response(govde.slice(0), {
        headers: {"Content-Type": tur, "Cache-Control": `public, max-age=${saklaSn}`}})));
    }
    return new Response(govde, {status: cevap.status, headers: {...cors, "Content-Type": tur, "X-Onbellek": "MISS"}});
  },
};
