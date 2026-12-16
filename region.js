'use strict';
// PALMERA BAY — DOĞU BÖLGESİ: otoyol, kırsal, çiftlik, benzinlik, havaalanı, rüzgâr türbinleri, Kartal Dağı
const RGN={x0:360,z0:EZMIN-4,x1:EXMAX+4,z1:EZMAX+4,res:4};
const MTN={x:1150,z:-390,r:330,h:165};
const RWY={x0:570,x1:1200,z0:410,z1:450};
const STAD={x:520,z:245,hx:46,hz:32};
const FARM={x:650,z:-262};
const GAS={x:620,z:84};
const SUMMIT={x:MTN.x,z:MTN.z};
const rr=mulberry32(9090);const RR=(a,b)=>a+(b-a)*rr();
const FLAT=[{x0:530,x1:1240,z0:350,z1:470,h:3,b:40},{x0:600,x1:1240,z0:440,z1:530,h:3,b:30},{x0:STAD.x-STAD.hx-22,x1:STAD.x+STAD.hx+22,z0:STAD.z-STAD.hz-22,z1:STAD.z+STAD.hz+22,h:null,b:30},{x0:560,x1:790,z0:-360,z1:-160,h:null,b:30},{x0:575,x1:668,z0:66,z1:112,h:null,b:20}];
function rBase(x,z){
  const t=clamp((x-430)/220,0,1);
  let h=t*(17+8*Math.sin(x*0.011+1.3)*Math.sin(z*0.009+0.4)+5*Math.sin(x*0.023+z*0.017)+3*Math.sin(z*0.031-x*0.012));
  const dx=x-MTN.x,dz=z-MTN.z,d=Math.hypot(dx,dz);
  if(d<MTN.r){const u=1-d/MTN.r;h+=MTN.h*Math.pow(u,1.5)*(0.92+0.08*Math.sin(Math.atan2(dz,dx)*5));}
  // oyun alanının dışında ufuk dağları
  const ox=Math.max(0,x-EXMAX),oz=Math.max(0,Math.abs(z)-EZMAX);const out=Math.hypot(ox,oz);
  if(out>0)h+=Math.min(140,out*0.35)*(0.75+0.25*Math.sin(x*0.01+z*0.013));
  return h;
}
function rFlat(x,z){let h=rBase(x,z);
  for(const f of FLAT){if(f.h===null)f.h=rBase((f.x0+f.x1)/2,(f.z0+f.z1)/2);const dx=Math.max(f.x0-x,0,x-f.x1),dz=Math.max(f.z0-z,0,z-f.z1),d=Math.hypot(dx,dz);if(d<f.b){const w=1-d/f.b,s=w*w*(3-2*w);h=h+(f.h-h)*s;}}
  {const d=Math.hypot(x-SUMMIT.x,z-SUMMIT.z);if(d<60){const top=rBase(SUMMIT.x,SUMMIT.z)-6,w=clamp((60-d)/25,0,1);h=h+(top-h)*w*w*(3-2*w);}}
  return h;}
// ---- yollar
function smoothPath(pts,step){const out=[];const P=i=>pts[clamp(i,0,pts.length-1)];
  for(let i=0;i<pts.length-1;i++){const p0=P(i-1),p1=P(i),p2=P(i+1),p3=P(i+2),len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),n=Math.max(1,Math.ceil(len/step));
    for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;const f=(a,b,c,d)=>0.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t2+(-a+3*b-3*c+d)*t3);out.push({x:f(p0[0],p1[0],p2[0],p3[0]),z:f(p0[1],p1[1],p2[1],p3[1])});}}
  const l=pts[pts.length-1];out.push({x:l[0],z:l[1]});return out;}
function spiralPath(){const pts=[];let ang=Math.atan2(80-MTN.z,1040-MTN.x),r=Math.hypot(1040-MTN.x,80-MTN.z);const ds=4;
  const hR=r=>{const u=1-r/MTN.r;return u>0?MTN.h*Math.pow(u,1.5):0;},dh=r=>(hR(r-1)-hR(r+1))/2;
  while(r>48){pts.push({x:MTN.x+Math.cos(ang)*r,z:MTN.z+Math.sin(ang)*r});const g=Math.max(dh(r),0.02),drs=Math.min(0.42,0.105/g);r-=drs*ds;ang+=ds/r;}
  pts.push({x:MTN.x+Math.cos(ang)*36,z:MTN.z+Math.sin(ang)*36});return pts;}
