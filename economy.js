'use strict';
// PALMERA BAY — ekonomi: kıyafet, yemek, modifiye, işletmeler, villa, kulüp, taksi ve ambulans işleri

// ---------- kıyafet mağazası
const LOOK_SHOP={
  shirt:{name:'Üst',price:45,cols:[0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6,0xf5f5f5,0x1f1f1f,0xe67e22,0xff7eb6,0x16a085,0x8a6a4a,0x2c3e50]},
  pants:{name:'Pantolon',price:50,cols:[0x2b3a55,0x1f1f1f,0x6b5b45,0xc2b280,0x8a8a8a,0x4a6741,0xe8e2d6,0x7a1f2b]},
  shoes:{name:'Ayakkabı',price:30,cols:[0x111111,0xf5f5f5,0x5a3a22,0xd23b3b,0x2e86de,0xf1c40f]},
  cap:{name:'Şapka',price:25,cols:[null,0x1f1f1f,0xd23b3b,0x2e86de,0xf5f5f5,0x2ecc71,0xf1c40f]},
  hair:{name:'Saç rengi (berber)',price:20,cols:[0x111111,0x2a1c12,0x6b4423,0xd6b370,0x888888,0xa0522d,0xe8e2d6,0x3fa9f5]},
};
function setPlayerLook(look){PLOOK=Object.assign({},look);savePlayerLook();const old=player.hm,par=old.g.parent;par.remove(old.g);old.dispose();player.hm=new Human(PLOOK);player.hm.g.position.copy(old.g.position);player.hm.g.rotation.copy(old.g.rotation);player.hm.g.visible=old.g.visible;par.add(player.hm.g);W.gunMesh=null;attachGun();if(player.car&&player.car.geo.bike)riderPose(player.hm);}
function openClothes(cat){
  if(!cat){const rows=Object.entries(LOOK_SHOP).map(([k,c])=>({name:c.name,sub:'Renk seç',btn:'SEÇ',act:()=>{openClothes(k);return false;}}));
    rows.push({name:'Saç modeli: '+({short:'Kısa',long:'Uzun',bald:'Kazı'}[PLOOK.hairStyle||'short']),sub:'Kısa → Uzun → Kazı',price:35,btn:'DEĞİŞTİR',act:()=>{if(!spend(35))return false;const o=['short','long','bald'],l=Object.assign({},PLOOK);l.hairStyle=o[(o.indexOf(l.hairStyle||'short')+1)%3];setPlayerLook(l);return true;}});
    rows.push({name:PLOOK.longSleeve?'Kısa kollu yap':'Uzun kollu yap',sub:'Üstün kol boyu',price:20,btn:'DEĞİŞTİR',act:()=>{if(!spend(20))return false;setPlayerLook(Object.assign({},PLOOK,{longSleeve:!PLOOK.longSleeve}));return true;}});
    rows.push({name:PLOOK.shorts?'Pantolona geç':'Şort giy',sub:'Yaz modu',price:35,btn:'DEĞİŞTİR',act:()=>{if(!spend(35))return false;setPlayerLook(Object.assign({},PLOOK,{shorts:!PLOOK.shorts}));return true;}});
    openMenu('MODA GİYİM',rows,{refresh:()=>openClothes()});return;}
  const c=LOOK_SHOP[cat];const rows=c.cols.map(col=>({name:col===null?'Şapkasız':c.name,sub:' ',swatch:col,price:col===PLOOK[cat]?null:c.price,btn:col===PLOOK[cat]?'ÜZERİNDE':'AL',disabled:col===PLOOK[cat],act:()=>{if(!spend(c.price))return false;const l=Object.assign({},PLOOK);l[cat]=col;setPlayerLook(l);return true;}}));
  rows.push({name:'‹ Geri',sub:'Kategoriler',btn:'GERİ',act:()=>{openClothes();return false;}});
  openMenu(c.name.toUpperCase(),rows,{refresh:()=>openClothes(cat)});colorDots(rows);
}
function colorDots(rows){document.querySelectorAll('#menu .mrow').forEach((r,i)=>{const row=rows[i];if(!row||row.swatch===undefined)return;const s=r.querySelector('.msub');if(!s)return;s.textContent='';const d=el('span','dot');d.style.background=row.swatch===null?'transparent':hex(row.swatch);if(row.swatch===null)d.style.border='2px dashed #aaa';s.appendChild(d);});}

