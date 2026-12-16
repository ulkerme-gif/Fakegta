'use strict';
// PALMERA V — silah sistemi eklentileri: birinci şahıs görünümü (STRIKE OPS kolları ve silahları),
// keskin nişancı dürbünü, el bombası, silah çarkı, zaman yavaşlatma
const TIME={scale:1,wheel:false};
function timeScale(){let s=1;if(TIME.wheel)s=0.25;else if(typeof ABILITY!=='undefined'&&ABILITY.active)s=ABILITY.timeScale();return s;}

// ---------------- birinci şahıs ----------------
const FP={on:false,pitch:0,kick:0,bob:0,swing:0,scope:false,scopeT:0,vm:null,vmId:null,arms:null,armsKey:null,cache:{},
  active(){return (this.on||this.scope)&&game.state==='play'&&!player.car&&!player.heli&&!player.plane&&(player.state==='foot')&&!player.chute;}};
try{FP.on=localStorage.getItem('palmerav_fp')==='1';}catch(e){}
const vmScene=new THREE.Scene(),vmCam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.01,10);
const vmHemi=new THREE.HemisphereLight(0xe6eeff,0x8a7450,1.4),vmSun=new THREE.DirectionalLight(0xfff0d6,2.4);vmSun.position.set(-1,2,1.2);vmScene.add(vmHemi,vmSun);
const VM_BASE={rifle:[0.155,-0.205,-0.3],awp:[0.15,-0.195,-0.32],smg:[0.14,-0.18,-0.34],pistol:[0.12,-0.165,-0.47],knife:[0.16,-0.19,-0.41],grenade:[0.13,-0.15,-0.34]};
const VM_ROT={rifle:[0,0.06,-0.04],awp:[0,0.05,-0.03],smg:[0,0.07,-0.04],pistol:[0.02,0.08,0],knife:[0.1,0.3,-0.45],grenade:[0.1,0.1,0]};
const VM_KIND={glock:'pistol',deagle:'pistol',mp9:'smg',xm1014:'rifle',ak47:'rifle',m4a4:'rifle',awp:'awp',knife:'knife',he:'grenade'};
function fpArmsKey(){return (player.hm&&player.hm.key==='CT')?'CT':'T';}
function fpBuildArms(){
  const L=ASSET.arms;if(!L)return null;const key=fpArmsKey();
  const model=ADDONS.SkeletonUtils.clone(L.gltf.scene),mat=L.mats[key]||L.mats.T;
  model.traverse(o=>{if(o.isMesh){if(mat)o.material=mat;o.frustumCulled=false;o.castShadow=false;o.receiveShadow=false;}});
  const fit=ASSET.fitInfo(L.gltf.scene,L.cfg.headY||1.58),holder=new THREE.Group();
  model.scale.setScalar(fit.scale*(L.cfg.scale||1));model.rotation.y=fit.rotY+(L.cfg.yaw||0);holder.add(model);holder.updateMatrixWorld(true);
  const arms=new RIG.ViewArms(model,L.cfg),R=arms.rig;
  if(R&&R.arms.l&&R.arms.r){const c=R.arms.l.upper.getWorldPosition(new THREE.Vector3()).add(R.arms.r.upper.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5);
    model.position.sub(c).add(new THREE.Vector3(...(L.cfg.shoulder||[0,-0.28,-0.1])));}
  holder.userData.arms=arms;holder.userData.key=key;return holder;
}
function fpViewmodel(id){
  if(FP.cache[id])return FP.cache[id];const w=ASSET.buildWeapon(id);if(!w)return null;
  const root=new THREE.Group(),r=w.userData.hands.r||[0,0,0];w.position.set(-r[0],-r[1],-r[2]);root.add(w);
  root.userData.hands=w.userData.hands;root.userData.muzzle=w.userData.muzzle;
  root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;o.frustumCulled=false;}});
  return FP.cache[id]=root;
}
function fpRefresh(){
  const id=W.cur==='fist'?null:GUN_MODEL[W.cur]||null;
  if(FP.arms&&FP.arms.userData.key!==fpArmsKey()){vmScene.remove(FP.arms);FP.arms=null;}
  if(!FP.arms){FP.arms=fpBuildArms();if(FP.arms)vmScene.add(FP.arms);}
  if(id===FP.vmId)return;if(FP.vm)vmScene.remove(FP.vm);FP.vm=id?fpViewmodel(id):null;FP.vmId=id;if(FP.vm)vmScene.add(FP.vm);
}
const _fpV=new THREE.Vector3();
function fpUpdateViewmodel(dt){
  fpRefresh();const vm=FP.vm,show=!!vm&&!FP.scope;if(FP.arms)FP.arms.visible=show;if(!vm)return;vm.visible=show;if(!show)return;
  const kind=VM_KIND[FP.vmId]||'pistol',b=VM_BASE[kind],r=VM_ROT[kind];
  const hs=Math.hypot(player.vx,player.vz),bk=player.onGround?Math.min(1,hs/5.5):0;FP.bob+=dt*hs*1.7;
  FP.kick=Math.max(0,FP.kick-dt*(kind==='awp'?4:10));FP.swing=Math.max(0,FP.swing-dt);
  let x=b[0]+Math.sin(FP.bob)*0.009*bk,y=b[1]-Math.abs(Math.cos(FP.bob))*0.01*bk,z=b[2]+FP.kick*(kind==='pistol'?0.03:0.04);
  let rx=r[0]+FP.kick*(kind==='pistol'||kind==='awp'?0.12:0.04),ry=r[1],rz=r[2];
  if(W.reloadT>0){const t=1-W.reloadT/1.1,dip=Math.sin(clamp(t,0,1)*Math.PI);y-=dip*0.09;rx-=dip*0.35;rz+=dip*0.45;}
  if(FP.swing>0){const s=Math.sin(FP.swing/0.3*Math.PI);x-=s*0.08;ry+=s*0.9;rz-=s*0.4;}
  if(W.cur==='grenade'&&W.cool>0.2){y-=0.1;rx-=0.5;}
  vm.position.set(x,y,z);vm.rotation.set(rx,ry,rz);
  if(FP.arms){const lo=W.reloadT>0?_fpV.set(0,-0.09,0.06):null;FP.arms.userData.arms.solve(vm,RIG.gripKind(FP.vmId),vm.userData.hands,{leftOffset:lo});}
}
function fpCamera(dt){
  const sc=FP.scope;const eye=1.62;
  camera.position.set(player.x+Math.sin(player.h)*0.12,player.y+eye,player.z+Math.cos(player.h)*0.12);
  camera.rotation.set(FP.pitch,cam.yaw,0,'YXZ');
  const f=sc?14:70;if(Math.abs(camera.fov-f)>0.1){camera.fov=lerp(camera.fov,f,Math.min(1,dt*(sc?14:8)));camera.updateProjectionMatrix();}
  if(cam.shake>0){cam.shake-=dt;const s=cam.shake;camera.rotation.x+=MR(-1,1)*s*0.03;camera.rotation.y+=MR(-1,1)*s*0.03;}
  player.hm.g.visible=false;
  vmCam.aspect=camera.aspect;vmCam.updateProjectionMatrix();
  vmHemi.intensity=1.4*(1-nightF*0.6);vmSun.intensity=2.4*(1-nightF*0.75);
  fpUpdateViewmodel(dt);
}
function fpRenderOverlay(){
  if(!FP.active()||!FP.vm||!FP.vm.visible)return;
  renderer.autoClear=false;renderer.clearDepth();renderer.render(vmScene,vmCam);renderer.autoClear=true;
}
function setFP(on){
  if(on===FP.on)return;FP.on=on;try{localStorage.setItem('palmerav_fp',on?'1':'0');}catch(e){}
  if(on)FP.pitch=clamp(0.3-cam.pitch,-1.2,1.2);else{cam.pitch=clamp(0.3-FP.pitch,0.02,1.2);player.hm.g.visible=!player.car&&!player.heli&&!player.plane;}
  showToast(on?'BİRİNCİ ŞAHIS':'ÜÇÜNCÜ ŞAHIS','#ffffff');
}
// silahın namlu ağzı (dünya koordinatı)
const _mzV=new THREE.Vector3();
function muzzlePoint(){
  if(FP.active()&&FP.vm&&FP.vm.visible&&FP.vm.userData.muzzle){FP.vm.updateMatrixWorld(true);FP.vm.userData.muzzle.getWorldPosition(_mzV);return camera.localToWorld(_mzV);}
  if(player.hm.isGLB&&!FP.active()){const m=player.hm.muzzleWorld(_mzV);if(m)return m;}
  return null;
}
function onMeleeSwing(){FP.swing=0.3;if(player.hm.isGLB)player.hm.punchT=0.28;}

