'use strict';
// PALMERA BAY — telefon, harita, bildirimler, hikâye görevleri

// ---- bildirim
let notifTO=0;
function notify(text){const n=$('notif');n.textContent='📱 '+text;n.classList.add('show');clearTimeout(notifTO);notifTO=setTimeout(()=>n.classList.remove('show'),5200);audio.tone(1320,0.07,'sine',0.06);audio.tone(1760,0.09,'sine',0.05,0.09);}

// ---- telefon arayüzü
const PH={open:false,screen:'home'};
function togglePhone(){if(game.state!=='play'||UI.pause)return;PH.open?closePhone():openPhone('home');}
function openPhone(screen){if(game.state!=='play'||UI.pause)return;resetInputs();if(UI.menu)closeMenu();quietAudio();PH.open=true;UI.phone=true;W.trigger=false;PH.screen=screen||'home';$('phone').classList.remove('hidden');$('phoneBtn').classList.remove('ring');if(document.pointerLockElement)document.exitPointerLock();renderPhone();}
function closePhone(){PH.open=false;UI.phone=false;$('phone').classList.add('hidden');}
const APPS=[['missions','🎯','Görevler'],['cars','🚗','Araçlarım'],['map','🗺️','Harita'],['save','💾','Kaydet'],['settings','⚙️','Ayarlar'],['help','❓','Yardım']];
function phBtn(txt,cls,fn){const b=el('button',cls||'pbtn',txt);b.addEventListener('click',fn);return b;}
function renderPhone(){
  const body=$('phBody');body.innerHTML='';const back=()=>{PH.screen='home';renderPhone();};
  $('phTitle').textContent={home:'Palmera',missions:'Görevler',cars:'Araçlarım',map:'Harita',settings:'Ayarlar',help:'Yardım'}[PH.screen]||'Palmera';
  if(PH.screen==='home'){const g=el('div','pgrid');for(const [id,ic,name] of APPS){const b=el('button','papp');b.appendChild(el('div','pic',ic));b.appendChild(el('div','pname',name));
      b.addEventListener('click',()=>{if(id==='save'){saveAll();notify(saveCheckpoint()?'Oyun kaydedildi':'İlerleme kaydedildi (konum güvenli değil)');return;}PH.screen=id;renderPhone();});g.appendChild(b);}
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
    if(OWN.heli){const r=el('div','prow');r.appendChild(el('span','pname2','🚁 Helikopter — plajdaki heli pisti'));body.appendChild(r);}
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='map'){const c=el('canvas','pmap');c.width=540;c.height=399;body.appendChild(c);drawPhoneMap(c);setupMapNavigation(c,body);
    const lg=el('div','pnote','Beyaz ok: sen · Pembe: görev · Sarı: ek işler · Harfler: binalar');body.appendChild(lg);body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='settings'){body.appendChild(el('div','ptext','Grafik kalitesi'));const row=el('div','prow2');
    QUALITY.forEach((q,i)=>row.appendChild(phBtn(q.name,'pbtn sm'+(i===qLevel?' go':''),()=>{qLevel=i;autoQ=false;try{localStorage.setItem('palmera_q',String(i));}catch(e){}applyQuality();renderPhone();})));body.appendChild(row);
    body.appendChild(phBtn(audio.on?'Ses: açık':'Ses: kapalı','pbtn',()=>{toggleSound();renderPhone();}));body.appendChild(phBtn('Otomatik grafik kalitesi','pbtn',()=>{autoQ=true;try{localStorage.removeItem('palmera_q');}catch(e){}notify('Otomatik grafik açık');renderPhone();}));
    addWeatherSettings(body);body.appendChild(phBtn('Yeni oyun (kaydı sil)','pbtn red',()=>{closePhone();askNewGame();}));
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
  if(PH.screen==='help'){body.appendChild(el('div','ptext',isTouch
    ?'Sol: joystick · Sağ: kaydır = kamera · ATEŞ: nişan alıp ateş et (en yakın hedefe kilitlenir) · Silah adı: silah değiştir, uzun bas: silah çarkı · 🔭: dürbün · 👁: birinci şahıs · ⚡: özel yetenek · üstteki karakter düğmesi: karakter değiştir · BİN/KULLAN: araç, uçak, helikopter, mağaza · Uçakta: joystick burun/yatış, GAZ+/GAZ−, TEKER, havada İN = paraşüt · Stadyumda: ZIPLA ve NİTRO'
    :'WASD: hareket · Fare: kamera · Sol tık: ateş · Sağ tık: nişan / dürbün · Tab (basılı tut): silah çarkı · Q / tekerlek / 1-0: silah · R: şarjör · V: birinci şahıs · K: karakter · B: özel yetenek · F: bin / in / kullan · Shift: koş · Boşluk: zıpla, el freni, yüksel · H: korna · N veya Shift (arabada): nitro · T: telefon · Uçakta: W/S burun, A/D yatış, Z/X istikamet, Shift/C gaz, G teker, Boşluk fren, V kokpit, F in ya da paraşüt'));
    body.appendChild(el('div','ptext','PALMERA VI: Metro Vice adalarında geçer. Havalimanı hangarında 10 gerçek uçak (F-16, F-22, Su-57, A380…) satın al ya da kirala. Askerî jetleri çalarsan 4 yıldız! Westwood’daki Roket Stadyumu’nda arabanla 1v1 futbol oyna. Hileler uygulamasında gizli kodlar var.'));
    body.appendChild(el('div','ptext','İpuçları: Kıyı Modifiye’ye arabayla girersen boya, motor, nitro ve neon yaptırabilirsin. Emlak uygulamasından işletme al, her sabah para kazan. İşler uygulamasından taksi ve ambulans işi yap. Kıyı Burger ve Market canını doldurur. Doğu kıyısında Vice Beach ve Ocean Drive, kuzeyde Kuzey Tepeleri ve Fener Tepesi, güneybatıda havalimanı, güneyde Blackrock Cezaevi var. Garaja sürdüğün araba senin olur.'));
    body.appendChild(phBtn('‹ Geri','pbtn',back));return;}
}
const ATLAS_IMG=new Image();ATLAS_IMG.src='assets/metrovice.webp';ATLAS_IMG.onload=()=>{if(PH.screen==='map'&&UI.phone)renderPhone();};
function drawPhoneMap(c){
  const g=c.getContext('2d'),k=c.width/1280;
  g.fillStyle='#1d5a78';g.fillRect(0,0,c.width,c.height);
  if(ATLAS_IMG.complete&&ATLAS_IMG.naturalWidth)g.drawImage(ATLAS_IMG,0,0,1280*k,945*k);else if(mmStatic)g.drawImage(mmStatic,(MAPB.x0-MM_X0)*mmK,(MAPB.z0-MM_Z0)*mmK,1920*mmK,1417*mmK,0,0,c.width,c.height);
  const P=(x,z)=>{const a=W2A(x,z);return[a.u*k,a.v*k];};
  const dot=(x,z,col,r,txt)=>{const [sx,sy]=P(x,z);g.beginPath();g.arc(sx,sy,r,0,Math.PI*2);g.fillStyle=col;g.fill();g.lineWidth=2;g.strokeStyle='rgba(0,0,0,.7)';g.stroke();if(txt){g.fillStyle=col==='#ffffff'?'#222':'#fff';g.font='bold 11px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(txt,sx,sy+0.5);}};
  for(const it of interiors)if(it.icon)dot(it.door.x,it.door.z,it.icon.col,8,it.icon.ch);
  for(const s of jobSpots)if(s.cd<=0)dot(s.p.x,s.p.z,'#ffc23a',5);
  dot(HELIPORT.x,HELIPORT.z,'#5cb8ff',7,'H');
  const st=storyTarget();if(st)dot(st.x,st.z,'#ff4fa3',8);
  drawNavOnPhone(g,P,dot);
  const [px,py]=P(player.x,player.z),hh=player.heli?player.heli.h:player.car?player.car.h:player.h;
  g.save();g.translate(px,py);g.rotate(-hh+Math.PI);g.beginPath();g.moveTo(0,-11);g.lineTo(7,8);g.lineTo(0,4);g.lineTo(-7,8);g.closePath();g.fillStyle='#fff';g.fill();g.strokeStyle='#111';g.lineWidth=2;g.stroke();g.restore();
}
function saveAll(){save();saveWeapons();saveOwn();try{localStorage.setItem('palmera_story2',String(storyIdx));}catch(e){}}

// ---- hikâye görevleri
let storyIdx=0;try{storyIdx=Math.max(0,parseInt(localStorage.getItem('palmera_story2')||'0',10)||0);}catch(e){}
const story={active:null};
const near=(p,r)=>Math.hypot(player.x-p.x,player.z-p.z)<r;
const slowCar=()=>player.car&&Math.abs(player.car.speed)<7;
// SP, RINGS, STORY_DEFS: story.js içinde
function stepText(s){const st=s.def.steps[s.step];return typeof st.txt==='function'?st.txt(s):st.txt;}
function startStory(){
  if(story.active||storyIdx>=STORY_DEFS.length||mission.active||JOB.kind||TOUR.active){notify('Önce mevcut görevi bitir.');return;}const def=STORY_DEFS[storyIdx];
  story.active={def,step:0,t:0,stepT:0,timeLeft:0};closePhone();for(const s of jobSpots)s.m.show(false);
  showBig(def.title.toUpperCase(),'#ff7eb6',2);audio.beep();enterStoryStep();
}
function enterStoryStep(){const s=story.active,st=s.def.steps[s.step];s.stepT=0;if(!st.keepTime)s.timeLeft=st.time||0;if(st.enter)st.enter(s);}
function storyCleanup(){const s=story.active;if(!s)return;if(s.def.cleanup)s.def.cleanup(s);TALK.q.length=0;if(s.gang)for(const p of s.gang){p.keep=false;if(p.state!=='dead'){p.hostile=false;p.flee(player.x,player.z,8);}}if(s.car){s.car.keep=false;}
  story.active=null;stMarker.show(false);stRing.visible=false;for(const a of stArrows)a.visible=false;setObj('');for(const j of jobSpots)j.m.show(j.cd<=0&&!mission.active);}
function storySuccess(){const s=story.active;player.money+=s.def.reward;storyIdx++;saveAll();storyCleanup();showBig('GÖREV TAMAM','#7dffa8',2.4);showToast('+$'+s.def.reward.toLocaleString('en-US'));audio.success();
  if(s.def.after)setTimeout(()=>s.def.after(),2600);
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
  if(st.tick)st.tick(s,dt);
  if(st.fail){const f=st.fail(s,dt);if(f){storyFail(f);return;}}
  // işaretler
  const p=st.at?st.at(s):null;if(p&&!st.ring){stMarker.set(p.x,p.z);stMarker.show(true);}else stMarker.show(false);
  if(st.ring){stRing.visible=true;stRing.position.set(st.ring.x,st.ring.y,st.ring.z);stRing.rotation.y+=dt*0.6;}else stRing.visible=false;
  const arr=st.arrows?st.arrows(s).filter(o=>o&&o.state!=='dead'&&(!o.burnt)):[];const tt=now()/250;
  stArrows.forEach((a,i)=>{const o=arr[i];if(o&&player.car!==o){a.visible=true;a.position.set(o.x,o.y+(o.geo?3.2:2.6)+Math.sin(tt+i)*0.2,o.z);a.rotation.y+=dt*3;}else a.visible=false;});
  if(st.check(s,dt)){if(st.done)st.done(s);s.step++;audio.beep();if(s.step>=s.def.steps.length)storySuccess();else enterStoryStep();}
}
