'use strict';
// PALMERA BAY — dünya: şehir, girilebilen binalar, gökyüzü, su, ışık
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

const chunks=new Map();
function chunk(bi,bj){const k=(bi>>1)*10+(bj>>1);let c=chunks.get(k);if(!c){c={office:new GB(),glass:new GB(),stucco:new GB(),brick:new GB(),ind:new GB(),shop:new GB(),roof:new GB()};chunks.set(k,c);}return c;}
const swGB=new GB(), markGB=new GB(), outerGB=new GB(), outerSandGB=new GB(), bbGB=new GB(), bbFrameGB=new GB();
const surfGB={grass:new GB(),sand:new GB(),dirt:new GB(),concrete:new GB(),paving:new GB()};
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
function addHouse(ch,cx,cz,w,d,h,wallCol,roofCol){
  const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,y0=0.27,y1=y0+h,o=0.5,rh=Math.min(w,d)*0.35,yr=y1+rh,ye=y1-0.2;
  wallQuads(ch.stucco,x0,z0,x1,z1,y0,y1,wallCol,12,7,0);
  if(w>=d){
    ch.roof.quad([x1+o,ye,z0-o],[x0-o,ye,z0-o],[x0-o,yr,cz],[x1+o,yr,cz],roofCol);
    ch.roof.quad([x0-o,ye,z1+o],[x1+o,ye,z1+o],[x1+o,yr,cz],[x0-o,yr,cz],roofCol);
    ch.roof.tri([x1,y1,z1],[x1,y1,z0],[x1,yr,cz],wallCol); ch.roof.tri([x0,y1,z0],[x0,y1,z1],[x0,yr,cz],wallCol);
  } else {
    ch.roof.quad([x1+o,ye,z1+o],[x1+o,ye,z0-o],[cx,yr,z0-o],[cx,yr,z1+o],roofCol);
    ch.roof.quad([x0-o,ye,z0-o],[x0-o,ye,z1+o],[cx,yr,z1+o],[cx,yr,z0-o],roofCol);
    ch.roof.tri([x1,y1,z0],[x0,y1,z0],[cx,yr,z0],wallCol); ch.roof.tri([x0,y1,z1],[x1,y1,z1],[cx,yr,z1],wallCol);
  }
  // front door, porch, chimney
  ch.roof.box(cx-0.6,y0,z1,cx+0.6,y0+2.2,z1+0.06,C(0x5a3d2b));ch.roof.box(cx-0.75,y0+2.2,z1,cx+0.75,y0+2.32,z1+0.08,C(0xf4f1ea));
  ch.roof.box(cx-1.4,y0,z1,cx+1.4,y0+0.18,z1+1.2,C(0xc9c2b4));
  if(drand()<0.6){const chx=x0+w*DR(0.2,0.8),chz=z0+d*0.3;ch.roof.box(chx-0.35,yr-rh*0.5,chz-0.35,chx+0.35,yr+0.5,chz+0.35,C(0xa0523c));}
  for(const sx of [-1,1])if(drand()<0.8)PROPS.bush.push({x:cx+sx*DR(2.2,w/2-0.6),z:z1+0.9,y:y0,s:DR(0.6,0.9),r:DR(0,6)});
  boxCol(x0,z0,x1,z1,yr); footprints.push([x0,z0,x1,z1]);
}
function addPalm(x,z,h){palmList.push({x,z,h:h||R(6.5,11),rot:R(0,Math.PI*2)});circCol(x,z,0.35);}
function addTree(x,z){treeList.push({x,z,s:R(2.2,3.4),h:R(2.4,3.6)});circCol(x,z,0.45);}

