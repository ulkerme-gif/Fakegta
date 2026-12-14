# Palmera Bay 2.0

Tarayıcıda çalışan, Türkçe, 3B açık dünya oyunu. Mevcut şehir, 10 hikâye görevi, araçlar, helikopterler, mağazalar, işletmeler, taksi ve ambulans işleri korunmuştur.

## GitHub Pages ile yayınlama

1. Bu ZIP'i açın. İçindeki `index.html`, JavaScript dosyaları, CSS ve `.nojekyll` dahil bütün dosyaları GitHub deponuzun kök dizinine yükleyin. Eski `Ddd` dosyasını GitHub deponuzdan ayrıca silin (ZIP'te artık yoktur).
2. GitHub'da **Settings → Pages → Build and deployment** bölümünde **Deploy from a branch** seçin.
3. Branch olarak `main`, folder olarak `/(root)` seçip kaydedin. GitHub Pages'ın verdiği bağlantıyı açın.

Node.js, npm, derleme veya arka uç gerekmez. Dosya yolları göreli olduğundan proje alt dizininden de çalışır. Three.js 0.160.0 sabit sürümü CDN üzerinden yüklenir; ilk CDN çalışmazsa diğer iki CDN denenir. Oynamak için WebGL ve internet bağlantısı gerekir. Bir CDN indirme sorunu varsa açılışta açıklayıcı hata gösterilir.

Yerel deneme (isteğe bağlı): depo dizininde `python3 -m http.server 8000` komutunu çalıştırın, `http://localhost:8000` adresini açın.

## Yeni özellikler

- Haritaya tıklayarak GPS hedefi seçme, hedefe olan mesafe ve yön göstergesi. GPS çizgisi kuş uçuşudur; sokak bazında rota hesaplamaz.
- Telefon → Keşif: 12 altın jeton, her biri $150; 6 noktalı tekrarlanabilir araç turu, süre bonusu, kişisel rekor.
- Telefon → Başarımlar: 9 ödüllü başarım, yürüme/sürüş/uçuş mesafeleri ve görev istatistikleri.
- Telefon → Ayarlar: açık, bulutlu, yağmurlu ve otomatik değişen hava durumu.
- Duraklatma ekranı, menüler açıkken simülasyonu dondurma, 25 saniyelik otomatik kayıt, güvenli konumdan devam etme, ses tercihini saklama.
- Mobil ekranlara uyarlanmış HUD, grafik ayarları, daha seyrek minimap güncellemesi ve görev çakışmalarının önlenmesi.

- Yeni oyun: başlık ekranındaki **YENİ OYUN** düğmesi (kayıt varsa görünür), duraklatma menüsü veya Telefon → Ayarlar. Onay penceresinden sonra para, araçlar, silahlar, görevler, işletmeler, kıyafetler, jetonlar ve başarımlar silinir; grafik, ses ve hava ayarları korunur.
- Hikâyenin ikinci bölümü "Doruk'un Gölgesi": 10 yeni görev (toplam 20). Kulüp pususu, Kartal Dağı yarışı, havaalanında kargo, karakoldan dosya, iskele pususu, zırhlı araç, gece helikopter uçuşu, otoyolda konvoy, hain komiser ve zirvede son hesaplaşma. Son görevin ödülü kendi helikopterin.
- Helikopterler artık doğu bölgesinin tamamında (dağ ve havaalanı dahil) uçabiliyor.

## Kontroller

WASD / ok tuşları: hareket veya sürüş; fare: kamera; F/E: etkileşim; Shift: koş/nitro; Space: zıplama/el freni; T: telefon; M: harita; P: duraklat; V: kamerayı sıfırla; Q/1–5: silah; R: şarjör; H: korna. Mobilde ekran kontrollerini kullanın.

Kayıtlar tarayıcı localStorage alanındadır. Eski kayıt anahtarları korunmuştur. Güvenli açık alanda yürürken konum, sağlık, zırh ve saat kaydedilir. Aktif görev, araç içi, kapalı alan veya polis takibi sırasında yalnızca kalıcı ilerleme kaydedilir; aktif görev aşaması yeniden yüklenmez. Farklı tarayıcı/cihaz arasında kayıtlar otomatik taşınmaz. Eski CDN bağımlılığı sürmektedir.

## Test

Node.js mevcutsa `node tests/expansion.test.cjs` ile yeni sistemlerin mantık testlerini çalıştırabilirsiniz. JavaScript sözdizimi kontrolü: `for f in *.js; do node --check "$f"; done`. Testler WebGL render'ı yerine kayıt/GPS/tur/istatistik mantığını taklit nesnelerle doğrular. Tam tarayıcı testi için GitHub Pages bağlantısı ve WebGL gerekir.
