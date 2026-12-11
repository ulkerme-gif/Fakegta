'use strict';
// PALMERA BAY — grafik: kalite, ortam yansıması, dokular, insan ve araç modelleri, sokak eşyaları, ışık parlamaları

let GQ=isTouch?1:2;try{const s=localStorage.getItem('palmera_q');if(s!==null)GQ=clamp(parseInt(s,10)||0,0,2);}catch(e){}
renderer.shadowMap.type=GQ>=2?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;

// ================= GEOMETRİ YARDIMCILARI =================
const _m4=new THREE.Matrix4(),_q=new THREE.Quaternion(),_e=new THREE.Euler(),_v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function tf(geo,t={}){_m4.compose(_v1.set(t.x||0,t.y||0,t.z||0),_q.setFromEuler(_e.set(t.rx||0,t.ry||0,t.rz||0)),_v2.set(t.sx??1,t.sy??1,t.sz??1));geo.applyMatrix4(_m4);return geo;}
// list: [{geo, color:THREE.Color, bone?}] -> tek indeksli geometri (vertex rengi + isteğe bağlı kemik)
function geoMerge(list){
  let nv=0,ni=0;const hasBone=list.some(o=>o.bone!==undefined);
  for(const o of list){nv+=o.geo.attributes.position.count;ni+=o.geo.index?o.geo.index.count:o.geo.attributes.position.count;}
  const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),col=new Float32Array(nv*3),uv=new Float32Array(nv*2),idx=new Uint32Array(ni);
  const si=hasBone?new Uint16Array(nv*4):null,sw=hasBone?new Float32Array(nv*4):null;
  let v=0,k=0;
  for(const o of list){const g=o.geo,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cc=g.attributes.color;
    for(let i=0;i<p.count;i++){const j=v+i;pos[j*3]=p.getX(i);pos[j*3+1]=p.getY(i);pos[j*3+2]=p.getZ(i);
      if(n){nor[j*3]=n.getX(i);nor[j*3+1]=n.getY(i);nor[j*3+2]=n.getZ(i);}
      if(cc){col[j*3]=cc.getX(i);col[j*3+1]=cc.getY(i);col[j*3+2]=cc.getZ(i);}else{const c=o.color||WHITE;col[j*3]=c.r;col[j*3+1]=c.g;col[j*3+2]=c.b;}
      if(u){uv[j*2]=u.getX(i);uv[j*2+1]=u.getY(i);}
      if(hasBone){si[j*4]=o.bone||0;sw[j*4]=1;}}
    if(g.index){for(let i=0;i<g.index.count;i++)idx[k++]=g.index.getX(i)+v;}else{for(let i=0;i<p.count;i++)idx[k++]=v+i;}
    v+=p.count;g.dispose();}
  const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  out.setAttribute('color',new THREE.BufferAttribute(col,3));out.setAttribute('uv',new THREE.BufferAttribute(uv,2));out.setIndex(new THREE.BufferAttribute(idx,1));
  if(hasBone){out.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));out.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));}
  out.computeBoundingSphere();return out;
}
const WHITE=new THREE.Color(1,1,1);
function P(list,geo,color,t,bone){tf(geo,t);list.push({geo,color:typeof color==='number'?C(color):color,bone});}

// ================= ORTAM YANSIMASI (gökyüzünden küp harita) =================
const ENV={tex:null,rt:null,cam:null,scene:null,last:-99,ground:null};
if(GQ>=1){ENV.rt=new THREE.WebGLCubeRenderTarget(isTouch?96:128);ENV.tex=ENV.rt.texture;ENV.cam=new THREE.CubeCamera(1,3000,ENV.rt);ENV.scene=new THREE.Scene();ENV.cam.position.set(0,25,0);}
function initEnv(skyMat){
  if(!ENV.cam)return;
  const s=new THREE.Mesh(new THREE.SphereGeometry(1400,24,12),skyMat);s.frustumCulled=false;ENV.scene.add(s);
  ENV.ground=new THREE.Mesh(new THREE.CircleGeometry(1300,24),new THREE.MeshBasicMaterial({color:0x524c42}));ENV.ground.rotation.x=-Math.PI/2;ENV.ground.position.y=-4;ENV.scene.add(ENV.ground);
  // şehir silueti (yansımalarda bina hissi)
  const sk=new THREE.Mesh(new THREE.CylinderGeometry(600,600,90,40,1,true),new THREE.MeshBasicMaterial({color:0x3a3f47,side:THREE.BackSide}));sk.position.y=20;ENV.scene.add(sk);ENV.skyline=sk;
}
function updateEnv(hour,night,force){
  if(!ENV.cam)return;const d=Math.abs(hour-ENV.last);if(!force&&d<(isTouch?0.4:0.2)&&d<23)return;ENV.last=hour;
  const k=1-night*0.85;ENV.ground.material.color.setRGB(0.3*k,0.28*k,0.25*k);if(ENV.skyline)ENV.skyline.material.color.setRGB(0.24*k+0.06*night,0.26*k+0.05*night,0.3*k+0.08*night);
  ENV.cam.update(renderer,ENV.scene);ENV.rt.texture.needsPMREMUpdate=true;
}

