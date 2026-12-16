'use strict';
// PALMERA BAY — oyun durumu, kontroller, yapay zeka, polis, görevler, arayüz, kamera, döngü
// ================= GAME STATE =================
const SPAWN=sidewalkPoint(1,4,'W',0.85);
const RESPAWN_POLICE=INT.police.spawn, RESPAWN_HOSP=INT.hospital.spawn;
const game={indoor:null,fading:false,state:'title',time:17.0,heat:0,stars:0,lostT:0,seen:false,bustT:0,deadT:0,deadKind:null,lossAmt:0,panicT:0,panicX:0,panicZ:0,spawnT:0,policeSpawnT:0,heatCD:0,firstCar:true,hintT:0,hintTxt:''};
const UI={phone:false,menu:false,pause:false};function uiOpen(){return UI.phone||UI.menu||UI.pause;}
if(!PLOOK)PLOOK=Object.assign({hairStyle:'short'},OUTFITS[outfitIdx]);
const player={hm:new Human(PLOOK),armor:0,heli:null,level:null,levelY:0,levelRect:null,x:SPAWN.x,z:SPAWN.z,y:0.25,vy:0,h:SPAWN.face,vx:0,vz:0,health:100,money:0,car:null,state:'foot',timer:0,onGround:true,jumpLock:false,spin:0};
try{player.money=Math.max(0,Number.parseInt(localStorage.getItem('palmera_money')||'0',10)||0);}catch(e){}
function save(){try{localStorage.setItem('palmera_money',String(player.money));}catch(e){}}
scene.add(player.hm.g);player.hm.g.visible=false;
const cars=[],peds=[];
const cam={yaw:SPAWN.face+Math.PI,pitch:0.32,lastInput:0,shake:0};

// ================= INPUT =================
const keys={};let joy={x:0,y:0},touchRun=false,touchAct=false;
const inp={enter:false};
addEventListener('keydown',e=>{if(game.state==='play'&&!uiOpen()&&(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Tab'))e.preventDefault();keys[e.code]=true;if(e.repeat)return;if(game.state!=='play')return;
  if(e.code==='KeyP'){togglePause();return;}if(e.code==='KeyT'){if(!UI.pause)togglePhone();return;}
  if(e.code==='Escape'){if(UI.menu)closeMenu();else if(UI.phone)closePhone();else togglePause();return;}
  if(uiOpen())return;
  if(e.code==='KeyM'){openPhone('map');return;}if(e.code==='KeyV'){cam.yaw=player.h+Math.PI;cam.pitch=0.32;cam.lastInput=now();return;}
  if(e.code==='KeyF'||e.code==='KeyE'||e.code==='Enter')inp.enter=true;if(e.code==='KeyH'&&player.car)audio.horn();if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Tab')e.preventDefault();
  if(e.code==='KeyQ')cycleWeapon(1);if(e.code==='KeyR')startReload();if(e.code.startsWith('Digit')){const i=parseInt(e.code.slice(5),10)-1;if(WORDER[i])selectWeapon(WORDER[i]);}});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;});
function readKeys(){let x=0,y=0;if(keys.KeyW||keys.ArrowUp)y+=1;if(keys.KeyS||keys.ArrowDown)y-=1;if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1;return{x,y};}
function camInput(dx,dy){if(WHEEL.open)return;if(FP.active()){const k=FP.scope?0.3:1;cam.yaw-=dx*0.0042*k;FP.pitch=clamp(FP.pitch-dy*0.003*k,-1.35,1.35);cam.lastInput=now();return;}cam.yaw-=dx*0.0042;cam.pitch=clamp(cam.pitch+dy*0.003,0.02,1.2);cam.lastInput=now();}
const cv=renderer.domElement;let dragging=false,lmx=0,lmy=0,lockFailed=false;
cv.addEventListener('mousedown',e=>{if(game.state!=='play'||uiOpen())return;if(document.pointerLockElement!==cv&&cv.requestPointerLock&&!lockFailed){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{lockFailed=true;});}catch(err){lockFailed=true;}}else{if(e.button===0)W.trigger=true;if(e.button===2)W.aimHeld=true;}dragging=true;lmx=e.clientX;lmy=e.clientY;});
document.addEventListener('pointerlockerror',()=>{lockFailed=true;});
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv)camInput(e.movementX,e.movementY);else if(dragging){camInput(e.clientX-lmx,e.clientY-lmy);lmx=e.clientX;lmy=e.clientY;}});
addEventListener('mouseup',e=>{dragging=false;if(e.button===0)W.trigger=false;if(e.button===2)W.aimHeld=false;});
addEventListener('wheel',e=>{if(game.state==='play'&&!uiOpen()&&!player.car&&!player.heli)cycleWeapon(e.deltaY>0?1:-1);},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
const joyEl=document.getElementById('joy'),knobEl=document.getElementById('knob');let joyId=null,joyCx=0,joyCy=0,camId=null,camLX=0,camLY=0;const JOYR=55;
function joyHome(){joyEl.style.left='';joyEl.style.top='';joyEl.style.bottom='';knobEl.style.transform='';}
addEventListener('touchstart',e=>{if(game.state!=='play'||uiOpen())return;let uiT=false;for(const t of e.changedTouches){if(t.target&&t.target.closest&&t.target.closest('#phone,#menu,#notif')){uiT=true;continue;}if(t.target&&t.target.closest&&t.target.closest('.tb,.hbtn,#pausePanel')){uiT=true;continue;}
    if(joyId===null&&t.clientX<innerWidth*0.42&&t.clientY>innerHeight*0.3){joyId=t.identifier;joyCx=t.clientX;joyCy=t.clientY;joyEl.style.left=(joyCx-65)+'px';joyEl.style.top=(joyCy-65)+'px';joyEl.style.bottom='auto';joy.x=joy.y=0;}
    else if(camId===null){camId=t.identifier;camLX=t.clientX;camLY=t.clientY;}}
  if(e.cancelable&&!uiT)e.preventDefault();},{passive:false});
addEventListener('touchmove',e=>{if(game.state!=='play'||uiOpen())return;for(const t of e.changedTouches){
    if(t.identifier===joyId){let dx=t.clientX-joyCx,dy=t.clientY-joyCy;const l=Math.hypot(dx,dy);if(l>JOYR){dx*=JOYR/l;dy*=JOYR/l;}joy.x=dx/JOYR;joy.y=-dy/JOYR;knobEl.style.transform=`translate(${dx}px,${dy}px)`;}
    else if(t.identifier===camId){camInput((t.clientX-camLX)*1.5,(t.clientY-camLY)*1.5);camLX=t.clientX;camLY=t.clientY;}}
  if(e.cancelable&&!(e.target&&e.target.closest&&e.target.closest('#phone,#menu')))e.preventDefault();},{passive:false});
function touchEnd(e){for(const t of e.changedTouches){if(t.identifier===joyId){joyId=null;joy.x=joy.y=0;joyHome();}if(t.identifier===camId)camId=null;}}
addEventListener('touchend',touchEnd);addEventListener('touchcancel',touchEnd);
function bindBtn(id,down,up){const el=document.getElementById(id);el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault();e.stopPropagation();el.classList.add('down');down();},{passive:false});
  const end=e=>{if(e.cancelable)e.preventDefault();el.classList.remove('down');up&&up();};el.addEventListener('touchend',end);el.addEventListener('touchcancel',end);}
bindBtn('bEnter',()=>{inp.enter=true;});
bindBtn('bAct',()=>{touchAct=true;if(player.car&&!player.car.mods.nitro)audio.horn();},()=>{touchAct=false;});
bindBtn('bRun',()=>{touchRun=true;},()=>{touchRun=false;});
bindBtn('bFire',()=>{W.trigger=true;},()=>{W.trigger=false;});
bindBtn('bWeap',()=>{cycleWeapon(1);});

// ================= SPAWNING =================
function carNear(x,z,r){for(const c of cars)if(Math.abs(c.x-x)<r&&Math.abs(c.z-z)<r)return true;return false;}
function randomRoadSpot(minD,maxD,avoidView,curb){
  for(let tries=0;tries<30;tries++){
    const axis=Math.random()<0.5?'x':'z',road=MRI(0,N),k=MRI(0,N-1),sign=Math.random()<0.5?1:-1;
    const along=roadC(k)+14+Math.random()*(CELL-28);const off=curb?6.6:LANE;
    const lane=axis==='x'?roadC(road)+sign*off:roadC(road)-sign*off;
    const x=axis==='x'?along:lane,z=axis==='x'?lane:along;
    if(curb&&((axis==='x'&&(z<CITY_MIN+2||z>CITY_MAX-2))||(axis==='z'&&(x<CITY_MIN+2||x>CITY_MAX-2))))continue;
    const d=Math.hypot(x-player.x,z-player.z);if(d<minD||d>maxD)continue;
    if(avoidView&&inView(x,1,z,4))continue;if(carNear(x,z,9))continue;
    return{x,z,axis,sign,road,next:sign>0?k+1:k};
  }
  return null;
}
const TRAFFIC_MIX=[['sedan',26],['hatch',12],['coupe',8],['pickup',9],['van',7],['taxi',8],['offroad',6],['muscle',4],['bike',7],['bus',3],['truck',4],['ambulance',2],['super',1.5],['suv',5]];
function pickTraffic(){let t=0;for(const m of TRAFFIC_MIX)t+=m[1];let r=Math.random()*t;for(const m of TRAFFIC_MIX){r-=m[1];if(r<=0)return m[0];}return 'sedan';}
function spawnTraffic(s){const type=pickTraffic();const c=new Car(type);c.place(s.x,s.z,headingFor(s.axis,s.sign));c.role='traffic';
  c.ai={axis:s.axis,sign:s.sign,road:s.road,next:s.next,plan:null,cruise:MR(11,14.5)};const v=c.ai.cruise*0.8;c.vx=Math.sin(c.h)*v;c.vz=Math.cos(c.h)*v;cars.push(c);return c;}
