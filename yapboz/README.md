# Yapboz Atölyesi — 3D yapboz satış sitesi

Statik, sunucusuz, çerezsiz site. Yapbozlar `data/urunler.json` dosyasında durur; **yonetim.html** paneli bu dosyadan bütün sayfaları üretir. Ödeme **Shopier**'de, soru-sipariş **WhatsApp**'tadır. Python gerekmez.

## 1. İlk yayın (GitHub Pages)
Adres: `https://recinilt.github.io/deniz/yapboz/` (`deniz` deposundaki `yapboz` klasörü).
1. Bu paketteki **`yapboz`** klasörünü `deniz` deposunun köküne kopyalayın (depo kökünde `.nojekyll` yoksa boş bir `.nojekyll` dosyası ekleyin).
2. GitHub Desktop → *Commit to main* → *Push origin*. Birkaç dakika sonra site açılır.
3. Test sürecinde sayfalar `noindex`'tir (Google'a görünmez).

> GitHub, Pages'in "çevrimiçi işletme / e-ticaret sitesi" barındırmak için kullanılmasına izin vermediğini belirtir ([GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)). Pages'i **deneme/önizleme** sayın; kalıcı yayın için bölüm 5.

## 2. Yönetim paneli (yeni yapboz ekleme, düzenleme)
1. Depo klasöründeki `yapboz\PANELI-AC.bat` dosyasına çift tıklayın (Python 3 kurulu olmalı). Tarayıcıda panel açılır: http://localhost:8765/yonetim.html — **Chrome veya Edge** kullanın. (VS Code'daysanız `yonetim.html` › *Open with Live Server* de olur.)
2. **📁 Site klasörünü seç** → `yapboz` klasörünü seçin → *Düzenlemeye izin ver*. Panel klasörü hatırlar.
3. **Yeni yapboz ekleme — JSON ile:** *JSON içe aktar* sekmesi → **📋 Claude talimatını kopyala** → Claude'a yapboz bilgisiyle yapıştırın → dönen JSON'u kutuya yapıştırın → **Kontrol et** → **İçe aktar**. (Hazır bir güncelleme zipindeki `.json` dosyasını da seçebilirsiniz.)
4. Açılan formda **görselleri sürükleyin** (WebP'ye çevrilir, EXIF silinir), isterseniz **MP4 videoyu** seçin; **Taslak** işaretini kaldırıp **💾 Kaydet**.
5. **⚙️ Siteyi oluştur** → hatalar/uyarılar listelenir → **👁️ Siteyi önizle**.
6. GitHub Desktop → *Commit* → *Push*.

**Shopier linki:** Shopier'de ürünü listeleyin, ürün linkini paneldeki *Shopier ürün linki* alanına yapıştırın. Boşsa düğme "WhatsApp ile sipariş", doluysa "Shopier ile satın al" olur. **Fiyat** alanı 0 ise fiyat gösterilmez.
**Adres (slug):** yayından sonra değiştirmeyin.

## 3. Ayarlar sekmesi
Site adı, slogan, ana sayfa metinleri, **site adresi**, **Google indekslesin**, WhatsApp, e-posta, firma unvanı/adresi (yasal sayfadaki sarı **[doldurun]** işaretleri kalkar), iade süresi, kargo bilgisi, görsel filigranı.

## 4. Yayından önce
- [ ] Fiyat, Shopier linki, marka adı, hazırlık süresi (varsayılan 3 iş günü).
- [ ] `iade-teslimat` ve `gizlilik` sayfaları **taslaktır**; hukukçuya kontrol ettirin.
- [ ] ETBİS kaydı ve vergi durumunuz.
- [ ] Reklam/analitik kodu eklerseniz çerez bildirimi gerekir; bu sürümde izleme kodu yoktur.

## 5. Namecheap alan adı ve kalıcı yayın
**Alan adını GitHub Pages'e bağlamak** ([GitHub](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site), [Namecheap](https://www.namecheap.com/support/knowledgebase/article.aspx/9645/2208/how-do-i-link-my-domain-to-github-pages)): Namecheap › Advanced DNS › 4 adet **A Record** (Host `@`): `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` + **CNAME** (Host `www`) `recinilt.github.io.`; GitHub › Settings › Pages › Custom domain. Özel alan adı depo kökündeki siteyi gösterir; yapboz sitesi alan adının kökünde açılacaksa `yapboz` klasörünün **içeriğini** ayrı bir depoya (ya da depo köküne) koyun.
**Namecheap hosting'e FTP ile otomatik yükleme:** `yayin-ayarlari/namecheap-yayinla.yml` dosyasını deponun `.github/workflows/` klasörüne koyun; GitHub › Settings › Secrets and variables › Actions: *Secrets* `FTP_SUNUCU`, `FTP_KULLANICI`, `FTP_SIFRE`; *Variables* `NAMECHEAP_AKTIF=true`.
Kalıcı adrese geçince panel › Ayarlar: **Site adresi** = `https://www.alanadiniz.com/`, **Google indekslesin** = açık → Siteyi oluştur → Commit → Push; sonra Search Console'a `sitemap.xml` gönderin.

## Dosya yapısı
```
index.html, urun/…, sss/, iletisim/, iade-teslimat/, gizlilik/, 404.html, robots.txt, sitemap.xml   ← PANEL ÜRETİR, elle düzenlemeyin
data/urunler.json      ← yapbozlar (tek kaynak)      data/ayarlar.json ← site ayarları
img/<kod>/             ← 1.webp, 2.webp …, og.jpg, video-kapak.webp   video/<kod>.mp4
assets/                ← site.css, site.js, uretici.js (yalnız panel), og.png, ikon.svg
yonetim.html           ← panel          PANELI-AC.bat ← paneli açar (git'e gönderilmez)
yayin-ayarlari/        ← Namecheap FTP iş akışı
```
