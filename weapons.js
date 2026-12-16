'use strict';
// PALMERA BAY — silahlar, ateş etme, NPC çatışmaları, silah toplama

const WEAPONS={
  fist:{name:'Yumruk',short:'YUMRUK',melee:true,dmg:22,rate:0.45,range:1.9},
  pistol:{name:'Tabanca',short:'TABANCA',dmg:30,rate:0.28,mag:12,spread:0.012,range:80,price:250,ammoPrice:40,ammoPack:24,snd:'pistol'},
  smg:{name:'Makineli',short:'MAKİNELİ',dmg:15,rate:0.085,mag:30,spread:0.035,range:70,price:700,ammoPrice:60,ammoPack:60,snd:'smg',two:true},
  shotgun:{name:'Pompalı',short:'POMPALI',dmg:12,pellets:7,rate:0.85,mag:6,spread:0.085,range:32,price:900,ammoPrice:60,ammoPack:16,snd:'shotgun',two:true},
  rifle:{name:'Saldırı Tüfeği',short:'TÜFEK',dmg:26,rate:0.11,mag:30,spread:0.018,range:110,price:1600,ammoPrice:90,ammoPack:60,snd:'rifle',two:true},
  knife:{name:'Bıçak',short:'BIÇAK',melee:true,dmg:48,rate:0.5,range:2.2,price:150},
  heavy:{name:'Ağır Tabanca',short:'AĞIR TAB.',dmg:58,rate:0.42,mag:7,spread:0.008,range:95,price:650,ammoPrice:50,ammoPack:21,snd:'heavy'},
  carbine:{name:'Karabina',short:'KARABİNA',dmg:24,rate:0.085,mag:30,spread:0.013,range:125,price:2400,ammoPrice:100,ammoPack:60,snd:'rifle',two:true},
  sniper:{name:'Keskin Nişancı Tüfeği',short:'KESKİN',dmg:160,rate:1.35,mag:5,spread:0.0008,range:300,price:4800,ammoPrice:120,ammoPack:15,snd:'sniper',two:true,scope:true},
  grenade:{name:'El Bombası',short:'BOMBA',thrown:true,dmg:0,rate:1.0,mag:1,spread:0,range:30,price:300,ammoPrice:300,ammoPack:3,snd:'pistol'},
};
const WORDER=['fist','knife','pistol','heavy','smg','shotgun','rifle','carbine','sniper','grenade'];
const isMelee=k=>!!(WEAPONS[k]&&WEAPONS[k].melee);
const W={owned:{fist:true},ammo:{},mag:{},cur:'fist',cool:0,reloadT:0,trigger:false,aimHeld:false,aiming:false,aimYaw:0,target:null,heatCD:0,lastFire:0,punchT:0,gunMesh:null,hudT:0};
(function(){try{const d=JSON.parse(localStorage.getItem('palmera_weapons')||'null');if(d){Object.assign(W.owned,d.owned||{});Object.assign(W.ammo,d.ammo||{});Object.assign(W.mag,d.mag||{});if(WORDER.includes(d.cur)&&W.owned[d.cur])W.cur=d.cur;}}catch(e){}})();
function saveWeapons(){try{localStorage.setItem('palmera_weapons',JSON.stringify({owned:W.owned,ammo:W.ammo,mag:W.mag,cur:W.cur}));}catch(e){}}