function spawnParked(s,type){const c=new Car(type||mpick(['sedan','sedan','hatch','hatch','coupe','pickup','van','taxi','offroad','muscle','bike','bike','suv',Math.random()<0.3?'super':'sedan']));c.place(s.x,s.z,s.h??headingFor(s.axis,s.sign));c.role='parked';cars.push(c);return c;}
function spawnPolice(){const s=randomRoadSpot(90,170,true)||randomRoadSpot(70,230,false);if(!s)return;const c=new Car('police');c.place(s.x,s.z,headingFor(s.axis,s.sign));c.role='police';
  c.ai={axis:s.axis,sign:s.sign,road:s.road,next:s.next,plan:null,stuckT:0,reverseT:0,direct:false,needSnap:false};c.vx=Math.sin(c.h)*14;c.vz=Math.cos(c.h)*14;cars.push(c);}
function spawnPed(){
  for(let tries=0;tries<12;tries++){const [b0,b1]=blockAt(player.x,player.z);const bi=b0+MRI(-2,2),bj=b1+MRI(-2,2);if(bi<0||bi>=N||bj<0||bj>=N)continue;
    const rect=perimRect(bi,bj),P=2*((rect.x1-rect.x0)+(rect.z1-rect.z0)),t=Math.random()*P,[x,z]=pathPoint(rect,t);const d=Math.hypot(x-player.x,z-player.z);
    if(d<22||d>120||(d<80&&inView(x,1,z,1.5)))continue;
    const p=new Ped();p.rect=rect;p.t=t;p.x=x;p.z=z;p.y=0.25;peds.push(p);return;}
}
function spawnManager(dt){
  game.spawnT-=dt;if(game.spawnT>0)return;game.spawnT=0.4;
  const px=player.x,pz=player.z;
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c===player.car||c.keep||c.role==='display')continue;const d=Math.hypot(c.x-px,c.z-pz);const far=c.role==='police'?320:235;
    if(d>far&&!inView(c.x,c.y+1,c.z,3)){c.remove();cars.splice(i,1);}}
  for(let i=peds.length-1;i>=0;i--){const p=peds[i];if(p.keep)continue;if((p.state==='dead'&&p.timer<=0)||(Math.hypot(p.x-px,p.z-pz)>150&&!inView(p.x,1,p.z,1))){p.remove();peds.splice(i,1);}}
  let traffic=0,parked=0;for(const c of cars){if(c.role==='traffic')traffic++;else if(c.role==='parked')parked++;}
  if(traffic<Q.traffic){const s=randomRoadSpot(70,190,true);if(s)spawnTraffic(s);}
  if(parked<Q.parked){const s=randomRoadSpot(35,160,true,true);if(s)spawnParked(s);}
  let alive=0;for(const p of peds)if(p.state!=='dead')alive++;if(alive<Q.peds)spawnPed();
}

// ================= AI =================
function planTurn(a,chooser){
  const opts=[];
  if(a.next+a.sign>=0&&a.next+a.sign<=N)opts.push({kind:'s',axis:a.axis,sign:a.sign});
  const other=a.axis==='x'?'z':'x';for(const s of [-1,1]){const nn=a.road+s;if(nn>=0&&nn<=N)opts.push({kind:'t',axis:other,sign:s});}
  if(!opts.length)opts.push({kind:'u',axis:a.axis,sign:-a.sign});
  return chooser(opts,a);
}
function randomChooser(opts){let tot=0;const w=opts.map(o=>o.kind==='s'?2:o.kind==='t'?1:0.2);for(const x of w)tot+=x;let r=Math.random()*tot;for(let i=0;i<opts.length;i++){r-=w[i];if(r<=0)return opts[i];}return opts[0];}
function chooserTowardPlayer(opts,a){
  let best=opts[0],bd=Infinity;
  for(const o of opts){let x,z;
    if(o.kind==='s'){if(a.axis==='x'){x=roadC(a.next+a.sign);z=roadC(a.road);}else{x=roadC(a.road);z=roadC(a.next+a.sign);}}
    else if(o.kind==='t'){if(a.axis==='x'){x=roadC(a.next);z=roadC(a.road+o.sign);}else{x=roadC(a.road+o.sign);z=roadC(a.next);}}
    else{x=roadC(a.axis==='x'?a.next-a.sign:a.road);z=roadC(a.axis==='x'?a.road:a.next-a.sign);}
    const d=Math.hypot(x-player.x,z-player.z)+Math.random()*10;if(d<bd){bd=d;best=o;}}
  return best;
}
function aiRoad(car,chooser,cruise){
  const a=car.ai,along=a.axis==='x'?car.x:car.z;
  if(!a.plan)a.plan=planTurn(a,chooser);const p=a.plan;
  let sw;if(p.kind==='s')sw=roadC(a.next);else if(p.kind==='u')sw=roadC(a.next)-a.sign*10;else if(p.axis==='z')sw=roadC(a.next)-p.sign*LANE-a.sign*3;else sw=roadC(a.next)+p.sign*LANE-a.sign*3;
  const dsw=(sw-along)*a.sign;
  if(dsw<=0){
    if(p.kind==='s')a.next+=a.sign;
    else if(p.kind==='u'){a.next-=a.sign;a.sign=-a.sign;}
    else{const old=a.road;a.road=a.next;a.axis=p.axis;a.sign=p.sign;a.next=old+p.sign;}
    a.plan=null;
  }
  const laneC=a.axis==='x'?roadC(a.road)+a.sign*LANE:roadC(a.road)-a.sign*LANE;
  const look=6+Math.abs(car.speed)*0.25,al=(a.axis==='x'?car.x:car.z)+a.sign*look;
  const px=a.axis==='x'?al:laneC,pz=a.axis==='x'?laneC:al;
  car.input.steer=clamp(-angDiff(car.h,Math.atan2(px-car.x,pz-car.z))*2.2,-1,1);
  let target=cruise;if(a.plan&&a.plan.kind!=='s'&&dsw<16)target=Math.min(target,8);
  return target;
}
function snapToRoad(car){
  const a=car.ai,cix=clamp(Math.round((car.x-ORIGIN)/CELL),0,N),ciz=clamp(Math.round((car.z-ORIGIN)/CELL),0,N);
  const dxr=Math.abs(car.x-roadC(cix)),dzr=Math.abs(car.z-roadC(ciz)),fx=Math.sin(car.h),fz=Math.cos(car.h);
  if(dzr<dxr){a.axis='x';a.road=ciz;a.sign=fx>=0?1:-1;}else{a.axis='z';a.road=cix;a.sign=fz>=0?1:-1;}
  const along=(a.axis==='x'?car.x:car.z)-ORIGIN;a.next=clamp(a.sign>0?Math.floor(along/CELL)+1:Math.ceil(along/CELL)-1,0,N);a.plan=null;
}
function aheadBlocked(car,range){
  const fx=Math.sin(car.h),fz=Math.cos(car.h);let best=Infinity,byPlayer=false;
  const chk=(ox,oz,isP)=>{const dx=ox-car.x,dz=oz-car.z;const f=dx*fx+dz*fz;if(f<1||f>range)return;if(Math.abs(dx*fz-dz*fx)<2.0&&f<best){best=f;byPlayer=isP;}};
  for(const o of cars)if(o!==car)chk(o.x,o.z,o===player.car);
  if(!player.car&&!player.heli&&!player.level&&game.state==='play')chk(player.x,player.z,true);
  for(const p of peds)if(p.state==='flee'||p.state==='down')chk(p.x,p.z,false);
  car.ai.blockByPlayer=byPlayer;return best;
}
function aiTraffic(c,dt){
  if(!c.ai){c.ai={cruise:MR(10,13)};snapToRoad(c);}
  if(c.ai.road===undefined)snapToRoad(c);
  if(c.stunT>0){c.stunT-=dt;c.input.thr=0;c.input.brake=true;c.input.hb=false;return;}
  c.input.brake=false;c.input.hb=false;
  let target=aiRoad(c,randomChooser,c.ai.cruise||12);
  const ahead=aheadBlocked(c,16);if(ahead<16)target=Math.min(target,Math.max(0,(ahead-6)*1.3));
  const sp=c.speed;
  if(target<0.5){c.input.thr=0;c.input.brake=true;}else c.input.thr=clamp((target-sp)*0.35,-1,1);
  if(ahead<9&&c.ai.blockByPlayer){c.ai.honkT=(c.ai.honkT||0)+dt;if(c.ai.honkT>2.5){c.ai.honkT=-3;const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<30)audio.horn(0.06*(1-d/30)+0.01);}}
}
function policeAI(c,dt){
  const a=c.ai,tgt=player.car||player,tx=tgt.x,tz=tgt.z,tvx=player.car?player.car.vx:player.vx,tvz=player.car?player.car.vz:player.vz;
  const d=Math.hypot(tx-c.x,tz-c.z);c.input.brake=false;
  if(a.copCD>0)a.copCD-=dt;
  if(a.reverseT>0){a.reverseT-=dt;c.input.thr=-1;c.input.steer=a.revSteer;c.input.hb=false;return;}
  if(d<55||(a.direct&&d<80)){
    a.direct=true;const lead=Math.min(d/25,1.2),px=tx+tvx*lead,pz=tz+tvz*lead;const diff=angDiff(c.h,Math.atan2(px-c.x,pz-c.z));
    c.input.steer=clamp(-diff*2.5,-1,1);
    let ts=d>16?c.T.max:Math.max(Math.hypot(tvx,tvz)+3,6);if(!player.car&&d<24)ts=d>10?5:0;
    c.input.thr=clamp((ts-c.speed)*0.4,-1,1);if(ts===0&&c.speed<0.5){c.input.thr=0;c.input.brake=true;}
    if(Math.abs(diff)>2.3&&d<18&&player.car){c.input.thr=-0.7;c.input.steer=-c.input.steer;}
    c.input.hb=Math.abs(diff)>1.0&&c.speed>16;
    if(game.stars>=3&&d<40)policeCarShoot(c,dt,d);
    if(!player.car&&d<20&&Math.abs(c.speed)<4&&(!c.cop||c.cop.state!=='chase')&&!(a.copCD>0)){
      const swat=game.stars>=3;const cop=new Ped(COP_COLORS,swat?'CT':null,swat?{tint:0xa8b8e0}:null);cop.isCop=true;cop.health=swat?120:80;giveGun(cop,swat?'carbine':'pistol');cop.x=c.x+Math.cos(c.h)*1.9;cop.z=c.z-Math.sin(c.h)*1.9;cop.y=groundY(cop.x,cop.z);const [bi,bj]=blockAt(cop.x,cop.z);cop.rect=perimRect(bi,bj);cop.state='chase';peds.push(cop);c.cop=cop;a.copCD=10;}
  } else {
    if(a.direct){a.direct=false;a.needSnap=true;}if(a.needSnap||a.road===undefined){snapToRoad(c);a.needSnap=false;}
    const t=aiRoad(c,chooserTowardPlayer,c.T.max*0.85);c.input.thr=clamp((t-c.speed)*0.35,-1,1);c.input.hb=false;
  }
  if(Math.abs(c.speed)<1.2&&c.input.thr>0.4){a.stuckT+=dt;if(a.stuckT>1.3){a.reverseT=1.1;a.revSteer=Math.random()<0.5?1:-1;a.stuckT=0;}}else a.stuckT=Math.max(0,a.stuckT-dt);
}