// ================= DOKULAR =================
function grain(g,S,rr,n,lo,hi,a,sz=2){for(let i=0;i<n;i++){const v=lo+rr()*(hi-lo);g.fillStyle=`rgba(${v|0},${v|0},${v|0},${a})`;g.fillRect(rr()*S,rr()*S,sz,sz);}}
function facadeTex(kind,mode){
  const S=512,rr=mulberry32(kind.length*131+(mode==='e'?7:mode==='m'?3:0));
  const t=canvasTex((g)=>{
    g.fillStyle=mode==='c'?'#f2efe8':'#000';g.fillRect(0,0,S,S);
    if(mode==='c')grain(g,S,rr,2600,185,255,0.18);
    const win=(x,y,w,h)=>{
      if(mode==='m'){g.fillStyle='#fff';g.fillRect(x,y,w,h);return;}
      if(mode==='e'){if(rr()<0.42){const warm=rr()<0.72,gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,warm?'#ffe6b0':'#dcefff');gr.addColorStop(1,warm?'#ffb25a':'#93c2ff');g.fillStyle=gr;g.fillRect(x,y,w,h);if(rr()<0.5){g.fillStyle='rgba(0,0,0,0.6)';g.fillRect(x,y,w*0.32,h);}}return;}
      const b=0.8+rr()*0.3,gr=g.createLinearGradient(x,y,x+w*0.7,y+h);gr.addColorStop(0,cssRGB(30*b,48*b,70*b));gr.addColorStop(0.55,cssRGB(62*b,88*b,116*b));gr.addColorStop(1,cssRGB(22*b,34*b,50*b));g.fillStyle=gr;g.fillRect(x,y,w,h);
      g.fillStyle='rgba(255,255,255,0.11)';g.beginPath();g.moveTo(x+w*0.12,y+h);g.lineTo(x+w*0.46,y);g.lineTo(x+w*0.62,y);g.lineTo(x+w*0.28,y+h);g.fill();
      if(rr()<0.3){g.fillStyle=`rgba(${200+rr()*55|0},${180+rr()*60|0},${150+rr()*60|0},0.55)`;g.fillRect(x+2,y+2,w*0.28,h-4);}
    };
    const frame=(x,y,w,h,th,col)=>{if(mode!=='c')return;g.fillStyle=col;g.fillRect(x-th,y-th,w+2*th,th);g.fillRect(x-th,y+h,w+2*th,th);g.fillRect(x-th,y,th,h);g.fillRect(x+w,y,th,h);};
    if(kind==='office'){
      for(let f=0;f<4;f++){const y=f*128;if(mode==='c'){g.fillStyle='rgba(0,0,0,0.08)';g.fillRect(0,y+116,S,12);g.fillStyle='rgba(255,255,255,0.3)';g.fillRect(0,y,S,3);}
        for(let b=0;b<4;b++){const x=b*128;if(mode==='c'){g.fillStyle='rgba(0,0,0,0.05)';g.fillRect(x,y,5,128);}const wx=x+14,wy=y+20,ww=100,wh=82;frame(wx,wy,ww,wh,5,'#8f969d');win(wx,wy,ww,wh);
          if(mode==='c'){g.fillStyle='rgba(205,210,216,0.95)';g.fillRect(wx+ww/2-2,wy,4,wh);g.fillRect(wx,wy+wh*0.64,ww,3);}else if(mode==='m'){g.fillStyle='#000';g.fillRect(wx+ww/2-2,wy,4,wh);}}}}
    else if(kind==='glass'){
      for(let f=0;f<4;f++)for(let b=0;b<4;b++){const x=b*128,y=f*128;win(x+3,y+3,122,106);if(mode==='c'){g.fillStyle='#7f8892';g.fillRect(x,y+109,128,19);g.fillStyle='#aeb6bf';g.fillRect(x,y,3,128);g.fillStyle='rgba(255,255,255,0.15)';g.fillRect(x,y+109,128,2);}}}
    else if(kind==='stucco'){
      for(let f=0;f<2;f++)for(let b=0;b<2;b++){const x=b*256,y=f*256,wx=x+78,wy=y+54,ww=100,wh=138;
        if(mode==='c'){if(rr()<0.6){const sc=['#5b7f6a','#7a5a40','#4f6f8f','#8c6d4a','#a0453c'][(rr()*5)|0];g.fillStyle=sc;g.fillRect(wx-36,wy,30,wh);g.fillRect(wx+ww+6,wy,30,wh);g.fillStyle='rgba(0,0,0,0.25)';for(let k=0;k<9;k++){g.fillRect(wx-36,wy+k*15,30,2);g.fillRect(wx+ww+6,wy+k*15,30,2);}}
          frame(wx,wy,ww,wh,7,'#f7f5ef');}
        win(wx,wy,ww,wh);
        if(mode==='c'){g.fillStyle='rgba(248,246,240,0.95)';g.fillRect(wx+ww/2-3,wy,6,wh);g.fillRect(wx,wy+wh*0.4,ww,5);
          if(f===0&&rr()<0.55){g.fillStyle='rgba(55,57,62,0.95)';g.fillRect(wx-24,wy+wh+8,ww+48,9);for(let k=0;k<13;k++)g.fillRect(wx-24+k*(ww+48)/12,wy+wh-44,4,52);g.fillRect(wx-24,wy+wh-46,ww+48,6);if(rr()<0.6){g.fillStyle=['#c0392b','#e67e22','#8e44ad','#27ae60'][(rr()*4)|0];for(let k=0;k<5;k++){g.beginPath();g.arc(wx-10+k*28,wy+wh-50,8,0,Math.PI*2);g.fill();}}}
          else{g.fillStyle='rgba(0,0,0,0.16)';g.fillRect(wx-12,wy+wh+7,ww+24,9);}
          if(rr()<0.28){g.fillStyle='#dcdfe2';g.fillRect(wx+ww+44,wy+wh-34,46,36);g.fillStyle='#9aa0a6';for(let k=0;k<5;k++)g.fillRect(wx+ww+48,wy+wh-30+k*6,38,2);}}}}
    else if(kind==='brick'){
      if(mode==='c'){g.fillStyle='#d8cfc2';g.fillRect(0,0,S,S);for(let row=0;row<S/12;row++){const off=(row%2)*17;for(let x=-off;x<S;x+=34){const v=0.82+rr()*0.32;g.fillStyle=cssRGB(178*v,92*v,70*v);g.fillRect(x+1.5,row*12+1.5,31,9);}}}
      for(let f=0;f<2;f++)for(let b=0;b<3;b++){const x=b*170+30,y=f*256+48,ww=110,wh=152;if(mode==='c'){g.fillStyle='#e9e3d7';g.fillRect(x-12,y-20,ww+24,16);g.fillRect(x-9,y+wh,ww+18,13);}
        frame(x,y,ww,wh,5,'#f3f1ea');win(x,y,ww,wh);if(mode==='c'){g.fillStyle='#f3f1ea';g.fillRect(x+ww/2-3,y,6,wh);g.fillRect(x,y+wh*0.5,ww,5);}}}
    else{
      if(mode==='c'){for(let x=0;x<S;x+=16){g.fillStyle=(x/16)%2?'rgba(0,0,0,0.09)':'rgba(255,255,255,0.14)';g.fillRect(x,0,8,S);}g.fillStyle='rgba(0,0,0,0.14)';g.fillRect(0,404,S,12);
        for(let i=0;i<14;i++){g.fillStyle='rgba(120,70,40,0.12)';const x=rr()*S;g.fillRect(x,rr()*200,6,120+rr()*200);}}
      for(let c=0;c<4;c++)win(c*128+20,96,88,50);
    }
  },S);
  if(mode==='m')t.colorSpace=THREE.NoColorSpace;return t;
}
const FACADE_INFO={office:{w:16,h:14},glass:{w:12,h:14},stucco:{w:12,h:7},brick:{w:12,h:7},ind:{w:16,h:12}};
const SHOPS=['KAFE','PİZZA','ECZANE','BUTİK'];
function shopTex(mode){
  const V=[{bg:'#6b3f2a',aw:['#ece4d2','#6b3f2a']},{bg:'#b3261e',aw:['#f4efe6','#b3261e']},{bg:'#1f8a4c',aw:['#ffffff','#1f8a4c']},{bg:'#5b3a8a',aw:['#f2e9ff','#5b3a8a']}];
  return canvasTex((g)=>{
    g.fillStyle=mode==='c'?'#d6d0c4':'#000';g.fillRect(0,0,1024,256);
    V.forEach((v,i)=>{const x0=i*256;g.textAlign='center';g.textBaseline='middle';g.font='bold 30px "Trebuchet MS",Arial,sans-serif';
      if(mode==='c'){g.fillStyle='#c4bdb0';g.fillRect(x0,0,18,256);g.fillRect(x0+238,0,18,256);
        g.fillStyle=v.bg;g.fillRect(x0+18,8,220,44);g.fillStyle='#fff';g.fillText(SHOPS[i],x0+128,31);
        for(let k=0;k<11;k++){g.fillStyle=v.aw[k%2];g.beginPath();g.moveTo(x0+18+k*20,56);g.lineTo(x0+38+k*20,56);g.lineTo(x0+40+k*20,88);g.lineTo(x0+16+k*20,88);g.fill();}
        g.fillStyle='rgba(0,0,0,0.22)';g.fillRect(x0+18,88,220,5);
        const gr=g.createLinearGradient(0,96,0,244);gr.addColorStop(0,'#46525e');gr.addColorStop(1,'#1f252b');g.fillStyle=gr;g.fillRect(x0+24,96,142,148);
        g.fillStyle='rgba(255,226,180,0.28)';g.fillRect(x0+32,128,126,5);g.fillRect(x0+32,176,126,5);
        g.fillStyle='rgba(255,255,255,0.13)';g.beginPath();g.moveTo(x0+40,244);g.lineTo(x0+92,96);g.lineTo(x0+112,96);g.lineTo(x0+60,244);g.fill();
        g.strokeStyle='#ece8de';g.lineWidth=5;g.strokeRect(x0+24,96,142,148);
        g.fillStyle='#2a2f35';g.fillRect(x0+176,98,56,146);g.fillStyle='#55616c';g.fillRect(x0+183,106,42,92);g.fillStyle='#c9cdd2';g.fillRect(x0+218,160,5,18);}
      else{g.fillStyle=v.bg;g.fillRect(x0+18,8,220,44);g.fillStyle='#fff';g.fillText(SHOPS[i],x0+128,31);
        const gr=g.createLinearGradient(0,96,0,244);gr.addColorStop(0,'#ffe6b8');gr.addColorStop(1,'#ffb064');g.fillStyle=gr;g.fillRect(x0+24,96,142,148);
        g.fillStyle='rgba(0,0,0,0.45)';g.fillRect(x0+32,128,126,6);g.fillRect(x0+32,176,126,6);g.fillStyle='#ffd99a';g.fillRect(x0+183,106,42,92);}
    });
  },1024,true,256);
}
function surfTex(kind){
  const rr=mulberry32(kind.length*71+5);
  return canvasTex((g,S)=>{
    if(kind==='grass'){g.fillStyle='#5c8a3c';g.fillRect(0,0,S,S);for(let i=0;i<5200;i++){const v=rr();g.strokeStyle=v<0.5?`rgba(${70+rr()*40|0},${120+rr()*50|0},${40+rr()*30|0},0.7)`:`rgba(${120+rr()*40|0},${150+rr()*40|0},${60+rr()*30|0},0.5)`;g.lineWidth=1;const x=rr()*S,y=rr()*S;g.beginPath();g.moveTo(x,y);g.lineTo(x+rr()*3-1.5,y-3-rr()*5);g.stroke();}
      for(let i=0;i<14;i++){g.fillStyle=`rgba(${80+rr()*40|0},${110+rr()*30|0},${40|0},0.18)`;g.beginPath();g.arc(rr()*S,rr()*S,10+rr()*30,0,Math.PI*2);g.fill();}}
    else if(kind==='sand'){g.fillStyle='#e8d4a2';g.fillRect(0,0,S,S);grain(g,S,rr,6000,170,255,0.22,1.5);g.strokeStyle='rgba(160,130,80,0.08)';g.lineWidth=2;for(let i=0;i<14;i++){const y=rr()*S;g.beginPath();g.moveTo(0,y);for(let x=0;x<=S;x+=16)g.lineTo(x,y+Math.sin(x*0.05+i)*4);g.stroke();}}
    else if(kind==='dirt'){g.fillStyle='#a08e70';g.fillRect(0,0,S,S);grain(g,S,rr,5000,90,210,0.3,2);for(let i=0;i<120;i++){g.fillStyle=`rgba(${90+rr()*60|0},${80+rr()*50|0},${60+rr()*40|0},0.6)`;g.beginPath();g.arc(rr()*S,rr()*S,1+rr()*3,0,Math.PI*2);g.fill();}}
    else if(kind==='concrete'){g.fillStyle='#bdb8ae';g.fillRect(0,0,S,S);grain(g,S,rr,4000,150,230,0.25);g.fillStyle='rgba(90,85,78,0.35)';g.fillRect(0,0,S,2);g.fillRect(0,0,2,S);for(let i=0;i<6;i++){g.fillStyle='rgba(80,76,70,0.08)';g.beginPath();g.arc(rr()*S,rr()*S,8+rr()*24,0,Math.PI*2);g.fill();}}
    else if(kind==='paving'){g.fillStyle='#d9d4ca';g.fillRect(0,0,S,S);for(let ty=0;ty<4;ty++)for(let tx=0;tx<4;tx++){const v=0.92+rr()*0.12;g.fillStyle=cssRGB(222*v,216*v,206*v);g.fillRect(tx*64+2,ty*64+2,60,60);}grain(g,S,rr,2500,160,240,0.2);g.fillStyle='rgba(110,104,96,0.5)';for(let k=0;k<=4;k++){g.fillRect(0,k*64-1,S,2);g.fillRect(k*64-1,0,2,S);}}
    else if(kind==='wood'){for(let x=0;x<S;x+=32){const v=0.85+rr()*0.25;g.fillStyle=cssRGB(150*v,112*v,76*v);g.fillRect(x,0,32,S);g.fillStyle='rgba(60,40,25,0.55)';g.fillRect(x,0,3,S);for(let k=0;k<10;k++){g.fillStyle=`rgba(90,60,35,${0.08+rr()*0.12})`;g.fillRect(x+4+rr()*24,rr()*S,1.5,30+rr()*120);}g.fillStyle='rgba(40,30,20,0.6)';const ny=rr()*S;g.fillRect(x+6,ny,3,3);g.fillRect(x+22,ny,3,3);}}
    else if(kind==='asphalt'){g.fillStyle='#57585d';g.fillRect(0,0,S,S);grain(g,S,rr,16000,40,130,0.45,2);grain(g,S,rr,3000,140,190,0.25,1);
      for(let i=0;i<5;i++){g.fillStyle='rgba(30,30,34,0.1)';const x=rr()*S,y=rr()*S;g.fillRect(x,y,30+rr()*80,20+rr()*60);}
      g.strokeStyle='rgba(28,28,32,0.5)';g.lineWidth=1.5;for(let i=0;i<8;i++){g.beginPath();let x=rr()*S,y=rr()*S;g.moveTo(x,y);for(let k=0;k<7;k++){x+=rr()*30-15;y+=rr()*30-15;g.lineTo(x,y);}g.stroke();}
      for(let i=0;i<3;i++){g.fillStyle='rgba(20,20,22,0.1)';g.beginPath();g.ellipse(rr()*S,rr()*S,10+rr()*20,6+rr()*10,rr()*3,0,Math.PI*2);g.fill();}}
  },kind==='asphalt'?512:256);
}
function radialTex(inner,outer,size=128){return canvasTex((g,S)=>{const gr=g.createRadialGradient(S/2,S/2,0,S/2,S/2,S/2);gr.addColorStop(0,inner);gr.addColorStop(1,outer);g.fillStyle=gr;g.fillRect(0,0,S,S);},size,false);}
// cephe malzemeleri (pencereler gökyüzünü yansıtır, gece ışıkları yanar)
const FACADE={};
for(const k of ['office','glass','stucco','brick','ind']){
  const refl={office:0.5,glass:0.6,stucco:0.38,brick:0.38,ind:0.28}[k];
  const o={map:facadeTex(k,'c'),vertexColors:true,emissive:0xffffff,emissiveMap:facadeTex(k,'e'),emissiveIntensity:0};
  if(ENV.tex){o.envMap=ENV.tex;o.specularMap=facadeTex(k,'m');o.combine=THREE.MixOperation;o.reflectivity=refl;}
  FACADE[k]=Object.assign({mat:new THREE.MeshLambertMaterial(o),refl},FACADE_INFO[k]);
}
const SHOP_MAT=new THREE.MeshLambertMaterial({map:shopTex('c'),emissive:0xffffff,emissiveMap:shopTex('e'),emissiveIntensity:0});
const STEX={wood:surfTex('wood'),grass:surfTex('grass'),sand:surfTex('sand'),dirt:surfTex('dirt'),concrete:surfTex('concrete'),paving:surfTex('paving'),asphalt:surfTex('asphalt')};
const SURF_MAT={};for(const k of ['grass','sand','dirt','concrete','paving'])SURF_MAT[k]=new THREE.MeshLambertMaterial({vertexColors:true,map:STEX[k]});
STEX.asphalt.repeat.set(92,92);
const BLOB_TEX=radialTex('rgba(0,0,0,0.75)','rgba(0,0,0,0)');
const BLOB_GEO=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const HL_MAT=new THREE.MeshBasicMaterial({map:radialTex('rgba(255,236,190,0.9)','rgba(255,220,160,0)'),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:false});
const BLOB_MAT=new THREE.MeshBasicMaterial({map:BLOB_TEX,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,opacity:0.8});

