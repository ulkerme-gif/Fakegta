'use strict';
// PALMERA VI — hikâyenin 3. ve 4. bölümü (görev 21–40), Metro Vice haritasına göre
// Bölüm 3 "Köpekbalıkları": denizden gelen kartel limanı, marinaları ve köprüleri ele geçirmeye çalışıyor.
// Bölüm 4 "Büyük Vurgun": Mira ile Union Bank soygunu, uçakla kaçış ve kartelin sonu.
// Yeni karakterler: Mira (soygun uzmanı), Rafael "Tiburón" Duarte (kartelin lideri), Lale (ViceGram fenomeni)

// ---- yardımcılar
const wantStars=n=>addHeat(Math.max(0,STAR_T[n-1]-game.heat+0.5));
// kovalayan araç: uzakta yol ağıyla oyuncuya yaklaşır, yakında doğrudan çarpmaya gelir
function chaseDrive(c,dt,top){if(!c||c.burnt||c.health<=0)return;if(!c.ai)c.ai={};const d=Math.hypot(player.x-c.x,player.z-c.z);let target;
  if(d<40){c.input.steer=clamp(-angDiff(c.h,Math.atan2(player.x-c.x,player.z-c.z))*2.6,-1,1);target=top||24;}else target=aiRoad(c,chooserTowardPlayer,top||22);
  c.input.thr=c.speed<target?1:0.15;c.input.brake=false;c.input.hb=false;}
function storyCar(type,color,p,role){const c=new Car(type,color);c.place(p.x,p.z,p.h??0);c.role=role||'empty';c.keep=true;cars.push(c);return c;}
function chaserCar(type,color,p){const c=storyCar(type,color,p,'script');c.ai={};return c;}
function releaseCar(c){if(!c)return;c.keep=false;if(c.role==='script')stopScript(c);}
const planeNear=(r,R)=>{const p=player.plane;return p&&Math.hypot(p.x-r.x,p.y-r.y,p.z-r.z)<R;};
const heliNear=(r,R)=>{const h=player.heli;return h&&Math.hypot(h.x-r.x,h.y-r.y,h.z-r.z)<R;};
const ringAt=(u,v,y)=>({...A2W(u,v),y});
// bir noktanın etrafında yürünebilir, engelsiz yerler bul (bina/ağaç/su içine düşmesin)
function spotsAround(c,n,r){const out=[];for(let k=0;k<64&&out.length<n;k++){const a=k*2.399,d=r*(0.45+0.55*((k*7)%11)/10),x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;
  if(!walkOK(x,z)||SDF.at(x,z)>-1)continue;const q=queryStatics(x,z,1.2);let ok=true;for(let i=0;i<q;i++){const o=QR[i];if(o.camOnly)continue;const dd=o.circle?Math.hypot(x-o.x,z-o.z)-o.r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1));if(dd<1.2){ok=false;break;}}
  if(ok&&!out.some(p=>Math.hypot(p.x-x,p.z-z)<2.5))out.push({x,z});}
  while(out.length<n)out.push({x:c.x+out.length*0.8,z:c.z});return out;}
const MIRA_LOOK={female:true,skin:0xc68642,shirt:0x8e44ad,pants:0x1f1f1f,shoes:0xf2f2f2,hair:0x2a1a12,cap:null,hairStyle:'long'};
const LALE_LOOK={female:true,skirt:true,skin:0xf1c27d,shirt:0xff7eb6,pants:0xf2f2f2,shoes:0xff7eb6,hair:0xf2d16b,cap:null,hairStyle:'long'};
// yolcu taşıma adımı: araçtan inip uzaklaşırsan başarısız
const carryFail=(msg)=>(s,dt)=>{s.noCar=player.car?0:(s.noCar||0)+dt;return s.noCar>9&&msg;};

// oyuncu başka bir helikoptere/jete binerse (ör. kendi helikopteri) görev onunla devam eder; görevin yedeği kaldırılır
function adoptHeli(s){const h=player.heli;if(h&&h!==s.hc){if(s.hc&&!s.hc.occupied&&!s.hc.owned&&!s.hc.home&&helis.includes(s.hc))s.hc.remove();s.hc=h;}}
// heli pistinde zaten bir helikopter (ör. oyuncunun kendi helikopteri) duruyorsa onu kullan, üst üste iki tane koyma
function heliAtPort(color){for(const h of helis)if(!h.burnt&&!h.occupied&&Math.hypot(h.x-HELIPORT.x,h.z-HELIPORT.z)<9)return h;return spawnHeli(HELIPORT.x,HELIPORT.y,HELIPORT.z,Math.PI,color,null);}
function adoptPlane(s){const p=player.plane;if(p&&p!==s.plane){if(s.plane&&!s.plane.occupied&&!s.plane.owned&&!s.plane.removed)s.plane.remove();s.plane=p;}}
function dropHeli(s){const h=s.hc;if(h&&!h.owned&&!h.home&&!h.burnt&&player.heli!==h)setTimeout(()=>{if(player.heli!==h&&helis.includes(h))h.remove();},20000);}
function dropPlane(s){const p=s.plane;if(p&&!p.owned&&!p.rented&&!p.burnt&&player.plane!==p)setTimeout(()=>{if(player.plane!==p&&!p.removed)p.remove();},30000);}

