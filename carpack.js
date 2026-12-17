'use strict';
// PALMERA V — Rocket Arena 3D araba paketi (cars.glb + banana.glb) şehir trafiğinde.
// Her model düğümü: "<node>_body" + "<node>_wheel_FL/FR/RL/RR"; burun -Z, zemin y=0. Ölçek: SEDAN 1.9 m -> 4.6 m.
const PACK_SCALE=2.4;
const PACK_CARS={ // id: [düğüm, uzunluk, genişlik, yükseklik, tekerlek yarıçapı]
  'sedan-lacivert':['Object554',1.9,0.724,0.54,0.141],'sedan-sari':['Object567',1.9,0.724,0.548,0.141],'sedan-turkuaz':['Object570',1.9,0.724,0.544,0.141],'sedan-turuncu':['Object564',1.9,0.724,0.548,0.141],
  'spor-bordo':['Object569',1.835,0.684,0.539,0.138],'spor-lacivert':['Object566',1.835,0.684,0.539,0.138],'spor-siyah':['Object563',1.835,0.684,0.527,0.138],
  'kas-bordo':['Object557',1.795,0.761,0.588,0.142],'kas-koyu-yesil':['Object565',1.795,0.761,0.588,0.142],'kas-turkuaz':['Object568',1.795,0.761,0.599,0.142],
  'suv-gri':['car_a01_003',2.047,0.867,0.804,0.174],'suv-lacivert':['car_a01_002',2.047,0.867,0.804,0.174],
  'pikap-koyu-yesil':['car_a02_003',2.047,0.867,0.804,0.174],'pikap-sari':['car_a02_002',2.047,0.867,0.804,0.174],
  'cip-mavi':['Object550',1.942,0.91,0.771,0.167],'cip-sari':['Object549',1.942,0.91,0.771,0.167],'cip-turkuaz':['Object548',1.942,0.91,0.764,0.167],
  'arazi-antrasit':['Object546',1.986,0.91,0.776,0.167],'arazi-beyaz':['Object545',1.986,0.91,0.775,0.167],'arazi-kirmizi':['Object552',1.986,0.91,0.775,0.167],'arazi-turuncu':['Object551',1.986,0.91,0.775,0.167],'arazi-yesil':['Object547',1.986,0.91,0.776,0.167],
  'muz':['banana_car',2.065,0.78,0.83,0.165],
};
// oyun araç türü -> model aileleri (ilk eleman: renk istenince boyanan taban model)
const PACK_FAM={
  sedan:['kas-bordo','sedan-lacivert','kas-koyu-yesil','spor-siyah'],coupe:['spor-lacivert','spor-bordo','spor-siyah'],
  sport:['sedan-turuncu','sedan-sari','sedan-turkuaz'],super:['spor-bordo','spor-lacivert'],muscle:['kas-turkuaz','kas-bordo','kas-koyu-yesil'],
  suv:['suv-lacivert','suv-gri'],pickup:['pikap-sari','pikap-koyu-yesil'],hatch:['cip-sari','cip-mavi','cip-turkuaz'],
  offroad:['arazi-kirmizi','arazi-antrasit','arazi-beyaz','arazi-turuncu','arazi-yesil'],
  taxi:['kas-bordo'],police:['sedan-lacivert'],banana:['muz'],
};
const PACK_PAINT={taxi:0xf2c12e,police:0xf4f4f2};
CAR_T.banana={max:44,acc:24};
let packOn=true;try{packOn=localStorage.getItem('palmerav_pack')!=='0';}catch(e){}
const PACK={ready:false,models:{},pal:null,texCache:{},matCache:{}};
function packPrepare(){
  if(PACK.ready||!ASSET.cars)return;
  const scenes=[ASSET.cars.scene];if(ASSET.banana)scenes.push(ASSET.banana.scene);
  for(const [id,d] of Object.entries(PACK_CARS)){
    let node=null;for(const s of scenes){node=s.getObjectByName(d[0]);if(node)break;}if(!node)continue;
    const body=node.getObjectByName(d[0]+'_body');const wk=['FL','FR','RL','RR'].map(k=>node.getObjectByName(d[0]+'_wheel_'+k));
    if(!body||wk.some(w=>!w))continue;
    let mat=null;node.traverse(o=>{if(o.isMesh&&!mat)mat=o.material;});
    PACK.models[id]={id,node,dims:d,mat,paint:null};
  }
  // palet dokusu (boyama için piksel verisi)
  const any=Object.values(PACK.models).find(m=>m.mat&&m.mat.map&&m.id!=='muz');
  if(any){try{const img=any.mat.map.image,cv=document.createElement('canvas');cv.width=img.width;cv.height=img.height;const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0);
    PACK.pal={cv,w:cv.width,h:cv.height,data:g.getImageData(0,0,cv.width,cv.height).data,tex:any.mat.map};}catch(e){console.warn('palet okunamadı',e);}}
  PACK.ready=Object.keys(PACK.models).length>0;
}
// gövde köşelerinin örneklediği en sık renk = boya rengi
function packPaint(m){
  if(m.paint||!PACK.pal)return m.paint;const P=PACK.pal,body=m.node.getObjectByName(m.dims[0]+'_body');let uv=null;
  body.traverse(o=>{if(o.isMesh&&!uv)uv=o.geometry.attributes.uv;});if(!uv)return null;
  const hist=new Map(),pts=[];
  for(let i=0;i<uv.count;i+=1){const px=clamp(Math.floor(uv.getX(i)*P.w),0,P.w-1),py=clamp(Math.floor(uv.getY(i)*P.h),0,P.h-1),o=(py*P.w+px)*4;
    const r=P.data[o],g=P.data[o+1],b=P.data[o+2],k=(r>>4)<<8|(g>>4)<<4|(b>>4);hist.set(k,(hist.get(k)||0)+1);pts.push(px,py,r,g,b);}
  // gövde boyası: yeterince sık görülen en yaygın renkli (gri olmayan) ton; yoksa en yaygın ton
  const tot=pts.length/5,chroma=k=>{const r=(k>>8)&15,g=(k>>4)&15,b=k&15;return (Math.max(r,g,b)-Math.min(r,g,b))*16;};
  let best=-1,bk=0;for(const [k,n] of hist)if(n>=tot*0.08&&chroma(k)>=28&&n>best){best=n;bk=k;}
  if(best<0)for(const [k,n] of hist)if(n>best){best=n;bk=k;}
  let sr=0,sg=0,sb=0,sn=0;const cells=[];
  for(let i=0;i<pts.length;i+=5){const r=pts[i+2],g=pts[i+3],b=pts[i+4];if(((r>>4)<<8|(g>>4)<<4|(b>>4))!==bk)continue;sr+=r;sg+=g;sb+=b;sn++;cells.push(pts[i],pts[i+1]);}
  m.paint={r:sr/sn,g:sg/sn,b:sb/sn,cells};return m.paint;
}
// boyanmış palet dokusu (model+renk başına bir kez)
function packTexture(m,hex){
  const key=m.id+'|'+hex;if(PACK.texCache[key])return PACK.texCache[key];
  const P=PACK.pal,pt=packPaint(m);if(!P||!pt)return null;
  const cv=document.createElement('canvas');cv.width=P.w;cv.height=P.h;const g=cv.getContext('2d');g.drawImage(P.cv,0,0);
  const img=g.getImageData(0,0,P.w,P.h),d=img.data,mask=new Uint8Array(P.w*P.h),R=5;
  for(let i=0;i<pt.cells.length;i+=2){const cx=pt.cells[i],cy=pt.cells[i+1];for(let y=Math.max(0,cy-R);y<=Math.min(P.h-1,cy+R);y++)for(let x=Math.max(0,cx-R);x<=Math.min(P.w-1,cx+R);x++)mask[y*P.w+x]=1;}
  const tr=(hex>>16&255),tg=(hex>>8&255),tb=(hex&255),pl=(pt.r*0.3+pt.g*0.59+pt.b*0.11)||1;
  for(let i=0;i<mask.length;i++){if(!mask[i])continue;const o=i*4,r=d[o],gg=d[o+1],b=d[o+2];const dist=Math.abs(r-pt.r)+Math.abs(gg-pt.g)+Math.abs(b-pt.b);if(dist>70)continue;
    const l=(r*0.3+gg*0.59+b*0.11),k=pl>24?clamp(l/pl,0.6,1.35):1+(l-pl)/90;d[o]=clamp(tr*k,0,255);d[o+1]=clamp(tg*k,0,255);d[o+2]=clamp(tb*k,0,255);}
  g.putImageData(img,0,0);const t=new THREE.CanvasTexture(cv);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  if(P.tex){t.wrapS=P.tex.wrapS;t.wrapT=P.tex.wrapT;t.magFilter=P.tex.magFilter;t.minFilter=P.tex.minFilter;}
  return PACK.texCache[key]=t;
}
function packMaterial(map){
  if(GQ>=1)return new THREE.MeshStandardMaterial({map,metalness:0.35,roughness:0.42,envMap:ENV.tex||null,envMapIntensity:1.0});
  return new THREE.MeshLambertMaterial({map});
}
// boya rengi değişince dokuyu yenileyen renk nesnesi (eski kod mat.color.setHex ile boyuyor)
class PaintColor extends THREE.Color{
  constructor(car,hex){super(hex);this._car=car;this._busy=false;}
  setHex(h,cs){super.setHex(h,cs);if(this._car&&!this._busy){this._busy=true;this._car._repaint(h);this._busy=false;}return this;}
}
function packWants(type){if(!packOn)return false;packPrepare();if(!PACK.ready)return false;const f=PACK_FAM[type];return !!(f&&f.some(id=>PACK.models[id]));}
function packBuild(car,type,color){
  const fam=PACK_FAM[type].filter(id=>PACK.models[id]);const force=PACK_PAINT[type];
  const want=color??force??null;const id=want!=null?fam[0]:mpick(fam);const m=PACK.models[id],[,len,wid,hei,wr]=m.dims,S=PACK_SCALE;
  const g=car.geo={glb:true,L:len*S/2,W:wid*S,wr:wr*S,roofY:hei*S,hy:hei*S*0.5,id};
  car.group=new THREE.Group();car.group.rotation.order='YXZ';
  const inner=new THREE.Group();inner.rotation.y=Math.PI;inner.scale.setScalar(S);car.group.add(inner);
  const node=m.node.clone(true);node.position.set(0,0,0);node.rotation.set(0,0,0);node.updateMatrix();inner.add(node);
  car.wheels=['FL','FR','RL','RR'].map(k=>{const w=node.getObjectByName(m.dims[0]+'_wheel_'+k);w.rotation.order='YXZ';return w;});
  const baseMap=m.mat?m.mat.map:null;
  car._mat=packMaterial(want!=null&&id!=='muz'?(packTexture(m,want)||baseMap):baseMap);
  node.traverse(o=>{if(o.isMesh){o.material=car._mat;o.castShadow=true;o.receiveShadow=false;}});
  car.body=node;car.detail=new THREE.Object3D();
  const pc=new PaintColor(car,want??0xffffff);
  car.mat={color:pc,dispose:()=>car._mat.dispose(),isProxy:true};
  car._pm=m;car._repaint=(h)=>{if(h===0x1e1e1e){car._mat.color.setHex(0x2a2a2a);return;}car._mat.color.setHex(0xffffff);if(m.id==='muz')return;const t=packTexture(m,h);if(t){car._mat.map=t;car._mat.needsUpdate=true;}};
  car.wspin=0;
  car.blob=new THREE.Mesh(BLOB_GEO,BLOB_MAT);car.blob.scale.set(g.W+0.7,1,g.L*2+0.8);car.blob.position.y=0.04;car.group.add(car.blob);
  car.hl=new THREE.Mesh(BLOB_GEO,HL_MAT);car.hl.scale.set(4.2,1,11);car.hl.position.set(0,0.06,g.L+5.2);car.hl.visible=false;car.group.add(car.hl);
  if(type==='police'){const lb=new THREE.BoxGeometry(0.5,0.14,0.26);const a=new THREE.Mesh(lb,MAT.sirenR),c=new THREE.Mesh(lb,MAT.sirenB);a.position.set(-0.28,g.roofY+0.09,-0.25);c.position.set(0.28,g.roofY+0.09,-0.25);
    const base=new THREE.Mesh(new THREE.BoxGeometry(1.2,0.05,0.34),carMats().trim);base.position.set(0,g.roofY+0.01,-0.25);car.group.add(a,c,base);
    const st=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.22,2.2),new THREE.MeshLambertMaterial({color:0x1f3a7a}));for(const s of [-1,1]){const o=st.clone();o.position.set(s*(g.W/2+0.01),g.roofY*0.45,0);car.group.add(o);}}
  if(type==='taxi'){const sign=new THREE.Mesh(new THREE.BoxGeometry(0.62,0.22,0.28),new THREE.MeshLambertMaterial({color:0xfff7cc,emissive:0x665a20}));sign.position.set(0,g.roofY+0.11,-0.2);car.group.add(sign);}
}