// ================= İNSANLAR (iskeletli, tek çizim) =================
const HUMAN_MAT=new THREE.MeshLambertMaterial({vertexColors:true});
const LOOK={skin:[0xf1c9a5,0xe0ac69,0xc68642,0x8d5524,0xffdbac,0x6b4226,0xd9a47e],
  top:[0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xecf0f1,0xe67e22,0x1abc9c,0xff7eb6,0x34495e,0xd35400,0x16a085,0xf5f5f5,0x2c3e50,0xc0392b],
  pants:[0x2b3a55,0x3b3b3b,0x6b5b45,0x1f2a44,0x8a8a8a,0xc2b280,0x4a6741,0x24292e],
  shoes:[0x222222,0xeeeeee,0x5a3a22,0xb03a2e,0x2c3e50],hair:[0x2a1c12,0x111111,0x6b4423,0xd6b370,0x888888,0xa0522d,0x3b2414],
  skirt:[0x2c3e50,0xc0392b,0x8e44ad,0x16a085,0xd35400,0x1f1f1f]};
function randomLook(){
  const f=Math.random()<0.45,l={skin:mpick(LOOK.skin),shirt:mpick(LOOK.top),pants:mpick(LOOK.pants),shoes:mpick(LOOK.shoes),hair:mpick(LOOK.hair),cap:null,female:f};
  if(f){l.hairStyle=Math.random()<0.78?'long':'short';if(Math.random()<0.38)l.skirt=mpick(LOOK.skirt);}
  else{l.hairStyle=Math.random()<0.12?'bald':'short';if(Math.random()<0.2)l.cap=mpick(LOOK.top);if(Math.random()<0.22)l.shorts=true;}
  if(Math.random()<0.3)l.longSleeve=true;return l;
}
const BONE_DEF=[['root',-1,0,0.95,0],['spine',0,0,0.1,0],['head',1,0,0.5,0],['shL',1,-0.25,0.38,0],['elL',3,0,-0.29,0],['shR',1,0.25,0.38,0],['elR',5,0,-0.29,0],['hipL',0,-0.1,-0.03,0],['knL',7,0,-0.44,0],['hipR',0,0.1,-0.03,0],['knR',9,0,-0.44,0]];
function humanGeo(c){
  const L=[],sk=c.skin,sh=c.shirt,pa=c.pants,f=!!c.female,bare=c.skirt||c.shorts;
  P(L,new THREE.CylinderGeometry(0.15,0.16,0.2,10),pa,{y:0.95,sx:f?1.12:1.08,sz:0.75},0);
  P(L,new THREE.CylinderGeometry(0.158,0.158,0.045,10),0x2a211c,{y:1.045,sx:1.09,sz:0.78},0);
  P(L,new THREE.CylinderGeometry(f?0.17:0.19,f?0.146:0.158,0.46,10),sh,{y:1.29,sx:1.15,sz:0.68},1);
  P(L,new THREE.SphereGeometry(1,10,4,0,Math.PI*2,0,Math.PI/2),sh,{y:1.5,sx:(f?0.17:0.19)*1.15,sy:0.07,sz:(f?0.17:0.19)*0.68},1);
  if(f)P(L,new THREE.SphereGeometry(1,8,4),sh,{y:1.36,z:0.035,sx:0.15,sy:0.08,sz:0.1},1);
  for(const s of [-1,1])P(L,new THREE.SphereGeometry(0.088,7,5),sh,{x:s*0.232,y:1.43},1);
  P(L,new THREE.CylinderGeometry(0.05,0.056,0.1,8),sk,{y:1.55},2);
  P(L,new THREE.SphereGeometry(0.115,11,8),sk,{y:1.68,sx:0.93,sy:1.08},2);
  P(L,new THREE.SphereGeometry(0.075,7,5),sk,{y:1.62,z:0.025,sx:1.05,sy:0.8},2);
  for(const s of [-1,1]){P(L,new THREE.SphereGeometry(0.026,5,4),sk,{x:s*0.108,y:1.68,sx:0.5},2);
    P(L,new THREE.BoxGeometry(0.034,0.022,0.012),0xf4f4ef,{x:s*0.041,y:1.69,z:0.101},2);P(L,new THREE.BoxGeometry(0.015,0.018,0.012),0x1a1410,{x:s*0.041,y:1.69,z:0.106},2);
    P(L,new THREE.BoxGeometry(0.042,0.01,0.012),c.hair,{x:s*0.042,y:1.716,z:0.103,rz:s*0.12},2);}
  P(L,new THREE.BoxGeometry(0.026,0.046,0.035),C(sk).multiplyScalar(0.9),{y:1.662,z:0.111},2);
  P(L,new THREE.BoxGeometry(0.046,0.011,0.012),f?0xb0464a:0x7a3b32,{y:1.626,z:0.103},2);
  const style=c.cap!=null?'cap':(c.hairStyle||(f?'long':'short'));
  if(style!=='bald')P(L,new THREE.SphereGeometry(0.124,11,6,0,Math.PI*2,0,Math.PI*0.6),c.hair,{y:1.686,z:-0.008,sx:0.96,sy:1.1,rx:-0.6},2);
  if(style==='long')P(L,new THREE.SphereGeometry(0.12,8,6),c.hair,{y:1.59,z:-0.05,sx:1.02,sy:1.4,sz:0.72},2);
  if(style==='cap'){P(L,new THREE.SphereGeometry(0.131,11,5,0,Math.PI*2,0,Math.PI*0.5),c.cap,{y:1.716,sx:0.97,sy:0.85},2);P(L,new THREE.CylinderGeometry(0.1,0.1,0.018,14),c.cap,{y:1.72,z:0.1,sz:1.2},2);}
  for(const [s,bs,be] of [[-1,3,4],[1,5,6]]){const x=s*0.25;
    P(L,new THREE.CapsuleGeometry(0.056,0.17,2,7),sh,{x,y:1.285},bs);
    P(L,new THREE.CapsuleGeometry(0.047,0.16,2,7),c.longSleeve?sh:sk,{x,y:1.015},be);P(L,new THREE.SphereGeometry(0.048,7,5),c.longSleeve?sh:sk,{x,y:1.14},be);
    P(L,new THREE.SphereGeometry(0.05,6,4),sk,{x,y:0.85,z:0.005,sx:0.75,sy:1.15,sz:0.6},be);}
  for(const [s,bh,bk] of [[-1,7,8],[1,9,10]]){const x=s*0.1;
    P(L,new THREE.CapsuleGeometry(0.078,0.27,2,7),bare?sk:pa,{x,y:0.705},bh);
    if(c.shorts)P(L,new THREE.CapsuleGeometry(0.085,0.13,2,7),pa,{x,y:0.83},bh);
    P(L,new THREE.CapsuleGeometry(0.06,0.3,2,7),bare?sk:pa,{x,y:0.28},bk);P(L,new THREE.SphereGeometry(0.061,7,5),bare?sk:pa,{x,y:0.48},bk);
    P(L,new THREE.SphereGeometry(1,7,4),c.shoes,{x,y:0.055,z:0.035,sx:0.068,sy:0.056,sz:0.125},bk);}
  if(c.skirt)P(L,new THREE.CylinderGeometry(0.165,0.25,0.32,12),c.skirt,{y:0.84,sx:1.05,sz:0.85},0);
  return geoMerge(L);
}
function riderPose(h){h.legL.rotation.x=h.legR.rotation.x=-1.35;h.kneeL.rotation.x=h.kneeR.rotation.x=1.55;h.legL.rotation.z=0.18;h.legR.rotation.z=-0.18;h.armL.rotation.x=h.armR.rotation.x=-1.1;h.armL.rotation.z=-0.2;h.armR.rotation.z=0.2;h.elbowL.rotation.x=h.elbowR.rotation.x=-0.3;h.spine.rotation.x=0.38;h.root.position.y=0.95;}
class Human{
  constructor(colors){
    const c=Object.assign({},colors);if(c.cap===undefined)c.cap=null;
    this.geo=humanGeo(c);
    const bones=BONE_DEF.map(([n])=>{const b=new THREE.Bone();b.name=n;return b;});
    BONE_DEF.forEach(([n,p,x,y,z],i)=>{bones[i].position.set(x,y,z);if(p>=0)bones[p].add(bones[i]);});
    const mesh=new THREE.SkinnedMesh(this.geo,HUMAN_MAT);mesh.add(bones[0]);bones[0].updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(bones));
    mesh.castShadow=true;this.body=mesh;this.g=new THREE.Group();this.g.rotation.order='YXZ';this.g.add(mesh);
    [this.root,this.spine,this.headB,this.armL,this.elbowL,this.armR,this.elbowR,this.legL,this.kneeL,this.legR,this.kneeR]=bones;
    this.armL.rotation.z=-0.07;this.armR.rotation.z=0.07;this.phase=Math.random()*6;
    const b=new THREE.Mesh(BLOB_GEO,BLOB_MAT);b.scale.set(0.9,1,0.9);b.position.y=0.03;this.g.add(b);
  }
  animate(speed,dt){
    const run=speed>5.5;this.phase+=speed*dt*(run?1.85:2.35);const amp=Math.min(speed/4,1)*(run?1.15:0.8);
    const s=Math.sin(this.phase),c=Math.cos(this.phase);
    this.legL.rotation.x=s*0.55*amp;this.legR.rotation.x=-s*0.55*amp;
    this.kneeL.rotation.x=0.04+Math.max(0,-c)*1.05*amp;this.kneeR.rotation.x=0.04+Math.max(0,c)*1.05*amp;
    this.armL.rotation.x=-s*0.62*amp;this.armR.rotation.x=s*0.62*amp;
    this.elbowL.rotation.x=-(0.18+0.55*amp*Math.max(0,s));this.elbowR.rotation.x=-(0.18+0.55*amp*Math.max(0,-s));
    this.root.position.y=0.95+Math.abs(c)*0.035*amp-(run?0.03:0);
    this.spine.rotation.y=s*0.12*amp;this.spine.rotation.x=run?0.14:0.03*amp+Math.sin(now()/900)*0.012*(1-amp);
  }
  pose(kind){if(kind==='down'){this.legL.rotation.x=this.legR.rotation.x=0;this.kneeL.rotation.x=this.kneeR.rotation.x=0.15;this.armL.rotation.x=this.armR.rotation.x=-2.6;this.elbowL.rotation.x=this.elbowR.rotation.x=-0.25;this.root.position.y=0.95;}}
  dispose(){this.geo.dispose();this.body.skeleton.dispose();}
}