// ================= COLLISIONS =================
function collideCarsAll(){
  for(let i=0;i<cars.length;i++){const a=cars[i];for(let j=i+1;j<cars.length;j++){const b=cars[j];
    const dx0=b.x-a.x,dz0=b.z-a.z;if(dx0*dx0+dz0*dz0>49)continue;
    const afx=Math.sin(a.h),afz=Math.cos(a.h),bfx=Math.sin(b.h),bfz=Math.cos(b.h),ao=a.geo.L-1.1,bo=b.geo.L-1.1;let best=null;
    for(let ka=0;ka<2;ka++)for(let kb=0;kb<2;kb++){const s=ka?ao:-ao,t=kb?bo:-bo,ax=a.x+afx*s,az=a.z+afz*s,bx=b.x+bfx*t,bz=b.z+bfz*t,dx=bx-ax,dz=bz-az,d=Math.hypot(dx,dz),pen=2.1-d;
      if(pen>0&&(!best||pen>best.pen))best={pen,nx:d>1e-4?dx/d:1,nz:d>1e-4?dz/d:0,px:(ax+bx)/2,pz:(az+bz)/2};}
    if(!best)continue;const {pen,nx,nz}=best;
    a.x-=nx*pen*0.5;a.z-=nz*pen*0.5;b.x+=nx*pen*0.5;b.z+=nz*pen*0.5;
    const rv=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;
    if(rv<0){const jj=-1.3*rv/2;a.vx-=jj*nx;a.vz-=jj*nz;b.vx+=jj*nx;b.vz+=jj*nz;const s=-rv;
      if(s>3){a.onImpact(s,best.px,best.pz);b.onImpact(s*0.6,best.px,best.pz);
        if(game.heatCD<=0&&s>7&&((a===player.car&&b.role==='police')||(b===player.car&&a.role==='police'))){addHeat(1);game.heatCD=3;}
        if(s>9&&(a===player.car||b===player.car)){cam.shake=Math.max(cam.shake,Math.min(0.4,s/60));}}}
  }}
}
function hitHuman(c,hm,isPlayer){
  const fx=Math.sin(c.h),fz=Math.cos(c.h),off=c.geo.L-1.0;let best=null;
  for(let k=-1;k<=1;k++){const o=k*off,cx=c.x+fx*o,cz=c.z+fz*o,dx=hm.x-cx,dz=hm.z-cz,d=Math.hypot(dx,dz),pen=1.4-d;if(pen>0&&(!best||pen>best.pen))best={pen,nx:d>1e-4?dx/d:1,nz:d>1e-4?dz/d:0};}
  if(!best)return;
  if(hm.state==='down'||hm.state==='air'){if(hm.state==='down'){hm.x+=best.nx*best.pen;hm.z+=best.nz*best.pen;}return;}
  const rel=(c.vx-(hm.vx||0))*best.nx+(c.vz-(hm.vz||0))*best.nz;
  if(rel>4.5){
    hm.state='air';hm.vy=3+rel*0.22;hm.vx=c.vx*0.55+best.nx*3;hm.vz=c.vz*0.55+best.nz*3;hm.spin=0;
    const d=Math.hypot(hm.x-player.x,hm.z-player.z);if(d<50)audio.thud();
    if(isPlayer){player.health-=(rel-4)*4.5;cam.shake=0.3;}
    else{if(c===player.car&&game.heatCD<=0){addHeat(1);game.heatCD=1.2;}game.panicT=8;game.panicX=hm.x;game.panicZ=hm.z;}
  } else {hm.x+=best.nx*best.pen;hm.z+=best.nz*best.pen;}
}
function carHumanCollisions(){
  for(const c of cars){for(const p of peds){if(Math.abs(p.x-c.x)>4||Math.abs(p.z-c.z)>4)continue;hitHuman(c,p,false);}
    if(!player.car&&!player.heli&&!player.plane&&!player.chute&&!player.level&&game.state==='play'&&Math.abs(player.x-c.x)<4&&Math.abs(player.z-c.z)<4)hitHuman(c,player,true);}
}

