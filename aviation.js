'use strict';
// PALMERA V — GökSim uçakları şehirde: gerçek 6 serbestlik dereceli uçuş fiziği (gs_physics.js),
// hareketli GLB modeller (dümenler, flaplar, iniş takımı), havaalanı hangarı, çalınabilir jetler, top ve paraşüt.
const AV={R:6378137,MR:6378137*(1-0.00669437999014),bound:5200};
const PLANES=[];
// oyun dengesi: dev yolcu uçakları kısa pistten kalkabilsin diye hafifletilir
const PLANE_TWEAK={a380:0.42,b777:0.42,sr71:0.6};
const PLANE_SHOP=[
  {id:'f16',price:45000,rent:500},{id:'f2',price:48000,rent:500},{id:'rafale',price:55000,rent:600},{id:'f18',price:60000,rent:600},
  {id:'f15',price:65000,rent:650},{id:'su57',price:90000,rent:800},{id:'f22',price:110000,rent:900},{id:'sr71',price:150000,rent:1200},
  {id:'b777',price:180000,rent:1000},{id:'a380',price:240000,rent:1200},
];
const OWNP=(()=>{try{const d=JSON.parse(localStorage.getItem('palmerav_planes')||'[]');return Array.isArray(d)?d.filter(s=>typeof s==='string'):[];}catch(e){return [];}})();
function saveOwnPlanes(){try{localStorage.setItem('palmerav_planes',JSON.stringify(OWNP));}catch(e){}}
const RWY_START={x:RWY.x0+40,z:(RWY.z0+RWY.z1)/2,h:Math.PI/2};
const HANGAR_PT={x:860,z:388};
function planeDef(id){
  const d=JSON.parse(JSON.stringify(GS.getAircraft(id)));const k=PLANE_TWEAK[id];
  if(k){d.mass*=k;d.inertia=d.inertia.map(v=>v*k);if(d.fuel)d.fuel.cap*=k;}
  return d;
}
const _pv=new THREE.Vector3(),_pq=new THREE.Quaternion(),_pm=new THREE.Matrix4(),_ax=new THREE.Vector3(),_ay=new THREE.Vector3(),_az=new THREE.Vector3();
const toThree=(v,out)=>out.set(v[0],v[2],-v[1]); // ENU -> dünya (x=Doğu, y=Yukarı, z=-Kuzey)
class Plane{
  constructor(id){
    this.id=id;this.def=planeDef(id);this.fm=new GS.FlightModel(this.def,{wind:[0,0,0],turbulence:0});
    this.military=!!this.def.engine.ab;this.big=this.def.span>40;
    this.group=new THREE.Group();scene.add(this.group);
    this.model=null;this.nodes=null;this.ready=false;
    this.health=100;this.occupied=false;this.burnt=false;this.owned=false;this.role='parked';this.sleep=true;
    this.thr=0;this.gearDown=true;this.camMode='chase';this.gunT=0;this.wheelRoll=[];this.wheelSpd=[];this.fanAng=0;this.propAng=0;this.wreckT=0;
    this.x=0;this.y=0;this.z=0;this.h=0;this.fwd=new THREE.Vector3(0,0,1);this.up=new THREE.Vector3(0,1,0);
    ASSET.plane(this.def.glbKey||id).then(g=>this._attach(g)).catch(e=>{console.warn('uçak modeli yüklenemedi',id,e);this._fallback();});
  }
  _attach(gltf){
    if(this.removed)return;const m=gltf.scene.clone(true);
    m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;const ms=Array.isArray(o.material)?o.material:[o.material];for(const mt of ms){if('envMap' in mt&&ENV.tex&&!mt.envMap){mt.envMap=ENV.tex;mt.envMapIntensity=0.8;}}}});
    this.group.add(m);this.model=m;
    const info=GS.PLANE_NODES[this.def.glbKey||this.id]||{},N={};
    const V=a=>a?new THREE.Vector3(a[0],a[1],a[2]):null;
    for(const name of Object.keys(info)){const o=m.getObjectByName(name);if(!o)continue;const inf=info[name];N[name]=Object.assign({},inf,{node:o,axisC:V(inf.axisG),retractC:V(inf.retractAxisG),shown:true});}
    this.nodes=N;this.ready=true;
  }
  _fallback(){const g=new THREE.Mesh(new THREE.BoxGeometry(this.def.span*0.6,1.5,this.def.span*0.8),new THREE.MeshLambertMaterial({color:0x9aa0a6}));this.group.add(g);this.ready=true;}
  placeGround(x,z,h){
    const gy=groundY(x,z);this.fm.reset({lat:-z/(AV.MR+gy),lon:x/(AV.R+gy),heading:Math.PI-h,onGround:true,ground:gy});
    this.thr=0;this.gearDown=true;this.sleep=true;this.sync(0);
  }
  get speed(){return this.fm.tas||0;}
  sync(dt){
    const fm=this.fm;this.x=fm.lon*(AV.R+fm.alt);this.z=-fm.lat*(AV.MR+fm.alt);this.y=fm.alt;
    const M=GS.Q.toMat3(fm.q);
    toThree([M[0][0],M[1][0],M[2][0]],_ax);toThree([M[0][2],M[1][2],M[2][2]],_ay);toThree([M[0][1],M[1][1],M[2][1]],_az);
    this.fwd.copy(_az);this.up.copy(_ay);_az.multiplyScalar(-1);
    _pm.makeBasis(_ax,_ay,_az);this.group.quaternion.setFromRotationMatrix(_pm);this.group.position.set(this.x,this.y,this.z);
    this.h=Math.atan2(this.fwd.x,this.fwd.z);
    if(dt&&this.nodes)this.animate(dt);
  }
  // GökSim'deki hareketli parça kodunun Three.js karşılığı
  animate(dt){
    const N=this.nodes,fm=this.fm,def=this.def;
    const set=(name,axis,ang,off)=>{const n=N[name];if(!n)return;const p=n.pivotG;n.node.position.set(p[0]+(off?off[0]:0),p[1]+(off?off[1]:0),p[2]+(off?off[2]:0));n.node.quaternion.setFromAxisAngle(axis,ang);};
    const show=(name,on)=>{const n=N[name];if(n&&n.shown!==on){n.node.visible=on;n.shown=on;}};
    const AX=Plane.AX;
    const ctl=(name,defAx,ang,slide)=>{const n=N[name];if(!n)return;const f=n.fowlerG&&slide?[n.fowlerG[0]*slide,n.fowlerG[1]*slide,n.fowlerG[2]*slide]:null;set(name,n.axisC||AX[defAx],ang,f);if(n.hideN||(def.hideNeutral&&n.hideN==null))show(name,Math.abs(ang)>0.004||(slide||0)>0.01);};
    const e=-(fm.elev+fm.trim*def.ctrl.trim*0.5)*0.32;
    ctl('elevator','x',e);ctl('elevatorR','x',e);ctl('elevatorL','x',e);ctl('rudder','z',fm.rud*0.4);ctl('rudder2','z',fm.rud*0.4);
    const droop=N.flapR?(def.id==='f18'?fm.flaps*0.25:0):fm.flaps*0.3,elevonPitch=def.elevons?e:0;
    ctl('aileronR','x',-fm.ail*0.35+droop+elevonPitch);ctl('aileronL','x',fm.ail*0.35+droop+elevonPitch);
    ctl('canardR','x',-e*0.9);ctl('canardL','x',-e*0.9);ctl('brakeDown','x',fm.spoiler*0.85);
    show('doorsOpen',fm.gearPos>0.06);show('doorsClosed',fm.gearPos<=0.06);
    ctl('flapR','x',fm.flaps*0.6,fm.flaps);ctl('flapL','x',fm.flaps*0.6,fm.flaps);ctl('flapR2','x',fm.flaps*0.55,fm.flaps);ctl('flapL2','x',fm.flaps*0.55,fm.flaps);
    const lef=Math.min(0.45,fm.flaps*0.4+Math.max(0,((fm.alpha||0)-0.06)*1.6));for(const nm of ['slatR','slatL','slatR2','slatL2'])ctl(nm,'x',-lef);
    ctl('spoilerR','x',-fm.spoiler*0.85);ctl('spoilerL','x',-fm.spoiler*0.85);
    const cockpit=this.occupied&&this.camMode==='cockpit';
    if(N.fan0){const fs=(fm.engineOn?fm.n*14:0)+fm.tas*0.02;this.fanAng=(this.fanAng+Math.min(fs,7)*Math.PI*2*dt)%(Math.PI*2);for(let k=0;k<8;k++)if(N['fan'+k])set('fan'+k,AX.y,this.fanAng);}
    show('fuselage',!cockpit);show('flame',!!fm.afterburner);
    const tt=now()/1000,ph=tt%1.3;show('strobe',ph<0.06||(ph>0.16&&ph<0.22));show('beacon',tt%1.1<0.15);
    const sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
    const retr=def.gear.retractable,legT=retr?sm(0.22,0.9,fm.gearPos):1,doorT=retr?sm(0,0.22,fm.gearPos):1,gp=def.gear.points;
    for(let i=0;i<gp.length;i++){const leg=N['gearLeg'+i];if(!leg)continue;const g=gp[i];
      if(leg.retractC)set('gearLeg'+i,leg.retractC,leg.retractAngle*(1-legT));show('gearLeg'+i,!retr||legT>0.004);
      const steer=g.steer?-fm.gearSteer*(g.pos[1]>=0?1:-1):0;set('gear'+i,AX.z,steer,[0,fm.gearComp[i]||0,0]);
      const contact=(fm.gearComp[i]||0)>0;let ws=this.wheelSpd[i]||0;ws=contact?fm.gs:retr&&fm.gearPos<0.9?0:ws*Math.exp(-dt*0.4);this.wheelSpd[i]=ws;this.wheelRoll[i]=(this.wheelRoll[i]||0)+ws*dt;
      for(let k=0;k<4;k++){const nm=`wheel${i}_${k}`;if(!N[nm])break;set(nm,AX.x,-((this.wheelRoll[i]/(N[nm].r||0.3))%(Math.PI*2)));}}
    for(const name in N){const n=N[name];if(!n.extra)continue;if(n.extra==='tvc'){set(name,n.axisC||AX.x,e*0.6);continue;}
      let st=0;if(n.extra==='levcon')st=clamp(((fm.alpha||0)-0.05)*3,0,1);else if(n.extra==='spike')st=clamp(((fm.mach||0)-1.6)/1.4,0,1);
      if(n.hideClosed)show(name,st>0.02);if(n.slideG)set(name,AX.x,0,[n.slideG[0]*st,n.slideG[1]*st,n.slideG[2]*st]);else set(name,n.axisC||AX.x,n.extraAngle*st);}
    const open=clamp(fm.gearPos*3,0,1);for(const nm of ['doorNR','doorNL'])if(N[nm])set(nm,N[nm].axisC||AX.y,N[nm].openAngle*open);
    for(const name in N){const n=N[name];if(!n.gdoor)continue;if(n.gdoor.hideUp){show(name,!retr||fm.gearPos>0.03);continue;}let t=doorT;if(n.gdoor.closeAfter)t*=1-sm(0.92,1,fm.gearPos);set(name,n.axisC||AX.y,n.gdoor.close*(1-t));}
  }
  // gövdedeki bir noktanın (gövde ekseni: x sağ, y ileri, z yukarı) dünya konumu
  bodyPoint(p,out){const r=GS.Q.rotate(this.fm.q,p);return out.set(this.x+r[0],this.y+r[2],this.z-r[1]);}
  remove(){this.removed=true;scene.remove(this.group);const i=PLANES.indexOf(this);if(i>=0)PLANES.splice(i,1);}
}
Plane.AX={x:new THREE.Vector3(1,0,0),z:new THREE.Vector3(0,1,0),y:new THREE.Vector3(0,0,-1)};