// ================= ARABALAR =================
const CARDEF={
  sedan:{L:2.27,W:1.86,wr:0.36,wz:1.38,cl:0.3,hy:0.66,doors4:true,
    top:[[2.27,0.36],[2.33,0.56],[2.24,0.8],[1.2,0.92],[0.95,0.95],[-1.38,0.98],[-2.12,0.93],[-2.31,0.76],[-2.27,0.38]],cab:[[0.95,0.95],[0.22,1.42],[-0.86,1.44],[-1.42,0.98]]},
  coupe:{L:2.15,W:1.84,wr:0.35,wz:1.32,cl:0.28,hy:0.6,
    top:[[2.15,0.34],[2.22,0.52],[2.12,0.74],[0.95,0.86],[0.75,0.88],[-1.25,0.9],[-2.0,0.86],[-2.2,0.7],[-2.16,0.36]],cab:[[0.75,0.88],[0.0,1.3],[-0.7,1.31],[-1.45,0.9]]},
  sport:{L:2.3,W:1.98,wr:0.37,wz:1.42,cl:0.24,hy:0.52,spoiler:true,
    top:[[2.3,0.3],[2.37,0.45],[2.2,0.62],[0.9,0.78],[0.65,0.8],[-1.1,0.84],[-2.05,0.82],[-2.32,0.66],[-2.3,0.32]],cab:[[0.65,0.8],[-0.15,1.14],[-0.75,1.15],[-1.55,0.84]]},
  suv:{L:2.32,W:1.98,wr:0.45,wz:1.45,cl:0.42,hy:0.92,doors4:true,rails:true,
    top:[[2.32,0.48],[2.38,0.78],[2.28,1.12],[1.35,1.24],[1.15,1.26],[-2.2,1.28],[-2.34,1.2],[-2.34,0.5]],cab:[[1.15,1.26],[0.55,1.88],[-2.02,1.9],[-2.22,1.28]]},
  pickup:{L:2.42,W:1.98,wr:0.42,wz:1.55,cl:0.38,hy:0.86,bed:true,
    top:[[2.42,0.42],[2.48,0.7],[2.38,1.0],[1.5,1.08],[1.25,1.1],[-0.35,1.12],[-2.38,1.12],[-2.42,0.45]],cab:[[1.25,1.1],[0.7,1.78],[-0.22,1.8],[-0.35,1.12]]},
  van:{L:2.36,W:2.0,wr:0.4,wz:1.5,cl:0.36,hy:0.88,van:true,
    top:[[2.36,0.4],[2.42,0.7],[2.3,1.05],[1.75,1.15],[1.2,2.05],[-2.3,2.1],[-2.38,1.9],[-2.36,0.42]],cab:null},
};
CARDEF.taxi=Object.assign({},CARDEF.sedan,{taxi:true});CARDEF.police=Object.assign({},CARDEF.sedan,{police:true});
Object.assign(CARDEF,{
  hatch:{L:1.97,W:1.78,wr:0.33,wz:1.25,cl:0.28,hy:0.66,doors4:true,
    top:[[1.97,0.36],[2.02,0.55],[1.92,0.78],[1.0,0.9],[0.75,0.93],[-1.72,1.0],[-1.95,0.96],[-1.99,0.4]],cab:[[0.75,0.93],[0.05,1.42],[-1.5,1.44],[-1.86,0.99]]},
  muscle:{L:2.42,W:1.96,wr:0.39,wz:1.5,cl:0.3,hy:0.68,spoiler:true,scoop:true,
    top:[[2.42,0.36],[2.48,0.6],[2.42,0.84],[0.9,0.96],[0.7,0.98],[-1.5,1.0],[-2.3,0.96],[-2.44,0.76],[-2.42,0.38]],cab:[[0.7,0.98],[-0.12,1.38],[-0.95,1.39],[-1.62,1.0]]},
  super:{L:2.26,W:2.04,wr:0.36,wz:1.42,cl:0.2,hy:0.5,spoiler:true,intake:true,
    top:[[2.26,0.27],[2.33,0.4],[2.1,0.55],[0.7,0.72],[0.4,0.75],[-0.9,0.86],[-2.0,0.85],[-2.29,0.7],[-2.27,0.3]],cab:[[0.4,0.75],[-0.38,1.08],[-0.88,1.09],[-1.72,0.86]]},
  offroad:{L:2.18,W:1.98,wr:0.5,wz:1.35,cl:0.56,hy:0.98,rails:true,spare:true,bull:true,doors4:true,
    top:[[2.18,0.62],[2.22,0.92],[2.12,1.16],[1.0,1.23],[0.85,1.26],[-2.05,1.3],[-2.2,1.25],[-2.22,0.62]],cab:[[0.85,1.26],[0.55,1.96],[-1.9,1.98],[-2.05,1.3]]},
  bus:{L:5.2,W:2.5,wr:0.5,wz:3.4,cl:0.42,hy:0.95,bus:true,
    top:[[5.2,0.47],[5.26,1.2],[5.16,3.05],[4.9,3.22],[-5.1,3.22],[-5.22,3.0],[-5.2,0.47]],cab:null},
  truck:{L:3.62,W:2.4,wr:0.5,wz:2.4,cl:0.42,hy:0.95,truck:true,box:0xeeeeea,
    top:[[3.62,0.47],[3.67,1.1],[3.57,1.6],[3.22,2.42],[2.0,2.52],[1.9,1.1],[-3.62,1.1],[-3.62,0.47]],cab:null},
  firetruck:{L:3.62,W:2.4,wr:0.5,wz:2.4,cl:0.42,hy:0.95,truck:true,box:0xc0281e,ladder:true,lightbar:true,
    top:[[3.62,0.47],[3.67,1.1],[3.57,1.6],[3.22,2.42],[2.0,2.52],[1.9,1.1],[-3.62,1.1],[-3.62,0.47]],cab:null},
});
CARDEF.ambulance=Object.assign({},CARDEF.van,{lightbar:true,amb:true});CARDEF.bike={bike:true,L:1.05,W:0.72,wr:0.34,wz:0.72,hy:0.85};
function t0y(d,rear){const t=d.top;return rear?t[t.length-1][1]:t[0][1];}
function sideShape(pts){const s=new THREE.Shape();pts.forEach(([z,y],i)=>{if(i===0)s.moveTo(-z,y);else s.lineTo(-z,y);});s.closePath();return s;}
function extrudeSide(pts,width,bevel=0.06){
  const g=new THREE.ExtrudeGeometry(sideShape(pts),{depth:Math.max(0.01,width-2*bevel),bevelEnabled:bevel>0,bevelThickness:bevel,bevelSize:bevel*0.8,bevelSegments:2,curveSegments:4,steps:1});
  const d=Math.max(0.01,width-2*bevel);_m4.set(0,0,1,-d/2, 0,1,0,0, -1,0,0,0, 0,0,0,1);g.applyMatrix4(_m4);g.computeVertexNormals();return g;
}
function bodyOutline(d){
  const pts=d.top.slice(),bottomY=d.cl,ar=d.wr+0.1,yc=d.wr;const rear=pts[pts.length-1],front=pts[0];
  pts.push([rear[0],bottomY]);
  for(const wz of [-d.wz,d.wz]){pts.push([wz-ar,bottomY]);for(let k=1;k<10;k++){const a=Math.PI-k*Math.PI/10;pts.push([wz+ar*Math.cos(a),yc+ar*Math.sin(a)]);}pts.push([wz+ar,bottomY]);}
  pts.push([front[0],bottomY]);return pts;
}
const carModelCache={};
function carModel(type){
  if(carModelCache[type])return carModelCache[type];
  const d=CARDEF[type]||CARDEF.sedan,W=d.W,body=[],glass=[],trim=[];if(d.bike)return carModelCache[type]=bikeModel(d);
  const bodyGeo=extrudeSide(bodyOutline(d),W,0.07);
  if(d.police){const p=bodyGeo.attributes.position,col=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i),dark=z>0.95||z<-1.42||y>1.3;const v=dark?0.06:1;col[i*3]=col[i*3+1]=col[i*3+2]=v;}bodyGeo.setAttribute('color',new THREE.BufferAttribute(col,3));}
  body.push({geo:bodyGeo});
  let roofY=Math.max(...d.top.map(p=>p[1]));
  const Wc=W-0.2;
  if(d.cab){const c=d.cab;glass.push({geo:extrudeSide(c,Wc,0.04)});roofY=Math.max(c[1][1],c[2][1]);
    body.push({geo:extrudeSide([[c[1][0]+0.05,c[1][1]-0.06],[c[1][0],c[1][1]+0.025],[c[2][0],c[2][1]+0.025],[c[2][0]-0.05,c[2][1]-0.06]],Wc+0.04,0.02)});
    const pil=(a,b,th)=>{for(const s of [-1,1]){const g=extrudeSide([[a[0],a[1]],[b[0],b[1]],[b[0]-th,b[1]],[a[0]-th,a[1]]],0.07,0);tf(g,{x:s*(Wc/2-0.005)});body.push({geo:g});}};
    pil(c[0],c[1],0.09);pil([c[3][0]+0.14,c[3][1]],[c[2][0]+0.12,c[2][1]],0.16);
    if(d.doors4){const bz=(c[0][0]+c[3][0])/2-0.05;pil([bz+0.05,c[0][1]+0.01],[bz+0.05,c[1][1]-0.02],0.1);}
    roofY+=0.025;}
  if(d.van){const g1=new THREE.PlaneGeometry(W-0.3,1.05);tf(g1,{y:1.6,z:1.5,rx:-0.97});glass.push({geo:g1});
    for(const s of [-1,1]){const g=new THREE.BoxGeometry(0.02,0.55,3.1);tf(g,{x:s*(W/2+0.005),y:1.6,z:-0.45});glass.push({geo:g});}
    const gr=new THREE.BoxGeometry(W-0.5,0.55,0.02);tf(gr,{y:1.6,z:-d.L-0.005});glass.push({geo:gr});}
  if(d.bus){const ws=new THREE.BoxGeometry(W-0.3,1.5,0.04);tf(ws,{y:2.15,z:d.L+0.03,rx:-0.05});glass.push({geo:ws});
    for(const s of [-1,1]){const g2=new THREE.BoxGeometry(0.03,1.0,8.6);tf(g2,{x:s*(W/2+0.01),y:2.2,z:-0.4});glass.push({geo:g2});}
    const rw=new THREE.BoxGeometry(W-0.6,0.9,0.03);tf(rw,{y:2.3,z:-d.L-0.02});glass.push({geo:rw});}
  if(d.truck){const ws=new THREE.PlaneGeometry(W-0.3,0.86);tf(ws,{y:2.0,z:3.42,rx:-0.41});glass.push({geo:ws});
    for(const s of [-1,1]){const g2=new THREE.BoxGeometry(0.03,0.6,0.9);tf(g2,{x:s*(W/2+0.01),y:2.0,z:2.6});glass.push({geo:g2});}}
  const DK=0x1c1d20,HL=0xfff4d6,TL=0xb0141c,PL=0xe9e9e4,CH=0xb9bdc3;
  const L=d.L,hy=d.hy,BV=0.06;
  // gövde yüzeyinin verilen yükseklikteki ön/arka konumu (farlar gövdeye gömülmesin)
  const zAt=(y,front)=>{const t=d.top;let best=front?-9:9;for(let i=0;i<t.length-1;i++){const [z0,y0]=t[i],[z1,y1]=t[i+1];if((front?z0<0.5:z0>-0.5)||(y-y0)*(y-y1)>0||y0===y1)continue;const z=z0+(z1-z0)*(y-y0)/(y1-y0);best=front?Math.max(best,z):Math.min(best,z);}
    if(best===-9||best===9)best=front?t[0][0]:t[t.length-1][0];return front?best+BV:best-BV;};
  const zF=zAt(hy,true),zR=zAt(hy+0.04,false),zFb=zAt(Math.max(d.cl+0.12,t0y(d)),true),zRb=zAt(Math.max(d.cl+0.12,t0y(d,1)),false);
  P(trim,new THREE.BoxGeometry(W-0.1,0.22,0.16),DK,{y:d.cl+0.12,z:zFb+0.02});P(trim,new THREE.BoxGeometry(W-0.1,0.22,0.16),DK,{y:d.cl+0.12,z:zRb-0.02});
  P(trim,new THREE.BoxGeometry(0.9,0.14,0.06),0x101114,{y:hy-0.1,z:zAt(hy-0.1,true)+0.01});
  for(const s of [-1,1]){P(trim,new THREE.BoxGeometry(0.42,0.13,0.08),HL,{x:s*(W/2-0.36),y:hy,z:zF-0.02});P(trim,new THREE.BoxGeometry(0.44,0.13,0.08),TL,{x:s*(W/2-0.34),y:hy+0.04,z:zR+0.02});
    const my=(d.cab?d.cab[0][1]:hy+0.4)+0.08,mz=(d.cab?d.cab[0][0]:1.5)-0.12;P(trim,new THREE.BoxGeometry(0.2,0.12,0.1),DK,{x:s*(W/2+0.06),y:my,z:mz});
    P(trim,new THREE.BoxGeometry(0.02,0.035,0.16),CH,{x:s*(W/2+0.012),y:(d.cab?d.cab[0][1]:1.1)-0.12,z:0.1});
    if(d.doors4)P(trim,new THREE.BoxGeometry(0.02,0.035,0.16),CH,{x:s*(W/2+0.012),y:(d.cab?d.cab[0][1]:1.1)-0.12,z:-0.95});
    P(trim,new THREE.BoxGeometry(0.012,0.48,0.014),0x2a2b2e,{x:s*(W/2+0.004),y:d.cl+0.52,z:0.75});
    P(trim,new THREE.BoxGeometry(0.012,0.48,0.014),0x2a2b2e,{x:s*(W/2+0.004),y:d.cl+0.52,z:d.doors4?-0.5:-0.9});}
  P(trim,new THREE.BoxGeometry(0.56,0.14,0.03),PL,{y:d.cl+0.16,z:zFb+0.11});P(trim,new THREE.BoxGeometry(0.56,0.14,0.03),PL,{y:hy-0.12,z:zAt(hy-0.12,false)-0.015});
  if(d.taxi){P(trim,new THREE.BoxGeometry(0.6,0.22,0.26),0xfff7cc,{y:roofY+0.11,z:-0.3});P(trim,new THREE.BoxGeometry(0.62,0.06,0.28),0x222222,{y:roofY+0.02,z:-0.3});}
  if(d.spoiler){const sy=Math.max(...d.top.filter(p=>p[0]<-1.7).map(p=>p[1]))+0.16;P(trim,new THREE.BoxGeometry(W-0.2,0.05,0.32),DK,{y:sy,z:-L+0.18});for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.06,0.16,0.1),DK,{x:s*0.65,y:sy-0.1,z:-L+0.2});}
  if(d.rails)for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.06,0.06,2.0),0x2a2b2e,{x:s*(Wc/2-0.1),y:roofY+0.05,z:-0.75});
  if(d.bed){P(trim,new THREE.BoxGeometry(W-0.26,0.02,1.95),0x222326,{y:1.13,z:-1.38});for(const s of [-1,1]){const g=new THREE.BoxGeometry(0.08,0.3,2.0);tf(g,{x:s*(W/2-0.05),y:1.27,z:-1.38});body.push({geo:g});}const tg=new THREE.BoxGeometry(W-0.02,0.3,0.08);tf(tg,{y:1.27,z:-L+0.04});body.push({geo:tg});}
  if(d.bus){for(let z=-4.6;z<4.2;z+=1.25)for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.05,1.0,0.1),DK,{x:s*(W/2+0.02),y:2.2,z});P(trim,new THREE.BoxGeometry(0.05,1.9,1.0),0x2a3a4a,{x:W/2+0.02,y:1.4,z:4.0});
    P(trim,new THREE.BoxGeometry(1.6,0.3,0.05),0x111111,{y:2.98,z:d.L+0.04});P(trim,new THREE.BoxGeometry(1.4,0.18,0.06),0xffb020,{y:2.98,z:d.L+0.05});for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.06,0.06,8),0xf2c12e,{x:s*(W/2+0.02),y:1.5,z:-0.5});}
  if(d.truck){P(trim,new THREE.BoxGeometry(W,2.45,5.45),d.box,{y:2.36,z:-0.9});P(trim,new THREE.BoxGeometry(W+0.04,0.1,5.5),0x8a8f96,{y:1.15,z:-0.9});
    if(!d.ladder){P(trim,new THREE.BoxGeometry(0.03,0.9,3.2),0xd23b3b,{x:W/2+0.01,y:2.5,z:-0.9});P(trim,new THREE.BoxGeometry(0.03,0.9,3.2),0xd23b3b,{x:-W/2-0.01,y:2.5,z:-0.9});}
    else{for(const s of [-1,1]){P(trim,new THREE.BoxGeometry(0.08,0.08,6.2),0xc9cdd2,{x:s*0.5,y:3.72,z:-0.6});for(let k=0;k<12;k++)P(trim,new THREE.BoxGeometry(0.03,0.08,0.06),0xc9cdd2,{x:0,y:3.72,z:-3.4+k*0.5,sx:1/0.03});}
      for(let k=0;k<4;k++)for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.03,0.5,1.0),0xd8dce0,{x:s*(W/2+0.01),y:1.9,z:-2.8+k*1.25});P(trim,new THREE.BoxGeometry(W+0.02,0.12,5.5),0xf2f2f0,{y:2.6,z:-0.9});}}
  if(d.amb){for(const s of [-1,1]){P(trim,new THREE.BoxGeometry(0.03,0.22,4.4),0xd23b3b,{x:s*(W/2+0.012),y:1.15,z:-0.1});P(trim,new THREE.BoxGeometry(0.03,0.5,0.14),0xd23b3b,{x:s*(W/2+0.015),y:1.65,z:-1.2});P(trim,new THREE.BoxGeometry(0.03,0.14,0.5),0xd23b3b,{x:s*(W/2+0.015),y:1.65,z:-1.2});}}
  if(d.spare){P(trim,new THREE.CylinderGeometry(0.42,0.42,0.26,12),0x151515,{y:1.0,z:-d.L-0.15,rx:Math.PI/2});P(trim,new THREE.CylinderGeometry(0.26,0.26,0.28,10),0x8a8f96,{y:1.0,z:-d.L-0.15,rx:Math.PI/2});}
  if(d.bull){P(trim,new THREE.BoxGeometry(1.3,0.08,0.08),0x2a2b2e,{y:1.0,z:d.L+0.25});P(trim,new THREE.BoxGeometry(1.1,0.08,0.08),0x2a2b2e,{y:0.7,z:d.L+0.25});for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.08,0.55,0.08),0x2a2b2e,{x:s*0.6,y:0.8,z:d.L+0.22});}
  if(d.scoop)P(trim,new THREE.BoxGeometry(0.6,0.14,0.8),0x1c1d20,{y:0.99,z:1.4});
  if(d.intake)for(const s of [-1,1])P(trim,new THREE.BoxGeometry(0.03,0.2,0.6),0x101114,{x:s*(W/2+0.005),y:0.55,z:-1.1});
  const bodyG=geoMerge(body.map(o=>({geo:o.geo,color:WHITE})));
  if(d.police){const p=bodyG.attributes.position,c=bodyG.attributes.color;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i),dark=z>0.95||z<-1.42||y>1.3;c.setXYZ(i,dark?0.06:1,dark?0.06:1,dark?0.06:1);}}
  const r=d.wr,GL=C(0x0b0f15);
  const m={body:bodyG,detail:geoMerge(glass.map(o=>({geo:o.geo,color:GL})).concat(trim)),vc:!!d.police,
    L,W,wr:r,roofY,wheelPos:[[W/2-0.14,r,d.wz],[-W/2+0.14,r,d.wz],[W/2-0.14,r,-d.wz],[-W/2+0.14,r,-d.wz]],hy};
  return carModelCache[type]=m;
}
function bikeModel(d){
  const body=[],det=[],r=d.wr,DK=0x1c1d20,CH=0xc9cdd2;
  P(body,new THREE.BoxGeometry(0.34,0.26,0.62),WHITE,{y:0.98,z:0.18,rx:0.12});P(body,new THREE.BoxGeometry(0.3,0.36,0.5),WHITE,{y:1.0,z:0.62,rx:-0.5});P(body,new THREE.BoxGeometry(0.22,0.14,0.55),WHITE,{y:0.86,z:-0.62,rx:-0.25});
  for(const s of [-1,1])P(body,new THREE.BoxGeometry(0.03,0.28,0.7),WHITE,{x:s*0.19,y:0.68,z:0.05});
  P(det,new THREE.BoxGeometry(0.28,0.1,0.62),DK,{y:1.04,z:-0.3,rx:0.05});P(det,new THREE.BoxGeometry(0.3,0.32,0.5),0x55595e,{y:0.5,z:0.02});P(det,new THREE.CylinderGeometry(0.1,0.1,0.3,8),0x3a3d42,{y:0.55,z:0.0,rz:Math.PI/2});
  for(const s of [-1,1])P(det,new THREE.CylinderGeometry(0.025,0.025,0.72,6),CH,{x:s*0.09,y:0.68,z:0.82,rx:-0.35});P(det,new THREE.BoxGeometry(0.66,0.035,0.035),DK,{y:1.12,z:0.62});for(const s of [-1,1])P(det,new THREE.BoxGeometry(0.1,0.05,0.05),0x111111,{x:s*0.33,y:1.12,z:0.62});
  P(det,new THREE.CylinderGeometry(0.08,0.08,0.06,10),0xfff4d6,{y:0.98,z:0.9,rx:Math.PI/2});P(det,new THREE.BoxGeometry(0.14,0.05,0.04),0xb0141c,{y:0.88,z:-0.92});
  for(const s of [-1,1])P(det,new THREE.CylinderGeometry(0.03,0.03,0.7,6),DK,{x:s*0.1,y:0.42,z:-0.4,rx:Math.PI/2-0.15});
  P(det,new THREE.CylinderGeometry(0.045,0.055,0.8,8),CH,{x:0.2,y:0.42,z:-0.45,rx:Math.PI/2+0.08});P(det,new THREE.BoxGeometry(0.2,0.03,0.36),DK,{y:0.76,z:0.72,rx:-0.3});
  return {bike:true,body:geoMerge(body),detail:geoMerge(det),vc:false,L:d.L,W:d.W,wr:r,ww:0.55,roofY:1.2,hy:d.hy,wheelPos:[[0,r,d.wz],[0,r,-d.wz]]};
}
const CARMAT={};
function carMats(){
  if(!CARMAT.detail){
    CARMAT.detail=ENV.tex?new THREE.MeshStandardMaterial({vertexColors:true,metalness:0.3,roughness:0.2,envMap:ENV.tex,envMapIntensity:1.5}):new THREE.MeshLambertMaterial({vertexColors:true});
    CARMAT.trim=new THREE.MeshLambertMaterial({vertexColors:true});CARMAT.glass=CARMAT.detail;
  }
  return CARMAT;
}
// tüm araba tekerlekleri tek çizimde (instanced)
const WHEEL_R=0.4;let WHEELS=null;
function wheelMesh(){
  if(WHEELS)return WHEELS;const wl=[],r=WHEEL_R;
  P(wl,new THREE.CylinderGeometry(r,r,0.26,14,1),0x151515,{rz:Math.PI/2});
  P(wl,new THREE.CylinderGeometry(r*0.64,r*0.64,0.275,12,1),0x6f747a,{rz:Math.PI/2});
  for(let k=0;k<5;k++)P(wl,new THREE.BoxGeometry(0.29,r*1.12,0.075),0xc9cdd2,{rx:k*Math.PI/5});
  P(wl,new THREE.CylinderGeometry(r*0.18,r*0.18,0.3,6,1),0xd8dbdf,{rz:Math.PI/2});
  WHEELS=new THREE.InstancedMesh(geoMerge(wl),new THREE.MeshLambertMaterial({vertexColors:true}),260);WHEELS.count=0;WHEELS.frustumCulled=false;WHEELS.castShadow=false;scene.add(WHEELS);
  return WHEELS;
}
const _rimC=new THREE.Color(),_rimW=new THREE.Color(1,1,1),_wm=new THREE.Matrix4(),_wq=new THREE.Quaternion(),_we=new THREE.Euler(0,0,0,'YXZ'),_wp=new THREE.Vector3(),_ws=new THREE.Vector3(),_cm=new THREE.Matrix4();
function updateWheels(list){
  const W=wheelMesh();let n=0;
  for(const c of list){if(!c.group.visible||!c.geo.wheelPos)continue;c.group.updateMatrix();_cm.copy(c.group.matrix);const g=c.geo,k=g.wr/WHEEL_R;
    if(!inView(c.x,c.y+1,c.z,4))continue;
    const wp=g.wheelPos,nf=wp.length>2?2:1,ww=g.ww||1,rc=c.mods&&c.mods.rim!=null?_rimC.setHex(c.mods.rim):_rimW;
    for(let i=0;i<wp.length;i++){const p=wp[i];_we.set(c.wspin||0,i<nf?c.steerAng:0,0);_wq.setFromEuler(_we);_ws.set(ww,k,k);_wp.set(p[0],p[1],p[2]);_wm.compose(_wp,_wq,_ws).premultiply(_cm);W.setColorAt(n,rc);W.setMatrixAt(n++,_wm);if(n>=260)break;}
    if(n>=260)break;}
  W.count=n;W.instanceMatrix.needsUpdate=true;if(W.instanceColor)W.instanceColor.needsUpdate=true;
}
function carPaint(color,vc){return GQ>=1?new THREE.MeshStandardMaterial({color,metalness:0.4,roughness:0.34,envMap:ENV.tex,envMapIntensity:1.0,vertexColors:!!vc}):new THREE.MeshLambertMaterial({color,vertexColors:!!vc});}