// ================= PLAYER =================
function ejectDriver(c){
  const p=new Ped(c.type==='police'?COP_COLORS:null);if(c.type==='police'){p.isCop=true;p.health=80;giveGun(p);}p.x=c.x+Math.cos(c.h)*1.9;p.z=c.z-Math.sin(c.h)*1.9;p.y=groundY(p.x,p.z);
  const [bi,bj]=blockAt(p.x,p.z);p.rect=perimRect(bi,bj);p.flee(player.x,player.z,6);peds.push(p);
}
function tryEnterCar(){
  let best=null,bd=4.3;for(const c of cars){if(c.burnt||c.onFire||c.role==='display')continue;const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<bd){bd=d;best=c;}}
  if(!best)return false;
  if(best.role==='traffic'||best.role==='police'||best.role==='policeIdle'){ejectDriver(best);addHeat(best.type==='police'?4:1);}
  else if(best.role==='parked'&&best.type==='police')addHeat(2);
  player.car=best;best.role='player';best.ai=null;best.input={thr:0,steer:0,hb:false,brake:false};player.hm.g.visible=false;if(best.geo.bike)mountBike(best);audio.door();cam.lastInput=0;
  if(game.firstCar){game.firstCar=false;setHint(isTouch?'Joystick: gaz / fren / direksiyon · FREN: el freni · İN: arabadan in':'W/S: gaz-fren · A/D: direksiyon · Boşluk: el freni · F: in · H: korna',6);}
  updateTouchLabels();return true;
}
function mountBike(c){if(player.hm.isGLB)player.hm.setGun(null);c.group.add(player.hm.g);player.hm.g.position.set(0,0.12,-0.18);player.hm.g.rotation.set(0,0,0);player.hm.g.visible=true;riderPose(player.hm);}
function unmountBike(){if(player.hm.isGLB){player.hm.st.crouch=0;attachGun();}scene.add(player.hm.g);player.hm.g.rotation.set(0,player.h,0);const h=player.hm;h.legL.rotation.z=h.legR.rotation.z=0;h.kneeL.rotation.x=h.kneeR.rotation.x=0;h.spine.rotation.x=0;h.armL.rotation.x=h.armR.rotation.x=0;h.elbowL.rotation.x=h.elbowR.rotation.x=0;}
function bikeCrash(c,s){if(player.car!==c||game.state!=='play')return;const v=Math.hypot(c.vx,c.vz);exitCar(true);player.state='air';player.vy=4+s*0.15;player.vx=c.vx*0.7;player.vz=c.vz*0.7;player.spin=0;damagePlayer(Math.min(60,s*2.2));c.vx*=0.3;c.vz*=0.3;}
function exitCar(force){
  const c=player.car;if(!c)return;if(!force&&Math.abs(c.speed)>12)return;
  player.x=c.x+Math.cos(c.h)*1.9;player.z=c.z-Math.sin(c.h)*1.9;pushOut(player,0.45);clampBounds(player);player.y=groundY(player.x,player.z)+0.1;player.h=c.h;player.vx=player.vz=player.vy=0;
  if(c.geo.bike)unmountBike();c.role='empty';c.input={thr:0,steer:0,hb:false,brake:true};player.car=null;player.state='foot';player.hm.g.visible=true;audio.door();updateTouchLabels();
}
function pushHumanFromCar(h,c,r){const fx=Math.sin(c.h),fz=Math.cos(c.h),off=c.geo.L-1.0;for(let k=-1;k<=1;k++){const o=k*off,cx=c.x+fx*o,cz=c.z+fz*o,dx=h.x-cx,dz=h.z-cz,d=Math.hypot(dx,dz),m=1.0+r;if(d<m&&d>1e-4){h.x+=dx/d*(m-d);h.z+=dz/d*(m-d);}}}
function updatePlayer(dt){
  const k=readKeys(),mx=clamp(k.x+joy.x,-1,1),my=clamp(k.y+joy.y,-1,1);
  const runHeld=keys.ShiftLeft||keys.ShiftRight||touchRun,actHeld=keys.Space||touchAct;
  if(inp.enter){inp.enter=false;
    if(player.chute){}
    else if(player.plane)planeExit();
    else if(player.heli)heliExit();
    else if(player.car){const it=nearestInteraction();if(it&&it.inCar)it.act();else exitCar();}
    else if(player.state==='foot'&&!game.fading&&!uiOpen()){const it=nearestInteraction();if(it)it.act();else if(!tryEnterPlane()&&!tryEnterHeli()&&!player.level)tryEnterCar();}}
  if(player.chute){chuteControl(dt,mx,my);return;}
  if(player.plane){planeControl(dt,mx,my);return;}
  if(player.heli){heliControl(dt,mx,my);return;}
  if(player.car){const c=player.car;c.input.thr=my;c.input.steer=mx;c.input.hb=!!(keys.Space||touchRun);c.input.brake=false;c.input.nitro=!!(keys.KeyN||keys.ShiftLeft||(touchAct&&c.mods.nitro));player.x=c.x;player.z=c.z;player.y=c.y;if(c.geo.bike&&player.hm.isGLB){player.hm.st.crouch=1;player.hm.idle(dt);}return;}
  const g=player.hm.g;
  if(player.state==='air'){if(airStep(player,dt)){player.state='down';player.timer=1.6;}g.position.set(player.x,player.y,player.z);g.rotation.x=-player.spin;if(player.health<=0)wasted();return;}
  if(player.state==='down'){player.timer-=dt;g.position.set(player.x,player.y+0.16,player.z);g.rotation.x=-Math.PI/2;player.hm.pose('down');if(player.health<=0){wasted();return;}if(player.timer<=0){player.state='getup';player.timer=0.45;}return;}
  if(player.state==='getup'){if(player.hm.pose)player.hm.pose('stand');player.timer-=dt;g.rotation.x=-Math.PI/2*Math.max(0,player.timer/0.45);g.position.set(player.x,player.y,player.z);if(player.timer<=0){player.state='foot';g.rotation.x=0;}return;}
  const yaw=cam.yaw,fX=-Math.sin(yaw),fZ=-Math.cos(yaw),rX=Math.cos(yaw),rZ=-Math.sin(yaw);
  let dx=fX*my+rX*mx,dz=fZ*my+rZ*mx;const mag=Math.min(1,Math.hypot(dx,dz));
  const full=Math.hypot(joy.x,joy.y)>0.93,sp=mag*(W.aiming?3.4:((runHeld||full)?8.2:4.4));
  if(mag>0.05){const l=Math.hypot(dx,dz);dx/=l;dz/=l;if(!W.aiming)player.h+=angDiff(player.h,Math.atan2(dx,dz))*Math.min(1,dt*12);}else{dx=dz=0;}
  if(W.aiming)player.h+=angDiff(player.h,W.aimYaw)*Math.min(1,dt*18);
  if(FP.active())player.h=cam.yaw+Math.PI;
  const kk=Math.min(1,dt*12);player.vx=lerp(player.vx,dx*sp,kk);player.vz=lerp(player.vz,dz*sp,kk);
  player.x+=player.vx*dt;player.z+=player.vz*dt;
  const gy=player.level?player.levelY:groundY(player.x,player.z);
  if(player.onGround&&actHeld&&!player.jumpLock){player.vy=7.2;player.onGround=false;player.jumpLock=true;}
  if(!actHeld)player.jumpLock=false;
  player.vy-=22*dt;player.y+=player.vy*dt;if(player.y<=gy){if(player.vy<-17)damagePlayer((-player.vy-17)*6);player.y=gy;player.vy=0;player.onGround=true;}
  if(player.level){const lr=player.levelRect;if(lr.fall&&(player.x<lr.x0||player.x>lr.x1||player.z<lr.z0||player.z>lr.z1)){player.level=null;player.onGround=false;}else{player.x=clamp(player.x,lr.x0,lr.x1);player.z=clamp(player.z,lr.z0,lr.z1);}}
  else{pushOut(player,0.42);for(const c of cars)if(Math.abs(c.x-player.x)<4&&Math.abs(c.z-player.z)<4)pushHumanFromCar(player,c,0.42);clampBounds(player);}
  g.position.set(player.x,player.y,player.z);g.rotation.set(0,player.h,0);player.hm.animate(Math.hypot(player.vx,player.vz),dt);
  if(player.health<=0)wasted();
}

// ================= WANTED / POLICE =================
const STAR_T=[1,4,9,16,26];
function addHeat(n){game.heat=Math.min(40,game.heat+n);game.lostT=0;}
function starsFromHeat(h){let s=0;for(const t of STAR_T)if(h>=t)s++;return s;}
function updateWanted(dt){
  game.stars=starsFromHeat(game.heat);if(game.heatCD>0)game.heatCD-=dt;
  const want=game.stars?Math.min(game.stars+(game.stars>=3?1:0),Q.police):0;
  let police=0;for(const c of cars)if(c.role==='police')police++;
  if(game.stars===0){for(const c of cars)if(c.role==='police'){c.role='policeIdle';c.ai={cruise:12};snapToRoad(c);}}
  else{
    for(const c of cars)if(c.role==='policeIdle'&&police<want&&Math.hypot(c.x-player.x,c.z-player.z)<180){c.role='police';c.ai={stuckT:0,reverseT:0,direct:false,needSnap:true};police++;}
    if(police<want){game.policeSpawnT-=dt;if(game.policeSpawnT<=0){spawnPolice();game.policeSpawnT=2.2;}}
  }
  if(game.stars>0&&game.state==='play'){
    let nearest=Infinity,nc=null;for(const c of cars)if(c.role==='police'){const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<nearest){nearest=d;nc=c;}}
    game.seen=nearest<75&&!(player.heli&&player.y-groundY(player.x,player.z)>35);
    if(game.seen)game.lostT=0;else{game.lostT+=dt;if(game.lostT>9+game.stars*1.5){game.heat=game.stars>=2?STAR_T[game.stars-2]:0;game.lostT=0;}}
    let copNear=false;if(!player.car&&player.state!=='air')for(const p of peds)if(p.state==='chase'&&Math.hypot(p.x-player.x,p.z-player.z)<1.6){copNear=true;break;}
    const ps=player.car?Math.abs(player.car.speed):0;
    const close=player.car?(nc&&nearest<7.5&&ps<2.5):(copNear||(nc&&nearest<5.5&&Math.abs(nc.speed)<4&&player.state!=='air'));
    if(close&&!player.level&&!player.heli&&!player.plane&&!player.chute)game.bustT+=dt;else game.bustT=Math.max(0,game.bustT-dt*2);if(game.bustT>1.4)busted();
  } else {game.seen=false;game.bustT=0;}
  const t=now()/1000,on=game.stars>0;MAT.sirenR.emissiveIntensity=on&&(t*4%2<1)?2.5:0.15;MAT.sirenB.emissiveIntensity=on&&(t*4%2>=1)?2.5:0.15;
}
function busted(){if(game.state!=='play')return;game.lossAmt=Math.min(player.money,100+game.stars*75);endLife('busted','TUTUKLANDIN','#5cb8ff');}
function wasted(){if(game.state!=='play')return;game.lossAmt=Math.min(player.money,100);endLife('wasted','HASTANELİK OLDUN','#ff5c6c');}
function endLife(kind,txt,col){
  game.state='dead';game.deadKind=kind;game.deadT=3.4;showBig(txt,col,3.2);audio.fail();
  if(mission.active)failMission(null);
  storyOnDeath();W.trigger=false;
  if(player.heli){player.heli.occupied=false;}
  if(player.car){const c=player.car;if(c.geo.bike)unmountBike();c.role='empty';c.input={thr:0,steer:0,hb:false,brake:true};}
}
function respawn(){
  const sp=game.deadKind==='busted'?RESPAWN_POLICE:RESPAWN_HOSP;
  player.money=Math.max(0,player.money-game.lossAmt);player.armor=0;save();if(game.lossAmt>0)showToast('-$'+game.lossAmt,'#ff7a7a');
  if(player.plane){player.plane.occupied=false;player.plane=null;}player.chute=null;if(typeof chuteMesh!=='undefined'&&chuteMesh)chuteMesh.visible=false;$('planehud').classList.add('hidden');
  player.car=null;player.heli=null;player.level=null;player.x=sp.x;player.z=sp.z;player.y=0.25;player.h=sp.h??(sp.face+Math.PI);player.vx=player.vz=player.vy=0;player.health=100;player.state='foot';
  const g=player.hm.g;g.visible=true;g.rotation.set(0,player.h,0);if(player.hm.pose)player.hm.pose('stand');
  game.heat=0;game.stars=0;game.bustT=0;cam.yaw=player.h+Math.PI;game.indoor=interiorAt(player.x,player.z,player.y);snapCam();
  for(let i=cars.length-1;i>=0;i--){const c=cars[i];if(c.role==='police'||c.role==='policeIdle'){c.remove();cars.splice(i,1);}}
  game.state='play';updateTouchLabels();
}

