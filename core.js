'use strict';
// PALMERA BAY — çekirdek: kurulum, şehir düzeni, çarpışma, geometri, dokular
// ================= SETUP =================
const isTouch = (navigator.maxTouchPoints || 0) > 0 || ('ontouchstart' in window);
const Q = isTouch ? { traffic: 9, peds: 9, parked: 6, shadow: 1024, dpr: 1.0, police: 4 }
                  : { traffic: 16, peds: 20, parked: 9, shadow: 2048, dpr: 1.5, police: 5 };

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const rand = mulberry32(20261210);
const R = (a,b)=>a+(b-a)*rand();
const RI = (a,b)=>Math.floor(a+(b-a+1)*rand());
const pick = a=>a[Math.floor(rand()*a.length)];
const MR = (a,b)=>a+(b-a)*Math.random();
const MRI = (a,b)=>Math.floor(a+(b-a+1)*Math.random());
const mpick = a=>a[Math.floor(Math.random()*a.length)];
const clamp = (v,a,b)=>v<a?a:v>b?b:v;
const lerp = (a,b,t)=>a+(b-a)*t;
function angDiff(a,b){let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;}
const C = h=>new THREE.Color(h);
const now = ()=>performance.now();

const renderer = new THREE.WebGLRenderer({ antialias: !isTouch, powerPreference: 'high-performance' });
renderer.domElement.id = 'game';
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, Q.dpr));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.body.prepend(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xffc98f, 150, 640);
const camera = new THREE.PerspectiveCamera(62, innerWidth/innerHeight, 0.4, 1700);
const frustum = new THREE.Frustum(), projM = new THREE.Matrix4(), tmpSphere = new THREE.Sphere();
let frustumReady = false;
function inView(x,y,z,r){ if(!frustumReady) return false; tmpSphere.center.set(x,y,z); tmpSphere.radius=r; return frustum.intersectsSphere(tmpSphere); }

// ================= CITY LAYOUT =================
const CELL=72, ROAD=16, HALF=8, N=10, ORIGIN=-360, LANE=4;
const roadC = i=>ORIGIN+i*CELL;
const CITY_MIN = ORIGIN-HALF, CITY_MAX = ORIGIN+N*CELL+HALF;
const SHORE=-443, PIER_Z=40;
const XMIN=-452, XMAX=392, ZMIN=-392, ZMAX=392;
function onPier(x,z){ return x<-424 && x>-562 && Math.abs(z-PIER_Z)<3.0; }
function sandY(x){ if(x>-430) return -0.1*((CITY_MIN-x)/62); return -0.1-((-430-x)/40)*1.1; }
function groundY(x,z){
  if(onPier(x,z)) return x>-437 ? lerp(sandY(x),0.85,clamp((-425-x)/12,0,1)) : 0.85;
  if(x<CITY_MIN) return sandY(x);
  const lx=x-ORIGIN, lz=z-ORIGIN;
  if(lx<=0||lz<=0||lx>=N*CELL||lz>=N*CELL) return 0;
  const mx=lx%CELL, mz=lz%CELL;
  return (mx>HALF&&mx<CELL-HALF&&mz>HALF&&mz<CELL-HALF)?0.25:0;
}
function blockRect(bi,bj){ return {x0:roadC(bi)+HALF,x1:roadC(bi+1)-HALF,z0:roadC(bj)+HALF,z1:roadC(bj+1)-HALF}; }
function district(bi,bj){
  if(bi===3&&bj===3) return 'park';
  if(bi===8&&bj===5) return 'police';
  if(bi===2&&bj===7) return 'hospital';
  if(bi===0) return 'beach';
  if(bi>=4&&bi<=7&&bj>=3&&bj<=6) return 'downtown';
  if(bj<=1) return 'industrial';
  if(bj>=7) return 'residential';
  return 'mixed';
}
function sidewalkPoint(bi,bj,side,f){
  const r=blockRect(bi,bj);
  if(side==='W') return {x:r.x0+2,z:lerp(r.z0+4,r.z1-4,f),face:-Math.PI/2};
  if(side==='E') return {x:r.x1-2,z:lerp(r.z0+4,r.z1-4,f),face:Math.PI/2};
  if(side==='N') return {x:lerp(r.x0+4,r.x1-4,f),z:r.z0+2,face:Math.PI};
  return {x:lerp(r.x0+4,r.x1-4,f),z:r.z1-2,face:0};
}
function edgePoint(r,side,f,inset){
  if(side==='W') return {x:r.x0+inset,z:lerp(r.z0+3,r.z1-3,f),face:-Math.PI/2};
  if(side==='E') return {x:r.x1-inset,z:lerp(r.z0+3,r.z1-3,f),face:Math.PI/2};
  if(side==='N') return {x:lerp(r.x0+3,r.x1-3,f),z:r.z0+inset,face:Math.PI};
  return {x:lerp(r.x0+3,r.x1-3,f),z:r.z1-inset,face:0};
}
const headingFor=(axis,sign)=>axis==='x'?(sign>0?Math.PI/2:-Math.PI/2):(sign>0?0:Math.PI);