// ================= HELİKOPTER =================
let heliModelCache=null;
function heliModel(){
  if(heliModelCache)return heliModelCache;
  const body=[],glass=[],trim=[];
  P(body,new THREE.CapsuleGeometry(0.95,1.5,6,14),WHITE,{y:1.35,rx:Math.PI/2,sx:1.0,sy:1.0,sz:0.78});
  P(body,new THREE.CylinderGeometry(0.16,0.36,4.0,10),WHITE,{y:1.55,z:-3.3,rx:-Math.PI/2});
  P(body,new THREE.BoxGeometry(0.08,1.2,0.75),WHITE,{y:2.15,z:-5.1,rx:-0.25});
  P(body,new THREE.BoxGeometry(1.9,0.06,0.45),WHITE,{y:1.6,z:-4.6});
  P(body,new THREE.CapsuleGeometry(0.45,0.9,4,10),WHITE,{y:2.15,z:-0.35,rx:Math.PI/2,sx:1.4});
  P(trim,new THREE.CapsuleGeometry(0.97,1.52,6,14),0x1f5fa8,{y:1.12,rx:Math.PI/2,sx:1.005,sz:0.3,sy:1.0});
  P(trim,new THREE.CylinderGeometry(0.1,0.12,0.38,8),0x2a2c30,{y:2.62});
  for(const s of [-1,1]){P(trim,new THREE.CylinderGeometry(0.05,0.05,3.4,8),0x2a2c30,{x:s*1.05,y:0.05,rx:Math.PI/2});P(trim,new THREE.CylinderGeometry(0.035,0.035,0.75,6),0x2a2c30,{x:s*0.95,y:0.42,z:0.8,rz:s*0.35});P(trim,new THREE.CylinderGeometry(0.035,0.035,0.75,6),0x2a2c30,{x:s*0.95,y:0.42,z:-0.8,rz:s*0.35});}
  P(glass,new THREE.SphereGeometry(0.98,16,12,0,Math.PI*2,0,Math.PI*0.62),0x0b0f15,{y:1.45,z:0.82,rx:1.25,sx:0.97,sy:1.0,sz:0.92});
  for(const s of [-1,1])P(glass,new THREE.BoxGeometry(0.02,0.6,1.0),0x0b0f15,{x:s*0.94,y:1.55,z:-0.25});
  heliModelCache={body:geoMerge(body),glass:geoMerge(glass),trim:geoMerge(trim),rotor:tf(new THREE.BoxGeometry(9.6,0.05,0.3),{}),trot:new THREE.BoxGeometry(0.05,1.6,0.16)};
  return heliModelCache;
}