// ================= FIRE / EXPLOSIONS =================
function updateFires(dt){
  for(const c of cars){
    if(c.burnt){if(Math.random()<0.08)parts.emit('smoke',c.x,c.y+1.2,c.z);continue;}
    if(c.health<=0){
      if(!c.onFire){c.onFire=true;c.fireT=4.5;
        if(c.role==='traffic'||c.role==='police'||c.role==='policeIdle'){ejectDriver(c);c.role='empty';}
        if(c===player.car)setHint('Araba yanıyor! Hemen in!',4);}
      c.fireT-=dt;if(Math.random()<0.75)parts.emit('fire',c.x+MR(-0.7,0.7),c.y+1.1,c.z+MR(-1,1));if(Math.random()<0.3)parts.emit('smoke',c.x,c.y+1.8,c.z);
      if(c.fireT<=0)explode(c);
    }
  }
}
function explode(c){
  c.burnt=true;c.onFire=false;c.mat.color.set(0x1e1e1e);
  parts.emit('flash',c.x,c.y+1.5,c.z,2);parts.emit('bfire',c.x,c.y+1,c.z,28);parts.emit('dsmoke',c.x,c.y+1.5,c.z,16);
  const d=Math.hypot(c.x-player.x,c.z-player.z);audio.boom(Math.max(0.15,1-d/120));if(d<40)cam.shake=Math.max(cam.shake,0.8*(1-d/40));
  if(player.car===c){player.health=0;exitCar(true);player.state='air';player.vy=8;player.vx=MR(-4,4);player.vz=MR(-4,4);player.spin=0;}
  else if(!player.car&&d<7){player.health-=60*(1-d/7);player.state='air';player.vy=7;const l=d||1;player.vx=(player.x-c.x)/l*8;player.vz=(player.z-c.z)/l*8;player.spin=0;}
  for(const p of peds){const pd=Math.hypot(p.x-c.x,p.z-c.z);if(pd<7&&p.state!=='air'){p.state='air';p.vy=7;const l=pd||1;p.vx=(p.x-c.x)/l*8;p.vz=(p.z-c.z)/l*8;p.spin=0;}}
  for(const o of cars){if(o===c||o.burnt)continue;const od=Math.hypot(o.x-c.x,o.z-c.z);if(od<6.5){o.health-=45;const l=od||1;o.vx+=(o.x-c.x)/l*6;o.vz+=(o.z-c.z)/l*6;}}
  if(c.role==='player')c.role='empty';
  game.panicT=10;game.panicX=c.x;game.panicZ=c.z;
}

