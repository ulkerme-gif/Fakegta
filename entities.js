'use strict';
// PALMERA BAY — insanlar, arabalar, parçacıklar, ses
// ================= HUMANS =================
const DARK=C(0x151515);
const SKIN=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0xffdbac,0x5c3a21];
const SHIRT=[0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xecf0f1,0xe67e22,0x1abc9c,0xff7eb6,0x34495e,0xd35400,0x16a085];
const PANTS=[0x2b3a55,0x3b3b3b,0x6b5b45,0x1f2a44,0x8a8a8a,0xc2b280,0x4a6741];
const SHOES=[0x222222,0xeeeeee,0x5a3a22,0xb03a2e];
const HAIR=[0x2a1c12,0x111111,0x6b4423,0xd6b370,0x888888,0xa0522d];
const PLAYER_COLORS={skin:0xb97a4f,shirt:0xd9541e,pants:0x27344d,shoes:0xf0f0f0,hair:0x1a1410,cap:0x1d2b3a};
const OUTFITS=[PLAYER_COLORS,{skin:0xb97a4f,shirt:0x2e86de,pants:0x2d2d2d,shoes:0xffffff,hair:0x1a1410,cap:null},{skin:0xb97a4f,shirt:0xf5f5f5,pants:0x3b5b8c,shoes:0x222222,hair:0x1a1410,cap:0xb03a2e},{skin:0xb97a4f,shirt:0x1e1e1e,pants:0x1e1e1e,shoes:0xd0d0d0,hair:0x1a1410,cap:null},{skin:0xb97a4f,shirt:0x27ae60,pants:0xc2b280,shoes:0x5a3a22,hair:0x1a1410,cap:0xf1c40f},{skin:0xb97a4f,shirt:0x8e44ad,pants:0x222222,shoes:0xeeeeee,hair:0x1a1410,cap:0x111111}];
let outfitIdx=0;try{outfitIdx=(parseInt(localStorage.getItem('palmera_outfit')||'0',10)||0)%OUTFITS.length;}catch(e){}
const COP_COLORS={skin:0xc68642,shirt:0x23395d,pants:0x1a1a2e,shoes:0x111111,hair:0x111111,cap:0x1a1a2e};
function humanGeoms(c){
  const sk=C(c.skin),sh=C(c.shirt),pa=C(c.pants),so=C(c.shoes);
  const b=new GB();b.box(-0.24,0.9,-0.14,0.24,1.5,0.14,sh);b.box(-0.08,1.5,-0.07,0.08,1.56,0.07,sk);b.box(-0.14,1.56,-0.14,0.14,1.84,0.14,sk);
  if(c.cap!=null){const cp=C(c.cap);b.box(-0.15,1.78,-0.15,0.15,1.9,0.15,cp);b.box(-0.13,1.78,0.12,0.13,1.82,0.32,cp);}
  else b.box(-0.15,1.76,-0.16,0.15,1.88,0.12,C(c.hair));
  b.box(-0.09,1.67,0.14,-0.04,1.72,0.155,DARK);b.box(0.04,1.67,0.14,0.09,1.72,0.155,DARK);
  const a=new GB();a.box(-0.07,-0.36,-0.07,0.07,0,0.07,sh);a.box(-0.06,-0.6,-0.06,0.06,-0.36,0.06,sk);
  const l=new GB();l.box(-0.09,-0.78,-0.09,0.09,0,0.09,pa);l.box(-0.1,-0.9,-0.1,0.1,-0.78,0.15,so);
  return {body:b.geometry(),arm:a.geometry(),leg:l.geometry()};
}
class Human{
  constructor(colors){
    const g=this.geo=humanGeoms(colors);this.g=new THREE.Group();this.g.rotation.order='YXZ';
    this.body=new THREE.Mesh(g.body,MAT.human);this.armL=new THREE.Mesh(g.arm,MAT.human);this.armR=new THREE.Mesh(g.arm,MAT.human);this.legL=new THREE.Mesh(g.leg,MAT.human);this.legR=new THREE.Mesh(g.leg,MAT.human);
    this.armL.position.set(-0.31,1.48,0);this.armR.position.set(0.31,1.48,0);this.legL.position.set(-0.12,0.9,0);this.legR.position.set(0.12,0.9,0);
    this.g.add(this.body,this.armL,this.armR,this.legL,this.legR);this.body.castShadow=this.legL.castShadow=this.legR.castShadow=true;this.phase=0;
  }
  animate(speed,dt){this.phase+=speed*dt*2.3;const a=Math.sin(this.phase)*Math.min(speed/4,1)*0.75;this.legL.rotation.x=a;this.legR.rotation.x=-a;this.armL.rotation.x=-a*0.8;this.armR.rotation.x=a*0.8;}
  pose(kind){ if(kind==='down'){this.legL.rotation.x=this.legR.rotation.x=0;this.armL.rotation.x=-2.6;this.armR.rotation.x=-2.6;} }
  dispose(){this.geo.body.dispose();this.geo.arm.dispose();this.geo.leg.dispose();}
}
function pathPoint(r,t){const w=r.x1-r.x0,d=r.z1-r.z0,P=2*(w+d);t=((t%P)+P)%P;if(t<w)return[r.x0+t,r.z0];t-=w;if(t<d)return[r.x1,r.z0+t];t-=d;if(t<w)return[r.x1-t,r.z1];t-=w;return[r.x0,r.z1-t];}
function perimRect(bi,bj){const r=blockRect(bi,bj);return{x0:r.x0+2,x1:r.x1-2,z0:r.z0+2,z1:r.z1-2};}
function nearestT(r,x,z){const w=r.x1-r.x0,d=r.z1-r.z0,cx=clamp(x,r.x0,r.x1),cz=clamp(z,r.z0,r.z1);const dN=Math.abs(cz-r.z0),dE=Math.abs(cx-r.x1),dS=Math.abs(cz-r.z1),dW=Math.abs(cx-r.x0),m=Math.min(dN,dE,dS,dW);
  if(m===dN)return cx-r.x0;if(m===dE)return w+(cz-r.z0);if(m===dS)return w+d+(r.x1-cx);return 2*w+d+(r.z1-cz);}
