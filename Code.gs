/**
 * Sinema Seyircisi Anketi — Apps Script (Web App / doPost)
 * Gelen anket yanitini:
 *   1) bir Google E-Tablosu'na satir olarak ekler,
 *   2) bildirim e-postasi olarak TO_EMAIL adresine gonderir.
 *
 * KURULUM:
 *  1) Bu kodu yeni bir Apps Script projesine yapistirin.
 *  2) TO_EMAIL'i kendi adresinizle degistirin.
 *  3) Dagit > Yeni dagitim > Web uygulamasi:
 *       - Calistiran: Ben
 *       - Erisim: Herkes (anonim)
 *     Yetkilendirme ekraninda E-Tablo + Gmail gonderme izinlerini onaylayin.
 *  4) Olusan /exec URL'sini index.html icindeki SCRIPT_URL'e yapistirin.
 */

var TO_EMAIL = 'audienceresearchh@gmail.com';   // bildirimlerin gidecegi adres
var SHEET_ID = '';                              // bos = otomatik tablo olusur
var SHEET_NAME = 'Yanitlar';

// Kolon sirasi — index.html ile BIREBIR ayni (degistirmeyin)
var FIELDS = [
"zaman_damgasi","D1","D2","D3","D4_metin","D4","D5","D6","D7_1","D7_2","D8","D9_1","D9_3",
"K1_1","K1_2","K1_3","K1_4","K1_5","K1_6","K1_7","K1_8","K1_9","K2_1","K2_2","K2_3","K2_diger",
"K3_1","K3_2","K3_3","K3_4","K3_5","K3_6","K4",
"S1_1","S1_2","S1_3","S1_4","S1_5","S1_6","S1_7","S1_8","S2","S3",
"S4_1","S4_2","S4_3","S4_4","S4_5","S4_6","S4_diger","S5","S6","S7",
"S8_1","S8_2","S8_3","S8_4","S8_5","S8_6","S8_7","S8_8","S8_9","S8_10","S8_11","S8_12","S8_13",
"S9_1","S9_2","S9_3","S9_4","S9_5","S9_6","S9_7","S10","S11","S11_metin","S12","S13","S14","S15",
"S16_1","S16_2","S16_3","S16_4","S16_5","S16_6","S16_7","S16_8","S16_9","S16_10","S16_11",
"S17","S18","S19","S20",
"S21_1","S21_2","S21_3","S21_4","S21_5",
"S22_1","S22_2","S22_3","S22_4","S22_5","S22_6","S22_7","S22_8","S22_9","S22_10","S22_11","S22_12","S23",
"S24_1","S24_2","S24_3","S24_4","S24_5","S24_6","S24_7","S24_8","S24_9","S24_10",
"S25_1","S25_2","S25_3","S25_4","S25_5","S26","S27",
"S28_1","S28_2","S28_3","S29_1","S29_2","S29_3","S29_4",
"IL","IL_diger","gorusme","ad_soyad","telefon","eposta"
];

function getSheet_() {
  var ss;
  if (SHEET_ID) {
    ss = SpreadsheetApp.openById(SHEET_ID);
  } else {
    var files = DriveApp.getFilesByName('Sinema Anket Yanitlari');
    ss = files.hasNext() ? SpreadsheetApp.open(files.next())
                         : SpreadsheetApp.create('Sinema Anket Yanitlari');
  }
  var sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(FIELDS);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Maildeki ozet icin onemli alanlarin okunur etiketleri
var LABELS = {
  D1:'Yaş', D2:'Cinsiyet', D3:'Eğitim', D4_metin:'Meslek', D8:'Sınıf',
  D7_2:'Aylık gelir (TL)', S6:'Film kategorisi', IL:'İl', IL_diger:'İl (diğer)',
  gorusme:'Görüşmeye katılır mı?', ad_soyad:'Ad Soyad', telefon:'Telefon', eposta:'E-posta'
};
var VAL = {
  D2:{1:'Kadın',2:'Erkek',3:'Belirtmedi'},
  D3:{1:'İlkokul',2:'Ortaokul',3:'Lise',4:'Lisans',5:'Lisansüstü'},
  D8:{1:'Alt',2:'Orta',3:'Orta-Üst',4:'Üst',5:'Fikrim yok'},
  S6:{1:'Popüler',2:'Bağımsız',3:'Fark etmez'},
  gorusme:{1:'EVET',2:'Hayır'}
};

function lookup_(f, v) {
  if (v === '' || v === undefined || v === null) return '';
  if (VAL[f] && VAL[f][v] !== undefined) return VAL[f][v];
  return v;
}

function sendMail_(data, now) {
  var ad = data.ad_soyad || 'İsimsiz katılımcı';
  var il = data.IL === 'Diğer' ? (data.IL_diger || 'Diğer') : (data.IL || '-');
  // ozet kutusu
  var ozet = '';
  ['ad_soyad','D1','D2','D3','D8','D7_2','S6','IL','gorusme','telefon','eposta'].forEach(function(f){
    var v = lookup_(f, data[f]);
    if (v !== '') ozet += '<tr><td style="padding:4px 10px;color:#5b2c83;font-weight:600">'+(LABELS[f]||f)+'</td><td style="padding:4px 10px">'+v+'</td></tr>';
  });
  // tum yanitlar (bos olmayan)
  var detay = '';
  FIELDS.forEach(function(f){
    if (f === 'zaman_damgasi') return;
    var v = data[f];
    if (v !== '' && v !== undefined && v !== null)
      detay += '<tr><td style="padding:2px 8px;border:1px solid #eee;color:#555">'+f+'</td><td style="padding:2px 8px;border:1px solid #eee">'+v+'</td></tr>';
  });
  var html =
    '<div style="font-family:Segoe UI,Arial,sans-serif;color:#26203a">'
    + '<h2 style="color:#5b2c83">Yeni Anket Yanıtı</h2>'
    + '<p style="color:#777">'+now+' · '+il+'</p>'
    + '<table style="border-collapse:collapse;margin-bottom:18px">'+ozet+'</table>'
    + '<details><summary style="cursor:pointer;color:#7e3ff2;font-weight:600">Tüm yanıtlar (kodlu)</summary>'
    + '<table style="border-collapse:collapse;font-size:13px;margin-top:8px">'+detay+'</table></details>'
    + '<p style="color:#999;font-size:12px;margin-top:16px">Yanıtın yapılandırılmış hali "Sinema Anket Yanitlari" e-tablosundadır.</p>'
    + '</div>';
  MailApp.sendEmail({
    to: TO_EMAIL,
    subject: 'Yeni Anket Yanıtı — ' + ad + ' (' + il + ')',
    htmlBody: html
  });
}

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var lock = LockService.getScriptLock();
    lock.waitLock(20000);
    var now;
    try {
      var sh = getSheet_();
      now = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd HH:mm:ss');
      var row = FIELDS.map(function(f) {
        if (f === 'zaman_damgasi') return now;
        return (data[f] !== undefined && data[f] !== null) ? data[f] : '';
      });
      sh.appendRow(row);
    } finally {
      lock.releaseLock();
    }
    try { sendMail_(data, now); } catch (mailErr) { /* mail hatasi kaydi engellemesin */ }
    return ContentService.createTextOutput(JSON.stringify({ok: true}))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: String(err)}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  return ContentService.createTextOutput('Anket alici aktif.');
}
