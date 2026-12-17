'use strict';
// PALMERA VI — METRO VICE özel yerleri: havalimanı, benzinlik, Kızıl Akrep deposu, Fener Tepesi, cezaevi, liman vinçleri, marinalar, plaj
const STAD=SITES.stad;
const GAS=(()=>{const r=SITES.gas;return r?{x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2,r}:{x:0,z:0,r:null};})();
const FARM=(()=>{const r=SITES.depot;return r?{x:(r.x0+r.x1)/2,z:(r.z0+r.z1)/2,r}:{x:0,z:0,r:null};})();
const SUMMIT={x:SITES.summit.x,z:SITES.summit.z};
const rr=mulberry32(9090);const RR=(a,b)=>a+(b-a)*rr();
const RCH={office:new GB(),glass:new GB(),stucco:new GB(),brick:new GB(),ind:new GB(),shop:new GB(),roof:new GB(),neon:new GB()};
const RLANDMARKS=[];const BOATS=[];
function rBox(x0,y0,z0,x1,y1,z1,col,collide){RCH.roof.box(Math.min(x0,x1),y0,Math.min(z0,z1),Math.max(x0,x1),y1,Math.max(z0,z1),C(col));if(collide)boxCol(Math.min(x0,x1),Math.min(z0,z1),Math.max(x0,x1),Math.max(z0,z1),y1);}
function gable(x0,z0,x1,z1,y,rh,col){const cz=(z0+z1)/2,c=C(col),d=c.clone().multiplyScalar(0.8);RCH.roof.quad([x0-0.4,y,z0-0.4],[x1+0.4,y,z0-0.4],[x1+0.4,y+rh,cz],[x0-0.4,y+rh,cz],c);RCH.roof.quad([x1+0.4,y,z1+0.4],[x0-0.4,y,z1+0.4],[x0-0.4,y+rh,cz],[x1+0.4,y+rh,cz],d);
  RCH.roof.tri([x0,y,z0],[x0,y+rh,cz],[x0,y,z1],C(0xd8cfc0));RCH.roof.tri([x1,y,z1],[x1,y+rh,cz],[x1,y,z0],C(0xd8cfc0));}