function genBlock(bi,bj){
  const r=blockRect(bi,bj),d=district(bi,bj),ch=chunk(bi,bj);CUR_D=d;
  swGB.box(r.x0,0,r.z0,r.x1,0.25,r.z1,COL.curb,{top:false});
  flatQ(swGB,r.x0,r.z0,r.x1,r.z1,0.25,C(0xf2efe8),3);
  const ix0=r.x0+4,ix1=r.x1-4,iz0=r.z0+4,iz1=r.z1-4;
  const sk={park:'grass',residential:'grass',beach:'sand',industrial:'dirt',hospital:'paving',police:'paving',downtown:'paving',mixed:'concrete'}[d];
  flatQ(surfGB[sk],ix0,iz0,ix1,iz1,0.265,C(0xffffff).multiplyScalar(DR(0.93,1.05)*(sk==='grass'?0.84:1)),{grass:7,sand:9,dirt:9,concrete:5,paving:3}[sk]);
  streetFurniture(r,d,bi,bj);
  for(const s of ['W','E','N','S']){const p=edgePoint(r,s,0.5,1.0);lampList.push({x:p.x,z:p.z,rot:p.face});circCol(p.x,p.z,0.3);}
  const palmy=d==='beach'||d==='residential'||d==='park'||d==='hospital'||(d==='mixed'&&rand()<0.55);
  if(palmy) for(const s of ['W','E','N','S']) for(const f of [0.2,0.8]) if(rand()<0.85){const p=edgePoint(r,s,f,1.0);addPalm(p.x,p.z);}
  const spc=SPECIAL[bi+','+bj];if(spc){spc(ch,r,ix0,ix1,iz0,iz1);return;}
  switch(d){
    case 'downtown':{const lots=splitLots(ix0,iz0,ix1,iz1,pick([1,2,4,4]));const cent=1-Math.hypot(bi-5.5,bj-4.5)/3.2;for(const l of lots)tower(ch,l,28+cent*30,55+cent*60,OFFICE_C,'office');break;}
    case 'mixed':{const lots=splitLots(ix0,iz0,ix1,iz1,pick([2,4,4]));for(const l of lots){const k=rand()<0.3?'office':'stucco';tower(ch,l,7,k==='office'?30:22,k==='office'?OFFICE_C:STUCCO_C,k);}break;}
    case 'industrial':{
      const lots=splitLots(ix0,iz0,ix1,iz1,pick([1,2,2]));
      for(const l of lots){const x0=l.x0+1.5,x1=l.x1-1.5,z0=l.z0+1.5;let z1=l.z1-1.5;const strip=(z1-z0)>22?R(7,9):0;z1-=strip;
        const H=R(7,13);addBuilding(ch,'ind',x0,z0,x1,z1,0.25,H,C(pick(IND_C)),C(pick([0x9aa0a6,0x8d949a,0xa8a39a])));boxCol(x0,z0,x1,z1,H);footprints.push([x0,z0,x1,z1]);
        if(strip){let cx=x0+2;while(cx<x1-3){const w=2.4,lgt=6;if(rand()<0.7){const cz0=z1+1.2;ch.roof.box(cx,0.26,cz0,cx+w,2.86,cz0+lgt,C(pick([0xb0402e,0x2f5d8a,0x3f7a4a,0xc98a2a,0x7a7f86])));boxCol(cx,cz0,cx+w,cz0+lgt,2.9);}cx+=w+0.6;}}
      }break;}
    case 'residential':{
      const lots=splitLots(ix0,iz0,ix1,iz1,4);
      for(const l of lots){const lw=l.x1-l.x0,ld=l.z1-l.z0;const w=Math.min(R(9,13),lw-4),dd=Math.min(R(8,11),ld-5);const cx=(l.x0+l.x1)/2+R(-1,1),cz=(l.z0+l.z1)/2+R(-1,1);
        addHouse(ch,cx,cz,w,dd,pick([3.6,3.6,6.8]),C(pick(HOUSE_C)),C(pick(ROOF_TILE)));
        if(rand()<0.6) addPalm(l.x0+1.5,l.z1-1.5); else addTree(l.x0+2,l.z1-2);
      }break;}
    case 'beach':{
      const n=RI(1,2);for(let i=0;i<n;i++){const w=R(6,9),dd=R(6,8);const cx=R(ix0+w/2+1,ix1-w/2-1),cz=lerp(iz0+dd,iz1-dd,i===0?0.25:0.75);const x0=cx-w/2,x1=cx+w/2,z0=cz-dd/2,z1=cz+dd/2;addBuilding(ch,'stucco',x0,z0,x1,z1,0.27,3.8,C(pick([0xbfe3e0,0xf6e3b0,0xf3c2c2,0xffffff])),C(pick([0xd96a3a,0x3a8fb7,0xe0b84a])));boxCol(x0,z0,x1,z1,3.8);footprints.push([x0,z0,x1,z1]);}
      for(let i=0;i<5;i++){const x=R(ix0+2,ix1-2),z=R(iz0+2,iz1-2);if(queryStatics(x,z,3)===0)addPalm(x,z);}
      break;}
    case 'park':{
      for(let i=0;i<22;i++){const x=R(ix0+3,ix1-3),z=R(iz0+3,iz1-3);if(queryStatics(x,z,3.5)>0)continue;if(rand()<0.65)addTree(x,z);else addPalm(x,z);}
      break;}
    case 'police':{
      const x0=ix0+2,x1=ix1-2,z0=iz0+2,z1=lerp(iz0,iz1,0.55);
      addEnterable(ch,{id:'police',name:'KARAKOL',icon:{ch:'★',col:'#3b6bff'},kind:'office',x0,z0,x1,z1,H:9,capH:14,ih:4.2,cleanRoof:true,col:C(0x3d5a80),side:'S',dc:(x0+x1)/2,sign:'KARAKOL',signBg:'#1e3a8a',frameCol:0x22262c,theme:{wall:C(0xdfe6ef),floor:C(0xc3cad0),ceil:C(0xf2f4f6),trim:C(0x4a5562)},props:policeProps});
      addBuilding(ch,'office',x0+3,z0+3,x1-3,z1-3,9,14,C(0xf0f0ec));roofStuff(ch,x0+3,z0+3,x1-3,z1-3,14);
      policeSpots.push({x:lerp(ix0,ix1,0.22),z:iz1-6,h:0},{x:lerp(ix0,ix1,0.78),z:iz1-6,h:0});
      break;}
    case 'hospital':{
      const x0=ix0+2,x1=ix1-2,z0=iz0+2,z1=iz1-8;
      addEnterable(ch,{id:'hospital',name:'HASTANE',icon:{ch:'+',col:'#1fae5a'},kind:'office',x0,z0,x1,z1,H:18,ih:4.6,col:C(0xf3f3ef),side:'S',dc:(x0+x1)/2,sign:'HASTANE',signBg:'#1a9a50',theme:{wall:C(0xf4f7f6),floor:C(0xdfe7e4),ceil:C(0xffffff),trim:C(0x9aa5a0)},props:hospProps});
      const mx=(x0+x1)/2+9,gC=C(0x1fae5a);ch.roof.box(mx-0.6,10,z1,mx+0.6,14,z1+0.2,gC);ch.roof.box(mx-2,11.4,z1,mx+2,12.6,z1+0.2,gC);
      break;}
  }
}
function streetFurniture(r,d,bi,bj){
  const busy=d==='downtown'||d==='mixed';
  for(const s of ['W','E','N','S']){
    if(busy||d==='park'||d==='beach'){for(const f of [0.36,0.64])if(drand()<(busy?0.55:0.7)){const p=edgePoint(r,s,f,1.3);PROPS.bench.push({x:p.x,z:p.z,r:p.face});}}
    if(busy||d==='park'||d==='beach'||d==='hospital'){if(drand()<0.7){const p=edgePoint(r,s,0.43,0.9);PROPS.bin.push({x:p.x,z:p.z,r:p.face});circCol(p.x,p.z,0.32);}}
    if(drand()<0.45){const p=edgePoint(r,s,0.06,1.1);PROPS.hydrant.push({x:p.x,z:p.z,r:p.face});circCol(p.x,p.z,0.22);}
    if(busy&&drand()<0.13){const p=edgePoint(r,s,0.75,1.35);PROPS.busstop.push({x:p.x,z:p.z,r:p.face});}
  }
  if(d==='park'||d==='hospital'||d==='police'){const n=d==='park'?16:6;for(let i=0;i<n;i++){const x=DR(r.x0+5,r.x1-5),z=DR(r.z0+5,r.z1-5);PROPS.bush.push({x,z,y:0.265,s:DR(0.7,1.3),r:DR(0,6)});}}
  if(d==='downtown'&&drand()<0.5){for(const s of ['W','E','N','S'])for(const f of [0.25,0.75])if(drand()<0.5){const p=edgePoint(r,s,f,4.6);PROPS.bush.push({x:p.x,z:p.z,y:0.265,s:0.7,r:DR(0,6)});}}
}
function genMarkings(){
  const EW=COL.white,eo=HALF-0.55;
  for(let i=0;i<=N;i++){const c=roadC(i);
    for(let k=0;k<N;k++){const a=roadC(k)+HALF+0.2,b=roadC(k+1)-HALF-0.2;
      flatQ(markGB,a,c-eo-0.1,b,c-eo+0.1,0.018,EW);flatQ(markGB,a,c+eo-0.1,b,c+eo+0.1,0.018,EW);
      flatQ(markGB,c-eo-0.1,a,c-eo+0.1,b,0.018,EW);flatQ(markGB,c+eo-0.1,a,c+eo+0.1,b,0.018,EW);
      if(drand()<0.7)PROPS.manhole.push({x:DR(a+4,b-4),z:c+dpick([-2,2]),y:0.0,r:0});
    }
    // trafik ışıkları ve dur çizgileri
    if(i>0&&i<N)for(let j=1;j<N;j++){const cx=roadC(i),cz=roadC(j),o=HALF+0.75;
      PROPS.tlight.push({x:cx+o,z:cz+o,r:-Math.PI/2},{x:cx-o,z:cz-o,r:Math.PI/2});
      if(!isTouch)PROPS.tlight.push({x:cx-o,z:cz+o,r:Math.PI},{x:cx+o,z:cz-o,r:0});
      for(const [x0,z0,x1,z1] of [[cx-HALF-3.6,cz,cx-HALF-3.3,cz+HALF-0.4],[cx+HALF+3.3,cz-HALF+0.4,cx+HALF+3.6,cz],[cx-HALF+0.4,cz-HALF-3.6,cx,cz-HALF-3.3],[cx,cz+HALF+3.3,cx+HALF-0.4,cz+HALF+3.6]])flatQ(markGB,x0,z0,x1,z1,0.019,EW);}
  }

  for(let i=0;i<=N;i++){const c=roadC(i);
    for(let k=0;k<N;k++){const a=roadC(k)+HALF+4,b=roadC(k+1)-HALF-4;
      for(let s=a;s<b-2;s+=6){flatQ(markGB,s,c-0.12,s+3,c+0.12,0.02,COL.yellow);flatQ(markGB,c-0.12,s,c+0.12,s+3,0.02,COL.yellow);}
    }
    for(let j=0;j<=N;j++){const cx=roadC(i),cz=roadC(j);
      const stripesZ=(x0,x1)=>{for(let z=cz-HALF+0.8;z<cz+HALF-0.8;z+=1.6)flatQ(markGB,x0,z,x1,z+0.8,0.02,COL.white);};
      const stripesX=(z0,z1)=>{for(let x=cx-HALF+0.8;x<cx+HALF-0.8;x+=1.6)flatQ(markGB,x,z0,x+0.8,z1,0.02,COL.white);};
      if(i>0)stripesZ(cx-HALF-3.2,cx-HALF-0.6); if(i<N)stripesZ(cx+HALF+0.6,cx+HALF+3.2);
      if(j>0)stripesX(cz-HALF-3.2,cz-HALF-0.6); if(j<N)stripesX(cz+HALF+0.6,cz+HALF+3.2);
    }
  }
}
function genOuter(){
  const G=C(0xd2c58e),G2=C(0xbdc08c),F=1500;
  flatQ(outerGB,CITY_MIN,-F,F,CITY_MIN,-0.02,G,10);
  flatQ(outerGB,CITY_MIN,CITY_MAX,F,F,-0.02,G2,10);
  flatQ(outerGB,CITY_MAX,CITY_MIN,F,CITY_MAX,-0.02,G,10);
  // beach sand (sloped)
  const s1=C(0xffffff),s2=C(0xf2ece0),s3=C(0xa8977a),K=9;
  outerSandGB.quad([-430,sandY(-430),F],[CITY_MIN,0,F],[CITY_MIN,0,-F],[-430,sandY(-430),-F],null,[-430/K,F/K,CITY_MIN/K,F/K,CITY_MIN/K,-F/K,-430/K,-F/K],[s2,s1,s1,s2]);
  outerSandGB.quad([-470,sandY(-470),F],[-430,sandY(-430),F],[-430,sandY(-430),-F],[-470,sandY(-470),-F],null,[-470/K,F/K,-430/K,F/K,-430/K,-F/K,-470/K,-F/K],[s3,s2,s2,s3]);
  for(let i=0;i<26;i++){const x=DR(-428,-385),z=DR(-370,370);if(Math.abs(z-PIER_Z)<9||Math.hypot(x-HELIPORT.x,z-HELIPORT.z)<14)continue;BEACH.push({x,z,r:DR(0,6),c:Math.floor(drand()*4)});}
  for(let i=0;i<46;i++){const x=R(-436,-372),z=R(-380,380);if(Math.abs(z-PIER_Z)<7||Math.hypot(x-HELIPORT.x,z-HELIPORT.z)<13)continue;addPalm(x,z,R(7,12));}
}
const HELIPORT={x:-404,z:120};const BEACH=[];
function buildHeliport(){const y=sandY(HELIPORT.x)+0.04;const hp=new THREE.Mesh(new THREE.CircleGeometry(6.5,36),new THREE.MeshLambertMaterial({map:helipadTex}));hp.rotation.x=-Math.PI/2;hp.position.set(HELIPORT.x,y,HELIPORT.z);hp.receiveShadow=true;scene.add(hp);
  const s=new THREE.Mesh(new THREE.PlaneGeometry(5,1.25),new THREE.MeshBasicMaterial({map:makeSignTex('HELİ PİSTİ','#1f2a44','#ffd35c')}));s.position.set(HELIPORT.x+9,2.2,HELIPORT.z);s.rotation.y=Math.PI/2;scene.add(s);
  const post=new THREE.Mesh(new THREE.BoxGeometry(0.15,2,0.15),new THREE.MeshLambertMaterial({color:0x555a60}));post.position.set(HELIPORT.x+9,1.0,HELIPORT.z);scene.add(post);}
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
const GOODS=[0xe74c3c,0xf1c40f,0x3498db,0x2ecc71,0xe67e22,0x9b59b6,0xecf0f1,0xff7eb6];
function marketProps(fr){const {La,Lb,D}=fr;
  lbox(fr,Lb-4.6,0,1.6,Lb-0.4,1.05,2.5,0x8b5a3c,true);lbox(fr,Lb-4.7,1.05,1.5,Lb-0.3,1.12,2.6,0xe8e2d6);lbox(fr,Lb-3.2,1.12,1.8,Lb-2.5,1.45,2.3,0x2a2a2e);
  addClerk(fr,Lb-2.4,3.4,{skin:0xe0ac69,shirt:0x2e8b57,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1c12,cap:0x2e8b57});
  for(let i=0;i<3;i++){const lx=La+1.8+i*3.0;lbox(fr,lx,0,4.2,lx+1.0,1.9,D-2.6,0xcfcfcf,true);for(const h of [0.45,1.0,1.55])lbox(fr,lx-0.06,h,4.3,lx+1.06,h+0.3,D-2.7,pick(GOODS));}
  lbox(fr,La+0.4,0,D-0.9,Lb-0.4,2.5,D-0.05,0xd9e6ee,true);for(let x=La+0.9;x<Lb-1.5;x+=1.4)lbox(fr,x,0.3,D-0.96,x+1.1,2.3,D-0.9,0x8fb7cf);
  lbox(fr,-1.2,0.005,0.4,1.2,0.03,2.0,0x3a3d42);
  addInteract(fr,Lb-2.5,0.9,'Atıştırmalık al ($25): canını doldurur',()=>buyHeal(25));}
function clothesProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-1.8,0,D-3.4,1.8,1.05,D-2.5,0xf2f2f2,true);lbox(fr,-1.9,1.05,D-3.5,1.9,1.12,D-2.4,0xd4a5b8);
  addClerk(fr,0,D-1.5,{skin:0xffdbac,shirt:0xd35d8a,pants:0x222222,shoes:0x111111,hair:0x6b4423,cap:null});
  for(const sgn of [-1,1]){const lx=sgn<0?La+0.9:Lb-0.9;
    lbox(fr,lx-0.35,0,3,lx+0.35,0.03,D-5,0xe6e6e6,true);lbox(fr,lx-0.04,1.68,3,lx+0.04,1.74,D-5,0x8a8f96);lbox(fr,lx-0.05,0,3,lx+0.05,1.74,3.1,0x8a8f96);lbox(fr,lx-0.05,0,D-5.1,lx+0.05,1.74,D-5,0x8a8f96);
    for(let z=3.3;z<D-5.2;z+=0.34)lbox(fr,lx-0.32,0.7,z,lx+0.32,1.66,z+0.12,pick(GOODS));}
  for(const lz of [D*0.35,D*0.6]){lbox(fr,-1.5,0,lz,1.5,0.8,lz+1.4,0xb98d5f,true);for(let i=0;i<4;i++)lbox(fr,-1.3+i*0.7,0.8,lz+0.3,-0.8+i*0.7,0.95,lz+1.1,pick(GOODS));}
  lbox(fr,La+0.02,0.3,1.2,La+0.08,2.4,2.6,0xdfe9f0);
  addInteract(fr,0,D-4.3,'Kıyafet değiştir ($60)',()=>changeOutfit(60));}
