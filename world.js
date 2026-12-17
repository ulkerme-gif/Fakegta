'use strict';
// PALMERA VI — dünya: Metro Vice adaları, girilebilen binalar, gökyüzü, su, ışık
// ================= WORLD GENERATION =================
const COL={sidewalk:C(0xd0cabd),curb:C(0xa39d92),grass:C(0x6a9a46),concrete:C(0xb4afa5),sand:C(0xe8d5a0),dirt:C(0xa89a7c),yellow:C(0xf0c63a),white:C(0xf2f2ea)};
const OFFICE_C=[0xd9d4c7,0xa8b6c2,0xcabfa9,0x92a6b8,0xe8e3d8,0xb9a68e,0x9fb0a0];
const STUCCO_C=[0xf2c7a2,0xeadab6,0xf1b98e,0xdaa27d,0xbcd9d1,0xf5e6c8,0xe8b7a9,0xcdd8a6,0xf3d3a0];
const IND_C=[0x9b9584,0xb4a68b,0x8c9094,0xa7775b,0xc3b9a4];
const HOUSE_C=[0xf5dab2,0xf2c6c6,0xcbe1da,0xf6e8b4,0xd9c6e7,0xf7f3ea,0xeacaa6,0xbfd5ef];
const ROOF_TILE=[0xb5573b,0x9c4b34,0xc46d46,0x6e5242,0x56606b];
const ROOF_FLAT=[0x8f8c86,0xa09c94,0x7d7b77,0x96918a];
const GLASS_C=[0x9fb8cc,0x8fb3b0,0xc2ae92,0xa9b4c8,0x86a2bc,0xc4ccd4];
const BRICK_C=[0xffffff,0xf3e4dc,0xead9c9,0xffeee2];
// dekor için ayrı rastgele sayı üreteci: şehir yerleşimi önceki sürümle aynı kalır
const drand=mulberry32(777001);const DR=(a,b)=>a+(b-a)*drand();const dpick=a=>a[Math.floor(drand()*a.length)];
let CUR_D='';

const chunks=new Map();const CHS=300;
function chunk(x,z){const k=Math.floor((x+3000)/CHS)*1000+Math.floor((z+3000)/CHS);let c=chunks.get(k);if(!c){c={office:new GB(),glass:new GB(),stucco:new GB(),brick:new GB(),ind:new GB(),shop:new GB(),roof:new GB(),neon:new GB()};chunks.set(k,c);}return c;}
// zemin, yol, kaldırım, çizgi, köprü: her biri bölgelere ayrılır (görünmeyen çizilmez)
const LAYERS=new Map();
function layer(name,x,z){const k=name+':'+Math.floor((x+3000)/CHS)+','+Math.floor((z+3000)/CHS);let g=LAYERS.get(k);if(!g){g=new GB();g.layer=name;LAYERS.set(k,g);}return g;}
const bbGB=new GB(), bbFrameGB=new GB();

const palmList=[], treeList=[], lampList=[], footprints=[], policeSpots=[];
const PROPS={tlight:[],bench:[],bin:[],hydrant:[],busstop:[],bush:[],manhole:[],tank:[],antenna:[]};
function wallQuads(gb,x0,z0,x1,z1,y0,y1,col,tw,th,uo,yb=0){
  const v0=(y0-yb)/th,v1=(y1-yb)/th,wx=(x1-x0)/tw,wz=(z1-z0)/tw;
  gb.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],col,[uo,v0,uo+wx,v0,uo+wx,v1,uo,v1]);
  gb.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],col,[uo,v0,uo+wx,v0,uo+wx,v1,uo,v1]);
  gb.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],col,[uo,v0,uo+wz,v0,uo+wz,v1,uo,v1]);
  gb.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],col,[uo,v0,uo+wz,v0,uo+wz,v1,uo,v1]);
}
const CORNICE={office:0xd8d4cc,glass:0x5a6068,stucco:0xf4f1ea,brick:0xe2d9cc,ind:0x7d7a74};
function addBuilding(ch,kind,x0,z0,x1,z1,y0,y1,col,roofCol,yb){
  wallQuads(ch[kind],x0,z0,x1,z1,y0,y1,col,FACADE[kind].w,FACADE[kind].h,Math.floor(rand()*4)*0.25,yb===undefined?0.25:yb);
  const rc=roofCol||C(pick(ROOF_FLAT)),o=kind==='glass'?0.1:kind==='ind'?0.12:0.32,ch2=kind==='glass'?0.55:0.45;
  ch.roof.box(x0-o,y1-ch2,z0-o,x1+o,y1,z1+o,kind==='office'?col.clone().multiplyScalar(0.92):C(CORNICE[kind]),{topColor:rc,bottom:true});
}
// zemin kat dükkânları (tabela, tente, vitrin)
function shopBand(ch,x0,z0,x1,z1,y0){
  const h=4.4,y1=y0+h,tw=17.6,uo=Math.floor(drand()*4)*0.25;
  const q=(a,b,len)=>{const u1=uo+len/tw;ch.shop.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],WHITE,[uo,0,u1,0,u1,1,uo,1]);};
  q([x1,z0],[x0,z0],x1-x0);q([x0,z1],[x1,z1],x1-x0);q([x1,z1],[x1,z0],z1-z0);q([x0,z0],[x0,z1],z1-z0);
  ch.roof.box(x0-0.18,y1-0.02,z0-0.18,x1+0.18,y1+0.28,z1+0.18,C(0xe6e1d6),{bottom:true});
  return y1+0.28;
}
function billboard(x,z,y,rot,ad){
  const W2=4.2,H=4.2,pH=2.6,s=Math.sin(rot),c=Math.cos(rot),tx=c,tz=-s;
  const P=(l,yy,f)=>[x+tx*l+s*f,yy,z+tz*l+c*f];
  const u0=(ad%2)*0.5,v1=1-Math.floor(ad/2)*0.5,v0=v1-0.5;
  bbGB.quad(P(-W2,y+pH,0.06),P(W2,y+pH,0.06),P(W2,y+pH+H,0.06),P(-W2,y+pH+H,0.06),WHITE,[u0,v0,u0+0.5,v0,u0+0.5,v1,u0,v1]);
  const fc=C(0x3b3f45);
  bbFrameGB.quad(P(W2,y+pH,-0.05),P(-W2,y+pH,-0.05),P(-W2,y+pH+H,-0.05),P(W2,y+pH+H,-0.05),fc);
  for(const l of [-W2*0.6,W2*0.6]){const [px,,pz]=P(l,0,-0.3);bbFrameGB.box(px-0.12,y,pz-0.12,px+0.12,y+pH+H*0.7,pz+0.12,fc);}
  const [ax,,az]=P(0,0,0.4);bbFrameGB.box(Math.min(P(-W2,0,0.25)[0],P(W2,0,0.25)[0])-0.05,y+pH-0.1,Math.min(P(-W2,0,0.25)[2],P(W2,0,0.25)[2])-0.05,Math.max(P(-W2,0,0.55)[0],P(W2,0,0.55)[0])+0.05,y+pH,Math.max(P(-W2,0,0.55)[2],P(W2,0,0.55)[2])+0.05,fc);
  for(const l of [-W2*0.5,0,W2*0.5]){const p=P(l,y+pH+H+0.25,0.5);PROPS_LAMPS.push({x:p[0],y:p[1],z:p[2]});}
}
const PROPS_LAMPS=[];
function roofStuff(ch,x0,z0,x1,z1,y){
  const n=RI(1,3);
  for(let i=0;i<n;i++){const w=Math.min(R(1.5,3.5),(x1-x0)/3),d=Math.min(R(1.5,3.5),(z1-z0)/3);const cx=R(x0+w,x1-w),cz=R(z0+d,z1-d);ch.roof.box(cx-w/2,y,cz-d/2,cx+w/2,y+R(0.8,2),cz+d/2,C(pick([0x9aa0a6,0x7d838a,0xb5b0a8])));}
  const p=0.35,ph=0.7,pc=C(0x8a8680);
  ch.roof.box(x0,y,z0,x1,y+ph,z0+p,pc);ch.roof.box(x0,y,z1-p,x1,y+ph,z1,pc);ch.roof.box(x0,y,z0,x0+p,y+ph,z1,pc);ch.roof.box(x1-p,y,z0,x1,y+ph,z1,pc);
}
function splitLots(x0,z0,x1,z1,mode){
  const g=2.5;
  if(mode===1) return [{x0,z0,x1,z1}];
  if(mode===2){ if(rand()<0.5){const m=lerp(x0,x1,R(0.4,0.6));return [{x0,z0,x1:m-g/2,z1},{x0:m+g/2,z0,x1,z1}];} const m=lerp(z0,z1,R(0.4,0.6));return [{x0,z0,x1,z1:m-g/2},{x0,z0:m+g/2,x1,z1}]; }
  const mx=lerp(x0,x1,R(0.42,0.58)),mz=lerp(z0,z1,R(0.42,0.58));
  return [{x0,z0,x1:mx-g/2,z1:mz-g/2},{x0:mx+g/2,z0,x1,z1:mz-g/2},{x0,z0:mz+g/2,x1:mx-g/2,z1},{x0:mx+g/2,z0:mz+g/2,x1,z1}];
}
function tower(ch,l,hmin,hmax,colors,kind){
  const ins=R(0.5,2.5);const x0=l.x0+ins,x1=l.x1-ins,z0=l.z0+ins,z1=l.z1-ins;
  if(x1-x0<6||z1-z0<6) return;
  const H=R(hmin,hmax),y0=0.25;let col=C(pick(colors)),k=kind;
  if(kind==='office'&&drand()<(CUR_D==='downtown'?0.55:0.3)){k='glass';col=C(dpick(GLASS_C));}
  else if(kind==='stucco'&&drand()<0.42){k='brick';col=C(dpick(BRICK_C));}
  const shops=(kind==='stucco'||(kind==='office'&&H<36))&&CUR_D!=='beach'&&H>9&&drand()<0.8;
  let yb=y0;if(shops)yb=shopBand(ch,x0,z0,x1,z1,y0);
  if(kind==='office'&&H>40&&rand()<0.6&&x1-x0>14&&z1-z0>14){
    const h1=H*R(0.55,0.75);addBuilding(ch,k,x0,z0,x1,z1,yb,h1,col,undefined,yb);
    const s=R(2.5,4.5);addBuilding(ch,k,x0+s,z0+s,x1-s,z1-s,h1,H,col,undefined,yb);roofStuff(ch,x0+s,z0+s,x1-s,z1-s,H);
    if(drand()<0.7)PROPS.antenna.push({x:(x0+x1)/2+DR(-2,2),z:(z0+z1)/2+DR(-2,2),y:H,s:DR(1.2,2.2),r:DR(0,6)});
  } else {
    addBuilding(ch,k,x0,z0,x1,z1,yb,H,col,undefined,yb); roofStuff(ch,x0,z0,x1,z1,H);
    if((k==='stucco'||k==='brick')&&H<34&&drand()<0.45){const tx=DR(x0+2.5,x1-2.5),tz=DR(z0+2.5,z1-2.5);PROPS.tank.push({x:tx,z:tz,y:H,s:DR(0.8,1.15),r:DR(0,6)});}
    else if((k==='office'||k==='glass')&&H>45&&drand()<0.6)PROPS.antenna.push({x:(x0+x1)/2,z:(z0+z1)/2,y:H,s:DR(1.2,2.4),r:DR(0,6)});
    if((CUR_D==='mixed'||CUR_D==='industrial')&&H<24&&H>8&&drand()<0.16&&x1-x0>10&&z1-z0>10){
      const sd=dpick(['N','S','E','W']),cx=(x0+x1)/2,cz=(z0+z1)/2;
      const pos={N:[cx,z0+1.2,Math.PI],S:[cx,z1-1.2,0],E:[x1-1.2,cz,Math.PI/2],W:[x0+1.2,cz,-Math.PI/2]}[sd];billboard(pos[0],pos[1],H,pos[2],Math.floor(drand()*4));}
  }
  boxCol(x0,z0,x1,z1,H); footprints.push([x0,z0,x1,z1]);
}
// müstakil ev: kapı yola bakar (front: N/S/E/W), yb: zemin yüksekliği
function addHouse(ch,cx,cz,w,d,h,wallCol,roofCol,yb=0,front='S',ylo){
  const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y0=yb+0.02,y1=y0+h,o=0.5,rh=Math.min(w,d)*0.35,yr=y1+rh,ye=y1-0.2;
  wallQuads(ch.stucco,x0,z0,x1,z1,ylo??(yb-0.3),y1,wallCol,12,7,0,y0);
  if(w>=d){
    ch.roof.quad([x1+o,ye,z0-o],[x0-o,ye,z0-o],[x0-o,yr,cz],[x1+o,yr,cz],roofCol);
    ch.roof.quad([x0-o,ye,z1+o],[x1+o,ye,z1+o],[x1+o,yr,cz],[x0-o,yr,cz],roofCol);
    ch.roof.tri([x1,y1,z1],[x1,y1,z0],[x1,yr,cz],wallCol); ch.roof.tri([x0,y1,z0],[x0,y1,z1],[x0,yr,cz],wallCol);
  } else {
    ch.roof.quad([x1+o,ye,z1+o],[x1+o,ye,z0-o],[cx,yr,z0-o],[cx,yr,z1+o],roofCol);
    ch.roof.quad([x0-o,ye,z0-o],[x0-o,ye,z1+o],[cx,yr,z1+o],[cx,yr,z0-o],roofCol);
    ch.roof.tri([x1,y1,z0],[x0,y1,z0],[cx,yr,z0],wallCol); ch.roof.tri([x0,y1,z1],[x1,y1,z1],[cx,yr,z1],wallCol);
  }
  // kapı, sundurma, baca (yola bakan yüzde)
  const dc=C(0x5a3d2b),tc=C(0xf4f1ea),pc=C(0xc9c2b4);
  if(front==='S'||front==='N'){const z=front==='S'?z1:z0,s=front==='S'?1:-1,zz=z+s*0.06;
    ch.roof.box(cx-0.6,y0,Math.min(z,zz),cx+0.6,y0+2.2,Math.max(z,zz),dc);ch.roof.box(cx-0.75,y0+2.2,Math.min(z,z+s*0.08),cx+0.75,y0+2.32,Math.max(z,z+s*0.08),tc);
    ch.roof.box(cx-1.4,y0-0.2,Math.min(z,z+s*1.2),cx+1.4,y0+0.18,Math.max(z,z+s*1.2),pc);
    for(const sx of [-1,1])if(drand()<0.8)PROPS.bush.push({x:cx+sx*DR(2.2,Math.max(2.3,w/2-0.6)),z:z+s*0.9,y:yb,s:DR(0.6,0.9),r:DR(0,6)});}
  else{const x=front==='E'?x1:x0,s=front==='E'?1:-1,xx=x+s*0.06;
    ch.roof.box(Math.min(x,xx),y0,cz-0.6,Math.max(x,xx),y0+2.2,cz+0.6,dc);ch.roof.box(Math.min(x,x+s*0.08),y0+2.2,cz-0.75,Math.max(x,x+s*0.08),y0+2.32,cz+0.75,tc);
    ch.roof.box(Math.min(x,x+s*1.2),y0-0.2,cz-1.4,Math.max(x,x+s*1.2),y0+0.18,cz+1.4,pc);
    for(const sz of [-1,1])if(drand()<0.8)PROPS.bush.push({x:x+s*0.9,z:cz+sz*DR(2.2,Math.max(2.3,d/2-0.6)),y:yb,s:DR(0.6,0.9),r:DR(0,6)});}
  if(drand()<0.6){const chx=x0+w*DR(0.2,0.8),chz=z0+d*0.3;ch.roof.box(chx-0.35,yr-rh*0.5,chz-0.35,chx+0.35,yr+0.5,chz+0.35,C(0xa0523c));}
  boxCol(x0,z0,x1,z1,yr); footprints.push([x0,z0,x1,z1]);
}
function addPalm(x,z,h,y){palmList.push({x,z,h:h||R(6.5,11),rot:R(0,Math.PI*2),y});circCol(x,z,0.35);}
function addTree(x,z,y,s,hh){treeList.push({x,z,s:s||R(2.2,3.4),h:hh||R(2.4,3.6),y});circCol(x,z,0.45);}