// ================= STATIC COLLIDERS =================
const GRID=24, grid=new Map(); let qstamp=0;
function addCollider(o){
  const x0=o.circle?o.x-o.r:o.x0, x1=o.circle?o.x+o.r:o.x1, z0=o.circle?o.z-o.r:o.z0, z1=o.circle?o.z+o.r:o.z1;
  o.q=0;
  for(let cx=Math.floor(x0/GRID);cx<=Math.floor(x1/GRID);cx++) for(let cz=Math.floor(z0/GRID);cz<=Math.floor(z1/GRID);cz++){
    const k=(cx+500)*4096+(cz+500); let a=grid.get(k); if(!a){a=[];grid.set(k,a);} a.push(o);
  }
}
const boxCol=(x0,z0,x1,z1,h)=>addCollider({x0,z0,x1,z1,h});
const circCol=(x,z,r)=>addCollider({circle:true,x,z,r,h:6});
const QR=[];
function queryStatics(x,z,r){
  qstamp++;let n=0;
  for(let cx=Math.floor((x-r)/GRID);cx<=Math.floor((x+r)/GRID);cx++) for(let cz=Math.floor((z-r)/GRID);cz<=Math.floor((z+r)/GRID);cz++){
    const a=grid.get((cx+500)*4096+(cz+500)); if(!a) continue;
    for(let i=0;i<a.length;i++){ const o=a[i]; if(o.q===qstamp) continue; o.q=qstamp; QR[n++]=o; }
  }
  return n;
}
const PO={nx:0,nz:0};
function pushOut(pos,r,minH){
  const n=queryStatics(pos.x,pos.z,r);let hit=false;PO.nx=0;PO.nz=0;
  for(let i=0;i<n;i++){const o=QR[i];if(o.camOnly||(minH!==undefined&&o.h<=minH))continue;
    if(o.circle){
      const dx=pos.x-o.x, dz=pos.z-o.z, d=Math.hypot(dx,dz), m=r+o.r;
      if(d<m&&d>1e-4){ const nx=dx/d,nz=dz/d,p=m-d; pos.x+=nx*p; pos.z+=nz*p; PO.nx+=nx;PO.nz+=nz;hit=true; }
    } else {
      const cx=clamp(pos.x,o.x0,o.x1), cz=clamp(pos.z,o.z0,o.z1); const dx=pos.x-cx, dz=pos.z-cz, d2=dx*dx+dz*dz;
      if(d2<r*r){
        if(d2>1e-8){ const d=Math.sqrt(d2),nx=dx/d,nz=dz/d,p=r-d; pos.x+=nx*p; pos.z+=nz*p; PO.nx+=nx;PO.nz+=nz;hit=true; }
        else {
          const l=pos.x-o.x0, rr=o.x1-pos.x, t=pos.z-o.z0, b=o.z1-pos.z, m=Math.min(l,rr,t,b);
          let nx=0,nz=0,p=0; if(m===l){nx=-1;p=l+r;}else if(m===rr){nx=1;p=rr+r;}else if(m===t){nz=-1;p=t+r;}else{nz=1;p=b+r;}
          pos.x+=nx*p; pos.z+=nz*p; PO.nx+=nx;PO.nz+=nz;hit=true;
        }
      }
    }
  }
  return hit;
}
function pointInBuilding(x,y,z){
  const n=queryStatics(x,z,0.5);
  for(let i=0;i<n;i++){const o=QR[i];if(o.circle)continue;if(x>o.x0-0.4&&x<o.x1+0.4&&z>o.z0-0.4&&z<o.z1+0.4&&y<o.h+0.4&&y>(o.y0||-1)-0.4)return true;}
  return false;
}
function surfaceY(x,z,maxY){let top=groundY(x,z);const n=queryStatics(x,z,0.1);for(let i=0;i<n;i++){const o=QR[i];if(o.circle)continue;if(x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1&&o.h<=maxY&&o.h>top)top=o.h;}return top;}
function roofRectAt(x,z,y){const n=queryStatics(x,z,0.1);let best=null;for(let i=0;i<n;i++){const o=QR[i];if(o.circle)continue;if(x>=o.x0&&x<=o.x1&&z>=o.z0&&z<=o.z1&&Math.abs(o.h-y)<0.7){if(!best||(o.x1-o.x0)*(o.z1-o.z0)>(best.x1-best.x0)*(best.z1-best.z0))best=o;}}
  return best?{x0:best.x0+0.6,x1:best.x1-0.6,z0:best.z0+0.6,z1:best.z1-0.6,fall:true}:null;}