function spawnPlane(id,x,z,h,role){const p=new Plane(id);p.placeGround(x,z,h);p.role=role||'parked';PLANES.push(p);return p;}
// ---- park hâlindeki uçaklar: apronda yolcu uçağı, askerî bölümde jetler (çalınırsa polis!)
const PARKED_SPOTS=[{id:'b777',x:720,z:490,h:Math.PI/2,role:'parked'},{id:'f16',x:1140,z:492,h:-Math.PI/2,role:'military'},{id:'f15',x:1180,z:492,h:-Math.PI/2,role:'military'}];
let parkedInit=false,parkedT=0;
function updateParkedPlanes(dt){
  parkedT-=dt;if(parkedT>0)return;parkedT=2;
  const near=Math.hypot(player.x-950,player.z-420)<900;
  if(near&&!parkedInit){parkedInit=true;for(const s of PARKED_SPOTS){if(!PLANES.some(p=>p.spot===s)){const p=spawnPlane(s.id,s.x,s.z,s.h,s.role);p.spot=s;}}}
}

// ---- binme / inme / paraşüt
function tryEnterPlane(){
  let best=null,bd=1e9;for(const p of PLANES){if(p.burnt||!p.ready)continue;const reach=Math.max(6,p.def.span*0.32);const d=Math.hypot(p.x-player.x,p.z-player.z);if(d<reach&&d<bd&&(p.sleep||p.fm.wheelsDown>0)&&p.speed<3){bd=d;best=p;}}
  if(!best)return false;enterPlane(best);return true;
}
function enterPlane(p){
  if(p.role==='military'&&!p.owned){game.heat=Math.max(game.heat,STAR_T[3]);notify('Askerî jet çalındı! Hava kuvvetleri ve polis alarmda.');}
  else if(p.role==='parked'&&!p.owned&&!p.rented){addHeat(3);}
  player.plane=p;p.occupied=true;p.role='player';p.sleep=false;player.state='plane';player.hm.g.visible=false;player.level=null;W.trigger=false;
  if(FP.on)FP._hid=false;audio.door();cam.lastInput=0;cam.yaw=p.h+Math.PI;cam.pitch=0.25;
  setHint(isTouch?'Joystick: burun ve yatış · GAZ+/GAZ− · TEKER · İN (havada: paraşütle atla)':'W/S: burun aşağı/yukarı · A/D: yatış · Z/X: istikamet · Shift: gaz+ · C: gaz− · Boşluk: fren · G: teker · V: kokpit · F: in/atla',9);
  if(p.military)setTimeout(()=>{if(player.plane===p)setHint(isTouch?'ATEŞ: uçak topu':'Sol tık: uçak topu',4);},9500);
  updateTouchLabels();$('planehud').classList.remove('hidden');
}
function planeExit(){
  const p=player.plane;if(!p)return;
  if((p.sleep||p.fm.wheelsDown>0)&&p.speed<6){
    p.occupied=false;p.role=p.owned?'empty':'parked';p.thr=0;player.plane=null;
    const side=new THREE.Vector3();p.bodyPoint([-(p.def.span*0.18+2.5),p.def.span*0.15,0],side);
    player.x=side.x;player.z=side.z;player.y=groundY(side.x,side.z);player.h=p.h;player.vx=player.vz=player.vy=0;player.state='foot';player.onGround=true;pushOut(player,0.45);
    player.hm.g.visible=true;audio.door();$('planehud').classList.add('hidden');updateTouchLabels();cam.yaw=player.h+Math.PI;return;
  }
  if(p.fm.agl<25){setHint('Atlamak için çok alçaktasın — önce yükseğe çık ya da in',2);return;}
  // paraşütle atla
  p.occupied=false;p.role='empty';player.plane=null;$('planehud').classList.add('hidden');
  player.x=p.x+p.up.x*3;player.y=p.y+3;player.z=p.z+p.up.z*3;player.vx=p.fwd.x*Math.min(p.speed,40)*0.5;player.vz=p.fwd.z*Math.min(p.speed,40)*0.5;player.vy=4;
  player.state='chute';player.chute={t:0,open:false};player.hm.g.visible=true;showBig('ATLA!');audio.door();updateTouchLabels();
}
let chuteMesh=null;
function chuteControl(dt,mx,my){
  const c=player.chute;c.t+=dt;if(!c.open&&c.t>0.9){c.open=true;audio.noiseBurst(0.3,0.25,700);}
  if(!chuteMesh){const g=new THREE.Group(),cm=new THREE.Mesh(new THREE.SphereGeometry(3.2,16,8,0,Math.PI*2,0,Math.PI*0.42),new THREE.MeshLambertMaterial({color:0xff6a3d,side:THREE.DoubleSide}));cm.scale.y=0.55;cm.position.y=6.2;g.add(cm);
    const lm=new THREE.LineBasicMaterial({color:0x222222});for(let k=0;k<8;k++){const a=k/8*Math.PI*2,gg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,1.5,0),new THREE.Vector3(Math.cos(a)*2.9,5.6,Math.sin(a)*2.9)]);g.add(new THREE.Line(gg,lm));}chuteMesh=g;scene.add(g);}
  chuteMesh.visible=c.open;
  if(c.open){player.h-=mx*1.2*dt;const sp=7+my*3;player.vx+=(Math.sin(player.h)*sp-player.vx)*Math.min(1,dt*1.5);player.vz+=(Math.cos(player.h)*sp-player.vz)*Math.min(1,dt*1.5);player.vy+=(-5-player.vy)*Math.min(1,dt*2);}
  else{player.vy-=12*dt;}
  player.x+=player.vx*dt;player.y+=player.vy*dt;player.z+=player.vz*dt;clampBounds(player);
  const g=player.hm.g;g.position.set(player.x,player.y,player.z);g.rotation.set(0,player.h,0);chuteMesh.position.set(player.x,player.y,player.z);chuteMesh.rotation.y=player.h;
  if(player.hm.isGLB){player.hm.onGround=false;player.hm.idle(dt);}
  const top=player.x<SHORE&&!onPier(player.x,player.z)?-0.4:surfaceY(player.x,player.z,player.y+0.5);
  if(player.y<=top){player.y=top;const hard=!c.open&&player.vy<-14;player.chute=null;chuteMesh.visible=false;player.state='foot';player.vy=0;player.onGround=true;if(player.hm.isGLB)player.hm.onGround=true;
    if(top>0.5){const rf=roofRectAt(player.x,player.z,top);if(rf){player.level='roof';player.levelY=top;player.levelRect=rf;}}
    if(hard)damagePlayer(100);else setHint('Yere indin',2);}
}