function homeProps(fr){const {La,Lb,D}=fr,sz=D*0.5;
  lbox(fr,La+0.4,0,D-2.7,La+2.8,0.45,D-0.15,0x6b4a33,true);lbox(fr,La+0.45,0.45,D-2.65,La+2.75,0.65,D-0.2,0xf3f3f3);lbox(fr,La+0.5,0.65,D-2.0,La+2.7,0.72,D-0.6,0x3d5a80);lbox(fr,La+0.8,0.65,D-0.55,La+2.4,0.85,D-0.25,0xffffff);
  lbox(fr,-1.6,0,sz,1.6,0.5,sz+0.95,0x7a4b3a,true);lbox(fr,-1.6,0.5,sz+0.65,1.6,1.05,sz+0.95,0x6a3f30);lbox(fr,-1.6,0.5,sz,-1.35,0.8,sz+0.95,0x6a3f30);lbox(fr,1.35,0.5,sz,1.6,0.8,sz+0.95,0x6a3f30);
  lbox(fr,-2.6,0.005,sz-2.4,2.6,0.03,sz+0.4,0x9b4b3a);
  lbox(fr,-1.0,0,sz-3.0,1.0,0.55,sz-2.5,0x2b2b2b,true);lbox(fr,-1.05,0.6,sz-2.85,1.05,1.8,sz-2.75,0x111111);lbox(fr,-0.95,0.68,sz-2.745,0.95,1.72,sz-2.73,0x3a6ea5);
  lbox(fr,Lb-0.9,0,2.2,Lb-0.05,0.95,7.2,0xd9d4c7,true);lbox(fr,Lb-0.95,0.95,2.15,Lb,1.02,7.25,0x444444);lbox(fr,Lb-1.0,0,7.6,Lb-0.05,2.1,8.6,0xe8e8e8,true);
  lbox(fr,Lb-3.6,0,3.5,Lb-2.2,0.78,5.5,0xb98d5f,true);
  addInteract(fr,La+3.5,D-1.4,'Uyu ve kaydet',()=>sleepHome());}
