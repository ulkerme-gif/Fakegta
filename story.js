'use strict';
// PALMERA BAY — hikâye: "Kıyıdan Zirveye" (10 görev, diyaloglu)
// Karakterler: Deniz (modifiye dükkânının sahibi, akıl hocan), Kaan (Deniz'in yeğeni), Selin (bilgisayarcı), Baran (Kızıl Akrepler çetesinin lideri)

// ---- altyazılı konuşmalar
const TALK={q:[],t:0,cur:null};
function talk(lines){for(const l of lines)TALK.q.push(l);}
function updateTalk(dt){const e=$('sub');
  if(TALK.cur){TALK.t-=dt;if(TALK.t<=0){TALK.cur=null;e.style.opacity=0;}}
  if(!TALK.cur&&TALK.q.length){const [who,txt]=TALK.q.shift();TALK.cur=txt;TALK.t=Math.max(2.6,txt.length*0.065);e.innerHTML='';const b=document.createElement('b');b.textContent=who+': ';e.appendChild(b);e.appendChild(document.createTextNode(txt));e.style.opacity=1;}}
setInterval(()=>{if(game.state!=='title')updateTalk(0.1);},100);

const SP={
  beach:sidewalkPoint(0,6,'E',0.5),
  pkg:sidewalkPoint(7,1,'S',0.5),
  gang:sidewalkPoint(7,0,'S',0.5),
  sportSpot:{x:roadC(6)+6.6,z:roadC(8)+30,h:Math.PI},
  bikers:{x:roadC(5)+22,z:roadC(2)-6.6},
  follow:{x:roadC(8),z:roadC(5)+30},
  getaway:{x:roadC(2)+6.6,z:roadC(3)+48,h:Math.PI},
};
const RINGS=[{x:40,y:105,z:-120},{x:150,y:95,z:-40},{x:190,y:85,z:120},{x:40,y:75,z:220},{x:-120,y:70,z:150}];
const BIKE_CP=[{x:roadC(6),z:roadC(3)},{x:roadC(6),z:roadC(6)},{x:roadC(4),z:roadC(7)},{x:roadC(3),z:roadC(5)+20}];
// takip rotası: şehirden otoyola, oradan çiftlik yoluna
const FOLLOW_PTS=(()=>{const out=[];for(let x=roadC(8);x<356;x+=5)out.push({x,z:0});for(const p of ROADS[0].pts){if(p.x<356)continue;if(p.x>541)break;out.push(p);}for(const p of ROADS[2].pts)out.push(p);return out;})();
function hostilesAlive(s){return s.gang?s.gang.filter(p=>p.state!=='dead'&&peds.includes(p)).length:0;}
function spawnGang(s,cx,cz,n,r,boss){s.gang=s.gang||[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2,x=cx+Math.cos(a)*r*MR(0.6,1),z=cz+Math.sin(a)*r*MR(0.6,1);s.gang.push(spawnHostile(x,z,i%3===0?'smg':(i%4===1?'shotgun':'pistol')));}
  if(boss){const b=spawnHostile(cx,cz,'rifle');b.health=320;b.isBoss=true;s.boss=b;s.gang.push(b);}}