// ---- kontroller
const PK={kbE:0,kbA:0,kbR:0,brake:false};
addEventListener('keydown',e=>{if(!player.plane||game.state!=='play'||uiOpen()||e.repeat)return;const p=player.plane;
  if(e.code==='KeyG'){p.gearDown=!p.gearDown;p.manualGear=now();showToast(p.gearDown?'TEKER AŞAĞI':'TEKER YUKARI','#ffffff');}
  if(e.code==='KeyV'){p.camMode=p.camMode==='chase'?'cockpit':'chase';}});
function planeToggleGear(){const p=player.plane;if(!p)return;p.gearDown=!p.gearDown;p.manualGear=now();showToast(p.gearDown?'TEKER AŞAĞI':'TEKER YUKARI','#ffffff');}
function planeControl(dt,mx,my){
  const p=player.plane,fm=p.fm,def=p.def;
  const kE=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0),kA=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),kR=(keys.KeyX?1:0)-(keys.KeyZ?1:0);
  PK.kbE=kE?approach2(PK.kbE,kE,1.1*dt):approach2(PK.kbE,0,2*dt);PK.kbA=kA?approach2(PK.kbA,kA,1.4*dt):approach2(PK.kbA,0,2.4*dt);PK.kbR=kR?approach2(PK.kbR,kR,1.6*dt):approach2(PK.kbR,0,2.4*dt);
  const expo=v=>Math.sign(v)*Math.pow(Math.min(1,Math.abs(v)),1.6);
  let e=PK.kbE+(isTouch?-joy.y:0),a=PK.kbA+(isTouch?joy.x:0);e=clamp(expo(e),-1,1);a=clamp(expo(a),-1,1);
  const up=keys.ShiftLeft||keys.ShiftRight||keys.PageUp||keys.Equal||keys.NumpadAdd||touchAct,dn=keys.KeyC||keys.PageDown||keys.Minus||keys.NumpadSubtract||touchRun;
  if(up)p.thr=clamp(p.thr+0.85*dt,0,1);if(dn)p.thr=clamp(p.thr-0.6*dt,0,1);
  const ground=fm.wheelsDown>0;
  let r=PK.kbR;if(ground)r=clamp(r+a,-1,1);else r=clamp(r+(fm.beta||0)*3+(def.ctrl.Na/def.ctrl.Ya)*a*0.8,-1,1);
  const brakes=!!keys.Space||(isTouch&&touchRun&&p.thr<=0.01);
  // otomatik iniş takımı ve flaplar
  const agl=fm.agl||0,vs=fm.vel?fm.vel[2]:0,tasKt=(fm.tas||0)/0.514444;
  if(!p.manualGear||now()-p.manualGear>8000){if(p.gearDown&&!ground&&agl>35&&vs>1)p.gearDown=false;if(!p.gearDown&&agl<45&&vs<-0.5&&tasKt<def.speeds.vfe*1.15)p.gearDown=true;}
  let flaps=0;if(def.flaps&&p.gearDown&&tasKt<def.speeds.vfe*0.95)flaps=def.flaps.values[(ground||vs>0)?def.flaps.to:def.flaps.ldg];
  p.inp={elevator:e,aileron:ground?a*0.3:a,rudder:r,trim:0,flaps,gearDown:p.gearDown,spoilers:!ground&&brakes,engineOn:true,throttle:p.thr,brakes:ground&&brakes?1:0,parkingBrake:ground&&p.thr<0.02&&p.speed<0.5};
  // top
  if(p.military&&W.trigger&&p.gunT<=0&&!uiOpen()){planeGun(p);p.gunT=0.07;}
}
function approach2(c,t,s){const d=t-c;return d>s?c+s:d<-s?c-s:t;}
const _gv=new THREE.Vector3();
function planeGun(p){
  const L=p.def.cam.eye[1]+2;p.bodyPoint([0,L,-0.5],_gv);const d=p.fwd,ox=_gv.x,oy=_gv.y,oz=_gv.z;
  const sx=MR(-1,1)*0.008,sy=MR(-1,1)*0.008;const dx=d.x+sx,dy=d.y+sy,dz=d.z+sx;const l=Math.hypot(dx,dy,dz);
  const r=rayHit(ox,oy,oz,dx/l,dy/l,dz/l,700);applyHit(r,45);if(r.kind==='ground'||r.kind==='wall'){parts.emit('dust',r.x,r.y,r.z,3);}
  for(const q of PLANES){if(q===p||q.burnt)continue;const tx=q.x-ox,ty=q.y-oy,tz=q.z-oz,t=tx*dx/l+ty*dy/l+tz*dz/l;if(t<0||t>700||t>r.t)continue;const px=ox+dx/l*t-q.x,py=oy+dy/l*t-q.y,pz=oz+dz/l*t-q.z;if(px*px+py*py+pz*pz<(q.def.span*0.35)**2){q.health-=25;parts.emit('spark',q.x,q.y,q.z,4);}}
  tracer(ox,oy,oz,r.x,r.y,r.z);parts.emit('mflash',ox,oy,oz);audio.gun('smg',0.8);cam.shake=Math.max(cam.shake,0.04);
}
function planesHitBy(x,y,z,R,dmg){for(const p of PLANES){if(p.burnt)continue;const d=Math.hypot(p.x-x,p.y-y,p.z-z);if(d<R+p.def.span*0.3)p.health-=dmg*(1-Math.min(1,d/(R+p.def.span*0.3)));}}

