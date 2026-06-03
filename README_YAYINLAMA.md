# Sinema Seyircisi Anketi — Çevrimiçi Form

Kalan ~29 katılımcının anketi internetten doldurabilmesi için hazırlanan web formu.
Onam/görüşme formuyla aynı altyapı: **GitHub Pages** (form sayfası) + **Google Apps Script** (yanıtları Google E-Tablosu'na kaydeder).

## Dosyalar
- `index.html` — anketin kendisi (D1–D9, K1–K4, S1–S29 + il + görüşme onayı + iletişim). Tek dosya, mobil uyumlu.
- `Code.gs` — Apps Script alıcı kodu (yanıtı E-Tablosu'na satır olarak ekler).
- `_gen_form.py` — `index.html`'i anket sorularından üreten script (soru düzenlemesi gerekirse).

## Kurulum (tek seferlik)

### 1. Apps Script'i kur
1. https://script.google.com → **Yeni proje**.
2. `Code.gs` içeriğini yapıştır (varsayılan kodu sil).
3. **Dağıt → Yeni dağıtım → tür: Web uygulaması**
   - *Çalıştıran:* **Ben**
   - *Erişimi olan:* **Herkes** (anonim erişim — katılımcı Google hesabı gerektirmesin)
4. Yetki iste → onayla. Çıkan **`…/exec` URL'sini** kopyala.
   - İlk açılışta Drive hesabında **"Sinema Anket Yanitlari"** adlı e-tablo otomatik oluşur; `Yanitlar` sayfasına yazılır.
   - (İsteğe bağlı: önce kendin bir e-tablo açıp ID'sini `Code.gs` içindeki `SHEET_ID`'ye yazabilirsin.)

### 2. Form sayfasına URL'i bağla
`index.html` içinde şu satırı bul ve `/exec` URL'ini yapıştır:
```js
var SCRIPT_URL = "BURAYA_APPS_SCRIPT_URL";
```

### 3. GitHub Pages'e yükle
1. https://github.com/audienceresearchh-bit → **New repository** → ad: `anket-formu` → Public.
2. `index.html`'i yükle (Add file → Upload files → commit).
3. **Settings → Pages → Branch: main / root → Save.**
4. Birkaç dakika sonra canlı:
   **https://audienceresearchh-bit.github.io/anket-formu/**

Bu linki katılımcılara gönder. Her gönderim E-Tablosu'na yeni satır olarak düşer.

## Notlar
- Zorunlu sorular: D1 (yaş), D2 (cinsiyet), D3 (eğitim), D8 (sınıf), S6 (film kategorisi), İl. Boş bırakılırsa form uyarır.
- Çoktan seçmeli (S3, S23, S26, S27) sorularda işaretler virgülle (ör. `1,4,7`) tek hücrede tutulur.
- Matris sorular satır bazında ayrı kolonlara açılır (ör. `K1_1`…`K1_9`).
- E-Tablo kolon sırası ana veri kodlarıyla uyumlu → 1212 kişilik ana veri setiyle birleştirme kolaylaşır.
- Form ile `Code.gs` içindeki `FIELDS` listesi **birebir aynı** olmalı; soru eklenirse `_gen_form.py` yeniden çalıştırılıp `Code.gs`'teki liste de güncellenmeli.