const ROADS=[
  {id:'hw',w:16,hw:true,pts:smoothPath([[356,0],[470,0],[600,34],[760,92],[900,120],[1050,140],[1250,182],[1500,170]],5)},
  {id:'air',w:11,pts:smoothPath([[760,92],[790,240],[830,350],[900,372]],5)},
  {id:'farm',w:10,pts:smoothPath([[540,13],[556,-80],[610,-170],[652,-228]],5)},
  {id:'north',w:10,pts:smoothPath([[1050,140],[1150,240],[1270,380],[1278,520],[1210,620],[1150,740]],5)},
  {id:'mtn',w:10,mountain:true,pts:smoothPath([[1050,140],[1046,90]],5).concat(spiralPath())},
  {id:'stad',w:10,pts:smoothPath([[540,14],[548,80],[536,150],[STAD.x+10,STAD.z-STAD.hz-24]],5)},
];
// ---- yükseklik ızgarası (yollar ve düzlükler gömülü)
const HG=(()=>{const {x0,z0,x1,z1,res}=RGN,nx=Math.ceil((x1-x0)/res)+1,nz=Math.ceil((z1-z0)/res)+1,h=new Float32Array(nx*nz),dist=new Float32Array(nx*nz).fill(1e9),tgt=new Float32Array(nx*nz);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)h[j*nx+i]=rFlat(x0+i*res,z0+j*res);
  for(const rd of ROADS){const P=rd.pts;rd.h=P.map(p=>rFlat(p.x,p.z));
    for(let it=0;it<(rd.mountain?2:6);it++){const a=rd.h.slice();for(let k=2;k<P.length-2;k++)rd.h[k]=(a[k-2]+a[k-1]+a[k]+a[k+1]+a[k+2])/5;}
    if(rd.id==='hw'){for(let k=0;k<P.length;k++)if(P[k].x<440)rd.h[k]=Math.min(rd.h[k],(P[k].x-356)/84*rd.h[k]);}
    const R=rd.w/2+10;
    for(let k=0;k<P.length;k++){const p=P[k];const i0=Math.max(0,Math.floor((p.x-R-x0)/res)),i1=Math.min(nx-1,Math.ceil((p.x+R-x0)/res)),j0=Math.max(0,Math.floor((p.z-R-z0)/res)),j1=Math.min(nz-1,Math.ceil((p.z+R-z0)/res));
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(x0+i*res-p.x,z0+j*res-p.z),id=j*nx+i;if(d<dist[id]){dist[id]=d;tgt[id]=rd.h[k]-0.02;}}}}
  for(let id=0;id<nx*nz;id++){const d=dist[id];if(d>1e8)continue;const lim=8+1.5;let w=d<lim?1:Math.max(0,1-(d-lim)/9);w=w*w*(3-2*w);h[id]=h[id]+(tgt[id]-h[id])*w;}
  return {nx,nz,h,dist};})();
function rH(x,z){const {x0,z0,res}=RGN,fx=(x-x0)/res,fz=(z-z0)/res;if(fx<0||fz<0||fx>=HG.nx-1||fz>=HG.nz-1)return rBase(x,z);
  const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,n=HG.nx,H=HG.h;return (H[j*n+i]*(1-u)+H[j*n+i+1]*u)*(1-v)+(H[(j+1)*n+i]*(1-u)+H[(j+1)*n+i+1]*u)*v;}
function roadDist(x,z){const {x0,z0,res}=RGN,i=Math.round((x-x0)/res),j=Math.round((z-z0)/res);if(i<0||j<0||i>=HG.nx||j>=HG.nz)return 1e9;return HG.dist[j*HG.nx+i];}
EASTH=(x,z)=>x<368?0:rH(x,z);

// ---- arazi modeli
(function(){
  const X0=368,X1=2400,Z0=-1560,Z1=1560,S=isTouch?14:11,nx=Math.ceil((X1-X0)/S)+1,nz=Math.ceil((Z1-Z0)/S)+1;
  const pos=new Float32Array(nx*nz*3),col=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2);
  const hAt=(x,z)=>(x<=EXMAX+4&&Math.abs(z)<=EZMAX+4)?rH(x,z):rBase(x,z);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=Math.min(X1,X0+i*S),z=Math.min(Z1,Z0+j*S),y=hAt(x,z),k=j*nx+i;pos[k*3]=x;pos[k*3+1]=y-0.04;pos[k*3+2]=z;uv[k*2]=x/9;uv[k*2+1]=z/9;
    const sl=Math.min(1,Math.abs(hAt(x+4,z)-hAt(x-4,z))/8+Math.abs(hAt(x,z+4)-hAt(x,z-4))/8),hi=clamp((y-30)/100,0,1),dry=0.5+0.5*Math.sin(x*0.004+z*0.006);
    let r=0.86+dry*0.18,g=0.92+dry*0.04,b=0.72;const rock=clamp(Math.max(sl*1.5-0.2,hi*0.9),0,0.95);r=r+(0.78-r)*rock;g=g+(0.74-g)*rock;b=b+(0.7-b)*rock;
    col[k*3]=r;col[k*3+1]=g;col[k*3+2]=b;}
  const idx=new Uint32Array((nx-1)*(nz-1)*6);let n=0;for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const a=j*nx+i,b=a+1,c=a+nx,d=c+1;idx[n++]=a;idx[n++]=c;idx[n++]=b;idx[n++]=b;idx[n++]=c;idx[n++]=d;}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({map:STEX.grass,vertexColors:true}));m.receiveShadow=true;scene.add(m);
})();