// ---- fizik adımı, çarpışma, patlama
const _cp=new THREE.Vector3();
function planeGround(p){
  const x=p.x,z=p.z;if(x<SHORE&&!onPier(x,z))return -0.45;
  const top=surfaceY(x,z,p.y-p.def.cgHeight*0.5);return top;
}
function planeCrash(p,why){
  if(p.burnt)return;p.burnt=true;p.fm.crashed=true;p.wreckT=25;
  parts.emit('flash',p.x,p.y+1,p.z,3);parts.emit('bfire',p.x,p.y+1,p.z,40);parts.emit('dsmoke',p.x,p.y+2,p.z,24);
  const d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);audio.boom(Math.max(0.2,1-d/200));if(d<80)cam.shake=Math.max(cam.shake,1);
  if(p.model)p.model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color&&o.material.color.setHex(0x222222);if(o.material.emissive)o.material.emissive.setHex(0);}});
  grenadeBoom(p.x,Math.max(p.y,groundY(p.x,p.z)),p.z,p.big?2:1.3);
  if(player.plane===p){player.plane=null;player.health=0;player.state='air';player.x=p.x;player.y=Math.max(p.y,groundY(p.x,p.z)+0.5);player.z=p.z;player.vx=MR(-3,3);player.vz=MR(-3,3);player.vy=6;player.spin=0;player.hm.g.visible=true;$('planehud').classList.add('hidden');
    showBig(why||'DÜŞTÜN');}
  if(p.spot){const s=p.spot;setTimeout(()=>{if(!PLANES.some(q=>q.spot===s&&!q.burnt)){const n=spawnPlane(s.id,s.x,s.z,s.h,s.role);n.spot=s;}},90000);}
}
function stepPlane(p,dt){
  const fm=p.fm;
  if(p.burnt){p.wreckT-=dt;if(Math.random()<0.3)parts.emit('smoke',p.x,p.y+1.5,p.z);if(p.wreckT<=0)p.remove();return;}
  if(!p.occupied){p.inp=p.inp||{};const inp=p.inp;const air=fm.wheelsDown===0;inp.elevator=air?-0.25:0;inp.aileron=air?0.15:0;inp.rudder=0;p.thr=Math.max(0,p.thr-dt*0.3);inp.throttle=fm.wheelsDown>0?0:p.thr;inp.engineOn=true;inp.gearDown=p.gearDown;inp.brakes=fm.wheelsDown>0?1:0;inp.parkingBrake=fm.wheelsDown>0&&p.speed<0.5;inp.flaps=0;inp.spoilers=false;inp.trim=0;
    if(fm.wheelsDown>0&&p.speed<0.3){if(!p.sleep){p.sleep=true;}return;}}
  p.sleep=false;
  fm.ground=planeGround(p);
  fm.step(dt,p.inp||{throttle:0,engineOn:true,gearDown:true,brakes:1});
  p.sync(dt);
  // binalar ve harita sınırı
  if(!fm.crashed){const c=p.def.contacts||[];for(let i=0;i<c.length;i++){p.bodyPoint(c[i].pos,_cp);if(pointInBuilding(_cp.x,_cp.y,_cp.z)){planeCrash(p,'BİNAYA ÇARPTIN');return;}}
    if(p.x<SHORE-30&&fm.agl<1.5&&p.speed>5){planeCrash(p,'DENİZE DÜŞTÜN');return;}
    if(Math.abs(p.x)>AV.bound||Math.abs(p.z)>AV.bound){const flip=GS.Q.axisAngle([0,0,1],Math.PI);fm.q=GS.Q.normalize(GS.Q.mul(flip,fm.q));fm.vel=[-fm.vel[0],-fm.vel[1],fm.vel[2]];if(player.plane===p)setHint('Hava sahası sınırı — geri dönüyorsun',3);}}
  if(fm.crashed||p.health<=0)planeCrash(p,fm.crashReason?('KAZA: '+fm.crashReason):'UÇAĞIN VURULDU');
  if(p.health<35&&Math.random()<0.25)parts.emit('smoke',p.x,p.y,p.z);
}
function updatePlanes(dt){
  updateParkedPlanes(dt);
  for(let i=PLANES.length-1;i>=0;i--){const p=PLANES[i];if(p.removed)continue;
    if(p.sleep&&!p.occupied&&!p.burnt){if(!p._synced){p.sync(0.016);p._synced=true;}continue;}p._synced=false;
    const n=dt>0.03?2:1;for(let k=0;k<n&&!p.burnt;k++)stepPlane(p,dt/n);
    p.gunT-=dt;}
  if(player.plane){const p=player.plane;player.x=p.x;player.y=p.y;player.z=p.z;player.h=p.h;player.vx=p.fwd.x*p.speed;player.vz=p.fwd.z*p.speed;}
  planeAudio();updatePlaneHUD(dt);updateFlightFog(dt);
}