// ---------- yemek
function heal(n){player.health=Math.min(100,player.health+n);}
function openFood(){openMenu('KIYI BURGER',[
  {name:'Kıyı Burger',sub:'+30 can',price:12,act:()=>{if(!spend(12))return false;heal(30);showToast('Afiyet olsun!','#ffd35c');return true;}},
  {name:'Burger Menü',sub:'+70 can · patates + Turbo Kola',price:25,act:()=>{if(!spend(25))return false;heal(70);showToast('Afiyet olsun!','#ffd35c');return true;}},
  {name:'Dev Menü',sub:'Can tam dolar + 25 zırh',price:45,act:()=>{if(!spend(45))return false;heal(100);player.armor=Math.min(100,player.armor+25);showToast('Doydun!','#ffd35c');return true;}},
],{refresh:openFood});}

// ---------- modifiye dükkânı
const MOD_PRICES={eng:[2000,4000,8000],brk:[800,1600,3200],arm:[1500,3000,6000]};
const NEON_C=[0xff3fa4,0x3fd0ff,0x7dff6a,0xb15cff,0xffd23f,0xff5c3a],RIM_C=[0xffffff,0x1f1f1f,0xc9a227,0xd23b3b,0x2e86de,0x2ecc71];
let modSel={paint:0,neon:0,rim:0};
function modDiscount(){return BIZ_OWN.mod?0.5:1;}
function modApply(c){if(c.owned&&OWN.cars[c.ownIdx]){OWN.cars[c.ownIdx].mods=Object.assign({},c.mods);OWN.cars[c.ownIdx].color=c.mat.color.getHex();saveOwn();}}
function openModShop(){
  const c=player.car;if(!c){setHint('Modifiye için arabayla gel',2);return;}if(c.type==='police'){setHint('Polis arabası modifiye edilemez',2);return;}
  if(Math.abs(c.speed)>1.5){setHint('Önce dur',1.5);return;}
  const k=modDiscount(),P=v=>Math.round(v*k),m=c.mods,L=['Yok','1','2','3'];const rows=[];
  rows.push({name:'Tamir',sub:`Araç sağlığı %${Math.max(0,Math.round(c.health))}`,price:P(150),disabled:c.health>=100,act:()=>{if(!spend(P(150)))return false;c.health=100;modApply(c);return true;}});
  rows.push({name:'Boya',sub:'Seçili renge boya',swatch:SWATCH[modSel.paint],price:P(300),act:()=>{if(!spend(P(300)))return false;c.mat.color.setHex(SWATCH[modSel.paint]);modApply(c);return true;},cycle:'paint'});
  for(const [key,name,desc] of [['eng','Motor','hız ve ivme'],['brk','Fren','daha güçlü fren'],['arm','Zırh','çarpma hasarı azalır']]){const lv=m[key];
    rows.push({name:`${name} seviye ${L[lv]}`,sub:lv>=3?'En yüksek seviye':`Sonraki: seviye ${lv+1} (${desc})`,price:lv>=3?null:P(MOD_PRICES[key][lv]),disabled:lv>=3,btn:lv>=3?'TAM':'YÜKSELT',act:()=>{if(!spend(P(MOD_PRICES[key][lv])))return false;const o={};o[key]=lv+1;c.setMods(o);modApply(c);return true;}});}
  rows.push({name:'Nitro',sub:m.nitro?'Takılı · Shift / N / NİTRO düğmesi':'Kısa süreli büyük hız',price:m.nitro?null:P(5000),disabled:!!m.nitro,btn:m.nitro?'TAKILI':'TAK',act:()=>{if(!spend(P(5000)))return false;c.setMods({nitro:1});modApply(c);tlCache='';updateTouchLabels();return true;}});
  rows.push({name:'Neon ışık',sub:'Arabanın altında renkli ışık',swatch:NEON_C[modSel.neon],price:P(1500),act:()=>{if(!spend(P(1500)))return false;c.setMods({neon:NEON_C[modSel.neon]});modApply(c);return true;},cycle:'neon'});
  rows.push({name:'Jant rengi',sub:'Jantları boya',swatch:RIM_C[modSel.rim],price:P(500),act:()=>{if(!spend(P(500)))return false;c.setMods({rim:RIM_C[modSel.rim]});modApply(c);return true;},cycle:'rim'});
  openMenu('KIYI MODİFİYE'+(k<1?' · %50 ortak indirimi':''),rows,{refresh:openModShop});colorDots(rows);
  // renk seçici: renk noktasına dokununca sıradaki renk
  document.querySelectorAll('#menu .mrow').forEach((r,i)=>{const row=rows[i];if(!row.cycle)return;const d=r.querySelector('.dot');if(!d)return;d.style.cursor='pointer';d.style.width=d.style.height='22px';d.title='Renk değiştir';
    d.addEventListener('click',()=>{const arr=row.cycle==='paint'?SWATCH:row.cycle==='neon'?NEON_C:RIM_C;modSel[row.cycle]=(modSel[row.cycle]+1)%arr.length;openModShop();});
    const s=r.querySelector('.msub');s.appendChild(document.createTextNode(' ← renge dokun'));});
  if(!c.owned)menuMsg('Bu araba senin değil: kalıcı olsun istiyorsan garajına koy.');
}