function plazaProps(fr,rec,ch){const {La,Lb,D}=fr;
  lbox(fr,-3,0,6,3,1.1,7.2,0x26282c,true);lbox(fr,-3.1,1.1,5.9,3.1,1.18,7.3,0xf0f0f0);
  addClerk(fr,0,8.3,{skin:0xc68642,shirt:0x2c3e50,pants:0x1f1f1f,shoes:0x111111,hair:0x111111,cap:null});
  lbox(fr,-4.2,0,D-0.18,-1.4,3.2,D-0.02,0xa7b0b8);lbox(fr,1.4,0,D-0.18,4.2,3.2,D-0.02,0xa7b0b8);lbox(fr,-2.85,0,D-0.2,-2.75,3.2,D-0.17,0x5d656d);lbox(fr,2.75,0,D-0.2,2.85,3.2,D-0.17,0x5d656d);lbox(fr,-0.6,1.3,D-0.12,0.6,1.7,D-0.04,0x2b2f33);
  for(const [lx,lz] of [[La+1.2,1.4],[Lb-1.2,1.4],[La+1.2,D-1.4],[Lb-1.2,D-1.4]]){lbox(fr,lx-0.45,0,lz-0.45,lx+0.45,0.6,lz+0.45,0x7a5a3a,true);lbox(fr,lx-0.65,0.6,lz-0.65,lx+0.65,1.9,lz+0.65,0x3f7a3a);}
  for(const lx of [-7,7])for(const lz of [D*0.35,D*0.7])lbox(fr,lx-0.5,0,lz-0.5,lx+0.5,fr.ih,lz+0.5,0xdcdcd6,true);
  for(const sgn of [-1,1]){const lx=sgn<0?La+0.6:Lb-0.6;lbox(fr,lx-0.45,0,D*0.4,lx+0.45,0.45,D*0.4+3,0x2c3e50,true);}
  rec.elevPoint=lpoint(fr,0,D-5);addInteract(fr,0,D-1.4,'Asansör: çatıya çık',()=>goRoof());
  const b=rec.b,H=rec.H,pc=C(0x8a8680);
  ch.roof.box(b.x0,H,b.z0,b.x1,H+1.1,b.z0+0.4,pc);ch.roof.box(b.x0,H,b.z1-0.4,b.x1,H+1.1,b.z1,pc);ch.roof.box(b.x0,H,b.z0,b.x0+0.4,H+1.1,b.z1,pc);ch.roof.box(b.x1-0.4,H,b.z0,b.x1,H+1.1,b.z1,pc);
  const hx0=b.x0+1.5,hx1=b.x0+5.5,hz0=b.z0+1.5,hz1=b.z0+5;ch.roof.box(hx0,H,hz0,hx1,H+3.2,hz1,C(0xb5b0a8));ch.roof.quad([hx0+1.1,H+0.01,hz1+0.03],[hx1-1.1,H+0.01,hz1+0.03],[hx1-1.1,H+2.5,hz1+0.03],[hx0+1.1,H+2.5,hz1+0.03],C(0x5a6066));
  const hp=new THREE.Mesh(new THREE.CircleGeometry(5.5,32),new THREE.MeshLambertMaterial({map:helipadTex}));hp.rotation.x=-Math.PI/2;hp.position.set((b.x0+b.x1)/2+2,H+0.03,(b.z0+b.z1)/2+3);rec.helipad={x:(b.x0+b.x1)/2+2,y:H,z:(b.z0+b.z1)/2+3};hp.receiveShadow=true;scene.add(hp);
  rec.roofRect={x0:b.x0+1.0,x1:b.x1-1.0,z0:b.z0+1.0,z1:b.z1-1.0};rec.roofSpawn={x:(hx0+hx1)/2,z:hz1+1.8,h:0};
  interactions.push({x:(hx0+hx1)/2,z:hz1+1.2,r:1.8,label:'Asansör: lobiye in',act:()=>goLobby(),level:'roof'});}
function policeProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-3,0,4,3,1.1,5,0x23395d,true);lbox(fr,-3.1,1.1,3.9,3.1,1.18,5.1,0xf0f0f0);
  addClerk(fr,0,6,{skin:0xc68642,shirt:0x23395d,pants:0x1a1a2e,shoes:0x111111,hair:0x111111,cap:0x1a1a2e});
  lbox(fr,La+0.3,0,1.5,La+1.0,0.5,D-2,0x6b4a33,true);lbox(fr,Lb-0.06,1.2,2,Lb-0.01,2.3,5.5,0xc8a46a);lbox(fr,Lb-0.06,1.2,6.5,Lb-0.01,2.3,9,0x2c3e50);}
function hospProps(fr){const {D}=fr;
  lbox(fr,-3.5,0,5,3.5,1.1,6,0xf5f5f5,true);lbox(fr,-3.5,0.3,4.95,3.5,0.5,5.0,0x1fae5a);lbox(fr,-3.6,1.1,4.9,3.6,1.18,6.1,0xdfe7e4);
  addClerk(fr,0,7,{skin:0xf1c27d,shirt:0x5fb3a3,pants:0x5fb3a3,shoes:0xeeeeee,hair:0x2a1c12,cap:null});
  for(let r=0;r<2;r++){const lz=D*0.45+r*2.2;lbox(fr,-6,0,lz,-1,0.45,lz+0.6,0x2e6da4,true);lbox(fr,-6,0.45,lz+0.5,-1,0.95,lz+0.6,0x2e6da4);lbox(fr,1,0,lz,6,0.45,lz+0.6,0x2e6da4,true);lbox(fr,1,0.45,lz+0.5,6,0.95,lz+0.6,0x2e6da4);}
  addInteract(fr,0,3.8,'Tedavi ol ($50)',()=>buyHeal(50));}
const displaySpecs=[];let DEALER_SPOT=null;
function gunProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-3.2,0,D-3.6,3.2,1.05,D-2.7,0x3b3b3e,true);lbox(fr,-3.3,1.05,D-3.7,3.3,1.12,D-2.6,0x6b4a33);
  addClerk(fr,0,D-1.6,{skin:0xc68642,shirt:0x4a5a3a,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1c12,cap:0x4a5a3a});
  lbox(fr,-4.5,1.0,D-0.12,4.5,3.4,D-0.02,0x6b4a33);for(let i=0;i<5;i++){const lx=-3.8+i*1.9;lbox(fr,lx,1.3+(i%2)*0.9,D-0.16,lx+1.4,1.5+(i%2)*0.9,D-0.1,0x1e1f22);lbox(fr,lx+0.2,1.15+(i%2)*0.9,D-0.16,lx+0.4,1.35+(i%2)*0.9,D-0.1,0x1e1f22);}
  for(const sgn of [-1,1]){const lx=sgn<0?La+0.5:Lb-0.5;lbox(fr,lx-0.35,0,2,lx+0.35,1.0,D-5,0x2a2a2e,true);lbox(fr,lx-0.36,1.0,2,lx+0.36,1.08,D-5,0x9fb7c6);}
  addInteract(fr,0,D-4.7,'Silah dükkanı',()=>openGunShop());}