// ---- yol şeritleri
function roadTex(hw){return canvasTex((g)=>{g.fillStyle='#55565b';g.fillRect(0,0,256,512);const r=mulberry32(hw?3:4);for(let i=0;i<5000;i++){const v=40+r()*90;g.fillStyle=`rgba(${v|0},${v|0},${v|0},0.4)`;g.fillRect(r()*256,r()*512,2,2);}
  g.fillStyle='#eeeeea';g.fillRect(10,0,6,512);g.fillRect(240,0,6,512);g.fillStyle='#f2c12e';g.fillRect(122,0,5,512);g.fillRect(130,0,5,512);
  if(hw){g.fillStyle='#eeeeea';for(let y=0;y<512;y+=128){g.fillRect(64,y,4,70);g.fillRect(188,y,4,70);}}},256,true,512);}
(function(){
  const gbs={hw:[],rd:[]};const rail=new GB(),signs=[];
  for(const rd of ROADS){const P=rd.pts,hw=rd.w/2,list=rd.hw?gbs.hw:gbs.rd;let v=0;const pos=[],uv=[],idx=[];
    for(let k=0;k<P.length;k++){const a=P[Math.max(0,k-1)],b=P[Math.min(P.length-1,k+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const nx=-tz,nz=tx;
      if(k>0)v+=Math.hypot(P[k].x-P[k-1].x,P[k].z-P[k-1].z)/(rd.hw?18:14);
      const lx=P[k].x+nx*hw,lz=P[k].z+nz*hw,qx=P[k].x-nx*hw,qz=P[k].z-nz*hw;
      pos.push(lx,rH(lx,lz)+0.06,lz,qx,rH(qx,qz)+0.06,qz);uv.push(0,v,1,v);
      if(k>0){const i=(k-1)*2;idx.push(i,i+2,i+1,i+1,i+2,i+3);}
      if(rd.mountain&&k%2===0&&k>30){const dx=P[k].x-MTN.x,dz=P[k].z-MTN.z,dl=Math.hypot(dx,dz),sx=P[k].x+dx/dl*(hw+0.5),sz=P[k].z+dz/dl*(hw+0.5),y=rH(P[k].x,P[k].z);
        rail.box(sx-0.08,y,sz-0.08,sx+0.08,y+0.75,sz+0.08,C(0x9aa0a6));if(k>0){const p2=P[k-2],dx2=p2.x-MTN.x,dz2=p2.z-MTN.z,d2=Math.hypot(dx2,dz2),ox=p2.x+dx2/d2*(hw+0.5),oz=p2.z+dz2/d2*(hw+0.5),y2=rH(p2.x,p2.z);
          rail.quad([ox,y2+0.45,oz],[sx,y+0.45,sz],[sx,y+0.72,sz],[ox,y2+0.72,oz],C(0xc8ccd0));rail.quad([sx,y+0.45,sz],[ox,y2+0.45,oz],[ox,y2+0.72,oz],[sx,y+0.72,sz],C(0xb0b4b8));}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();list.push(g);}
  const mat=hw=>new THREE.MeshLambertMaterial({map:roadTex(hw),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  for(const k of ['hw','rd'])for(const g of gbs[k]){const m=new THREE.Mesh(g,mat(k==='hw'));m.receiveShadow=true;scene.add(m);}
  meshFrom(rail,MAT.roof,false,true);
})();

// ---- yapılar
const RCH={office:new GB(),glass:new GB(),stucco:new GB(),brick:new GB(),ind:new GB(),shop:new GB(),roof:new GB()};
const RLANDMARKS=[];const TURBINES=[];
function rBox(x0,y0,z0,x1,y1,z1,col,collide){RCH.roof.box(x0,y0,z0,x1,y1,z1,C(col));if(collide)boxCol(x0,z0,x1,z1,y1);}
function gable(x0,z0,x1,z1,y,rh,col){const cz=(z0+z1)/2,c=C(col),d=c.clone().multiplyScalar(0.8);RCH.roof.quad([x0-0.4,y,z0-0.4],[x1+0.4,y,z0-0.4],[x1+0.4,y+rh,cz],[x0-0.4,y+rh,cz],c);RCH.roof.quad([x1+0.4,y,z1+0.4],[x0-0.4,y,z1+0.4],[x0-0.4,y+rh,cz],[x1+0.4,y+rh,cz],d);
  RCH.roof.tri([x0,y,z0],[x0,y+rh,cz],[x0,y,z1],C(0xd8cfc0));RCH.roof.tri([x1,y,z1],[x1,y+rh,cz],[x1,y,z0],C(0xd8cfc0));}
(function(){
  // benzinlik
  {const gy=rH(GAS.x,GAS.z);flatQ(RCH.roof,GAS.x-34,GAS.z-16,GAS.x+34,GAS.z+20,gy+0.04,C(0x9a9a96),4);
   rBox(GAS.x-16,gy+5.2,GAS.z-8,GAS.x+16,gy+6.0,GAS.z+6,0xffffff);rBox(GAS.x-16,gy+5.6,GAS.z-8.05,GAS.x+16,gy+6.0,GAS.z-7.95,0x1f8a4c);
   for(const x of [-12,12])for(const z of [-5,3])rBox(GAS.x+x-0.3,gy,GAS.z+z-0.3,GAS.x+x+0.3,gy+5.2,GAS.z+z+0.3,0xdddddd,true);
   for(const x of [-7,0,7]){rBox(GAS.x+x-0.5,gy,GAS.z-1.5,GAS.x+x+0.5,gy+1.6,GAS.z-0.7,0x1f8a4c,true);rBox(GAS.x+x-0.45,gy+1.0,GAS.z-1.55,GAS.x+x+0.45,gy+1.4,GAS.z-1.5,0x111111);}
   {const yb=shopBand(RCH,GAS.x-12,GAS.z+9,GAS.x+12,GAS.z+19,gy);addBuilding(RCH,'stucco',GAS.x-12,GAS.z+9,GAS.x+12,GAS.z+19,yb,yb+2.4,C(0xf2efe8),undefined,yb);boxCol(GAS.x-12,GAS.z+9,GAS.x+12,GAS.z+19,yb+2.4);}
   rBox(GAS.x+22,gy,GAS.z-12,GAS.x+22.6,gy+11,GAS.z-11.4,0x3a3d42,true);RLANDMARKS.push({sign:'YOL ÜSTÜ',bg:'#1f8a4c',x:GAS.x+22.3,y:gy+9.5,z:GAS.z-11.2,rot:0,w:6});}
  // çiftlik
  {const gy=rH(FARM.x,FARM.z),bx=FARM.x+40,bz=FARM.z-30;
   rBox(bx-9,gy,bz-7,bx+9,gy+7,bz+7,0xa8322a,true);gable(bx-9,bz-7,bx+9,bz+7,gy+7,4.2,0x5a5f66);rBox(bx-2.5,gy,bz+6.95,bx+2.5,gy+5,bz+7.05,0xf2efe8);rBox(bx-2.2,gy+0.1,bz+7.0,bx+2.2,gy+4.7,bz+7.1,0x7a2620);
   const silo=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.2,16,16),new THREE.MeshLambertMaterial({color:0xc8ccd0}));silo.position.set(bx+14,gy+8,bz);silo.castShadow=true;scene.add(silo);circCol(bx+14,bz,3.3);
   const cap=new THREE.Mesh(new THREE.SphereGeometry(3.3,16,8,0,Math.PI*2,0,Math.PI/2),new THREE.MeshLambertMaterial({color:0x8a8f96}));cap.position.set(bx+14,gy+16,bz);scene.add(cap);
   {const hx=FARM.x-20,hz=FARM.z-40,hy=rH(hx,hz);rBox(hx-6,hy,hz-5,hx+6,hy+6.2,hz+5,0xf2e6d0,true);gable(hx-6,hz-5,hx+6,hz+5,hy+6.2,3.2,0x8a3a2a);for(const x of [-3.5,0,3.5])rBox(hx+x-0.7,hy+1.2,hz+4.98,hx+x+0.7,hy+2.5,hz+5.05,0x9fc7da);rBox(hx-0.7,hy,hz+4.98,hx+0.7,hy+2.2,hz+5.06,0x5a3d2b);rBox(hx-3,hy,hz+5,hx+3,hy+0.25,hz+7,0x9a8a7a);}
   for(let i=0;i<10;i++){const x=FARM.x+RR(-60,60),z=FARM.z+RR(10,60);const b=new THREE.Mesh(new THREE.CylinderGeometry(0.8,0.8,1.2,10),new THREE.MeshLambertMaterial({color:0xd9b25a}));b.rotation.z=Math.PI/2;b.position.set(x,rH(x,z)+0.8,z);b.castShadow=true;scene.add(b);}
   // tarlalar
   const fieldTex=canvasTex((g)=>{g.fillStyle='#7a6a3a';g.fillRect(0,0,128,128);for(let x=0;x<128;x+=16){g.fillStyle='#5f8a2e';g.fillRect(x+2,0,10,128);g.fillStyle='rgba(255,255,255,0.08)';g.fillRect(x+4,0,2,128);}},128);
   const fieldTex2=canvasTex((g)=>{g.fillStyle='#c9a640';g.fillRect(0,0,128,128);for(let x=0;x<128;x+=8){g.fillStyle='rgba(120,90,30,0.35)';g.fillRect(x,0,2,128);}},128);
   for(const [x0,z0,x1,z1,t] of [[570,-350,640,-280,0],[650,-350,780,-300,1],[570,-270,620,-180,1],[700,-290,785,-200,0]]){const gb=new GB(),y=rH((x0+x1)/2,(z0+z1)/2)+0.08;gb.quad([x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],WHITE,[0,(z1-z0)/14,(x1-x0)/14,(z1-z0)/14,(x1-x0)/14,0,0,0]);const m=new THREE.Mesh(gb.geometry(),new THREE.MeshLambertMaterial({map:t?fieldTex2:fieldTex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));m.receiveShadow=true;scene.add(m);
     for(let x=x0;x<=x1;x+=4){rBox(x-0.07,y,z0-0.07,x+0.07,y+1.1,z0+0.07,0x7a5a3a);rBox(x-0.07,y,z1-0.07,x+0.07,y+1.1,z1+0.07,0x7a5a3a);}rBox(x0,y+0.8,z0-0.04,x1,y+0.9,z0+0.04,0x8a6a4a);rBox(x0,y+0.8,z1-0.04,x1,y+0.9,z1+0.04,0x8a6a4a);}}
  // havaalanı
  {const y=3;const rt=canvasTex((g)=>{g.fillStyle='#4a4b50';g.fillRect(0,0,512,128);const r=mulberry32(7);for(let i=0;i<4000;i++){const v=50+r()*70;g.fillStyle=`rgba(${v|0},${v|0},${v|0},0.4)`;g.fillRect(r()*512,r()*128,2,2);}
      g.fillStyle='#f2f2ee';g.fillRect(0,6,512,3);g.fillRect(0,119,512,3);for(let x=0;x<512;x+=64)g.fillRect(x+8,62,40,4);},512,true,128);
    const gb=new GB();gb.quad([RWY.x0,y+0.06,RWY.z1],[RWY.x1,y+0.06,RWY.z1],[RWY.x1,y+0.06,RWY.z0],[RWY.x0,y+0.06,RWY.z0],WHITE,[0,0,(RWY.x1-RWY.x0)/160,0,(RWY.x1-RWY.x0)/160,1,0,1]);
    const rm=new THREE.Mesh(gb.geometry(),new THREE.MeshLambertMaterial({map:rt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));rm.receiveShadow=true;scene.add(rm);
    for(const x of [RWY.x0+8,RWY.x1-14])for(let k=0;k<8;k++)rBox(x,y+0.07,RWY.z0+3+k*4.6,x+6,y+0.09,RWY.z0+5+k*4.6,0xf2f2ee);
    flatQ(RCH.roof,820,355,1100,398,y+0.05,C(0xb4b2ac),5);
    for(const hx of [860,930]){rBox(hx-24,y,360,hx+24,y+11,384,0xb9bdc3,true);const hr=new THREE.Mesh(new THREE.CylinderGeometry(12,12,48,18),new THREE.MeshLambertMaterial({color:0x9aa0a6}));hr.rotation.z=Math.PI/2;hr.scale.set(0.45,1,1);hr.position.set(hx,y+11,372);hr.castShadow=true;scene.add(hr);rBox(hx-18,y,383.9,hx+18,y+9,384.2,0x3a3d42);}
    rBox(1010,y,362,1018,y+22,370,0xdedad2,true);rBox(1008.5,y+22,360.5,1019.5,y+26,371.5,0x2c3e50);rBox(1009,y+22.4,360.4,1019,y+25.6,371.6,0x7fb8d8);rBox(1008,y+26,360,1020,y+26.6,372,0x8a8f96);
    RLANDMARKS.push({sign:'PALMERA HAVAALANI',bg:'#1f2a44',x:900,y:y+9,z:384.4,rot:0,w:30});}
  // rüzgâr türbinleri
  for(const [x,z] of [[560,560],[650,640],[760,600],[860,690],[980,640],[1080,700]]){const y=rH(x,z),t=new THREE.Mesh(new THREE.CylinderGeometry(0.9,1.6,46,10),new THREE.MeshLambertMaterial({color:0xf2f2f0}));t.position.set(x,y+23,z);t.castShadow=true;scene.add(t);circCol(x,z,1.7);
    const nac=new THREE.Mesh(new THREE.BoxGeometry(2.2,2.2,5),new THREE.MeshLambertMaterial({color:0xf2f2f0}));nac.position.set(x,y+46.5,z+0.8);scene.add(nac);
    const rot=new THREE.Group();rot.position.set(x,y+46.5,z+3.5);for(let k=0;k<3;k++){const b=new THREE.Mesh(new THREE.BoxGeometry(0.9,20,0.3),new THREE.MeshLambertMaterial({color:0xffffff}));b.geometry.translate(0,10,0);b.rotation.z=k*Math.PI*2/3;b.castShadow=true;rot.add(b);}scene.add(rot);TURBINES.push(rot);}
  // zirve: anten, seyir terası
  {const y=rH(SUMMIT.x,SUMMIT.z);flatQ(RCH.roof,SUMMIT.x-22,SUMMIT.z-22,SUMMIT.x+22,SUMMIT.z+22,y+0.05,C(0xa8a49c),4);
   for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=21;rBox(SUMMIT.x+Math.cos(a)*r-0.1,y,SUMMIT.z+Math.sin(a)*r-0.1,SUMMIT.x+Math.cos(a)*r+0.1,y+1.0,SUMMIT.z+Math.sin(a)*r+0.1,0x8a8f96);}
   for(let s=0;s<8;s++){const h0=s*5,w=2.6-s*0.25,c=s%2?0xd23b3b:0xf2f2f0;rBox(SUMMIT.x+10-w,y+h0,SUMMIT.z-10-w,SUMMIT.x+10+w,y+h0+5,SUMMIT.z-10+w,c,s===0);}
   rBox(SUMMIT.x-8,y,SUMMIT.z+4,SUMMIT.x+2,y+4,SUMMIT.z+12,0xdedad2,true);gable(SUMMIT.x-8,SUMMIT.z+4,SUMMIT.x+2,SUMMIT.z+12,y+4,2.2,0x6b4a33);
   RLANDMARKS.push({sign:'KARTAL TEPESİ',bg:'#2c3e50',x:SUMMIT.x-3,y:y+5.4,z:SUMMIT.z+12.1,rot:0,w:8});}
  // yol tabelaları
  for(const [x,z,t,rot] of [[470,-12,'← PALMERA BAY  ·  HAVAALANI →',Math.PI],[1062,128,'KARTAL DAĞI ↓',0],[548,0,'ÇİFTLİK ↓',Math.PI],[770,80,'HAVAALANI ↑',Math.PI]]){const y=rH(x,z);rBox(x-0.12,y,z-0.12,x+0.12,y+5,z+0.12,0x55595e);RLANDMARKS.push({sign:t,bg:'#1a6b3a',x,y:y+5.2,z:z+(rot?-0.15:0.15),rot,w:t.length>14?11:6});}
  for(const k of ['office','glass','stucco','brick','ind'])meshFrom(RCH[k],FACADE[k].mat);meshFrom(RCH.shop,SHOP_MAT);meshFrom(RCH.roof,MAT.roof);
  for(const l of RLANDMARKS){const m=new THREE.Mesh(new THREE.PlaneGeometry(l.w,l.w/4.2),new THREE.MeshBasicMaterial({map:makeSignTex(l.sign,l.bg,'#ffffff'),side:THREE.DoubleSide}));m.position.set(l.x,l.y+l.w/8.4,l.z);m.rotation.y=l.rot;scene.add(m);}
})();
function planeModel(){const L=[];P(L,new THREE.CylinderGeometry(0.75,0.5,8,12),0xf2f2f0,{y:1.6,rx:Math.PI/2});P(L,new THREE.SphereGeometry(0.75,12,8),0xf2f2f0,{y:1.6,z:4});P(L,new THREE.BoxGeometry(11,0.15,1.6),0xf2f2f0,{y:2.1,z:0.6});P(L,new THREE.BoxGeometry(3.4,0.1,0.9),0xf2f2f0,{y:1.9,z:-3.7});P(L,new THREE.BoxGeometry(0.12,1.6,1.0),0xd23b3b,{y:2.6,z:-3.8});
  P(L,new THREE.BoxGeometry(1.3,0.45,0.05),0x2c3e50,{y:2.0,z:4.3});P(L,new THREE.BoxGeometry(0.1,1.6,0.12),0x333333,{y:1.6,z:4.75});P(L,new THREE.CylinderGeometry(0.25,0.25,0.15,10),0x1b1b1b,{x:1.2,y:0.25,z:0.8,rz:Math.PI/2});P(L,new THREE.CylinderGeometry(0.25,0.25,0.15,10),0x1b1b1b,{x:-1.2,y:0.25,z:0.8,rz:Math.PI/2});
  P(L,new THREE.CylinderGeometry(0.2,0.2,0.12,10),0x1b1b1b,{y:0.2,z:3.2,rz:Math.PI/2});P(L,new THREE.BoxGeometry(11.1,0.16,0.3),0xd23b3b,{y:2.1,z:0.1});
  const m=new THREE.Mesh(geoMerge(L),new THREE.MeshLambertMaterial({vertexColors:true}));m.castShadow=true;return m;}

// ---- ağaçlar ve kayalar
(function(){
  const pine=[];P(pine,new THREE.CylinderGeometry(0.18,0.3,2.2,6),0x5a3d28,{y:1.1});for(let k=0;k<3;k++)P(pine,new THREE.ConeGeometry(1.9-k*0.45,2.6,7),[0x2f5a2a,0x386a30,0x427a36][k],{y:2.4+k*1.5});
  const pineG=geoMerge(pine),trees=[],rounds=[],rocks=[];
  const ok=(x,z,m)=>roadDist(x,z)>m&&!(x>RWY.x0-30&&x<RWY.x1+30&&z>340&&z<RWY.z1+110)&&Math.hypot(x-GAS.x,z-GAS.z)>45&&!(x>560&&x<800&&z>-370&&z<-150)&&!(Math.abs(x-STAD.x)<STAD.hx+30&&Math.abs(z-STAD.z)<STAD.hz+30)&&Math.hypot(x-SUMMIT.x,z-SUMMIT.z)>30;
  for(let i=0;i<1400&&trees.length<(isTouch?520:760);i++){const x=RR(440,EXMAX),z=RR(EZMIN,EZMAX);if(!ok(x,z,12))continue;const y=rH(x,z);if(y>140)continue;const near=Math.hypot(x-MTN.x,z-MTN.z)<MTN.r;
    if(near||rr()<0.55)trees.push({x,z,y,s:RR(0.8,1.5)});else rounds.push({x,z,y,s:RR(2.2,3.4),h:RR(2.4,3.6)});circCol(x,z,0.45);}
  for(let i=0;i<140;i++){const a=RR(0,6.28),r=RR(20,MTN.r*0.9),x=MTN.x+Math.cos(a)*r,z=MTN.z+Math.sin(a)*r;if(!ok(x,z,9))continue;rocks.push({x,z,y:rH(x,z),s:RR(0.8,3),r:RR(0,6)});}
  const lam=o=>new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o||{}));
  instChunked('pine',pineG,lam(),trees,(t)=>{cmp(t.x,t.y-0.1,t.z,t.x,t.s,t.s*RR(0.9,1.2),t.s);return C(0xffffff).multiplyScalar(0.85+rr()*0.25);},{cast:true,cell:300});
  instChunked('rtree',treeGeos(),lam(),rounds,(t)=>{cmp(t.x,t.y,t.z,t.x,t.s*0.82,t.h/2.2,t.s*0.82);},{cast:true,cell:300});
  const rg=[];P(rg,new THREE.IcosahedronGeometry(1,0),0x8a8680,{sy:0.6});instChunked('rock',geoMerge(rg),lam({flatShading:true}),rocks,(o)=>{cmp(o.x,o.y,o.z,o.r,o.s);},{cast:true,cell:300});
})();

// ---- doğu trafiği (yol takip eden arabalar)
const RTRAF=[];
function pathDrive(c,pts,i,dir,spd,lane,dt){
  const n=pts.length;let k=c.pk??i;const look=6;
  // en yakın noktayı ilerlet
  for(let s=0;s<8;s++){const nk=k+dir;if(nk<0||nk>=n)break;if(Math.hypot(pts[nk].x-c.x,pts[nk].z-c.z)<Math.hypot(pts[k].x-c.x,pts[k].z-c.z))k=nk;else break;}
  c.pk=k;const tk=clamp(k+dir*look,0,n-1),a=pts[Math.max(0,tk-1)],b=pts[Math.min(n-1,tk+1)];let tx=(b.x-a.x)*dir,tz=(b.z-a.z)*dir;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  const gx=pts[tk].x-tz*lane,gz=pts[tk].z+tx*lane;const want=Math.atan2(gx-c.x,gz-c.z),d=angDiff(c.h,want);
  c.input.steer=clamp(-d*2.2,-1,1);const sp=c.speed,curve=Math.abs(d)>0.35?0.6:1;let blocked=false;
  for(const o of cars){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z,fwd=dx*Math.sin(c.h)+dz*Math.cos(c.h),lat=Math.abs(dx*Math.cos(c.h)-dz*Math.sin(c.h));if(fwd>0&&fwd<14&&lat<2.6){blocked=true;break;}}
  if(!blocked&&player.state==='foot'&&!player.car){const dx=player.x-c.x,dz=player.z-c.z,fwd=dx*Math.sin(c.h)+dz*Math.cos(c.h),lat=Math.abs(dx*Math.cos(c.h)-dz*Math.sin(c.h));if(fwd>0&&fwd<10&&lat<2)blocked=true;}
  c.input.brake=blocked&&sp>1;c.input.thr=blocked?0:(sp<spd*curve?1:0);c.input.hb=false;
  return k===(dir>0?n-1:0)||(dir>0?k>=n-3:k<=2);
}
function spawnRegionCar(){
  const rd=ROADS[[0,0,0,1,2,3,4][Math.floor(rr()*7)]],P=rd.pts;let best=-1;
  for(let t=0;t<12;t++){const k=Math.floor(RR(5,P.length-5));const d=Math.hypot(P[k].x-player.x,P[k].z-player.z);if(d>90&&d<200&&!inView(P[k].x,rH(P[k].x,P[k].z)+1,P[k].z,4)){best=k;break;}}
  if(best<0)return;const dir=rr()<0.5?1:-1,a=P[Math.max(0,best-1)],b=P[Math.min(P.length-1,best+1)],h=Math.atan2((b.x-a.x)*dir,(b.z-a.z)*dir),lane=rd.hw?4:2.6;
  const c=new Car(pickTraffic());const tx=Math.sin(h),tz=Math.cos(h);c.place(P[best].x+tz*lane,P[best].z-tx*lane,h);c.role='script';cars.push(c);RTRAF.push({c,rd,dir,spd:rd.hw?RR(20,27):RR(13,18),lane});c.pk=best;
}
let rtT=0;
function updateRegion(dt){
  for(const t of TURBINES)t.rotation.z+=dt*0.9;
  for(let i=RTRAF.length-1;i>=0;i--){const t=RTRAF[i],c=t.c;if(!cars.includes(c)||c.role!=='script'||c.burnt){RTRAF.splice(i,1);continue;}
    if(c.stunT>0){c.stunT-=dt;c.input.thr=0;c.input.brake=true;continue;}
    if(pathDrive(c,t.rd.pts,c.pk,t.dir,t.spd,t.lane,dt))t.dir=-t.dir;}
  if(player.x>430&&game.state==='play'){rtT-=dt;if(rtT<=0){rtT=2.5;if(RTRAF.length<(isTouch?4:6))spawnRegionCar();}}
}
// ---- mini harita çizimi
function drawRegionMinimap(g,X,Z,k){
  const step=8;for(let z=EZMIN;z<EZMAX;z+=step)for(let x=372;x<EXMAX;x+=step){const h=rH(x,z),v=clamp(h/170,0,1);g.fillStyle=`rgb(${(70+v*70)|0},${(86+v*50)|0},${(56+v*50)|0})`;g.fillRect(X(x),Z(z),step*k+1,step*k+1);}
  g.fillStyle='#7a6a3a';g.fillRect(X(560),Z(-360),220*k,200*k);
  g.lineCap='round';for(const rd of ROADS){g.strokeStyle=rd.hw?'#cfccc2':'#b8b4aa';g.lineWidth=Math.max(2,rd.w*k);g.beginPath();rd.pts.forEach((p,i)=>i?g.lineTo(X(p.x),Z(p.z)):g.moveTo(X(p.x),Z(p.z)));g.stroke();}
  g.fillStyle='#3a3b40';g.fillRect(X(RWY.x0),Z(RWY.z0),(RWY.x1-RWY.x0)*k,(RWY.z1-RWY.z0)*k);g.fillStyle='#8a8f96';g.fillRect(X(830),Z(358),270*k,28*k);
  g.fillStyle='#ffffff';g.font=`bold ${Math.max(10,22*k)|0}px Arial`;g.textAlign='center';g.fillText('KARTAL DAĞI',X(MTN.x),Z(MTN.z+MTN.r*0.75));g.fillText('HAVAALANI',X(900),Z(470));g.fillText('ÇİFTLİK',X(FARM.x),Z(FARM.z+110));
}