// ---- silah modelleri (kolun ucuna takılır; kol öne kalkınca namlu ileri bakar)
const GUN_MAT=new THREE.MeshLambertMaterial({color:0x232428});
const gunGeoCache={};
function gunGeo(k){
  if(gunGeoCache[k])return gunGeoCache[k];
  const g=new GB(),c=C(0xffffff),dk=C(0x9a9a9a);
  if(k==='pistol'){g.box(-0.035,-0.98,-0.05,0.035,-0.56,0.05,c);g.box(-0.03,-0.66,-0.2,0.03,-0.58,-0.04,dk);}
  else if(k==='smg'){g.box(-0.045,-1.12,-0.06,0.045,-0.5,0.07,c);g.box(-0.03,-0.82,-0.3,0.03,-0.74,-0.06,dk);g.box(-0.03,-0.62,-0.22,0.03,-0.55,-0.06,dk);}
  else if(k==='shotgun'){g.box(-0.045,-1.42,-0.05,0.045,-0.25,0.06,c);g.box(-0.05,-1.0,-0.1,0.05,-0.8,-0.04,dk);g.box(-0.04,-0.35,-0.16,0.04,-0.1,0.05,dk);}
  else{g.box(-0.045,-1.5,-0.06,0.045,-0.3,0.07,c);g.box(-0.03,-0.85,-0.3,0.03,-0.74,-0.06,dk);g.box(-0.04,-0.4,-0.14,0.04,-0.12,0.06,dk);g.box(-0.02,-1.0,0.07,0.02,-0.7,0.13,dk);}
  return gunGeoCache[k]=g.geometry();
}
GUN_MAT.vertexColors=true;
function attachGun(){
  if(W.gunMesh&&W.gunMesh.parent)W.gunMesh.parent.remove(W.gunMesh);W.gunMesh=null;
  if(player.hm.isGLB){player.hm.setGun(W.cur==='fist'?null:W.cur);return;}
  if(W.cur==='fist'||W.cur==='knife'||W.cur==='grenade')return;W.gunMesh=new THREE.Mesh(gunGeo(W.cur),GUN_MAT);W.gunMesh.position.y=0.3;W.gunMesh.castShadow=true;player.hm.elbowR.add(W.gunMesh);
}
function giveGun(p,k){if(p.hm.isGLB){p.hm.setGun(k||'pistol');p.gun=k||'pistol';return;}const m=new THREE.Mesh(gunGeo(k||'pistol'),GUN_MAT);m.position.y=0.3;p.hm.elbowR.add(m);p.gun=k||'pistol';}

// ---- envanter
function ownedList(){return WORDER.filter(k=>W.owned[k]);}
function selectWeapon(k){if(!W.owned[k])return;W.cur=k;W.reloadT=0;attachGun();W.hudT=0;saveWeapons();}
function cycleWeapon(d=1){if(player.plane){planeToggleGear();return;}if(player.car||player.heli||player.chute)return;const l=ownedList();let i=l.indexOf(W.cur);i=(i+d+l.length)%l.length;selectWeapon(l[i]);if(l.length>1)audio.tone(700,0.04,'square',0.04);}
function giveWeapon(k,ammo){W.owned[k]=true;W.ammo[k]=(W.ammo[k]||0)+ammo;if(!(W.mag[k]>0)){const t=Math.min(WEAPONS[k].mag,W.ammo[k]);W.mag[k]=t;W.ammo[k]-=t;}selectWeapon(k);}
function startReload(){const wd=WEAPONS[W.cur];if(wd.melee||W.reloadT>0)return;if((W.mag[W.cur]||0)>=wd.mag||(W.ammo[W.cur]||0)<=0)return;W.reloadT=1.1;audio.tone(500,0.05,'square',0.04);}
function finishReload(){const wd=WEAPONS[W.cur];if(wd.melee)return;const need=wd.mag-(W.mag[W.cur]||0),take=Math.min(need,W.ammo[W.cur]||0);W.mag[W.cur]=(W.mag[W.cur]||0)+take;W.ammo[W.cur]=(W.ammo[W.cur]||0)-take;audio.tone(900,0.05,'square',0.04);saveWeapons();W.hudT=0;}

// ---- mermi izleri
const TR=[];const trMat=new THREE.LineBasicMaterial({color:0xfff2a8,transparent:true,opacity:0.85});
for(let i=0;i<16;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(g,trMat);l.visible=false;l.frustumCulled=false;scene.add(l);TR.push({l,t:0});}
let trI=0;
function tracer(ax,ay,az,bx,by,bz){const o=TR[trI];trI=(trI+1)%TR.length;const a=o.l.geometry.attributes.position.array;a[0]=ax;a[1]=ay;a[2]=az;a[3]=bx;a[4]=by;a[5]=bz;o.l.geometry.attributes.position.needsUpdate=true;o.l.visible=true;o.t=0.06;}
function updateTracers(dt){for(const o of TR)if(o.t>0){o.t-=dt;if(o.t<=0)o.l.visible=false;}}