const NEON_MAT=new THREE.MeshBasicMaterial({vertexColors:true});
// ================= METRO VICE ŞEHRİNİ KUR =================
const DECO_C=[0xf7b6c8,0xa8e6d8,0xc8b6f2,0xffd2a8,0xa8d8f2,0xfff0b8,0xf9f6ef,0xffc0d6,0x9fe0e0];
const VNEON_C=[0xff3fa4,0x3fe8ff,0xb15cff,0xff8a3f,0x5cff9d];
const VILLA_C=[0xf9f6ef,0xf3e6d0,0xe8f0ee,0xfde9d9,0xeef0f6];
// ---- yollar zincirler hâlinde (2 kollu düğümlerden geçen kesintisiz parçalar)
const CHAINS=[];
(function(){
  const vis=new Set();
  for(const s0 of MV.roads){if(vis.has(s0))continue;vis.add(s0);const segs=[s0];
    const ext=(seg,n,front)=>{let cur=seg;while(n.edges.length===2){const nx=n.edges[0]===cur?n.edges[1]:n.edges[0];if(vis.has(nx))break;vis.add(nx);if(front)segs.unshift(nx);else segs.push(nx);n=nx.a===n?nx.b:nx.a;cur=nx;}return n;};
    const endB=ext(s0,s0.b,false),endA=ext(s0,s0.a,true);
    // nokta dizisi
    const pts=[];let n=endA;pts.push(n);for(const s of segs){n=s.a===n?s.b:s.a;pts.push(n);}
    const ch={segs,nodes:pts,pts:[],bridge:segs.some(s=>s.bridge),kind:segs[0].kind,id:CHAINS.length};
    for(const s of segs)s.chain=ch;
    // tepelerde sık örnekle (yükseklik değişimi için); her noktanın yarı genişliği bitişik parçalardan
    for(let i=0;i<pts.length;i++){const p=pts[i],hwN=Math.max(i>0?segs[i-1].hw:0,i<segs.length?segs[i].hw:0);
      if(i>0){const q=pts[i-1],L=Math.hypot(p.x-q.x,p.z-q.z);const hilly=hillY(p.x,p.z)>0.05||hillY(q.x,q.z)>0.05;const k=hilly?Math.ceil(L/5):1;
        for(let j=1;j<k;j++){const t=j/k;ch.pts.push({x:q.x+(p.x-q.x)*t,z:q.z+(p.z-q.z)*t,hw:segs[i-1].hw,mid:true});}}
      ch.pts.push({x:p.x,z:p.z,hw:hwN,node:p});}
    // uç düğümlerde gerçek yarı genişlik
    const P=ch.pts;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];let tx=b.x-a.x,tz=b.z-a.z;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
      // gönye: bitişik iki parçanın normallerinin ortalaması
      let nx=-tz,nz=tx,f=1;if(i>0&&i<P.length-1){const ax=P[i].x-P[i-1].x,az=P[i].z-P[i-1].z,al=Math.hypot(ax,az)||1,bx=P[i+1].x-P[i].x,bz=P[i+1].z-P[i].z,bl=Math.hypot(bx,bz)||1;
        const n1x=-az/al,n1z=ax/al,n2x=-bz/bl,n2z=bx/bl;nx=n1x+n2x;nz=n1z+n2z;const nl=Math.hypot(nx,nz)||1;nx/=nl;nz/=nl;f=Math.min(1.6,1/Math.max(0.3,nx*n1x+nz*n1z));}
      P[i].nx=nx*f;P[i].nz=nz*f;P[i].tx=tx;P[i].tz=tz;P[i].h=hillY(P[i].x,P[i].z);if(P[i].h>0.01)ch.hilly=true;}
    // yay uzunluğu
    let acc=0;P[0].s=0;for(let i=1;i<P.length;i++){acc+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);P[i].s=acc;}ch.len=acc;
    CHAINS.push(ch);}
})();
// zincir üzerinde s noktasında, merkezden 'off' kadar sağda (yön a→b)
function chainAt(ch,s,off){const P=ch.pts;s=clamp(s,0,ch.len);let i=1;while(i<P.length-1&&P[i].s<s)i++;const a=P[i-1],b=P[i],L=(b.s-a.s)||1,t=clamp((s-a.s)/L,0,1);
  const x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,nx=a.nx+(b.nx-a.nx)*t,nz=a.nz+(b.nz-a.nz)*t,hw=a.hw+(b.hw-a.hw)*t,h=a.h+(b.h-a.h)*t;
  const o=typeof off==='function'?off(hw):off,X=x+nx*o,Z=z+nz*o;return{x:X,z:Z,h:ch.hilly?hillY(X,Z):h,hw,tx:a.tx+(b.tx-a.tx)*t,tz:a.tz+(b.tz-a.tz)*t};}
function insideOther(ch,x,z,m){const L=MV.local(x,z);for(let i=0;i<L.length;i++){const s=L[i];if(s.chain===ch)continue;if(MV.segDist(s,x,z)<=s.hw+m)return true;}return false;}
// bir çizgi boyunca geçerli aralıklar (kesişim noktaları ikiye bölmeyle bulunur)
function runs(ch,off,ok,step=1.5){const out=[];let prev=null,start=0;const n=Math.max(2,Math.ceil(ch.len/step));
  const test=s=>{const p=chainAt(ch,s,off);return ok(p.x,p.z,p);};
  const edge=(a,b,va)=>{for(let k=0;k<7;k++){const m=(a+b)/2;if(test(m)===va)a=m;else b=m;}return va?a:b;};
  for(let k=0;k<=n;k++){const s=ch.len*k/n,v=test(s);if(prev===null){if(v)start=0;}else if(v!==prev){const e=edge(ch.len*(k-1)/n,s,prev);if(v)start=e;else out.push([start,e]);}prev=v;}
  if(prev)out.push([start,ch.len]);return out.filter(r=>r[1]-r[0]>0.3);}