// ---- kamera
const _pc=new THREE.Vector3(),_pt=new THREE.Vector3();
function planeCamera(dt){
  const p=player.plane,c=p.def.cam;
  if(p.camMode==='cockpit'){p.bodyPoint(c.eye,_pc);camera.position.copy(_pc);camera.quaternion.copy(p.group.quaternion);
    if(Math.abs(camera.fov-72)>0.1){camera.fov=72;camera.updateProjectionMatrix();}return;}
  const pitch=Math.asin(clamp(p.fwd.y,-1,1));
  if(now()-cam.lastInput>1500){cam.yaw+=angDiff(cam.yaw,p.h+Math.PI)*Math.min(1,dt*2.5);cam.pitch+=(clamp(0.14-pitch*0.7,-0.5,0.9)-cam.pitch)*Math.min(1,dt*2);}
  const dist=c.dist*(p.big?0.62:0.68)+Math.min(p.speed,200)*0.015,h=c.height;
  _pt.set(p.x,p.y+h*0.35,p.z);const cp=Math.cos(cam.pitch);
  _pc.set(_pt.x+Math.sin(cam.yaw)*cp*dist,_pt.y+Math.sin(cam.pitch)*dist+h*0.5,_pt.z+Math.cos(cam.yaw)*cp*dist);
  const gy=groundY(_pc.x,_pc.z)+1.5;if(_pc.y<gy)_pc.y=gy;
  camera.position.lerp(_pc,Math.min(1,dt*7));camera.lookAt(_pt);
  const f=64+Math.min(p.speed,250)*0.04+(p.fm.afterburner?4:0);if(Math.abs(camera.fov-f)>0.1){camera.fov=lerp(camera.fov,f,Math.min(1,dt*3));camera.updateProjectionMatrix();}
}
// uçarken uzağı görebilmek için sis açılır
let fogBase=null;
function updateFlightFog(dt){
  const flying=!!player.plane&&player.plane.fm.agl>20;
  if(fogBase===null)fogBase={far:scene.fog.far,near:scene.fog.near,cfar:camera.far};
  const q=QUALITY[qLevel],baseFar=q.fogFar,tFar=flying?Math.min(isTouch?1500:2600,baseFar+player.plane.fm.agl*2.2):baseFar;
  scene.fog.far+=(tFar-scene.fog.far)*Math.min(1,dt*0.8);scene.fog.near=scene.fog.far*0.24;
  const cf=Math.max(q.far,scene.fog.far+80);if(Math.abs(camera.far-cf)>5){camera.far=cf;camera.updateProjectionMatrix();}
}

