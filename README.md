# PALMERA VI — Metro Vice

Tarayıcıda çalışan, Türkçe, GTA VI havasında 3B açık dünya oyunu. İki oyunun birleşimidir:

| Kaynak | PALMERA VI'ya kattığı |
|---|---|
| **o (Metro Vice IV)** | **Harita:** adalar, kıyılar, göl, 105 yol ve köprü, semtler, simge yerler ve haritanın çizimi (telefondaki harita) |
| **PALMERA V** | Geri kalan her şey: üç karakter, 20 hikâye görevi, iç mekânlar, ekonomi, telefon, garaj, modifiye, polis ve SWAT, 10 silah, 22 araba, helikopterler, 10 gerçek uçak ve uçuş fiziği, Roket Stadyumu, hava durumu, hileler |

## Metro Vice'ta neler var

| Semt | İçinde |
|---|---|
| **Downtown** | Gökdelenler, Plaza (çatıda helikopter), Karakol, Hastane, Oto Galeri |
| **Little Italy** | Market 24/7, Moda Giyim, Silahçı, Altın Köşe kuyumcusu, Kıyı Modifiye ve oto yıkama (marinada) |
| **Eski Şehir** | Evin ve garajın (oyun burada başlar) |
| **Vice Beach / Ocean Drive** | Art deco oteller, gece yanan neonlar, geniş plaj, cankurtaran kuleleri, iskele, heli pisti, Neon Kulüp, Kıyı Burger, Yol Üstü Benzinlik |
| **Kuzey Tepeleri** | Villalar, kıvrımlı tepe yolları, Fener Tepesi (deniz feneri ve anten) |
| **Palm Heights** | Sahil Villası (havuzlu), lüks evler, marina |
| **Westwood** | Müstakil evler, Roket Stadyumu |
| **Sanayi / Güney Rıhtımı** | Fabrikalar, konteyner limanı ve vinçler, Kızıl Akrep deposu |
| **Merkez Park Adası** | Park ve göl |
| **Metro Havalimanı** | Pist, terminal, kule, uçak hangarı, apronda B777, askerî bölümde F-16 ve F-15 |
| **Blackrock** | Cezaevi adası |

Yeni olanlar:

- Bir semte girince ekranın sağ altında **semt adı** görünür (GTA tarzı).
- Gece Vice Beach ve Ocean Drive otellerinin **neon şeritleri** yanar.
- Deniz kıyıda turkuaz, açıkta lacivert. Plajlarda dalga köpüğü var.
- Kuzey Tepeleri'nde gerçek **yükselti** var. Tepe Yarışı görevi Fener Tepesi'ne çıkan yolda geçer.
- Hikâye görevleri yeni haritaya taşındı. Çiftlik yerine limandaki **Kızıl Akrep deposu**, Kartal Tepesi yerine **Fener Tepesi**, otoyol yerine **Atlantik Otoyolu** var.
- Tepe yolları artık yerin içinden geçmiyor: yol, kaldırım ve arazi aynı yükseklik alanını kullanıyor.

## Hikâye: 40 görev

| Bölüm | Görevler | Konu |
|---|---|---|
| 1 | 1–10 | Kızıl Akrepler çetesi, Eski Şehir'den limana |
| 2 | 11–20 | Kemal Doruk, Fener Tepesi'ndeki son çatışma |
| 3 · Köpekbalıkları | 21–30 | Denizden gelen kartel: konteyner limanı, Ocean Drive gece yarışı, Palm Heights marinası, köprü barikatı, helikopterle keşif, ViceGram turu, Blackrock kapısı, kaçakçı kamyonu, stadyum maçı, liman karargâhı |
| 4 · Büyük Vurgun | 31–40 | Mira ile Union Bank soygunu: kaçış arabaları, kamera kutuları, jet dersi, rüşvet, hastaneye yetiştirme, soygun, uçakla kaçış, Blackrock firarı ve Tiburón'la final |

## Kontroller

**Bilgisayar:** WASD hareket · fare kamera · sol tık ateş · sağ tık nişan/dürbün · Tab (basılı tut) silah çarkı · R şarjör · V birinci şahıs · F bin/in/kullan · Shift koş · Boşluk zıpla/el freni · K karakter · B özel yetenek · T telefon · M harita · P duraklat

**Uçakta:** W/S burun aşağı/yukarı · A/D yatış (yerde direksiyon) · Z/X istikamet dümeni · Shift gaz+ · C gaz− · Boşluk fren · G teker · V kokpit · sol tık top · F in ya da paraşütle atla

**Tablet:** Sol joystick · sağ tarafı kaydır = kamera · silah düğmesine uzun bas = silah çarkı · 👁 birinci şahıs · 🔭 dürbün · ⚡ yetenek · sağ üstteki karakter düğmesi = karakter değiştir.

Haritayı telefondan aç (📱 → Harita). Haritaya dokunursan GPS hedefi seçilir.

## GitHub Pages'te yayınlama

Derleme, Node.js ya da sunucu gerekmez. Three.js ve yükleyiciler `lib/` klasöründe.

1. Dosyaların hepsini (`index.html`, `.nojekyll`, `lib/`, `js/`, `models/`, `assets/` dahil) deponun **kök dizinine** koy. Zip büyük olduğu için iPad'de Codespaces daha güvenli:
   ```bash
   unzip -o palmera-vi.zip -d .
   git add -A && git commit -m "PALMERA VI" && git push
   ```
2. **Settings → Pages → Deploy from a branch**, dal `main`, klasör `/ (root)` → **Save**.
3. Bir iki dakika sonra oyun `https://KULLANICI-ADIN.github.io/DEPO-ADI/` adresinde açılır.

Yerelde denemek için: `python3 -m http.server 8000` → `http://localhost:8000`

## Notlar

- Kayıtlar tarayıcıda `pv6:` önekiyle tutulur. Harita değiştiği için PALMERA V kayıtları yeni oyuna taşınmaz.
- Şehir açılışta haritadan üretilir: yaklaşık 1.200 bina, 39 km yol, kaldırımlar ve köprüler.
- Tablette düşük grafik kalitesiyle başlar. Uzaktaki ağaçlar ve sokak eşyaları performans için çizilmez. Kalite ⚙ düğmesiyle değişir.
- Harita çizimi (`assets/metrovice.webp`) o oyunundan alındı. Modellerin kaynak ve lisansları kendi projelerindeki gibidir.

## Dosyalar

`metro.js` Metro Vice haritası (kara, yollar, kıyı uzaklık alanı, zemin yüksekliği, şehir planı, özel yerler) · `world.js` şehri kurar (arazi, yollar, kaldırımlar, köprüler, binalar, iç mekânlar, su) · `region.js` havalimanı, benzinlik, depo, Fener Tepesi, cezaevi, liman vinçleri, marinalar, plaj · `vice.js` semt adı · geri kalanı PALMERA V'in oyun dosyaları (yeni haritaya uyarlandı).