const SIDE_N={W:[-1,0],E:[1,0],N:[0,-1],S:[0,1]};
(function(){
  // ---- havalimanı: pist, apron, terminal, kule, hangar
  {const R=RWY,y=0.035,rt=canvasTex((g)=>{g.fillStyle='#4a4b50';g.fillRect(0,0,512,128);const r=mulberry32(7);for(let i=0;i<4000;i++){const v=50+r()*70;g.fillStyle=`rgba(${v|0},${v|0},${v|0},0.4)`;g.fillRect(r()*512,r()*128,2,2);}
      g.fillStyle='#f2f2ee';g.fillRect(0,6,512,3);g.fillRect(0,119,512,3);for(let x=0;x<512;x+=64)g.fillRect(x+8,62,40,4);},512,true,128);
    const ux=R.dx,uz=R.dz,nx=-uz,nz=ux,L=R.len/2,W=R.hw,Pt=(a,b,yy)=>[R.cx+ux*a+nx*b,yy,R.cz+uz*a+nz*b];
    const gb=new GB();gb.quad(Pt(-L,W,y),Pt(L,W,y),Pt(L,-W,y),Pt(-L,-W,y),WHITE,[0,1,R.len/160,1,R.len/160,0,0,0]);
    const rm=new THREE.Mesh(gb.geometry(),new THREE.MeshLambertMaterial({map:rt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));rm.receiveShadow=true;scene.add(rm);
    const mk=new GB();for(const e of [-1,1])for(let k=0;k<8;k++){const a=e*(L-10),b=-W+4+k*5.2;mk.quad(Pt(a-3,b+1.6,y+0.01),Pt(a+3,b+1.6,y+0.01),Pt(a+3,b,y+0.01),Pt(a-3,b,y+0.01),WHITE);}
    meshFrom(mk,MAT.mark,false,true);
    // pist ışıkları (gece)
    const lights=[];for(let a=-L;a<=L;a+=30)for(const b of [-W-1,W+1]){const p=Pt(a,b,0.3);lights.push([p[0],0.35,p[2],0.6,0.85,1,1.4]);}glowStatic(lights);
    // terminal
    const t=SITES.terminal;if(t){const H=13,col=C(0xdfe6ec);addBuilding(RCH,'glass',t.x0,t.z0,t.x1,t.z1,0,H,C(0xa9c4d4),C(0xe6e6e2),0);boxCol(t.x0,t.z0,t.x1,t.z1,H);footprints.push([t.x0,t.z0,t.x1,t.z1]);
      rBox(t.x0-2,H,t.z0-2,t.x1+2,H+0.8,t.z1+2,0xf2f2f0);const n=SIDE_N[t.side],fx=n[0]?(n[0]<0?t.x0:t.x1):(t.x0+t.x1)/2,fz=n[1]?(n[1]<0?t.z0:t.z1):(t.z0+t.z1)/2;
      RLANDMARKS.push({sign:'METRO HAVALİMANI',bg:'#1f2a44',x:fx+n[0]*0.3,y:H-4,z:fz+n[1]*0.3,rot:Math.atan2(n[0],n[1]),w:22});
      for(let k=-2;k<=2;k++){const x=n[1]?fx+k*12:fx+n[0]*6,z=n[1]?fz+n[1]*6:fz+k*8;rBox(x-0.2,0,z-0.2,x+0.2,4.2,z+0.2,0xdedad2,true);}
      rBox(n[1]?t.x0+4:fx,4.1,n[1]?fz:t.z0+4,n[1]?t.x1-4:fx+n[0]*8,4.5,n[1]?fz+n[1]*8:t.z1-4,0xf2f2f0);}
    // kule
    {const k=SITES.tower,x=k.x,z=k.z;rBox(x-2.5,0,z-2.5,x+2.5,26,z+2.5,0xdedad2,true);rBox(x-4.5,26,z-4.5,x+4.5,30,z+4.5,0x2c3e50);rBox(x-4.6,26.4,z-4.6,x+4.6,29.6,z+4.6,0x7fb8d8);rBox(x-5,30,z-5,x+5,30.6,z+5,0x8a8f96);rBox(x-0.1,30.6,z-0.1,x+0.1,34,z+0.1,0xd23b3b);}
    // hangar (iki kemer çatılı)
    const h=SITES.hangar;if(h){const W2=h.x1-h.x0,D2=h.z1-h.z0,y0=0;const alongX=h.side==='N'||h.side==='S';
      rBox(h.x0,y0,h.z0,h.x1,y0+11,h.z1,0xb9bdc3,true);footprints.push([h.x0,h.z0,h.x1,h.z1]);
      const cyl=new THREE.Mesh(new THREE.CylinderGeometry(alongX?D2/2:W2/2,alongX?D2/2:W2/2,alongX?W2:D2,18,1,false,0,Math.PI),new THREE.MeshLambertMaterial({color:0x9aa0a6}));
      if(alongX){cyl.rotation.z=Math.PI/2;cyl.rotation.y=Math.PI/2;cyl.scale.set(1,1,0.35);}else{cyl.rotation.x=Math.PI/2;cyl.scale.set(0.35,1,1);cyl.rotation.y=Math.PI/2;}
      cyl.position.set((h.x0+h.x1)/2,y0+11,(h.z0+h.z1)/2);cyl.castShadow=true;scene.add(cyl);
      const n=SIDE_N[h.side],fx=n[0]?(n[0]<0?h.x0:h.x1):(h.x0+h.x1)/2,fz=n[1]?(n[1]<0?h.z0:h.z1):(h.z0+h.z1)/2;
      if(n[1])rBox(fx-W2*0.38,0.2,fz-0.08*n[1],fx+W2*0.38,9,fz+0.08*n[1],0x5a6068);else rBox(fx-0.08*n[0],0.2,fz-D2*0.38,fx+0.08*n[0],9,fz+D2*0.38,0x5a6068);
      RLANDMARKS.push({sign:'UÇAK HANGARI',bg:'#1f2a44',x:fx+n[0]*0.25,y:9.4,z:fz+n[1]*0.25,rot:Math.atan2(n[0],n[1]),w:12});
      const p=SITES.hangarPt;flatQ(RCH.roof,p.x-4,p.z-4,p.x+4,p.z+4,0.03,C(0x3b6bff));}
    // apron zemini (beton): park hâlindeki uçakların altı
    for(const s of SITES.parked){const r=s.id==='b777'?32:13;flatQ(RCH.roof,s.x-r,s.z-r,s.x+r,s.z+r,0.02,C(0x9c9a95),6);}
  }
  // ---- benzinlik
  if(GAS.r){const r=GAS.r,gy=0,n=SIDE_N[r.side],cx=GAS.x,cz=GAS.z,alongX=!n[0];// pompalar yola paralel
    rBox(r.x0,-1.4,r.z0,r.x1,0.05,r.z1,0x9a9a96);addFloor(r.x0,r.z0,r.x1,r.z1,0.05);
    const ax=alongX?1:0,az=alongX?0:1,bx=n[0],bz=n[1];// a: yola paralel, b: yola dik (dışarı)
    const Pq=(a,b)=>({x:cx+ax*a-bx*b,z:cz+az*a-bz*b});// b>0: yoldan uzağa
    const c0=Pq(-14,-6),c1=Pq(14,6);rBox(c0.x,gy+5.2,c0.z,c1.x,gy+6.0,c1.z,0xffffff);
    for(const a of [-10,10])for(const b of [-4,4]){const p=Pq(a,b);rBox(p.x-0.3,gy,p.z-0.3,p.x+0.3,gy+5.2,p.z+0.3,0xdddddd,true);}
    for(const a of [-6,0,6]){const p=Pq(a,0);rBox(p.x-0.6,gy,p.z-0.6,p.x+0.6,gy+1.6,p.z+0.6,0x1f8a4c,true);}
    const s0=Pq(-10,9),s1=Pq(10,15);{const x0=Math.min(s0.x,s1.x),x1=Math.max(s0.x,s1.x),z0=Math.min(s0.z,s1.z),z1=Math.max(s0.z,s1.z);const yb=shopBand(RCH,x0,z0,x1,z1,gy);addBuilding(RCH,'stucco',x0,z0,x1,z1,yb,yb+2.4,C(0xf2efe8),undefined,yb);boxCol(x0,z0,x1,z1,yb+2.4);footprints.push([x0,z0,x1,z1]);}
    {const gp=Pq(0,-9);GAS.x=gp.x;GAS.z=gp.z;}
    const sp=Pq(16,-8);rBox(sp.x-0.3,gy,sp.z-0.3,sp.x+0.3,gy+11,sp.z+0.3,0x3a3d42,true);RLANDMARKS.push({sign:'YOL ÜSTÜ',bg:'#1f8a4c',x:sp.x-bx*0.4,y:gy+9.5,z:sp.z-bz*0.4,rot:Math.atan2(-bx,-bz),w:6});}
  // ---- Kızıl Akrep deposu (liman yük sahası)
  if(FARM.r){const r=FARM.r,n=SIDE_N[r.side];
    flatQ(RCH.roof,r.x0,r.z0,r.x1,r.z1,0.03,C(0x8f8a80),6);
    // ana depo ("ahır" yerine): kapısı yola bakar
    const wx0=FARM.x-14,wx1=FARM.x+14,wz0=FARM.z-9,wz1=FARM.z+9;rBox(wx0,0,wz0,wx1,8,wz1,0xa8322a,true);gable(wx0,wz0,wx1,wz1,8,3.4,0x5a5f66);footprints.push([wx0,wz0,wx1,wz1]);
    FARM.safe={x:FARM.x-n[0]*(14+2.5)*(n[0]?1:0)+(n[0]?0:0),z:FARM.z-n[1]*(9+2.5)};if(n[0])FARM.safe={x:FARM.x+(n[0]<0?-16.5:16.5),z:FARM.z};else FARM.safe={x:FARM.x,z:FARM.z+(n[1]<0?-11.5:11.5)};
    // konteyner yığınları
    const CC=[0xb0402e,0x2f5d8a,0x3f7a4a,0xc98a2a,0x7a7f86];
    for(const [ox,oz] of [[-24,-15],[-24,13],[22,-15],[22,13]]){const x=FARM.x+ox,z=FARM.z+oz;if(x<r.x0+3||x>r.x1-3||z<r.z0+3||z>r.z1-3)continue;
      for(let k=0;k<3;k++)rBox(x-1.2+k*0,0.03+k*2.6,z-3,x+1.2,2.63+k*2.6,z+3,CC[(k+ox+oz+40)%5],k===0);}
    // tel çit
    for(const [a,b,c,d] of [[r.x0,r.z0,r.x1,r.z0],[r.x0,r.z1,r.x1,r.z1],[r.x0,r.z0,r.x0,r.z1],[r.x1,r.z0,r.x1,r.z1]]){const L=Math.hypot(c-a,d-b);for(let t=0;t<=L;t+=3){const x=a+(c-a)*t/L,z=b+(d-b)*t/L;const front=(r.side==='N'&&b===r.z0&&d===r.z0)||(r.side==='S'&&b===r.z1&&d===r.z1)||(r.side==='W'&&a===r.x0&&c===r.x0)||(r.side==='E'&&a===r.x1&&c===r.x1);
        if(front&&Math.abs((r.side==='N'||r.side==='S')?x-FARM.x:z-FARM.z)<7)continue;rBox(x-0.05,0,z-0.05,x+0.05,2.2,z+0.05,0x8a8f96);}}
    RLANDMARKS.push({sign:'KIZIL AKREP LOJİSTİK',bg:'#7a1f1f',x:FARM.x+n[0]*(n[0]?14.2:0),y:5.5,z:FARM.z+n[1]*(n[1]?9.2:0),rot:Math.atan2(n[0],n[1]),w:12});}
  // ---- Fener Tepesi: anten, deniz feneri ve seyir evi (yol dışında boş yerlere, kendi zemin yüksekliklerine)
  {const sx=SUMMIT.x,sz=SUMMIT.z,used=[];
    const free=(half,minR)=>{for(let r=minR;r<60;r+=3)for(let k=0;k<24;k++){const a=k/24*Math.PI*2+r*0.1,x=sx+Math.cos(a)*r,z=sz+Math.sin(a)*r;let ok=SDF.at(x,z)<-half-3;
        for(const [dx,dz] of [[0,0],[-half,-half],[half,-half],[-half,half],[half,half]]){const ei=MV.edgeInfo(x+dx,z+dz);if(ei.s&&ei.e<ei.s.sw+1.5)ok=false;}
        if(!ok||used.some(u=>Math.hypot(u.x-x,u.z-z)<u.h+half+3))continue;used.push({x,z,h:half});return {x,z,y:hillY(x,z)};}return null;};
    const an=free(3,8);if(an){const {x,z,y}=an;for(let s=0;s<8;s++){const h0=s*5,w=2.6-s*0.25,c=s%2?0xd23b3b:0xf2f2f0;rBox(x-w,y+h0-(s?0:2),z-w,x+w,y+h0+5,z+w,c,s===0);}}
    const lf=free(4,10);if(lf){const {x:fx,z:fz,y}=lf;const lh=new THREE.Mesh(new THREE.CylinderGeometry(2.2,3,20,14),new THREE.MeshLambertMaterial({color:0xf4f1ea}));lh.position.set(fx,y+8,fz);lh.castShadow=true;scene.add(lh);circCol(fx,fz,3);
      const top=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,3,14),new THREE.MeshLambertMaterial({color:0xfff2b0,emissive:0xffd25a,emissiveIntensity:0.6}));top.position.set(fx,y+19.5,fz);scene.add(top);
      const cap=new THREE.Mesh(new THREE.ConeGeometry(3,3,14),new THREE.MeshLambertMaterial({color:0xd23b3b}));cap.position.set(fx,y+22.5,fz);scene.add(cap);glowStatic([[fx,y+19.5,fz,1,0.85,0.5,14]]);}
    const hs=free(6,12);if(hs){const {x,z,y}=hs;rBox(x-5,y-2,z-4,x+5,y+4,z+4,0xdedad2,true);gable(x-5,z-4,x+5,z+4,y+4,2.2,0x6b4a33);footprints.push([x-5,z-4,x+5,z+4]);RLANDMARKS.push({sign:'FENER TEPESİ',bg:'#2c3e50',x:x,y:y+1.6,z:z+4.1,rot:0,w:8});}
    for(let k=0;k<24;k++){const a=k/24*Math.PI*2,x=sx+Math.cos(a)*24,z=sz+Math.sin(a)*24;if(MV.edgeInfo(x,z).e<1.5||SDF.at(x,z)>-1)continue;const y=hillY(x,z);rBox(x-0.1,y-0.5,z-0.1,x+0.1,y+1.0,z+0.1,0x8a8f96);}
  }
  // ---- Blackrock Cezaevi
  {const a=A2W(570,834),b=A2W(697,874),x0=a.x,z0=a.z,x1=b.x,z1=b.z,gate=A2W(634,834).x,H=7.5,wc=0x8a8d8f;
    const lane=MV.roads.find(r=>r.name==='Blackrock Gate');
    rBox(x0,0,z1-1.2,x1,H,z1,wc,true);rBox(x0,0,z0,x0+1.2,H,z1,wc,true);rBox(x1-1.2,0,z0,x1,H,z1,wc,true);
    rBox(x0,0,z0,gate-8,H,z0+1.2,wc,true);rBox(gate+8,0,z0,x1,H,z0+1.2,wc,true);rBox(gate-8,H-1.5,z0,gate+8,H,z0+1.2,wc);
    for(const [x,z] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1],[gate-9,z0],[gate+9,z0]]){rBox(x-2.4,0,z-2.4,x+2.4,H+5,z+2.4,0x979691,true);rBox(x-2.6,H+5,z-2.6,x+2.6,H+5.6,z+2.6,0x465b65);glowStatic([[x,H+6,z,1,0.95,0.8,3]]);}
    for(const [u0,v0,u1,v1] of [[585,848,620,868],[642,848,682,868],[605,838,662,846]]){const p=A2W(u0,v0),q=A2W(u1,v1);if(MV.onRoad((p.x+q.x)/2,(p.z+q.z)/2,4))continue;rBox(p.x,0,p.z,q.x,9,q.z,0x84888a,true);footprints.push([p.x,p.z,q.x,q.z]);
      for(let x=p.x+2;x<q.x-1;x+=2.2)for(const zz of [p.z-0.05,q.z+0.05])rBox(x,3,zz-0.04,x+0.7,4.2,zz+0.04,0x4e5c61);}
    RLANDMARKS.push({sign:'BLACKROCK CEZAEVİ',bg:'#2b2f36',x:gate,y:H+0.6,z:z0-0.2,rot:Math.PI,w:12});}
  // ---- liman vinçleri ve konteynerler (Güney Rıhtımı)
  {const cr=new GB(),metal=C(0xdd9b49),brace=C(0xb88147);
    for(const p of SITES.cranes){const x=p.x,z=p.z;for(const s of [-1,1])for(const t of [-1,1])cr.box(x+s*4-0.35,0,z+t*4-0.35,x+s*4+0.35,18,z+t*4+0.35,metal);
      cr.box(x-5,18,z-5,x+5,19.4,z+5,metal);cr.box(x-1.2,18.5,z-5,x+1.2,19.6,z+28,brace);cr.box(x-2,19.4,z-3,x+2,22,z+1,C(0xbe975f));for(const s of [-1,1])for(const t of [-1,1])circCol(x+s*4,z+t*4,0.6);}
    meshFrom(cr,MAT.roof);}
  // ---- marinalar: tekneler
  {const spots=[[962,430],[985,428],[1005,440],[1095,740],[1120,748],[1140,742],[1160,752],[900,440],[1210,600],[1255,450]];
    const hullG=new THREE.BoxGeometry(3.2,1.2,10),cabG=new THREE.BoxGeometry(2.6,1.4,4.5);
    for(const [u,v] of spots){let p=A2W(u,v);for(let k=0;k<30&&SDF.at(p.x,p.z)<8;k++){p={x:p.x+RR(-6,6),z:p.z+RR(0,6)};}if(SDF.at(p.x,p.z)<6)continue;
      const g=new THREE.Group(),hull=new THREE.Mesh(hullG,new THREE.MeshLambertMaterial({color:pick([0xffffff,0xf2f2ee,0x1f2a44,0xe8eef2])}));hull.position.y=0.1;const cab=new THREE.Mesh(cabG,new THREE.MeshLambertMaterial({color:pick([0xffffff,0xdfe6ec])}));cab.position.set(0,1.3,-0.6);
      const glass=new THREE.Mesh(new THREE.BoxGeometry(2.65,0.5,4.4),new THREE.MeshLambertMaterial({color:0x2a3a4a}));glass.position.set(0,1.5,-0.6);g.add(hull,cab,glass);g.position.set(p.x,WATER_Y,p.z);g.rotation.y=RR(0,6.28);hull.castShadow=true;scene.add(g);BOATS.push({g,ph:RR(0,6)});}}
  // ---- plaj: cankurtaran kuleleri
  {const cols=[0xff7eb6,0x3fd0ff,0xffd23f,0x7dffa8,0xb15cff];let i=0;
    for(let v=200;v<740;v+=62){let p=null;for(let u=1300;u>1100;u-=2){const q=A2W(u,v);if(SDF.at(q.x,q.z)<-14){p=q;break;}}if(!p||beachK(p.x,p.z)<=0||MV.edgeInfo(p.x,p.z).e<12||onPier(p.x,p.z)||Math.abs(p.z-SITES.pier.z)<14)continue;
      const y=terrainY(p.x,p.z),c=cols[i++%cols.length];for(const s of [-1,1])for(const t of [-1,1])rBox(p.x+s*1.3-0.08,y-0.5,p.z+t*1.3-0.08,p.x+s*1.3+0.08,y+2.6,p.z+t*1.3+0.08,0xf2f2ee);
      rBox(p.x-1.8,y+2.6,p.z-1.8,p.x+1.8,y+2.8,p.z+1.8,0xf2f2ee);rBox(p.x-1.5,y+2.8,p.z-1.5,p.x+1.5,y+4.6,p.z+1.5,c,true);rBox(p.x-1.8,y+4.6,p.z-1.8,p.x+1.8,y+4.9,p.z+1.8,0xf2f2ee);}}
  for(const k of ['office','glass','stucco','brick','ind'])meshFrom(RCH[k],FACADE[k].mat);meshFrom(RCH.shop,SHOP_MAT);meshFrom(RCH.roof,MAT.roof);meshFrom(RCH.neon,NEON_MAT,false,false);
  for(const l of RLANDMARKS){const m=new THREE.Mesh(new THREE.PlaneGeometry(l.w,l.w/4.2),new THREE.MeshBasicMaterial({map:makeSignTex(l.sign,l.bg,'#ffffff'),side:THREE.DoubleSide}));m.position.set(l.x,l.y+l.w/8.4,l.z);m.rotation.y=l.rot;scene.add(m);}
})();
// ---- yol boyunca giden betikli arabalar (hikâye)
function pathDrive(c,pts,i,dir,spd,lane,dt){
  const n=pts.length;let k=c.pk??i;const look=6;
  {let bd=Math.hypot(pts[k].x-c.x,pts[k].z-c.z);for(let j=k+dir,m=0;m<14&&j>=0&&j<n;j+=dir,m++){const d=Math.hypot(pts[j].x-c.x,pts[j].z-c.z);if(d<bd){bd=d;k=j;}}}
  c.pk=k;const tk=clamp(k+dir*look,0,n-1),a=pts[Math.max(0,tk-1)],b=pts[Math.min(n-1,tk+1)];let tx=(b.x-a.x)*dir,tz=(b.z-a.z)*dir;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
  if(c._dgT>0)c._dgT-=dt;const ln=lane-(c._dgT>0?3.2:0),gx=pts[tk].x-tz*ln,gz=pts[tk].z+tx*ln;const want=Math.atan2(gx-c.x,gz-c.z),d=angDiff(c.h,want);
  c.input.steer=clamp(-d*2.2,-1,1);const sp=c.speed,curve=Math.abs(d)>0.35?0.6:1;let blocked=false;
  let bo=null;for(const o of cars){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z;if(dx*dx+dz*dz>200)continue;const fwd=dx*Math.sin(c.h)+dz*Math.cos(c.h),lat=Math.abs(dx*Math.cos(c.h)-dz*Math.sin(c.h)),still=Math.abs(o.speed)<1&&o!==player.car;if(fwd>0&&fwd<14&&lat<(still?1.9:2.5)){blocked=true;bo=still?o:null;break;}}
  // duran bir araç yolu kesiyorsa bir süre sonra yanından dolaş
  if(bo&&!(c._dgT>0)){c._bt=(c._bt||0)+dt;if(c._bt>1.4){c._dgT=2.6;c._bt=0;}}else if(!bo)c._bt=0;if(c._dgT>0&&bo)blocked=false;
  if(!blocked&&player.state==='foot'&&!player.car){const dx=player.x-c.x,dz=player.z-c.z,fwd=dx*Math.sin(c.h)+dz*Math.cos(c.h),lat=Math.abs(dx*Math.cos(c.h)-dz*Math.sin(c.h));if(fwd>0&&fwd<10&&lat<2)blocked=true;}
  c.input.brake=blocked&&sp>1;c.input.thr=blocked?0:(sp<spd*curve?1:0);c.input.hb=false;
  return k===(dir>0?n-1:0)||(dir>0?k>=n-3:k<=2);
}
// bir yol hattının yoğunlaştırılmış noktaları (aynı adlı parçalar zincir sırasıyla)
function roadLine(name){const L=MV.lines.find(l=>l.name===name);if(!L)return[];const out=[];for(let i=0;i<L.pts.length-1;i++){const a=L.pts[i],b=L.pts[i+1],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/5));for(let k=0;k<n;k++)out.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});}out.push(L.pts[L.pts.length-1]);return out;}
// rota içindeki geri dönüş sivri uçlarını sil (yol dışındaki ara noktaya gidip geri dönme)
function despike(pts){const o=[];for(const p of pts){o.push(p);while(o.length>=3){const a=o[o.length-3],b=o[o.length-2],c=o[o.length-1],abx=b.x-a.x,abz=b.z-a.z,bcx=c.x-b.x,bcz=c.z-b.z,la=Math.hypot(abx,abz),lb=Math.hypot(bcx,bcz);
  if(la<0.05){o.splice(o.length-2,1);continue;}if(lb<0.05){o.pop();continue;}if((abx*bcx+abz*bcz)/(la*lb)<-0.8){o.splice(o.length-2,1);continue;}break;}}return o;}
function routePts(...wp){let out=[];for(let i=0;i<wp.length-1;i++){const r=MV.route(wp[i],wp[i+1]);if(out.length)r.shift();out=out.concat(r);}out=despike(out);
  const d=[];for(let i=0;i<out.length-1;i++){const a=out[i],b=out[i+1],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/5));for(let k=0;k<n;k++)d.push({x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n});}if(out.length)d.push(out[out.length-1]);return d;}
function updateRegion(dt){updateDCull(dt);const t=now()/1000;for(const b of BOATS){b.g.position.y=WATER_Y+Math.sin(t*0.9+b.ph)*0.12;b.g.rotation.z=Math.sin(t*0.7+b.ph)*0.03;}}
function drawRegionMinimap(g,X,Z,k){}