function chainParams(ch,s0,s1,extra){const a=[s0];for(const p of ch.pts)if(p.s>s0+0.05&&p.s<s1-0.05)a.push(p.s);if(extra)for(let s=Math.ceil(s0/extra)*extra;s<s1;s+=extra)a.push(s);a.push(s1);return [...new Set(a)].sort((x,y)=>x-y);}
const COLC={curb:C(0xa39d92),curbD:C(0x8c877e),rail:C(0xd9d6cf),post:C(0x8a8f96),deck:C(0x9a958e),pillar:C(0x7d7a74)};
(function buildRoads(){
  const urban=st=>st==='downtown'||st==='italy'||st==='oldtown'||st==='beach'||st==='deco';
  for(const ch of CHAINS){const P=ch.pts;
    // asfalt şeridi
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],g=layer('road',(a.x+b.x)/2,(a.z+b.z)/2);
      const A=(p,s)=>{const X=p.x+p.nx*p.hw*s,Z=p.z+p.nz*p.hw*s;return [X,(ch.hilly?hillY(X,Z):p.h)+0.02,Z];};const la=A(a,1),ra=A(a,-1),lb=A(b,1),rb=A(b,-1),K=8;
      g.quad(la,lb,rb,ra,WHITE,[la[0]/K,la[2]/K,lb[0]/K,lb[2]/K,rb[0]/K,rb[2]/K,ra[0]/K,ra[2]/K]);}
    for(const p of [P[0],P[P.length-1]]){const g=layer('road',p.x,p.z),K=8,n=16,HY=(X,Z)=>(ch.hilly?hillY(X,Z):p.h)+0.019;for(let k=0;k<n;k++){const a0=k/n*Math.PI*2,a1=(k+1)/n*Math.PI*2;const c=[p.x,HY(p.x,p.z),p.z],X0=p.x+Math.cos(a0)*p.hw,Z0=p.z+Math.sin(a0)*p.hw,X1=p.x+Math.cos(a1)*p.hw,Z1=p.z+Math.sin(a1)*p.hw,q0=[X0,HY(X0,Z0),Z0],q1=[X1,HY(X1,Z1),Z1];
      g.quad(c,q1,q0,c,WHITE,[c[0]/K,c[2]/K,q1[0]/K,q1[2]/K,q0[0]/K,q0[2]/K,c[0]/K,c[2]/K]);}}
    // kaldırımlar (her iki yan)
    const sw=ch.bridge?SW_BRIDGE:SW_W;
    const okSide=(x,z)=>(ch.bridge||SDF.at(x,z)<0.4)&&!insideOther(ch,x,z,-0.02);
    for(const side of [1,-1]){
      const inner=runs(ch,hw=>side*hw,okSide),outer=runs(ch,hw=>side*(hw+sw),okSide);
      for(const o of outer)for(const r of inner){const s0=Math.max(Math.min(o[0],r[0]),0),s1=Math.min(Math.max(o[1],r[1]),ch.len);if(Math.min(o[1],r[1])-Math.max(o[0],r[0])<0.5)continue;
        const ps=chainParams(ch,s0,s1,4);let prev=null;
        for(const s of ps){const pi=chainAt(ch,clamp(s,r[0],r[1]),hw=>side*hw),po=chainAt(ch,clamp(s,o[0],o[1]),hw=>side*(hw+sw));
          const cur={i:[pi.x,pi.h+0.25,pi.z],o:[po.x,po.h+0.25,po.z],ib:[pi.x,pi.h+0.0,pi.z],ob:[po.x,po.h-0.7,po.z]};
          if(prev){const g=layer('walk',cur.i[0],cur.i[2]),K=3;const q=side>0?[cur.i,prev.i,prev.o,cur.o]:[prev.i,cur.i,cur.o,prev.o];
            g.quad(q[0],q[1],q[2],q[3],WHITE,[q[0][0]/K,q[0][2]/K,q[1][0]/K,q[1][2]/K,q[2][0]/K,q[2][2]/K,q[3][0]/K,q[3][2]/K]);
            const cg=layer('curb',cur.i[0],cur.i[2]);
            if(side>0){cg.quad(cur.ib,prev.ib,prev.i,cur.i,COLC.curb);cg.quad(prev.ob,cur.ob,cur.o,prev.o,COLC.curbD);}
            else{cg.quad(prev.ib,cur.ib,cur.i,prev.i,COLC.curb);cg.quad(cur.ob,prev.ob,prev.o,cur.o,COLC.curbD);}}
          prev=cur;}}
    }
    // köprü: güverte yanları, ayaklar, korkuluk
    if(ch.bridge){const wet=(x,z)=>SDF.at(x,z)>-4&&!insideOther(ch,x,z,0.5);
      for(const side of [1,-1]){const off=hw=>side*(hw+sw);
        for(const r of runs(ch,off,wet,2)){const ps=chainParams(ch,r[0],r[1],3);let prev=null;
          for(const s of ps){const p=chainAt(ch,s,off),q=chainAt(ch,s,hw=>side*(hw+sw-0.18));const cur={p,q};
            if(prev){const g=layer('curb',p.x,p.z),A=[prev.p.x,prev.p.h+0.25,prev.p.z],B=[p.x,p.h+0.25,p.z],Ab=[prev.p.x,prev.p.h-1.3,prev.p.z],Bb=[p.x,p.h-1.3,p.z];
              if(side>0)g.quad(Ab,Bb,B,A,COLC.deck);else g.quad(Bb,Ab,A,B,COLC.deck);
              const rA=[prev.q.x,prev.q.h+1.12,prev.q.z],rB=[q.x,q.h+1.12,q.z],rA2=[prev.q.x,prev.q.h+1.24,prev.q.z],rB2=[q.x,q.h+1.24,q.z];
              g.quad(rA,rB,rB2,rA2,COLC.rail);g.quad(rB,rA,rA2,rB2,COLC.rail);}
            prev=cur;}
          for(let s=r[0]+1;s<r[1];s+=2.6){const q=chainAt(ch,s,hw=>side*(hw+sw-0.18));layer('curb',q.x,q.z).box(q.x-0.07,q.h+0.25,q.z-0.07,q.x+0.07,q.h+1.2,q.z+0.07,COLC.post);circCol(q.x,q.z,0.28);}
          // alt yüz ve ayaklar
          for(let s=r[0]+6;s<r[1]-3;s+=19){const c=chainAt(ch,s,0);if(SDF.at(c.x,c.z)<1)continue;const w=c.hw*0.55;layer('curb',c.x,c.z).box(c.x-w,-7,c.z-w,c.x+w,c.h-1.3,c.z+w,COLC.pillar);}
        }}
      const ps=chainParams(ch,0,ch.len,6);for(let k=1;k<ps.length;k++){const a=chainAt(ch,ps[k-1],0),b=chainAt(ch,ps[k],0);if(SDF.at(a.x,a.z)<-2&&SDF.at(b.x,b.z)<-2)continue;
        const L=(p,s)=>[p.x+(-p.tz)*(p.hw+sw)*s,p.h-1.3,p.z+p.tx*(p.hw+sw)*s];const g=layer('curb',a.x,a.z);g.quad(L(b,-1),L(b,1),L(a,1),L(a,-1),COLC.pillar);}
    }
    // yol çizgileri
    const mk=(off,w,col,dash,gap)=>{const ok=(x,z)=>!insideOther(ch,x,z,0.6);for(const r of runs(ch,off,ok,2.5)){
      if(!dash){const ps=chainParams(ch,r[0],r[1],8);for(let k=1;k<ps.length;k++)stripe(ch,ps[k-1],ps[k],off,w,col);}
      else for(let s=r[0]+1;s+dash<r[1];s+=dash+gap)stripe(ch,s,s+dash,off,w,col);}};
    const mid=P[Math.floor(P.length/2)],st=MV.districtAt(mid.x,mid.z).style;
    if(ch.kind!=='lane'){mk(hw=>hw-0.45,0.15,COL.white);mk(hw=>-(hw-0.45),0.15,COL.white);}
    if(ch.kind==='avenue'||ch.kind==='bridge'){mk(0.14,0.12,COL.yellow);mk(-0.14,0.12,COL.yellow);mk(hw=>hw*0.5,0.12,COL.white,3,6);mk(hw=>-hw*0.5,0.12,COL.white,3,6);}
    else if(ch.kind!=='lane')mk(0,0.13,ch.kind==='scenic'?COL.yellow:COL.white,3,4);
    // yaya geçitleri (kavşak uçlarında, şehir içinde)
    if(urban(st))for(const [end,dir] of [[0,1],[ch.len,-1]]){const nd=end===0?ch.nodes[0]:ch.nodes[ch.nodes.length-1];if(nd.edges.length<3)continue;
      const other=Math.max(...nd.edges.filter(e=>e.chain!==ch).map(e=>e.hw));const s=end+dir*(other+1.6);if(s<2||s>ch.len-2)continue;
      const p=chainAt(ch,s,0);for(let lat=-p.hw+0.9;lat<p.hw-0.6;lat+=1.1){stripe(ch,s-1.3,s+1.3,lat,0.55,COL.white);}
}
  }
  function stripe(ch,s0,s1,off,w,col){if(s1-s0<0.05||!w)return;const a=chainAt(ch,s0,off),b=chainAt(ch,s1,off);const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;
    const g=layer('mark',a.x,a.z);g.quad([a.x+nx,a.h+0.035,a.z+nz],[b.x+nx,b.h+0.035,b.z+nz],[b.x-nx,b.h+0.035,b.z-nz],[a.x-nx,a.h+0.035,a.z-nz],col);}
  // kavşak köşeleri: düğüm çevresinde kalan kaldırım alanını doldur
  for(const n of MV.nodes){if(n.edges.length===2)continue;const hwMin=Math.min(...n.edges.map(e=>e.hw)),R1=Math.max(...n.edges.map(e=>e.hw))+SW_W+0.6,h=hillY(n.x,n.z);
    const NA=48,dr=0.9,isB=n.edges.some(e=>e.bridge);
    const ok=(x,z)=>{const ei=MV.edgeInfo(x,z);return ei.s&&ei.e>0.02&&ei.e<=ei.s.sw&&(isB||SDF.at(x,z)<0.4);};
    for(let r=hwMin;r<R1;r+=dr)for(let k=0;k<NA;k++){const a0=k/NA*Math.PI*2,a1=(k+1)/NA*Math.PI*2,am=(a0+a1)/2,rm=r+dr/2;
      if(!ok(n.x+Math.cos(am)*rm,n.z+Math.sin(am)*rm))continue;
      const pt=(a,rr)=>{const px=n.x+Math.cos(a)*rr,pz=n.z+Math.sin(a)*rr;return [px,(h>0.01?hillY(px,pz):0)+0.25,pz];};const q=[pt(a0,r),pt(a1,r),pt(a1,r+dr),pt(a0,r+dr)],K=3,g=layer('walk',n.x,n.z);
      g.quad(q[0],q[1],q[2],q[3],WHITE,[q[0][0]/K,q[0][2]/K,q[1][0]/K,q[1][2]/K,q[2][0]/K,q[2][2]/K,q[3][0]/K,q[3][2]/K]);
      if(!ok(n.x+Math.cos(am)*(r-dr/2),n.z+Math.sin(am)*(r-dr/2))){const b0=[q[0][0],q[0][1]-0.27,q[0][2]],b1=[q[1][0],q[1][1]-0.27,q[1][2]];layer('curb',n.x,n.z).quad(b0,b1,q[1],q[0],COLC.curb);}}}
})();
// ---- arazi (ızgara; kıyılar SDF'den yumuşak eğimle)
const GROUND_LAYERS=[];
(function buildTerrain(){
  const S=isTouch?7:5.5,X0=MAPB.x0-150,X1=MAPB.x1+150,Z0=MAPB.z0-150,Z1=MAPB.z1+150,nx=Math.ceil((X1-X0)/S)+1,nz=Math.ceil((Z1-Z0)/S)+1;
  const H=new Float32Array(nx*nz),SD=new Float32Array(nx*nz),col=new Float32Array(nx*nz*3),wt=new Float32Array(nx*nz*4);
  const WGT={park:[1,0,0,0],residential:[0.85,0,0,0.15],hills:[0.9,0,0.1,0],estate:[0.9,0.05,0,0.05],downtown:[0.1,0,0,0.9],italy:[0.15,0,0.05,0.8],oldtown:[0.2,0,0.1,0.7],beach:[0.1,0.3,0,0.6],deco:[0.15,0.2,0,0.65],industrial:[0.05,0,0.7,0.25],docks:[0,0,0.6,0.4],airport:[0.75,0,0.05,0.2],prison:[0.4,0,0.6,0]};
  const rr=mulberry32(4242);
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+i*S,z=Z0+j*S,k=j*nx+i,s=SDF.at(x,z);SD[k]=s;let y=terrainY(x,z);if(y>0.05&&s<0){const ei=MV.edgeInfo(x,z);if(ei.s&&ei.e<ei.s.sw-0.3)y-=ei.e<0?0.7:0.45;}H[k]=y;
    let w=[0,1,0,0];let tint=0.92+rr()*0.12,cr=1,cg=1,cb=1;
    if(s<0){const st=MV.districtAt(x,z).style;w=(WGT[st]||[1,0,0,0]).slice();const bk=beachK(x,z);
      if(bk>0&&s>-75){const t=bk*clamp((s+75)/12,0,1);w=w.map((v,q)=>q===1?v+(1-v)*t:v*(1-t));}
      if(s>-2.5&&bk<=0){w=[0,0,1,0];cr=0.78;cg=0.76;cb=0.74;}// taşlık kıyı
      if(inRunway(x,z,26)){w=[0.15,0,0,0.85];}
      const hy=hillY(x,z);if(hy>18){const t=clamp((hy-18)/12,0,0.45);w=w.map((v,q)=>q===2?v+t:v*(1-t));}}
    else{w=[0,1,0,0];const d=clamp(s/30,0,1);cr=0.82-d*0.3;cg=0.86-d*0.25;cb=0.8-d*0.1;}
    col[k*3]=cr*tint;col[k*3+1]=cg*tint;col[k*3+2]=cb*tint;wt.set(w,k*4);}
  // bölgelere ayrılmış meshler
  const CS=Math.round(CHS/S);
  for(let cj=0;cj<nz-1;cj+=CS)for(let ci=0;ci<nx-1;ci+=CS){
    const i1=Math.min(nx-1,ci+CS),j1=Math.min(nz-1,cj+CS);let any=false;
    for(let j=cj;j<=j1&&!any;j++)for(let i=ci;i<=i1;i++)if(SD[j*nx+i]<26){any=true;break;}if(!any)continue;
    const vw=i1-ci+1,vh=j1-cj+1,pos=new Float32Array(vw*vh*3),c3=new Float32Array(vw*vh*3),w4=new Float32Array(vw*vh*4),uv=new Float32Array(vw*vh*2),idx=[];
    for(let j=cj;j<=j1;j++)for(let i=ci;i<=i1;i++){const k=j*nx+i,v=(j-cj)*vw+(i-ci),x=X0+i*S,z=Z0+j*S;pos[v*3]=x;pos[v*3+1]=H[k];pos[v*3+2]=z;uv[v*2]=x;uv[v*2+1]=z;
      c3[v*3]=col[k*3];c3[v*3+1]=col[k*3+1];c3[v*3+2]=col[k*3+2];w4.set(wt.subarray(k*4,k*4+4),v*4);}
    for(let j=cj;j<j1;j++)for(let i=ci;i<i1;i++){const k=j*nx+i;if(SD[k]>26&&SD[k+1]>26&&SD[k+nx]>26&&SD[k+nx+1]>26)continue;
      const a=(j-cj)*vw+(i-ci),b=a+1,c=a+vw,d=c+1;idx.push(a,c,b,b,c,d);}
    if(!idx.length)continue;
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(c3,3));g.setAttribute('sw',new THREE.BufferAttribute(w4,4));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();GROUND_LAYERS.push(g);}
})();
// ---- arsalar: genel binalar
function buildLot(l){
  const ch=chunk((l.x0+l.x1)/2,(l.z0+l.z1)/2);CUR_D=l.style;const yb=l.y,ylo=Math.min(l.yLow,yb)-0.5;
  const ins=l.kind==='house'?0:DR(0.2,0.9);const x0=l.x0+ins,x1=l.x1-ins,z0=l.z0+ins,z1=l.z1-ins,W=x1-x0,D=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;
  if(l.kind==='house'){
    if(l.style==='residential'){const w=Math.min(W,DR(9,12.5)),d=Math.min(D,DR(8,11));addHouse(ch,cx,cz,w,d,pick([3.6,3.6,6.8]),C(pick(HOUSE_C)),C(pick(ROOF_TILE)),yb,l.front,ylo);}
    else{// villa: düz çatılı modern ya da kiremitli büyük ev
      if(drand()<0.55){const H=pick([3.8,7.2]),col=C(dpick(VILLA_C));addBuilding(ch,'stucco',x0,z0,x1,z1,ylo,yb+H,col,C(0xe9e4da),yb);
        if(H>5&&W>9){const s=DR(2,3.5);addBuilding(ch,'stucco',x0+s,z0+s*0.6,x1-s*0.4,z1-s,yb+H,yb+H+3.2,col,C(0xe9e4da),yb);}
        boxCol(x0,z0,x1,z1,yb+H);footprints.push([x0,z0,x1,z1]);}
      else addHouse(ch,cx,cz,W,D,pick([3.8,7]),C(dpick(VILLA_C)),C(pick(ROOF_TILE)),yb,l.front,ylo);
      // havuz (arka bahçede, yer varsa)
      if((l.style==='estate'||l.style==='hills')&&drand()<0.4){const n={N:[0,1],S:[0,-1],E:[-1,0],W:[1,0]}[l.front];const pw=7,pd=4,px=cx+n[0]*(W/2+5),pz=cz+n[1]*(D/2+5);
        const r={x0:px-pw/2-1,x1:px+pw/2+1,z0:pz-pd/2-1,z1:pz+pd/2+1};if(!PLAN.overlaps(r,0.3)&&PLAN.onLand(r,2)&&PLAN.roadClear(r,0.5)&&Math.abs(hillY(px,pz)-yb)<0.8){const yy=hillY(px,pz);
          ch.roof.box(r.x0,yy-0.3,r.z0,r.x1,yy+0.32,r.z1,C(0xf2efe8));POOLS.push({x0:px-pw/2,x1:px+pw/2,z0:pz-pd/2,z1:pz+pd/2,y:yy+0.3});boxCol(r.x0,r.z0,r.x1,r.z1,yy+0.35);}}}
    return;}
  if(l.kind==='ind'){const H=l.h,col=C(pick(IND_C));addBuilding(ch,'ind',x0,z0,x1,z1,ylo,yb+H,col,C(pick([0x9aa0a6,0x8d949a,0xa8a39a])),yb);boxCol(x0,z0,x1,z1,yb+H);footprints.push([x0,z0,x1,z1]);
    if(drand()<0.35)PROPS.tank.push({x:DR(x0+3,x1-3),z:DR(z0+3,z1-3),y:yb+H,s:DR(0.9,1.4),r:DR(0,6)});
    if(l.style==='industrial'&&drand()<0.25){const bx=x0+W*0.25,bz=z0+D*0.3;ch.roof.box(bx-0.9,yb+H,bz-0.9,bx+0.9,yb+H+9,bz+0.9,C(0x92756f));ch.roof.box(bx-1,yb+H+6,bz-1,bx+1,yb+H+6.8,bz+1,C(0xd7b59d));}
    return;}
  // orta ve yüksek katlı
  let H=l.h,k=l.kind,col;
  if(l.style==='beach'||l.style==='deco'){k='stucco';col=C(dpick(DECO_C));}
  else if(k==='office'){if(drand()<0.55){k='glass';col=C(dpick(GLASS_C));}else col=C(pick(OFFICE_C));}
  else{if(drand()<0.38){k='brick';col=C(dpick(BRICK_C));}else col=C(pick(STUCCO_C));}
  if(yb>0.05||ylo<-0.2)ch.roof.box(x0-0.2,ylo,z0-0.2,x1+0.2,yb+0.3,z1+0.2,C(0xb9b2a6));
  const shops=!l.inner&&(k==='stucco'||k==='brick'||(H<40&&(k==='office'||k==='glass')))&&H>8&&drand()<0.8;
  let ys=yb;if(shops)ys=shopBand(ch,x0,z0,x1,z1,yb);
  if((k==='office'||k==='glass')&&H>42&&W>15&&D>15&&drand()<0.6){const h1=yb+H*DR(0.5,0.72);addBuilding(ch,k,x0,z0,x1,z1,ys,h1,col,undefined,ys);
    const s=DR(2.2,4);addBuilding(ch,k,x0+s,z0+s,x1-s,z1-s,h1,yb+H,col,undefined,ys);roofStuff(ch,x0+s,z0+s,x1-s,z1-s,yb+H);
    if(drand()<0.7)PROPS.antenna.push({x:cx+DR(-2,2),z:cz+DR(-2,2),y:yb+H,s:DR(1.2,2.2),r:DR(0,6)});}
  else{addBuilding(ch,k,x0,z0,x1,z1,ys,yb+H,col,undefined,ys);roofStuff(ch,x0,z0,x1,z1,yb+H);
    if((k==='stucco'||k==='brick')&&H<34&&drand()<0.45)PROPS.tank.push({x:DR(x0+2.5,x1-2.5),z:DR(z0+2.5,z1-2.5),y:yb+H,s:DR(0.8,1.15),r:DR(0,6)});
    else if((k==='office'||k==='glass')&&H>45&&drand()<0.6)PROPS.antenna.push({x:cx,z:cz,y:yb+H,s:DR(1.2,2.4),r:DR(0,6)});
    if((l.style==='italy'||l.style==='oldtown'||l.style==='industrial')&&H<24&&H>8&&drand()<0.14&&W>10&&D>10){const pos={N:[cx,z0+1.2,Math.PI],S:[cx,z1-1.2,0],E:[x1-1.2,cz,Math.PI/2],W:[x0+1.2,cz,-Math.PI/2]}[dpick(['N','S','E','W'])];billboard(pos[0],pos[1],yb+H,pos[2],Math.floor(drand()*4));}}
  // Vice neon şeritleri (plaj ve Ocean Drive art deco otelleri)
  if(l.style==='beach'||l.style==='deco'){const nc=C(dpick(VNEON_C)),t=0.22,y1=yb+H-0.9,n=ch.neon;
    n.box(x0-0.08,y1,z0-0.08,x1+0.08,y1+t,z0+0.02,nc);n.box(x0-0.08,y1,z1-0.02,x1+0.08,y1+t,z1+0.08,nc);n.box(x0-0.08,y1,z0,x0+0.02,y1+t,z1,nc);n.box(x1-0.02,y1,z0,x1+0.08,y1+t,z1,nc);
    if(drand()<0.6){const fs={N:[cx,z0],S:[cx,z1],E:[x1,cz],W:[x0,cz]}[l.front]||[cx,z1];const v=l.front==='E'||l.front==='W';
      ch.roof.box(fs[0]-(v?0.5:0.4),ys+0.5,fs[1]-(v?0.4:0.5),fs[0]+(v?0.5:0.4),yb+H+3,fs[1]+(v?0.4:0.5),C(0xf9f6ef));
      n.box(fs[0]-(v?0.58:0.1),ys+1,fs[1]-(v?0.1:0.58),fs[0]+(v?0.58:0.1),yb+H+2.6,fs[1]+(v?0.1:0.58),C(dpick(VNEON_C)));}}
  boxCol(x0,z0,x1,z1,yb+H);footprints.push([x0,z0,x1,z1]);
}

