'use strict';
// PALMERA V — üç ana karakter (GTA V tarzı karakter değiştirme) ve özel yetenekler
const TRIO_DEFS=[
  {id:'can',name:'Can',model:null,color:'#3ddc84',title:'Sokak sürücüsü',ability:'Sürüş odağı',desc:'Araba kullanırken zaman yavaşlar, virajlar kolaylaşır.',icon:'🏎️'},
  {id:'emre',name:'Emre',model:'CT',color:'#4aa3ff',title:'Eski özel kuvvetler',ability:'Nişan odağı',desc:'Yaya ve silahlıyken zaman yavaşlar, isabet artar.',icon:'🎯'},
  {id:'tuna',name:'Tuna',model:'T',color:'#ff8a3d',title:'Paralı asker ve pilot',ability:'Öfke',desc:'Aldığın hasar yarıya iner, yakın dövüşte iki kat vurursun.',icon:'🔥'},
];
const TRIO_START={can:{x:SPAWN.x,z:SPAWN.z,h:SPAWN.face+Math.PI},emre:(()=>{const p=sidewalkA(705,262);return {x:p.x,z:p.z,h:p.face+Math.PI};})(),tuna:{x:HANGAR_PT.x,z:HANGAR_PT.z,h:Math.atan2((SITES.hangar.x0+SITES.hangar.x1)/2-HANGAR_PT.x,(SITES.hangar.z0+SITES.hangar.z1)/2-HANGAR_PT.z)}};
const TRIO=(()=>{let d=null;try{d=JSON.parse(localStorage.getItem('palmerav_trio')||'null');}catch(e){}
  const t={cur:'can',slots:{},anim:null,ui:false};if(d&&TRIO_DEFS.some(c=>c.id===d.cur))t.cur=d.cur;
  for(const c of TRIO_DEFS){const s=d&&d.slots&&d.slots[c.id];const st=TRIO_START[c.id];t.slots[c.id]=(s&&[s.x,s.z,s.h].every(Number.isFinite))?{x:s.x,z:s.z,h:s.h,health:clamp(s.health||100,1,100),armor:clamp(s.armor||0,0,100)}:{x:st.x,z:st.z,h:st.h,health:100,armor:0};}
  return t;})();
function saveTrio(){try{localStorage.setItem('palmerav_trio',JSON.stringify({cur:TRIO.cur,slots:TRIO.slots}));}catch(e){}}
const trioDef=id=>TRIO_DEFS.find(c=>c.id===id);
function makePlayerModel(id){const d=trioDef(id);return d.model&&ASSET.chars[d.model]?new GHuman(d.model):new Human(PLOOK);}
function setPlayerModel(id){
  const old=player.hm,vis=old.g.visible,par=old.g.parent||scene;par.remove(old.g);old.dispose();
  player.hm=makePlayerModel(id);player.hm.g.position.copy(old.g.position);player.hm.g.rotation.set(0,player.h,0);player.hm.g.visible=vis;par.add(player.hm.g);
  W.gunMesh=null;attachGun();
}
// oyuncunun ilk modeli
setPlayerModel(TRIO.cur);
// kıyafet mağazası yalnızca Can'ın modelini değiştirir
{const sl=setPlayerLook;setPlayerLook=function(look){if(TRIO.cur!=='can'){PLOOK=Object.assign({},look);savePlayerLook();showToast('Kıyafet Can’a kaydedildi','#ffffff');return;}sl(look);};}

// ---- özel yetenek
const RAGE={on:false};
const ABILITY={charge:{can:1,emre:1,tuna:1},active:false,
  ok(){const k=TRIO.cur;if(k==='can')return !!player.car;if(k==='emre')return !player.car&&!player.heli&&!player.plane&&player.state==='foot'&&!isMelee(W.cur);return !player.plane&&!player.heli;},
  timeScale(){if(!this.active)return 1;const k=TRIO.cur;if(k==='can')return 0.5;if(k==='emre')return 0.4;return 1;}};