// ---------- işletmeler
const BIZ=[
  {id:'wash',name:'Parlak Oto Yıkama',price:8000,inc:550,at:()=>WASH_SPOT,desc:'Küçük ama sağlam bir iş'},
  {id:'burger',name:'Kıyı Burger',price:15000,inc:1000,at:()=>INT.burger.door,desc:'Plajın en sevilen burgercisi'},
  {id:'gas',name:'Yol Üstü Benzinlik',price:22000,inc:1400,at:()=>GAS,desc:'Atlantik Otoyolu üstünde, Vice Beach’in kuzeyinde'},
  {id:'mod',name:'Kıyı Modifiye ortaklığı',price:30000,inc:1800,at:()=>INT.mod.door,desc:'Ayrıca modifiyede %50 indirim'},
  {id:'club',name:'Neon Kulüp',price:45000,inc:3000,at:()=>INT.club.door,desc:'Gecenin kalbi'},
  {id:'villa',name:'Sahil Villası',price:60000,inc:0,at:()=>INT.villa.door,desc:'Lüks ev: uyuma ve kayıt noktası, havuzlu'},
  {id:'plaza',name:'Plaza Ofis Katı',price:120000,inc:7000,at:()=>INT.plaza.door,desc:'Şehrin zirvesi'},
];
let BIZ_OWN={};try{BIZ_OWN=JSON.parse(localStorage.getItem('palmera_biz')||'{}')||{};}catch(e){}
function saveBiz(){try{localStorage.setItem('palmera_biz',JSON.stringify(BIZ_OWN));}catch(e){}}
function buyBiz(b){if(BIZ_OWN[b.id])return false;if(player.money<b.price){notify(`Yeterli paran yok ($${b.price.toLocaleString('en-US')} lazım)`);return false;}player.money-=b.price;BIZ_OWN[b.id]=true;saveBiz();save();audio.success();showBig(b.name.toUpperCase()+' SENİN','#7dffa8',2.4);
  if(b.inc)notify(`${b.name} artık senin. Her sabah 06:00'da $${b.inc.toLocaleString('en-US')} kazanacaksın.`);else notify(`${b.name} artık senin!`);return true;}
function dailyIncome(){let t=0;for(const b of BIZ)if(BIZ_OWN[b.id])t+=b.inc;return t;}
let lastHour=null;
function updateEconomy(dt){
  if(lastHour!==null&&lastHour<6&&game.time>=6&&game.time<7){const t=dailyIncome();if(t>0){player.money+=t;save();notify(`İşletmelerinden günlük gelir: +$${t.toLocaleString('en-US')}`);showToast('+$'+t.toLocaleString('en-US'));audio.pickup();}}
  lastHour=game.time;
  const c=player.car;if(c&&c.nitroOn){if(Math.random()<0.7)parts.emit('fire',c.x-Math.sin(c.h)*(c.geo.L+0.2),c.y+0.45,c.z-Math.cos(c.h)*(c.geo.L+0.2));}
  updateJob(dt);
}
function villaInteract(){if(BIZ_OWN.villa){setHint('Villa senin! Yatakta uyuyup kaydedebilirsin.',3);return;}
  const b=BIZ.find(x=>x.id==='villa');openMenu('SAHİL VİLLASI · SATILIK',[{name:'Sahil Villası',sub:'Havuzlu lüks ev, uyuma ve kayıt noktası',price:b.price,btn:'SATIN AL',act:()=>{buyBiz(b);return false;}}]);}
function villaSleep(){if(!BIZ_OWN.villa){setHint('Burada uyumak için villayı satın almalısın',2.5);return;}sleepHome();}
function clubInteract(){const b=BIZ.find(x=>x.id==='club');const rows=[{name:'Kokteyl (alkolsüz)',sub:'+15 can',price:15,act:()=>{if(!spend(15))return false;heal(15);return true;}},{name:'VIP masa',sub:'Gece boyunca zırh +40',price:300,act:()=>{if(!spend(300))return false;player.armor=Math.min(100,player.armor+40);return true;}}];
  if(!BIZ_OWN.club)rows.push({name:'Kulübü satın al',sub:`Günlük $${b.inc.toLocaleString('en-US')} gelir`,price:b.price,btn:'SATIN AL',act:()=>{buyBiz(b);return false;}});else rows.push({name:'Kulüp senin',sub:'Patron geldi!',btn:'✓',disabled:true,act:()=>false});
  openMenu('NEON KULÜP',rows,{refresh:clubInteract});}