const HELIPORT={x:SITES.heliport.x,z:SITES.heliport.z};const BEACH=[];
function buildHeliport(){const y=Math.max(terrainY(HELIPORT.x,HELIPORT.z),-0.2)+0.05;HELIPORT.y=y;const base=new GB();base.box(HELIPORT.x-7.5,y-1.2,HELIPORT.z-7.5,HELIPORT.x+7.5,y,HELIPORT.z+7.5,C(0x9a9a96));meshFrom(base,MAT.roof,false,true);addFloor(HELIPORT.x-7.5,HELIPORT.z-7.5,HELIPORT.x+7.5,HELIPORT.z+7.5,y);
  const hp=new THREE.Mesh(new THREE.CircleGeometry(6.5,36),new THREE.MeshLambertMaterial({map:helipadTex}));hp.rotation.x=-Math.PI/2;hp.position.set(HELIPORT.x,y+0.02,HELIPORT.z);hp.receiveShadow=true;scene.add(hp);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:makeSignTex('HELİ PİSTİ','#1f2a44','#ffd35c'),side:THREE.DoubleSide}));s.position.set(HELIPORT.x-9,y+2.2,HELIPORT.z);s.rotation.y=Math.PI/2;scene.add(s);
  const post=new THREE.Mesh(new THREE.BoxGeometry(0.15,2,0.15),new THREE.MeshLambertMaterial({color:0x555a60}));post.position.set(HELIPORT.x-9,y+1.0,HELIPORT.z);scene.add(post);}

// ================= ENTERABLE BUILDINGS =================
const interiors=[],interactions=[],doors=[],clerkSpecs=[],INT={};
const intGB=new GB(),intFloorGB=new GB();
const tileTex=canvasTex((g)=>{g.fillStyle='#f1eee8';g.fillRect(0,0,128,128);for(let i=0;i<4;i++){const x=(i%2)*64,y=(i>>1)*64,v=232+Math.random()*16;g.fillStyle=`rgb(${v|0},${(v-3)|0},${(v-8)|0})`;g.fillRect(x,y,64,64);}
  for(let i=0;i<700;i++){const v=180+Math.random()*70;g.fillStyle=`rgba(${v|0},${v|0},${v|0},0.35)`;g.fillRect(Math.random()*128,Math.random()*128,2,2);}
  g.strokeStyle='rgba(120,110,100,0.25)';g.lineWidth=1;for(let i=0;i<6;i++){g.beginPath();let x=Math.random()*128,y=Math.random()*128;g.moveTo(x,y);for(let k=0;k<5;k++){x+=Math.random()*20-10;y+=Math.random()*20-10;g.lineTo(x,y);}g.stroke();}
  g.fillStyle='rgba(60,55,50,0.35)';g.fillRect(0,0,128,2);g.fillRect(0,0,2,128);g.fillRect(0,63,128,2);g.fillRect(63,0,2,128);},128);
const helipadTex=canvasTex((g)=>{g.fillStyle='#4a4d52';g.fillRect(0,0,256,256);g.strokeStyle='#f2c12e';g.lineWidth=14;g.beginPath();g.arc(128,128,108,0,Math.PI*2);g.stroke();g.fillStyle='#ffffff';g.fillRect(78,60,26,136);g.fillRect(152,60,26,136);g.fillRect(78,115,100,26);},256,false);
const NRM={N:[0,-1],S:[0,1],E:[1,0],W:[-1,0]};
function sideP(b,s){
  if(s==='N')return{len:b.x1-b.x0,P:(t,y)=>[b.x1-t,y,b.z0]};
  if(s==='S')return{len:b.x1-b.x0,P:(t,y)=>[b.x0+t,y,b.z1]};
  if(s==='E')return{len:b.z1-b.z0,P:(t,y)=>[b.x1,y,b.z1-t]};
  return{len:b.z1-b.z0,P:(t,y)=>[b.x0,y,b.z0+t]};
}
function doorS(b,s,c){return s==='N'?b.x1-c:s==='S'?c-b.x0:s==='E'?b.z1-c:c-b.z0;}
function boxS(gb,x0,y0,z0,x1,y1,z1,col){const k=v=>col.clone().multiplyScalar(v*0.86);
  gb.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],k(0.8));gb.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],k(0.9));
  gb.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],k(0.86));gb.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],k(0.74));
  gb.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],k(1.0));}