// ---- ışın testi (insanlar, arabalar, helikopterler, binalar, zemin)
const tmpV3=new THREE.Vector3();
function rayHit(ox,oy,oz,dx,dy,dz,range,ignorePed){
  let best=range,kind=null,obj=null;const l2=dx*dx+dz*dz;
  if(l2>1e-6){
    for(const p of peds){if(p===ignorePed||p.state==='dead')continue;const rx=p.x-ox,rz=p.z-oz,t=(rx*dx+rz*dz)/l2;if(t<=0.3||t>=best)continue;
      const qx=ox+dx*t-p.x,qz=oz+dz*t-p.z;if(qx*qx+qz*qz>0.2)continue;const y=oy+dy*t,top=p.state==='down'?p.y+0.6:p.y+1.9;if(y<p.y-0.1||y>top)continue;best=t;kind='ped';obj=p;}
    for(const c of cars){if(c===player.car)continue;if(Math.abs(c.x-ox)>range+5||Math.abs(c.z-oz)>range+5)continue;const fx=Math.sin(c.h),fz=Math.cos(c.h),off=c.geo.L-1.0;
      for(let k=-1;k<=1;k++){const ex=ox-(c.x+fx*off*k),ez=oz-(c.z+fz*off*k),b=ex*dx+ez*dz,cc=ex*ex+ez*ez-1.1,disc=b*b-l2*cc;if(disc<0)continue;const t=(-b-Math.sqrt(disc))/l2;if(t<=0.3||t>=best)continue;const y=oy+dy*t;if(y<c.y+0.2||y>c.y+1.8)continue;best=t;kind='car';obj=c;}}
    for(const hc of helis){if(hc===player.heli)continue;const ex=ox-hc.x,ez=oz-hc.z,b=ex*dx+ez*dz,cc=ex*ex+ez*ez-2.6,disc=b*b-l2*cc;if(disc<0)continue;const t=(-b-Math.sqrt(disc))/l2;if(t<=0.3||t>=best)continue;const y=oy+dy*t;if(y<hc.y||y>hc.y+2.5)continue;best=t;kind='heli';obj=hc;}
  }
  for(let t=0.6;t<best;t+=0.9){const x=ox+dx*t,y=oy+dy*t,z=oz+dz*t;if(y<groundY(x,z)-0.02){best=t;kind='ground';obj=null;break;}if(pointInBuilding(x,y,z)){best=t;kind='wall';obj=null;break;}}
  return {t:best,kind,obj,x:ox+dx*best,y:oy+dy*best,z:oz+dz*best};
}
function losClear(ax,ay,az,bx,by,bz){const dx=bx-ax,dy=by-ay,dz=bz-az,d=Math.hypot(dx,dy,dz);for(let t=1;t<d-0.8;t+=1.3){const k=t/d;if(pointInBuilding(ax+dx*k,ay+dy*k,az+dz*k))return false;}return true;}

// ---- hasar
function damagePlayer(a){if(game.state!=='play')return;if(player.armor>0){const ab=Math.min(player.armor,a*0.75);player.armor-=ab;a-=ab;}player.health-=a;const h=$('hurt');h.style.opacity=Math.min(0.7,0.25+a/25);clearTimeout(h._t);h._t=setTimeout(()=>h.style.opacity=0,160);}
function hurtPed(p,dmg,byPlayer){
  if(p.state==='dead')return;p.health-=dmg;
  if(p.health<=0){
    p.state='air';p.vy=2.2;p.vx=MR(-1,1);p.vz=MR(-1,1);p.spin=0;
    if(byPlayer){if(p.isCop)addHeat(3);else if(!p.hostile&&W.heatCD<=0){addHeat(1);W.heatCD=2.5;}}
    game.panicT=8;game.panicX=p.x;game.panicZ=p.z;
  } else if(p.state!=='air'){
    if(p.isCop){if(byPlayer)game.heat=Math.max(game.heat,STAR_T[1]);if(p.state!=='chase'){p.state='chase';}}
    else if(!p.hostile)p.flee(player.x,player.z,7);
    else if(p.state!=='hostile')p.state='hostile';
  }
}
function applyHit(r,dmg){
  if(r.kind==='ped'){hurtPed(r.obj,dmg,true);parts.emit('dust',r.x,r.y,r.z,2);}
  else if(r.kind==='car'){const c=r.obj;c.health-=dmg*0.55;parts.emit('spark',r.x,r.y,r.z,3);if(c.role==='traffic'&&c.ai){c.ai.cruise=22;c.stunT=0;}}
  else if(r.kind==='heli'){r.obj.health-=dmg*0.4;parts.emit('spark',r.x,r.y,r.z,3);}
  else if(r.kind){parts.emit('spark',r.x,r.y,r.z,1);parts.emit('dust',r.x,r.y,r.z,1);}
}

