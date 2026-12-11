'use strict';
// PALMERA BAY — helikopterler: model, uçuş fiziği, iniş, çarpışma, ses

const helis=[];
const HELI_ROTOR_MAT=new THREE.MeshLambertMaterial({color:0x2a2c30});
let heliGeoCache=null;
function heliGeoms(){
  if(heliGeoCache)return heliGeoCache;
  const b=new GB(),t=new GB(),STRIPE=C(0x1f5fa8);
  b.box(-0.95,0.55,-1.3,0.95,2.05,1.5,WHITE);
  b.box(-0.2,1.25,-5.4,0.2,1.65,-1.3,WHITE);
  b.box(-0.07,1.4,-5.55,0.07,2.8,-4.85,WHITE);
  b.box(-1.1,1.3,-5.2,1.1,1.38,-4.85,WHITE);
  t.box(-0.97,1.0,-1.32,0.97,1.18,1.52,STRIPE);
  t.box(-0.86,0.72,1.5,0.86,1.92,2.2,GLASS);t.box(-0.7,0.78,2.2,0.7,1.62,2.55,GLASS);
  t.box(1.0,1.15,-0.9,1.0,1.75,0.9,GLASS);
  t.quad([0.951,1.2,-0.9],[0.951,1.2,0.9],[0.951,1.75,0.9],[0.951,1.75,-0.9],GLASS);t.quad([-0.951,1.2,0.9],[-0.951,1.2,-0.9],[-0.951,1.75,-0.9],[-0.951,1.75,0.9],GLASS);
  t.box(-0.12,2.05,-0.12,0.12,2.45,0.12,TRIMC);t.box(-0.7,2.05,-1.1,0.7,2.32,0.55,TRIMC);
  for(const sx of [-1,1]){t.box(sx*1.05-0.07,0,-1.7,sx*1.05+0.07,0.1,1.8,TRIMC);t.box(sx*1.05-0.05,0.1,-0.95,sx*1.05+0.05,0.6,-0.85,TRIMC);t.box(sx*1.05-0.05,0.1,0.85,sx*1.05+0.05,0.6,0.95,TRIMC);}
  return heliGeoCache={body:b.geometry(),trim:t.geometry(),rotor:new THREE.BoxGeometry(9.6,0.06,0.32),trot:new THREE.BoxGeometry(0.06,1.6,0.18)};
}
class Heli{
  constructor(color){
    const g=heliGeoms();this.mat=new THREE.MeshLambertMaterial({vertexColors:true,color:color??0xf2f2f2});
    this.group=new THREE.Group();this.group.rotation.order='YXZ';
    this.body=new THREE.Mesh(g.body,this.mat);this.trim=new THREE.Mesh(g.trim,MAT.trim);
    this.rot=new THREE.Group();const b1=new THREE.Mesh(g.rotor,HELI_ROTOR_MAT),b2=new THREE.Mesh(g.rotor,HELI_ROTOR_MAT);b2.rotation.y=Math.PI/2;this.rot.add(b1,b2);this.rot.position.set(0,2.48,0);
    this.trot=new THREE.Group();this.trot.add(new THREE.Mesh(g.trot,HELI_ROTOR_MAT));this.trot.position.set(0.16,2.05,-5.2);
    this.group.add(this.body,this.trim,this.rot,this.trot);this.body.castShadow=this.trim.castShadow=b1.castShadow=b2.castShadow=true;scene.add(this.group);
    this.x=0;this.y=0;this.z=0;this.h=0;this.vx=0;this.vy=0;this.vz=0;this.rotor=0;this.health=100;this.occupied=false;this.pitch=0;this.roll=0;
    this.onGround=true;this.burnt=false;this.onFire=false;this.fireT=0;this.owned=false;this.home=null;this.ctrl={f:0,yaw:0,v:0};this.deadT=0;
  }
  place(x,y,z,h){this.x=x;this.y=y;this.z=z;this.h=h;this.vx=this.vy=this.vz=0;this.sync();}
  sync(){const g=this.group;g.position.set(this.x,this.y,this.z);g.rotation.set(this.pitch,this.h,this.roll);}
  remove(){scene.remove(this.group);this.mat.dispose();const i=helis.indexOf(this);if(i>=0)helis.splice(i,1);}
}
function spawnHeli(x,y,z,h,color,home){const hc=new Heli(color);hc.place(x,y,z,h);hc.home=home||null;helis.push(hc);return hc;}