function blockAt(x,z){return[clamp(Math.floor((x-ORIGIN)/CELL),0,N-1),clamp(Math.floor((z-ORIGIN)/CELL),0,N-1)];}
function airStep(o,dt){o.vy-=22*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.spin+=dt*7;const k=Math.exp(-0.6*dt);o.vx*=k;o.vz*=k;pushOut(o,0.4);clampBounds(o);const gy=groundY(o.x,o.z);if(o.y<=gy&&o.vy<0){o.y=gy;return true;}return false;}

class Ped{
  constructor(colors){
    this.colors=colors||{skin:mpick(SKIN),shirt:mpick(SHIRT),pants:mpick(PANTS),shoes:mpick(SHOES),hair:mpick(HAIR),cap:Math.random()<0.2?mpick(SHIRT):null};
    this.hm=new Human(this.colors);scene.add(this.hm.g);
    this.x=0;this.z=0;this.y=0.25;this.vy=0;this.vx=0;this.vz=0;this.h=0;this.state='walk';this.t=0;this.dir=Math.random()<0.5?1:-1;this.speed=MR(1.2,1.7);this.timer=0;this.rect=null;this.spin=0;this.cur=0;this.fx=0;this.fz=0;this.health=50;this.gun=null;this.shootT=MR(0.5,1.5);this.hostile=false;this.isCop=false;this.keep=false;this.aimPose=false;
  }
  moveToward(tx,tz,sp,dt){const dx=tx-this.x,dz=tz-this.z,d=Math.hypot(dx,dz);if(d<0.02){this.cur=0;this.vx=this.vz=0;return;}const s=Math.min(sp*dt,d);this.x+=dx/d*s;this.z+=dz/d*s;this.vx=dx/d*sp;this.vz=dz/d*sp;this.h+=angDiff(this.h,Math.atan2(dx,dz))*Math.min(1,dt*10);this.cur=sp;}
  flee(fx,fz,t){this.state='flee';this.fx=fx;this.fz=fz;this.timer=t;}
  update(dt,panic){
    switch(this.state){
      case 'walk':{const [px,pz]=pathPoint(this.rect,this.t);const d=Math.hypot(px-this.x,pz-this.z);const sp=this.speed*(panic?2.8:1);
        if(d<1.0){this.t+=this.dir*sp*dt;const [qx,qz]=pathPoint(this.rect,this.t+this.dir*1.2);this.moveToward(qx,qz,sp,dt);}else this.moveToward(px,pz,sp,dt);break;}
      case 'flee':{this.timer-=dt;const dx=this.x-this.fx,dz=this.z-this.fz,l=Math.hypot(dx,dz)||1;this.moveToward(this.x+dx/l*3,this.z+dz/l*3,5.2,dt);pushOut(this,0.4);clampBounds(this);
        if(this.timer<=0){const [bi,bj]=blockAt(this.x,this.z);this.rect=perimRect(bi,bj);this.t=nearestT(this.rect,this.x,this.z);this.state='walk';}break;}
      case 'air':{if(airStep(this,dt)){if(this.health<=0){this.state='dead';this.timer=25;}else{this.state='down';this.timer=3.2;}}break;}
      case 'dead':{this.cur=0;this.timer-=dt;break;}
      case 'hostile':{npcHostile(this,dt);break;}
      case 'down':{this.cur=0;this.timer-=dt;if(this.timer<=0){this.state='getup';this.timer=0.5;}break;}
      case 'getup':{this.timer-=dt;if(this.timer<=0){if(this.hostile)this.state='hostile';else if(this.isCop&&game.stars>0)this.state='chase';else this.flee(player.x,player.z,6);}break;}
      case 'chase':{if(game.stars===0||game.state!=='play'){const [bi,bj]=blockAt(this.x,this.z);this.rect=perimRect(bi,bj);this.t=nearestT(this.rect,this.x,this.z);this.state='walk';break;}
        if(game.stars>=2&&npcShootAt(this,dt,18)){pushOut(this,0.4);break;}
        const tx=player.x,tz=player.z,d=Math.hypot(tx-this.x,tz-this.z);if(d>1.1)this.moveToward(tx,tz,6.3,dt);else{this.cur=0;this.vx=this.vz=0;this.h+=angDiff(this.h,Math.atan2(tx-this.x,tz-this.z))*Math.min(1,dt*10);}
        pushOut(this,0.4);clampBounds(this);break;}
    }
    if(this.state==='walk'||this.state==='flee'||this.state==='chase'||this.state==='hostile')this.y=lerp(this.y,groundY(this.x,this.z),Math.min(1,dt*15));
    const g=this.hm.g;g.position.set(this.x,this.y+((this.state==='down'||this.state==='dead')?0.16:0),this.z);g.rotation.y=this.h;
    if(this.state==='air')g.rotation.x=-this.spin;else if(this.state==='down'||this.state==='dead'){g.rotation.x=-Math.PI/2;this.hm.pose('down');}else if(this.state==='getup')g.rotation.x=-Math.PI/2*(this.timer/0.5);else g.rotation.x=0;
    if(this.state==='walk'||this.state==='flee'||this.state==='chase'||this.state==='hostile')this.hm.animate(this.cur,dt);
    if(this.aimPose){this.hm.armR.rotation.x=-1.5;this.aimPose=false;}
  }
  remove(){scene.remove(this.hm.g);this.hm.dispose();}
}