function clampBounds(o){ const xmin=onPier(o.x,o.z)?-558:XMIN; o.x=clamp(o.x,xmin,XMAX); o.z=clamp(o.z,ZMIN,ZMAX); }

// ================= GEOMETRY BUILDER =================
class GB{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.v=0;}
  quad(a,b,c,d,col,uv,cols){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2],d[0],d[1],d[2]);
    for(let k=0;k<4;k++){this.n.push(nx,ny,nz);const cc=cols?cols[k]:col;this.c.push(cc.r,cc.g,cc.b);}
    if(uv)this.u.push(uv[0],uv[1],uv[2],uv[3],uv[4],uv[5],uv[6],uv[7]);else this.u.push(0,0,1,0,1,1,0,1);
    const v=this.v;this.i.push(v,v+1,v+2,v,v+2,v+3);this.v+=4;
  }
  tri(a,b,c,col){
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    this.p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);
    for(let k=0;k<3;k++){this.n.push(nx,ny,nz);this.c.push(col.r,col.g,col.b);}
    this.u.push(0,0,1,0,0.5,1);
    const v=this.v;this.i.push(v,v+1,v+2);this.v+=3;
  }
  box(x0,y0,z0,x1,y1,z1,col,o={}){
    this.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col);
    this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col);
    this.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col);
    this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col);
    if(o.top!==false) this.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],o.topColor||col);
    if(o.bottom) this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],col);
  }
  addGeom(geo,tx,ty,tz,col){
    const p=geo.attributes.position,n=geo.attributes.normal,idx=geo.index,base=this.v;
    for(let i=0;i<p.count;i++){this.p.push(p.getX(i)+tx,p.getY(i)+ty,p.getZ(i)+tz);this.n.push(n.getX(i),n.getY(i),n.getZ(i));this.u.push(0,0);this.c.push(col.r,col.g,col.b);}
    if(idx) for(let i=0;i<idx.count;i++) this.i.push(base+idx.getX(i)); else for(let i=0;i<p.count;i++) this.i.push(base+i);
    this.v+=p.count;
  }
  geometry(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }
}
function flatQ(gb,x0,z0,x1,z1,y,col,s){
  const uv=s?[x0/s,z1/s,x1/s,z1/s,x1/s,z0/s,x0/s,z0/s]:undefined;
  gb.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],col,uv);
}