// ================= SOKAK EŞYALARI VE BİTKİLER =================
function propGeos(){
  const G={};let L;
  L=[];P(L,new THREE.CylinderGeometry(0.09,0.11,5.2,6),0x3d4146,{y:2.6});P(L,new THREE.CylinderGeometry(0.05,0.06,3.2,5),0x3d4146,{y:5.05,z:1.6,rx:Math.PI/2});
  P(L,new THREE.BoxGeometry(0.34,1.15,0.42),0x1f2226,{y:4.45,z:3.0});P(L,new THREE.BoxGeometry(0.4,0.06,0.5),0x1f2226,{y:5.05,z:3.0});
  for(const [yy,col] of [[4.82,0x5a1612],[4.45,0x5a4a12],[4.08,0x3bff7a]]){P(L,new THREE.CylinderGeometry(0.11,0.11,0.05,8),col,{x:0.2,y:yy,z:3.0,rz:Math.PI/2});P(L,new THREE.BoxGeometry(0.14,0.035,0.27),0x1f2226,{x:0.25,y:yy+0.13,z:3.0});}
  P(L,new THREE.BoxGeometry(0.28,0.36,0.22),0x1f2226,{y:2.6,z:0.18});P(L,new THREE.BoxGeometry(0.18,0.2,0.02),0xff6a3a,{y:2.62,z:0.3});
  G.tlight=geoMerge(L);
  L=[];for(let k=0;k<3;k++)P(L,new THREE.BoxGeometry(1.8,0.05,0.14),0x8a5a36,{y:0.46,z:-0.2+k*0.17});for(let k=0;k<2;k++)P(L,new THREE.BoxGeometry(1.8,0.12,0.05),0x8a5a36,{y:0.68+k*0.18,z:-0.34,rx:-0.15});
  for(const s of [-1,1]){P(L,new THREE.BoxGeometry(0.06,0.46,0.5),0x2b2d31,{x:s*0.8,y:0.23});P(L,new THREE.BoxGeometry(0.06,0.5,0.06),0x2b2d31,{x:s*0.8,y:0.72,z:-0.36,rx:-0.15});}
  G.bench=geoMerge(L);
  L=[];P(L,new THREE.CylinderGeometry(0.28,0.24,0.85,8),0x2f5d3a,{y:0.43});P(L,new THREE.CylinderGeometry(0.31,0.31,0.08,8),0x234a2d,{y:0.89});G.bin=geoMerge(L);
  L=[];P(L,new THREE.CylinderGeometry(0.13,0.15,0.62,7),0xc62a1f,{y:0.31});P(L,new THREE.SphereGeometry(0.14,7,3,0,Math.PI*2,0,Math.PI/2),0xc62a1f,{y:0.62});P(L,new THREE.CylinderGeometry(0.05,0.05,0.4,5),0xc62a1f,{y:0.42,rz:Math.PI/2});P(L,new THREE.CylinderGeometry(0.18,0.18,0.06,7),0x8f1e16,{y:0.03});G.hydrant=geoMerge(L);
  L=[];for(const s of [-1,1])P(L,new THREE.BoxGeometry(0.08,2.5,0.08),0x5b6066,{x:s*1.6,y:1.25,z:-0.6});P(L,new THREE.BoxGeometry(3.6,0.1,1.6),0x5b6066,{y:2.55,z:-0.1});
  P(L,new THREE.BoxGeometry(3.4,1.9,0.05),0x9fc6d6,{y:1.3,z:-0.75});P(L,new THREE.BoxGeometry(1.1,1.6,0.08),0xffd35c,{x:1.15,y:1.35,z:-0.7});P(L,new THREE.BoxGeometry(2.2,0.08,0.45),0x8a5a36,{x:-0.4,y:0.5,z:-0.45});G.busstop=geoMerge(L);
  L=[];const gr=[0x3f7a35,0x4f8a3e,0x356b2e];for(let k=0;k<4;k++)P(L,new THREE.IcosahedronGeometry(0.58,0),gr[k%3],{x:Math.cos(k*1.9)*0.45,y:0.45+(k%2)*0.15,z:Math.sin(k*1.9)*0.45,sy:0.85});G.bush=geoMerge(L);
  L=[];P(L,new THREE.CylinderGeometry(0.42,0.42,0.025,10,1),0x3a3b3f,{y:0.012});P(L,new THREE.CylinderGeometry(0.3,0.3,0.03,10,1),0x2c2d30,{y:0.014});G.manhole=geoMerge(L);
  L=[];P(L,new THREE.CylinderGeometry(1.2,1.2,1.9,10),0x8a7b68,{y:2.0});P(L,new THREE.ConeGeometry(1.3,0.7,10),0x6d6152,{y:3.3});for(let k=0;k<4;k++)P(L,new THREE.BoxGeometry(0.12,1.1,0.12),0x4a4440,{x:Math.cos(k*Math.PI/2+0.78)*0.9,y:0.55,z:Math.sin(k*Math.PI/2+0.78)*0.9});
  for(let k=0;k<2;k++)P(L,new THREE.CylinderGeometry(1.23,1.23,0.06,10,1,true),0x5a5046,{y:1.6+k*0.8});G.tank=geoMerge(L);
  L=[];P(L,new THREE.CylinderGeometry(0.04,0.06,4,6),0x8a8f96,{y:2});for(let k=0;k<3;k++)P(L,new THREE.BoxGeometry(1.2-k*0.3,0.04,0.04),0x8a8f96,{y:2.6+k*0.5});P(L,new THREE.SphereGeometry(0.07,6,4),0xff3b3b,{y:4.05});G.antenna=geoMerge(L);
  return G;
}
function palmGeos(){
  const H=9,tg=new THREE.CylinderGeometry(0.16,0.3,1,6,6);tg.translate(0,0.5,0);
  const p=tg.attributes.position,col=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const y=p.getY(i);p.setX(i,p.getX(i)+y*y*1.0);p.setY(i,y*H);const band=(i%2)?0.8:1.0,v=band*(0.9+0.1*y);col[i*3]=0.55*v;col[i*3+1]=0.42*v;col[i*3+2]=0.29*v;}
  tg.setAttribute('color',new THREE.BufferAttribute(col,3));tg.computeVertexNormals();
  const g=new GB(),n=9,base=C(0x2c6326),mid=C(0x4f8f32),tip=C(0x9cbf48);
  for(let k=0;k<n;k++){const ang=k/n*Math.PI*2+(k%3)*0.15,dx=Math.cos(ang),dz=Math.sin(ang),px=-dz,pz=dx,Lf=2.8+(k%4)*0.35,droop=1.4+(k%3)*0.35,lift=0.25+(k%2)*0.25;let prev=null;
    for(let t=0;t<=5;t++){const u=t/5,r=u*Lf,y=0.3+lift*u-droop*u*u,serr=(t%2)?0.45:1,w=(0.62*Math.sin(Math.PI*Math.min(u*1.1,1))+0.05)*serr,cx=dx*r,cz=dz*r;
      const Lp=[cx+px*w,y-w*0.32,cz+pz*w],Rp=[cx-px*w,y-w*0.32,cz-pz*w],M=[cx,y+0.02,cz];
      if(prev){const c1=(u<0.5?base.clone().lerp(mid,u*2):mid.clone().lerp(tip,(u-0.5)*2)).multiplyScalar(0.9+((k*7+t)%5)*0.04),c2=c1.clone().multiplyScalar(0.88),c3=c1.clone().multiplyScalar(0.62);
        g.quad(prev.M,M,Lp,prev.L,c1);g.quad(prev.R,Rp,M,prev.M,c2);}
      prev={L:Lp,R:Rp,M};}}
  const fg=g.geometry();fg.translate(1,H,0);const cocos=[];for(let k=0;k<3;k++)P(cocos,new THREE.IcosahedronGeometry(0.15,0),0x6b4a2a,{x:1+Math.cos(k*2.1)*0.2,y:H+0.02,z:Math.sin(k*2.1)*0.2});
  return geoMerge([{geo:tg},{geo:fg},...cocos]);
}
function treeGeos(){
  const t=[];P(t,new THREE.CylinderGeometry(0.16,0.28,1,7),0x6b4e33,{y:0.5});P(t,new THREE.CylinderGeometry(0.06,0.1,0.8,5),0x6b4e33,{x:0.25,y:0.85,rz:-0.7});P(t,new THREE.CylinderGeometry(0.06,0.1,0.7,5),0x6b4e33,{x:-0.22,y:0.8,rz:0.8});
  const gr=[0x4f7f35,0x5d8c3a,0x3f6e2e,0x6a9440];for(let k=0;k<6;k++)P(t,new THREE.IcosahedronGeometry(k===0?0.8:0.58,0),gr[k%4],{x:k?Math.cos(k*1.4)*0.55:0,y:1.0+(k?0.15+(k%2)*0.2:0.35),z:k?Math.sin(k*1.4)*0.55:0});
  return geoMerge(t);
}