function dealerProps(fr,rec){const {La,Lb,D}=fr;
  lbox(fr,-2.6,0,D-4.2,2.6,1.05,D-3.2,0xffffff,true);lbox(fr,-2.7,1.05,D-4.3,2.7,1.12,D-3.1,0x26282c);
  addClerk(fr,0,D-2.2,{skin:0xffdbac,shirt:0xf5f5f5,pants:0x1f2a44,shoes:0x111111,hair:0x6b4423,cap:null});
  for(const [lx,lz,ty,col,rot] of [[-6.5,8,'sport',0xd11f2b,0.6],[0,13,'suv',0x24384f,0],[6.5,8,'coupe',0xf2c12e,-0.6]]){const p=lpoint(fr,lx,lz);displaySpecs.push({x:p.x,z:p.z,h:fr.rotOut+Math.PI+rot,type:ty,color:col});lbox(fr,lx-2.6,0.005,lz-3.2,lx+2.6,0.03,lz+3.2,0x9aa3ab);}
  addInteract(fr,0,D-5.6,'Araba satın al',()=>openDealer());}
function garageProps(fr,rec){const {La,Lb,D}=fr;
  lbox(fr,La+0.2,0,D-1.6,La+3.2,1.0,D-0.2,0x6b4a33,true);lbox(fr,La+0.2,1.0,D-1.6,La+3.2,1.08,D-0.2,0x8a8f96);
  lbox(fr,Lb-0.8,0,D-4,Lb-0.1,2.2,D-0.4,0x4a5562,true);lbox(fr,-1.6,0.005,D*0.35,1.6,0.02,D*0.75,0x2b2b2b);
  const c=lpoint(fr,0,D*0.55);rec.carSpot={x:c.x,z:c.z,h:fr.rotOut};
  interactions.push({x:c.x,z:c.z,r:3.6,label:'Arabayı garaja koy',act:()=>storeCar(),level:null,inCar:true});
  addInteract(fr,La+1.0,1.4,'Garajdan araç çıkar',()=>openGarageMenu());}
const SPECIAL={
  '2,4':(ch,r,ix0,ix1,iz0,iz1)=>{
    addEnterable(ch,{id:'gunshop',name:'SİLAHÇI',icon:{ch:'S',col:'#d64545'},kind:'stucco',x0:ix0+1,x1:ix0+16,z0:iz1-18,z1:iz1-1,H:7,col:C(0x8a7f70),side:'W',dc:iz1-9.5,sign:'SİLAHÇI',signBg:'#8e1f1f',awning:0x3a3d42,theme:{wall:C(0xd8cdb8),floor:C(0x9a8c78),ceil:C(0xe8e2d6),trim:C(0x3a3d42)},props:gunProps});
    tower(ch,{x0:ix0+19,z0:iz0,x1:ix1,z1:iz1},7,22,STUCCO_C,'stucco');tower(ch,{x0:ix0,z0:iz0,x1:ix0+16,z1:iz1-21},7,18,STUCCO_C,'stucco');},
  '2,5':(ch,r,ix0,ix1,iz0,iz1)=>{
    addEnterable(ch,{id:'dealer',name:'OTO GALERİ',icon:{ch:'A',col:'#f2c12e'},kind:'office',x0:ix0+1,x1:ix0+30,z0:iz0+2,z1:iz0+26,H:8,ih:5.2,cleanRoof:true,col:C(0xdfe6ec),side:'W',dc:iz0+14,sign:'OTO GALERİ',signBg:'#c9a227',signFg:'#1a1a1a',theme:{wall:C(0xf2f2f0),floor:C(0xe2e6ea),ceil:C(0xffffff),trim:C(0x8a8f96)},props:dealerProps});
    DEALER_SPOT={x:roadC(2)+6.6,z:iz0+20,h:Math.PI};
    tower(ch,{x0:ix0+33,z0:iz0,x1:ix1,z1:iz1},8,24,OFFICE_C,'office');tower(ch,{x0:ix0,z0:iz0+29,x1:ix0+30,z1:iz1},7,16,STUCCO_C,'stucco');},
  '1,4':(ch,r,ix0,ix1,iz0,iz1)=>{
    addEnterable(ch,{id:'market',name:'MARKET 24/7',icon:{ch:'M',col:'#2fbf62'},kind:'stucco',x0:ix0+1,x1:ix0+18,z0:iz1-22,z1:iz1-1,H:9,col:C(0xf3d3a0),side:'W',dc:iz1-11.5,sign:'MARKET 24/7',signBg:'#1e8f4e',awning:0x1e8f4e,theme:{wall:C(0xf3ead7),floor:C(0xdedad2),ceil:C(0xf6f6f2),trim:C(0x7a6a5a)},props:marketProps});
    addEnterable(ch,{id:'clothes',name:'MODA GİYİM',icon:{ch:'G',col:'#e05a9a'},kind:'stucco',x0:ix0+1,x1:ix0+18,z0:iz0+1,z1:iz0+22,H:11,col:C(0xe8b7a9),side:'W',dc:iz0+11.5,sign:'MODA GİYİM',signBg:'#b83a74',awning:0xb83a74,theme:{wall:C(0xf6e9ee),floor:C(0xc9a77c),ceil:C(0xfaf6f6),trim:C(0x5a4a4a)},props:clothesProps});
    for(const l of splitLots(ix0+21,iz0,ix1,iz1,2))tower(ch,l,7,20,STUCCO_C,'stucco');},
  '1,5':(ch,r,ix0,ix1,iz0,iz1)=>{
    addEnterable(ch,{id:'home',name:'EVİN',icon:{ch:'E',col:'#ffffff'},kind:'stucco',x0:ix0+1,x1:ix0+17,z0:iz0+1,z1:iz0+19,H:7.4,col:C(0xcbe1da),side:'W',dc:iz0+10,sign:'EV',signBg:'#2c3e50',frameCol:0x5a4636,theme:{wall:C(0xe9dfcc),floor:C(0xb98d5f),ceil:C(0xf5f1ea),trim:C(0x5a4636)},props:homeProps});
    addEnterable(ch,{id:'garage',name:'GARAJ',icon:{ch:'⌂',col:'#8a8f96'},kind:'stucco',x0:ix0+1,x1:ix0+13,z0:iz0+22,z1:iz0+33,H:5,ih:4.2,dw:4.4,dh:3.5,gap:2.05,noDoor:true,col:C(0xbfb7aa),side:'W',dc:iz0+27.5,sign:'GARAJ',signBg:'#3a3d42',theme:{wall:C(0xcfcac0),floor:C(0x9a9a96),ceil:C(0xdedad2),trim:C(0x4a4a4a)},props:garageProps});
    tower(ch,{x0:ix0+20,z0:iz0,x1:ix1,z1:iz1},7,20,STUCCO_C,'stucco');tower(ch,{x0:ix0,z0:iz0+36,x1:ix0+18,z1:iz1},7,16,STUCCO_C,'stucco');},
  '5,4':(ch,r,ix0,ix1,iz0,iz1)=>{
    addEnterable(ch,{id:'plaza',name:'PLAZA',icon:{ch:'P',col:'#5cb8ff'},kind:'glass',x0:ix0+1,x1:ix0+27,z0:iz0+14,z1:iz1-1,H:76,ih:5.6,cleanRoof:true,col:C(0xa8b6c2),side:'S',dc:ix0+14,sign:'PLAZA',signBg:'#1f2a44',theme:{wall:C(0xeceae6),floor:C(0xd8dde2),ceil:C(0xf4f4f4),trim:C(0x8a8f96)},props:plazaProps});
    tower(ch,{x0:ix0+30,z0:iz0,x1:ix1,z1:iz1},45,95,OFFICE_C,'office');tower(ch,{x0:ix0,z0:iz0,x1:ix0+27,z1:iz0+11},8,14,OFFICE_C,'office');},
};