// ---- Metro Vice yerleri (atlas koordinatlarından)
const SP3={
  port:sidewalkA(168,548),portCrane:SITES.cranes.length?SITES.cranes[Math.floor(SITES.cranes.length/2)]:A2W(160,556),
  palmMarina:sidewalkA(1108,722),
  bridgeMid:(()=>{const r=MV.roads.filter(s=>s.name==='Docks–Park Bridge');const s=r[Math.floor(r.length/2)]||MV.roads[0];return {x:(s.a.x+s.b.x)/2,z:(s.a.z+s.b.z)/2,seg:s};})(),
  piazza:sidewalkA(1004,333),
  prisonGate:laneA(635,816,true),
  safehouse:sidewalkA(236,213),
  unionBank:sidewalkA(804,299),
  centralBank:laneA(495,300,true),
  industryVan:laneA(240,392,true),
  yard:A2W(631,858),
  hillsView:sidewalkA(611,83),
  pierLot:roadSpotAt(SITES.pier.root.x,SITES.pier.root.z,0,'park'),
};
const RACE3=routePts(A2W(1104,236),A2W(1110,377),A2W(1107,505),A2W(1080,560),A2W(1010,605),A2W(960,690)).slice(14);// Coastal Boulevard'dan başlar
const RACE3_CP=[0.18,0.36,0.54,0.72,0.88,1].map(f=>RACE3[Math.min(RACE3.length-1,Math.floor((RACE3.length-1)*f))]);
const PHOTO_RINGS=[ringAt(160,552,38),ringAt(103,437,32),ringAt(632,850,42),ringAt(1110,724,34)];
const FLIGHT_RINGS=[ringAt(640,690,70),ringAt(660,520,110),ringAt(600,262,150),ringAt(250,470,100)];
const TRUCK3=(()=>{const T=SITES.terminal;return routePts(roadSpotAt(FARM.x,FARM.z,0,'lane'),A2W(103,437),A2W(200,600),roadSpotAt((T.x0+T.x1)/2,(T.z0+T.z1)/2,0,'lane'));})();
const CAM_HUBS=[sidewalkA(560,232),sidewalkA(655,352),sidewalkA(760,205)];