// ================= CARS =================
const GLASS=C(0x1d2733),TRIMC=C(0x2a2a2d),HEADL=C(0xfff3c4),TAILL=C(0xc8141e),PLATE=C(0xeeeeea),WHITE=C(0xffffff),BLACKV=C(0x0d0d0f),RUBBER=C(0x1c1c1e);
const CAR_T={sport:{max:47,acc:21},suv:{max:34,acc:14},sedan:{max:31,acc:13},taxi:{max:31,acc:13},coupe:{max:39,acc:17},pickup:{max:28,acc:12},van:{max:25,acc:10},police:{max:37,acc:16}};
const CAR_COLORS=[0xb8322a,0x24384f,0xe8eaea,0x7b8287,0x17907a,0xd2601e,0x6f3e8c,0x2f7d43,0x2c2c30,0x4f7fae,0xa57d52,0x9b1b30,0xdcd0b0];
const carGeoCache={};
function cabin(b,t,y0,y1,bx,bz0,bz1,tx,tz0,tz1,roofCol){
  t.quad([-bx,y0,bz1],[bx,y0,bz1],[tx,y1,tz1],[-tx,y1,tz1],GLASS);
  t.quad([bx,y0,bz0],[-bx,y0,bz0],[-tx,y1,tz0],[tx,y1,tz0],GLASS);
  t.quad([bx,y0,bz1],[bx,y0,bz0],[tx,y1,tz0],[tx,y1,tz1],GLASS);
  t.quad([-bx,y0,bz0],[-bx,y0,bz1],[-tx,y1,tz1],[-tx,y1,tz0],GLASS);
  b.quad([-tx,y1,tz1],[tx,y1,tz1],[tx,y1,tz0],[-tx,y1,tz0],roofCol);
}
function carGeoms(type){
  if(carGeoCache[type])return carGeoCache[type];
  const b=new GB(),t=new GB();let wr=0.38,wz=1.35,wx=0.86;
  if(type==='sedan'||type==='taxi'||type==='police'){
    if(type==='police'){b.box(-0.95,0.32,0.85,0.95,0.95,2.2,BLACKV);b.box(-0.95,0.32,-1.25,0.95,0.95,0.85,WHITE);b.box(-0.95,0.32,-2.2,0.95,0.95,-1.25,BLACKV);}
    else b.box(-0.95,0.32,-2.2,0.95,0.95,2.2,WHITE);
    cabin(b,t,0.95,1.55,0.88,-1.25,0.85,0.74,-0.95,0.35,type==='police'?BLACKV:WHITE);
    if(type==='taxi')t.box(-0.28,1.55,-0.45,0.28,1.78,-0.15,C(0xfff7cc));
  } else if(type==='coupe'){
    b.box(-0.95,0.28,-2.1,0.95,0.82,2.1,WHITE);cabin(b,t,0.82,1.22,0.86,-0.95,0.55,0.7,-0.6,0.1,WHITE);
    t.box(-0.9,1.0,-2.12,0.9,1.06,-1.85,TRIMC);t.box(-0.7,0.82,-2.0,-0.6,1.0,-1.9,TRIMC);t.box(0.6,0.82,-2.0,0.7,1.0,-1.9,TRIMC);wr=0.36;wz=1.3;
  } else if(type==='pickup'){
    b.box(-1.0,0.35,-2.4,1.0,1.0,2.4,WHITE);cabin(b,t,1.0,1.75,0.92,-0.35,1.15,0.85,-0.25,0.55,WHITE);
    b.box(-1.0,1.0,-2.4,-0.86,1.32,-0.4,WHITE);b.box(0.86,1.0,-2.4,1.0,1.32,-0.4,WHITE);b.box(-1.0,1.0,-2.4,1.0,1.32,-2.26,WHITE);
    flatQ(t,-0.86,-2.26,0.86,-0.4,1.01,TRIMC);wr=0.42;wz=1.55;wx=0.9;
  } else if(type==='sport'){
    b.box(-1.0,0.25,-2.3,1.0,0.72,2.3,WHITE);cabin(b,t,0.72,1.12,0.93,-1.05,0.75,0.72,-0.72,0.15,WHITE);
    t.box(-0.95,0.98,-2.34,0.95,1.04,-2.06,TRIMC);t.box(-0.72,0.72,-2.2,-0.62,0.98,-2.1,TRIMC);t.box(0.62,0.72,-2.2,0.72,0.98,-2.1,TRIMC);
    t.box(1.0,0.36,-1.3,1.03,0.6,-0.4,TRIMC);t.box(-1.03,0.36,-1.3,-1.0,0.6,-0.4,TRIMC);wr=0.37;wz=1.42;wx=0.9;
  } else if(type==='suv'){
    b.box(-1.0,0.45,-2.3,1.0,1.22,2.3,WHITE);cabin(b,t,1.22,1.95,0.96,-2.05,0.95,0.9,-1.95,0.35,WHITE);
    t.box(-0.82,1.95,-1.7,-0.72,2.04,0.2,TRIMC);t.box(0.72,1.95,-1.7,0.82,2.04,0.2,TRIMC);wr=0.47;wz=1.45;wx=0.93;
  } else if(type==='van'){
    b.box(-1.0,0.35,-2.35,1.0,2.1,1.45,WHITE);b.box(-1.0,0.35,1.45,1.0,1.1,2.35,WHITE);
    t.quad([-0.9,1.15,1.46],[0.9,1.15,1.46],[0.9,1.95,1.46],[-0.9,1.95,1.46],GLASS);
    t.quad([1.01,1.35,1.2],[1.01,1.35,-1.9],[1.01,1.85,-1.9],[1.01,1.85,1.2],GLASS);t.quad([-1.01,1.35,-1.9],[-1.01,1.35,1.2],[-1.01,1.85,1.2],[-1.01,1.85,-1.9],GLASS);
    wr=0.4;wz=1.5;wx=0.9;
  }
  const L=type==='pickup'?2.4:type==='van'?2.35:type==='coupe'?2.1:(type==='sport'||type==='suv')?2.3:2.2;
  t.box(-0.98,0.28,L-0.06,0.98,0.52,L+0.1,TRIMC);t.box(-0.98,0.28,-L-0.1,0.98,0.52,-L+0.06,TRIMC);
  const ly=type==='van'||type==='suv'?0.88:(type==='coupe'||type==='sport'?0.52:0.68);
  t.box(0.5,ly,L-0.02,0.86,ly+0.14,L+0.04,HEADL);t.box(-0.86,ly,L-0.02,-0.5,ly+0.14,L+0.04,HEADL);
  t.box(0.55,ly,-L-0.04,0.88,ly+0.14,-L+0.02,TAILL);t.box(-0.88,ly,-L-0.04,-0.55,ly+0.14,-L+0.02,TAILL);
  t.box(-0.3,0.32,L+0.1,0.3,0.46,L+0.13,PLATE);t.box(-0.3,0.55,-L-0.06,0.3,0.69,-L-0.03,PLATE);
  t.box(-0.42,ly-0.02,L-0.02,0.42,ly+0.12,L+0.03,C(0x15161a));
  const my=type==='van'||type==='suv'?1.3:(type==='coupe'||type==='sport'?0.85:1.05),mz=type==='van'?1.3:type==='pickup'?1.0:0.75;
  t.box(0.95,my,mz,1.12,my+0.16,mz+0.12,TRIMC);t.box(-1.12,my,mz,-0.95,my+0.16,mz+0.12,TRIMC);
  const wg=new THREE.CylinderGeometry(wr,wr,0.3,12);wg.rotateZ(Math.PI/2);
  t.addGeom(wg,wx,wr,-wz,RUBBER);t.addGeom(wg,-wx,wr,-wz,RUBBER);
  return carGeoCache[type]={body:b.geometry(),trim:t.geometry(),wheel:wg,wr,wz,wx,L};
}
let carSeq=0;const TP={x:0,z:0};
class Car{
  constructor(type,color){
    this.id=++carSeq;this.type=type;this.T=CAR_T[type];const g=this.geo=carGeoms(type);
    this.mat=new THREE.MeshLambertMaterial({vertexColors:true,color:type==='police'?0xffffff:type==='taxi'?0xf2c12e:(color??mpick(CAR_COLORS))});
    this.group=new THREE.Group();this.body=new THREE.Mesh(g.body,this.mat);this.trim=new THREE.Mesh(g.trim,MAT.trim);
    this.fl=new THREE.Mesh(g.wheel,MAT.wheel);this.fr=new THREE.Mesh(g.wheel,MAT.wheel);this.fl.position.set(g.wx,g.wr,g.wz);this.fr.position.set(-g.wx,g.wr,g.wz);
    this.group.add(this.body,this.trim,this.fl,this.fr);this.body.castShadow=this.trim.castShadow=true;
    if(type==='police'){const lb=new THREE.BoxGeometry(0.55,0.16,0.3);const a=new THREE.Mesh(lb,MAT.sirenR),c=new THREE.Mesh(lb,MAT.sirenB);a.position.set(-0.32,1.63,-0.3);c.position.set(0.32,1.63,-0.3);this.group.add(a,c);}
    this.x=0;this.z=0;this.y=0;this.h=0;this.vx=0;this.vz=0;this.steerAng=0;this.health=100;this.role='traffic';this.ai=null;
    this.owned=false;this.keep=false;this.input={thr:0,steer:0,hb:false,brake:false};this.onFire=false;this.fireT=0;this.burnt=false;this.slip=0;this.stunT=0;
    scene.add(this.group);
  }
  get speed(){return this.vx*Math.sin(this.h)+this.vz*Math.cos(this.h);}
  place(x,z,h){this.x=x;this.z=z;this.h=h;this.y=groundY(x,z);this.vx=this.vz=0;this.sync();}
  sync(){const g=this.group;g.position.set(this.x,this.y,this.z);g.rotation.y=this.h;this.fl.rotation.y=this.fr.rotation.y=this.steerAng;g.rotation.z=clamp(this.steerAng*this.speed*0.01,-0.06,0.06);}
  remove(){scene.remove(this.group);this.mat.dispose();}
  physics(dt){
    const T=this.T,inp=this.input;let fx=Math.sin(this.h),fz=Math.cos(this.h);
    let fwd=this.vx*fx+this.vz*fz,lx=this.vx-fx*fwd,lz=this.vz-fz*fwd;
    const thr=this.burnt?0:inp.thr;
    if(inp.brake||this.burnt){fwd-=Math.sign(fwd)*Math.min(Math.abs(fwd),18*dt);}
    else if(thr>0.05){if(fwd<-0.5)fwd+=30*thr*dt;else fwd+=T.acc*thr*dt*(1-Math.max(0,fwd)/T.max);}
    else if(thr<-0.05){if(fwd>0.5)fwd-=30*(-thr)*dt;else fwd=Math.max(fwd-T.acc*0.6*(-thr)*dt,-9);}
    else{const r=3.5*dt;fwd=Math.abs(fwd)<=r?0:fwd-Math.sign(fwd)*r;}
    if(inp.hb)fwd-=Math.sign(fwd)*Math.min(Math.abs(fwd),7*dt);
    const sf=Math.min(Math.abs(fwd)/T.max,1),maxSt=0.62*(1-0.58*sf);
    this.steerAng+=(-(this.burnt?0:inp.steer)*maxSt-this.steerAng)*Math.min(1,dt*8);
    let turn=fwd/2.7*Math.tan(this.steerAng);if(inp.hb)turn*=1.4;this.h+=turn*dt;
    const grip=inp.hb?1.5:9,k=Math.exp(-grip*dt);lx*=k;lz*=k;this.slip=Math.hypot(lx,lz);
    fx=Math.sin(this.h);fz=Math.cos(this.h);this.vx=fx*fwd+lx;this.vz=fz*fwd+lz;
    if(this.x<SHORE+1&&!onPier(this.x,this.z)){const w=Math.exp(-3*dt);this.vx*=w;this.vz*=w;}
    this.x+=this.vx*dt;this.z+=this.vz*dt;
    const xmin=onPier(this.x,this.z)?-557:XMIN;
    if(this.x<xmin){this.x=xmin;if(this.vx<0)this.vx*=-0.3;}if(this.x>XMAX){this.x=XMAX;if(this.vx>0)this.vx*=-0.3;}
    if(this.z<ZMIN){this.z=ZMIN;if(this.vz<0)this.vz*=-0.3;}if(this.z>ZMAX){this.z=ZMAX;if(this.vz>0)this.vz*=-0.3;}
    this.collideStatics();
    this.y+=(groundY(this.x,this.z)-this.y)*Math.min(1,dt*12);
  }
  collideStatics(){
    const fx=Math.sin(this.h),fz=Math.cos(this.h),off=this.geo.L-0.95;let nx=0,nz=0,hit=false;
    for(let k=-1;k<=1;k++){const o=k*off;TP.x=this.x+fx*o;TP.z=this.z+fz*o;const sx=TP.x,sz=TP.z;if(pushOut(TP,1.0)){this.x+=TP.x-sx;this.z+=TP.z-sz;nx+=PO.nx;nz+=PO.nz;hit=true;}}
    if(hit){const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;const vn=this.vx*nx+this.vz*nz;if(vn<0){this.vx-=1.3*vn*nx;this.vz-=1.3*vn*nz;this.onImpact(-vn,this.x-nx*1.4,this.z-nz*1.4);}}
  }
  onImpact(s,px,pz){
    if(s>4)parts.emit('spark',px,this.y+0.7,pz,Math.min(10,Math.floor(s/2)));
    if(s>7)this.health-=(s-7)*2.6;
    if(this.role==='traffic'&&s>6)this.stunT=1.5;
    const d=Math.hypot(this.x-player.x,this.z-player.z);if(s>3&&d<60)audio.impact(Math.min(1,s/20)*(1-d/60));
  }
}

