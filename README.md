# PALMERA V — Üç Hayat, Tek Şehir

Tarayıcıda çalışan, Türkçe, GTA V tarzı 3B açık dünya oyunu. Dört oyunun birleşimidir:

| Kaynak oyun | PALMERA V'ye kattığı |
|---|---|
| **Palmera Bay (Fakegta)** | Şehir, iç mekânlar, 20 hikâye görevi, polis, ekonomi, işletmeler, telefon, garaj, modifiye, helikopterler, hava durumu |
| **STRIKE OPS** | İskeletli 3B karakterler (Emre, Tuna, SWAT, çete), gerçek silah modelleri, kolların silahı IK ile tutması, birinci şahıs kollar |
| **Rocket Arena 3D** | 22 araçlık low-poly araba paketi (gizli muz araba dahil), araba futbolu: **Roket Stadyumu** |
| **GökSim** | 10 gerçek uçak (F-16, F-15, F/A-18F, Rafale, F-2, F-22, Su-57, SR-71, Boeing 777, A380), 6 serbestlik dereceli uçuş fiziği, hareketli dümenler ve iniş takımı |

## Yenilikler

- **Üç karakter (GTA V gibi):** Can (sokak sürücüsü), Emre (eski özel kuvvetler), Tuna (paralı asker ve pilot). Gökyüzü kamerasıyla aralarında geçiş yapılır. Para, araçlar ve silahlar ortak.
- **Özel yetenekler:** Can → sürüş odağı (arabada zaman yavaşlar), Emre → nişan odağı (yayayken zaman yavaşlar), Tuna → öfke (yarı hasar, iki kat yumruk).
- **Birinci şahıs görünüm:** STRIKE OPS kolları ve silahlarıyla. Üçüncü şahıs da aynı modelleri kullanır.
- **10 silah ve silah çarkı:** yumruk, bıçak, tabanca, ağır tabanca, makineli, pompalı, saldırı tüfeği, karabina, dürbünlü keskin nişancı tüfeği, el bombası. Kafadan vuruş fazla hasar verir.
- **Havaalanı:** pist uzatıldı. Hangardan uçak satın al ya da kirala. Apronda bir Boeing 777, askerî bölümde F-16 ve F-15 durur. Askerî jeti çalarsan 4 yıldız! Havada **İN** = paraşütle atla. Savaş uçaklarında top var.
- **Roket Stadyumu:** Şehrin doğusunda. Arabanla gir, botla 2 dakikalık 1v1 maç yap. Zıplama, nitro ve takviye noktaları var. Kazanırsan para kazanırsın.
- **3+ yıldızda SWAT** gelir, çete üyeleri 3B model, polis arabası ve taksi yeni modellerle.
- **Hileler:** Telefon → Hileler ya da klavyeden yaz: `PARABABA`, `SILAHLAR`, `MUZARABA`, `JETVER`, `POLISYOK`, `CANDOLU`, `GECEGUNDUZ`.

## Kontroller

**Bilgisayar:** WASD hareket · fare kamera · sol tık ateş · sağ tık nişan/dürbün · Tab (basılı tut) silah çarkı · R şarjör · V birinci şahıs · F bin/in/kullan · Shift koş · Boşluk zıpla/el freni · K karakter · B özel yetenek · T telefon · M harita · P duraklat

**Uçakta:** W/S burun aşağı/yukarı · A/D yatış (yerde direksiyon) · Z/X istikamet dümeni · Shift gaz+ · C gaz− · Boşluk fren · G teker · V kokpit · sol tık top · F in ya da paraşütle atla

**Tablet:** Sol joystick · sağ tarafı kaydır = kamera · silah düğmesine uzun bas = silah çarkı · 👁 birinci şahıs · 🔭 dürbün · ⚡ yetenek · sağ üstteki karakter düğmesi = karakter değiştir. Uçakta joystick burun/yatış, GAZ+ / GAZ− / TEKER / ATEŞ / İN.

## GitHub Pages'te yayınlama

Derleme, Node.js ya da sunucu gerekmez; Three.js ve yükleyiciler `lib/` klasöründe yereldir.

1. GitHub'da yeni bir depo aç (örneğin `palmera-v`).
2. Dosyaların hepsini (`index.html`, `.nojekyll`, `lib/`, `js/`, `models/` dahil) deponun **kök dizinine** koy. Zip yaklaşık 9 MB olduğu için iPad'de web yüklemesi yerine Codespaces daha güvenli:
   ```bash
   unzip palmera-v.zip -d .
   git add -A && git commit -m "PALMERA V" && git push
   ```
3. **Settings → Pages → Deploy from a branch**, dal `main`, klasör `/ (root)` → **Save**.
4. Bir iki dakika sonra oyun `https://KULLANICI-ADIN.github.io/palmera-v/` adresinde açılır.

Yerelde denemek için: `python3 -m http.server 8000` → `http://localhost:8000` (dosyayı çift tıklayarak açma; modüller yerel sunucu ister).

## Notlar

- Kayıtlar tarayıcıda `pv5:` önekiyle tutulur, aynı github.io adresindeki Palmera Bay kayıtlarıyla karışmaz.
- Uçak modelleri ilk binişte yüklenir (her biri 0,1–0,8 MB). Karakter, silah ve araba modelleri açılışta yüklenir.
- Grafik kalitesi ⚙ düğmesiyle değişir; tablette düşük kalite ile başlar.
- Modellerin kaynak ve lisansları kendi projelerindeki gibidir (kullanıcının sağladığı modeller).

## Dosyalar

`boot.js` açılış · `assets.js` model yükleyici · `gtahuman.js` iskeletli insanlar · `carpack.js` araba paketi ve boyama · `arsenal.js` birinci şahıs, dürbün, el bombası, silah çarkı · `gs_*.js` GökSim fiziği · `aviation.js` uçaklar ve havaalanı · `stadium.js` Roket Stadyumu · `trio.js` üç karakter · `palmera.js` telefon uygulamaları ve hileler · `js/rig.js` STRIKE OPS IK · geri kalanı Palmera Bay'in şehir ve oyun dosyaları.
