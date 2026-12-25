// Kitap Okuyucu hizmet çalışanı: çevrimdışı açılış ve başka uygulamadan paylaşılan dosyayı alma. Yalnız kitapokuyucu.html için çalışır.
const SAYFA = "ko-sayfa-1", KUTUPHANE = "ko-kutuphane-1", PAYLAS = "ko-paylas";
const SABIT = ["https://cdn.jsdelivr.net", "https://fonts.googleapis.com", "https://fonts.gstatic.com"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(SAYFA).then(c => c.addAll(["kitapokuyucu.html", "kitapokuyucu.webmanifest", "kitapokuyucu-ikon-192.png"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  // depo adları bu sayfaya özeldir; aynı adresteki başka sayfaların önbelleğine dokunulmaz
  e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => /^ko-(sayfa|kutuphane)-/.test(k) && k !== SAYFA && k !== KUTUPHANE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function paylasimiAl(istek){
  const f = await istek.formData(), c = await caches.open(PAYLAS);
  await Promise.all((await c.keys()).map(k => c.delete(k)));
  let n = 0;
  for(const d of f.getAll("dosya")) if(d && d.name) await c.put("./ko-paylas/" + n++, new Response(d, { headers: { "x-ad": encodeURIComponent(d.name), "x-tarih": String(d.lastModified || 0), "content-type": d.type || "application/octet-stream" } }));
  const t = [f.get("metin"), f.get("adres")].filter(Boolean).join("\n");
  if(!n && t) await c.put("./ko-paylas/metin", new Response(t, { headers: { "content-type": "text/plain;charset=utf-8" } }));
  return Response.redirect("kitapokuyucu.html?paylas", 303);
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if(e.request.method === "POST" && u.origin === location.origin && u.searchParams.has("paylas")){ e.respondWith(paylasimiAl(e.request)); return; }
  if(e.request.method !== "GET") return;
  if(u.origin === location.origin){
    // sayfa: önce ağ (hep güncel), bağlantı yoksa son kopya
    e.respondWith(fetch(e.request).then(r => { if(r.ok){ const k = r.clone(); caches.open(SAYFA).then(c => c.put(u.pathname, k)); } return r; })
      .catch(() => caches.match(u.pathname).then(r => r || Response.error())));
  }else if(SABIT.includes(u.origin)){
    // sürümü sabit kütüphaneler ve yazı tipleri: bir kez iner
    e.respondWith(caches.open(KUTUPHANE).then(async c => {
      const v = await c.match(e.request.url); if(v) return v;
      const r = await fetch(e.request.url, { mode: "cors", credentials: "omit" });
      if(r.ok) c.put(e.request.url, r.clone()).catch(() => {});
      return r;
    }));
  }
});
