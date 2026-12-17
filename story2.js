'use strict';
// PALMERA VI — hikâyenin ikinci bölümü: "Doruk'un Gölgesi" (görev 11–20)
// Yeni karakterler: Kemal Doruk (Plaza'nın sahibi iş insanı), Komiser Aslan (Doruk'un adamı olan polis), Ece (havaalanında pilot)

// ---- yardımcılar
function densify(pts,step=5){const out=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/step));for(let k=0;k<n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});}out.push(pts[pts.length-1]);return out;}
// şehir yolları boyunca rota: [[i,j],...] kavşak sırası; ardışık kavşaklar aynı yol üzerinde olmalı
function cityRoute(wps){return routePts(...wps.map(([u,v])=>A2W(u,v)));}
function scriptCar(type,color,pts,k,dir,lane){const a=pts[Math.max(0,Math.min(pts.length-1,k-dir))],b=pts[Math.max(0,Math.min(pts.length-1,k+dir))];const h=Math.atan2(b.x-a.x,b.z-a.z),tx=Math.sin(h),tz=Math.cos(h);
  const c=new Car(type,color);c.place(pts[k].x+tz*lane,pts[k].z-tx*lane,h);c.role='script';c.keep=true;c.pk=k;cars.push(c);return c;}
function stopScript(c){if(!c)return;c.role='empty';c.input={thr:0,steer:0,hb:false,brake:true};c.keep=false;}
function propMesh(kind,x,z,y){const col={crate:0xa07a4a,bag:0x2a6b2a,case:0x1f1f1f}[kind]||0xffffff,sz={crate:[1.2,1.2,1.2],bag:[0.7,0.45,0.4],case:[0.6,0.45,0.18]}[kind];
  const m=new THREE.Mesh(new THREE.BoxGeometry(...sz),new THREE.MeshLambertMaterial({color:col}));m.position.set(x,(y??groundY(x,z))+sz[1]/2,z);m.castShadow=true;scene.add(m);return {x,z,y:m.position.y-0.5,mesh:m,got:false};}
function dropProps(list){if(list)for(const p of list)if(p.mesh){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();p.mesh=null;}}
function collectNear(list,r,msg){for(const p of list)if(!p.got&&Math.hypot(player.x-p.x,player.z-p.z)<r){p.got=true;if(p.mesh){scene.remove(p.mesh);p.mesh.geometry.dispose();p.mesh.material.dispose();p.mesh=null;}audio.pickup();showToast(msg||'+ alındı','#ffd35c');return true;}return false;}
const leftOf=list=>list.filter(p=>!p.got);
function friendMesh(look,x,z,h){const m=new Human(look);m.g.position.set(x,groundY(x,z),z);m.g.rotation.y=h||0;scene.add(m.g);return m;}
function dropFriend(m){if(m){scene.remove(m.g);m.dispose();}}
function heliOn(hc,cx,cz,r,minY){return hc&&hc.onGround&&Math.hypot(hc.x-cx,hc.z-cz)<r&&(minY===undefined||hc.y>minY);}
const DENIZ_LOOK={skin:0xe0ac69,shirt:0x2c3e50,pants:0x2b2b2b,shoes:0x111111,hair:0x888888,cap:null,hairStyle:'short'};
// Dağ yarışı: Kuzey Tepeleri'nden kıvrılarak Fener Tepesi'ne (Hillcrest Road + Beacon Way)
const MTN_PTS=routePts(A2W(712,133),A2W(765,66),A2W(880,83),SUMMIT);
// otoyol: Atlantik Otoyolu (kuzey ucundan güneye, Palm Heights'a)
const HW_PTS=roadLine('Atlantic Highway');
const nearestIdx=(pts,x,z)=>{let b=0,d=1e9;pts.forEach((p,i)=>{const e=z===undefined?Math.abs(p.x-x):Math.hypot(p.x-x,p.z-z);if(e<d){d=e;b=i;}});return b;};
const SP2={
  pierEnd:{x:PIER.x1-4,z:SITES.pier.z},pierRoot:SITES.pier.root,
  mtnBase:MTN_PTS[3],
  hangar:SITES.hangarPt,apron:SITES.apronCenter,
  armorStart:laneA(262,360),
  hw600:HW_PTS[nearestIdx(HW_PTS,GAS.x,GAS.z)+18]||HW_PTS[Math.floor(HW_PTS.length*0.3)],
};
const RACE_CP=[0.2,0.4,0.6,0.8].map(f=>MTN_PTS[Math.floor((MTN_PTS.length-1)*f)]).concat([MTN_PTS[MTN_PTS.length-1]]);
// zırhlı araç: sanayiden çıkıp Freight Bridge ile Downtown'a, Plaza'nın bankasına
const ARMOR_ROUTE=cityRoute([[262,360],[440,358],[598,354],[700,330],[804,299]]);
const CARGO=(()=>{const P=SITES.airP,R=RWY,out=[];for(const [a,b] of [[-R.len*0.35,-R.hw-14],[-R.len*0.1,R.hw+12],[R.len*0.15,-R.hw-12],[R.len*0.32,R.hw+14],[R.len*0.05,-R.hw-20]]){const p=P(a,b);out.push([p.x,p.z]);}return out;})();
const NIGHT_RINGS=[[600,500,24],[455,420,20],[430,560,18]].map(([u,v,y])=>({...A2W(u,v),y}));
const AIR_BOX=(()=>{const P=SITES.airP,R=RWY,pts=[P(-R.len/2,-60),P(R.len/2,-60),P(-R.len/2,R.hw+110),P(R.len/2,R.hw+110)];return{x0:Math.min(...pts.map(p=>p.x)),x1:Math.max(...pts.map(p=>p.x)),z0:Math.min(...pts.map(p=>p.z)),z1:Math.max(...pts.map(p=>p.z))};})();