function tryEnterHeli(){
  let best=null,bd=5.5;
  for(const hc of helis){if(hc.burnt||hc.onFire)continue;const d=Math.hypot(hc.x-player.x,hc.z-player.z);if(d<bd&&Math.abs(hc.y-player.y)<3){bd=d;best=hc;}}
  if(!best)return false;
  player.heli=best;best.occupied=true;player.level=null;player.hm.g.visible=false;audio.door();cam.lastInput=0;W.trigger=false;
  if(!game.heliHint){game.heliHint=true;setHint(isTouch?'Joystick: ileri-geri ve dönüş · YÜKSEL / ALÇAL · İN':'W/S: ileri-geri · A/D: dönüş · Boşluk: yüksel · Shift: alçal · F: in',8);}
  updateTouchLabels();return true;
}
function heliExit(){
  const hc=player.heli,top=surfaceY(hc.x,hc.z,hc.y+0.5),agl=hc.y-top;
  if(agl>1.5||Math.hypot(hc.vx,hc.vz)>4){setHint('İnmek için önce yere kon',2);return;}
  hc.occupied=false;player.heli=null;
  player.x=hc.x+Math.cos(hc.h)*2.7;player.z=hc.z-Math.sin(hc.h)*2.7;player.y=hc.y;player.h=hc.h;player.vx=player.vz=player.vy=0;player.state='foot';player.onGround=true;
  if(hc.y>1.5){const plaza=INT.plaza;if(plaza&&Math.abs(hc.y-plaza.H)<1&&hc.x>plaza.b.x0&&hc.x<plaza.b.x1&&hc.z>plaza.b.z0&&hc.z<plaza.b.z1){player.level='roof';player.levelY=plaza.H;player.levelRect=plaza.roofRect;}
    else{const rf=roofRectAt(hc.x,hc.z,hc.y);if(rf){player.level='roof';player.levelY=hc.y;player.levelRect=rf;}}}
  else{pushOut(player,0.45);clampBounds(player);}
  player.hm.g.visible=true;audio.door();updateTouchLabels();
}
function heliControl(dt,mx,my){
  const hc=player.heli,up=(keys.Space||touchAct)?1:0,down=(keys.ShiftLeft||keys.ShiftRight||keys.KeyC||touchRun)?1:0;
  hc.ctrl.f=my;hc.ctrl.yaw=mx;hc.ctrl.v=up-down;
}
function heliPhysics(hc,dt){
  const c=hc.ctrl,occ=hc.occupied&&!hc.burnt&&!hc.onFire;
  hc.rotor=clamp(hc.rotor+(occ?0.45:-0.22)*dt,0,1);
  const lift=hc.rotor>0.62&&!hc.burnt;
  if(hc.rotor>0.3&&occ)hc.h-=c.yaw*1.5*dt*hc.rotor;
  const fx=Math.sin(hc.h),fz=Math.cos(hc.h),tgt=(lift&&!hc.onGround)?c.f*38:0,k=Math.min(1,dt*(lift&&!hc.onGround?0.9:4));
  hc.vx+=(fx*tgt-hc.vx)*k;hc.vz+=(fz*tgt-hc.vz)*k;
  if(lift&&occ){hc.vy+=(c.v*9-hc.vy)*Math.min(1,dt*2.5);}else if(lift&&!occ){hc.vy+=(-3-hc.vy)*Math.min(1,dt);}else hc.vy-=12*dt;
  hc.x+=hc.vx*dt;hc.y+=hc.vy*dt;hc.z+=hc.vz*dt;
  if(hc.y>260){hc.y=260;hc.vy=Math.min(hc.vy,0);}
  hc.x=clamp(hc.x,-1000,700);hc.z=clamp(hc.z,-700,700);
  TP.x=hc.x;TP.z=hc.z;const sx=TP.x,sz=TP.z;
  if(pushOut(TP,2.7,hc.y+0.3)){hc.x+=TP.x-sx;hc.z+=TP.z-sz;const l=Math.hypot(PO.nx,PO.nz)||1,nx=PO.nx/l,nz=PO.nz/l,vn=hc.vx*nx+hc.vz*nz;
    if(vn<0){hc.vx-=1.4*vn*nx;hc.vz-=1.4*vn*nz;if(-vn>9){hc.health-=(-vn-9)*5;audio.impact(1);parts.emit('spark',hc.x-nx*2.5,hc.y+1.5,hc.z-nz*2.5,8);cam.shake=Math.max(cam.shake,0.3);}}}
  const water=hc.x<SHORE&&!onPier(hc.x,hc.z),top=water?-0.45:surfaceY(hc.x,hc.z,hc.y+0.6);
  if(hc.y<=top){const imp=-hc.vy,hs=Math.hypot(hc.vx,hc.vz);hc.y=top;if(hc.vy<0)hc.vy=0;
    if(!hc.onGround&&(imp>9||hs>16)){hc.health-=Math.max(imp-7,hs-14)*6;audio.impact(1);cam.shake=Math.max(cam.shake,0.4);}
    hc.onGround=true;const fk=Math.exp(-5*dt);hc.vx*=fk;hc.vz*=fk;
    if(water&&!hc.burnt&&hc.health>0)hc.health-=dt*20;}
  else if(hc.y>top+0.15)hc.onGround=false;
  const air=lift&&!hc.onGround,tp=air?c.f*0.2:0,tr=air?c.yaw*0.18:0;
  hc.pitch+=(tp-hc.pitch)*Math.min(1,dt*3);hc.roll+=(tr-hc.roll)*Math.min(1,dt*3);
  hc.rot.rotation.y+=hc.rotor*dt*42;hc.trot.rotation.x+=hc.rotor*dt*60;
  if(hc.rotor>0.5){const agl=hc.y-top;if(agl<12&&Math.random()<0.7*(1-agl/12))parts.emit(water?'tire':'dust',hc.x+MR(-5,5),top+0.3,hc.z+MR(-5,5));}
  hc.sync();
}
function heliExplode(hc){
  hc.burnt=true;hc.onFire=false;hc.mat.color.set(0x1e1e1e);hc.rotor=0;
  parts.emit('flash',hc.x,hc.y+1.5,hc.z,2);parts.emit('bfire',hc.x,hc.y+1,hc.z,30);parts.emit('dsmoke',hc.x,hc.y+1.5,hc.z,18);
  const d=Math.hypot(hc.x-player.x,hc.z-player.z);audio.boom(Math.max(0.15,1-d/150));if(d<45)cam.shake=Math.max(cam.shake,0.9*(1-d/45));
  if(player.heli===hc){hc.occupied=false;player.heli=null;player.health=0;player.x=hc.x+2;player.z=hc.z;player.y=hc.y;player.state='air';player.vy=6;player.vx=MR(-3,3);player.vz=MR(-3,3);player.spin=0;player.hm.g.visible=true;}
  else if(!player.car&&!player.heli&&d<8){damagePlayer(70*(1-d/8));}
  for(const p of peds){const pd=Math.hypot(p.x-hc.x,p.z-hc.z);if(pd<8&&p.state!=='dead'&&Math.abs(p.y-hc.y)<4){p.health-=60;p.state='air';p.vy=6;const l=pd||1;p.vx=(p.x-hc.x)/l*7;p.vz=(p.z-hc.z)/l*7;p.spin=0;}}
  for(const o of cars){const od=Math.hypot(o.x-hc.x,o.z-hc.z);if(od<7&&Math.abs(o.y-hc.y)<4)o.health-=50;}
}
let heliRespawnT=0;
function updateHelis(dt){
  for(const hc of helis){
    if(!hc.occupied){hc.ctrl.f=0;hc.ctrl.yaw=0;hc.ctrl.v=0;}
    heliPhysics(hc,dt);
    if(hc===player.heli){player.x=hc.x;player.y=hc.y;player.z=hc.z;player.h=hc.h;}
    if(hc.health<=0&&!hc.burnt){
      if(!hc.onFire){hc.onFire=true;hc.fireT=3;if(hc===player.heli)setHint('Helikopter yanıyor! Hemen in!',3);}
      hc.fireT-=dt;if(Math.random()<0.8)parts.emit('fire',hc.x+MR(-1,1),hc.y+1.6,hc.z+MR(-1,1));if(Math.random()<0.3)parts.emit('smoke',hc.x,hc.y+2.2,hc.z);
      if(hc.fireT<=0)heliExplode(hc);
    } else if(hc.burnt){hc.deadT+=dt;if(Math.random()<0.06)parts.emit('smoke',hc.x,hc.y+1.5,hc.z);}
    else if(hc.health<35&&Math.random()<0.2)parts.emit('smoke',hc.x,hc.y+2.2,hc.z);
  }
  // yanmış ve uzaktaki helikopterleri temizle, kayıp helikopterleri yerine koy
  heliRespawnT-=dt;
  if(heliRespawnT<=0){heliRespawnT=4;
    for(let i=helis.length-1;i>=0;i--){const hc=helis[i];if(hc.burnt&&hc.deadT>30&&Math.hypot(hc.x-player.x,hc.z-player.z)>200&&!inView(hc.x,hc.y+1,hc.z,4))hc.remove();}
    for(const home of heliHomes()){if(home.cond&&!home.cond())continue;let present=false;for(const hc of helis)if(!hc.burnt&&Math.hypot(hc.x-home.x,hc.z-home.z)<9&&Math.abs(hc.y-home.y)<2){present=true;break;}
      if(present)continue;const pd=Math.hypot(player.x-home.x,player.z-home.z);if(pd<220||inView(home.x,home.y+1,home.z,6))continue;
      let mine=null;for(const hc of helis)if(hc.home===home.id&&!hc.burnt&&!hc.occupied&&Math.hypot(hc.x-home.x,hc.z-home.z)>9)mine=hc;if(mine)mine.remove();
      spawnHeli(home.x,home.y,home.z,home.h,home.color,home.id);}
  }
  heliAudio();
}
function heliHomes(){
  const list=[];const pl=INT.plaza;if(pl&&pl.helipad)list.push({id:'plaza',x:pl.helipad.x,y:pl.helipad.y,z:pl.helipad.z,h:Math.PI/2,color:0xf2f2f2});
  list.push({id:'heliport',x:HELIPORT.x,y:sandY(HELIPORT.x),z:HELIPORT.z,h:0,color:0xd2601e,cond:()=>OWN.heli});
  return list;
}
const heliSnd={ready:false};
function heliAudio(){
  if(!audio.ctx)return;
  if(!heliSnd.ready){const c=audio.ctx,src=c.createBufferSource();src.buffer=audio.noise;src.loop=true;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=380;
    const chop=c.createGain();chop.gain.value=0.5;const lfo=c.createOscillator();lfo.type='square';lfo.frequency.value=12;const depth=c.createGain();depth.gain.value=0.45;lfo.connect(depth);depth.connect(chop.gain);
    const lvl=c.createGain();lvl.gain.value=0;src.connect(f);f.connect(chop);chop.connect(lvl);lvl.connect(audio.master);src.start();lfo.start();Object.assign(heliSnd,{ready:true,lfo,lvl});}
  let level=0,rate=0;for(const hc of helis){if(hc.rotor<0.02)continue;const d=Math.hypot(hc.x-camera.position.x,hc.y-camera.position.y,hc.z-camera.position.z),l=hc.rotor*Math.max(0,1-d/200);if(l>level){level=l;rate=hc.rotor;}}
  const t=audio.ctx.currentTime;heliSnd.lvl.gain.setTargetAtTime(audio.on?level*0.4:0,t,0.15);heliSnd.lfo.frequency.setTargetAtTime(5+rate*10,t,0.2);
}