// ---- hedef seçimi (dokunmatik ve yardımlı nişan)
function findTarget(range,minDot=0.78){
  const fx=-Math.sin(cam.yaw),fz=-Math.cos(cam.yaw);let best=null,bs=-1e9;
  for(const p of peds){if(p.state==='dead'||p.state==='air')continue;const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d>range||d<0.6)continue;
    const dot=(dx*fx+dz*fz)/d;if(dot<minDot)continue;let sc=dot*2-d/range;if(p.hostile||(p.isCop&&game.stars>0))sc+=0.7;
    if(sc>bs&&losClear(player.x,player.y+1.5,player.z,p.x,p.y+1.2,p.z)){bs=sc;best=p;}}
  return best;
}

// ---- oyuncunun ateşi
function punch(){
  const fx=Math.sin(player.h),fz=Math.cos(player.h);let best=null,bd=1.9;
  for(const p of peds){if(p.state==='dead'||p.state==='air')continue;const dx=p.x-player.x,dz=p.z-player.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*fx+dz*fz)/(d||1)>0.35){bd=d;best=p;}}
  W.punchT=0.25;W.lastFire=now();if(typeof onMeleeSwing==='function')onMeleeSwing();
  if(best){hurtPed(best,WEAPONS[W.cur].dmg*(window.RAGE&&RAGE.on?2:1),true);if(best.state!=='air'&&best.state!=='dead'){best.state='air';best.vy=3;best.vx=fx*4;best.vz=fz*4;best.spin=0;}audio.thud();if(best.isCop)game.heat=Math.max(game.heat,STAR_T[0]);}
  else audio.noiseBurst(0.06,0.08,900);
}
function fireWeapon(){
  const wd=WEAPONS[W.cur];
  if(wd.melee){W.cool=wd.rate;punch();return;}
  if(wd.thrown){if(throwGrenade())W.cool=wd.rate;return;}
  if((W.mag[W.cur]||0)<=0){if((W.ammo[W.cur]||0)>0)startReload();else{audio.tone(1800,0.03,'square',0.04);setHint(wd.name+' için mermi yok — Silahçı’dan alabilirsin',2);W.cool=0.4;}return;}
  W.mag[W.cur]--;W.cool=wd.rate;W.lastFire=now();W.hudT=0;
  const yaw=player.h,fx=Math.sin(yaw),fz=Math.cos(yaw),rx=-Math.cos(yaw),rz=Math.sin(yaw);
  let mx=player.x+fx*0.75+rx*0.3,my=player.y+1.45,mz=player.z+fz*0.75+rz*0.3;
  {const mw=muzzlePoint();if(mw){mx=mw.x;my=mw.y;mz=mw.z;}}
  let tx,ty,tz;
  if(FP.on&&!W.target){camera.getWorldDirection(tmpV3);const r=rayHit(camera.position.x,camera.position.y,camera.position.z,tmpV3.x,tmpV3.y,tmpV3.z,wd.range+8);tx=r.x;ty=r.y;tz=r.z;}
  else if(W.target){tx=W.target.x;ty=W.target.y+(W.target.state==='down'?0.3:1.2);tz=W.target.z;}
  else{camera.getWorldDirection(tmpV3);
    if(W.aimHeld&&!isTouch){const r=rayHit(camera.position.x,camera.position.y,camera.position.z,tmpV3.x,tmpV3.y,tmpV3.z,wd.range+8);tx=r.x;ty=r.y;tz=r.z;}
    else{const dy=clamp(tmpV3.y+0.12,-0.3,0.3);tx=mx+fx*wd.range;ty=my+dy*wd.range;tz=mz+fz*wd.range;}}
  let dx=tx-mx,dy=ty-my,dz=tz-mz;const l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
  const n=wd.pellets||1;
  for(let i=0;i<n;i++){let ex=dx+MR(-1,1)*wd.spread,ey=dy+MR(-1,1)*wd.spread*0.6,ez=dz+MR(-1,1)*wd.spread;const el=Math.hypot(ex,ey,ez);ex/=el;ey/=el;ez/=el;
    const r=rayHit(mx,my,mz,ex,ey,ez,wd.range);applyHit(r,wd.dmg*(r.kind==='ped'&&r.y>r.obj.y+1.5?1.6:1));if(i<3)tracer(mx,my,mz,r.x,r.y,r.z);}
  parts.emit('mflash',mx,my,mz);audio.gun(wd.snd,1);cam.shake=Math.max(cam.shake,W.cur==='shotgun'||W.cur==='sniper'?0.18:0.05);FP.kick=Math.min(1,FP.kick+(W.cur==='sniper'?1:0.45));
  game.panicT=6;game.panicX=player.x;game.panicZ=player.z;
  if(W.heatCD<=0){for(const c of cars)if(c.role==='police'&&Math.hypot(c.x-player.x,c.z-player.z)<50){addHeat(1);W.heatCD=6;break;}if(W.heatCD<=0)for(const p of peds)if(p.isCop&&p.state!=='dead'&&Math.hypot(p.x-player.x,p.z-player.z)<40){addHeat(1);W.heatCD=6;break;}}
  if((W.mag[W.cur]||0)<=0&&(W.ammo[W.cur]||0)>0)startReload();
}
function poseArms(dt){
  if(player.car||player.heli||player.state!=='foot')return;const hm=player.hm;
  if(hm.isGLB){let p=0;if(W.target){const t=W.target;p=Math.atan2(t.y+1.1-(player.y+1.45),Math.hypot(t.x-player.x,t.z-player.z));}else if(W.aiming||FP.on){camera.getWorldDirection(tmpV3);p=Math.asin(clamp(tmpV3.y,-1,1))+(FP.on?0:0.1);}hm.aimPitch+=(p-hm.aimPitch)*Math.min(1,dt*12);hm.st.shotAge=(now()-W.lastFire)/1000;hm.st.reloading=W.reloadT>0;return;}
  if(W.cur==='fist'){if(W.punchT>0){W.punchT-=dt;hm.armR.rotation.x=-1.5;hm.elbowR.rotation.x=0;}hm.armL.rotation.z=-0.07;return;}
  const two=WEAPONS[W.cur].two,recent=now()-W.lastFire<1100;
  if(W.aiming||recent){const kick=now()-W.lastFire<70?0.18:0;hm.armR.rotation.x=-1.5+kick;hm.elbowR.rotation.x=0;if(two){hm.armL.rotation.x=-1.32+kick;hm.armL.rotation.z=0.52;hm.elbowL.rotation.x=-0.35;}else hm.armL.rotation.z=-0.07;}
  else{hm.armR.rotation.x=-0.3+(hm.armR.rotation.x+0.3)*0.2;hm.elbowR.rotation.x=-0.35;hm.armL.rotation.z=-0.07;}
}