genOuter();buildHeliport();
for(let bi=0;bi<N;bi++)for(let bj=0;bj<N;bj++)genBlock(bi,bj);
genMarkings();

// pier
const pierGB=new GB();
(function(){
  const wood=C(0x8a6a4a),dark=C(0x5e4632),z0=PIER_Z-3,z1=PIER_Z+3;
  pierGB.quad([-437,0.85,z1],[-425,sandY(-425),z1],[-425,sandY(-425),z0],[-437,0.85,z0],wood);
  pierGB.box(-560,0.55,z0,-437,0.85,z1,dark,{topColor:wood});
  for(let x=-556;x<=-440;x+=8){pierGB.box(x-0.25,-3,z0+0.1,x+0.25,0.55,z0+0.6,dark);pierGB.box(x-0.25,-3,z1-0.6,x+0.25,0.55,z1-0.1,dark);}
  pierGB.box(-560,0.85,z1-0.15,-437,1.85,z1,wood);pierGB.box(-560,0.85,z0,-437,1.85,z0+0.15,wood);pierGB.box(-560,0.85,z0,-559.85,1.85,z1,wood);
  boxCol(-562,z1-0.15,-437,z1+0.3,2);boxCol(-562,z0-0.3,-437,z0+0.15,2);boxCol(-563,z0,-559.85,z1,2);
  for(const x of [-460,-500,-540]){lampList.push({x,z:z1-0.6,rot:Math.PI,y:0.85});lampList.push({x:x-20,z:z0+0.6,rot:0,y:0.85});}
})();