// ================= PICKUPS & MARKERS =================
const coinG=new THREE.CylinderGeometry(0.5,0.5,0.12,18);coinG.rotateX(Math.PI/2);
const pickups=[];
for(let i=0;i<30;i++){const bi=RI(0,N-1),bj=RI(0,N-1);const p=sidewalkPoint(bi,bj,pick(['N','S','W','E']),R(0.1,0.9));pickups.push({x:p.x,z:p.z,active:true,t:0,val:RI(2,8)*10,ph:R(0,6)});}
for(const x of [-400,-415,-390])pickups.push({x,z:R(-300,300),active:true,t:0,val:100,ph:0});
pickups.push({x:-552,z:PIER_Z,active:true,t:0,val:250,ph:0});
const coins=new THREE.InstancedMesh(coinG,new THREE.MeshLambertMaterial({color:0xffd04a,emissive:0x8a5a00,emissiveIntensity:0.7}),pickups.length);coins.castShadow=true;scene.add(coins);
function updatePickups(dt){
  const t=now()/1000;
  pickups.forEach((p,i)=>{
    if(!p.active){p.t-=dt;if(p.t<=0)p.active=true;}
    if(p.active&&game.state==='play'){const r=player.car?2.8:1.6;if(Math.hypot(player.x-p.x,player.z-p.z)<r&&Math.abs(player.y-groundY(p.x,p.z))<3){p.active=false;p.t=120;player.money+=p.val;save();audio.pickup();showToast('+$'+p.val);}}
    const s=p.active?1:0;tmpQ.setFromEuler(tmpE.set(0,t*2.5+p.ph,0));tmpS.set(s,s,s);tmpP.set(p.x,groundY(p.x,p.z)+1.0+Math.sin(t*3+p.ph)*0.15,p.z);tmpM.compose(tmpP,tmpQ,tmpS);coins.setMatrixAt(i,tmpM);
  });
  coins.instanceMatrix.needsUpdate=true;
}
function beam(color,r,h,op){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24,1,true),new THREE.MeshBasicMaterial({color,transparent:true,opacity:op,alphaMap:beamTex,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.position.y=h/2;return m;}
class Marker{
  constructor(color,kind){this.g=new THREE.Group();this.kind=kind;
    if(kind==='job'){this.g.add(beam(color,1.2,2.4,0.9));this.icon=new THREE.Mesh(new THREE.OctahedronGeometry(0.42),new THREE.MeshLambertMaterial({color,emissive:color,emissiveIntensity:0.7}));this.icon.position.y=3.0;this.g.add(this.icon);}
    else{const r=kind==='cp'?6:2.8;this.g.add(beam(color,r,70,0.4));const ring=new THREE.Mesh(new THREE.RingGeometry(r-0.5,r,40),new THREE.MeshBasicMaterial({color,transparent:true,opacity:0.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));ring.rotation.x=-Math.PI/2;ring.position.y=0.08;this.g.add(ring);}
    scene.add(this.g);}
  set(x,z){this.x=x;this.z=z;this.g.position.set(x,groundY(x,z)+0.02,z);}
  show(v){this.g.visible=v;}
  spin(t){if(this.icon){this.icon.rotation.y=t*2;this.icon.position.y=3.0+Math.sin(t*3)*0.2;}}
}
const jobSpots=[
  {p:sidewalkPoint(1,4,'W',0.6),types:['deliver','race','escape']},
  {p:sidewalkPoint(5,4,'S',0.5),types:['race','deliver','escape']},
  {p:sidewalkPoint(6,1,'S',0.3),types:['escape','deliver','race']},
  {p:sidewalkPoint(4,8,'N',0.5),types:['deliver','escape','race']},
  {p:sidewalkPoint(8,6,'W',0.4),types:['race','escape','deliver']},
];
for(const s of jobSpots){s.m=new Marker(0xffc23a,'job');s.m.set(s.p.x,s.p.z);s.cd=0;s.k=0;}
const destMarker=new Marker(0xff4fa3,'dest');destMarker.show(false);
const cpMarker=new Marker(0x3fd0ff,'cp');cpMarker.show(false);

// ================= MISSIONS =================
const mission={active:null};
const NAMES={deliver:'TESLİMAT',race:'SOKAK YARIŞI',escape:'KAÇIŞ'};
function startMission(spot){
  const type=spot.types[spot.k++%spot.types.length];const m={type,spot,t:0,timeLeft:0,reward:0};
  if(type==='deliver'){let dest=null;for(let i=0;i<40;i++){const s=sidewalkPoint(MRI(0,N-1),MRI(0,N-1),mpick(['N','S','W','E']),Math.random());const d=Math.hypot(s.x-player.x,s.z-player.z);if(d>260&&d<600){dest=s;break;}}
    if(!dest)dest=sidewalkPoint(9,9,'N',0.5);const d=Math.hypot(dest.x-player.x,dest.z-player.z);m.dest=dest;m.reward=Math.round((d*0.9+100)/10)*10;m.timeLeft=Math.round(d/11+30);destMarker.set(dest.x,dest.z);destMarker.show(true);}
  else if(type==='race'){
    let I=clamp(Math.round((player.x-ORIGIN)/CELL),0,N),J=clamp(Math.round((player.z-ORIGIN)/CELL),0,N);const cps=[];let last=null,total=0,px=player.x,pz=player.z;
    for(let k=0;k<7;k++){const dirs=[[1,0],[-1,0],[0,1],[0,-1]].filter(d=>!(last&&d[0]===-last[0]&&d[1]===-last[1]));let tries=0,ok=false;
      while(tries++<20&&!ok){const d=mpick(dirs),st=MRI(2,3),ni=I+d[0]*st,nj=J+d[1]*st;if(ni>=0&&ni<=N&&nj>=0&&nj<=N){I=ni;J=nj;last=d;ok=true;}}
      const x=roadC(I),z=roadC(J);total+=Math.hypot(x-px,z-pz);px=x;pz=z;cps.push({x,z});}
    m.cps=cps;m.idx=0;m.reward=Math.round((total*0.6+150)/10)*10;m.timeLeft=Math.round(total/16+25);cpMarker.set(cps[0].x,cps[0].z);cpMarker.show(true);}
  else{addHeat(Math.max(0,9-game.heat));m.reward=500;}
  mission.active=m;for(const s of jobSpots)s.m.show(false);
  showBig(NAMES[type],'#ffd35c',1.8);audio.beep();
}
function endMission(){mission.active=null;destMarker.show(false);cpMarker.show(false);for(const s of jobSpots)s.m.show(s.cd<=0);setObj('');}
function failMission(reason){const m=mission.active;if(!m)return;m.spot.cd=20;endMission();if(reason){showBig('GÖREV BAŞARISIZ','#ff5c6c',2.2);setHint(reason,3);audio.fail();}}
function succeedMission(){const m=mission.active;m.spot.cd=25;player.money+=m.reward;save();endMission();showBig('GÖREV TAMAM','#7dffa8',2.2);showToast('+$'+m.reward);audio.success();}
function updateMission(dt){
  const t=now()/1000;for(const s of jobSpots){s.m.spin(t);if(s.cd>0){s.cd-=dt;if(s.cd<=0&&!mission.active&&!story.active&&!JOB.kind&&!TOUR.active)s.m.show(true);}}
  const m=mission.active;
  if(!m){if(game.state!=='play'||story.active||JOB.kind||TOUR.active)return;for(const s of jobSpots){if(s.cd>0)continue;const d=Math.hypot(player.x-s.p.x,player.z-s.p.z);if(d<1.7&&!player.car&&player.state==='foot'){startMission(s);break;}if(d<5&&player.car)setHint('Görev almak için arabadan in',0.3);}return;}
  if(game.state!=='play')return;
  m.t+=dt;if(m.timeLeft>0){m.timeLeft-=dt;if(m.timeLeft<=0){failMission('Süre doldu!');return;}}
  if(m.type==='deliver'){setObj(player.car?'Paketi pembe işarete götür':'Bir araba bul ve paketi götür',m.timeLeft);
    const d=Math.hypot(player.x-m.dest.x,player.z-m.dest.z);if(d<7&&(!player.car||Math.abs(player.car.speed)<10))succeedMission();}
  else if(m.type==='race'){setObj(`Yarış: kontrol noktası ${m.idx+1}/${m.cps.length}`+(player.car?'':' — araba bul!'),m.timeLeft);
    const cp=m.cps[m.idx];if(player.car&&Math.hypot(player.x-cp.x,player.z-cp.z)<9){m.idx++;audio.beep();if(m.idx>=m.cps.length){succeedMission();return;}cpMarker.set(m.cps[m.idx].x,m.cps[m.idx].z);}}
  else{setObj('Polisten kurtul! Yıldızları sıfırla',0);if(game.stars===0&&m.t>2)succeedMission();}
}

// ================= HUD =================
const $=id=>document.getElementById(id);
const hud={money:$('money'),clock:$('clock'),hp:$('hp'),stars:$('stars'),starEls:[...$('stars').children],carinfo:$('carinfo'),speed:$('speed'),carhp:$('carhp'),objtxt:$('objtxt'),timer:$('timer'),big:$('big'),toast:$('toast'),hint:$('hint')};
let bigTO=0,toastTO=0;
function showBig(txt,col,dur){hud.big.textContent=txt;hud.big.style.color=col;hud.big.style.opacity=1;clearTimeout(bigTO);bigTO=setTimeout(()=>hud.big.style.opacity=0,dur*1000);}
function showToast(txt,col){hud.toast.textContent=txt;hud.toast.style.color=col||'#7dffa8';hud.toast.style.opacity=1;clearTimeout(toastTO);toastTO=setTimeout(()=>hud.toast.style.opacity=0,1400);}
function setHint(txt,dur){game.hintTxt=txt;game.hintT=dur;}
let objCache='';function setObj(txt,timeLeft){const s=txt;if(s!==objCache){hud.objtxt.textContent=s;objCache=s;}hud.timer.textContent=timeLeft>0?`${Math.floor(timeLeft/60)}:${String(Math.floor(timeLeft%60)).padStart(2,'0')}`:'';}
let tlCache='';function updateTouchLabels(nearIt){if(!isTouch)return;if(player.plane||player.chute){const pm=player.chute?'x':player.plane.military?'pm':'p',k='P'+pm;if(tlCache===k)return;tlCache=k;$('bEnter').textContent=player.chute?'—':'İN';$('bAct').textContent=player.chute?'—':'GAZ +';$('bRun').textContent=player.chute?'—':'GAZ −';$('bWeap').textContent='TEKER';$('bWeap').classList.toggle('hidden',!!player.chute);$('bFire').textContent='ATEŞ';$('bFire').classList.toggle('hidden',pm!=='pm');return;}const mode=player.heli?'h':player.car?(STADIUM.active?'s':player.car.mods.nitro?'n':'c'):'f',e=nearIt?'KULLAN':(mode==='f'?'BİN':'İN'),key=mode+e;if(tlCache===key)return;tlCache=key;
  $('bEnter').textContent=e;$('bAct').textContent=mode==='h'?'YÜKSEL':mode==='c'?'KORNA':mode==='n'?'NİTRO':'ZIPLA';$('bRun').textContent=mode==='h'?'ALÇAL':mode==='s'?'NİTRO':(mode==='c'||mode==='n')?'FREN':'KOŞ';
  $('bFire').classList.toggle('hidden',mode!=='f');$('bWeap').classList.toggle('hidden',mode!=='f');}
let hudT=0;
function updateHUD(dt){
  game.hintT-=dt;
  const nearIt=(game.state==='play'&&!player.heli&&(player.car||player.state==='foot'))?nearestInteraction():null;updateTouchLabels(nearIt);
  if(nearIt&&game.hintT<=0){hud.hint.textContent=(isTouch?'KULLAN: ':'F: ')+nearIt.label;hud.hint.style.opacity=1;}
  else if(game.state==='play'&&!player.car&&!player.level&&player.state==='foot'&&game.hintT<=0){let near=false;for(const c of cars){if(!c.burnt&&!c.onFire&&Math.hypot(c.x-player.x,c.z-player.z)<4.3){near=true;break;}}if(near){hud.hint.textContent=isTouch?'BİN ile arabaya bin':'F ile arabaya bin';hud.hint.style.opacity=1;}else hud.hint.style.opacity=0;}
  else if(game.hintT>0){hud.hint.textContent=game.hintTxt;hud.hint.style.opacity=1;}else hud.hint.style.opacity=0;
  hudT-=dt;if(hudT>0)return;hudT=0.1;
  hud.money.textContent='$'+player.money.toLocaleString('en-US');
  const h=Math.floor(game.time),mi=Math.floor((game.time%1)*60);hud.clock.textContent=`${String(h).padStart(2,'0')}:${String(mi).padStart(2,'0')}`;
  hud.hp.style.width=clamp(player.health,0,100)+'%';$('ar').style.width=clamp(player.armor,0,100)+'%';$('arwrap').classList.toggle('hidden',player.armor<=0);updateWeaponHUD();
  hud.starEls.forEach((e,i)=>e.className=i<game.stars?'on':'');hud.stars.classList.toggle('flash',game.stars>0&&!game.seen);
  if(player.heli){const hc=player.heli;hud.carinfo.classList.remove('hidden');hud.speed.textContent=Math.round(Math.hypot(hc.vx,hc.vz)*3.6)+' km/sa · '+Math.max(0,Math.round(hc.y-groundY(hc.x,hc.z)))+' m';hud.carhp.style.width=clamp(hc.health,0,100)+'%';}
  else if(player.car){hud.carinfo.classList.remove('hidden');hud.speed.textContent=Math.round(Math.abs(player.car.speed)*3.6)+' km/sa';hud.carhp.style.width=clamp(player.car.health,0,100)+'%';}else hud.carinfo.classList.add('hidden');
}
// minimap
const MM_X0=-620,MM_Z0=-1100,MM_WS=2200;const mmCv=$('mm'),mmCtx=mmCv.getContext('2d');let mmStatic=null,mmK=1;
function buildMinimap(){
  const S=isTouch?1600:2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d');mmK=S/MM_WS;const X=x=>(x-MM_X0)*mmK,Z=z=>(z-MM_Z0)*mmK;
  g.fillStyle='#3d4a36';g.fillRect(0,0,S,S);g.fillStyle='#8f8158';g.fillRect(0,0,X(CITY_MIN),S);g.fillStyle='#1d4c69';g.fillRect(0,0,X(SHORE),S);
  g.fillStyle='#8a6a4a';g.fillRect(X(-560),Z(PIER_Z-3),X(-425)-X(-560),6*mmK);
  drawRegionMinimap(g,X,Z,mmK);
  g.fillStyle='#cfccc2';g.fillRect(X(CITY_MIN),Z(CITY_MIN),(CITY_MAX-CITY_MIN)*mmK,(CITY_MAX-CITY_MIN)*mmK);
  for(let bi=0;bi<N;bi++)for(let bj=0;bj<N;bj++){const r=blockRect(bi,bj),d=district(bi,bj);g.fillStyle={park:'#3f6e38',residential:'#4a5a40',beach:'#9c8c5c',industrial:'#4d4a42',police:'#34466a',hospital:'#56605a'}[d]||'#3e4446';g.fillRect(X(r.x0),Z(r.z0),(r.x1-r.x0)*mmK,(r.z1-r.z0)*mmK);}
  g.fillStyle='rgba(0,0,0,0.3)';for(const f of footprints)g.fillRect(X(f[0]),Z(f[1]),(f[2]-f[0])*mmK,(f[3]-f[1])*mmK);
  mmStatic=c;
}
function resizeMM(){const dpr=Math.min(window.devicePixelRatio||1,2);mmCv.width=mmCv.height=Math.round(150*dpr);}
function drawMinimap(){
  if(!mmStatic)return;const c=mmCtx,S=mmCv.width,ppu=(S/2)/(player.plane?Math.min(1100,115+player.plane.speed*2.4):115),rot=-Math.PI/2-Math.atan2(-Math.cos(cam.yaw),-Math.sin(cam.yaw));const px=player.x,pz=player.z;
  c.save();c.fillStyle='#3d4a36';c.fillRect(0,0,S,S);c.translate(S/2,S/2);c.rotate(rot);c.scale(ppu/mmK,ppu/mmK);c.drawImage(mmStatic,-(px-MM_X0)*mmK,-(pz-MM_Z0)*mmK);c.restore();
  const cs=Math.cos(rot),sn=Math.sin(rot);
  const toS=(x,z)=>{const dx=(x-px)*ppu,dz=(z-pz)*ppu;return[S/2+dx*cs-dz*sn,S/2+dx*sn+dz*cs];};
  const blip=(x,z,col,r,clampEdge)=>{let [sx,sy]=toS(x,z);const dx=sx-S/2,dy=sy-S/2,d=Math.hypot(dx,dy),lim=S/2-r-4;if(d>lim){if(!clampEdge)return;sx=S/2+dx/d*lim;sy=S/2+dy/d*lim;}c.beginPath();c.arc(sx,sy,r,0,Math.PI*2);c.fillStyle=col;c.fill();c.lineWidth=2;c.strokeStyle='rgba(0,0,0,.7)';c.stroke();};
  const u=S/150;
  drawNavOnMinimap(c,toS,blip,u,S);if(typeof extraBlips==='function')extraBlips(blip,u);
  if(!mission.active&&!story.active&&!JOB.kind&&!TOUR.active){for(const s of jobSpots)if(s.cd<=0)blip(s.p.x,s.p.z,'#ffc23a',5*u,true);}
  else if(mission.active){const m=mission.active;if(m.type==='deliver')blip(m.dest.x,m.dest.z,'#ff4fa3',6*u,true);if(m.type==='race'){const n=m.cps[m.idx+1];if(n)blip(n.x,n.z,'rgba(63,208,255,.45)',4*u,true);blip(m.cps[m.idx].x,m.cps[m.idx].z,'#3fd0ff',6*u,true);}}
  for(const it of interiors){if(!it.icon)continue;const [bx,by]=toS(it.door.x,it.door.z);if(Math.hypot(bx-S/2,by-S/2)>S/2-8*u)continue;c.beginPath();c.arc(bx,by,6*u,0,Math.PI*2);c.fillStyle=it.icon.col;c.fill();c.lineWidth=1.5*u;c.strokeStyle='rgba(0,0,0,.75)';c.stroke();c.fillStyle=it.icon.col==='#ffffff'?'#222':'#fff';c.font=`bold ${8*u}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(it.icon.ch,bx,by+0.5*u);}
  storyBlips(blip,u);
  const fl=(now()/250|0)%2;for(const car of cars)if(car.role==='police')blip(car.x,car.z,fl?'#ff3b3b':'#3b6bff',4*u,false);
  const [nx,ny]=toS(px,pz-1000);const nd=Math.hypot(nx-S/2,ny-S/2),lim=S/2-10*u;const kx=S/2+(nx-S/2)/nd*lim,ky=S/2+(ny-S/2)/nd*lim;
  c.fillStyle='rgba(0,0,0,.55)';c.beginPath();c.arc(kx,ky,7*u,0,Math.PI*2);c.fill();c.fillStyle='#fff';c.font=`bold ${10*u}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('K',kx,ky+0.5*u);
  const hh=player.heli?player.heli.h:player.car?player.car.h:player.h;const [ax,ay]=toS(px+Math.sin(hh),pz+Math.cos(hh));const adx=ax-S/2,ady=ay-S/2,al=Math.hypot(adx,ady)||1,ux=adx/al,uy=ady/al;
  c.beginPath();c.moveTo(S/2+ux*9*u,S/2+uy*9*u);c.lineTo(S/2-ux*6*u-uy*6*u,S/2-uy*6*u+ux*6*u);c.lineTo(S/2-ux*3*u,S/2-uy*3*u);c.lineTo(S/2-ux*6*u+uy*6*u,S/2-uy*6*u-ux*6*u);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#111';c.lineWidth=1.5*u;c.stroke();
}

// ================= INTERIOR ACTIONS =================
function fade(cb){const el=$('fade');game.fading=true;el.style.opacity=1;setTimeout(()=>{cb();setTimeout(()=>{el.style.opacity=0;game.fading=false;},220);},380);}
function snapCam(){const p=cam.pitch,d=game.indoor?3.6:6.8;camera.position.set(player.x+Math.sin(cam.yaw)*Math.cos(p)*d,player.y+1.6+Math.sin(p)*d,player.z+Math.cos(cam.yaw)*Math.cos(p)*d);camera.lookAt(player.x,player.y+1.6,player.z);}
function buyHeal(cost){if(player.health>=100){setHint('Canın zaten dolu',2);return;}if(player.money<cost){setHint('Yeterli paran yok ($'+cost+' lazım)',2);return;}player.money-=cost;player.health=100;save();showToast('-$'+cost,'#ff9f7a');audio.pickup();setHint('Canın doldu',2);}
function changeOutfit(cost){if(player.money<cost){setHint('Yeterli paran yok ($'+cost+' lazım)',2);return;}player.money-=cost;outfitIdx=(outfitIdx+1)%OUTFITS.length;try{localStorage.setItem('palmera_outfit',String(outfitIdx));}catch(e){}
  const old=player.hm;scene.remove(old.g);old.dispose();player.hm=new Human(OUTFITS[outfitIdx]);player.hm.g.position.copy(old.g.position);player.hm.g.rotation.set(0,player.h,0);scene.add(player.hm.g);save();showToast('-$'+cost,'#ff9f7a');audio.pickup();setHint('Yeni kıyafet! Tekrar basarak başka kıyafet dene',2.5);}
function sleepHome(){if(game.stars>0){setHint('Polis peşindeyken uyuyamazsın',2.5);return;}fade(()=>{game.time=(game.time+8)%24;player.health=100;saveProgress();});setTimeout(()=>{showToast('KAYDEDİLDİ','#ffffff');setHint('8 saat uyudun, canın doldu',2.5);},700);}
function goRoof(){const it=INT.plaza;fade(()=>{player.level='roof';player.levelY=it.H;player.levelRect=it.roofRect;player.x=it.roofSpawn.x;player.z=it.roofSpawn.z;player.y=it.H;player.vx=player.vz=player.vy=0;player.h=it.roofSpawn.h;cam.yaw=player.h+Math.PI;cam.pitch=0.3;game.indoor=null;snapCam();});}
function goLobby(){const it=INT.plaza;fade(()=>{player.level=null;player.x=it.elevPoint.x;player.z=it.elevPoint.z;player.y=0.25;player.vx=player.vz=player.vy=0;player.h=it.fr.rotOut;cam.yaw=player.h+Math.PI;cam.pitch=0.3;game.indoor=it;snapCam();});}
function nearestInteraction(){let best=null,bd=1e9;const lv=player.level||null,inCar=!!player.car,px=inCar?player.car.x:player.x,pz=inCar?player.car.z:player.z;for(const it of interactions){if(!!it.inCar!==inCar||it.level!==lv)continue;const d=Math.hypot(it.x-px,it.z-pz);if(d<it.r&&d<bd){bd=d;best=it;}}return best;}
function interiorAt(x,z,y){for(const it of interiors){const b=it.ib;if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&y<it.y0+it.ih)return it;}return null;}
function updateDoors(dt){
  const px=player.car?player.car.x:player.x,pz=player.car?player.car.z:player.z;
  for(const d of doors){let near=!player.level&&game.state!=='title'&&Math.abs(px-d.x)<4.2&&Math.abs(pz-d.z)<4.2;
    if(!near)for(const p of peds){if(Math.abs(p.x-d.x)<3&&Math.abs(p.z-d.z)<3){near=true;break;}}
    const prev=d.open;d.open+=((near?1:0)-Math.max(0,d.open))*Math.min(1,dt*6);if(prev>=0&&Math.abs(d.open-prev)<1e-4)continue;if(d.open<0)d.open=0;
    const off=d.dw/4+d.open*(d.dw/2-0.1);d.L.position.set(d.x-d.tx*off,d.y,d.z-d.tz*off);d.R.position.set(d.x+d.tx*off,d.y,d.z+d.tz*off);}
}

// ================= GRAPHICS QUALITY =================
const QUALITY=[
  {name:'Düşük',dpr:0.7,shadow:false,fogFar:420,far:470},
  {name:'Orta',dpr:isTouch?0.9:1.0,shadow:true,fogFar:isTouch?520:600,far:isTouch?580:700},
  {name:'Yüksek',dpr:isTouch?1.25:1.5,shadow:true,fogFar:isTouch?600:640,far:isTouch?900:1700},
];
let qLevel=isTouch?0:1,autoQ=true;
try{const sq=localStorage.getItem('palmera_q');if(sq!==null){qLevel=clamp(parseInt(sq,10)||0,0,2);autoQ=false;}}catch(e){}
function applyQuality(){const q=QUALITY[qLevel];renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,q.dpr));renderer.setSize(innerWidth,innerHeight);
  const st=qLevel>=2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;BLOB_MAT.visible=!q.shadow;
  if(renderer.shadowMap.enabled!==q.shadow||renderer.shadowMap.type!==st){renderer.shadowMap.enabled=q.shadow;renderer.shadowMap.type=st;scene.traverse(o=>{if(o.material){const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms)m.needsUpdate=true;}});}
  sun.castShadow=q.shadow;scene.fog.far=q.fogFar;scene.fog.near=q.fogFar*0.24;camera.far=q.far;camera.updateProjectionMatrix();parts.updScale();}