// ================= TEXTURES =================
function canvasTex(draw,size=256,repeat=true,hgt){
  const cv=document.createElement('canvas'); cv.width=size; cv.height=hgt||size; draw(cv.getContext('2d'),size);
  const t=new THREE.CanvasTexture(cv); if(repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
  t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy()); return t;
}
const cssRGB=(r,g,b)=>`rgb(${r|0},${g|0},${b|0})`;
function makeFacade(kind,emissive){
  const rr=mulberry32(kind.length*97+(emissive?5:0));
  return canvasTex((g)=>{
    g.fillStyle=emissive?'#000':'#f4f1ea'; g.fillRect(0,0,256,256);
    if(!emissive) for(let i=0;i<900;i++){const v=200+rr()*55;g.fillStyle=`rgba(${v|0},${v|0},${(v-8)|0},0.25)`;g.fillRect(rr()*256,rr()*256,2,2);}
    if(kind==='office'){
      for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=c*64,y=r*64;
        if(!emissive){const b=0.85+rr()*0.3;const gr=g.createLinearGradient(0,y+8,0,y+52);gr.addColorStop(0,cssRGB(50*b,72*b,98*b));gr.addColorStop(1,cssRGB(125*b,155*b,182*b));g.fillStyle=gr;g.fillRect(x+4,y+8,56,44);g.fillStyle='rgba(230,236,240,0.6)';g.fillRect(x+31,y+8,2,44);g.fillStyle='rgba(0,0,0,0.10)';g.fillRect(x,y+56,64,8);}
        else if(rr()<0.4){g.fillStyle=['#ffd98a','#fff0c8','#ffc870','#cfe6ff'][Math.floor(rr()*4)];g.fillRect(x+4,y+8,56,44);}
      }
    } else if(kind==='stucco'){
      for(let r=0;r<2;r++)for(let c=0;c<2;c++){const x=c*128,y=r*128;
        if(!emissive){g.fillStyle='rgba(0,0,0,0.12)';g.fillRect(x+34,y+30,60,78);const gr=g.createLinearGradient(0,y+34,0,y+104);gr.addColorStop(0,'#2c3a48');gr.addColorStop(1,'#6c8296');g.fillStyle=gr;g.fillRect(x+38,y+34,52,70);g.fillStyle='rgba(255,255,255,0.75)';g.fillRect(x+62,y+34,4,70);g.fillRect(x+38,y+66,52,4);g.fillStyle='rgba(0,0,0,0.18)';g.fillRect(x+30,y+106,68,6);}
        else if(rr()<0.45){g.fillStyle=['#ffcf7a','#ffe2a8','#ffb860'][Math.floor(rr()*3)];g.fillRect(x+38,y+34,52,70);}
      }
    } else {
      if(!emissive){for(let x=0;x<256;x+=8){g.fillStyle=(x/8)%2?'rgba(0,0,0,0.07)':'rgba(255,255,255,0.10)';g.fillRect(x,0,4,256);}g.fillStyle='rgba(0,0,0,0.15)';g.fillRect(0,200,256,6);}
      for(let c=0;c<4;c++){const x=c*64+10;if(!emissive){g.fillStyle='#3a4a58';g.fillRect(x,50,44,26);}else if(rr()<0.3){g.fillStyle='#ffd27a';g.fillRect(x,50,44,26);}}
    }
  });
}
const FACADE={office:{w:16,h:14},stucco:{w:12,h:7},ind:{w:16,h:12}};
for(const k of ['office','stucco','ind']) FACADE[k].mat=new THREE.MeshLambertMaterial({map:makeFacade(k,false),vertexColors:true,emissive:0xffffff,emissiveMap:makeFacade(k,true),emissiveIntensity:0});
const asphaltTex=canvasTex((g)=>{g.fillStyle='#6e6e72';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){const v=70+Math.random()*70;g.fillStyle=`rgba(${v|0},${v|0},${(v+4)|0},0.45)`;g.fillRect(Math.random()*256,Math.random()*256,2,2);}g.strokeStyle='rgba(40,40,44,0.35)';g.lineWidth=1.5;for(let i=0;i<6;i++){g.beginPath();let x=Math.random()*256,y=Math.random()*256;g.moveTo(x,y);for(let k=0;k<6;k++){x+=Math.random()*30-15;y+=Math.random()*30-15;g.lineTo(x,y);}g.stroke();}});
asphaltTex.repeat.set(70,70);
const noiseTex=canvasTex((g)=>{g.fillStyle='#e6e6e6';g.fillRect(0,0,256,256);for(let i=0;i<3500;i++){const v=170+Math.random()*85;g.fillStyle=`rgba(${v|0},${v|0},${v|0},0.5)`;const s=1+Math.random()*3;g.fillRect(Math.random()*256,Math.random()*256,s,s);}});
const pavingTex=canvasTex((g)=>{g.fillStyle='#ebe8e1';g.fillRect(0,0,128,128);for(let i=0;i<900;i++){const v=200+Math.random()*50;g.fillStyle=`rgba(${v|0},${v|0},${(v-6)|0},0.5)`;g.fillRect(Math.random()*128,Math.random()*128,2,2);}g.fillStyle='rgba(120,112,100,0.35)';g.fillRect(0,0,128,2);g.fillRect(0,64,128,2);g.fillRect(0,0,2,128);g.fillRect(64,0,2,128);},128);
const beamTex=canvasTex((g)=>{const gr=g.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#000');gr.addColorStop(1,'#fff');g.fillStyle=gr;g.fillRect(0,0,256,256);},256,false);
beamTex.colorSpace=THREE.NoColorSpace;

const MAT={
  paving:new THREE.MeshLambertMaterial({vertexColors:true,map:pavingTex}),
  noisy:new THREE.MeshLambertMaterial({vertexColors:true,map:noiseTex}),
  roof:new THREE.MeshLambertMaterial({vertexColors:true}),
  mark:new THREE.MeshLambertMaterial({vertexColors:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),
  human:new THREE.MeshLambertMaterial({vertexColors:true}),
  trim:new THREE.MeshLambertMaterial({vertexColors:true}),
  wheel:new THREE.MeshLambertMaterial({color:0x1c1c1e}),
  sirenR:new THREE.MeshLambertMaterial({color:0x660000,emissive:0xff1a1a,emissiveIntensity:0}),
  sirenB:new THREE.MeshLambertMaterial({color:0x000066,emissive:0x2a5bff,emissiveIntensity:0}),
  lampHead:new THREE.MeshLambertMaterial({color:0xdddddd,emissive:0xffd58a,emissiveIntensity:0}),
};