const STORY_DEFS=[
  {title:'Yeni Başlangıç',desc:'Deniz’in yeğeni Kaan’ı sahilden al ve Kıyı Modifiye’ye getir.',reward:600,steps:[
    {txt:'Bir araba bul ve bin',enter:()=>talk([['Deniz','Palmera Bay’e hoş geldin! Ben Deniz, Kıyı Modifiye benim.'],['Deniz','Sana iş verebilirim ama önce bana güvenebileceğimi göster.'],['Deniz','Yeğenim Kaan sahilde bekliyor. Bir araba bul ve onu al.']]),check:()=>!!player.car},
    {txt:'Kaan’ı sahilden al',at:()=>SP.beach,check:()=>near(SP.beach,8)&&slowCar(),done:()=>talk([['Kaan','Hey! Sen Deniz’in bahsettiği kişisin herhalde.'],['Kaan','Dükkâna gidelim, amcam bekliyor. Biraz hızlı sür!']])},
    {txt:'Kaan’ı Kıyı Modifiye’ye götür',at:()=>INT.mod.door,time:150,check:()=>near(INT.mod.door,10)&&slowCar(),fail:(s,dt)=>{s.noCar=player.car?0:(s.noCar||0)+dt;return s.noCar>8&&'Kaan’ı yolda bıraktın!';},
      done:()=>talk([['Kaan','İşte geldik. Burası amcamın dükkânı.'],['Deniz','Aferin. Arabanla buraya girersen boya, motor ve nitro yaptırabilirsin.'],['Deniz','Yakında daha büyük işlerim olacak.']])},
  ]},
  {title:'Sıcak Paket',desc:'Sanayideki paketi al, polisten kurtul ve Deniz’e getir.',reward:900,steps:[
    {txt:'Paketi sanayi bölgesinden al',enter:()=>talk([['Deniz','Sanayide bana ait bir paket var. Sorun çıkmadan getir.']]),at:()=>SP.pkg,check:()=>near(SP.pkg,6),done:()=>{addHeat(Math.max(0,STAR_T[1]-game.heat));talk([['Deniz','Lanet olsun, polis seni gördü! Onları atlat.'],['Deniz','Ara sokaklara gir, görüş alanlarından çık.']]);}},
    {txt:'Polisten kurtul (yıldızları sıfırla)',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Paketi Kıyı Modifiye’ye götür',at:()=>INT.mod.door,check:()=>near(INT.mod.door,7),done:()=>talk([['Deniz','Temiz iş. Paketin içinde ne olduğunu sorma.'],['Selin','Merhaba, ben Selin. Deniz’in bilgisayar işlerine bakarım. Seninle sık görüşeceğiz.']])},
  ]},
  {title:'Kızıl Akrepler',desc:'Silahçıya uğra, sonra sanayide Deniz’in deposunu basan çeteyi dağıt.',reward:1500,steps:[
    {txt:'Silahçıya git',enter:()=>talk([['Deniz','Kızıl Akrepler sanayideki depomu bastı. Liderleri Baran, eski ortağımdı.'],['Deniz','Silahçıya git, sana bir şey bıraktım.']]),at:()=>INT.gunshop.door,check:()=>game.indoor===INT.gunshop,done:()=>{if(!W.owned.pistol&&!W.owned.smg&&!W.owned.rifle&&!W.owned.shotgun){giveWeapon('pistol',60);talk([['Deniz','Kasaya bir tabanca bıraktım, artık senin.']]);}else{const k=W.cur==='fist'?ownedList().find(x=>x!=='fist'):W.cur;W.ammo[k]=(W.ammo[k]||0)+WEAPONS[k].ammoPack;saveWeapons();talk([['Deniz','Mermi hediyem olsun.']]);}}},
    {txt:'Sanayideki depoya git',at:()=>SP.gang,check:()=>near(SP.gang,45),done:(s)=>{spawnGang(s,SP.gang.x,SP.gang.z,6,9);talk([['Deniz','Kırmızı şapkalılar onlar. Siper al!']]);}},
    {txt:(s)=>`Çeteyi dağıt (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,done:()=>talk([['Deniz','Baran bunu duyunca çıldıracak. Güzel.']])},
  ]},
  {title:'Motor Tutkusu',desc:'Bisikletçilerden kırmızı motoru çal ve kontrol noktalarından geçerek dükkâna getir.',reward:1800,steps:[
    {txt:'Sanayideki motorcuların yanına git',enter:(s)=>{talk([['Kaan','Akreplerin en hızlı motoru sanayide park hâlinde. Kırmızı olan!'],['Kaan','Onu alıp dükkâna getirirsen, amcam sana bir pay verir.']]);s.bikes=[];for(let i=0;i<3;i++){const c=new Car('bike',i===1?0xd11f2b:mpick([0x1f1f1f,0x2c3e50]));c.place(SP.bikers.x+i*3,SP.bikers.z,-Math.PI/2);c.role='parked';c.keep=true;cars.push(c);s.bikes.push(c);}s.bike=s.bikes[1];},
      at:()=>SP.bikers,check:()=>near(SP.bikers,40)},
    {txt:'Kırmızı motoru çal',at:(s)=>s.bike,arrows:(s)=>[s.bike],check:(s)=>player.car===s.bike,fail:(s)=>s.bike.burnt&&'Motor yandı!',done:(s)=>{addHeat(STAR_T[0]);spawnGang(s,SP.bikers.x,SP.bikers.z+12,3,6);talk([['Kaan','Yakaladın! Çabuk, kontrol noktalarından geç!']]);}},
    ...BIKE_CP.map((p,i)=>({txt:`Kontrol noktası ${i+1}/${BIKE_CP.length}`,at:()=>p,time:i===0?120:0,keepTime:i>0,check:()=>near(p,10),fail:(s,dt)=>{if(player.car!==s.bike)s.offT=(s.offT||0)+dt;else s.offT=0;return s.offT>10&&'Motoru bıraktın!';}})),
    {txt:'Motoru Kıyı Modifiye’ye getir',at:()=>INT.mod.door,keepTime:true,check:(s)=>near(INT.mod.door,9)&&player.car===s.bike,done:()=>talk([['Deniz','Ha ha! Baran’ın gözbebeği artık bizim. Motor senin olsun.']])},
  ],cleanup:(s)=>{if(s.bikes)for(const b of s.bikes)b.keep=false;},after:()=>{}},
  {title:'Araba Hırsızı',desc:'Mahalledeki kırmızı spor arabayı çal ve evinin yanındaki garaja koy.',reward:2000,steps:[
    {txt:'Kırmızı spor arabayı bul ve çal',enter:(s)=>{talk([['Selin','Kuzey mahallede bir müşterinin istediği spor araba park hâlinde.'],['Selin','Çiz çizik istemiyor, dikkatli ol.']]);const c=new Car('sport',0xd11f2b);c.place(SP.sportSpot.x,SP.sportSpot.z,SP.sportSpot.h);c.role='parked';c.keep=true;cars.push(c);s.car=c;},
      at:(s)=>s.car,arrows:(s)=>s.car?[s.car]:[],check:(s)=>player.car===s.car,fail:(s)=>(!s.car||s.car.health<=0)&&'Araba hasar gördü!'},
    {txt:'Arabayı garajına götür ve garaja koy',at:()=>INT.garage.door,check:(s)=>s.car.owned&&!player.car,fail:(s)=>s.car.health<=0&&'Araba hasar gördü!',done:()=>talk([['Selin','Kusursuz. Müşteri vazgeçti, araba sende kalabilir. :)']])},
  ]},
  {title:'Takip',desc:'Baran’ın adamını gizlice takip et, çetenin saklandığı yeri bul.',reward:2500,steps:[
    {txt:'Şehrin doğusundaki buluşma noktasına arabayla git',enter:()=>talk([['Selin','Baran’ın sağ kolu şehrin doğusunda biriyle buluşuyor.'],['Selin','Onu takip et ama fark edilme. Çok yaklaşırsan kaçar!']]),at:()=>SP.follow,check:()=>near(SP.follow,25)&&!!player.car,
      done:(s)=>{const c=new Car('suv',0x1f1f1f);c.place(roadC(8)+18,4,Math.PI/2);c.role='script';c.keep=true;cars.push(c);s.car=c;c.pk=0;talk([['Selin','Siyah SUV o! Mesafeni koru.']]);}},
    {txt:(s)=>`Siyah SUV’u takip et · mesafe ${Math.round(s.dist||0)} m`,arrows:(s)=>[s.car],tick:(s,dt)=>{const c=s.car;s.dist=Math.hypot(c.x-player.x,c.z-player.z);const end=pathDrive(c,FOLLOW_PTS,c.pk,1,c.x<356?14:20,3.4,dt);if(end){c.input.thr=0;c.input.brake=true;s.arrived=true;}s.close=s.dist<14?(s.close||0)+dt:0;},
      check:(s)=>s.arrived,fail:(s)=>(s.close>2.5&&'Fark edildin! Adam kaçtı.')||(s.dist>190&&'Onu kaybettin!')||(s.car.health<=0&&'SUV’a zarar verdin, plan bozuldu!'),
      done:()=>talk([['Selin','Çiftliğe girdi! Demek Kızıl Akreplerin saklandığı yer burası.'],['Deniz','Şimdi oradan uzaklaş, zamanı gelince döneceğiz.']])},
    {txt:'Çiftlikten uzaklaş',check:()=>Math.hypot(player.x-FARM.x,player.z-FARM.z)>260},
  ],cleanup:(s)=>{if(s.car){s.car.keep=false;s.car.role='parked';}}},
  {title:'Kaçak',desc:'Deniz’e borcu olan adam kaçıyor. Sarı arabasını durdur.',reward:2200,steps:[
    {txt:'Bir araba bul',enter:()=>talk([['Deniz','Borcunu ödemeyen biri şehirden kaçmaya çalışıyor.']]),check:()=>!!player.car},
    {txt:'Kaçan sarı arabayı yok et',time:170,enter:(s)=>{let sp=null;for(let k=0;k<8&&!sp;k++)sp=randomRoadSpot(60,140+k*20,false);if(!sp)sp=randomRoadSpot(20,400,false);const c=spawnTraffic(sp);c.mat.color.setHex(0xf2c12e);c.ai.cruise=24;c.keep=true;c.health=150;s.car=c;talk([['Deniz','Sarı araba! Kaçırma!']]);},
      at:(s)=>s.car,arrows:(s)=>s.car?[s.car]:[],check:(s)=>s.car.health<=0||s.car.burnt,fail:(s)=>Math.hypot(s.car.x-player.x,s.car.z-player.z)>460&&'Hedef kaçtı!',done:()=>talk([['Deniz','Mesaj alındı sanırım.']])},
  ]},
  {title:'Gökyüzü',desc:'Plaza’nın çatısındaki helikoptere bin, halkalardan geç ve hastanenin çatısına in.',reward:3000,steps:[
    {txt:'Plaza’ya git, asansörle çatıya çık ve helikoptere bin',enter:()=>talk([['Selin','Soygun için havadan keşif lazım. Plaza’nın çatısında bir helikopter var.']]),at:()=>INT.plaza.door,check:()=>!!player.heli},
    ...RINGS.map((r,i)=>({txt:`Halkadan geç (${i+1}/${RINGS.length})`,ring:r,at:()=>r,check:()=>player.heli&&Math.hypot(player.x-r.x,player.y-r.y,player.z-r.z)<12})),
    {txt:'Hastanenin çatısına in',at:()=>INT.hospital.door,check:()=>{const hc=player.heli,b=INT.hospital.b;return hc&&hc.onGround&&hc.y>10&&hc.x>b.x0&&hc.x<b.x1&&hc.z>b.z0&&hc.z<b.z1;},done:()=>talk([['Selin','Mükemmel uçuş. Kuyumcunun çevresini gördüm, plan hazır.']])},
  ]},
  {title:'Altın Köşe',desc:'Büyük iş: kuyumcuyu soy, polisten kaç ve mücevherleri Deniz’e getir.',reward:8000,steps:[
    {txt:'Altın Köşe kuyumcusuna gir',enter:(s)=>{talk([['Deniz','Bu gece büyük iş var: Altın Köşe kuyumcusu.'],['Selin','Kameraları 2 dakikalığına kapattım. Vitrinleri boşalt, arka sokakta kaçış araban hazır.']]);const c=new Car('muscle',0x1f1f1f);c.setMods({eng:2,nitro:1});c.place(SP.getaway.x,SP.getaway.z,SP.getaway.h);c.role='empty';c.keep=true;cars.push(c);s.car=c;s.got=[false,false,false,false];},
      at:()=>INT.jewel.door,check:()=>game.indoor===INT.jewel},
    {txt:(s)=>`Vitrinleri boşalt (${s.got.filter(x=>x).length}/4)`,time:90,arrows:(s)=>JEWEL_CASES.filter((p,i)=>!s.got[i]).map(p=>({x:p.x,y:0.6,z:p.z})),
      tick:(s,dt)=>{JEWEL_CASES.forEach((p,i)=>{if(!s.got[i]&&Math.hypot(player.x-p.x,player.z-p.z)<1.6){s.got[i]=true;audio.pickup();parts.emit('spark',p.x,1.2,p.z,8);showToast('+ mücevher','#ffd35c');if(!s.alarm){s.alarm=true;addHeat(STAR_T[2]-game.heat+1);talk([['Selin','Alarm çaldı! Çabuk ol!']]);}}});},
      check:(s)=>s.got.every(x=>x),done:()=>talk([['Deniz','Hepsini aldın! Arka sokaktaki siyah arabaya koş. Nitrosu var!']])},
    {txt:'Kaçış arabasına bin',at:(s)=>s.car,arrows:(s)=>[s.car],check:(s)=>player.car===s.car,fail:(s)=>s.car.burnt&&'Kaçış arabası yandı!'},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Mücevherleri Kıyı Modifiye’ye getir',at:()=>INT.mod.door,check:()=>near(INT.mod.door,9),done:()=>talk([['Deniz','İşte bu! Palmera Bay bu soygunu yıllarca konuşacak.'],['Deniz','Ama Baran hesabını soracaktır. Hazır ol.']])},
  ],cleanup:(s)=>{if(s.car){s.car.keep=false;}}},
  {title:'Kızıl Akrep',desc:'Son hesaplaşma: çiftliğe git, Baran’ı ve çetesini durdur.',reward:15000,steps:[
    {txt:'Doğudaki çiftliğe git',enter:()=>talk([['Baran','Deniz’in yeni çırağı demek... Çiftliğime gelecek cesaretin var mı?'],['Deniz','Sakın tek başına dalma. Zırhını al, mermini doldur.']]),at:()=>FARM,check:()=>near(FARM,70),
      done:(s)=>{spawnGang(s,FARM.x+40,FARM.z-20,7,18,true);spawnGang(s,FARM.x-10,FARM.z-40,3,8);talk([['Baran','Yakalayın onu!']]);}},
    {txt:(s)=>`Kızıl Akrepleri temizle (kalan ${hostilesAlive(s)})`+(s.boss&&s.boss.state!=='dead'?' · Baran hâlâ ayakta':''),arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,done:()=>talk([['Baran','Bu... daha bitmedi...'],['Deniz','Bitti Baran. Artık bitti.']])},
    {txt:'Ahırdaki kasayı al',at:()=>({x:FARM.x+40,z:FARM.z-22}),check:()=>near({x:FARM.x+40,z:FARM.z-22},3)},
    {txt:'Kıyı Modifiye’ye dön',at:()=>INT.mod.door,check:()=>near(INT.mod.door,9),done:()=>talk([['Deniz','Kızıl Akrepler tarih oldu. Palmera Bay artık bizim.'],['Selin','Kasadan çıkan parayla istediğin işletmeyi alabilirsin. Telefonundaki Emlak uygulamasına bak!'],['Kaan','Sen bir efsanesin!']])},
  ],after:()=>{showBig('PALMERA BAY SENİN','#ffd35c',4);}},
];