STORY_DEFS.push(
  {title:'Yeni Patron',desc:'Plaza’nın sahibi Kemal Doruk şehri satın alıyor. Neon Kulüp’teki muhbirle konuş.',reward:3000,steps:[
    {txt:'Neon Kulüp’e git',enter:()=>talk([['Selin','Baran gitti ama boşluğu biri doldurdu: Kemal Doruk.'],['Selin','Plaza onun. Şimdi de bütün sahili satın almaya çalışıyor.'],['Selin','Neon Kulüp’te bir muhbirim var. Onunla konuş.']]),at:()=>INT.club.door,check:()=>game.indoor===INT.club},
    {txt:'Barın arkasındaki muhbirle konuş',at:()=>lpoint(INT.club.fr,0,INT.club.fr.D-2.6),check:()=>near(lpoint(INT.club.fr,0,INT.club.fr.D-2.6),2.6),
      done:()=>talk([['Muhbir','Doruk’un parası çok, adamı da çok. Polisten Komiser Aslan bile onun cebinde.'],['Muhbir','Dikkat et, buraya geldiğini biliyorlar...']])},
    {txt:'Kulüpten çık',check:()=>!game.indoor,done:(s)=>{const d=INT.club.door;spawnGang(s,d.x-14,d.z,4,8);talk([['Deniz','Pusu! Takım elbiseliler Doruk’un adamları!']]);}},
    {txt:(s)=>`Saldırganları temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,done:()=>talk([['Deniz','Doruk bize savaş açtı. O zaman oynayalım.']])},
  ]},
  {title:'Tepe Yarışı',desc:'Kaan seni Kuzey Tepeleri’nde yarışa çağırıyor. Fener Tepesi’ne ondan önce çık.',reward:3500,steps:[
    {txt:'Arabayla Kuzey Tepeleri’nin eteğine git',enter:()=>talk([['Kaan','Doruk’la uğraşmadan önce biraz eğlenelim mi?'],['Kaan','Kuzey Tepeleri’nin eteğinde buluşalım. Fener Tepesi’ne ilk çıkan kazanır!']]),at:()=>SP2.mtnBase,check:()=>near(SP2.mtnBase,22)&&!!player.car,
      done:(s)=>{s.rival=scriptCar('super',0xf2c12e,MTN_PTS,4,1,-2.4);s.rival.input.brake=true;s.cd=3;talk([['Kaan','3... 2... 1...']]);}},
    {txt:(s)=>s.cd>0?`Hazır ol: ${Math.ceil(s.cd)}`:`Fener Tepesi’ne çık · kontrol noktası ${(s.cp||0)+1}/${RACE_CP.length}`,time:220,at:(s)=>RACE_CP[s.cp||0],arrows:(s)=>[s.rival],
      tick:(s,dt)=>{const r=s.rival;if(s.cd>0){s.cd-=dt;r.input.thr=0;r.input.brake=true;if(s.cd<=0){showBig('BAŞLA!','#7dffa8',1.2);audio.beep();}return;}
        if(!r.burnt){const end=pathDrive(r,MTN_PTS,r.pk,1,17,2.4,dt);if(end){s.rivalWon=true;r.input.thr=0;r.input.brake=true;}}
        const cp=RACE_CP[s.cp||0];if(player.car&&Math.hypot(player.x-cp.x,player.z-cp.z)<16){s.cp=(s.cp||0)+1;audio.beep();}},
      check:(s)=>(s.cp||0)>=RACE_CP.length,fail:(s,dt)=>{if(!player.car&&s.cd<=0)s.off=(s.off||0)+dt;else s.off=0;return (s.rivalWon&&'Kaan önce çıktı!')||(s.off>6&&'Araçtan indin!');},
      done:()=>talk([['Kaan','Vay be! Zirvedeki manzaranın tadını çıkar, hak ettin.']])},
  ],cleanup:(s)=>stopScript(s.rival)},
  {title:'Kayıp Kargo',desc:'Pilot Ece’nin uçağından düşen kargo sandıklarını topla ve hangara getir.',reward:4000,steps:[
    {txt:'Havaalanına git',enter:(s)=>{talk([['Ece','Merhaba, ben Ece, havaalanında pilotum. Deniz bana yardım edeceğini söyledi.'],['Ece','İnişte kargo kapağı açıldı, sandıklar pistin çevresine dağıldı. Doruk’un adamları onları arıyor!']]);s.props=CARGO.map(([x,z])=>propMesh('crate',x,z));},
      at:()=>SITES.airCenter,check:()=>near(SITES.airCenter,190)},
    {txt:(s)=>`Kargo sandıklarını topla (${s.props.filter(p=>p.got).length}/${s.props.length})`,time:200,arrows:(s)=>leftOf(s.props),tick:(s)=>{collectNear(s.props,5,'+ sandık');if(!s.amb&&s.props.filter(p=>p.got).length>=2){s.amb=true;spawnGang(s,SITES.airCenter.x,SITES.airCenter.z,3,10);talk([['Ece','Doruk’un adamları geldi, dikkat!']]);}},check:(s)=>s.props.every(p=>p.got)},
    {txt:'Sandıkları hangara getir',at:()=>SP2.hangar,check:()=>near(SP2.hangar,10),done:()=>talk([['Ece','Teşekkürler! Sandıklarda Doruk’un kaçak mallarının kayıtları varmış. Bunları Selin’e iletirim.'],['Ece','Bir gün helikopter lazım olursa beni ara.']])},
  ],cleanup:(s)=>dropProps(s.props)},
  {title:'Kanıt Dosyası',desc:'Komiser Aslan’ın Doruk’la ilgili dosyasını karakoldan çal.',reward:5000,steps:[
    {txt:'Karakola gir',enter:()=>talk([['Selin','Komiser Aslan, Doruk’un rüşvet kayıtlarını karakoldaki dolapta saklıyor.'],['Selin','İçeri gir, dosyayı al ve çık. Sakin kalırsan kimse fark etmez.']]),at:()=>INT.police.door,check:()=>game.indoor===INT.police},
    {txt:'Dolaptaki dosyayı al',at:()=>lpoint(INT.police.fr,INT.police.fr.Lb-3.6,INT.police.fr.D-1.6),check:()=>near(lpoint(INT.police.fr,INT.police.fr.Lb-3.6,INT.police.fr.D-1.6),1.8),
      done:()=>{addHeat(Math.max(0,STAR_T[1]-game.heat));talk([['Selin','Alarm! Kameralar seni gördü, hemen çık!']]);}},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Dosyayı Selin’e götür (Kıyı Burger)',at:()=>INT.burger.door,check:()=>near(INT.burger.door,7),done:()=>talk([['Selin','Harika. Bu dosya Aslan’ı da Doruk’u da batırabilir.'],['Selin','Ama tek dosya yetmez, daha fazla kanıt lazım.']])},
  ]},
  {title:'İskele Pazarlığı',desc:'Deniz iskelede bir satıcıyla buluşuyor. Onu koru ve dükkâna geri götür.',reward:5500,steps:[
    {txt:'İskelenin ucuna git',enter:(s)=>{talk([['Deniz','İskelede bir satıcıyla buluşacağım. Yanımda ol, içim rahat değil.']]);s.deniz=friendMesh(DENIZ_LOOK,SP2.pierEnd.x+2,SP2.pierEnd.z,-Math.PI/2);s.deniz.g.position.y=0.85;},at:()=>SP2.pierEnd,check:()=>near(SP2.pierEnd,10),
      done:(s)=>{for(let i=0;i<6;i++){const p=spawnHostile(PIER.x0-6-Math.random()*8,SITES.pier.z-18+i*7,i%2?'smg':'pistol');s.gang=s.gang||[];s.gang.push(p);}talk([['Deniz','Satıcı falan yok, bu bir tuzak! Sahilden geliyorlar!']]);}},
    {txt:(s)=>`Deniz’i koru: saldırganları temizle (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,
      done:(s)=>{const c=new Car('offroad',0x2c3e50);{const q=roadSpotAt(SP2.pierRoot.x,SP2.pierRoot.z,0,'park');c.place(q.x,q.z,q.h);}c.role='empty';c.keep=true;cars.push(c);s.car=c;talk([['Deniz','Sahilde bir aracım var. Beni dükkâna götür, çabuk!']]);}},
    {txt:'Deniz ile sahildeki araca bin',at:(s)=>s.car,arrows:(s)=>[s.car],check:(s)=>player.car===s.car,done:(s)=>{dropFriend(s.deniz);s.deniz=null;}},
    {txt:'Deniz’i Kıyı Modifiye’ye götür',time:150,at:()=>INT.mod.door,check:()=>near(INT.mod.door,10)&&slowCar(),fail:(s,dt)=>{if(player.car!==s.car)s.off=(s.off||0)+dt;else s.off=0;return (s.car.burnt&&'Araç yandı!')||(s.off>8&&'Deniz’i yolda bıraktın!');},
      done:()=>talk([['Deniz','Hayatımı kurtardın. Doruk artık kişisel bir mesele oldu.']])},
  ],cleanup:(s)=>{dropFriend(s.deniz);}},
  {title:'Zırhlı Araç',desc:'Doruk’un parasını taşıyan zırhlı aracı bankaya varmadan durdur.',reward:7000,steps:[
    {txt:'Sanayideki çıkış noktasına git',enter:()=>talk([['Selin','Doruk’un kara parası her hafta zırhlı araçla Downtown’daki bankaya gidiyor.'],['Selin','Araç sanayiden çıkacak. Önüne geç ve durdur. Çok dayanıklı, sağlam vur!']]),at:()=>SP2.armorStart,check:()=>near(SP2.armorStart,130),
      done:(s)=>{s.truck=scriptCar('truck',0x5a6a5a,ARMOR_ROUTE,2,1,4);s.truck.health=480;talk([['Selin','Hareket etti! Gri kamyon!']]);}},
    {txt:(s)=>`Zırhlı aracı durdur · dayanıklılık %${Math.max(0,Math.round(s.truck.health/4.8))}`,arrows:(s)=>[s.truck],at:(s)=>s.truck,
      tick:(s,dt)=>{const t=s.truck;if(t.health>140){if(pathDrive(t,ARMOR_ROUTE,t.pk,1,15,4,dt))s.arrived=true;}else{t.input.thr=0;t.input.brake=true;}},
      check:(s)=>s.truck.health<=140,fail:(s)=>s.arrived&&'Zırhlı araç bankaya ulaştı!',
      done:(s)=>{stopScript(s.truck);const t=s.truck;s.bags=spotsAround(t,3,6).map(p=>propMesh('bag',p.x,p.z));addHeat(Math.max(0,STAR_T[2]-game.heat+1));talk([['Selin','Durdu! Çantaları al, polis yolda!']]);}},
    {txt:(s)=>`Para çantalarını al (${s.bags.filter(p=>p.got).length}/3)`,arrows:(s)=>leftOf(s.bags),tick:(s)=>collectNear(s.bags,2.5,'+ para çantası'),check:(s)=>s.bags.every(p=>p.got)},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Parayı garajına götür',at:()=>INT.garage.door,check:()=>near(INT.garage.door,8),done:()=>talk([['Deniz','Doruk’un kasası hafifledi. Bu parayla ona karşı daha güçlüyüz.']])},
  ],cleanup:(s)=>{stopScript(s.truck);dropProps(s.bags);}},
  {title:'Gece Uçuşu',desc:'Ece’nin helikopteriyle Fener Tepesi’ne paket bırak, kanallardan alçak uç ve havaalanına dön.',reward:6000,steps:[
    {txt:'Havaalanına git',enter:(s)=>{talk([['Ece','Bu gece Fener Tepesi’ndeki antene bir verici bırakmamız lazım. Selin, Doruk’un telsizlerini dinleyecek.'],['Ece','Helikopter havaalanında hazır.']]);if(game.time>6&&game.time<20)game.time=20.5;s.hc=spawnHeli(SP2.apron.x+18,groundY(SP2.apron.x+18,SP2.apron.z),SP2.apron.z,Math.PI,0x2c3e50,null);},at:()=>SP2.apron,check:()=>near(SP2.apron,40)},
    {txt:'Helikoptere bin',at:(s)=>s.hc,arrows:(s)=>[s.hc],check:(s)=>player.heli===s.hc,fail:(s)=>s.hc.burnt&&'Helikopter yandı!'},
    {txt:'Vericiyi bırak: Fener Tepesi’ne in',at:()=>SUMMIT,check:(s)=>heliOn(player.heli,SUMMIT.x,SUMMIT.z,26,hillY(SUMMIT.x,SUMMIT.z)-3),fail:(s)=>s.hc.burnt&&'Helikopter düştü!',done:()=>talk([['Selin','Verici çalışıyor! Doruk’un adamlarını duyabiliyorum.'],['Ece','Şimdi kanalların üstünden alçak uç, radara yakalanma!']])},
    ...NIGHT_RINGS.map((r,i)=>({txt:`Kanaldan alçak uç: halka ${i+1}/${NIGHT_RINGS.length}`,ring:r,at:()=>r,time:i===0?120:0,keepTime:i>0,check:()=>player.heli&&Math.hypot(player.x-r.x,player.y-r.y,player.z-r.z)<12,fail:(s)=>s.hc.burnt&&'Helikopter düştü!'})),
    {txt:'Havaalanına dön ve in',at:()=>SP2.apron,check:()=>{const hc=player.heli,B=AIR_BOX;return hc&&hc.onGround&&hc.x>B.x0&&hc.x<B.x1&&hc.z>B.z0&&hc.z<B.z1&&inRunway(hc.x,hc.z,140);},done:()=>talk([['Ece','Mükemmel iniş. Sen iyi bir pilotsun.']])},
  ],cleanup:(s)=>{if(s.hc&&player.heli!==s.hc&&!s.hc.burnt)setTimeout(()=>{if(player.heli!==s.hc)s.hc.remove();},20000);}},
  {title:'Konvoy',desc:'Doruk’un belgeleri taşıyan konvoyu Atlantik Otoyolu’nda, Palm Heights’a varmadan durdur.',reward:8000,steps:[
    {txt:'Bir araçla Atlantik Otoyolu’na git',enter:()=>talk([['Selin','Telsizden duydum: Doruk’un avukatı tüm belgeleri şehre getiriyor.'],['Selin','Üç araçlık konvoy kuzeyden geliyor, ortadaki gri sedan. Palm Heights’a varmadan durdur!']]),at:()=>SP2.hw600,check:()=>near(SP2.hw600,40)&&!!player.car,
      done:(s)=>{const k=4;s.conv=[scriptCar('suv',0x1f1f1f,HW_PTS,k+10,1,3.8),scriptCar('sedan',0x8a8f96,HW_PTS,k+5,1,3.8),scriptCar('suv',0x1f1f1f,HW_PTS,k,1,3.8)];s.target=s.conv[1];s.target.health=260;talk([['Selin','Konvoy kuzeyden geliyor!']]);}},
    {txt:(s)=>`Gri sedanı yok et · Palm Heights’a ${Math.max(0,Math.round((HW_PTS.length-1-(s.target.pk||0))*5))} m`,arrows:(s)=>[s.target],at:(s)=>s.target,
      tick:(s,dt)=>{for(const c of s.conv){if(c.burnt||c.health<=0)continue;if(pathDrive(c,HW_PTS,c.pk,1,21,3.8,dt)){c.input.thr=0;c.input.brake=true;c.arrived=true;}}},
      check:(s)=>s.target.health<=0||s.target.burnt,fail:(s)=>(s.target.arrived&&'Konvoy Palm Heights’a vardı!')||(Math.hypot(s.target.x-player.x,s.target.z-player.z)>750&&'Konvoyu kaybettin!'),
      done:(s)=>{for(const c of s.conv)if(c!==s.target)stopScript(c);const t=s.target;s.brief=spotsAround(t,1,5).map(p=>propMesh('case',p.x,p.z));talk([['Selin','Belge çantası yere düştü, al onu!']]);}},
    {txt:'Belge çantasını al',arrows:(s)=>leftOf(s.brief),tick:(s)=>collectNear(s.brief,2.5,'+ belgeler'),check:(s)=>s.brief.every(p=>p.got),done:()=>{addHeat(Math.max(0,STAR_T[1]-game.heat));}},
    {txt:'Polisten kurtul',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Belgeleri Selin’e götür (Kıyı Burger)',at:()=>INT.burger.door,check:()=>near(INT.burger.door,7),done:()=>talk([['Selin','Bunlar altın değerinde! Doruk’un tüm rüşvet ağı burada.'],['Selin','Ama içinde bir isim daha var... Komiser Aslan bizi bekliyor olabilir.']])},
  ],cleanup:(s)=>{if(s.conv)for(const c of s.conv)stopScript(c);dropProps(s.brief);}},
  {title:'Hain Komiser',desc:'Komiser Aslan benzinlikte buluşmak istiyor. Bu bir tuzak olabilir.',reward:9000,steps:[
    {txt:'Yol Üstü Benzinlik’e git',enter:()=>talk([['Komiser Aslan','Belgeleri bana getir, seni rahat bırakayım. Benzinlikte bekliyorum.'],['Deniz','Güvenme ona. Ama gidip yüzleşmek zorundayız.']]),at:()=>GAS,check:()=>near(GAS,45),
      done:(s)=>{spawnGang(s,GAS.x,GAS.z+30,5,14);addHeat(Math.max(0,STAR_T[1]-game.heat));talk([['Komiser Aslan','Tutuklayın onu! Ya da daha iyisi... vurun!']]);}},
    {txt:(s)=>`Pusuyu atlat (kalan ${hostilesAlive(s)})`,arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,
      done:(s)=>{s.aslan=scriptCar('muscle',0x1a2a4a,HW_PTS,nearestIdx(HW_PTS,GAS.x,GAS.z),1,3.8);s.aslan.health=220;talk([['Deniz','Aslan kaçıyor! Mavi kas arabası, otoyoldan güneye gidiyor!']]);}},
    {txt:'Komiser Aslan’ın arabasını yok et',time:150,arrows:(s)=>[s.aslan],at:(s)=>s.aslan,tick:(s,dt)=>{const c=s.aslan;if(!c.burnt&&c.health>0&&pathDrive(c,HW_PTS,c.pk,1,25,3.8,dt)){c.input.thr=0;c.input.brake=true;}},
      check:(s)=>s.aslan.health<=0||s.aslan.burnt,fail:(s)=>Math.hypot(s.aslan.x-player.x,s.aslan.z-player.z)>450&&'Aslan kaçtı!',done:()=>talk([['Deniz','Aslan bitti. Geriye sadece Doruk kaldı.'],['Selin','Doruk panikte. Fener Tepesi’ndeki helikopteriyle şehirden kaçacakmış!']])},
  ],cleanup:(s)=>stopScript(s.aslan)},
  {title:'Zirvedeki Son',desc:'Kemal Doruk Fener Tepesi’nden helikopterle kaçmak üzere. Onu durdur ve helikopterini al.',reward:25000,steps:[
    {txt:'Fener Tepesi’ne çık',enter:()=>talk([['Kemal Doruk','Bu şehri ben kurdum. Senin gibi bir sokak çocuğu her şeyi mahvetti.'],['Deniz','Son iş. Zirveye çık, Doruk’u durdur!']]),at:()=>SUMMIT,check:()=>near(SUMMIT,70),
      done:(s)=>{spawnGang(s,SUMMIT.x,SUMMIT.z,8,16,true);s.boss.health=420;s.hc=spawnHeli(SUMMIT.x-12,groundY(SUMMIT.x-12,SUMMIT.z-6),SUMMIT.z-6,0,0x1f1f1f,null);talk([['Kemal Doruk','Helikopterim hazırlanana kadar onu oyalayın!']]);}},
    {txt:(s)=>`Doruk’un adamlarını temizle (kalan ${hostilesAlive(s)})`+(s.boss&&s.boss.state!=='dead'?' · Kemal Doruk hâlâ ayakta':''),arrows:(s)=>s.gang||[],check:(s)=>hostilesAlive(s)===0,fail:(s)=>s.hc.burnt&&'Helikopter yandı!',
      done:()=>talk([['Kemal Doruk','Hayır... imkânsız...'],['Selin','Doruk düştü! Helikopteri senin, Plaza’ya uç!']])},
    {txt:'Doruk’un helikopterine bin',at:(s)=>s.hc,arrows:(s)=>[s.hc],check:(s)=>player.heli===s.hc,fail:(s)=>s.hc.burnt&&'Helikopter yandı!'},
    {txt:'Plaza’nın çatısına in',at:()=>INT.plaza.door,check:()=>{const hc=player.heli,b=INT.plaza.b;return hc&&hc.onGround&&hc.y>40&&hc.x>b.x0-2&&hc.x<b.x1+2&&hc.z>b.z0-2&&hc.z<b.z1+2;},fail:(s)=>s.hc.burnt&&'Helikopter düştü!',
      done:()=>talk([['Deniz','Plaza’nın çatısına bayrağımızı diktik!'],['Selin','Doruk’un dosyaları basında. Komiser Aslan tutuklandı.'],['Kaan','Metro Vice’ın yeni efsanesi sensin!'],['Ece','Helikopter artık senin. Garajına kaydettim.']])},
  ],after:()=>{OWN.heli=true;saveOwn();showBig('BÖLÜM 2 TAMAM','#ffd35c',4.5);notify('Kemal Doruk’un helikopteri artık senin! Plajdaki heli pistinden ve Plaza’nın çatısından alabilirsin.');}},
);