// ---------- taksi / ambulans işleri
const JOB={kind:null,stage:null,earn:0,count:0,t:0,noVeh:0};
const jobMk=new Marker(0xffd23f,'dest');jobMk.show(false);
let jobPed=null;
function jobVehicleOK(){const c=player.car;return c&&(JOB.kind==='taxi'?c.type==='taxi':c.type==='ambulance');}
function startJob(kind){if(JOB.kind)return;if(story.active||mission.active||TOUR.active){notify('Önce şu anki görevi bitir.');return;}
  const c=player.car;if(!c||(kind==='taxi'&&c.type!=='taxi')||(kind==='amb'&&c.type!=='ambulance')){notify(kind==='taxi'?'Önce bir taksiye bin (sarı arabalar).':'Önce bir ambulansa bin. Hastane önünde ya da trafikte bulunur.');return;}
  JOB.kind=kind;JOB.earn=0;JOB.count=0;JOB.noVeh=0;closePhone();for(const s of jobSpots)s.m.show(false);showBig(kind==='taxi'?'TAKSİ İŞİ':'AMBULANS İŞİ','#ffd23f',1.8);if(kind==='amb')c.siren=true;nextFare();}
function stopJob(msg){if(!JOB.kind)return;if(player.car)player.car.siren=false;if(jobPed){scene.remove(jobPed.g);jobPed.dispose();jobPed=null;}jobMk.show(false);setObj('');
  if(JOB.earn>0)notify(`İş bitti: ${JOB.count} yolcu, toplam $${JOB.earn.toLocaleString('en-US')}`);else if(msg)setHint(msg,2.5);JOB.kind=null;for(const s of jobSpots)s.m.show(s.cd<=0&&!story.active&&!mission.active);}
function nextFare(){let s=null;for(let k=0;k<10&&!s;k++)s=randomRoadSpot(90,260+k*30,false,true);if(!s){stopJob('Yolcu bulunamadı');return;}
  const sw=sidewalkSide(s);JOB.stage='pickup';JOB.p=sw;JOB.t=JOB.kind==='amb'?75:0;
  if(jobPed){scene.remove(jobPed.g);jobPed.dispose();}jobPed=new Human(randomLook());jobPed.g.position.set(sw.x,groundY(sw.x,sw.z),sw.z);
  if(JOB.kind==='amb'){jobPed.pose('down');jobPed.g.rotation.x=-Math.PI/2;jobPed.g.position.y+=0.15;}else{jobPed.armR.rotation.x=-2.6;}scene.add(jobPed.g);
  notify(JOB.kind==='taxi'?'Yeni yolcu: sarı işarete git.':'Acil vaka! Yaralıyı al, hastaneye yetiştir.');}
