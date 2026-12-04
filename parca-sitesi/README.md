# Parça Atölyesi — 3D baskı araç parçası satış sitesi

Statik (sunucusuz) site. Ürünler `data/urunler.json` dosyasında tutulur; **yonetim.html** paneli bu dosyadan tüm sayfaları üretir. Ödeme Shopier'de, iletişim WhatsApp'tan yapılır.

---

## 1. İlk kurulum (bir kez)

1. **GitHub'da yeni depo** açın (ör. `parca-sitesi`, *Public*).
2. **GitHub Desktop** → *File › Clone repository* → depoyu bilgisayarınıza indirin.
3. Bu klasördeki **tüm dosyaları** (gizli `.github`, `.htaccess`, `.nojekyll` dahil) indirdiğiniz depo klasörüne kopyalayın.
4. GitHub Desktop → özet yazın → **Commit to main** → **Push origin**.
5. GitHub'da depo → **Settings › Pages** → *Source: Deploy from a branch* → *Branch: main / (root)* → **Save**.
   Birkaç dakika sonra site `https://KULLANICIADI.github.io/parca-sitesi/` adresinde açılır.

> GitHub Pages kuralları e-ticaret sitesini kalıcı barındırmaya izin vermez; bu adres yalnız **deneme dönemi** içindir. Ayarlardaki **“Google indekslesin” kapalı** kalsın (sayfalar `noindex` olur). Kalıcı yayın için bölüm 5'e bakın.

## 2. Günlük kullanım: ürün ekleme

1. Depo klasörünü **VS Code** ile açın → `yonetim.html` üzerinde sağ tık → **Open with Live Server**.
   (Panel **Chrome veya Edge** ister; Firefox klasöre yazamaz.)