// ---------------- el bombası ----------------
const NADES=[];
function throwGrenade(){
  const have=(W.mag.grenade||0)+(W.ammo.grenade||0);if(have<=0){setHint('El bomban kalmadı — Silahçı’dan alabilirsin',2);return false;}
  if(W.mag.grenade>0)W.mag.grenade--;else W.ammo.grenade--;saveWeapons();W.lastFire=now();W.hudT=0;FP.swing=0.3;
  camera.getWorldDirection(tmpV3);const dir=tmpV3.clone();dir.y=Math.max(dir.y+0.28,0.12);dir.normalize();
  const sx=player.x+Math.sin(player.h)*0.5,sy=player.y+1.7,sz=player.z+Math.cos(player.h)*0.5,sp=17;
  let mesh=null;const src=ASSET.weapons.he;if(src){mesh=src.scene.clone(true);mesh.scale.setScalar(1.6);}else{mesh=new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),new THREE.MeshLambertMaterial({color:0x3b4a2a}));}
  mesh.position.set(sx,sy,sz);scene.add(mesh);
  NADES.push({mesh,x:sx,y:sy,z:sz,vx:dir.x*sp+player.vx*0.5,vy:dir.y*sp,vz:dir.z*sp+player.vz*0.5,t:2.1});audio.tone(300,0.05,'square',0.04);
  if((W.mag.grenade||0)<=0&&(W.ammo.grenade||0)>0){W.mag.grenade=1;W.ammo.grenade--;}
  return true;
}
function grenadeBoom(x,y,z,power=1){
  parts.emit('flash',x,y+0.6,z,2);parts.emit('bfire',x,y+0.6,z,24);parts.emit('dsmoke',x,y+1.2,z,14);parts.emit('spark',x,y+0.4,z,10);
  const dc=Math.hypot(x-camera.position.x,z-camera.position.z);audio.boom(Math.max(0.15,1-dc/150));if(dc<45)cam.shake=Math.max(cam.shake,0.9*(1-dc/45));
  const R=8*power;
  for(const p of peds){if(p.state==='dead')continue;const d=Math.hypot(p.x-x,p.z-z);if(d>R||Math.abs(p.y-y)>5)continue;hurtPed(p,130*power*(1-d/R)+10,true);
    if(p.state!=='dead'){p.state='air';p.vy=6*(1-d/R)+2;const l=d||1;p.vx=(p.x-x)/l*8;p.vz=(p.z-z)/l*8;p.spin=0;}}
  if(game.state==='play'&&!player.car&&!player.heli&&!player.plane){const d=Math.hypot(player.x-x,player.z-z);if(d<R*0.85&&Math.abs(player.y-y)<4){damagePlayer(90*power*(1-d/(R*0.85)));if(player.state==='foot'){player.state='air';player.vy=6;const l=d||1;player.vx=(player.x-x)/l*7;player.vz=(player.z-z)/l*7;player.spin=0;}}}
  for(const c of cars){if(c.burnt)continue;const d=Math.hypot(c.x-x,c.z-z);if(d<R){c.health-=110*power*(1-d/R);const l=d||1;c.vx+=(c.x-x)/l*5;c.vz+=(c.z-z)/l*5;if(c.role==='traffic'&&c.ai){c.ai.cruise=22;}}}
  for(const hc of helis){const d=Math.hypot(hc.x-x,hc.z-z,(hc.y-y)*0.5);if(d<R)hc.health-=100*power*(1-d/R);}
  if(typeof planesHitBy==='function')planesHitBy(x,y,z,R,120*power);
  game.panicT=10;game.panicX=x;game.panicZ=z;
  if(x<XMAX&&x>XMIN&&game.state==='play')addHeat(2);
}
function updateGrenades(dt){
  for(let i=NADES.length-1;i>=0;i--){const n=NADES[i];n.t-=dt;
    n.vy-=16*dt;const ox=n.x,oz=n.z;n.x+=n.vx*dt;n.y+=n.vy*dt;n.z+=n.vz*dt;
    if(pointInBuilding(n.x,n.y,n.z)){n.x=ox;n.z=oz;n.vx*=-0.4;n.vz*=-0.4;}
    const gy=groundY(n.x,n.z)+0.08;if(n.y<gy){n.y=gy;if(n.vy<0)n.vy=-n.vy*0.35;n.vx*=0.6;n.vz*=0.6;if(Math.abs(n.vy)<0.6)n.vy=0;}
    n.mesh.position.set(n.x,n.y,n.z);n.mesh.rotation.x+=dt*8;n.mesh.rotation.z+=dt*5;
    if(n.t<=0){scene.remove(n.mesh);NADES.splice(i,1);grenadeBoom(n.x,n.y,n.z);}}
}