STORY_DEFS.push(
  // ======================= BÖLÜM 3: KÖPEKBALIKLARI =======================
  {title:'Yeni Gelenler',desc:'Konteyner limanında denizden gelen bir kartel mal indiriyor. Git, gözetle ve bir sandık getir.',reward:9000,steps:[
    {txt:'Güney Rıhtımı’ndaki konteyner limanına git',enter:()=>talk([['Selin','Doruk gitti ama limanda tuhaf işler dönüyor. Gece gelen bir gemiden sandıklar indiriliyor.'],['Selin','Vinçlerin oraya git, kim olduklarını öğren.']]),at:()=>SP3.port,check:()=>near(SP3.port,40),
      done:(s)=>{spawnGang(s,SP3.portCrane.x,SP3.portCrane.z,6,14);s.props=spotsAround(SP3.portCrane,2,9).map(p=>propMesh('crate',p.x,p.z));talk([['Kartelci','¡Mira! Biri bizi izliyor!'],['Deniz','Köpekbalıkları! Güney’in en tehlikeli karteli. Kendini koru!']]);}},
    {txt:(s)=>`Köpekbalıklarını temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0},
    {txt:(s)=>`Sandıkları al (${s.props.filter(p=>p.got).length}/2)`,arrows:(s)=>leftOf(s.props),tick:(s)=>collectNear(s.props,2.6,'+ sandık'),check:(s)=>s.props.every(p=>p.got),done:()=>wantStars(2)},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Sandıkları Kıyı Modifiye’ye getir',at:()=>INT.mod.door,check:()=>near(INT.mod.door,9),done:()=>talk([['Deniz','Silah ve sahte para. Bu adamlar şaka yapmıyor.'],['Selin','Liderlerinin adı Rafael Duarte. Herkes ona “Tiburón” diyor.']])},
  ],cleanup:(s)=>dropProps(s.props)},
  {title:'Ocean Drive Gecesi',desc:'Gece Ocean Drive’da sokak yarışı var. Kartelin şoförünü yen, adını duyur.',reward:7500,steps:[
    {txt:'Gece arabayla Vice Beach’in kuzey ucuna git',enter:()=>{if(game.time>5&&game.time<20)game.time=21;talk([['Kaan','Bu gece Ocean Drive’da yarış var. Tiburón’un şoförü de yarışıyor.'],['Kaan','Onu yenersen kartel bizi ciddiye alır. Neonların altında görüşürüz!']]);},at:()=>RACE3[0],check:()=>near(RACE3[0],24)&&!!player.car,
      done:(s)=>{s.rival=scriptCar('super',0xff3fa4,RACE3,3,1,-2.6);s.rival.input.brake=true;s.cd=3;talk([['Kaan','Pembe süper araba onun. 3... 2... 1...']]);}},
    {txt:(s)=>s.cd>0?`Hazır ol: ${Math.ceil(s.cd)}`:`Yarış · kontrol noktası ${(s.cp||0)+1}/${RACE3_CP.length}`,time:190,at:(s)=>RACE3_CP[s.cp||0],arrows:(s)=>[s.rival],
      tick:(s,dt)=>{const r=s.rival;if(s.cd>0){s.cd-=dt;r.input.thr=0;r.input.brake=true;if(s.cd<=0){showBig('BAŞLA!','#ff7eb6',1.2);audio.beep();}return;}
        if(!r.burnt&&pathDrive(r,RACE3,r.pk,1,19,2.6,dt)){s.rivalWon=true;r.input.thr=0;r.input.brake=true;}
        const cp=RACE3_CP[s.cp||0];if(player.car&&Math.hypot(player.x-cp.x,player.z-cp.z)<16){s.cp=(s.cp||0)+1;audio.beep();}},
      check:(s)=>(s.cp||0)>=RACE3_CP.length,fail:(s,dt)=>{if(!player.car&&s.cd<=0)s.off=(s.off||0)+dt;else s.off=0;return (s.rivalWon&&'Kartelin şoförü önce bitirdi!')||(s.off>6&&'Araçtan indin!');},
      done:()=>talk([['Kaan','Ocean Drive senin! Neon tabelalar bile senin adını yazıyor.']])},
  ],cleanup:(s)=>stopScript(s.rival)},
  {title:'Marina Baskını',desc:'Palm Heights Marinası’ndaki kartel teknesinden muhasebe defterini al.',reward:10000,steps:[
    {txt:'Palm Heights Marinası’na git',enter:()=>talk([['Selin','Tiburón’un muhasebecisi Palm Heights Marinası’nda bir yatta yaşıyor.'],['Selin','Defteri iskelede bir çantada tutuyor. Korumaları çok.']]),at:()=>SP3.palmMarina,check:()=>near(SP3.palmMarina,45),
      done:(s)=>{spawnGang(s,SP3.palmMarina.x,SP3.palmMarina.z,6,16);s.brief=spotsAround(SP3.palmMarina,1,6).map(p=>propMesh('case',p.x,p.z));talk([['Kartelci','¡Atención! Silahları çekin!']]);}},
    {txt:(s)=>`Korumaları temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0},
    {txt:'Defter çantasını al',arrows:(s)=>leftOf(s.brief),tick:(s)=>collectNear(s.brief,2.5,'+ defter'),check:(s)=>s.brief.every(p=>p.got),done:()=>wantStars(3)},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Defteri Selin’e götür (Kıyı Burger)',at:()=>INT.burger.door,check:()=>near(INT.burger.door,7),done:()=>talk([['Selin','İnanılmaz. Kartel köprüleri kapatıp adaları birbirinden ayırmayı planlıyor.'],['Selin','Böylece limana kimse giremeyecek.']])},
  ],cleanup:(s)=>dropProps(s.brief)},
  {title:'Köprü Barikatı',desc:'Kartel Docks–Park Köprüsü’nü araçlarıyla kapattı. Barikatı yok et.',reward:11000,steps:[
    {txt:'Docks–Park Köprüsü’ne git',enter:(s)=>{talk([['Deniz','Köpekbalıkları köprüyü kapattı! Kimse Merkez Park’tan limana geçemiyor.'],['Deniz','Üç SUV yolu tıkıyor. Hepsini havaya uçur!']]);const b=SP3.bridgeMid,sg=b.seg;s.block=[-1,0,1].map(i=>{const q=segPoint(sg,0.5,i*sg.hw*0.6);const c=storyCar('suv',0x1f1f1f,{x:q.x+sg.dx*i*3,z:q.z+sg.dz*i*3,h:Math.atan2(-sg.dz,sg.dx)});c.health=170;return c;});},
      at:()=>SP3.bridgeMid,check:()=>near(SP3.bridgeMid,70),done:(s)=>{spawnGang(s,SP3.bridgeMid.x,SP3.bridgeMid.z,4,10);}},
    {txt:(s)=>`Barikat araçlarını yok et (kalan ${s.block.filter(c=>!c.burnt&&c.health>0).length})`,arrows:(s)=>s.block.filter(c=>!c.burnt&&c.health>0).concat(s.gang||[]),check:(s)=>s.block.every(c=>c.burnt||c.health<=0),done:()=>{wantStars(2);talk([['Deniz','Köprü açıldı! Şimdi kaybol.']]);}},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2,done:()=>talk([['Selin','Adalar yeniden bağlandı. Tiburón bundan hoşlanmayacak.']])},
  ],cleanup:(s)=>{if(s.block)for(const c of s.block)c.keep=false;}},
  {title:'Havadan Gözcü',desc:'Heli pistindeki helikopterle kartelin dört noktasını alçaktan fotoğrafla ve geri dön.',reward:9500,steps:[
    {txt:'Plajdaki heli pistine git',enter:(s)=>{talk([['Ece','Kartelin sakladığı yerleri havadan fotoğraflamamız lazım. Helikopter heli pistinde.'],['Selin','Fotoğrafları ViceGram’a da atarız, biraz şöhret fena olmaz. :)']]);s.hc=heliAtPort(0xff7eb6);},at:()=>HELIPORT,check:()=>near(HELIPORT,30)},
    {txt:'Helikoptere bin',at:(s)=>s.hc,arrows:(s)=>[s.hc],check:()=>!!player.heli,done:(s)=>adoptHeli(s),fail:(s)=>s.hc.burnt&&'Helikopter yandı!'},
    ...PHOTO_RINGS.map((r,i)=>({txt:`Fotoğraf noktası ${i+1}/${PHOTO_RINGS.length}: halkadan geç`,ring:r,at:()=>r,time:i===0?260:0,keepTime:i>0,check:()=>heliNear(r,13),done:()=>{showToast('📸 fotoğraf çekildi','#ff7eb6');},fail:(s)=>s.hc.burnt&&'Helikopter düştü!'})),
    {txt:'Heli pistine geri in',at:()=>HELIPORT,check:()=>heliOn(player.heli,HELIPORT.x,HELIPORT.z,18),fail:(s)=>s.hc.burnt&&'Helikopter düştü!',
      done:()=>talk([['Selin','Fotoğraflar 100 bin beğeni aldı! Kartelin yerlerini de işaretledim.']])},
  ],cleanup:(s)=>dropHeli(s)},
  {title:'ViceGram Turu',desc:'Fenomen Lale’yi şehrin en güzel yerlerinde çekime götür. Arabayı çizme!',reward:8000,steps:[
    {txt:'Arabayla Neon Kulüp’e git, Lale’yi al',enter:(s)=>{talk([['Lale','Selam yakışıklı! Ben Lale, ViceGram’da 2 milyon takipçim var.'],['Lale','Bugün Metro Vice turu çekeceğim. Beni güzel yerlere götür, arabayı da hırpalama!']]);const d=INT.club.door;s.lale=friendMesh(LALE_LOOK,d.x,d.z,INT.club.fr.rotOut);},at:()=>INT.club.door,check:()=>near(INT.club.door,9)&&slowCar(),done:(s)=>{dropFriend(s.lale);s.lale=null;}},
    {txt:'Çekim 1: Piazza Fontana',at:()=>SP3.piazza,time:140,check:()=>near(SP3.piazza,12)&&slowCar(),fail:carryFail('Lale’yi yolda bıraktın!'),done:()=>{showToast('📸 Piazza Fontana','#ff7eb6');talk([['Lale','İtalyan sokakları! Takipçilerim bayılacak.']]);}},
    {txt:'Çekim 2: Fener Tepesi',at:()=>SUMMIT,time:170,check:()=>near(SUMMIT,26)&&slowCar(),fail:carryFail('Lale’yi yolda bıraktın!'),done:()=>{showToast('📸 Fener Tepesi','#ff7eb6');talk([['Lale','Bu manzara! Bütün şehir ayaklarımın altında.']]);}},
    {txt:'Çekim 3: Ocean Drive iskelesi',at:()=>SP3.pierLot,time:170,check:()=>near(SP3.pierLot,16)&&slowCar(),fail:carryFail('Lale’yi yolda bıraktın!'),done:()=>{showToast('📸 iskele','#ff7eb6');talk([['Lale','Gün batımında iskele... mükemmel!']]);}},
    {txt:'Lale’yi Sahil Villası’na bırak',at:()=>INT.villa.door,time:150,check:()=>near(INT.villa.door,14)&&slowCar(),fail:(s,dt)=>carryFail('Lale’yi yolda bıraktın!')(s,dt)||(player.car&&player.car.health<35&&'Araba perişan oldu, Lale indi!'),
      done:()=>talk([['Lale','Seni etiketledim! Artık bütün Metro Vice seni tanıyor.'],['Selin','Takipçin 50 bin arttı. Ama kartel de seni artık tanıyor...']])},
  ],cleanup:(s)=>dropFriend(s.lale)},
  {title:'Blackrock Kapısı',desc:'Soygun uzmanı Mira bugün Blackrock Cezaevi’nden çıkıyor. Kartel onu öldürmeden Westwood’daki güvenli eve götür.',reward:12000,steps:[
    {txt:'Arabayla Blackrock Cezaevi’nin kapısına git',enter:(s)=>{talk([['Deniz','Eski bir dostumun kızı Mira bugün Blackrock’tan çıkıyor. Kartel onu istiyor.'],['Deniz','Onu al ve Westwood’daki güvenli eve götür.']]);s.mira=friendMesh(MIRA_LOOK,SP3.prisonGate.x,SP3.prisonGate.z,0);},at:()=>SP3.prisonGate,check:()=>near(SP3.prisonGate,12)&&!!player.car,
      done:(s)=>{dropFriend(s.mira);s.mira=null;s.chase=[0,1].map(i=>{const sp=randomRoadSpot(90,160,true)||randomRoadSpot(60,220,false);return sp?chaserCar('suv',0x1f1f1f,sp):null;}).filter(Boolean);for(const c of s.chase)c.health=160;
        talk([['Mira','Sonunda! Ben Mira. Hemen sür, siyah SUV’ler peşimizde!']]);}},
    {txt:'Mira’yı Westwood’daki güvenli eve götür',at:()=>SP3.safehouse,arrows:(s)=>s.chase.filter(c=>!c.burnt&&c.health>0),tick:(s,dt)=>{for(const c of s.chase)chaseDrive(c,dt,23);},
      check:()=>near(SP3.safehouse,12)&&slowCar(),fail:carryFail('Mira’yı yolda bıraktın!'),
      done:()=>talk([['Mira','Teşekkürler. Babam hep Deniz’in güvenilir olduğunu söylerdi.'],['Mira','Benim de bir planım var. Büyük bir plan. Ama önce Tiburón’u zayıflatmalıyız.']])},
  ],cleanup:(s)=>{dropFriend(s.mira);if(s.chase)for(const c of s.chase)releaseCar(c);}},
  {title:'Kaçakçı Kamyonu',desc:'Kartelin kamyonu Freight Yard’dan havalimanına silah taşıyor. Durdur ve kamyonu Kıyı Modifiye’ye getir.',reward:13000,steps:[
    {txt:'Liman yük sahasına git',enter:()=>talk([['Mira','Tiburón’un silahları kamyonla havalimanına gidiyor, oradan uçağa yüklenecek.'],['Mira','Kamyonu patlatma! Sürücüyü durdur, kamyonu bize getir.']]),at:()=>TRUCK3[0],check:()=>near(TRUCK3[0],120),
      done:(s)=>{s.truck=scriptCar('truck',0x3a4a3a,TRUCK3,2,1,-2.8);s.truck.health=420;talk([['Mira','Yeşil kamyon hareket etti!']]);}},
    {txt:(s)=>`Kamyonu durdur · dayanıklılık %${Math.max(0,Math.round(s.truck.health/4.2))}`,arrows:(s)=>[s.truck],at:(s)=>s.truck,
      tick:(s,dt)=>{const t=s.truck;if(t.health>170){if(pathDrive(t,TRUCK3,t.pk,1,13,2.8,dt))s.arrived=true;}else{t.input.thr=0;t.input.brake=true;}},
      check:(s)=>s.truck.health<=170,fail:(s)=>(s.arrived&&'Kamyon havalimanına ulaştı!')||(s.truck.burnt&&'Kamyon yandı!'),
      done:(s)=>{stopScript(s.truck);s.truck.keep=true;s.truck.role='empty';wantStars(2);talk([['Mira','Sürücü kaçtı! Kamyona bin!']]);}},
    {txt:'Kamyona bin',at:(s)=>s.truck,arrows:(s)=>[s.truck],check:(s)=>player.car===s.truck,fail:(s)=>s.truck.burnt&&'Kamyon yandı!'},
    {txt:'Kamyonu Kıyı Modifiye’ye getir',at:()=>INT.mod.door,check:(s)=>near(INT.mod.door,12)&&player.car===s.truck,fail:(s,dt)=>{if(player.car!==s.truck)s.off=(s.off||0)+dt;else s.off=0;return (s.truck.burnt&&'Kamyon yandı!')||(s.off>15&&'Kamyonu bıraktın!');},
      done:()=>talk([['Deniz','Bir kamyon dolusu silah! Bunları kartelin karşısına çıkacak herkese dağıtacağız.']])},
  ],cleanup:(s)=>{if(s.truck){stopScript(s.truck);}}},
  {title:'Stadyum Şovu',desc:'Kartel Roket Stadyumu’nda bahis düzenliyor. Maçı kazan, bahsi patlat.',reward:9000,steps:[
    {txt:'Arabayla Westwood’daki Roket Stadyumu’na git',enter:()=>talk([['Kaan','Köpekbalıkları stadyumdaki maça büyük para yatırmış. Rakip kazanacak diye.'],['Kaan','Sen kazanırsan kartel bir servet kaybeder. Hadi gol at!']]),at:()=>STAD_ENTRY,check:()=>near(STAD_ENTRY,14)&&!!player.car},
    {txt:'Maçı başlat (stadyum kapısında F / BİN)',stadium:true,at:()=>STAD_ENTRY,check:()=>STADIUM.active,enter:(s)=>{s.t0=now();}},
    {txt:'Maçı kazan!',stadium:true,check:(s)=>!STADIUM.active&&STADIUM.last&&STADIUM.last.t>s.t0&&STADIUM.last.a>STADIUM.last.b,fail:(s)=>!STADIUM.active&&STADIUM.last&&STADIUM.last.t>s.t0&&!(STADIUM.last.a>STADIUM.last.b)&&'Maçı kazanamadın!',
      done:()=>talk([['Kaan','GOOOL! Kartel bahiste yarım milyon kaybetti!'],['Selin','Tiburón çok kızgın. Limandaki karargâhında savaş hazırlığı yapıyor.']])},
  ]},
  {title:'Köpekbalığı Avı',desc:'Bölüm finali: Tiburón’un liman karargâhını bas, kaçan sağ kolunu durdur.',reward:20000,steps:[
    {txt:'Konteyner limanındaki karargâha git',enter:()=>talk([['Tiburón','Metro Vice’ın kahramanı... Limanıma gel de denizin dibini göstereyim.'],['Mira','Zırhını al. Bu sefer kalabalıklar.']]),at:()=>SP3.port,check:()=>near(SP3.port,60),
      done:(s)=>{spawnGang(s,SP3.portCrane.x,SP3.portCrane.z,8,22,true);s.boss.health=360;talk([['Kartelci','¡Mátenlo!']]);}},
    {txt:(s)=>`Karargâhı temizle (kalan ${hostilesAlive(s)})`+(s.boss&&s.boss.state!=='dead'?' · Sağ kol hâlâ ayakta':''),arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)<=1&&(!s.boss||s.boss.state==='dead'||hostilesAlive(s)===0),
      done:(s)=>{const sp=randomRoadSpot(25,70,false);if(sp){s.flee=storyCar('super',0xf2f2f2,sp,'script');s.flee.health=200;s.flee.ai={seg:sp.seg,dir:sp.dir};}talk([['Mira','Tiburón’un sağ kolu beyaz süper arabayla kaçıyor!']]);}},
    {txt:'Kaçan beyaz süper arabayı yok et',time:150,arrows:(s)=>s.flee?[s.flee]:[],at:(s)=>s.flee,tick:(s,dt)=>{const c=s.flee;if(c&&!c.burnt&&c.health>0){const t=aiRoad(c,randomChooser,24);c.input.thr=c.speed<t?1:0;c.input.brake=false;}},
      check:(s)=>!s.flee||s.flee.burnt||s.flee.health<=0,fail:(s)=>s.flee&&Math.hypot(s.flee.x-player.x,s.flee.z-player.z)>480&&'Kaçtı!',
      done:()=>talk([['Mira','Tiburón’un ordusu dağıldı. Ama kendisi hâlâ serbest ve parası Union Bank’ta.'],['Mira','Şimdi benim planımın zamanı: o bankayı soyacağız.']])},
  ],cleanup:(s)=>{releaseCar(s.flee);},after:()=>{showBig('BÖLÜM 3 TAMAM','#ff7eb6',3);}},
  // ======================= BÖLÜM 4: BÜYÜK VURGUN =======================
  {title:'Piazza Buluşması',desc:'Mira ile Piazza Fontana’da buluş. Planı dinle ve pusudan sağ çık.',reward:10000,steps:[
    {txt:'Little Italy’deki Piazza Fontana’ya git',enter:(s)=>{talk([['Mira','Piazza Fontana’da, çeşmenin yanında bekliyorum.']]);s.mira=friendMesh(MIRA_LOOK,SP3.piazza.x,SP3.piazza.z,SP3.piazza.face);},at:()=>SP3.piazza,check:()=>near(SP3.piazza,6),
      done:(s)=>{talk([['Mira','Union Bank, Downtown. Tiburón’un bütün kara parası orada, para nakil günü kasa açılıyor.'],['Mira','Kaçış arabaları, kamera erişimi ve bir uçak lazım. Bir de...'],['Mira','Eğil!']]);spawnGang(s,SP3.piazza.x,SP3.piazza.z,5,18);}},
    {txt:(s)=>`Pusuyu temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,done:()=>talk([['Mira','Kartelin kalıntıları... Tamam, plan değişmedi. Bana kaçış arabalarını getir.']])},
  ],cleanup:(s)=>dropFriend(s.mira)},
  {title:'Kaçış Arabaları',desc:'Soygun için iki araç lazım: Downtown’dan süper araba, sanayiden bir minibüs. İkisini de Kıyı Modifiye’ye getir.',reward:12000,steps:[
    {txt:'Central Bank önündeki süper arabayı çal',enter:(s)=>{talk([['Mira','Central Bank’ın önünde park hâlinde gümüş bir süper araba var. Hızlı ve sessiz.']]);s.car1=storyCar('super',0xc0c6cc,SP3.centralBank,'parked');},at:(s)=>s.car1,arrows:(s)=>[s.car1],check:(s)=>player.car===s.car1,fail:(s)=>s.car1.burnt&&'Araba yandı!',done:()=>wantStars(1)},
    {txt:'Süper arabayı Kıyı Modifiye’ye getir',at:()=>INT.mod.door,check:(s)=>near(INT.mod.door,10)&&player.car===s.car1,fail:(s)=>(s.car1.burnt&&'Araba yandı!')||(s.car1.health<40&&'Araba hurdaya döndü!'),
      done:(s)=>{s.car2=storyCar('van',0xf2f2f2,SP3.industryVan,'parked');talk([['Mira','Güzel! Şimdi sanayideki beyaz minibüs. Para çantaları onun arkasına sığar.']]);}},
    {txt:'Sanayideki beyaz minibüsü çal',at:(s)=>s.car2,arrows:(s)=>[s.car2],check:(s)=>player.car===s.car2,fail:(s)=>s.car2.burnt&&'Minibüs yandı!'},
    {txt:'Minibüsü Kıyı Modifiye’ye getir',at:()=>INT.mod.door,check:(s)=>near(INT.mod.door,10)&&player.car===s.car2,fail:(s)=>(s.car2.burnt&&'Minibüs yandı!')||(s.car2.health<40&&'Minibüs hurdaya döndü!'),done:()=>talk([['Deniz','İki araç da hazır. Kaan motorlarına nitro taktı.']])},
  ],cleanup:(s)=>{if(s.car1)s.car1.keep=false;if(s.car2)s.car2.keep=false;}},
  {title:'Kör Nokta',desc:'Selin’in cihazlarını Downtown’daki üç trafik kamerası kutusuna yaya olarak tak.',reward:11000,steps:[
    {txt:'Downtown’a git (polis peşinde olmasın)',enter:(s)=>{talk([['Selin','Bankanın çevresindeki kameraları ele geçirmem lazım. Üç kutuya cihaz takacaksın.'],['Selin','Araçla yanaşırsan dikkat çekersin: kutulara yürüyerek git. Polis seni görmesin!']]);s.hubs=CAM_HUBS.map(p=>propMesh('case',p.x,p.z,groundY(p.x,p.z)+0.9));},at:()=>CAM_HUBS[0],check:()=>near(CAM_HUBS[0],120)&&game.stars===0},
    {txt:(s)=>`Kamera kutularına cihaz tak (${s.hubs.filter(p=>p.got).length}/3) · yaya olarak`,time:240,arrows:(s)=>leftOf(s.hubs),tick:(s)=>{if(!player.car&&!player.heli)collectNear(s.hubs,1.8,'+ cihaz takıldı');},check:(s)=>s.hubs.every(p=>p.got),fail:(s)=>s.stepT>1&&game.stars>0&&'Polis seni fark etti!',
      done:()=>talk([['Selin','Hepsi bende! Soygun günü bankanın çevresi kör olacak.']])},
  ],cleanup:(s)=>dropProps(s.hubs)},
  {title:'Uçuş Dersi',desc:'Ece’nin jetiyle körfez üzerinden halkalardan geç ve piste geri in. Kaçış uçağını sen kullanacaksın.',reward:14000,steps:[
    {txt:'Havalimanındaki piste git',enter:(s)=>{talk([['Ece','Soygundan sonra Metro Vice’tan uçakla çıkacağız. Ama önce senin jet kullanabildiğini görmem lazım.'],['Ece','Pistin başında bir F-16 bekliyor. Shift ile gaz, S ile burnu kaldır.']]);s.plane=spawnPlane('f16',RWY_START.x,RWY_START.z,RWY_START.h,'empty');},at:()=>RWY_START,check:()=>near(RWY_START,40)},
    {txt:'Jete bin (F)',at:(s)=>s.plane,arrows:(s)=>[s.plane],check:()=>!!player.plane,done:(s)=>adoptPlane(s),fail:(s)=>s.plane.burnt&&'Jet yandı!'},
    ...FLIGHT_RINGS.map((r,i)=>({txt:`Halkadan geç (${i+1}/${FLIGHT_RINGS.length})`,ring:r,at:()=>r,time:i===0?200:0,keepTime:i>0,check:()=>planeNear(r,34),fail:(s)=>(s.plane.burnt&&'Jet düştü!')||(!player.plane&&s.stepT>4&&'Jetten indin!')})),
    {txt:'Piste geri in ve dur',at:()=>RWY_START,check:(s)=>{const p=player.plane;return p&&p.fm.agl<2&&p.speed<12&&inRunway(p.x,p.z,40);},fail:(s)=>(s.plane.burnt&&'Jet düştü!')||(!player.plane&&'Jetten indin!'),
      done:()=>talk([['Ece','Harika iniş! Soygun günü kaçış uçağı senin elinde.']])},
  ],cleanup:(s)=>dropPlane(s)},
  {title:'Rüşvet',desc:'Blackrock’taki gardiyanlar soygun günü gözlerini kapatacak. Para dolu minibüsü kapıya hasarsız ve zamanında götür.',reward:12000,steps:[
    {txt:'Kıyı Modifiye’nin önündeki minibüse bin',enter:(s)=>{talk([['Mira','Blackrock’ta abim Tolga yatıyor. Soygundan sonra onu da çıkaracağız.'],['Mira','Gardiyanlara para lazım. Minibüs dükkânın önünde. Çizik bile olmasın, sayarlar!']]);const q=roadSpotAt(INT.mod.door.x,INT.mod.door.z,0,'park');s.van=storyCar('van',0x2c3e50,q);},at:(s)=>s.van,arrows:(s)=>[s.van],check:(s)=>player.car===s.van},
    {txt:(s)=>`Minibüsü Blackrock kapısına götür · hasar %${Math.round(100-s.van.health)}`,at:()=>SP3.prisonGate,time:200,check:(s)=>near(SP3.prisonGate,12)&&player.car===s.van&&slowCar(),fail:(s)=>(s.van.health<60&&'Minibüs fazla hasar aldı, para dağıldı!')||(s.van.burnt&&'Minibüs yandı!'),
      done:()=>talk([['Gardiyan','Tamam. Perşembe gecesi avlu kameraları kapalı olacak.'],['Mira','Tolga’ya söyle, hazır olsun.']])},
  ],cleanup:(s)=>{if(s.van)s.van.keep=false;}},
  {title:'Kaan Vuruldu',desc:'Kartelin keskin nişancısı Kaan’ı stadyumun önünde vurdu. Onu zamanında hastaneye yetiştir.',reward:13000,steps:[
    {txt:'Arabayla Westwood’daki Roket Stadyumu’nun önüne git',enter:(s)=>{talk([['Kaan','Ahh... Stadyumun önündeyim, vuruldum... Çabuk gel!']]);s.kaan=friendMesh({skin:0xe0ac69,shirt:0xd2601e,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1a12,cap:0x1f1f1f,hairStyle:'short'},STAD_ENTRY.x+4,STAD_ENTRY.z-3,0);},at:()=>STAD_ENTRY,check:()=>near(STAD_ENTRY,10)&&slowCar(),
      done:(s)=>{dropFriend(s.kaan);s.kaan=null;spawnGang(s,STAD_ENTRY.x,STAD_ENTRY.z-25,3,8);talk([['Mira','Kaan arabada! Hastane Downtown’da, her saniye önemli!']]);}},
    {txt:'Kaan’ı Metro Hastanesi’ne yetiştir',at:()=>INT.hospital.door,time:120,check:()=>near(INT.hospital.door,12)&&slowCar(),fail:carryFail('Kaan’ı yolda bıraktın!'),
      done:()=>talk([['Doktor','Zamanında geldiniz. Kurtulacak.'],['Kaan','Bana... bir nitro borçlusun...'],['Mira','Tiburón bunu ödeyecek. Yarın gece banka.']])},
  ],cleanup:(s)=>dropFriend(s.kaan)},
  {title:'Büyük Vurgun',desc:'Union Bank’ın önündeki para naklini bas, para çantalarını topla ve 4 yıldızla kaç.',reward:40000,steps:[
    {txt:'Union Bank’a git',enter:(s)=>{if(game.time>5&&game.time<20)game.time=22;talk([['Mira','Kameralar kör, gardiyanlar paralarını aldı. Para nakli Union Bank’ın önünde.'],['Mira','Beş çanta. Alarm çaldığında dört yıldız gelir. Hazır mısın?']]);},at:()=>SP3.unionBank,check:()=>near(SP3.unionBank,30),
      done:(s)=>{spawnGang(s,SP3.unionBank.x,SP3.unionBank.z,6,14);s.bags=spotsAround(SP3.unionBank,5,10).map(p=>propMesh('bag',p.x,p.z));talk([['Mira','Kartelin korumaları! Önce onları hallet.']]);}},
    {txt:(s)=>`Para çantalarını topla (${s.bags.filter(p=>p.got).length}/5)`,time:150,arrows:(s)=>leftOf(s.bags).concat((s.gang||[]).filter(p=>p.state!=='dead')).slice(0,6),
      tick:(s)=>{if(collectNear(s.bags,2.4,'+ para çantası')&&!s.alarm){s.alarm=true;wantStars(4);talk([['Selin','Alarm! Dört yıldız, bütün polis yolda!']]);}},check:(s)=>s.bags.every(p=>p.got)},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Parayı evinin garajına götür',at:()=>INT.garage.door,check:()=>near(INT.garage.door,9),done:()=>talk([['Mira','Yaptık! Tiburón’un bütün parası bizde.'],['Ece','Ama Tiburón havalimanını tuttu. Paranın bir kısmını uçakla şehir dışına çıkarmamız lazım.']])},
  ],cleanup:(s)=>dropProps(s.bags)},
  {title:'Kaçış Uçağı',desc:'Para dolu jetle polis peşindeyken havalan ve Metro Vice’ın dışına uç.',reward:20000,steps:[
    {txt:'Havalimanına git',enter:(s)=>{talk([['Ece','Jet pistte. Polis havalimanını kapatmadan havalanmalısın!']]);s.plane=spawnPlane('f16',RWY_START.x,RWY_START.z,RWY_START.h,'empty');},at:()=>RWY_START,check:()=>near(RWY_START,60),done:()=>wantStars(3)},
    {txt:'Jete bin',at:(s)=>s.plane,arrows:(s)=>[s.plane],check:()=>!!player.plane,done:(s)=>adoptPlane(s),fail:(s)=>s.plane.burnt&&'Jet yandı!'},
    {txt:(s)=>`Havalan ve şehrin dışına uç · ${Math.max(0,Math.round(1500-Math.hypot(player.x,player.z)))} m`,check:()=>{const p=player.plane;return p&&p.fm.agl>60&&Math.hypot(p.x,p.z)>1500;},fail:(s)=>(s.plane.burnt&&'Jet düştü!')||(!player.plane&&s.stepT>3&&'Jetten indin!'),
      done:()=>{game.heat=0;talk([['Ece','Radardan çıktık! Para güvende.'],['Ece','Şimdi geri dön, Mira’nın abisini kurtarmamız lazım. Piste inebilir ya da paraşütle atlayabilirsin.']]);}},
    {txt:'Metro Vice’a geri dön (karaya in ya da atla)',at:()=>INT.mod.door,check:()=>!player.plane&&!player.heli&&player.state==='foot'&&SDF.at(player.x,player.z)<0},
  ],cleanup:(s)=>dropPlane(s)},
  {title:'Blackrock Firarı',desc:'Helikopterle cezaevi avlusuna in, Mira’nın abisi Tolga’yı al ve Sahil Villası’nın bahçesine uç.',reward:22000,steps:[
    {txt:'Heli pistindeki helikoptere git',enter:(s)=>{if(game.time>5&&game.time<20)game.time=23;talk([['Mira','Avlu kameraları bu gece kapalı. Helikopterle avluya in, Tolga seni bekliyor.']]);s.hc=heliAtPort(0x1f2a44);},at:()=>HELIPORT,check:()=>near(HELIPORT,30)},
    {txt:'Helikoptere bin',at:(s)=>s.hc,arrows:(s)=>[s.hc],check:()=>!!player.heli,done:(s)=>adoptHeli(s),fail:(s)=>s.hc.burnt&&'Helikopter yandı!'},
    {txt:'Blackrock Cezaevi’nin avlusuna in',at:()=>SP3.yard,check:()=>heliOn(player.heli,SP3.yard.x,SP3.yard.z,20),fail:(s)=>s.hc.burnt&&'Helikopter düştü!',
      done:(s)=>{s.wait=6;spawnGang(s,SP3.yard.x,SP3.yard.z,4,22);wantStars(2);talk([['Tolga','Buradayım! Gardiyanlar fark etti, bekle biniyorum!']]);}},
    {txt:(s)=>`Tolga biniyor... ${Math.ceil(Math.max(0,s.wait))}`,tick:(s,dt)=>{if(player.heli&&player.heli.onGround)s.wait-=dt;},check:(s)=>s.wait<=0,fail:(s)=>(s.hc.burnt&&'Helikopter düştü!')||(!player.heli&&'Helikopterden indin!'),done:()=>talk([['Tolga','Bindim! Uç, uç, uç!']])},
    {txt:'Sahil Villası’nın bahçesine in',at:()=>SITES.villaYard?{x:(SITES.villaYard.x0+SITES.villaYard.x1)/2,z:(SITES.villaYard.z0+SITES.villaYard.z1)/2}:INT.villa.door,
      check:()=>{const y=SITES.villaYard,c=y?{x:(y.x0+y.x1)/2,z:(y.z0+y.z1)/2}:INT.villa.door;return heliOn(player.heli,c.x,c.z,30);},fail:(s)=>s.hc.burnt&&'Helikopter düştü!',
      done:()=>talk([['Mira','Abi! Sonunda...'],['Tolga','Tiburón’un nerede olduğunu biliyorum: Palm Heights Marinası’nda, yatında. Yarın sabah denizden kaçacak.']])},
  ],cleanup:(s)=>dropHeli(s)},
  {title:'Vice Efsanesi',desc:'Final: Tiburón’u Palm Heights Marinası’nda yakala. Kaçarsa Atlantik Otoyolu’nda durdur.',reward:60000,steps:[
    {txt:'Palm Heights Marinası’na git',enter:()=>talk([['Tiburón','Paramı aldın, adamlarımı aldın. Ama Metro Vice’ı alamazsın.'],['Deniz','Herkes burada: ben, Kaan, Selin, Ece, Mira, Tolga. Bitir şu işi!']]),at:()=>SP3.palmMarina,check:()=>near(SP3.palmMarina,60),
      done:(s)=>{spawnGang(s,SP3.palmMarina.x,SP3.palmMarina.z,9,22,true);s.boss.health=420;talk([['Tiburón','¡Todos! Öldürün onu!']]);}},
    {txt:(s)=>`Kartelin son ordusunu temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)<=1&&(s.boss.state==='dead'||hostilesAlive(s)===0)||hostilesAlive(s)===0,
      done:(s)=>{const k=Math.max(8,HW_PTS.length-10);s.boss2=scriptCar('super',0x101010,HW_PTS,k,-1,-3.8);s.boss2.health=270;talk([['Mira','Koruma şefi düştü! Tiburón siyah süper arabasıyla otoyoldan kuzeye kaçıyor!']]);}},
    {txt:'Tiburón’un arabasını Atlantik Otoyolu’nda yok et',time:180,arrows:(s)=>[s.boss2],at:(s)=>s.boss2,tick:(s,dt)=>{const c=s.boss2;if(!c.burnt&&c.health>0&&pathDrive(c,HW_PTS,c.pk,-1,24,3.8,dt)){c.input.thr=0;c.input.brake=true;s.escaped=true;}},
      check:(s)=>s.boss2.health<=0||s.boss2.burnt,fail:(s)=>(s.escaped&&'Tiburón otoyolun ucundan kaçtı!')||(Math.hypot(s.boss2.x-player.x,s.boss2.z-player.z)>520&&'Tiburón kaçtı!'),
      done:(s)=>{const t=s.boss2;s.key=spotsAround(t,1,5).map(p=>propMesh('case',p.x,p.z));talk([['Selin','Tiburón’un çantası yerde. Kartelin bütün hesapları içinde!']]);}},
    {txt:'Tiburón’un çantasını al',arrows:(s)=>leftOf(s.key),tick:(s)=>collectNear(s.key,2.6,'+ kartelin hesapları'),check:(s)=>s.key.every(p=>p.got),done:()=>wantStars(2)},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Herkes Kıyı Modifiye’de seni bekliyor',at:()=>INT.mod.door,check:()=>near(INT.mod.door,9),
      done:()=>talk([['Deniz','Bir sahil çocuğuyla başladık. Şimdi Metro Vice’ın en büyük ismisin.'],['Mira','Tolga özgür, Tiburón bitti, para bizde. Gerisi güneş ve deniz.'],['Kaan','Ve nitro!'],['Selin','ViceGram’da bir numarasın. Herkes seni konuşuyor.']])},
  ],cleanup:(s)=>{stopScript(s.boss2);dropProps(s.key);},after:()=>{showBig('VICE EFSANESİ','#ff7eb6',5);notify('40 görevin hepsini bitirdin! Metro Vice artık senin şehrin.');}},
);