2. **📁 Site klasörünü seç** → depo klasörünü seçin → *Düzenlemeye izin ver*. Panel klasörü hatırlar.
3. Ürünü ekleyin:
   - **JSON içe aktar** sekmesi → **📋 Claude talimatını kopyala** → Claude'a parça bilgisiyle yapıştırın → dönen JSON'u kutuya yapıştırın → **Kontrol et** → **İçe aktar**.
   - Açılan formda **fotoğrafları sürükleyin** (WebP'ye çevrilir, küçültülür, EXIF silinir).
   - İsterseniz **360° karelerini** yükleyin (aşağıya bakın).
   - **Taslak** işaretini kaldırın → **💾 Kaydet**.
4. **⚙️ Siteyi oluştur** → hatalar/uyarılar listelenir.
5. **👁️ Siteyi önizle** ile kontrol edin.
6. GitHub Desktop → **Commit to main** → **Push origin**. Site birkaç dakikada güncellenir.

### Shopier linki
Shopier uygulamasında ürünü listeleyin → ürünün altındaki linki (ör. `https://www.shopier.com/655165`) paneldeki **Shopier ürün linki** alanına yapıştırın. Link boşsa düğme **“WhatsApp ile sipariş”** olur.

### Akıllı “Satın al” ve Shopier sipariş notu
- Ziyaretçi aracını seçmişse ve parça **uyumluysa**, “Satın al” doğrudan Shopier'i açar.
- Araç seçilmemişse ya da uyum belirsizse küçük bir panel açılır: **Aracını seç** · **WhatsApp'tan uyum sor** · **Yine de satın al**.
- **Shopier'de bir kez yapın:** her ürünün listeleme ekranındaki *sipariş özelleştirme notu* alanını açıp “Araç marka / model / yıl” sorusunu yazın. Böylece panelden geçmeden alan müşterinin araç bilgisi de siparişe gelir; basmadan önce kontrol edersiniz.
- GA4'te olaylar: `satin_al_panel_ac`, `satin_al_tikla` (durum: uyumlu / arac-yok / hayir / yil / liste-yok), `whatsapp_tikla`.

### 360° fotoğraf (STL çalınmadan döndürme)
Sitede 3D model dosyası **yoktur**; döndürme, basılmış parçanın fotoğraflarından yapılır.
- Parçayı döner tablaya (veya üzerine açı işaretlediğiniz bir kartona) koyun, telefonu sabitleyin.
- **24 kare** (15°'de bir) yeterli; daha akıcı için 36 veya 72.
- Sabit ışık, düz arka plan; dosya adları sıralı olsun (`IMG_001`, `IMG_002`…).
- Panelde **🔄 360° karelerini yükle** → hepsini seçin.

## 3. Ayarlar sekmesi (ilk girişte doldurun)
- **Site adresi**: deneme döneminde `https://KULLANICIADI.github.io/parca-sitesi/`, kalıcıda `https://www.alanadiniz.com/`.
- **WhatsApp**: `905056279048` (hazır). **E-posta**: hazır.
- **Firma unvanı, adres, vergi no**: yasal sayfalarda sarı **[doldurun]** işaretleri bunlar girilince kalkar.
- **GA4 ölçüm kimliği** (`G-…`): girilince çerez bandı otomatik açılır; ziyaretçi **kabul etmeden** Google kodu yüklenmez.
- **Filigran**: ör. `alanadiniz.com` — yeni yüklenen fotoğraflara eklenir.

## 4. Yayına almadan önce yapılacaklar (yasal)
- [ ] **ETBİS kaydı** (e-Devlet › Elektronik Ticaret Bilgi Sistemi) — faaliyete başlamadan önce zorunlu. Doğrulama linkini Ayarlar'a girin.
- [ ] Vergi mükellefiyeti / esnaf muafiyeti durumunuzu mali müşavirle netleştirin.
- [ ] `iade`, `mesafeli-satis`, `kvkk`, `cerez` sayfaları **taslaktır** — bir hukukçuya kontrol ettirin.
- [ ] Ürün metinlerinde araç markasını yalnız **“… uyumlu”** biçiminde kullanın; logo/amblem içeren parça satmayın. Panel “orijinal ürün / logolu” gibi ifadeleri uyarır.

## 5. Namecheap'e geçiş (kalıcı yayın)
1. Namecheap'te alan adını hosting'e bağlayın; cPanel › **SSL/TLS Status** ile ücretsiz SSL'in aktif olduğunu kontrol edin.
2. cPanel › **FTP Accounts**: yalnız `public_html` klasörüne erişen bir FTP hesabı açın.
3. GitHub depo › **Settings › Secrets and variables › Actions**:
   - *Secrets*: `FTP_SUNUCU` (ör. `ftp.alanadiniz.com`), `FTP_KULLANICI`, `FTP_SIFRE`
   - *Variables*: `NAMECHEAP_AKTIF` = `true` (isteğe bağlı `FTP_KLASOR`, varsayılan `./public_html/`)
4. Panel › Ayarlar: **Site adresi** = `https://www.alanadiniz.com/`, **Google indekslesin** = açık → **Siteyi oluştur** → Commit → Push.
   Artık her push'ta GitHub Actions değişen dosyaları Namecheap'e yükler (Actions sekmesinden izlenir). Panel ve kaynak JSON dosyaları sunucuya **yüklenmez**.
5. **Google Search Console** → alan adını ekleyin (HTML etiketi yöntemi: kodu Ayarlar › *Search Console doğrulama kodu*na yazıp siteyi yeniden oluşturun) → **Sitemaps** › `sitemap.xml` gönderin.
   Search Console › *Ayarlar › Kargo ve iade* bölümünden kargo/iade bilgilerinizi girebilirsiniz.
6. GitHub Pages'i kapatmak için: depo › Settings › Pages › *Unpublish*.

## Dosya yapısı
```
index.html, parca/…, arac/…, kategori/…, 404.html,     ← PANEL ÜRETİR, elle düzenlemeyin
iletisim/, hakkimizda/, sss/, iade/, mesafeli-satis/, kvkk/, cerez/
sitemap.xml, robots.txt, site.webmanifest, data/katalog.json
data/urunler.json      ← ürünler (tek kaynak)
data/ayarlar.json      ← site ayarları
data/araclar.json      ← “Aracını seç” listesi
data/uretilen.json     ← panelin ürettiği dosyaların listesi (eski sayfaları silmek için)
img/<ürün kodu>/       ← 1.webp, 2.webp …  ve spin/01.webp …
assets/                ← site.css, site.js, spin.js, fuse.min.mjs (Fuse.js 7.5.0, Apache-2.0), uretici.js (yalnız panel)
yonetim.html           ← panel (sunucuya yüklenmez)
.github/workflows/namecheap-yayinla.yml, .htaccess
```

## Notlar
- Bir ürünün **adresini (slug) yayından sonra değiştirmeyin**; Google'daki bağlantı kırılır.
- Örnek ürünler (P0001–P0003, “ÖRNEK”) yalnız gösterim içindir; panelden silin.
- İngilizce / dolar ile yurt dışı satış sonradan eklenebilir: tüm arayüz metinleri `assets/uretici.js` ve `assets/site.js` içinde toplu durur.