// ---------------- keskin nişancı dürbünü ----------------
function updateScope(dt){
  const want=W.cur==='sniper'&&game.state==='play'&&!player.car&&!player.heli&&!player.plane&&player.state==='foot'&&!uiOpen()&&(W.aimHeld||FP.scopeTouch);
  if(want!==FP.scope){FP.scope=want;$('scope').classList.toggle('hidden',!want);if(!want&&!FP.on){cam.pitch=clamp(0.3-FP.pitch,0.02,1.2);}else if(want&&!FP.on)FP.pitch=clamp(0.3-cam.pitch,-1.2,1.2);}
  if(W.cur!=='sniper')FP.scopeTouch=false;
}

// ---------------- silah çarkı ----------------
const WHEEL={open:false,sel:null,mx:0,my:0,btns:{}};
function buildWheel(){
  const el=$('wheel');el.innerHTML='';const list=WORDER.filter(k=>W.owned[k]),n=list.length,R=Math.min(150,innerHeight*0.3);
  list.forEach((k,i)=>{const a=-Math.PI/2+i/n*Math.PI*2,b=document.createElement('button');b.className='wslot'+(k===W.cur?' on':'');
    const wd=WEAPONS[k];b.innerHTML=`<b>${wd.short}</b><small>${wd.melee?'':wd.thrown?'× '+((W.mag[k]||0)+(W.ammo[k]||0)):(W.mag[k]||0)+' / '+(W.ammo[k]||0)}</small>`;
    b.style.left=`calc(50% + ${Math.cos(a)*R}px)`;b.style.top=`calc(50% + ${Math.sin(a)*R}px)`;b.dataset.k=k;b.dataset.a=a;
    b.addEventListener('pointerup',e=>{e.stopPropagation();WHEEL.sel=k;closeWheel(true);});el.appendChild(b);WHEEL.btns[k]=b;});
  const c=document.createElement('div');c.className='wcenter';c.id='wcenter';c.textContent=WEAPONS[W.cur].name;el.appendChild(c);
}
function openWheel(){if(WHEEL.open||game.state!=='play'||uiOpen()||player.car||player.heli||player.plane)return;WHEEL.open=true;TIME.wheel=true;WHEEL.sel=null;WHEEL.mx=WHEEL.my=0;buildWheel();$('wheel').classList.remove('hidden');W.trigger=false;}
function closeWheel(apply){if(!WHEEL.open)return;WHEEL.open=false;TIME.wheel=false;$('wheel').classList.add('hidden');if(apply&&WHEEL.sel&&WHEEL.sel!==W.cur){selectWeapon(WHEEL.sel);audio.tone(700,0.04,'square',0.04);}}
function wheelMouse(dx,dy){
  WHEEL.mx=clamp(WHEEL.mx+dx,-120,120);WHEEL.my=clamp(WHEEL.my+dy,-120,120);if(Math.hypot(WHEEL.mx,WHEEL.my)<25)return;
  const a=Math.atan2(WHEEL.my,WHEEL.mx);let best=null,bd=9;for(const k in WHEEL.btns){const b=WHEEL.btns[k];const d=Math.abs(angDiff(a,parseFloat(b.dataset.a)));if(d<bd){bd=d;best=k;}}
  if(best&&best!==WHEEL.sel){WHEEL.sel=best;for(const k in WHEEL.btns)WHEEL.btns[k].classList.toggle('sel',k===best);$('wcenter').textContent=WEAPONS[best].name;}
}
addEventListener('keydown',e=>{if(e.code==='Tab'&&game.state==='play'&&!e.repeat){e.preventDefault();openWheel();}
  if(e.code==='KeyV'&&game.state==='play'&&!uiOpen()&&!e.repeat){if(!player.car&&!player.heli&&!player.plane)setFP(!FP.on);}});