// ================= PARTICLES =================
class Particles{
  constructor(max){
    this.max=max;this.next=0;const A=n=>new Float32Array(n);
    this.pos=A(max*3);this.col=A(max*3);this.size=A(max);this.alpha=A(max);this.vel=A(max*3);this.life=A(max);this.ml=A(max);this.grow=A(max);this.grav=A(max);this.a0=A(max);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.pos,3));g.setAttribute('pcol',new THREE.BufferAttribute(this.col,3));g.setAttribute('size',new THREE.BufferAttribute(this.size,1));g.setAttribute('alpha',new THREE.BufferAttribute(this.alpha,1));
    this.geo=g;this.mat=new THREE.ShaderMaterial({uniforms:{scale:{value:1}},transparent:true,depthWrite:false,
      vertexShader:`attribute float size;attribute float alpha;attribute vec3 pcol;varying float vA;varying vec3 vC;uniform float scale;void main(){vA=alpha;vC=pcol;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=size*scale/max(-mv.z,0.1);gl_Position=projectionMatrix*mv;}`,
      fragmentShader:`varying float vA;varying vec3 vC;void main(){vec2 c=gl_PointCoord-0.5;float a=smoothstep(0.5,0.12,length(c))*vA;if(a<0.01)discard;gl_FragColor=vec4(vC,a);
#include <colorspace_fragment>
}`});
    this.points=new THREE.Points(g,this.mat);this.points.frustumCulled=false;scene.add(this.points);this.updScale();
  }
  updScale(){this.mat.uniforms.scale.value=innerHeight*renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));}
  spawn(x,y,z,vx,vy,vz,r,g,b,size,grow,life,grav,a0){const i=this.next;this.next=(i+1)%this.max;
    this.pos[i*3]=x;this.pos[i*3+1]=y;this.pos[i*3+2]=z;this.vel[i*3]=vx;this.vel[i*3+1]=vy;this.vel[i*3+2]=vz;this.col[i*3]=r;this.col[i*3+1]=g;this.col[i*3+2]=b;
    this.size[i]=size;this.grow[i]=grow;this.life[i]=life;this.ml[i]=life;this.grav[i]=grav;this.a0[i]=a0;this.alpha[i]=a0;}
  emit(type,x,y,z,n=1){
    for(let k=0;k<n;k++){
      if(type==='smoke'){const v=MR(0.18,0.32);this.spawn(x,y,z,MR(-0.4,0.4),MR(1.2,2),MR(-0.4,0.4),v,v,v,MR(1,1.6),2.2,MR(1.8,2.6),-0.2,0.5);}
      else if(type==='dsmoke'){const v=MR(0.05,0.12);this.spawn(x,y,z,MR(-1.5,1.5),MR(1.5,4),MR(-1.5,1.5),v,v,v,MR(2.5,4),3,MR(2.5,3.5),-0.3,0.7);}
      else if(type==='fire'){this.spawn(x,y,z,MR(-0.5,0.5),MR(2,3.5),MR(-0.5,0.5),1,MR(0.35,0.6),0.08,MR(0.9,1.5),0.6,MR(0.4,0.7),0,0.9);}
      else if(type==='bfire'){this.spawn(x,y,z,MR(-8,8),MR(2,9),MR(-8,8),1,MR(0.4,0.75),0.1,MR(2,3.5),1,MR(0.5,0.9),4,1);}
      else if(type==='mflash'){this.spawn(x,y,z,0,0,0,1,0.85,0.45,1.1,3,0.06,0,1);}
      else if(type==='flash'){this.spawn(x,y,z,0,0,0,1,0.85,0.55,14,20,0.25,0,1);}
      else if(type==='spark'){this.spawn(x,y,z,MR(-5,5),MR(1,5),MR(-5,5),1,0.8,0.35,0.25,0,MR(0.25,0.45),14,1);}
      else if(type==='tire'){this.spawn(x+MR(-0.5,0.5),y,z+MR(-0.5,0.5),MR(-0.3,0.3),MR(0.3,0.8),MR(-0.3,0.3),0.75,0.75,0.75,0.9,2.2,MR(0.8,1.2),0,0.35);}
      else if(type==='dust'){this.spawn(x+MR(-0.4,0.4),y,z+MR(-0.4,0.4),MR(-0.5,0.5),MR(0.5,1),MR(-0.5,0.5),0.6,0.52,0.4,0.6,1.5,0.7,0,0.4);}
    }
  }
  update(dt){
    for(let i=0;i<this.max;i++){if(this.life[i]<=0)continue;this.life[i]-=dt;if(this.life[i]<=0){this.alpha[i]=0;this.size[i]=0;continue;}
      const t=1-this.life[i]/this.ml[i];this.vel[i*3+1]-=this.grav[i]*dt;this.pos[i*3]+=this.vel[i*3]*dt;this.pos[i*3+1]+=this.vel[i*3+1]*dt;this.pos[i*3+2]+=this.vel[i*3+2]*dt;
      this.size[i]+=this.grow[i]*dt;this.alpha[i]=this.a0[i]*(1-t)*(t<0.1?t*10:1);}
    const a=this.geo.attributes;a.position.needsUpdate=a.size.needsUpdate=a.alpha.needsUpdate=a.pcol.needsUpdate=true;
  }
}
const parts=new Particles(isTouch?300:500);

