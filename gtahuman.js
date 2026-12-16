'use strict';
// PALMERA V — iskeletli 3B insanlar (STRIKE OPS modelleri + IK ile silah tutma). Eski Human sınıfıyla aynı arayüz.
const GH_BONES=['root','spine','headB','armL','elbowL','armR','elbowR','legL','kneeL','legR','kneeR'];
// oyundaki silah anahtarı -> STRIKE OPS model anahtarı
const GUN_MODEL={pistol:'glock',heavy:'deagle',smg:'mp9',shotgun:'xm1014',rifle:'ak47',carbine:'m4a4',sniper:'awp',knife:'knife',grenade:'he'};
let ghClock=now();
class GHuman{
  constructor(key,opts={}){
    const L=ASSET.chars[key];this.isGLB=true;this.key=key;this.npc=!!opts.npc;
    this.g=new THREE.Group();this.g.rotation.order='YXZ';
    this.pivot=new THREE.Group();this.g.add(this.pivot);
    const model=ADDONS.SkeletonUtils.clone(L.gltf.scene);
    model.scale.setScalar(L.fit.scale*(opts.scale||1));model.rotation.y=L.fit.rotY+Math.PI;
    if(opts.tint){model.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.setHex(opts.tint);}});this.ownMat=true;}
    this.pivot.add(model);this.model=model;
    this.rig=new RIG.CharRig(model,L.gltf.animations||[],L.cfg);this.pivot.add(this.rig.anchor);
    for(const n of GH_BONES)this[n]=new THREE.Object3D();
    this.root.position.y=0.95;
    const b=new THREE.Mesh(BLOB_GEO,BLOB_MAT);b.scale.set(0.9,1,0.9);b.position.y=0.03;this.g.add(b);
    this.st={speed:0,vx:0,vz:0,yaw:0,pitch:0,crouch:0,onGround:true,dead:false,shotAge:9,reloading:false};
    this.gunId=null;this.guns={};this.last=now();this.hidden=false;this.aimPitch=0;
  }
  // görünürlük kesimi (NPC'ler): ekranda değilse güncelleme yapma
  _cull(){
    if(!this.npc)return false;const p=this.g.position,d=Math.hypot(p.x-camera.position.x,p.z-camera.position.z);
    const off=d>140||(d>6&&!inView(p.x,p.y+1,p.z,1.6));if(off!==this.hidden){this.hidden=off;this.model.visible=!off;}return off;
  }
  _upd(dt){
    if(this._cull())return;
    const st=this.st;st.yaw=this.g.rotation.y+Math.PI;
    this.rig.update(Math.min(dt,0.05),this.pivot,st);
  }
  _dt(){const t=now(),d=(t-this.last)/1000;this.last=t;return Math.min(Math.max(d,0),0.1);}
  animate(speed,dt){
    const st=this.st,h=this.g.rotation.y;st.speed=speed;st.vx=Math.sin(h)*speed;st.vz=Math.cos(h)*speed;
    if(st.dead){st.dead=false;this.pivot.rotation.x=0;}
    st.onGround=this.onGround!==false;st.pitch=this.aimPitch||0;this.last=now();this._upd(dt);
  }
  // dışarıdan hız vektörü verilerek (yan/geri yürüme) güncelleme
  move(vx,vz,dt){const st=this.st;st.vx=vx;st.vz=vz;st.speed=Math.hypot(vx,vz);if(st.dead){st.dead=false;this.pivot.rotation.x=0;}st.onGround=this.onGround!==false;st.pitch=this.aimPitch||0;this.last=now();this._upd(dt);}
  pose(kind){
    if(kind==='down'){const dt=this._dt();this.st.dead=true;this.st.speed=0;this.pivot.rotation.x=Math.PI/2;this.pivot.position.y=-0.16;this._upd(dt);}
    else if(kind==='stand'){this.st.dead=false;this.pivot.rotation.x=0;this.pivot.position.y=0;}
  }
  idle(dt){this.st.speed=0;this.st.vx=this.st.vz=0;if(this.st.dead){this.st.dead=false;this.pivot.rotation.x=0;this.pivot.position.y=0;}this._upd(dt??this._dt());}
  setGun(k){
    const id=k?GUN_MODEL[k]||null:null;if(id===this.gunId)return;this.gunId=id;
    if(!id||!ASSET.weapons[id]){this.rig.setWeapon(null);return;}
    let w=this.guns[id];
    if(!w){const raw=ASSET.buildWeapon(id);const r=raw.userData.hands.r||[0,0,0];raw.position.set(-r[0],-r[1],-r[2]);
      w=new THREE.Group();w.add(raw);w.userData.hands=raw.userData.hands;w.userData.muzzle=raw.userData.muzzle;
      if(this.npc)raw.traverse(o=>{if(o.isMesh)o.castShadow=false;});this.guns[id]=w;}
    this.rig.setWeapon(w,RIG.gripKind(id));
  }
  muzzleWorld(out){const m=this.rig.muzzle;if(!m||!this.rig.gun)return null;return m.getWorldPosition(out||new THREE.Vector3());}
  dispose(){
    this.rig.mixer.stopAllAction();this.rig.mixer.uncacheRoot(this.model);
    if(this.g.parent)this.g.parent.remove(this.g);
    if(this.ownMat)this.model.traverse(o=>{if(o.isMesh)o.material.dispose();});
  }
}
function makeHuman(colors,glbKey,opts){return (glbKey&&ASSET.chars[glbKey])?new GHuman(glbKey,opts):new Human(colors);}