addEventListener('keyup',e=>{if(e.code==='Tab'){e.preventDefault();closeWheel(true);}});
addEventListener('mousemove',e=>{if(WHEEL.open)wheelMouse(e.movementX||0,e.movementY||0);});
// dokunmatik: silah düğmesine uzun bas = çark
(function(){const b=$('bWeap');let t=null;b.addEventListener('touchstart',()=>{t=setTimeout(()=>{t=null;openWheel();},380);},{passive:true});
  b.addEventListener('touchend',()=>{if(t){clearTimeout(t);t=null;}});
  $('wheel').addEventListener('pointerup',e=>{if(e.target.id==='wheel')closeWheel(false);});
  $('bFP').addEventListener('click',()=>{if(!player.car&&!player.heli&&!player.plane)setFP(!FP.on);});
  $('bFP').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});
  $('bScope').addEventListener('click',()=>{FP.scopeTouch=!FP.scopeTouch;});
  $('bScope').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});})();

// keskin nişancı ve ağır tabanca sesleri
{const g0=audio.gun.bind(audio);audio.gun=function(k,v=1){if(!this.ctx||!this.on||v<0.03)return;if(k==='sniper'){this.noiseBurst(0.42,0.62*v,1600);this.tone(52,0.3,'square',0.16*v);return;}if(k==='heavy'){this.noiseBurst(0.18,0.5*v,2000);this.tone(85,0.12,'square',0.13*v);return;}g0(k,v);};}

function updateArsenal(dt){
  updateGrenades(dt);updateScope(dt);
  $('bScope').classList.toggle('hidden',!(isTouch&&W.cur==='sniper'&&!player.car&&!player.heli&&!player.plane));
  if(!FP.active()&&FP.arms){FP.arms.visible=false;if(FP.vm)FP.vm.visible=false;}
  if(player.hm.isGLB&&player.hm.punchT>0)player.hm.punchT-=dt;
  const fa=FP.active();$('fpdot').style.display=fa&&!FP.scope&&!isMelee(W.cur)?'block':'none';if(fa)$('xhair').style.display='none';
}