// ================= AUDIO =================
const audio={ctx:null,on:true,
  init(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC||this.ctx)return;const c=this.ctx=new AC();this.master=c.createGain();this.master.gain.value=0.5;this.master.connect(c.destination);
    this.e1=c.createOscillator();this.e1.type='sawtooth';this.e2=c.createOscillator();this.e2.type='square';this.ef=c.createBiquadFilter();this.ef.type='lowpass';this.ef.frequency.value=600;this.eg=c.createGain();this.eg.gain.value=0;
    this.e1.connect(this.ef);this.e2.connect(this.ef);this.ef.connect(this.eg);this.eg.connect(this.master);this.e1.start();this.e2.start();
    this.s1=c.createOscillator();this.s1.type='triangle';this.sg=c.createGain();this.sg.gain.value=0;this.s1.connect(this.sg);this.sg.connect(this.master);this.s1.start();
    const len=c.sampleRate;const buf=c.createBuffer(1,len,c.sampleRate);const d=buf.getChannelData(0);for(let i=0;i<len;i++)d[i]=Math.random()*2-1;this.noise=buf;},
  resume(){if(this.ctx&&this.ctx.state!=='running')this.ctx.resume();},
  engine(on,sp,thr){if(!this.ctx)return;const t=this.ctx.currentTime,f=38+Math.abs(sp)*3.4+Math.max(0,thr)*14;this.e1.frequency.setTargetAtTime(f,t,0.06);this.e2.frequency.setTargetAtTime(f*0.5,t,0.06);this.ef.frequency.setTargetAtTime(450+Math.abs(sp)*25+Math.max(0,thr)*300,t,0.1);this.eg.gain.setTargetAtTime(on&&this.on?0.08+Math.max(0,thr)*0.05:0,t,0.12);},
  siren(level){if(!this.ctx)return;const t=this.ctx.currentTime,ph=(now()/1000)%2,f=ph<1?700+ph*500:1200-(ph-1)*500;this.s1.frequency.setTargetAtTime(f,t,0.05);this.sg.gain.setTargetAtTime(this.on?level*0.05:0,t,0.2);},
  noiseBurst(dur,vol,freq){if(!this.ctx||!this.on||vol<0.005)return;const c=this.ctx,src=c.createBufferSource();src.buffer=this.noise;const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;const g=c.createGain(),t=c.currentTime;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);src.connect(f);f.connect(g);g.connect(this.master);src.start(t);src.stop(t+dur+0.05);},
  tone(freq,dur,type='square',vol=0.1,when=0){if(!this.ctx||!this.on)return;const c=this.ctx,t=c.currentTime+when,o=c.createOscillator();o.type=type;o.frequency.value=freq;const g=c.createGain();g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+dur+0.05);},
  impact(s){this.noiseBurst(0.25,0.3*s+0.03,900);},thud(){this.noiseBurst(0.18,0.3,500);},
  boom(v=1){this.noiseBurst(1.4,0.9*v,380);this.tone(55,0.8,'sine',0.4*v);},
  horn(v=0.1){this.tone(415,0.35,'square',v);this.tone(330,0.35,'square',v*0.8);},
  pickup(){this.tone(880,0.08,'square',0.07);this.tone(1320,0.12,'square',0.07,0.07);},
  success(){[523,659,784,1046].forEach((f,i)=>this.tone(f,0.18,'square',0.07,i*0.11));},
  fail(){[392,330,262].forEach((f,i)=>this.tone(f,0.25,'sawtooth',0.06,i*0.16));},
  gun(kind,v=1){if(!this.ctx||!this.on||v<0.03)return;if(kind==='shotgun'){this.noiseBurst(0.28,0.55*v,1400);this.tone(70,0.16,'square',0.14*v);}else if(kind==='rifle'){this.noiseBurst(0.14,0.42*v,2400);this.tone(110,0.08,'square',0.1*v);}else if(kind==='smg'){this.noiseBurst(0.08,0.3*v,2800);this.tone(140,0.05,'square',0.07*v);}else{this.noiseBurst(0.12,0.36*v,2600);this.tone(120,0.07,'square',0.09*v);}},
  beep(){this.tone(1200,0.1,'square',0.06);},door(){this.noiseBurst(0.08,0.2,1500);}
};