// ---- NPC çatışması (polis, çete)
function npcShootAt(p,dt,range){
  if(!p.gun||game.state!=='play')return false;
  const tgt=player.heli||player.car||player,tx=tgt.x,tz=tgt.z,ty=player.heli?player.heli.y+1.2:player.car?player.car.y+0.9:player.y+1.2;
  const d=Math.hypot(tx-p.x,tz-p.z);if(d>range)return false;
  p.losT=(p.losT||0)-dt;if(p.losT<=0){p.losT=0.5;p.los=losClear(p.x,p.y+1.5,p.z,tx,ty,tz);}if(!p.los)return false;
  p.cur=0;p.vx=p.vz=0;p.h+=angDiff(p.h,Math.atan2(tx-p.x,tz-p.z))*Math.min(1,dt*8);p.aimPose=true;
  p.shootT-=dt;if(p.shootT<=0){p.shootT=MR(0.75,1.35);npcFire(p.x+Math.sin(p.h)*0.7,p.y+1.45,p.z+Math.cos(p.h)*0.7,tx,ty,tz,d);}
  return true;
}
function npcFire(mx,my,mz,tx,ty,tz,d){
  let ch=0.36-d/90;if(player.car)ch-=0.1;if(player.heli)ch-=0.15;if(Math.hypot(player.vx,player.vz)>6)ch-=0.12;ch=clamp(ch,0.06,0.5);
  const hit=Math.random()<ch;let ex=tx,ey=ty,ez=tz;if(!hit){ex+=MR(-2,2);ey+=MR(-0.5,1.5);ez+=MR(-2,2);}
  tracer(mx,my,mz,ex,ey,ez);parts.emit('mflash',mx,my,mz);
  const dist=Math.hypot(mx-camera.position.x,mz-camera.position.z);audio.gun('pistol',Math.max(0,0.8-dist/90));
  if(hit){if(player.plane)player.plane.health-=MR(1.5,3);else if(player.heli)player.heli.health-=MR(2,4);else if(player.car)player.car.health-=MR(3,6);else damagePlayer(MR(5,9));}
}
function policeCarShoot(c,dt,d){
  c.shootT=(c.shootT??MR(1,2))-dt;if(c.shootT>0)return;c.shootT=MR(1.1,1.8);
  const tgt=player.heli||player.car||player,ty=player.heli?player.heli.y+1.2:player.car?player.car.y+0.9:player.y+1.2;
  if(!losClear(c.x,c.y+1.5,c.z,tgt.x,ty,tgt.z))return;npcFire(c.x,c.y+1.5,c.z,tgt.x,ty,tgt.z,d+6);
}
const GANG_COLORS=()=>({skin:mpick(SKIN),shirt:0x1b1b1b,pants:0x2a2a2a,shoes:0x111111,hair:0x111111,cap:0xb3191f});
function spawnHostile(x,z,k){
  const p=new Ped(GANG_COLORS(),'T',{tint:0xe8a0a0});p.x=x;p.z=z;p.y=groundY(x,z);p.homeX=x;p.homeZ=z;p.hostile=true;p.state='hostile';p.health=60;p.keep=true;p.speed=3.5;
  const [bi,bj]=blockAt(x,z);p.rect=perimRect(bi,bj);giveGun(p,k||'pistol');peds.push(p);return p;
}
function npcHostile(p,dt){
  if(npcShootAt(p,dt,36)){pushOut(p,0.4);return;}
  const d=Math.hypot(player.x-p.x,player.z-p.z),hd=Math.hypot(p.homeX-p.x,p.homeZ-p.z);
  if(d<70&&hd<14&&game.state==='play')p.moveToward(player.x,player.z,3.2,dt);else if(hd>1.5)p.moveToward(p.homeX,p.homeZ,2.2,dt);else p.cur=0;
  pushOut(p,0.4);clampBounds(p);
}