function toggleAbility(){
  if(game.state!=='play'||uiOpen()||TRIO.anim)return;
  if(ABILITY.active){ABILITY.active=false;return;}
  if(ABILITY.charge[TRIO.cur]<0.15){setHint('Özel yetenek dolmadı',1.5);return;}
  if(!ABILITY.ok()){setHint(TRIO.cur==='can'?'Sürüş odağı için arabada olmalısın':TRIO.cur==='emre'?'Nişan odağı için yaya ve silahlı olmalısın':'Öfke şu an kullanılamaz',2);return;}
  ABILITY.active=true;audio.tone(180,0.25,'sawtooth',0.06);showToast(trioDef(TRIO.cur).ability.toUpperCase(),trioDef(TRIO.cur).color);
}
{const dp=damagePlayer;damagePlayer=function(a){if(RAGE.on)a*=0.5;dp(a);};}
function updateAbility(dt){
  const real=dt/Math.max(0.05,timeScale()),k=TRIO.cur;
  if(ABILITY.active){ABILITY.charge[k]=Math.max(0,ABILITY.charge[k]-real*0.11);if(ABILITY.charge[k]<=0||!ABILITY.ok()||game.state!=='play')ABILITY.active=false;}
  for(const c of TRIO_DEFS)if(!(ABILITY.active&&c.id===k))ABILITY.charge[c.id]=Math.min(1,ABILITY.charge[c.id]+real*(c.id===k?0.012:0.02));
  RAGE.on=ABILITY.active&&k==='tuna';
  const fx=$('abilfx');const on=ABILITY.active;if(fx._on!==on){fx._on=on;fx.style.opacity=on?1:0;fx.style.boxShadow=`inset 0 0 160px 30px ${trioDef(k).color}66`;}
  const bar=$('abil');bar.style.width=Math.round(ABILITY.charge[k]*100)+'%';bar.style.background=trioDef(k).color;
}