function sidewalkSide(s){const p=segPoint(s.seg,s.t,s.dir*(s.seg.hw+s.seg.sw*0.5));return{x:p.x,z:p.z};}
function updateJob(dt){
  if(!JOB.kind)return;if(game.state!=='play'){stopJob();return;}
  if(!jobVehicleOK()){JOB.noVeh+=dt;setObj(`Araca geri dön (${Math.ceil(10-JOB.noVeh)})`,0);if(JOB.noVeh>10)stopJob('İş bırakıldı');return;}JOB.noVeh=0;
  const c=player.car,slow=Math.abs(c.speed)<6;
  if(JOB.t>0){JOB.t-=dt;if(JOB.t<=0){stopJob(JOB.kind==='amb'?'Hasta yetiştirilemedi':'Süre doldu');return;}}
  if(JOB.stage==='pickup'){jobMk.set(JOB.p.x,JOB.p.z);jobMk.show(true);setObj(JOB.kind==='taxi'?'Yolcuyu al (sarı işaret)':'Yaralıyı al (sarı işaret)',JOB.t);
    if(Math.hypot(c.x-JOB.p.x,c.z-JOB.p.z)<9&&slow){scene.remove(jobPed.g);jobPed.dispose();jobPed=null;audio.door();
      if(JOB.kind==='taxi'){let s=null;for(let k=0;k<10&&!s;k++)s=randomRoadSpot(200,520+k*40,false,true);if(!s){stopJob('Uygun hedef bulunamadı. Tekrar dene.');return;}const d=sidewalkSide(s);JOB.dest=d;const dist=Math.hypot(d.x-c.x,d.z-c.z);JOB.t=dist/8.5+25;JOB.pay=Math.round(60+dist*0.45);JOB.stage='drop';notify(FRp(['Yolcu: Acelem var, hızlı ol!','Yolcu: Güzel bir gün, değil mi?','Yolcu: Şu adrese lütfen.','Yolcu: Plajdan geliyorum, yorgunum.']));}
      else{JOB.dest=INT.hospital.door;JOB.t=Math.max(JOB.t,Math.hypot(JOB.dest.x-c.x,JOB.dest.z-c.z)/9+20);JOB.pay=200+JOB.count*50;JOB.stage='drop';notify('Hasta ambulansta! Hastaneye!');}}}
  else if(JOB.stage==='drop'){jobMk.set(JOB.dest.x,JOB.dest.z);jobMk.show(true);setObj(JOB.kind==='taxi'?`Yolcuyu bırak · $${JOB.pay}`:`Hastaneye götür · $${JOB.pay}`,JOB.t);
    if(Math.hypot(c.x-JOB.dest.x,c.z-JOB.dest.z)<10&&slow){const bonus=Math.round(JOB.t*2);const p=JOB.pay+bonus;player.money+=p;JOB.earn+=p;JOB.count++;PLUS.fares++;persistPlus();save();audio.success();showToast(`+$${p}${bonus>0?' (bahşiş $'+bonus+')':''}`);nextFare();}}
}
function jobBlips(blip,u){if(!JOB.kind)return;const p=JOB.stage==='pickup'?JOB.p:JOB.dest;if(p)blip(p.x,p.z,'#ffd23f',6*u,true);}
{const _sb=storyBlips;storyBlips=function(blip,u){_sb(blip,u);jobBlips(blip,u);};}

// ---------- telefon uygulamaları
APPS.splice(1,0,['jobs','💼','İşler'],['biz','🏢','Emlak']);
{const _rp=renderPhone;renderPhone=function(){
  const body=$('phBody');
  if(PH.screen==='biz'){body.innerHTML='';$('phTitle').textContent='Emlak';body.appendChild(el('div','pnote',`Günlük gelirin: $${dailyIncome().toLocaleString('en-US')} · her sabah 06:00`));
    for(const b of BIZ){const card=el('div','pcard');card.appendChild(el('div','ptitle',b.name));card.appendChild(el('div','ptext',b.desc+(b.inc?` · günlük $${b.inc.toLocaleString('en-US')}`:'')));
      if(BIZ_OWN[b.id])card.appendChild(el('div','preward','✓ Senin'));else{card.appendChild(el('div','preward','$'+b.price.toLocaleString('en-US')));card.appendChild(phBtn('SATIN AL','pbtn go',()=>{if(buyBiz(b))renderPhone();}));}
      card.appendChild(phBtn('Haritada göster','pbtn sm',()=>{const p=b.at();setMark({x:p.x,z:p.z,y:groundY(p.x,p.z)},30);notify(b.name+' işaretlendi.');closePhone();}));body.appendChild(card);}
    body.appendChild(phBtn('‹ Geri','pbtn',()=>{PH.screen='home';renderPhone();}));return;}
  if(PH.screen==='jobs'){body.innerHTML='';$('phTitle').textContent='İşler';
    if(JOB.kind){const card=el('div','pcard');card.appendChild(el('div','ptitle',JOB.kind==='taxi'?'Taksi işi sürüyor':'Ambulans işi sürüyor'));card.appendChild(el('div','ptext',`${JOB.count} iş · $${JOB.earn.toLocaleString('en-US')}`));card.appendChild(phBtn('İşi bitir','pbtn red',()=>{stopJob();renderPhone();}));body.appendChild(card);}
    else for(const [k,t,d] of [['taxi','🚕 Taksi','Bir taksiye bin, yolcuları gideceği yere götür. Hızlı olursan bahşiş alırsın.'],['amb','🚑 Ambulans','Bir ambulansa bin, yaralıları zamanında hastaneye yetiştir.']]){const card=el('div','pcard');card.appendChild(el('div','ptitle',t));card.appendChild(el('div','ptext',d));card.appendChild(phBtn('BAŞLA','pbtn go',()=>startJob(k)));body.appendChild(card);}
    body.appendChild(el('div','pnote','Haritadaki sarı işaretler: kurye, yarış ve kaçış işleri'));body.appendChild(phBtn('‹ Geri','pbtn',()=>{PH.screen='home';renderPhone();}));return;}
  _rp();};}