// ================= GECE PARLAMALARI (lambalar, farlar, sirenler) =================
const GLOW={max:1100,n:0,stat:0};
(function(){
  const pos=new Float32Array(GLOW.max*3),col=new Float32Array(GLOW.max*3),size=new Float32Array(GLOW.max);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('pcol',new THREE.BufferAttribute(col,3));g.setAttribute('size',new THREE.BufferAttribute(size,1));
  const mat=new THREE.ShaderMaterial({uniforms:{scale:{value:600}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    vertexShader:`attribute float size;attribute vec3 pcol;varying vec3 vC;uniform float scale;void main(){vC=pcol;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=size*scale/max(-mv.z,0.5);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying vec3 vC;void main(){vec2 c=gl_PointCoord-0.5;float d=length(c);float a=pow(max(0.0,1.0-d*2.0),2.2);if(a<0.01)discard;gl_FragColor=vec4(vC*a,1.0);}`});
  const pts=new THREE.Points(g,mat);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);Object.assign(GLOW,{pos,col,size,geo:g,mat,pts,statPos:[]});
})();
function glowStatic(list){GLOW.statPos=list;}// [x,y,z,r,g,b,size]
function glowPush(x,y,z,r,g,b,s){const i=GLOW.n;if(i>=GLOW.max)return;GLOW.pos[i*3]=x;GLOW.pos[i*3+1]=y;GLOW.pos[i*3+2]=z;GLOW.col[i*3]=r;GLOW.col[i*3+1]=g;GLOW.col[i*3+2]=b;GLOW.size[i]=s;GLOW.n++;}
const _neonC=new THREE.Color();
function updateGlow(night,carsList,stars){
  GLOW.n=0;const tt=now()/1000;
  if(night>0.03)for(const p of GLOW.statPos)glowPush(p[0],p[1],p[2],p[3]*night,p[4]*night,p[5]*night,p[6]);
  for(const c of carsList){if(c.burnt)continue;const fx=Math.sin(c.h),fz=Math.cos(c.h),rx=-fz,rz=fx,g=c.geo,L=g.L,hy=c.y+g.hy,ox=(g.W/2-0.36);
    if(night>0.03&&c.role!=='parked'&&c.role!=='display'&&c.role!=='empty'){
      for(const s of [-1,1]){glowPush(c.x+fx*(L+0.1)+rx*ox*s,hy,c.z+fz*(L+0.1)+rz*ox*s,1.0*night,0.95*night,0.8*night,2.6);
        glowPush(c.x-fx*(L+0.08)+rx*ox*s,hy+0.04,c.z-fz*(L+0.08)+rz*ox*s,0.9*night,0.05,0.03,1.3+(c.input&&c.input.brake?1.2:0));}}
    if(c.mods&&c.mods.neon!=null){const k=Math.max(0.35,night),nc=_neonC.setHex(c.mods.neon);for(const [a,b] of [[0.6,0.6],[-0.6,0.6],[0.6,-0.6],[-0.6,-0.6]])glowPush(c.x+fx*b*g.L*0.8+rx*a,c.y+0.12,c.z+fz*b*g.L*0.8+rz*a,nc.r*k,nc.g*k,nc.b*k,3.2);}
    if((c.type==='police'&&stars>0)||c.siren){const on=(tt*4%2)<1,yy=c.y+g.roofY+0.12;glowPush(c.x+rx*0.32,yy,c.z+rz*0.32,on?1:0.1,0.05,0.05,3.2);glowPush(c.x-rx*0.32,yy,c.z-rz*0.32,0.05,0.12,on?0.1:1,3.2);}}
  const a=GLOW.geo.attributes;a.position.needsUpdate=a.pcol.needsUpdate=a.size.needsUpdate=true;GLOW.geo.setDrawRange(0,GLOW.n);
  GLOW.mat.uniforms.scale.value=innerHeight*renderer.getPixelRatio()/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)));
}