function gradQuad(gb,a,b,c,d,col){const cb=col.clone().multiplyScalar(0.62),ct=col.clone().multiplyScalar(1.04);gb.quad(a,b,c,d,null,undefined,[cb,cb,ct,ct]);}
function makeSignTex(text,bg,fg){return canvasTex((g)=>{g.fillStyle=bg;g.fillRect(0,0,512,128);g.fillStyle='rgba(255,255,255,0.18)';g.fillRect(0,0,512,8);g.fillStyle=fg;let fs=80;const f=()=>`900 ${fs}px "Trebuchet MS",Arial,sans-serif`;g.font=f();while(g.measureText(text).width>460&&fs>30){fs-=4;g.font=f();}g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,70);},512,false,128);}
function addEnterable(ch,o){
  const y0=0.25,ih=o.ih||4.4,dw=o.dw||2.4,dh=o.dh||3.0,th=0.3,H=o.H,capH=o.capH||H,b={x0:o.x0,x1:o.x1,z0:o.z0,z1:o.z1},side=o.side,dc=o.dc,[nx,nz]=NRM[side],F=FACADE[o.kind];
  for(const s2 of ['N','S','E','W']){const {len,P}=sideP(b,s2);const seg=(a0,a1,ya,yb)=>ch[o.kind].quad(P(a0,ya),P(a1,ya),P(a1,yb),P(a0,yb),o.col,[a0/F.w,ya/F.h,a1/F.w,ya/F.h,a1/F.w,yb/F.h,a0/F.w,yb/F.h]);
    if(s2!==side){seg(0,len,y0,H);continue;}const sd=doorS(b,s2,dc);seg(0,sd-dw/2,y0,H);seg(sd+dw/2,len,y0,H);seg(sd-dw/2,sd+dw/2,y0+dh,H);}
  if(!o.noRoof){flatQ(ch.roof,b.x0,b.z0,b.x1,b.z1,H,o.roofCol||C(pick(ROOF_FLAT)));if(!o.cleanRoof)roofStuff(ch,b.x0,b.z0,b.x1,b.z1,H);}
  const cx=side==='W'?b.x0:side==='E'?b.x1:dc,cz=side==='N'?b.z0:side==='S'?b.z1:dc,tx=nz,tz=-nx,rotY=Math.atan2(nx,nz);
  const fc=C(o.frameCol||0x3a3d42),ax=Math.abs(tx),az=Math.abs(tz),anx=Math.abs(nx),anz=Math.abs(nz);
  for(const sg of [-1,1]){const px=cx+tx*sg*(dw/2+0.1)+nx*0.06,pz=cz+tz*sg*(dw/2+0.1)+nz*0.06;ch.roof.box(px-0.13,y0,pz-0.13,px+0.13,y0+dh+0.18,pz+0.13,fc);}
  {const px=cx+nx*0.06,pz=cz+nz*0.06,ex=ax*(dw/2+0.23)+anx*0.13,ez=az*(dw/2+0.23)+anz*0.13;ch.roof.box(px-ex,y0+dh,pz-ez,px+ex,y0+dh+0.2,pz+ez,fc);}
  if(o.awning){const ex=ax*(dw/2+0.9),ez=az*(dw/2+0.9),px=cx+nx*0.7,pz=cz+nz*0.7,ox=anx*0.7,oz=anz*0.7;ch.roof.box(px-ex-ox,y0+dh+0.22,pz-ez-oz,px+ex+ox,y0+dh+0.36,pz+ez+oz,C(o.awning));}
  // colliders: thin walls with a door gap, plus a camera-only block above the ceiling
  const wt=0.45,gap=o.gap||0.95,WL={N:[b.x0,b.z0,b.x1,b.z0+wt],S:[b.x0,b.z1-wt,b.x1,b.z1],W:[b.x0,b.z0,b.x0+wt,b.z1],E:[b.x1-wt,b.z0,b.x1,b.z1]};
  for(const s2 in WL){const [a0,c0,a1,c1]=WL[s2];if(s2!==side){boxCol(a0,c0,a1,c1,capH);continue;}
    if(s2==='N'||s2==='S'){boxCol(a0,c0,dc-gap,c1,capH);boxCol(dc+gap,c0,a1,c1,capH);}else{boxCol(a0,c0,a1,dc-gap,capH);boxCol(a0,dc+gap,a1,c1,capH);}}
  addCollider({x0:b.x0,z0:b.z0,x1:b.x1,z1:b.z1,y0:y0+ih,h:capH,camOnly:true});
  // kaide (kaldırım yüksekliği) ve kapıdan kaldırıma yürüme yolu
  {const n=NRM[side],ei=MV.edgeInfo(cx+n[0]*0.5,cz+n[1]*0.5),gapW=ei.s?Math.max(0,ei.e-ei.s.sw)+0.4:0.6,e=0.5,fx0=b.x0-e,fx1=b.x1+e,fz0=b.z0-e,fz1=b.z1+e,pc=C(0xcfc9be);
   ch.roof.box(fx0,-0.45,fz0,fx1,0.255,fz1,pc);addFloor(fx0,fz0,fx1,fz1,0.25);
   if(gapW>e){const ax=side==='N'||side==='S',w=gapW>3?1.8:(ax?(b.x1-b.x0)/2:(b.z1-b.z0)/2);
     const a0x=ax?dc-w:(n[0]<0?b.x0-gapW:b.x1),a1x=ax?dc+w:(n[0]<0?b.x0:b.x1+gapW),a0z=ax?(n[1]<0?b.z0-gapW:b.z1):dc-w,a1z=ax?(n[1]<0?b.z0:b.z1+gapW):dc+w;
     ch.roof.box(a0x,-0.45,a0z,a1x,0.255,a1z,pc);addFloor(a0x,a0z,a1x,a1z,0.25);}}
  footprints.push([b.x0,b.z0,b.x1,b.z1]);
  // interior shell (unlit, baked shading)
  const ib={x0:b.x0+th,x1:b.x1-th,z0:b.z0+th,z1:b.z1-th},ibb={x0:ib.x0+0.02,x1:ib.x1-0.02,z0:ib.z0+0.02,z1:ib.z1-0.02},yT=y0+ih,T={wall:o.theme.wall.clone().multiplyScalar(0.66),floor:o.theme.floor.clone().multiplyScalar(0.62),ceil:o.theme.ceil.clone().multiplyScalar(0.64),trim:o.theme.trim};
  for(const s2 of ['N','S','E','W']){const {len,P}=sideP(ib,s2);const seg=(a0,a1,ya,yb)=>gradQuad(intGB,P(a0,ya),P(a1,ya),P(a1,yb),P(a0,yb),T.wall);
    if(s2!==side){seg(0,len,y0,yT);const q=sideP(ibb,s2);intGB.quad(q.P(0,y0),q.P(q.len,y0),q.P(q.len,y0+0.15),q.P(0,y0+0.15),T.trim);}
    else{const sd=doorS(ib,s2,dc);seg(0,sd-dw/2,y0,yT);seg(sd+dw/2,len,y0,yT);seg(sd-dw/2,sd+dw/2,y0+dh,yT);}}
  flatQ(intFloorGB,ib.x0,ib.z0,ib.x1,ib.z1,y0+0.035,T.floor,2.5);
  intGB.quad([ib.x0,yT,ib.z0],[ib.x1,yT,ib.z0],[ib.x1,yT,ib.z1],[ib.x0,yT,ib.z1],T.ceil.clone().multiplyScalar(0.9));
  for(let x=ib.x0+3;x<ib.x1-2;x+=5)for(let z=ib.z0+3;z<ib.z1-2;z+=5)intGB.quad([x-0.7,yT-0.02,z-0.35],[x+0.7,yT-0.02,z-0.35],[x+0.7,yT-0.02,z+0.35],[x-0.7,yT-0.02,z+0.35],C(0xffffff));
  const icx=cx-nx*th,icz=cz-nz*th;
  for(const sg of [-1,1]){const ex=cx+tx*sg*dw/2,ez=cz+tz*sg*dw/2,qx=icx+tx*sg*dw/2,qz=icz+tz*sg*dw/2;intGB.quad([ex,y0,ez],[qx,y0,qz],[qx,y0+dh,qz],[ex,y0+dh,ez],T.trim);}
  {const a1=cx-tx*dw/2,a2=cz-tz*dw/2,b1=cx+tx*dw/2,b2=cz+tz*dw/2;intGB.quad([a1,y0+dh,a2],[b1,y0+dh,b2],[b1-nx*th,y0+dh,b2-nz*th],[a1-nx*th,y0+dh,a2-nz*th],T.trim);}
  // automatic sliding glass doors
  if(!o.noDoor){const dg=new THREE.BoxGeometry(dw/2,dh-0.05,0.05),dm=new THREE.MeshBasicMaterial({color:0xa9d4e6,transparent:true,opacity:0.42,depthWrite:false});
  const DL=new THREE.Mesh(dg,dm),DR=new THREE.Mesh(dg,dm);DL.rotation.y=DR.rotation.y=rotY;scene.add(DL,DR);
  doors.push({x:cx-nx*th*0.5,z:cz-nz*th*0.5,tx,tz,dw,y:y0+(dh-0.05)/2,L:DL,R:DR,open:-1});}
  if(o.sign){const len=(side==='N'||side==='S')?b.x1-b.x0:b.z1-b.z0,sw=Math.min(6.5,len-1.5);const sm=new THREE.Mesh(new THREE.PlaneGeometry(sw,sw/4),new THREE.MeshBasicMaterial({map:makeSignTex(o.sign,o.signBg||'#1f2a44',o.signFg||'#ffffff')}));sm.position.set(cx+nx*0.09,y0+dh+0.45+sw/8,cz+nz*0.09);sm.rotation.y=rotY;scene.add(sm);}
  const fr={cx:icx,cz:icz,tx,tz,nx,nz,y0,ih,rotOut:rotY};
  let La=Infinity,Lb=-Infinity,D=0;for(const [x,z] of [[ib.x0,ib.z0],[ib.x1,ib.z0],[ib.x0,ib.z1],[ib.x1,ib.z1]]){const l=(x-icx)*tx+(z-icz)*tz,dd=-(x-icx)*nx-(z-icz)*nz;La=Math.min(La,l);Lb=Math.max(Lb,l);D=Math.max(D,dd);}
  fr.La=La;fr.Lb=Lb;fr.D=D;
  const rec={id:o.id,name:o.name,icon:o.icon,ib,y0,ih,fr,b,H,door:{x:cx+nx*1.5,z:cz+nz*1.5},spawn:{x:icx-nx*3,z:icz-nz*3,h:rotY}};
  interiors.push(rec);INT[o.id]=rec;o.props&&o.props(fr,rec,ch);return rec;
}
function L2W(fr,lx,lz){return[fr.cx+fr.tx*lx-fr.nx*lz,fr.cz+fr.tz*lx-fr.nz*lz];}
function lbox(fr,lx0,ly0,lz0,lx1,ly1,lz1,col,collide){const [ax,az]=L2W(fr,lx0,lz0),[bx,bz]=L2W(fr,lx1,lz1);const x0=Math.min(ax,bx),x1=Math.max(ax,bx),z0=Math.min(az,bz),z1=Math.max(az,bz);boxS(intGB,x0,fr.y0+ly0,z0,x1,fr.y0+ly1,z1,typeof col==='number'?C(col):col);if(collide)boxCol(x0,z0,x1,z1,fr.y0+ly1);}
function lpoint(fr,lx,lz){const [x,z]=L2W(fr,lx,lz);return{x,z};}
function addClerk(fr,lx,lz,colors){const p=lpoint(fr,lx,lz);clerkSpecs.push({x:p.x,z:p.z,y:fr.y0,h:fr.rotOut,colors});}
function addInteract(fr,lx,lz,label,act){const p=lpoint(fr,lx,lz);interactions.push({x:p.x,z:p.z,r:1.6,label,act,level:null});}
const WASH_SPOT={x:0,z:0},POOLS=[];

