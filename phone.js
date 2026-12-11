'use strict';
// PALMERA BAY — telefon, harita, bildirimler, hikâye görevleri

// ---- bildirim
let notifTO=0;
function notify(text){const n=$('notif');n.textContent='📱 '+text;n.classList.add('show');clearTimeout(notifTO);notifTO=setTimeout(()=>n.classList.remove('show'),5200);audio.tone(1320,0.07,'sine',0.06);audio.tone(1760,0.09,'sine',0.05,0.09);}

// ---- telefon arayüzü
const PH={open:false,screen:'home'};
function togglePhone(){if(game.state!=='play')return;PH.open?closePhone():openPhone('home');}
function openPhone(screen){if(UI.menu)closeMenu();PH.open=true;UI.phone=true;W.trigger=false;PH.screen=screen||'home';$('phone').classList.remove('hidden');$('phoneBtn').classList.remove('ring');if(document.pointerLockElement)document.exitPointerLock();renderPhone();}
function closePhone(){PH.open=false;UI.phone=false;$('phone').classList.add('hidden');}
const APPS=[['missions','🎯','Görevler'],['cars','🚗','Araçlarım'],['map','🗺️','Harita'],['save','💾','Kaydet'],['settings','⚙️','Ayarlar'],['help','❓','Yardım']];
function phBtn(txt,cls,fn){const b=el('button',cls||'pbtn',txt);b.addEventListener('click',fn);return b;}
function renderPhone(){
  const body=$('phBody');body.innerHTML='';const back=()=>{PH.screen='home';renderPhone();};
  $('phTitle').textContent={home:'Palmera',missions:'Görevler',cars:'Araçlarım',map:'Harita',settings:'Ayarlar',help:'Yardım'}[PH.screen]||'Palmera';
  if(PH.screen==='home'){const g=el('div','pgrid');for(const [id,ic,name] of APPS){const b=el('button','papp');b.appendChild(el('div','pic',ic));b.appendChild(el('div','pname',name));
      b.addEventListener('click',()=>{if(id==='save'){saveAll();notify('Oyun kaydedildi');return;}PH.screen=id;renderPhone();});g.appendChild(b);}
    body.appendChild(g);body.appendChild(el('div','pnote','$'+player.money.toLocaleString('en-US')+' · '+WEAPONS[W.cur].name));return;}
  if(PH.screen==='missions'){
    const card=el('div','pcard');card.appendChild(el('div','pfrom','Deniz'));
    if(story.active){const s=story.active;card.appendChild(el('div','ptitle',s.def.title));card.appendChild(el('div','ptext','Şu an: '+stepText(s)));card.appendChild(phBtn('Görevi bırak','pbtn red',()=>{storyFail('Görevi bıraktın');renderPhone();}));}
    else if(storyIdx<STORY_DEFS.length){const d=STORY_DEFS[storyIdx];card.appendChild(el('div','ptitle',`${storyIdx+1}. ${d.title}`));card.appendChild(el('div','ptext',d.desc));card.appendChild(el('div','preward','Ödül: $'+d.reward.toLocaleString('en-US')));
      card.appendChild(phBtn('BAŞLAT','pbtn go',()=>{if(mission.active){setHint('Önce şu anki görevi bitir',2);return;}startStory();}));}
    else{card.appendChild(el('div','ptitle','Hepsi bitti!'));card.appendChild(el('div','ptext','Deniz’in bütün işlerini tamamladın. Şehir senin.'));}
    body.appendChild(card);body.appendChild(el('div','pnote',`İlerleme: ${Math.min(storyIdx,STORY_DEFS.length)}/${STORY_DEFS.length} · Sarı işaretler: ek işler`));body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='cars'){
    if(!OWN.cars.length&&!OWN.heli)body.appendChild(el('div','ptext','Henüz araban yok. Oto Galeri’den satın al ya da bir arabayı evinin yanındaki garaja sür.'));
    OWN.cars.forEach((o,i)=>{const r=el('div','prow');const d=el('span','dot');d.style.background=hex(o.color);r.appendChild(d);r.appendChild(el('span','pname2',CAR_NAMES[o.type]||o.type));r.appendChild(phBtn('Çağır','pbtn sm',()=>{callCar(i);closePhone();}));body.appendChild(r);});
    if(OWN.heli){const r=el('div','prow');r.appendChild(el('span','pname2','🚁 Helikopter — sahildeki heli pisti'));body.appendChild(r);}
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='map'){const c=el('canvas','pmap');c.width=540;c.height=520;body.appendChild(c);drawPhoneMap(c);
    const lg=el('div','pnote','Beyaz ok: sen · Pembe: görev · Sarı: ek işler · Harfler: binalar');body.appendChild(lg);body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='settings'){body.appendChild(el('div','ptext','Grafik kalitesi'));const row=el('div','prow2');
    QUALITY.forEach((q,i)=>row.appendChild(phBtn(q.name,'pbtn sm'+(i===qLevel?' go':''),()=>{qLevel=i;autoQ=false;try{localStorage.setItem('palmera_q',String(i));}catch(e){}applyQuality();renderPhone();})));body.appendChild(row);
    body.appendChild(phBtn(audio.on?'Ses: açık':'Ses: kapalı','pbtn',()=>{audio.on=!audio.on;$('mute').textContent=audio.on?'🔊':'🔇';renderPhone();}));
    body.appendChild(phBtn('Kaydı sıfırla','pbtn red',()=>{if(!body._confirm){body._confirm=true;notify('Emin misin? Tekrar bas');return;}try{for(const k of ['palmera_money','palmera_outfit','palmera_weapons','palmera_own','palmera_story','palmera_q'])localStorage.removeItem(k);}catch(e){}location.reload();}));
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='help'){body.appendChild(el('div','ptext',isTouch
    ?'Sol: joystick · Sağ: kaydır = kamera · ATEŞ: nişan alıp ateş et (en yakın hedefe kilitlenir) · Silah adı: silah değiştir · BİN/KULLAN: araç, helikopter, mağaza · Helikopter: YÜKSEL / ALÇAL'
    :'WASD: hareket · Fare: kamera · Sol tık: ateş · Sağ tık: nişan · Q / tekerlek / 1-5: silah · R: şarjör · F: bin / in / kullan · Shift: koş · Boşluk: zıpla, el freni, yüksel · Shift: alçal · H: korna · T: telefon'));
    body.appendChild(el('div','ptext','İpuçları: Market canını doldurur, Silahçı silah ve zırh satar, Oto Galeri araba ve helikopter satar. Garaja sürdüğün araba senin olur. Plaza’nın çatısında bir helikopter var.'));
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
}
function drawPhoneMap(c){
  if(!mmStatic)return;const g=c.getContext('2d'),X0=-600,Z0=-450,WS=1000,k=c.width/WS,kz=c.height/900;
  g.fillStyle='#1d4c69';g.fillRect(0,0,c.width,c.height);
  g.drawImage(mmStatic,(X0-MM_X0)*mmK,(Z0-MM_Z0)*mmK,WS*mmK,900*mmK,0,0,c.width,c.height);
  const P=(x,z)=>[(x-X0)*k,(z-Z0)*kz];
  const dot=(x,z,col,r,txt)=>{const [sx,sy]=P(x,z);g.beginPath();g.arc(sx,sy,r,0,Math.PI*2);g.fillStyle=col;g.fill();g.lineWidth=2;g.strokeStyle='rgba(0,0,0,.7)';g.stroke();if(txt){g.fillStyle=col==='#ffffff'?'#222':'#fff';g.font='bold 11px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,sx,sy+0.5);}};
  for(const it of interiors)if(it.icon)dot(it.door.x,it.door.z,it.icon.col,8,it.icon.ch);
  for(const s of jobSpots)if(s.cd<=0)dot(s.p.x,s.p.z,'#ffc23a',5);
  dot(HELIPORT.x,HELIPORT.z,'#5cb8ff',7,'H');
  const st=storyTarget();if(st)dot(st.x,st.z,'#ff4fa3',8);
  const [px,py]=P(player.x,player.z),hh=player.heli?player.heli.h:player.car?player.car.h:player.h;
  g.save();g.translate(px,py);g.rotate(-hh+Math.PI);g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke();g.restore();
}
function saveAll(){save();saveWeapons();saveOwn();try{localStorage.setItem('palmera_story',String(storyIdx));}catch(e){}}

// ---- hikâye görevleri
let storyIdx=0;try{storyIdx=parseInt(localStorage.getItem('palmera_story')||'0',10)||0;}catch(e){}
const story={active:null};
const near=(p,r)=>Math.hypot(player.x-p.x,player.z-p.z)<r;
const slowCar=()=>player.car&&Math.abs(player.car.speed)<7;
const SP={
  beach:sidewalkPoint(0,6,'E',0.5),
  pkg:sidewalkPoint(7,1,'S',0.5),
  deniz:sidewalkPoint(3,6,'W',0.5),
  gang:sidewalkPoint(7,0,'S',0.5),
  sportSpot:{x:roadC(6)+6.6,z:roadC(8)+30,h:Math.PI},
};
const RINGS=[{x:40,y:95,z:-120},{x:150,y:80,z:-40},{x:190,y:70,z:120},{x:40,y:60,z:220},{x:-120,y:55,z:150}];
const STORY_DEFS=[
  {title:'İlk İş',desc:'Kaan’ı sahilden al ve Plaza’ya bırak. Arabadan inme.',reward:600,steps:[
    {txt:'Bir araba bul ve bin',check:()=>!!player.car},
    {txt:'Kaan’ı sahilden al (pembe işaret)',at:()=>SP.beach,check:()=>near(SP.beach,8)&&slowCar(),done:()=>notify('Kaan: Selam! Plaza’ya gidelim, acelem var.')},
    {txt:'Kaan’ı Plaza’ya götür',at:()=>INT.plaza.door,time:120,check:()=>near(INT.plaza.door,9)&&slowCar(),fail:(s,dt)=>{s.noCar=player.car?0:(s.noCar||0)+dt;return s.noCar>8&&'Kaan’ı yolda bıraktın!';},done:()=>notify('Kaan: Teşekkürler, Deniz’e selam söyle.')},
  ]},
  {title:'Sıcak Paket',desc:'Sanayideki paketi al, polisten kurtul, paketi Deniz’e getir.',reward:900,steps:[
    {txt:'Paketi sanayi bölgesinden al (pembe işaret)',at:()=>SP.pkg,check:()=>near(SP.pkg,6),done:()=>{addHeat(Math.max(0,STAR_T[1]-game.heat));notify('Deniz: Polis paketi gördü! Onları atlat.');}},
    {txt:'Polisten kurtul (yıldızları sıfırla)',check:(s)=>game.stars===0&&s.stepT>2},
    {txt:'Paketi Deniz’e götür (pembe işaret)',at:()=>SP.deniz,check:()=>near(SP.deniz,6)},
  ]},
  {title:'Silahlan',desc:'Silahçı’ya uğra, sonra sanayideki çeteyi dağıt.',reward:1500,steps:[
    {txt:'Silahçı’ya git (S harfi)',at:()=>INT.gunshop.door,check:()=>game.indoor===INT.gunshop,done:()=>{if(!W.owned.pistol&&!W.owned.smg&&!W.owned.rifle&&!W.owned.shotgun){giveWeapon('pistol',48);notify('Deniz: Kasaya bir tabanca bıraktım, senin.');}else{const k=W.cur==='fist'?ownedList().find(x=>x!=='fist'):W.cur;W.ammo[k]=(W.ammo[k]||0)+WEAPONS[k].ammoPack;saveWeapons();notify('Deniz: Mermi hediyem olsun.');}}},
    {txt:'Sanayideki çeteye git',at:()=>SP.gang,check:()=>near(SP.gang,45),done:(s)=>{s.gang=[];const P=[[-8,0],[0,0],[8,0],[-4,6],[5,7]];P.forEach(([ox,oz],i)=>s.gang.push(spawnHostile(SP.gang.x+ox,SP.gang.z+oz,i===1?'smg':'pistol')));notify('Deniz: Kırmızı şapkalılar onlar. Dikkat et!');}},
    {txt:(s)=>`Çeteyi dağıt (kalan ${s.gang?s.gang.filter(p=>p.state!=='dead'&&peds.includes(p)).length:0})`,arrows:(s)=>s.gang||[],check:(s)=>s.gang&&s.gang.every(p=>p.state==='dead'||!peds.includes(p))},
  ]},
  {title:'Araba Hırsızı',desc:'Mahalledeki kırmızı spor arabayı çal ve evinin yanındaki garaja koy.',reward:2000,steps:[
    {txt:'Kırmızı spor arabayı bul ve çal',enter:(s)=>{const c=new Car('sport',0xd11f2b);c.place(SP.sportSpot.x,SP.sportSpot.z,SP.sportSpot.h);c.role='parked';c.keep=true;cars.push(c);s.car=c;},
      at:(s)=>s.car,arrows:(s)=>s.car?[s.car]:[],check:(s)=>player.car===s.car,fail:(s)=>(!s.car||s.car.health<=0)&&'Araba hasar gördü!'},
    {txt:'Arabayı garajına götür ve garaja koy',at:()=>INT.garage.door,check:(s)=>s.car.owned&&!player.car,fail:(s)=>s.car.health<=0&&'Araba hasar gördü!'},
  ]},
  {title:'Kaçak',desc:'Deniz’e borcu olan adam kaçıyor. Arabasını durdur.',reward:1800,steps:[
    {txt:'Bir araba bul',check:()=>!!player.car},
    {txt:'Kaçan sarı arabayı yok et',time:170,enter:(s)=>{let sp=null;for(let k=0;k<8&&!sp;k++)sp=randomRoadSpot(60,140+k*20,false);if(!sp)sp=randomRoadSpot(20,400,false);const c=spawnTraffic(sp);c.mat.color.setHex(0xf2c12e);c.ai.cruise=24;c.keep=true;c.health=140;s.car=c;notify('Deniz: Sarı araba! Kaçırma!');},
      at:(s)=>s.car,arrows:(s)=>s.car?[s.car]:[],check:(s)=>s.car.health<=0||s.car.burnt,fail:(s)=>Math.hypot(s.car.x-player.x,s.car.z-player.z)>460&&'Hedef kaçtı!'},
  ]},
  {title:'Gökyüzü',desc:'Plaza’nın çatısındaki helikoptere bin, halkalardan geç ve hastanenin çatısına in.',reward:3000,steps:[
    {txt:'Plaza’ya git, asansörle çatıya çık ve helikoptere bin',at:()=>INT.plaza.door,check:()=>!!player.heli},
    ...RINGS.map((r,i)=>({txt:`Halkadan geç (${i+1}/${RINGS.length})`,ring:r,at:()=>r,check:()=>player.heli&&Math.hypot(player.x-r.x,player.y-r.y,player.z-r.z)<12})),
    {txt:'Hastanenin çatısına in',at:()=>INT.hospital.door,check:()=>{const hc=player.heli,b=INT.hospital.b;return hc&&hc.onGround&&hc.y>10&&hc.x>b.x0&&hc.x<b.x1&&hc.z>b.z0&&hc.z<b.z1;}},
  ]},
];
function stepText(s){const st=s.def.steps[s.step];return typeof st.txt==='function'?st.txt(s):st.txt;}
function startStory(){
  if(story.active||storyIdx>=STORY_DEFS.length)return;const def=STORY_DEFS[storyIdx];
  story.active={def,step:0,t:0,stepT:0,timeLeft:0};closePhone();for(const s of jobSpots)s.m.show(false);
  showBig(def.title.toUpperCase(),'#ff7eb6',2);audio.beep();enterStoryStep();
}
function enterStoryStep(){const s=story.active,st=s.def.steps[s.step];s.stepT=0;s.timeLeft=st.time||0;if(st.enter)st.enter(s);}
function storyCleanup(){const s=story.active;if(!s)return;if(s.gang)for(const p of s.gang){p.keep=false;if(p.state!=='dead'){p.hostile=false;p.flee(player.x,player.z,8);}}if(s.car){s.car.keep=false;}
  story.active=null;stMarker.show(false);stRing.visible=false;for(const a of stArrows)a.visible=false;setObj('');for(const j of jobSpots)j.m.show(j.cd<=0&&!mission.active);}
function storySuccess(){const s=story.active;player.money+=s.def.reward;storyIdx++;saveAll();storyCleanup();showBig('GÖREV TAMAM','#7dffa8',2.4);showToast('+$'+s.def.reward.toLocaleString('en-US'));audio.success();
  setTimeout(()=>{if(storyIdx<STORY_DEFS.length&&!story.active){notify('Deniz: Yeni bir işim var, telefonuna bak.');$('phoneBtn').classList.add('ring');}else if(storyIdx>=STORY_DEFS.length)notify('Deniz: Hepsi bu kadar. Harikaydın!');},9000);}
function storyFail(reason){if(!story.active)return;storyCleanup();if(reason!==null){showBig('GÖREV BAŞARISIZ','#ff5c6c',2.2);if(reason)setHint(reason+' Telefondan tekrar başlatabilirsin.',4);audio.fail();}}
function storyOnDeath(){if(story.active){storyCleanup();setTimeout(()=>setHint('Görev başarısız. Telefondan tekrar başlatabilirsin.',4),3600);}}
function storyTarget(){const s=story.active;if(!s)return null;const st=s.def.steps[s.step];if(!st||!st.at)return null;const p=st.at(s);return p?{x:p.x,z:p.z}:null;}
function storyBlips(blip,u){const s=story.active;if(!s)return;const t=storyTarget();if(t)blip(t.x,t.z,'#ff4fa3',6*u,true);const st=s.def.steps[s.step];if(st.arrows)for(const o of st.arrows(s))if(o&&(o.state!=='dead'))blip(o.x,o.z,'#ff3b3b',3.5*u,false);}
// görev işaretleri
const stMarker=new Marker(0xff4fa3,'dest');stMarker.show(false);
const stRing=new THREE.Mesh(new THREE.TorusGeometry(8,0.7,8,40),new THREE.MeshBasicMaterial({color:0x3fd0ff,transparent:true,opacity:0.75,fog:false}));stRing.visible=false;scene.add(stRing);
const stArrows=[];for(let i=0;i<6;i++){const a=new THREE.Mesh(new THREE.ConeGeometry(0.4,0.8,4),new THREE.MeshBasicMaterial({color:0xff3b3b,fog:false}));a.rotation.x=Math.PI;a.visible=false;scene.add(a);stArrows.push(a);}
function updateStory(dt){
  const s=story.active;if(!s)return;if(game.state!=='play')return;
  const st=s.def.steps[s.step];s.t+=dt;s.stepT+=dt;
  if(s.timeLeft>0){s.timeLeft-=dt;if(s.timeLeft<=0){storyFail('Süre doldu!');return;}}
  setObj(stepText(s),s.timeLeft);
  if(st.fail){const f=st.fail(s,dt);if(f){storyFail(f);return;}}
  // işaretler
  const p=st.at?st.at(s):null;if(p&&!st.ring){stMarker.set(p.x,p.z);stMarker.show(true);}else stMarker.show(false);
  if(st.ring){stRing.visible=true;stRing.position.set(st.ring.x,st.ring.y,st.ring.z);stRing.rotation.y+=dt*0.6;}else stRing.visible=false;
  const arr=st.arrows?st.arrows(s).filter(o=>o&&o.state!=='dead'&&(!o.burnt)):[];const tt=now()/250;
  stArrows.forEach((a,i)=>{const o=arr[i];if(o&&player.car!==o){a.visible=true;a.position.set(o.x,o.y+(o.geo?3.2:2.6)+Math.sin(tt+i)*0.2,o.z);a.rotation.y+=dt*3;}else a.visible=false;});
  if(st.check(s,dt)){if(st.done)st.done(s);s.step++;audio.beep();if(s.step>=s.def.steps.length)storySuccess();else enterStoryStep();}
}