// ---- ses (jet uğultusu)
const planeSnd={on:false};
function planeAudio(){
  if(!audio.ctx)return;const p=player.plane;const want=!!p&&game.state==='play';
  if(want&&!planeSnd.on){const c=audio.ctx;planeSnd.n=c.createBufferSource();const b=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;planeSnd.n.buffer=b;planeSnd.n.loop=true;
    planeSnd.f=c.createBiquadFilter();planeSnd.f.type='bandpass';planeSnd.f.frequency.value=500;planeSnd.f.Q.value=0.7;planeSnd.g=c.createGain();planeSnd.g.gain.value=0;planeSnd.n.connect(planeSnd.f);planeSnd.f.connect(planeSnd.g);planeSnd.g.connect(audio.master);planeSnd.n.start();planeSnd.on=true;}
  if(!planeSnd.on)return;const t=audio.ctx.currentTime;
  if(!want){planeSnd.g.gain.setTargetAtTime(0,t,0.2);return;}
  const n=p.fm.n||0,ab=p.fm.afterburner?1:0;planeSnd.g.gain.setTargetAtTime(audio.on?0.12+n*0.25+ab*0.15:0,t,0.15);planeSnd.f.frequency.setTargetAtTime(300+n*900+ab*600,t,0.2);
}

// ---- gösterge
let phT=0;
function updatePlaneHUD(dt){
  phT-=dt;if(phT>0)return;phT=0.1;const p=player.plane;if(!p)return;const fm=p.fm;
  $('phSpd').textContent=Math.round((fm.tas||0)*3.6);$('phAlt').textContent=Math.max(0,Math.round(fm.agl||0));
  $('phThr').style.height=Math.round(p.thr*100)+'%';$('phThrTxt').textContent=fm.afterburner?'ART YAKICI':Math.round(p.thr*100)+'%';
  $('phGear').textContent=p.gearDown?'TEKER ▼':'TEKER ▲';$('phGear').classList.toggle('warn',!p.gearDown&&fm.agl<60);
  $('phStall').classList.toggle('hidden',!((fm.stallAmt||0)>0.15&&fm.agl>5));$('phHp').style.width=clamp(p.health,0,100)+'%';
  $('phName').textContent=p.def.name;
}