// ---- iç mekânlar: SITES'ın bulduğu arsalara yerleşir (kapı yola bakar)
(function(){
  const I=SITES.int,E=(id,o)=>{const r=I[id];if(!r){console.warn('yer yok:',id);return null;}const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;
    const dc=(r.side==='W'||r.side==='E')?cz:cx;return addEnterable(chunk(cx,cz),Object.assign({id,x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,side:r.side,dc},o));};
  E('jewel',{name:'ALTIN KÖŞE',icon:{ch:'♦',col:'#f2c12e'},kind:'stucco',H:8,col:C(0x2a2420),sign:'ALTIN KÖŞE',signBg:'#1a1410',signFg:'#f2c12e',awning:0x1a1410,frameCol:0xc9a227,theme:{wall:C(0xf2e8d8),floor:C(0xe8dcc8),ceil:C(0xfaf6ee),trim:C(0xc9a227)},props:jewelProps});
  E('burger',{name:'KIYI BURGER',icon:{ch:'B',col:'#ffb020'},kind:'stucco',H:7,col:C(0xf6d58a),sign:'KIYI BURGER',signBg:'#c0392b',signFg:'#ffd23f',awning:0xc0392b,theme:{wall:C(0xfff1d8),floor:C(0xe8d2b0),ceil:C(0xfff8ee),trim:C(0xc0392b)},props:burgerProps});
  E('mod',{name:'KIYI MODİFİYE',icon:{ch:'🔧',col:'#ff3fa4'},kind:'ind',H:8,ih:5.6,dw:6,dh:4.4,gap:2.9,noDoor:true,cleanRoof:true,col:C(0x3a3d42),sign:'KIYI MODİFİYE',signBg:'#111111',signFg:'#ff3fa4',theme:{wall:C(0xd8d8d4),floor:C(0x8a8a86),ceil:C(0xdcdcd8),trim:C(0x3a3d42)},props:modProps});
  // oto yıkama
  {const r=I.wash;if(r){const ch=chunk(r.x0,r.z0),x0=r.x0+1,x1=r.x1-1,z0=r.z0+1,z1=r.z1-1,cc=C(0x2e86de);ch.roof.box(x0,4.2,z0,x1,4.6,z1,cc,{bottom:true});
    for(const [x,z] of [[x0,z0],[x1-0.4,z0],[x0,z1-0.4],[x1-0.4,z1-0.4]]){ch.roof.box(x,0,z,x+0.4,4.2,z+0.4,C(0xdddddd));boxCol(x,z,x+0.4,z+0.4,4.2);}
    const along=(r.side==='W'||r.side==='E')?'z':'x';
    for(const f of [0.3,0.7])for(const s of [0,1]){if(along==='z'){const zz=lerp(z0,z1,f),xx=s?x1-2.6:x0+2;ch.roof.box(xx,0.25,zz,xx+0.6,3.2,zz+0.6,C(s?0x3fd0ff:0xff7eb6));}else{const xx=lerp(x0,x1,f),zz=s?z1-2.6:z0+2;ch.roof.box(xx,0.25,zz,xx+0.6,3.2,zz+0.6,C(s?0x3fd0ff:0xff7eb6));}}
    ch.roof.box(x0-1,-0.3,z0-1,x1+1,0.26,z1+1,C(0x5a6a7a));addFloor(x0-1,z0-1,x1+1,z1+1,0.26);WASH_SPOT.x=(x0+x1)/2;WASH_SPOT.z=(z0+z1)/2;
    const sm=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:makeSignTex('OTO YIKAMA','#1f6fb5','#ffffff'),side:THREE.DoubleSide}));sm.position.set((x0+x1)/2,5.6,(z0+z1)/2);sm.rotation.y=(r.side==='W'||r.side==='E')?Math.PI/2:0;scene.add(sm);}}
  E('club',{name:'NEON KULÜP',icon:{ch:'♫',col:'#ff3fa4'},kind:'ind',H:9,ih:5.2,cleanRoof:true,col:C(0x1a1a2e),sign:'NEON',signBg:'#140a24',signFg:'#ff3fa4',awning:0x2b0f3a,frameCol:0xff3fa4,theme:{wall:C(0x3a2a5a),floor:C(0x2a2438),ceil:C(0x1a1424),trim:C(0xb15cff)},props:clubProps});
  E('gunshop',{name:'SİLAHÇI',icon:{ch:'S',col:'#d64545'},kind:'stucco',H:7,col:C(0x8a7f70),sign:'SİLAHÇI',signBg:'#8e1f1f',awning:0x3a3d42,theme:{wall:C(0xd8cdb8),floor:C(0x9a8c78),ceil:C(0xe8e2d6),trim:C(0x3a3d42)},props:gunProps});
  const dl=E('dealer',{name:'OTO GALERİ',icon:{ch:'A',col:'#f2c12e'},kind:'office',H:8,ih:5.2,cleanRoof:true,col:C(0xdfe6ec),sign:'OTO GALERİ',signBg:'#c9a227',signFg:'#1a1a1a',theme:{wall:C(0xf2f2f0),floor:C(0xe2e6ea),ceil:C(0xffffff),trim:C(0x8a8f96)},props:dealerProps});
  if(dl){const s=roadSpotAt(dl.door.x,dl.door.z,0,'park');DEALER_SPOT={x:s.x,z:s.z,h:s.h};}
  E('market',{name:'MARKET 24/7',icon:{ch:'M',col:'#2fbf62'},kind:'stucco',H:9,col:C(0xf3d3a0),sign:'MARKET 24/7',signBg:'#1e8f4e',awning:0x1e8f4e,theme:{wall:C(0xf3ead7),floor:C(0xdedad2),ceil:C(0xf6f6f2),trim:C(0x7a6a5a)},props:marketProps});
  E('clothes',{name:'MODA GİYİM',icon:{ch:'G',col:'#e05a9a'},kind:'stucco',H:11,col:C(0xe8b7a9),sign:'MODA GİYİM',signBg:'#b83a74',awning:0xb83a74,theme:{wall:C(0xf6e9ee),floor:C(0xc9a77c),ceil:C(0xfaf6f6),trim:C(0x5a4a4a)},props:clothesProps});
  E('home',{name:'EVİN',icon:{ch:'E',col:'#ffffff'},kind:'stucco',H:7.4,col:C(0xcbe1da),sign:'EV',signBg:'#2c3e50',frameCol:0x5a4636,theme:{wall:C(0xe9dfcc),floor:C(0xb98d5f),ceil:C(0xf5f1ea),trim:C(0x5a4636)},props:homeProps});
  E('garage',{name:'GARAJ',icon:{ch:'⌂',col:'#8a8f96'},kind:'stucco',H:5,ih:4.2,dw:4.4,dh:3.5,gap:2.05,noDoor:true,col:C(0xbfb7aa),sign:'GARAJ',signBg:'#3a3d42',theme:{wall:C(0xcfcac0),floor:C(0x9a9a96),ceil:C(0xdedad2),trim:C(0x4a4a4a)},props:garageProps});
  E('villa',{name:'SAHİL VİLLASI',icon:{ch:'V',col:'#7dffa8'},kind:'stucco',H:8.5,ih:4.6,col:C(0xf4f1ea),sign:'VİLLA',signBg:'#2c3e50',frameCol:0x2a2420,theme:{wall:C(0xf6f1e6),floor:C(0xd8c3a5),ceil:C(0xffffff),trim:C(0x2a2420)},props:villaProps});
  {const y=SITES.villaYard;if(y){const ch=chunk(y.x0,y.z0),px0=y.x0+4,px1=y.x0+22,pz0=y.z0+6,pz1=y.z0+17,rim=C(0xf2efe8);
    ch.roof.box(px0-2,-0.3,pz0-2,px1+2,0.27,pz1+3,C(0xe6dccb));addFloor(px0-2,pz0-2,px1+2,pz1+3,0.27);
    ch.roof.box(px0,0.25,pz0,px1,0.75,pz0+0.6,rim);ch.roof.box(px0,0.25,pz1-0.6,px1,0.75,pz1,rim);ch.roof.box(px0,0.25,pz0,px0+0.6,0.75,pz1,rim);ch.roof.box(px1-0.6,0.25,pz0,px1,0.75,pz1,rim);
    POOLS.push({x0:px0+0.6,x1:px1-0.6,z0:pz0+0.6,z1:pz1-0.6,y:0.62});
    for(let i=0;i<3;i++){const x=px0+2+i*4.5;ch.roof.box(x,0.27,pz1+1.0,x+0.8,0.55,pz1+2.6,C(0xffffff));ch.roof.box(x,0.55,pz1+2.2,x+0.8,0.95,pz1+2.6,C(0xffffff));}
    boxCol(px0,pz0,px1,pz1,0.75);for(const [x,z] of [[px0-1,pz0-1],[px1+1,pz0-1],[px0-1,pz1+4],[px1+1,pz1+4]])addPalm(x,z,R(8,11),0);
    addHouse(ch,y.x1-8,(y.z0+y.z1)/2,11,10,3.8,C(0xe8d8c0),C(0xb5523a),0,'S');}}
  E('plaza',{name:'PLAZA',icon:{ch:'P',col:'#5cb8ff'},kind:'glass',H:76,ih:5.6,cleanRoof:true,col:C(0xa8b6c2),sign:'PLAZA',signBg:'#1f2a44',theme:{wall:C(0xeceae6),floor:C(0xd8dde2),ceil:C(0xf4f4f4),trim:C(0x8a8f96)},props:plazaProps});
  const po=E('police',{name:'KARAKOL',icon:{ch:'★',col:'#3b6bff'},kind:'office',H:9,capH:14,ih:4.2,cleanRoof:true,col:C(0x3d5a80),sign:'KARAKOL',signBg:'#1e3a8a',frameCol:0x22262c,theme:{wall:C(0xdfe6ef),floor:C(0xc3cad0),ceil:C(0xf2f4f6),trim:C(0x4a5562)},props:policeProps});
  if(po){const b=po.b,ch=chunk(b.x0,b.z0);addBuilding(ch,'office',b.x0+3,b.z0+3,b.x1-3,b.z1-3,9,14,C(0xf0f0ec));roofStuff(ch,b.x0+3,b.z0+3,b.x1-3,b.z1-3,14);
    for(const k of [-1,1]){const s=roadSpotAt(po.door.x+(po.fr.tx)*k*9,po.door.z+(po.fr.tz)*k*9,0,'park');policeSpots.push({x:s.x,z:s.z,h:s.h});}}
  const ho=E('hospital',{name:'HASTANE',icon:{ch:'+',col:'#1fae5a'},kind:'office',H:18,ih:4.6,col:C(0xf3f3ef),sign:'HASTANE',signBg:'#1a9a50',theme:{wall:C(0xf4f7f6),floor:C(0xdfe7e4),ceil:C(0xffffff),trim:C(0x9aa5a0)},props:hospProps});
  if(ho){const b=ho.b,ch=chunk(b.x0,b.z0),gC=C(0x1fae5a),cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;ch.roof.box(cx-6,18,cz-0.6,cx+6,18.2,cz+0.6,gC);ch.roof.box(cx-0.6,18,cz-6,cx+0.6,18.2,cz+6,gC);}
})();

// ---- planı inşa et
for(const l of PLAN.lots)buildLot(l);
for(const p of PLAN.palms)addPalm(p.x,p.z,p.h,p.y);
for(const t of PLAN.trees)addTree(t.x,t.z,t.y,t.s,t.h);
for(const b of PLAN.bushes)PROPS.bush.push(b);
for(const l of PLAN.lamps){lampList.push({x:l.x,z:l.z,rot:l.rot,y:l.y});circCol(l.x,l.z,0.3);}
for(const o of PLAN.tlights)PROPS.tlight.push(o);for(const o of PLAN.benches)PROPS.bench.push(o);for(const o of PLAN.bins){PROPS.bin.push(o);circCol(o.x,o.z,0.32);}
for(const o of PLAN.hydrants){PROPS.hydrant.push(o);circCol(o.x,o.z,0.22);}for(const o of PLAN.busstops)PROPS.busstop.push(o);
// plaj şemsiyeleri ve havlular
for(let i=0;i<260&&BEACH.length<(isTouch?60:90);i++){const p=A2W(DR(1100,1275),DR(160,760));const s=SDF.at(p.x,p.z),y=terrainY(p.x,p.z);if(s>-9||y<-0.32||beachK(p.x,p.z)<=0||MV.edgeInfo(p.x,p.z).e<9||onPier(p.x,p.z)||Math.hypot(p.x-HELIPORT.x,p.z-HELIPORT.z)<14||PLAN.overlaps({x0:p.x-2,x1:p.x+2,z0:p.z-2,z1:p.z+2},0))continue;BEACH.push({x:p.x,z:p.z,r:DR(0,6),c:Math.floor(drand()*4)});}
for(let i=0;i<400;i++){const p=A2W(DR(1100,1275),DR(160,760));const s=SDF.at(p.x,p.z);if(s>-26||s<-70||beachK(p.x,p.z)<=0||MV.edgeInfo(p.x,p.z).e<4||onPier(p.x,p.z)||Math.hypot(p.x-HELIPORT.x,p.z-HELIPORT.z)<13||PLAN.overlaps({x0:p.x-1,x1:p.x+1,z0:p.z-1,z1:p.z+1},0))continue;if(drand()<0.25)addPalm(p.x,p.z,R(8,13),terrainY(p.x,p.z));}
buildHeliport();
// ---- iskele (Ocean Drive'dan denize)
const pierGB=new GB();
(function(){const P=SITES.pier,wood=C(0x8a6a4a),dark=C(0x5e4632),z0=P.z-3,z1=P.z+3,x0=PIER.x0,x1=PIER.x1,y=PIER.y,ry=terrainY(x0,P.z);PIER.ry=ry;
  pierGB.quad([x0,ry+0.02,z1],[x0+10,y,z1],[x0+10,y,z0],[x0,ry+0.02,z0],wood);
  pierGB.box(x0+10,y-0.3,z0,x1,y,z1,dark,{topColor:wood});
  for(let x=x0+14;x<=x1-2;x+=8){pierGB.box(x-0.25,-4,z0+0.1,x+0.25,y-0.3,z0+0.6,dark);pierGB.box(x-0.25,-4,z1-0.6,x+0.25,y-0.3,z1-0.1,dark);}
  pierGB.box(x0+10,y,z1-0.15,x1,y+1,z1,wood);pierGB.box(x0+10,y,z0,x1,y+1,z0+0.15,wood);pierGB.box(x1-0.15,y,z0,x1,y+1,z1,wood);
  boxCol(x0+10,z1-0.15,x1+2,z1+0.3,y+1.15);boxCol(x0+10,z0-0.3,x1+2,z0+0.15,y+1.15);boxCol(x1-0.15,z0,x1+1,z1,y+1.15);
  for(let x=x0+30;x<x1;x+=40){lampList.push({x,z:z1-0.6,rot:Math.PI,y});lampList.push({x:x+20,z:z0+0.6,rot:0,y});}
})();
function meshFrom(gb,mat,cast=true,recv=true){if(!gb.v)return null;const m=new THREE.Mesh(gb.geometry(),mat);m.castShadow=cast;m.receiveShadow=recv;scene.add(m);return m;}
for(const ch of chunks.values()){for(const k of ['office','glass','stucco','brick','ind'])meshFrom(ch[k],FACADE[k].mat);meshFrom(ch.shop,SHOP_MAT);meshFrom(ch.roof,MAT.roof);meshFrom(ch.neon,NEON_MAT,false,false);}
const ROAD_MAT=new THREE.MeshLambertMaterial({map:STEX.asphalt,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
STEX.asphalt.repeat.set(1,1);
const WALK_MAT=new THREE.MeshLambertMaterial({map:STEX.paving,vertexColors:true});
const LAYER_MAT={road:ROAD_MAT,walk:WALK_MAT,curb:MAT.roof,mark:MAT.mark};
for(const g of LAYERS.values())meshFrom(g,LAYER_MAT[g.layer],g.layer==='curb',true);
// arazi malzemesi: dört dokuyu ağırlıkla karıştırır (çim, kum, toprak, taş döşeme)
const GROUND_MAT=new THREE.MeshLambertMaterial({map:STEX.grass,vertexColors:true});
GROUND_MAT.onBeforeCompile=(sh)=>{sh.uniforms.tSand={value:STEX.sand};sh.uniforms.tDirt={value:STEX.dirt};sh.uniforms.tPave={value:STEX.concrete};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 sw;varying vec4 vSw;varying vec2 vWp;').replace('#include <uv_vertex>','#include <uv_vertex>\nvSw=sw;vWp=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tSand,tDirt,tPave;varying vec4 vSw;varying vec2 vWp;')
    .replace('#include <map_fragment>','vec4 tc=texture2D(map,vWp/7.0)*vSw.x+texture2D(tSand,vWp/9.0)*vSw.y+texture2D(tDirt,vWp/9.0)*vSw.z+texture2D(tPave,vWp/5.0)*vSw.w;diffuseColor*=tc;');};
GROUND_MAT.customProgramCacheKey=()=>'pvground';
for(const g of GROUND_LAYERS){const m=new THREE.Mesh(g,GROUND_MAT);m.receiveShadow=true;scene.add(m);}
meshFrom(pierGB,MAT.roof,true,true);
{const wg=new GB(),P=SITES.pier,z0=P.z-3,z1=P.z+3,x0=PIER.x0,x1=PIER.x1,y=PIER.y+0.01,K=2.2;wg.quad([x0,PIER.ry+0.03,z1],[x0+10,y,z1],[x0+10,y,z0],[x0,PIER.ry+0.03,z0],WHITE,[x0/K,z1/K,(x0+10)/K,z1/K,(x0+10)/K,z0/K,x0/K,z0/K]);flatQ(wg,x0+10,z0,x1,z1,y,WHITE,K);meshFrom(wg,new THREE.MeshLambertMaterial({map:STEX.wood,vertexColors:true}),false,true);}
const BB_MAT=new THREE.MeshLambertMaterial({map:billboardTex('c'),emissive:0xffffff,emissiveMap:billboardTex('e'),emissiveIntensity:0});
meshFrom(bbGB,BB_MAT,false,false);meshFrom(bbFrameGB,MAT.roof,true,false);
for(const p of POOLS){const m=new THREE.Mesh(new THREE.PlaneGeometry(p.x1-p.x0,p.z1-p.z0).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2fb6d8,roughness:0.08,metalness:0.1,envMap:ENV.tex||null,transparent:true,opacity:0.92}));m.position.set((p.x0+p.x1)/2,p.y,(p.z0+p.z1)/2);scene.add(m);}
meshFrom(intGB,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}),false,false);
meshFrom(intFloorGB,new THREE.MeshBasicMaterial({vertexColors:true,map:tileTex,fog:false}),false,false);

