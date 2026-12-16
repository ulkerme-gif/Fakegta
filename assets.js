'use strict';
// PALMERA V — 3B model yükleyici: STRIKE OPS (karakter, silah, kol), Rocket Arena (araba paketi), GökSim (uçaklar)
const ASSET=(()=>{
  const draco=new ADDONS.DRACOLoader();draco.setDecoderPath('./lib/draco/');
  const loader=new ADDONS.GLTFLoader();loader.setDRACOLoader(draco);loader.setMeshoptDecoder(ADDONS.MeshoptDecoder);
  const texL=new THREE.TextureLoader();
  const cache={};
  const A={chars:{},arms:null,weapons:{},cars:null,banana:null,planes:{},failed:[],progress:0,ready:null,loader};
  A.glb=url=>{if(!cache[url])cache[url]=loader.loadAsync(url);return cache[url];};
  // ---- karakterler (iskeletli, animasyonlu) — STRIKE OPS
  A.CHAR_CFG={
    T:{url:'models/characters/t.glb',tex:'models/characters/t',headY:1.6,speeds:{walk:1.45,run:3.5,crouch:1.45}},
    CT:{url:'models/characters/ct.glb',tex:'models/characters/ct',headY:1.6,speeds:{walk:2.4,run:6.5,crouch:1.42}},
  };
  A.ARMS_CFG={url:'models/characters/arms.glb',headY:1.58,shoulder:[0,-0.28,-0.1],yaw:-0.6,scale:1.1,
    tex:{T:'models/characters/arms',CT:{col:'models/characters/arms_ct_col.jpg',nrm:'models/characters/arms_nrm.jpg',orm:'models/characters/arms_orm.jpg'}}};
  // ---- silahlar: namlu -Z, kabza orijine yakın; hands.r = kabza, hands.l = el kundağı, muzzle = namlu ağzı (metre)
  A.WEAPON_CFG={
    glock:{url:'models/weapons/glock.glb',hands:{r:[0,-0.015,0.055],l:[-0.02,-0.025,0.045]},muzzle:[0,0.05,-0.093]},
    deagle:{url:'models/weapons/deagle.glb',hands:{r:[0,-0.02,0.07],l:[-0.022,-0.03,0.06]},muzzle:[0,0.055,-0.133]},
    mp9:{url:'models/weapons/mp9.glb',hands:{r:[0,-0.01,0.025],l:[0,-0.025,-0.098]},muzzle:[0,0.06,-0.31]},
    xm1014:{url:'models/weapons/xm1014.glb',hands:{r:[0,-0.035,0.184],l:[0,0.03,-0.14]},muzzle:[0,0.065,-0.49]},
    ak47:{url:'models/weapons/ak47.glb',hands:{r:[0,-0.03,0.18],l:[0,0.042,-0.14]},muzzle:[0,0.062,-0.44]},
    m4a4:{url:'models/weapons/m4a4.glb',hands:{r:[0,-0.01,0.12],l:[0,0.042,-0.2]},muzzle:[0,0.072,-0.43]},
    awp:{url:'models/weapons/awp.glb',hands:{r:[0,-0.035,0.285],l:[0,-0.015,-0.09]},muzzle:[0,0.038,-0.6]},
    knife:{url:'models/weapons/knife.glb',hands:{r:[0,-0.008,0.025]},muzzle:[0,-0.02,-0.1]},
    he:{url:'models/weapons/he.glb',hands:{r:[0,-0.01,0]},muzzle:[0,0.05,0]},
  };
  function texSet(spec){
    const files=typeof spec==='string'?{col:spec+'_col.jpg',nrm:spec+'_nrm.jpg',orm:spec+'_orm.jpg'}:spec;
    const ld=(url,srgb)=>texL.loadAsync(url).then(t=>{t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t;});
    const hi=GQ>=1;
    return Promise.all([ld(files.col,true),hi?ld(files.nrm):null,hi?ld(files.orm):null]).then(([col,nrm,orm])=>{
      if(!hi)return new THREE.MeshLambertMaterial({map:col});
      return new THREE.MeshStandardMaterial({map:col,normalMap:nrm,roughnessMap:orm,metalnessMap:orm,aoMap:orm,roughness:1,metalness:0.6,envMap:ENV.tex||null,envMapIntensity:0.7});
    });
  }
  // baş kemiği göz hizasının biraz altına gelsin; yüz hangi yöne bakıyor
  function fitInfo(root,headY){
    root.updateMatrixWorld(true);
    const find=re=>{let b=null;root.traverse(o=>{if(!b&&o.isBone&&re.test(o.name))b=o;});return b;};
    const head=find(/^head$|^DEF-spine\.?006$/),tl=find(/^thigh_l$|^DEF-thigh\.?L$/),tr=find(/^thigh_r$|^DEF-thigh\.?R$/);
    const p=new THREE.Vector3();const hy=head?head.getWorldPosition(p).y:1.6;
    const lx=tl?tl.getWorldPosition(p).x:-1,rx=tr?tr.getWorldPosition(p).x:1;
    return {scale:headY/hy,rotY:lx>rx?Math.PI:0};
  }
  A.fitInfo=fitInfo;
  function loadChar(key){const cfg=A.CHAR_CFG[key];
    return Promise.all([A.glb(cfg.url),texSet(cfg.tex)]).then(([gltf,mat])=>{
      const fit=fitInfo(gltf.scene,cfg.headY);
      gltf.scene.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;}});
      A.chars[key]={gltf,cfg,fit,mat};
    });}
  function loadArms(){const a=A.ARMS_CFG;
    return Promise.all([A.glb(a.url),texSet(a.tex.T),texSet(a.tex.CT)]).then(([gltf,mT,mCT])=>{A.arms={gltf,cfg:a,mats:{T:mT,CT:mCT}};});}
  function loadWeapon(id){const cfg=A.WEAPON_CFG[id];
    return A.glb(cfg.url).then(gltf=>{gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(m.map)m.map.anisotropy=4;if('envMap' in m&&ENV.tex){m.envMap=ENV.tex;m.envMapIntensity=0.6;}}}});A.weapons[id]={scene:gltf.scene,cfg};});}
  // ---- araba paketi — Rocket Arena 3D (cars.glb + banana.glb)
  function loadCars(){
    return Promise.all([A.glb('models/cars/cars.glb'),A.glb('models/cars/banana.glb').catch(()=>null)]).then(([g,b])=>{A.cars=g;A.banana=b;});
  }
  // ---- uçaklar — GökSim (isteğe bağlı, ilk binişte yüklenir)
  A.plane=id=>A.glb('models/planes/'+id+'.glb');
  // ---- silah modeli kopyası (kabza noktası, namlu ağzı)
  A.buildWeapon=id=>{const L=A.weapons[id];if(!L)return null;
    const g=new THREE.Group();g.add(L.scene.clone(true));g.userData.hands=L.cfg.hands;
    const mz=new THREE.Object3D();mz.position.set(L.cfg.muzzle[0],L.cfg.muzzle[1],L.cfg.muzzle[2]);g.add(mz);g.userData.muzzle=mz;return g;};
  const jobs=[
    ['araba paketi',loadCars()],['karakter T',loadChar('T')],['karakter CT',loadChar('CT')],['kollar',loadArms()],
    ...Object.keys(A.WEAPON_CFG).map(id=>['silah '+id,loadWeapon(id)]),
  ];
  let done=0;
  A.ready=Promise.all(jobs.map(([name,p])=>p.catch(e=>{console.warn('Model yüklenemedi:',name,e);A.failed.push(name);}).then(()=>{done++;A.progress=done/jobs.length;})));
  return A;
})();
