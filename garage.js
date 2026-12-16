'use strict';
// PALMERA BAY — mağaza menüleri, silahçı, oto galeri, garaj, sahip olunan araçlar

const OWN={cars:[],heli:false,active:null};
try{const d=JSON.parse(localStorage.getItem('palmera_own')||'null');if(d){OWN.cars=Array.isArray(d.cars)?d.cars.filter(o=>o&&typeof o.type==='string'&&Number.isFinite(o.color)):[];OWN.heli=!!d.heli;}}catch(e){}
function saveOwn(){try{localStorage.setItem('palmera_own',JSON.stringify({cars:OWN.cars,heli:OWN.heli}));}catch(e){}}
const CAR_NAMES={sedan:'Sedan',taxi:'Taksi',coupe:'Kupe',pickup:'Kamyonet',van:'Minibüs',police:'Polis arabası',sport:'Spor araba',suv:'SUV',hatch:'Hatchback',muscle:'Kas arabası',super:'Süper spor',offroad:'Arazi aracı',bus:'Otobüs',truck:'Kamyon',firetruck:'İtfaiye',ambulance:'Ambulans',bike:'Motosiklet'};
const DEALER=[{type:'hatch',price:1200},{type:'sedan',price:1500},{type:'bike',price:2500},{type:'pickup',price:2200},{type:'offroad',price:4500},{type:'suv',price:5000},{type:'coupe',price:6500},{type:'muscle',price:9000},{type:'sport',price:12000},{type:'super',price:25000},{type:'heli',price:30000}];
const SWATCH=[0xb8322a,0x24384f,0xe8eaea,0x2c2c30,0x17907a,0xd2601e,0xf2c12e,0x6f3e8c];
let dealerColor=0;
const hex=c=>'#'+c.toString(16).padStart(6,'0');

// ---- genel menü
const MENU={refresh:null};
function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;}
function openMenu(title,rows,opts={}){
  resetInputs();quietAudio();UI.menu=true;MENU.refresh=opts.refresh||null;W.trigger=false;if(document.pointerLockElement)document.exitPointerLock();
  const m=$('menu');m.innerHTML='';m.classList.remove('hidden');
  const head=el('div','mhead');head.appendChild(el('div','mtitle',title));const money=el('div','mmoney','$'+player.money.toLocaleString('en-US'));head.appendChild(money);
  const x=el('button','mclose','✕');x.addEventListener('click',closeMenu);head.appendChild(x);m.appendChild(head);
  if(opts.swatches){const sw=el('div','mswatch');sw.appendChild(el('span','mlabel','Renk:'));opts.swatches.forEach((c,i)=>{const b=el('button','sw'+(i===dealerColor?' on':''));b.style.background=hex(c);b.addEventListener('click',()=>{dealerColor=i;openMenu(title,rows,opts);});sw.appendChild(b);});m.appendChild(sw);}
  const list=el('div','mlist');
  for(const r of rows){const row=el('div','mrow');const info=el('div','minfo');info.appendChild(el('div','mname',r.name));if(r.sub)info.appendChild(el('div','msub',r.sub));row.appendChild(info);
    const b=el('button','mbuy'+(r.disabled?' off':''),(r.btn||'AL')+(r.price!=null?' · $'+r.price.toLocaleString('en-US'):''));
    if(!r.disabled)b.addEventListener('click',()=>{const ok=r.act();if(ok){if(MENU.refresh)MENU.refresh();else closeMenu();}});
    row.appendChild(b);list.appendChild(row);}
  if(!rows.length)list.appendChild(el('div','msub','Burada henüz bir şey yok.'));
  m.appendChild(list);m.appendChild(el('div','mmsg',''));
}
function closeMenu(){UI.menu=false;MENU.refresh=null;$('menu').classList.add('hidden');}
function menuMsg(t){const e=document.querySelector('#menu .mmsg');if(e){e.textContent=t;clearTimeout(e._t);e._t=setTimeout(()=>e.textContent='',2000);}}
function spend(p){if(player.money<p){menuMsg('Yeterli paran yok ($'+p.toLocaleString('en-US')+' lazım)');audio.tone(220,0.15,'square',0.05);return false;}player.money-=p;save();audio.pickup();return true;}