// ================= CAMERA =================
const camPos=new THREE.Vector3(),camTgt=new THREE.Vector3();
function updateCamera(dt){
  if(window.DBGCAM){const d=window.DBGCAM;camera.position.set(d[0],d[1],d[2]);camera.lookAt(d[3],d[4],d[5]);return;}
  if(game.state!=='title'&&FP.active()){FP._hid=true;fpCamera(dt);return;}
  if(FP._hid){FP._hid=false;if(!player.car&&!player.heli&&!player.plane)player.hm.g.visible=true;}
  if(game.state!=='title'&&player.plane){planeCamera(dt);return;}
  if(game.state==='title'){const t=now()/1000*0.05;camera.position.set(SPAWN.x+40+Math.cos(t)*80,38,SPAWN.z+Math.sin(t)*80);camera.lookAt(SPAWN.x+60,6,SPAWN.z);return;}
  let tx,ty,tz,dist;
  let fovT=62;
  if(player.heli){const hc=player.heli;tx=hc.x;ty=hc.y+2.2;tz=hc.z;dist=15.5;fovT=66;
    if(now()-cam.lastInput>1400){cam.yaw+=angDiff(cam.yaw,hc.h+Math.PI)*Math.min(1,dt*2);cam.pitch+=(0.33-cam.pitch)*Math.min(1,dt*1.5);}
    if(Math.abs(camera.fov-fovT)>0.1){camera.fov=lerp(camera.fov,fovT,Math.min(1,dt*3));camera.updateProjectionMatrix();}}
  else if(player.car){const c=player.car;tx=c.x;ty=c.y+1.4;tz=c.z;dist=8.6+Math.min(Math.abs(c.speed),35)*0.07;
    if(now()-cam.lastInput>1400){const back=c.speed<-3?c.h:c.h+Math.PI;cam.yaw+=angDiff(cam.yaw,back)*Math.min(1,dt*3);cam.pitch+=(0.28-cam.pitch)*Math.min(1,dt*2);}
    const f=62+Math.min(Math.abs(c.speed),40)*0.3+(c.nitroOn?5:0);if(Math.abs(camera.fov-f)>0.1){camera.fov=lerp(camera.fov,f,Math.min(1,dt*3));camera.updateProjectionMatrix();}}
  else{tx=player.x;ty=player.y+1.6;tz=player.z;dist=6.8;if(game.indoor){dist=3.6;ty=player.y+1.5;}
    if(W.aimHeld&&W.aiming&&!isTouch){dist=Math.min(dist,3.0);fovT=52;tx+=Math.cos(cam.yaw)*0.75;tz-=Math.sin(cam.yaw)*0.75;ty=player.y+1.7;}
    if(Math.abs(camera.fov-fovT)>0.1){camera.fov=lerp(camera.fov,fovT,Math.min(1,dt*6));camera.updateProjectionMatrix();}}
  const p=(game.indoor&&!player.car)?Math.min(cam.pitch,0.5):cam.pitch,dx=Math.sin(cam.yaw)*Math.cos(p),dy=Math.sin(p),dz=Math.cos(cam.yaw)*Math.cos(p);
  let dd=dist;for(let s=1;s<=10;s++){const f=s/10*dist;if(pointInBuilding(tx+dx*f,ty+dy*f,tz+dz*f)){dd=Math.max(1.2,(s-1)/10*dist);break;}}
  camPos.set(tx+dx*dd,ty+dy*dd,tz+dz*dd);camPos.y=Math.max(camPos.y,groundY(camPos.x,camPos.z)+0.4);
  camera.position.lerp(camPos,Math.min(1,dt*(player.heli?6:player.car?9:(W.aimHeld?22:14))));
  if(cam.shake>0){cam.shake-=dt;const s=cam.shake;camera.position.x+=MR(-1,1)*s*0.5;camera.position.y+=MR(-1,1)*s*0.5;camera.position.z+=MR(-1,1)*s*0.5;}
  camTgt.set(tx,ty,tz);camera.lookAt(camTgt);
}