// ---- örnekli (instanced) nesneler: bölgelere ayrılır, ekranda olmayanlar çizilmez
const STATIC_PROPS=[];const tmpM=new THREE.Matrix4(),tmpQ=new THREE.Quaternion(),tmpS=new THREE.Vector3(),tmpP=new THREE.Vector3(),tmpE=new THREE.Euler();
const INST_GROUPS={};
function instChunked(name,geo,mat,items,setter,o={}){
  const cell=o.cell||180,groups=new Map();
  for(const it of items){const k=Math.floor((it.x+1000)/cell)*1000+Math.floor((it.z+1000)/cell);let g=groups.get(k);if(!g){g=[];groups.set(k,g);}g.push(it);}
  const meshes=[];
  for(const list of groups.values()){const m=new THREE.InstancedMesh(geo,mat,list.length);
    list.forEach((it,i)=>{const col=setter(it,tmpM);m.setMatrixAt(i,tmpM);if(col)m.setColorAt(i,col);});
    m.castShadow=!!o.cast;m.receiveShadow=!!o.recv;m.computeBoundingSphere();scene.add(m);meshes.push(m);}
  INST_GROUPS[name]=meshes;return meshes;
}
function cmp(x,y,z,ry,sx,sy,sz,rx=0,rz=0){tmpQ.setFromEuler(tmpE.set(rx,ry,rz));tmpS.set(sx,sy??sx,sz??sx);tmpP.set(x,y,z);tmpM.compose(tmpP,tmpQ,tmpS);}
const LAMP_POS=[];
// birçok küçük nesneyi bölge bölge tek bir modelde birleştirir (az çizim çağrısı)
function mergeStatic(entries,mat,cell,o={}){
  const groups=new Map();
  for(const e of entries){const k=Math.floor((e.x+1000)/cell)*1000+Math.floor((e.z+1000)/cell);let a=groups.get(k);if(!a){a=[];groups.set(k,a);}a.push(e);}
  const out=[];
  for(const list of groups.values()){
    let nv=0,ni=0;for(const e of list){nv+=e.geo.attributes.position.count;ni+=e.geo.index.count;}
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),idx=nv>65000?new Uint32Array(ni):new Uint16Array(ni);let v=0,k=0;
    for(const e of list){const g=e.geo,P=g.attributes.position.array,Nn=g.attributes.normal.array,Cc=g.attributes.color.array,I=g.index.array,m=e.m.elements,cr=e.c?e.c.r:1,cg=e.c?e.c.g:1,cb=e.c?e.c.b:1,n=g.attributes.position.count;
      for(let i=0;i<n;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2],j=(v+i)*3;
        pos[j]=m[0]*x+m[4]*y+m[8]*z+m[12];pos[j+1]=m[1]*x+m[5]*y+m[9]*z+m[13];pos[j+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
        const a=Nn[i*3],b=Nn[i*3+1],c=Nn[i*3+2];let nx=m[0]*a+m[4]*b+m[8]*c,ny=m[1]*a+m[5]*b+m[9]*c,nz=m[2]*a+m[6]*b+m[10]*c;const l=Math.hypot(nx,ny,nz)||1;nor[j]=nx/l;nor[j+1]=ny/l;nor[j+2]=nz/l;
        col[j]=Cc[i*3]*cr;col[j+1]=Cc[i*3+1]*cg;col[j+2]=Cc[i*3+2]*cb;}
      for(let i=0;i<I.length;i++)idx[k++]=I[i]+v;v+=n;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));geo.setIndex(new THREE.BufferAttribute(idx,1));geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,mat);mesh.castShadow=!!o.cast;mesh.receiveShadow=!!o.recv;scene.add(mesh);out.push(mesh);}
  return out;
}
(function(){
  const PRG=propGeos(),E=[];
  const add=(geo,x,y,z,ry,sx,sy,sz,c)=>{cmp(x,y,z,ry,sx,sy,sz);E.push({geo,x,z,m:tmpM.clone(),c});};
  const lam=(o)=>new THREE.MeshLambertMaterial(Object.assign({vertexColors:true},o||{}));
  // palmiyeler ve ağaçlar (örnekli)
  const palmG=palmGeos(),treeG=treeGeos();
  instChunked('palm',palmG,lam({side:THREE.DoubleSide}),palmList,(p)=>{cmp(p.x,p.y??groundY(p.x,p.z),p.z,p.rot,p.h/9);return C(0xffffff).multiplyScalar(0.88+((p.x*7+p.z*3)%10+10)%10*0.025);},{cast:true,cell:260});
  instChunked('tree',treeG,lam(),treeList,(t)=>{cmp(t.x,t.y??groundY(t.x,t.z),t.z,t.x,t.s*0.82,t.h/2.2,t.s*0.82);return C(0xffffff).multiplyScalar(0.85+((t.x*5)%10+10)%10*0.03);},{cast:true,cell:260});
  // sokak lambaları
  const lg=[];P(lg,new THREE.CylinderGeometry(0.07,0.13,6.2,8),0x4b5057,{y:3.1});P(lg,new THREE.CylinderGeometry(0.17,0.2,0.5,8),0x3d4146,{y:0.25});
  P(lg,new THREE.CylinderGeometry(0.05,0.05,1.9,6),0x4b5057,{y:6.15,z:0.95,rx:Math.PI/2});P(lg,new THREE.CylinderGeometry(0.035,0.035,1.1,5),0x4b5057,{y:5.75,z:0.45,rx:0.85});
  P(lg,new THREE.CylinderGeometry(0.12,0.32,0.22,10),0x3d4146,{y:6.08,z:1.85});P(lg,new THREE.CylinderGeometry(0.27,0.27,0.04,10),0xfff2cc,{y:5.96,z:1.85});
  const lampG=geoMerge(lg);
  for(const l of lampList){const y=l.y??groundY(l.x,l.z);add(lampG,l.x,y,l.z,l.rot,1);LAMP_POS.push([l.x+Math.sin(l.rot)*1.85,y+5.9,l.z+Math.cos(l.rot)*1.85,y]);}
  // lamba ışık havuzları (gece, tek model)
  {const gb=[],pg=new THREE.PlaneGeometry(16,16).rotateX(-Math.PI/2);for(const p of LAMP_POS)gb.push({geo:pg.clone().translate(p[0],p[3]+0.05,p[2])});
   const poolMat=new THREE.MeshBasicMaterial({map:radialTex('rgba(255,190,110,1)','rgba(255,150,60,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:false});
   const pm=new THREE.Mesh(geoMerge(gb),poolMat);pm.frustumCulled=false;pm.renderOrder=2;scene.add(pm);INST_GROUPS.poolMat=poolMat;INST_GROUPS.pool=[pm];}
  const TL=PROPS.tlight.map(o=>{const c=Math.cos(o.r),s=Math.sin(o.r),lx=0.24,lz=3.0;return[o.x+lx*c+lz*s,(o.y??0.25)+4.08,o.z-lx*s+lz*c,0.25,1.0,0.45,1.3];});
  glowStatic(LAMP_POS.map(p=>[p[0],p[1]-0.08,p[2],1.0,0.72,0.42,4.6]).concat(PROPS_LAMPS.map(p=>[p.x,p.y,p.z,1,0.9,0.7,1.8]),TL));
  // sokak eşyaları
  for(const o of PROPS.tlight)add(PRG.tlight,o.x,o.y??0.25,o.z,o.r,1);
  for(const o of PROPS.bench)add(PRG.bench,o.x,o.y??0.25,o.z,o.r,1);
  for(const o of PROPS.bin)add(PRG.bin,o.x,o.y??0.25,o.z,o.r,1);
  for(const o of PROPS.hydrant)add(PRG.hydrant,o.x,o.y??0.25,o.z,o.r,1);
  for(const o of PROPS.busstop){add(PRG.busstop,o.x,o.y??0.25,o.z,o.r,1);const s=Math.sin(o.r),c=Math.cos(o.r);circCol(o.x-s*0.6,o.z-c*0.6,0.5);}
  for(const o of PROPS.bush)add(PRG.bush,o.x,o.y??0.265,o.z,o.r,o.s,undefined,undefined,C(0xffffff).multiplyScalar(0.85+((o.x*3)%10+10)%10*0.03));
  for(const o of PROPS.tank)add(PRG.tank,o.x,o.y,o.z,o.r,o.s);
  for(const o of PROPS.antenna)add(PRG.antenna,o.x,o.y,o.z,o.r,o.s);
  // plaj şemsiyeleri ve havlular
  const ug=[];P(ug,new THREE.CylinderGeometry(0.035,0.035,2.4,6),0xdcdcdc,{y:1.2,rz:0.08});
  {const cone=new THREE.ConeGeometry(1.4,0.55,12,1,false),pa=cone.attributes.position,col=new Float32Array(pa.count*3);for(let i=0;i<pa.count;i++){const a=Math.atan2(pa.getZ(i),pa.getX(i)),st=Math.floor((a+Math.PI)/(Math.PI*2)*12+0.5)%2;col[i*3]=1;col[i*3+1]=st?1:0.3;col[i*3+2]=st?1:0.3;}cone.setAttribute('color',new THREE.BufferAttribute(col,3));tf(cone,{y:2.45,x:0.1});ug.push({geo:cone});}
  P(ug,new THREE.BoxGeometry(0.9,0.02,1.9),0xffffff,{x:1.2,y:0.02,z:0.3,ry:0.3});
  const umbG=geoMerge(ug),UCOL=[0xffffff,0xffe066,0x7fd4ff,0x9dff9d];
  for(const b of BEACH)add(umbG,b.x,groundY(b.x,b.z),b.z,b.r,1,undefined,undefined,C(UCOL[b.c]));
  STATIC_PROPS.push(...mergeStatic(E,lam(),240,{cast:true}));
  // rögar kapakları (yol çizgileriyle aynı katman)
  const mh=[];for(const o of PROPS.manhole){cmp(o.x,0.0,o.z,0,1);mh.push({geo:PRG.manhole,x:o.x,z:o.z,m:tmpM.clone()});}
  mergeStatic(mh,MAT.mark,2000,{recv:true});
  // tepeler
  const hg2=new THREE.CylinderGeometry(1,1,1,18,7,true);{const pa=hg2.attributes.position,col=new Float32Array(pa.count*3);
    for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),t=pa.getY(i)+0.5,a=Math.atan2(z,x),nz=1+0.16*Math.sin(a*3+1.3)+0.1*Math.sin(a*7.0+t*4.0)+0.06*Math.sin(a*13.0-t*6.0);
      const r=Math.pow(1-t,1.25)*nz,yy=t*(0.9+0.12*Math.sin(a*2.0+0.7));pa.setXYZ(i,Math.cos(a)*r,yy,Math.sin(a)*r);
      const g=0.78+t*0.25;col[i*3]=g*(0.95+t*0.1);col[i*3+1]=g;col[i*3+2]=g*(0.85+t*0.2);}
    hg2.setAttribute('color',new THREE.BufferAttribute(col,3));hg2.computeVertexNormals();}
  // uzaktaki anakara ve adalar (ufuk)
  const hills=[];for(let i=0;i<80;i++){const a=R(Math.PI*0.55,Math.PI*1.5),d=R(1550,2700),x=Math.cos(a)*d,z=Math.sin(a)*d;const far=(d-1550)/1150;hills.push({x,z,r:R(90,220)*(1+far*0.5),h:R(14,45)*(1+far*1.2)});}
  for(let i=0;i<9;i++){const a=R(-0.7,0.7),d=R(1900,2800);hills.push({x:Math.cos(a)*d,z:Math.sin(a)*d,r:R(60,140),h:R(6,16)});}
  const hm=new THREE.InstancedMesh(hg2,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),hills.length);
  hills.forEach((h,i)=>{tmpQ.setFromEuler(tmpE.set(0,rand()*6,0));tmpS.set(h.r,h.h,h.r*R(0.7,1.2));tmpP.set(h.x,-4,h.z);tmpM.compose(tmpP,tmpQ,tmpS);hm.setMatrixAt(i,tmpM);hm.setColorAt(i,C(pick([0x8d8f5a,0x7e8752,0x9c9064,0x6f7d4c,0xa39a6e,0x857a58])));});
  scene.add(hm);
})();
// ---- uzaklık ayıklama: küçük nesneler ve ağaçlar uzaktayken çizilmez (iPad için)
const DCULL=[];
function dcull(meshes,kind){for(const m of meshes||[]){if(!m)continue;let bs=m.boundingSphere;if(!bs){const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();bs=g.boundingSphere;}DCULL.push({m,x:bs.center.x,z:bs.center.z,r:bs.radius,kind});}}
dcull(INST_GROUPS.palm,'veg');dcull(INST_GROUPS.tree,'veg');dcull(STATIC_PROPS,'prop');
let dcT=0;
function updateDCull(dt,force){dcT-=dt;if(dcT>0&&!force)return;dcT=0.3;const q=typeof qLevel==='number'?qLevel:1,D={veg:[260,380,520][q],prop:[190,260,340][q]},cx=camera.position.x,cz=camera.position.z,hy=Math.max(0,camera.position.y-40)*0.6;
  for(const o of DCULL)o.m.visible=Math.hypot(o.x-cx,o.z-cz)-o.r<D[o.kind]+hy;}