// ---- hangar menüsü
function openHangar(){
  const rows=[];
  for(const s of PLANE_SHOP){const d=GS.getAircraft(s.id),own=OWNP.includes(s.id);
    rows.push({name:d.name,sub:(own?'Senin · ':'')+d.specs,price:own?null:s.price,btn:own?'PİSTE ÇIKAR':'SATIN AL',act:()=>{if(!own){if(!spend(s.price))return false;OWNP.push(s.id);saveOwnPlanes();showToast(d.name.toUpperCase(),'#ffd35c');}closeMenu();rollOut(s.id,true);return false;}});
    if(!own)rows.push({name:d.name+' — deneme uçuşu',sub:'Tek uçuşluk kiralama',price:s.rent,btn:'KİRALA',act:()=>{if(!spend(s.rent))return false;closeMenu();rollOut(s.id,false,true);return false;}});}
  openMenu('UÇAK HANGARI',rows,{refresh:openHangar});
}
function rollOut(id,owned,rented){
  for(const p of PLANES.slice())if(!p.occupied&&!p.spot&&(p.owned||p.rented))p.remove();
  for(const p of PLANES)if(!p.occupied&&Math.hypot(p.x-RWY_START.x,p.z-RWY_START.z)<40)p.remove();
  fade(()=>{const p=spawnPlane(id,RWY_START.x,RWY_START.z,RWY_START.h,'empty');p.owned=!!owned;p.rented=!!rented;
    const t=setInterval(()=>{if(p.ready){clearInterval(t);enterPlane(p);}},100);});
}
interactions.push({x:HANGAR_PT.x,z:HANGAR_PT.z,r:4,label:'Uçak hangarı: jet ve yolcu uçağı',act:()=>openHangar(),level:null});
// mini haritada uçaklar
function extraBlips(blip,u){for(const p of PLANES)if(!p.burnt&&p!==player.plane)blip(p.x,p.z,p.military?'#ff6a6a':'#cfe8ff',4*u,false);blip(HANGAR_PT.x,HANGAR_PT.z,'#9ad0ff',5*u,true);}