// ================= MAIN LOOP =================
function updatePeds(dt){
  if(game.panicT>0)game.panicT-=dt;
  for(const p of peds){const panic=game.panicT>0&&Math.hypot(p.x-game.panicX,p.z-game.panicZ)<70;p.update(dt,panic);}
}
function updateAudio(){
  if(!audio.ctx)return;const c=player.car;audio.engine(!!c&&game.state==='play',c?c.speed:0,c?c.input.thr:0);
  let lvl=0;if(game.stars>0){for(const car of cars)if(car.role==='police'){const d=Math.hypot(car.x-player.x,car.z-player.z);lvl=Math.max(lvl,1-d/140);}}audio.siren(Math.max(0,lvl));
}
function update(dt){
  game.time=(game.time+dt/45)%24;
  if(game.state==='play'){updatePlayer(dt);updateStadium(dt);const ind=(!player.car&&!player.heli&&!player.plane&&!player.chute&&!player.level)?interiorAt(player.x,player.z,player.y):null;if(ind!==game.indoor){game.indoor=ind;if(ind)setHint(ind.name,2);}}
  else if(game.state==='dead'){game.deadT-=dt;if(game.deadT<=0)respawn();if(player.state==='air'){if(airStep(player,dt)){player.state='down';}player.hm.g.position.set(player.x,player.y,player.z);player.hm.g.rotation.x=-player.spin;}}
  updateDoors(dt);updateRegion(dt);updateEconomy(dt);
  const steps=dt>0.026?2:1,sdt=dt/steps;
  for(const c of cars){
    if(c.burnt||c.onFire){c.input.thr=0;c.input.steer=0;c.input.brake=true;}
    else if(c.role==='traffic'||c.role==='policeIdle')aiTraffic(c,dt);
    else if(c.role==='police')policeAI(c,dt);
    else if(c.role==='empty'||c.role==='parked'){c.input.thr=0;c.input.steer=0;c.input.brake=true;c.input.hb=false;}
    for(let s=0;s<steps;s++)c.physics(sdt);
    if(c.slip>5&&Math.abs(c.speed)>5&&Math.random()<0.6)parts.emit('tire',c.x-Math.sin(c.h)*1.6,c.y+0.25,c.z-Math.cos(c.h)*1.6);
    if(c.health<30&&!c.burnt&&!c.onFire&&Math.random()<0.25)parts.emit('smoke',c.x+Math.sin(c.h)*1.8,c.y+1.0,c.z+Math.cos(c.h)*1.8);
  }
  collideCarsAll();for(const c of cars)c.sync();updateWheels(cars);
  if(player.car){player.x=player.car.x;player.z=player.car.z;player.y=player.car.y;}
  carHumanCollisions();updatePeds(dt);
  if(game.state!=='title'){updateWanted(dt);updateMission(dt);updatePickups(dt);updateWeapons(dt);updateArsenal(dt);updateTrio(dt);updateStory(dt);updateGarage(dt);}
  updateHelis(dt);updatePlanes(dt);
  if(game.state==='play'&&player.health<=0)wasted();
  updateFires(dt);spawnManager(dt);parts.update(dt);
  waterU.uTime.value+=dt;updateCamera(dt);updateSky();updateWeather(dt);updateGlow(nightF,cars,game.stars);updateEnv(game.time,nightF);updateAudio();
  if(game.state!=='title'){updateHUD(dt);updateExpansion(dt);minimapTick+=dt;if(minimapTick>=0.09){minimapTick=0;drawMinimap();}}
}
let last=now(),paused=false,minimapTick=0;
document.addEventListener('visibilitychange',()=>{paused=document.hidden;if(audio.ctx){if(paused)audio.ctx.suspend();else audio.ctx.resume();}last=now();});
let fpsT=0,fpsN=0,frameN=0,autoDelay=4;
function loop(){
  requestAnimationFrame(loop);const t=now(),raw=(t-last)/1000;let dt=Math.min(raw,0.05);last=t;if(paused||uiOpen())return;
  if(game.state==='play'&&autoQ&&raw<1){if(autoDelay>0)autoDelay-=raw;else{fpsT+=raw;fpsN++;if(fpsT>=3){const fps=fpsN/fpsT;fpsT=0;fpsN=0;if(fps<32&&qLevel>0){qLevel--;applyQuality();showToast('Grafik: '+QUALITY[qLevel].name,'#ffffff');autoDelay=3;}}}}
  if(TRIO.anim){trioAnim(Math.min(raw,0.05));renderer.render(scene,camera);return;}
  update(dt*timeScale());frameN++;if(isTouch&&(frameN&1)===0)sun.shadow.needsUpdate=true;renderer.render(scene,camera);fpRenderOverlay();
  projM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(projM);frustumReady=true;
}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);parts.updScale();resizeMM();});