// ---- yerdeki silahlar
const WPICK=[{k:'pistol',p:sidewalkPoint(1,3,'S',0.35),ammo:36},{k:'smg',p:sidewalkPoint(6,2,'N',0.6),ammo:90},{k:'shotgun',p:{x:-420,z:-210},ammo:24},{k:'rifle',p:sidewalkPoint(8,0,'S',0.5),ammo:60}];
for(const w of WPICK){w.mesh=new THREE.Mesh(gunGeo(w.k),GUN_MAT);w.mesh.rotation.z=Math.PI/2;const ring=new THREE.Mesh(new THREE.RingGeometry(0.55,0.75,24),new THREE.MeshBasicMaterial({color:0x7dffa8,transparent:true,opacity:0.7,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;
  w.g=new THREE.Group();w.g.add(w.mesh,ring);ring.position.y=-0.85;w.mesh.position.set(0,0,0);w.g.position.set(w.p.x,groundY(w.p.x,w.p.z)+0.9,w.p.z);scene.add(w.g);w.t=0;w.active=true;}
function updateWeaponPickups(dt){
  const t=now()/1000;
  for(const w of WPICK){
    if(!w.active){w.t-=dt;if(w.t<=0){w.active=true;w.g.visible=true;}continue;}
    w.g.rotation.y=t*1.8;w.g.position.y=groundY(w.p.x,w.p.z)+0.9+Math.sin(t*3)*0.1;
    if(game.state==='play'&&!player.car&&!player.heli&&Math.hypot(player.x-w.p.x,player.z-w.p.z)<1.5&&Math.abs(player.y-groundY(w.p.x,w.p.z))<2){
      w.active=false;w.t=180;w.g.visible=false;giveWeapon(w.k,w.ammo);audio.pickup();showToast(WEAPONS[w.k].name.toUpperCase()+' +'+w.ammo,'#ffd35c');saveWeapons();}
  }
}

// ---- güncelleme + arayüz
function updateWeaponHUD(force){
  W.hudT-=0.1;if(W.hudT>0&&!force)return;W.hudT=0.25;
  const el=$('weap');if(player.car||player.heli||player.plane||player.chute){el.classList.add('hidden');return;}el.classList.remove('hidden');
  const wd=WEAPONS[W.cur];$('wname').textContent=wd.name;$('wammo').textContent=wd.melee?'':wd.thrown?`× ${(W.mag[W.cur]||0)+(W.ammo[W.cur]||0)}`:(W.reloadT>0?'dolduruluyor…':`${W.mag[W.cur]||0} / ${W.ammo[W.cur]||0}`);
  if(isTouch){const b=$('bWeap');if(b.textContent!==wd.short)b.textContent=wd.short;const f=$('bFire');const ft=wd.melee?'VUR':wd.thrown?'AT':'ATEŞ';if(f.textContent!==ft)f.textContent=ft;}
}
function updateReticle(){
  const r=$('reticle'),x=$('xhair');
  if(W.target&&game.state==='play'){tmpV3.set(W.target.x,W.target.y+1.1,W.target.z).project(camera);if(tmpV3.z<1){r.style.display='block';r.style.left=((tmpV3.x+1)/2*innerWidth)+'px';r.style.top=((1-tmpV3.y)/2*innerHeight)+'px';}else r.style.display='none';}
  else r.style.display='none';
  x.style.display=(W.aimHeld&&W.aiming&&!isTouch)?'block':'none';
}
let wpnInit=false;
function updateWeapons(dt){
  if(!wpnInit){wpnInit=true;attachGun();}
  W.cool-=dt;W.heatCD-=dt;
  if(W.reloadT>0){W.reloadT-=dt;if(W.reloadT<=0)finishReload();}
  updateTracers(dt);updateWeaponPickups(dt);
  const canUse=game.state==='play'&&!player.car&&!player.heli&&player.state==='foot'&&!uiOpen()&&!game.fading;
  if(!canUse&&uiOpen())W.trigger=false;
  W.aiming=canUse&&(W.aimHeld||W.trigger)&&!isMelee(W.cur);
  W.target=null;
  if(canUse&&!isMelee(W.cur)&&!WEAPONS[W.cur].thrown&&W.trigger&&(isTouch||!W.aimHeld)&&!(FP.on&&!isTouch))W.target=findTarget(Math.min(WEAPONS[W.cur].range,FP.on?120:90),FP.on?0.985:0.78);
  W.aimYaw=W.target?Math.atan2(W.target.x-player.x,W.target.z-player.z):cam.yaw+Math.PI;
  if(canUse&&(isMelee(W.cur)||WEAPONS[W.cur].thrown)&&W.trigger)player.h+=angDiff(player.h,cam.yaw+Math.PI)*Math.min(1,dt*15);
  if(canUse&&W.trigger&&W.cool<=0&&W.reloadT<=0&&(isMelee(W.cur)||WEAPONS[W.cur].thrown||FP.on||Math.abs(angDiff(player.h,W.aimYaw))<0.5))fireWeapon();
  if(W.trigger&&WEAPONS[W.cur].thrown)W.trigger=false;
  poseArms(dt);updateReticle();
}