// ---- silahçı
function openGunShop(){
  const rows=[];
  for(const k of WORDER){if(k==='fist')continue;const wd=WEAPONS[k];
    if(wd.melee){if(!W.owned[k])rows.push({name:wd.name,sub:`Yakın dövüş · Hasar ${wd.dmg}`,price:wd.price,btn:'SATIN AL',act:()=>{if(!spend(wd.price))return false;W.owned[k]=true;selectWeapon(k);showToast(wd.name.toUpperCase(),'#ffd35c');return true;}});continue;}
    if(wd.thrown){rows.push({name:wd.name+' (3 adet)',sub:`Yarıçap 8 m · Sende ${(W.mag[k]||0)+(W.ammo[k]||0)}`,price:wd.price,btn:'AL',act:()=>{if(!spend(wd.price))return false;if(!W.owned[k])giveWeapon(k,3);else W.ammo[k]=(W.ammo[k]||0)+3;saveWeapons();W.hudT=0;return true;}});continue;}
    if(!W.owned[k])rows.push({name:wd.name,sub:`Hasar ${wd.dmg}${wd.pellets?' × '+wd.pellets:''} · Şarjör ${wd.mag} · ${wd.ammoPack} mermi dahil${wd.scope?' · dürbünlü':''}`,price:wd.price,btn:'SATIN AL',act:()=>{if(!spend(wd.price))return false;giveWeapon(k,wd.ammoPack);showToast(wd.name.toUpperCase(),'#ffd35c');return true;}});
    else rows.push({name:wd.name+' mermisi',sub:`+${wd.ammoPack} mermi · Sende ${(W.ammo[k]||0)+(W.mag[k]||0)}`,price:wd.ammoPrice,btn:'MERMİ AL',act:()=>{if(!spend(wd.ammoPrice))return false;W.ammo[k]=(W.ammo[k]||0)+wd.ammoPack;if(W.cur===k&&!(W.mag[k]>0))startReload();saveWeapons();W.hudT=0;return true;}});}
  rows.push({name:'Zırh',sub:`Gelen hasarın çoğunu emer · Şu an %${Math.round(player.armor)}`,price:250,btn:'AL',disabled:player.armor>=99,act:()=>{if(!spend(250))return false;player.armor=100;return true;}});
  openMenu('SİLAHÇI',rows,{refresh:openGunShop});
}

// ---- oto galeri
function openDealer(){
  const rows=DEALER.map(d=>{const isH=d.type==='heli';
    return{name:isH?'Helikopter':CAR_NAMES[d.type],sub:isH?(OWN.heli?'Zaten senin — sahildeki heli pistinde':'Sahildeki heli pistine teslim edilir'):`En yüksek hız ${Math.round(CAR_T[d.type].max*3.6)} km/sa`,price:isH&&OWN.heli?null:d.price,btn:isH&&OWN.heli?'SENDE':'SATIN AL',disabled:isH&&OWN.heli,act:()=>buyVehicle(d)};});
  openMenu('OTO GALERİ',rows,{swatches:SWATCH,refresh:openDealer});
}
function buyVehicle(d){
  if(d.type!=='heli'&&OWN.cars.length>=6){menuMsg('En fazla 6 araban olabilir');return false;}
  if(!spend(d.price))return false;const col=SWATCH[dealerColor];
  if(d.type==='heli'){OWN.heli=true;saveOwn();heliRespawnT=0;notify('Helikopterin sahildeki heli pistinde!');closeMenu();return false;}
  OWN.cars.push({type:d.type,color:col});saveOwn();
  const c=spawnOwnedCar(OWN.cars.length-1,DEALER_SPOT);notify(CAR_NAMES[d.type]+' artık senin! Galerinin önünde park edildi.');setMark(c,15);closeMenu();return false;
}

