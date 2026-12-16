'use strict';
// PALMERA BAY — "Yeni oyun": tüm ilerlemeyi silip oyunu sıfırdan başlatır.
// Grafik, ses ve hava durumu ayarları korunur.
const NG_KEEP=['palmera_q','palmera_audio','palmera_weather','palmerav_fp','palmerav_pack'];
function ngSaveKeys(){const out=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&(k.startsWith('palmera_')||k.startsWith('palmerav_'))&&!NG_KEEP.includes(k))out.push(k);}}catch(e){}return out;}
function hasSaveData(){return ngSaveKeys().length>0;}
function resetAllProgress(){
  // kayıt fonksiyonları sayfa kapanırken çalışmasın
  try{game.state='resetting';}catch(e){}
  for(const k of ngSaveKeys()){try{localStorage.removeItem(k);}catch(e){}}
  try{sessionStorage.setItem('palmera_newgame','1');}catch(e){}
  location.reload();
}
function askNewGame(){
  if(document.getElementById('ngConfirm'))return;
  const wrap=document.createElement('div');wrap.id='ngConfirm';wrap.setAttribute('role','dialog');wrap.setAttribute('aria-label','Yeni oyun');
  wrap.innerHTML='<div class="ng-card"><div class="ng-kicker">YENİ OYUN</div><h2>Sıfırdan başlansın mı?</h2>'+
    '<p>Şunların hepsi silinecek:</p><ul><li>Paran</li><li>Arabaların ve helikopterin</li><li>Silahların</li><li>Hikâye görevleri</li><li>İşletmelerin ve villan</li><li>Kıyafetlerin</li><li>Jetonlar, başarımlar ve istatistikler</li></ul>'+
    '<p class="ng-small">Grafik, ses ve hava durumu ayarların korunur. Bu işlem geri alınamaz.</p>'+
    '<button type="button" id="ngYes" class="ng-yes">EVET, SIFIRDAN BAŞLA</button><button type="button" id="ngNo" class="ng-no">Vazgeç</button></div>';
  document.body.appendChild(wrap);
  try{if(document.pointerLockElement)document.exitPointerLock();}catch(e){}
  const close=()=>wrap.remove();
  wrap.querySelector('#ngNo').addEventListener('click',close);
  wrap.addEventListener('click',e=>{if(e.target===wrap)close();});
  wrap.querySelector('#ngYes').addEventListener('click',()=>{wrap.querySelector('#ngYes').textContent='Siliniyor…';resetAllProgress();});
  wrap.querySelector('#ngNo').focus();
}
(function(){
  const st=document.createElement('style');
  st.textContent=`#ngConfirm{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;background:rgba(6,8,16,.72);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);padding:16px}
.ng-card{width:min(400px,94vw);max-height:92dvh;overflow:auto;background:#151a26;border:1px solid #3c4861;border-radius:18px;padding:20px 22px;color:#fff;font-family:inherit;box-shadow:0 20px 60px rgba(0,0,0,.5)}
.ng-kicker{font-size:12px;letter-spacing:.18em;color:#ff7a8a;font-weight:800}.ng-card h2{margin:6px 0 10px;font-size:24px}.ng-card p{margin:6px 0;font-size:15px;opacity:.9}.ng-card ul{margin:4px 0 8px 20px;padding:0;font-size:14px;line-height:1.5;opacity:.9}
.ng-small{font-size:13px!important;opacity:.7!important}.ng-card button{display:block;width:100%;margin-top:10px;padding:13px;border-radius:12px;border:none;font-weight:800;font-size:16px;cursor:pointer;font-family:inherit}
.ng-yes{background:linear-gradient(90deg,#ff5c6c,#d8324a);color:#fff}.ng-no{background:#283146;color:#fff}
#newGameBtn{display:block;margin:12px auto 0;padding:9px 28px;border-radius:30px;border:2px solid rgba(255,255,255,.55);background:rgba(0,0,0,.25);color:#fff;font-weight:800;letter-spacing:.12em;font-size:15px;cursor:pointer;font-family:inherit}
#newGameBtn:hover{background:rgba(255,255,255,.12)}#ngNote{margin-top:10px;color:#7dffa8;font-weight:700;font-size:15px}`;
  document.head.appendChild(st);
  // başlık ekranı: kayıt varsa "YENİ OYUN" düğmesi
  const play=document.getElementById('play');
  if(play){const b=document.createElement('button');b.type='button';b.id='newGameBtn';b.textContent='YENİ OYUN';b.addEventListener('click',askNewGame);play.insertAdjacentElement('afterend',b);if(!hasSaveData())b.style.display='none';}
  let fresh=false;try{fresh=sessionStorage.getItem('palmera_newgame')==='1';sessionStorage.removeItem('palmera_newgame');}catch(e){}
  if(fresh&&play){const n=document.createElement('div');n.id='ngNote';n.textContent='Kayıt silindi. Yeni oyun hazır!';document.getElementById('newGameBtn').insertAdjacentElement('afterend',n);}
  // duraklatma menüsü
  const home=document.getElementById('pauseHome');
  if(home){const b=document.createElement('button');b.type='button';b.id='pauseNewGame';b.textContent='Yeni oyun (sıfırdan başla)';b.addEventListener('click',askNewGame);home.insertAdjacentElement('afterend',b);}
})();
