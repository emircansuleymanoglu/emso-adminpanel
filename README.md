# Test Mağaza (Ücretsiz Demo Şablon)

Bu repo/dosya seti **statik** bir demo mağazadır:
- Ürün listesi + ürün detay sayfaları
- Demo sepet (localStorage)
- Netlify Forms ile iletişim formu (Netlify'de çalışır)
- Domain bağlamaya hazır

## 1) Lokal çalıştırma
Basitçe dosyaya çift tıklayabilirsin ama `fetch()` nedeniyle en sağlıklısı küçük bir local server:
- VS Code -> Live Server
- veya Python: `python -m http.server 5173`

Sonra tarayıcıdan: http://localhost:5173

## 2) Netlify ile ÜCRETSİZ yayın (en kolay)
1. Netlify hesabı aç
2. Add new site -> Deploy manually
3. Bu klasörün içeriğini sürükle-bırak
4. Site hazır: https://xxxx.netlify.app

## 3) Domain bağlama (ücretsiz)
Netlify -> Site settings -> Domain management -> Add domain
Netlify sana DNS kayıtlarını söyler:
- `www` için CNAME
- apex (`@`) için A record

DNS'i domain aldığın panelden gir.

## Ürünleri düzenleme
`/assets/products.json` içinden isim, fiyat, görsel, slug değiştir.
Her ürün için `/products/<slug>.html` sayfası var.

> Not: İstersen sonraki aşamada ürün sayfalarını tek bir template ile otomatik üretiriz.

## Admin Panel (Decap CMS) — Ücretsiz

Bu projede `/admin` altında ücretsiz bir admin panel vardır. Ürünleri, sayfaları, CSS/JS dosyalarını web arayüzünden düzenleyebilirsin.

### Netlify üzerinde açılması gerekenler
1) Netlify → Site → **Integrations** / **Identity**: Enable  
2) Identity ayarları:
   - Registration: **Invite only** (önerilir) veya açık
3) Netlify → Site → **Identity → Services**: **Git Gateway** → Enable
4) Sonra `https://SENINDOMAININ/admin` adresinden giriş yap.

### Ürün yönetimi
- Ürünler `assets/products.json` dosyasında tutulur (CMS bunu otomatik yönetir).
- Ürün görselleri `assets/uploads/` klasörüne yüklenir.

### Toplu ürün içe aktarma (CSV)
- `tools/products.csv` örnek dosyadır.
- CSV hazırlayıp şunu çalıştır:
  `python tools/import_products_csv.py tools/products.csv`
- Sonra oluşan `assets/products.json` dosyasını repoya commit edip Netlify’ye deploy edebilirsin.
