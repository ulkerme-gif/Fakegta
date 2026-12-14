'use strict';
// Static-host bootstrap: fixed Three.js version, CDN fallback, meaningful error screen.
(async function(){
 const status=document.getElementById('bootStatus'), error=document.getElementById('bootError'), play=document.getElementById('play');
 const load=(src,timeout=20000)=>new Promise((resolve,reject)=>{const s=document.createElement('script');let timer=setTimeout(()=>{s.remove();reject(new Error('Zaman aşımı: '+src));},timeout);s.src=src;s.onload=()=>{clearTimeout(timer);resolve();};s.onerror=()=>{clearTimeout(timer);s.remove();reject(new Error('Yüklenemedi: '+src));};document.head.appendChild(s);});
 try{status.textContent='3B motor yükleniyor…';for(const url of ['https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js','https://unpkg.com/three@0.160.0/build/three.min.js','https://cdnjs.cloudflare.com/ajax/libs/three.js/0.160.0/three.min.js']){try{await load(url);if(window.THREE)break;}catch(e){console.warn(e);}}
 if(!window.THREE)throw new Error('3B motor indirilemedi. İnternet bağlantını kontrol et.');
 let runtimeError=null;const onError=e=>{runtimeError=e.error||new Error(e.message);};window.addEventListener('error',onError);
 try{const files=['core','gfx','furniture','world','region','entities','game','weapons','heli','garage','phone','story','story2','economy','expansion','newgame','main'];for(let i=0;i<files.length;i++){status.textContent=`Şehir hazırlanıyor… ${Math.round((i+1)/files.length*100)}%`;await load('./'+files[i]+'.js');if(runtimeError)throw runtimeError;}}finally{window.removeEventListener('error',onError);}
 if(document.documentElement.dataset.gameReady!=='true')throw new Error('Oyun başlatılamadı.');status.textContent='Şehir hazır • v2.0';play.disabled=false;
 }catch(e){console.error(e);status.textContent='Başlatılamadı';error.textContent='Oyun yüklenemedi: '+(e?.message||'Bilinmeyen hata')+' — Sayfayı yenile veya WebGL destekli bir tarayıcı kullan.';error.classList.remove('hidden');}
})();
