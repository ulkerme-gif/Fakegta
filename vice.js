'use strict';
// PALMERA VI — semt adı (GTA tarzı bölge yazısı) ve başlık ekranı
const AREA={cur:null,t:0,el:null};
(function(){const el=document.createElement('div');el.id='areaName';el.setAttribute('aria-live','polite');document.body.appendChild(el);AREA.el=el;
  const st=document.createElement('style');st.textContent=`#areaName{position:fixed;right:max(22px,env(safe-area-inset-right));bottom:calc(max(22px,env(safe-area-inset-bottom)) + 120px);font:italic 900 clamp(24px,3.6vw,44px)/1 "Trebuchet MS",Arial,sans-serif;letter-spacing:1px;text-align:right;pointer-events:none;opacity:0;transform:translateY(8px);transition:opacity .6s,transform .6s;z-index:4;
    background:linear-gradient(90deg,#ff7eb6,#ffb36b 45%,#5ce1ff);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.55)) drop-shadow(0 0 10px rgba(0,0,0,.35))}
    #areaName.show{opacity:1;transform:none}#areaName small{display:block;font:700 13px/1.4 "Trebuchet MS",Arial,sans-serif;letter-spacing:4px;color:#fff;-webkit-text-fill-color:#fff;opacity:.85;font-style:normal}
    @media (pointer:coarse){#areaName{right:auto;left:max(26px,env(safe-area-inset-left));text-align:left;bottom:calc(max(24px,env(safe-area-inset-bottom)) + 190px);font-size:clamp(22px,3.2vw,36px)}}`;document.head.appendChild(st);
  const t=document.getElementById('title');if(t){const f=t.querySelector('.title-features');if(f)f.innerHTML='METRO VICE ADALARI <span>•</span> 3 KARAKTER <span>•</span> 10 GERÇEK UÇAK <span>•</span> 22 ARABA <span>•</span> 10 SİLAH <span>•</span> ROKET STADYUMU <span>•</span> 20 HİKÂYE GÖREVİ';}
})();
let areaTick=0;
function updateArea(dt){areaTick-=dt;if(AREA.t>0){AREA.t-=dt;if(AREA.t<=0)AREA.el.classList.remove('show');}if(areaTick>0)return;areaTick=0.5;
  if(game.state!=='play'||game.indoor||uiOpen())return;const d=MV.districtAt(player.x,player.z);if(!d||d===AREA.cur)return;const first=AREA.cur===null;AREA.cur=d;
  AREA.el.innerHTML='';AREA.el.appendChild(document.createTextNode(d.tr));const sm=document.createElement('small');sm.textContent='METRO VICE';AREA.el.appendChild(sm);
  AREA.el.classList.add('show');AREA.t=first?5:3.2;}
