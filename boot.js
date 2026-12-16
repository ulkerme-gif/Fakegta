'use strict';
// Statik barındırma açılışı: yerel Three.js r170 (ES modülü) + GLTF/Draco/Meshopt yükleyiciler, ardından oyun dosyaları.
(async function(){
 // Kayıtlar ayrı ad alanında: aynı github.io adresindeki Palmera Bay / PALMERA V kayıtlarıyla karışmaz
 try{const NS='pv6:',SP=Storage.prototype,g=SP.getItem,s=SP.setItem,r=SP.removeItem,k=SP.key,m=x=>typeof x==='string'&&x.startsWith('palmera')?NS+x:x;
  SP.getItem=function(x){return g.call(this,m(x));};SP.setItem=function(x,v){return s.call(this,m(x),v);};SP.removeItem=function(x){return r.call(this,m(x));};
  SP.key=function(i){const raw=k.call(this,i);return raw&&raw.startsWith(NS)?raw.slice(NS.length):(raw==null?raw:'#'+raw);};}catch(e){}
 const status=document.getElementById('bootStatus'), error=document.getElementById('bootError'), play=document.getElementById('play');
 const load=(src,timeout=30000)=>new Promise((resolve,reject)=>{const s=document.createElement('script');let timer=setTimeout(()=>{s.remove();reject(new Error('Zaman aşımı: '+src));},timeout);s.src=src;s.onload=()=>{clearTimeout(timer);resolve();};s.onerror=()=>{clearTimeout(timer);s.remove();reject(new Error('Yüklenemedi: '+src));};document.head.appendChild(s);});
 try{
  status.textContent='3B motor yükleniyor…';
  const NS=await import('three');
  window.THREE=Object.assign({},NS);
  const [{GLTFLoader},{DRACOLoader},{MeshoptDecoder},SK]=await Promise.all([import('three/addons/GLTFLoader.js'),import('three/addons/DRACOLoader.js'),import('three/addons/meshopt_decoder.module.js'),import('three/addons/SkeletonUtils.js')]);
  window.ADDONS={GLTFLoader,DRACOLoader,MeshoptDecoder,SkeletonUtils:SK};
  window.RIG=await import('./js/rig.js');
  let runtimeError=null;const onError=e=>{runtimeError=e.error||new Error(e.message);};window.addEventListener('error',onError);
  try{const files=window.GAME_FILES;for(let i=0;i<files.length;i++){status.textContent=`Şehir hazırlanıyor… ${Math.round((i+1)/files.length*100)}%`;
    if(files[i]===window.GAME_WAIT_BEFORE&&window.ASSET){while(window.ASSET.progress<1){status.textContent=`3B modeller yükleniyor… ${Math.round(window.ASSET.progress*100)}%`;await Promise.race([window.ASSET.ready,new Promise(r=>setTimeout(r,250))]);}}
    await load('./'+files[i]+'.js?v='+(window.GAME_VER||1));if(runtimeError)throw runtimeError;}}finally{window.removeEventListener('error',onError);}
  if(document.documentElement.dataset.gameReady!=='true')throw new Error('Oyun başlatılamadı.');
  status.textContent='Şehir hazır';play.disabled=false;
 }catch(e){console.error(e);status.textContent='Başlatılamadı';error.textContent='Oyun yüklenemedi: '+(e?.message||'Bilinmeyen hata')+' — Sayfayı yenile veya WebGL destekli güncel bir tarayıcı kullan.';error.classList.remove('hidden');}
})();