function meshFrom(gb,mat,cast=true,recv=true){if(!gb.v)return null;const m=new THREE.Mesh(gb.geometry(),mat);m.castShadow=cast;m.receiveShadow=recv;scene.add(m);return m;}
for(const ch of chunks.values()){for(const k of ['office','glass','stucco','brick','ind'])meshFrom(ch[k],FACADE[k].mat);meshFrom(ch.shop,SHOP_MAT);meshFrom(ch.roof,MAT.roof);}
meshFrom(swGB,SURF_MAT.paving,false,true);
for(const k in surfGB)meshFrom(surfGB[k],SURF_MAT[k],false,true);
meshFrom(markGB,MAT.mark,false,true);
meshFrom(outerGB,SURF_MAT.grass,false,true);
meshFrom(outerSandGB,SURF_MAT.sand,false,true);
meshFrom(pierGB,MAT.roof,true,true);
{const wg=new GB(),z0=PIER_Z-3,z1=PIER_Z+3;wg.quad([-437,0.86,z1],[-425,sandY(-425)+0.01,z1],[-425,sandY(-425)+0.01,z0],[-437,0.86,z0],WHITE,[-437/2.2,z1/2.2,-425/2.2,z1/2.2,-425/2.2,z0/2.2,-437/2.2,z0/2.2]);flatQ(wg,-560,z0,-437,z1,0.86,WHITE,2.2);meshFrom(wg,new THREE.MeshLambertMaterial({map:STEX.wood,vertexColors:true}),false,true);}
const BB_MAT=new THREE.MeshLambertMaterial({map:billboardTex('c'),emissive:0xffffff,emissiveMap:billboardTex('e'),emissiveIntensity:0});
meshFrom(bbGB,BB_MAT,false,false);meshFrom(bbFrameGB,MAT.roof,true,false);
meshFrom(intGB,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,fog:false}),false,false);
meshFrom(intFloorGB,new THREE.MeshBasicMaterial({vertexColors:true,map:tileTex,fog:false}),false,false);
{const asph=new THREE.Mesh(new THREE.PlaneGeometry(CITY_MAX-CITY_MIN,CITY_MAX-CITY_MIN),new THREE.MeshLambertMaterial({map:STEX.asphalt}));asph.rotation.x=-Math.PI/2;asph.receiveShadow=true;scene.add(asph);}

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
  instChunked('palm',palmG,lam({side:THREE.DoubleSide}),palmList,(p)=>{cmp(p.x,groundY(p.x,p.z),p.z,p.rot,p.h/9);return C(0xffffff).multiplyScalar(0.88+((p.x*7+p.z*3)%10+10)%10*0.025);},{cast:true,cell:260});
  instChunked('tree',treeG,lam(),treeList,(t)=>{cmp(t.x,groundY(t.x,t.z),t.z,t.x,t.s*0.82,t.h/2.2,t.s*0.82);return C(0xffffff).multiplyScalar(0.85+((t.x*5)%10+10)%10*0.03);},{cast:true,cell:260});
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
  const TL=PROPS.tlight.map(o=>{const c=Math.cos(o.r),s=Math.sin(o.r),lx=0.24,lz=3.0;return[o.x+lx*c+lz*s,4.33,o.z-lx*s+lz*c,0.25,1.0,0.45,1.3];});
  glowStatic(LAMP_POS.map(p=>[p[0],p[1]-0.08,p[2],1.0,0.72,0.42,4.6]).concat(PROPS_LAMPS.map(p=>[p.x,p.y,p.z,1,0.9,0.7,1.8]),TL));
  // sokak eşyaları
  for(const o of PROPS.tlight)add(PRG.tlight,o.x,0.25,o.z,o.r,1);
  for(const o of PROPS.bench)add(PRG.bench,o.x,0.25,o.z,o.r,1);
  for(const o of PROPS.bin)add(PRG.bin,o.x,0.25,o.z,o.r,1);
  for(const o of PROPS.hydrant)add(PRG.hydrant,o.x,0.25,o.z,o.r,1);
  for(const o of PROPS.busstop){add(PRG.busstop,o.x,0.25,o.z,o.r,1);const s=Math.sin(o.r),c=Math.cos(o.r);circCol(o.x-s*0.6,o.z-c*0.6,0.5);}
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
  const hills=[];for(let i=0;i<110;i++){const a=rand()*Math.PI*2,d=R(470,1200),x=Math.cos(a)*d,z=Math.sin(a)*d;if(x<-380)continue;const far=(d-470)/730;hills.push({x,z,r:R(60,150)*(1+far*0.6),h:R(25,70)*(1+far*1.4)});}
  hills.push({x:-900,z:-240,r:120,h:55},{x:-1050,z:180,r:170,h:80},{x:-820,z:520,r:90,h:35});
  const hm=new THREE.InstancedMesh(hg2,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),hills.length);
  hills.forEach((h,i)=>{tmpQ.setFromEuler(tmpE.set(0,rand()*6,0));tmpS.set(h.r,h.h,h.r*R(0.7,1.2));tmpP.set(h.x,-3,h.z);tmpM.compose(tmpP,tmpQ,tmpS);hm.setMatrixAt(i,tmpM);hm.setColorAt(i,C(pick([0x8d8f5a,0x7e8752,0x9c9064,0x6f7d4c,0xa39a6e,0x857a58])));});
  scene.add(hm);
})();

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
const water=new THREE.Mesh(new THREE.PlaneGeometry(1100,3200),new THREE.ShaderMaterial({uniforms:waterU,fog:true,defines:ENV.tex?{USE_ENV:''}:{},
  vertexShader:`varying vec3 vW;
#include <fog_pars_vertex>
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
  fragmentShader:`uniform float uTime,uEnvK;uniform vec3 uSunDir,uSunCol,uDeep,uShallow,uSky;varying vec3 vW;
#ifdef USE_ENV
uniform samplerCube uEnv;
#endif
#include <fog_pars_fragment>
void main(){vec2 p=vW.xz*0.08;float t=uTime;float dk=1.0/(1.0+length(cameraPosition-vW)*0.012);
vec3 n=normalize(vec3(dk*(sin(p.x*1.3+t*0.9)*0.06+sin(p.y*2.1+p.x*0.7+t*1.3)*0.045+sin((p.x+p.y)*4.0+t*2.0)*0.03+sin((p.x*7.3-p.y*5.1)+t*3.1)*0.018),1.0,
  dk*(cos(p.y*1.1+t*0.8)*0.06+cos(p.x*2.3-p.y*0.5+t*1.1)*0.045+cos((p.x-p.y)*3.7+t*1.7)*0.03+cos((p.y*6.7+p.x*4.3)-t*2.7)*0.018)));
vec3 V=normalize(cameraPosition-vW);float fres=0.04+0.96*pow(1.0-max(dot(n,V),0.0),4.0);
float deep=clamp((-443.0-vW.x)/70.0,0.0,1.0);vec3 col=mix(uShallow,uDeep,deep);
float sss=pow(max(0.0,1.0-dot(n,vec3(0.0,1.0,0.0))*1.0),1.0);col+=uShallow*0.25*sss;
vec3 R=reflect(-V,n);R.y=abs(R.y);
#ifdef USE_ENV
vec3 refl=textureCube(uEnv,R).rgb*uEnvK;
#else
vec3 refl=uSky;
#endif
col=mix(col,refl,clamp(fres,0.0,0.85));
vec3 H=normalize(normalize(uSunDir)+V);col+=uSunCol*pow(max(dot(n,H),0.0),300.0)*4.0;
float foam=smoothstep(0.05,0.0,abs(deep-0.02-0.015*sin(vW.z*0.15+t*1.5)));col=mix(col,vec3(0.95),foam*0.8);
gl_FragColor=vec4(col,1.0);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}`}));
water.rotation.x=-Math.PI/2;water.position.set(-425-550,-0.45,0);scene.add(water);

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
  SHOP_MAT.emissiveIntensity=nightF*1.1;BB_MAT.emissiveIntensity=nightF*0.9;
  INST_GROUPS.poolMat.opacity=nightF*0.5;for(const m of INST_GROUPS.pool)m.visible=nightF>0.02;
  MAT.lampHead.emissiveIntensity=nightF*2.2;starPts.material.opacity=nightF*0.9;
  skyU.uTime.value=now()/1000;skyU.cloudAmt.value=0.45+0.25*Math.sin(game.time*0.21);
  {const day=1-nightF;skyU.cLit.value.copy(SK.hor).lerp(SK.sun,0.25).lerp(WHITE,0.55*day).multiplyScalar(0.25+0.85*day);skyU.cDark.value.copy(SK.hor).multiplyScalar(0.62).lerp(SK.top,0.25).multiplyScalar(0.3+0.55*day);}
  {const md=moonDir.set(-sunDir.x,Math.max(0.25,-sunDir.y),-sunDir.z).normalize();moon.position.copy(camera.position).addScaledVector(md,400);moon.lookAt(camera.position);moon.material.opacity=nightF;}
  waterU.uSunDir.value.copy(sunDir.y>0?sunDir:lightDir);waterU.uSunCol.value.copy(SK.sun).multiplyScalar(sunDir.y>0?1:0.25);waterU.uSky.value.copy(SK.hor);
  const lf=1-nightF*0.75;waterU.uDeep.value.setHex(0x0f4d6b).multiplyScalar(lf);waterU.uShallow.value.setHex(0x2fa3a8).multiplyScalar(lf);
  sky.position.copy(camera.position);starPts.position.copy(camera.position);
}