// ================= SKY / WATER / LIGHT =================
const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()},bot:{value:new THREE.Color(0x7a7262)},sunDir:{value:new THREE.Vector3(0,1,0)},sunCol:{value:new THREE.Color()},sunVis:{value:1},
  uTime:{value:0},cLit:{value:new THREE.Color(1,1,1)},cDark:{value:new THREE.Color(0.6,0.65,0.75)},cloudAmt:{value:0.5}};
const skyMat=new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
  vertexShader:`varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_Position=p.xyww;}`,
  fragmentShader:`uniform vec3 top,hor,bot,sunDir,sunCol,cLit,cDark;uniform float sunVis,uTime,cloudAmt;varying vec3 vD;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h21(i),h21(i+vec2(1.0,0.0)),f.x),mix(h21(i+vec2(0.0,1.0)),h21(i+vec2(1.0,1.0)),f.x),f.y);}
float fbm(vec2 p){float s=0.0,a=0.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.07+vec2(1.7,9.2);a*=0.5;}return s;}
void main(){vec3 d=normalize(vD);float h=d.y;vec3 sd=normalize(sunDir);
vec3 c=h>0.0?mix(hor,top,pow(clamp(h,0.0,1.0),0.5)):mix(hor,bot,clamp(-h*6.0,0.0,1.0));
float s=max(dot(d,sd),0.0);
c+=sunCol*(pow(s,6.0)*0.22+pow(s,48.0)*0.35)*sunVis;
float cov=0.0;
if(h>0.0){vec2 uv=d.xz/(h+0.1)*1.3+vec2(uTime*0.006,uTime*0.002);
  float n=fbm(uv);cov=smoothstep(0.62-cloudAmt*0.22,0.95-cloudAmt*0.1,n)*smoothstep(0.0,0.16,h);
  float n2=fbm(uv+sd.xz*0.09);float lit=clamp(0.62+(n-n2)*5.0,0.0,1.0);
  vec3 cc=mix(cDark,cLit,lit)+sunCol*pow(s,5.0)*0.35*sunVis;
  c=mix(c,cc,cov*0.92);}
c+=sunCol*pow(s,1400.0)*6.0*sunVis*(1.0-cov);
gl_FragColor=vec4(c,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(1400,32,16),skyMat);
sky.frustumCulled=false;sky.renderOrder=-1;scene.add(sky);initEnv(skyMat);
const starPts=(()=>{const n=700,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,y=Math.random()*0.9+0.08,r=Math.sqrt(1-y*y);p[i*3]=Math.cos(a)*r*420;p[i*3+1]=y*420;p[i*3+2]=Math.sin(a)*r*420;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));m.frustumCulled=false;scene.add(m);return m;})();
const moon=new THREE.Mesh(new THREE.CircleGeometry(9,24),new THREE.MeshBasicMaterial({color:0xf4f1e4,fog:false,transparent:true,opacity:0,depthWrite:false}));moon.frustumCulled=false;scene.add(moon);

const waterU=THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{uTime:{value:0},uSunDir:{value:new THREE.Vector3()},uSunCol:{value:new THREE.Color()},uDeep:{value:new THREE.Color(0x0f4d6b)},uShallow:{value:new THREE.Color(0x2fa3a8)},uSky:{value:new THREE.Color()},uEnvK:{value:1}}]);
if(ENV.tex)waterU.uEnv={value:ENV.tex};
// su derinliği dokusu: kıyıda köpük, sığlıkta turkuaz, açıkta lacivert
const WDEPTH=(()=>{const R=4,X0=MAPB.x0-320,Z0=MAPB.z0-320,W=Math.ceil((MAPB.x1-MAPB.x0+640)/R),H=Math.ceil((MAPB.z1-MAPB.z0+640)/R),d=new Uint8Array(W*H);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=X0+(i+0.5)*R,z=Z0+(j+0.5)*R,s=SDF.at(x,z);let dep;if(s>70)dep=8;else{dep=WATER_Y-terrainY(x,z);if(onPier(x,z))dep=Math.max(dep,1.5);}d[j*W+i]=clamp(Math.round((dep+1)/9*255),0,255);}
  const t=new THREE.DataTexture(d,W,H,THREE.RedFormat,THREE.UnsignedByteType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return {t,X0,Z0,SX:W*R,SZ:H*R};})();
waterU.uDepth={value:WDEPTH.t};waterU.uDR={value:new THREE.Vector4(WDEPTH.X0,WDEPTH.Z0,WDEPTH.SX,WDEPTH.SZ)};
const water=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),new THREE.ShaderMaterial({uniforms:waterU,fog:true,transparent:true,defines:ENV.tex?{USE_ENV:''}:{},
  vertexShader:`varying vec3 vW;
#include <fog_pars_vertex>
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`uniform float uTime,uEnvK;uniform vec3 uSunDir,uSunCol,uDeep,uShallow,uSky;uniform sampler2D uDepth;uniform vec4 uDR;varying vec3 vW;
#ifdef USE_ENV
uniform samplerCube uEnv;
#endif
#include <fog_pars_fragment>
void main(){vec2 p=vW.xz*0.08;float t=uTime;float dk=1.0/(1.0+length(cameraPosition-vW)*0.012);
vec3 n=normalize(vec3(dk*(sin(p.x*1.3+t*0.9)*0.06+sin(p.y*2.1+p.x*0.7+t*1.3)*0.045+sin((p.x+p.y)*4.0+t*2.0)*0.03+sin((p.x*7.3-p.y*5.1)+t*3.1)*0.018),1.0,
  dk*(cos(p.y*1.1+t*0.8)*0.06+cos(p.x*2.3-p.y*0.5+t*1.1)*0.045+cos((p.x-p.y)*3.7+t*1.7)*0.03+cos((p.y*6.7+p.x*4.3)-t*2.7)*0.018)));
vec3 V=normalize(cameraPosition-vW);float fres=0.04+0.96*pow(1.0-max(dot(n,V),0.0),4.0);
float dep=texture2D(uDepth,vec2((vW.x-uDR.x)/uDR.z,(vW.z-uDR.y)/uDR.w)).r*9.0-1.0;float deep=clamp(dep/5.5,0.0,1.0);vec3 col=mix(uShallow,uDeep,deep);
float sss=pow(max(0.0,1.0-dot(n,vec3(0.0,1.0,0.0))*1.0),1.0);col+=uShallow*0.25*sss;
vec3 R=reflect(-V,n);R.y=abs(R.y);
#ifdef USE_ENV
vec3 refl=textureCube(uEnv,R).rgb*uEnvK;
#else
vec3 refl=uSky;
#endif
col=mix(col,refl,clamp(fres,0.0,0.85));
vec3 H=normalize(normalize(uSunDir)+V);col+=uSunCol*pow(max(dot(n,H),0.0),300.0)*4.0;
float foam=smoothstep(0.42,0.0,dep+0.06*sin(vW.x*0.31+t*1.7)+0.06*sin(vW.z*0.27-t*1.3));col=mix(col,vec3(0.96),foam*0.7);
gl_FragColor=vec4(col,clamp(0.4+dep*0.34,0.4,0.97));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`}));
water.rotation.x=-Math.PI/2;water.position.set(0,WATER_Y,0);water.renderOrder=1;scene.add(water);

const hemi=new THREE.HemisphereLight(0xbfd8ff,0x6d5f48,1.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2b0,2.2);sun.castShadow=true;sun.shadow.mapSize.set(Q.shadow,Q.shadow);
{const s=sun.shadow.camera,e=isTouch?60:80;s.left=-e;s.right=e;s.top=e;s.bottom=-e;s.near=20;s.far=520;}sun.shadow.autoUpdate=!isTouch;
sun.shadow.bias=-0.0006;sun.shadow.normalBias=0.6;scene.add(sun,sun.target);

const SKY_KEYS=[
 [0,{top:0x060a1c,hor:0x1c2446,sun:0x9fb4ff,sunI:0.6,hemi:0.85,amb:0x4c5d92}],
 [5,{top:0x0d1430,hor:0x2b2f50,sun:0x9fb4ff,sunI:0.6,hemi:0.85,amb:0x4c5d92}],
 [6.4,{top:0x5577aa,hor:0xf2a77a,sun:0xffb070,sunI:1.3,hemi:0.75,amb:0x9a92a8}],
 [8,{top:0x4f86cf,hor:0xcfe3ef,sun:0xfff0d8,sunI:2.4,hemi:1.0,amb:0xbfd8ff}],
 [12,{top:0x3a7bd5,hor:0xc4e2f6,sun:0xfff6e6,sunI:2.8,hemi:1.05,amb:0xbfd8ff}],
 [16,{top:0x3f78c8,hor:0xe9dcc4,sun:0xffe6c0,sunI:2.6,hemi:1.0,amb:0xc8d4ef}],
 [18,{top:0x4a6fb5,hor:0xffbf86,sun:0xffb468,sunI:2.2,hemi:0.9,amb:0xd8b8a0}],
 [19.2,{top:0x2c3a72,hor:0xf07a52,sun:0xff7a40,sunI:1.1,hemi:0.65,amb:0x9a7890}],
 [20.5,{top:0x101838,hor:0x3a3560,sun:0x9fb4ff,sunI:0.6,hemi:0.85,amb:0x52609a}],
 [24,{top:0x060a1c,hor:0x1c2446,sun:0x9fb4ff,sunI:0.6,hemi:0.85,amb:0x4c5d92}],
];
for(const k of SKY_KEYS){const v=k[1];v.top=C(v.top);v.hor=C(v.hor);v.sun=C(v.sun);v.amb=C(v.amb);}
const SK={top:new THREE.Color(),hor:new THREE.Color(),sun:new THREE.Color(),amb:new THREE.Color(),sunI:1,hemi:1};
const sunDir=new THREE.Vector3(),lightDir=new THREE.Vector3();
let nightF=0;const moonDir=new THREE.Vector3();
function updateSky(){
  const hr=game.time;let i=0;while(i<SKY_KEYS.length-2&&SKY_KEYS[i+1][0]<=hr)i++;
  const [h0,a]=SKY_KEYS[i],[h1,b]=SKY_KEYS[i+1],t=clamp((hr-h0)/(h1-h0),0,1);
  SK.top.copy(a.top).lerp(b.top,t);SK.hor.copy(a.hor).lerp(b.hor,t);SK.sun.copy(a.sun).lerp(b.sun,t);SK.amb.copy(a.amb).lerp(b.amb,t);SK.sunI=lerp(a.sunI,b.sunI,t);SK.hemi=lerp(a.hemi,b.hemi,t);
  const th=(hr-6.3)/12.9*Math.PI;sunDir.set(Math.cos(th)*0.8,Math.sin(th),0.38).normalize();
  skyU.top.value.copy(SK.top);skyU.hor.value.copy(SK.hor);skyU.sunCol.value.copy(SK.sun);skyU.sunDir.value.copy(sunDir);skyU.sunVis.value=clamp((sunDir.y+0.06)/0.12,0,1);
  scene.fog.color.copy(SK.hor).lerp(SK.top,0.12);
  hemi.color.copy(SK.amb);hemi.intensity=SK.hemi;if(game.indoor)hemi.intensity=Math.max(hemi.intensity,1.3);
  if(sunDir.y>0.03){lightDir.copy(sunDir);}else{lightDir.set(-sunDir.x*0.5,0.75,-0.4).normalize();}
  sun.color.copy(SK.sun);sun.intensity=SK.sunI;
  const fx=player.x,fz=player.z;sun.position.set(fx+lightDir.x*240,lightDir.y*240,fz+lightDir.z*240);sun.target.position.set(fx,0,fz);
  nightF=clamp((0.1-sunDir.y)/0.28,0,1);
  for(const k in FACADE)FACADE[k].mat.emissiveIntensity=nightF*1.25/(1-FACADE[k].refl*(ENV.tex?0.85:0));
  SHOP_MAT.emissiveIntensity=nightF*1.1;NEON_MAT.color.setScalar(0.45+nightF*1.35);BB_MAT.emissiveIntensity=nightF*0.9;
  INST_GROUPS.poolMat.opacity=nightF*0.5;for(const m of INST_GROUPS.pool)m.visible=nightF>0.02;
  MAT.lampHead.emissiveIntensity=nightF*2.2;starPts.material.opacity=nightF*0.9;
  skyU.uTime.value=now()/1000;skyU.cloudAmt.value=0.45+0.25*Math.sin(game.time*0.21);
  {const day=1-nightF;skyU.cLit.value.copy(SK.hor).lerp(SK.sun,0.25).lerp(WHITE,0.55*day).multiplyScalar(0.25+0.85*day);skyU.cDark.value.copy(SK.hor).multiplyScalar(0.62).lerp(SK.top,0.25).multiplyScalar(0.3+0.55*day);}
  {const md=moonDir.set(-sunDir.x,Math.max(0.25,-sunDir.y),-sunDir.z).normalize();moon.position.copy(camera.position).addScaledVector(md,400);moon.lookAt(camera.position);moon.material.opacity=nightF;}
  waterU.uSunDir.value.copy(sunDir.y>0?sunDir:lightDir);waterU.uSunCol.value.copy(SK.sun).multiplyScalar(sunDir.y>0?1:0.25);waterU.uSky.value.copy(SK.hor);
  const lf=1-nightF*0.75;waterU.uDeep.value.setHex(0x0f4d6b).multiplyScalar(lf);waterU.uShallow.value.setHex(0x34cdbf).multiplyScalar(lf);
  sky.position.copy(camera.position);starPts.position.copy(camera.position);
}