// ---- karakter değiştirme (gökyüzü kamerası geçişi)
function canSwitch(){
  if(game.state!=='play'||TRIO.anim||game.fading)return 'Şu an değiştiremezsin';
  if(story.active||mission.active||JOB.kind||(typeof STADIUM!=='undefined'&&STADIUM.active))return 'Görev sırasında karakter değiştirilemez';
  if(game.stars>0)return 'Polis peşindeyken değiştiremezsin';
  if(player.plane||player.heli||player.chute)return 'Önce in';
  if(player.state!=='foot'&&!player.car)return 'Şu an değiştiremezsin';
  return null;
}
function switchTo(id){
  if(id===TRIO.cur){closeTrioUI();return;}const why=canSwitch();if(why){setHint(why,2);return;}
  closeTrioUI();if(player.car)exitCar(true);ABILITY.active=false;
  const s=TRIO.slots[TRIO.cur];Object.assign(s,{x:player.x,z:player.z,h:player.h,health:player.health,armor:player.armor});
  if(player.level){const it=INT.plaza;s.x=it.elevPoint.x;s.z=it.elevPoint.z;}
  if(game.indoor){const ib=game.indoor.ib;}
  TRIO.anim={t:0,id,from:camera.position.clone(),px:player.x,py:player.y,pz:player.z,swapped:false};
  audio.tone(420,0.3,'sine',0.05);
}
function trioAnim(dt){
  const A=TRIO.anim;A.t+=dt;const up=0.75,down=0.9,H=260;
  if(A.t<up){const k=A.t/up,e=k*k*(3-2*k);camera.position.set(lerp(A.from.x,A.px,e),lerp(A.from.y,A.py+H,e),lerp(A.from.z,A.pz,e));camera.lookAt(A.px,A.py,A.pz-0.01);$('fade').style.opacity=String(e*0.35);return;}
  if(!A.swapped){A.swapped=true;const n=TRIO.slots[A.id];TRIO.cur=A.id;player.level=null;game.indoor=null;
    player.x=n.x;player.z=n.z;player.y=groundY(n.x,n.z);player.h=n.h;player.health=n.health;player.armor=n.armor;player.vx=player.vz=player.vy=0;player.state='foot';player.onGround=true;
    setPlayerModel(A.id);player.hm.g.visible=true;player.hm.g.position.set(player.x,player.y,player.z);cam.yaw=player.h+Math.PI;cam.pitch=0.3;A.nx=player.x;A.ny=player.y;A.nz=player.z;saveTrio();saveCheckpoint();}
  const k=clamp((A.t-up)/down,0,1),e=k*k*(3-2*k),tx=A.nx+Math.sin(cam.yaw)*6,tz=A.nz+Math.cos(cam.yaw)*6;
  camera.position.set(lerp(A.nx,tx,e),lerp(A.ny+H,A.ny+3.6,e),lerp(A.nz,tz,e));camera.lookAt(A.nx,A.ny+1.4,A.nz-0.01*(1-e));$('fade').style.opacity=String(0.35*(1-e));
  if(k>=1){TRIO.anim=null;$('fade').style.opacity='0';const d=trioDef(TRIO.cur);showBig(d.name.toUpperCase());setHint(d.title+' · '+(isTouch?'⚡':'B')+': '+d.ability,4);updateTrioChip();last=now();}
}
// ---- arayüz
function openTrioUI(){
  if(game.state!=='play'||TRIO.anim)return;if(UI.phone)closePhone();resetInputs();TRIO.ui=true;UI.menu=true;if(document.pointerLockElement)document.exitPointerLock();
  const el=$('trio');el.innerHTML='';el.classList.remove('hidden');const why=canSwitch();
  const box=document.createElement('div');box.className='trio-row';
  for(const c of TRIO_DEFS){const s=TRIO.slots[c.id],cur=c.id===TRIO.cur,d=cur?0:Math.hypot(s.x-player.x,s.z-player.z);
    const b=document.createElement('button');b.className='trio-card'+(cur?' cur':'');b.style.setProperty('--c',c.color);
    b.innerHTML=`<div class="trio-ava">${c.icon}</div><b>${c.name}</b><small>${c.title}</small><em>${c.ability}</em><span>${cur?'ŞU AN OYNUYORSUN':Math.round(d)+' m uzakta'}</span><i style="width:${Math.round(ABILITY.charge[c.id]*100)}%"></i>`;
    b.addEventListener('click',()=>switchTo(c.id));box.appendChild(b);}
  el.appendChild(box);const note=document.createElement('div');note.className='trio-note';note.textContent=why||'Bir karakter seç · Para, araçlar ve silahlar ortak';el.appendChild(note);
  const x=document.createElement('button');x.className='mclose trio-x';x.textContent='✕';x.addEventListener('click',closeTrioUI);el.appendChild(x);
}
function closeTrioUI(){if(!TRIO.ui)return;TRIO.ui=false;UI.menu=false;$('trio').classList.add('hidden');}
function updateTrioChip(){const d=trioDef(TRIO.cur);const c=$('trioChip');c.textContent=d.icon+' '+d.name;c.style.borderColor=d.color;}
addEventListener('keydown',e=>{if(game.state!=='play'||e.repeat)return;if(e.code==='KeyK'){if(TRIO.ui)closeTrioUI();else if(!uiOpen())openTrioUI();}
  if(e.code==='KeyB'&&!uiOpen()&&!player.plane)toggleAbility();
  if(TRIO.ui&&(e.code==='Digit1'||e.code==='Digit2'||e.code==='Digit3')){e.stopImmediatePropagation();switchTo(TRIO_DEFS[+e.code.slice(5)-1].id);}},true);
$('trioChip').addEventListener('click',()=>{if(TRIO.ui)closeTrioUI();else if(!uiOpen())openTrioUI();});
$('trioChip').addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
$('bAbil').addEventListener('click',()=>toggleAbility());$('bAbil').addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
// telefon uygulamaları
APPS.splice(1,0,['trio','👥','Karakterler']);
{const rp=renderPhone;renderPhone=function(){if(PH.screen==='trio'){closePhone();openTrioUI();PH.screen='home';return;}rp();};}
updateTrioChip();
// kayıt: konum her kayıtta karakter yuvasına da yazılır
{const sc=saveCheckpoint;saveCheckpoint=function(){const r=sc();if(game.state==='play'&&!TRIO.anim){Object.assign(TRIO.slots[TRIO.cur],{x:player.x,z:player.z,h:player.h,health:player.health,armor:player.armor});saveTrio();}return r;};}
function updateTrio(dt){updateAbility(dt);}