// ================= REKLAM PANOLARI (hayali markalar) =================
function billboardTex(mode){
  return canvasTex((g)=>{
    const ads=[
      (x,y)=>{const gr=g.createLinearGradient(x,y,x+512,y+256);gr.addColorStop(0,'#d7261e');gr.addColorStop(1,'#8f120d');g.fillStyle=gr;g.fillRect(x,y,512,256);
        g.fillStyle='rgba(255,255,255,0.22)';for(let k=0;k<14;k++){g.beginPath();g.arc(x+330+((k*53)%170),y+30+((k*97)%200),6+(k%4)*5,0,7);g.fill();}
        g.save();g.translate(x+410,y+130);g.rotate(0.12);g.fillStyle='#f2f2f2';g.fillRect(-34,-90,68,180);g.fillStyle='#d7261e';g.fillRect(-34,-30,68,60);g.fillStyle='#fff';g.font='bold 22px Arial';g.textAlign='center';g.fillText('TK',0,8);g.fillStyle='#bbb';g.fillRect(-34,-96,68,10);g.restore();
        g.fillStyle='#fff';g.font='italic 900 74px "Trebuchet MS",Arial';g.textAlign='left';g.fillText('TURBO',x+26,y+110);g.fillText('KOLA',x+26,y+182);g.font='bold 26px Arial';g.fillStyle='#ffd7d2';g.fillText('Serinle, hızlan!',x+28,y+228);},
      (x,y)=>{g.fillStyle='#ffc62e';g.fillRect(x,y,512,256);g.fillStyle='#e89b12';g.beginPath();g.arc(x+512,y+256,190,0,7);g.fill();
        const bx=x+390,by=y+138;g.fillStyle='#d9973f';g.beginPath();g.ellipse(bx,by-34,92,52,0,Math.PI,0);g.fill();g.fillStyle='#6a3a1e';g.fillRect(bx-96,by-18,192,24);g.fillStyle='#3fa34d';g.fillRect(bx-100,by-30,200,12);g.fillStyle='#f2c23a';g.fillRect(bx-98,by+4,196,10);g.fillStyle='#d9973f';g.beginPath();g.ellipse(bx,by+18,92,26,0,0,Math.PI);g.fill();
        g.fillStyle='#5b2a12';g.font='900 66px "Trebuchet MS",Arial';g.textAlign='left';g.fillText('KIYI',x+26,y+96);g.fillText('BURGER',x+26,y+164);g.font='bold 26px Arial';g.fillText('Plajın en lezzetlisi',x+28,y+214);},
      (x,y)=>{const gr=g.createLinearGradient(x,y,x,y+256);gr.addColorStop(0,'#3a1c71');gr.addColorStop(0.6,'#d76d77');gr.addColorStop(1,'#ffaf7b');g.fillStyle=gr;g.fillRect(x,y,512,256);
        g.fillStyle='#ffe29a';g.beginPath();g.arc(x+400,y+150,62,0,7);g.fill();g.fillStyle='rgba(58,28,113,0.85)';for(let k=0;k<5;k++)g.fillRect(x+330,y+140+k*14,140,6);
        g.fillStyle='#fff';g.font='900 60px "Trebuchet MS",Arial';g.textAlign='left';g.fillText('PALMERA',x+24,y+90);g.font='900 74px "Trebuchet MS",Arial';g.fillText('FM 98.4',x+24,y+168);g.font='bold 24px Arial';g.fillText('Yazın sesi',x+26,y+214);},
      (x,y)=>{g.fillStyle='#0f8f9a';g.fillRect(x,y,512,256);g.strokeStyle='rgba(255,255,255,0.75)';g.lineWidth=8;for(let k=0;k<3;k++){g.beginPath();for(let t=0;t<=512;t+=8)g.lineTo(x+t,y+200+k*20+Math.sin(t*0.04+k)*10);g.stroke();}
        g.save();g.translate(x+410,y+110);g.rotate(-0.5);g.fillStyle='#ff7a3d';g.beginPath();g.ellipse(0,0,22,80,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(-3,-70,6,140);g.restore();
        g.fillStyle='#fff';g.font='900 64px "Trebuchet MS",Arial';g.textAlign='left';g.fillText('SÖRF',x+26,y+86);g.fillText('OKULU',x+26,y+152);g.font='bold 24px Arial';g.fillText('Dalgaya hazır mısın?',x+28,y+190);},
    ];
    ads.forEach((f,i)=>{const x=(i%2)*512,y=Math.floor(i/2)*256;f(x,y);if(mode==='e'){g.fillStyle='rgba(0,0,0,0.25)';g.fillRect(x,y,512,256);}g.fillStyle='rgba(0,0,0,0.0)';});
  },1024,false,512);
}