// ---- sahip olunan araçlar
function spawnOwnedCar(i,spot){
  const o=OWN.cars[i];if(!o||!spot)return null;
  if(OWN.active&&OWN.active!==player.car&&cars.includes(OWN.active)){OWN.active.remove();cars.splice(cars.indexOf(OWN.active),1);}
  const c=new Car(o.type,o.color);if(o.mods)c.setMods(o.mods);c.place(spot.x,spot.z,spot.h);c.role='empty';c.owned=true;c.ownIdx=i;c.input.brake=true;cars.push(c);OWN.active=c;return c;
}
function callCar(i){
  let s=null;for(let k=0;k<6&&!s;k++)s=randomRoadSpot(18,60+k*20,false,true);
  if(!s){setHint('Yakında park yeri bulunamadı',2);return;}
  const c=spawnOwnedCar(i,{x:s.x,z:s.z,h:headingFor(s.axis,s.sign)});notify(CAR_NAMES[OWN.cars[i].type]+' yakınına park edildi.');setMark(c,15);
}
function storeCar(){
  const c=player.car;if(!c)return;if(Math.abs(c.speed)>1.5){setHint('Önce tamamen dur',1.5);return;}
  if(c.type==='police'){setHint('Polis arabası garaja konamaz',2);return;}
  if(!c.owned){if(OWN.cars.length>=6){setHint('Garaj dolu (en fazla 6 araba)',2.5);return;}OWN.cars.push({type:c.type,color:c.mat.color.getHex(),mods:Object.assign({},c.mods)});c.owned=true;c.ownIdx=OWN.cars.length-1;saveOwn();notify(CAR_NAMES[c.type]+' artık senin!');}
  else notify('Araban garajda, tamir edildi.');
  c.health=100;c.mat.color.setHex(OWN.cars[c.ownIdx]?OWN.cars[c.ownIdx].color:c.mat.color.getHex());exitCar(true);OWN.active=c;save();audio.success();
}
function openGarageMenu(){
  const rows=OWN.cars.map((o,i)=>({name:CAR_NAMES[o.type]||o.type,sub:'Renk',swatch:o.color,btn:'ÇIKAR',act:()=>{const g=INT.garage;spawnOwnedCar(i,g.carSpot);closeMenu();setHint('Araban garajda hazır',2);return false;}}));
  openMenu('GARAJ',rows);
  document.querySelectorAll('#menu .mrow').forEach((r,i)=>{const s=r.querySelector('.msub');if(s){s.textContent='';const d=el('span','dot');d.style.background=hex(OWN.cars[i].color);s.appendChild(d);s.appendChild(document.createTextNode(' Renk'));}});
}

// ---- hedef işareti (satın alınan / çağrılan araç üstünde)
const markMesh=new THREE.Mesh(new THREE.ConeGeometry(0.45,0.9,4),new THREE.MeshBasicMaterial({color:0x7dffa8,fog:false}));markMesh.rotation.x=Math.PI;markMesh.visible=false;scene.add(markMesh);
const markState={obj:null,t:0};
function setMark(o,t){markState.obj=o;markState.t=t;}
let garageInit=false;
function updateGarage(dt){
  if(!garageInit){garageInit=true;for(const s of displaySpecs){const c=new Car(s.type,s.color);c.place(s.x,s.z,s.h);c.role='display';c.keep=true;c.input.brake=true;cars.push(c);}}
  if(markState.obj&&markState.t>0&&!(player.car===markState.obj)){markState.t-=dt;const o=markState.obj;markMesh.visible=true;markMesh.position.set(o.x,o.y+3.2+Math.sin(now()/250)*0.25,o.z);markMesh.rotation.y+=dt*3;}
  else{markMesh.visible=false;markState.obj=null;}
}
