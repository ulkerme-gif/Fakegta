'use strict';
// PALMERA VI — başlangıç
// ================= START =================
function initialPopulation(){
  {const q=roadSpotAt(SPAWN.x,SPAWN.z,0,'park');const s=q.seg,dl=7/s.len;const p=segPoint(s,clamp(q.t+(q.dir>0?dl:-dl),0.05,0.95),q.dir*s.park);spawnParked({x:p.x,z:p.z,h:q.h},'coupe');}
  for(const s of policeSpots)spawnParked(s,'police');
  for(let i=0;i<Q.traffic;i++){const s=randomRoadSpot(20,200,false);if(s)spawnTraffic(s);}
  for(let i=0;i<Q.parked;i++){const s=randomRoadSpot(15,150,false,true);if(s)spawnParked(s);}
  for(let i=0;i<Q.peds;i++)spawnPed();
}
$('controls').innerHTML=isTouch
  ?'<b>Sol:</b> joystick · <b>Sağ:</b> kaydır = kamera · <b>ATEŞ:</b> hedefe kilitlenip ateş et · silah düğmesine <b>uzun bas</b> = silah çarkı<br><b>BİN/KULLAN:</b> araba, uçak, helikopter, mağaza · <b>👁</b> birinci şahıs · <b>⚡</b> özel yetenek · üstteki karakter düğmesi = karakter değiştir<br>Havalimanı hangarında gerçek jetler, Westwood’da Roket Stadyumu, doğu kıyısında Vice Beach seni bekliyor'
  :'<b>WASD:</b> hareket · <b>Fare:</b> kamera · <b>Sol tık:</b> ateş · <b>Sağ tık:</b> nişan / dürbün · <b>Tab:</b> silah çarkı · <b>R:</b> şarjör · <b>V:</b> birinci şahıs<br><b>F:</b> bin / in / kullan · <b>Shift:</b> koş · <b>Boşluk:</b> zıpla · <b>K:</b> karakter değiştir · <b>B:</b> özel yetenek · <b>T:</b> telefon · <b>M:</b> harita · <b>P:</b> duraklat<br><b>Uçakta:</b> W/S burun · A/D yatış · Z/X istikamet · Shift/C gaz · G teker · V kokpit · F in ya da paraşütle atla';
$('play').addEventListener('click',()=>{
  audio.init();audio.resume();
  if(isTouch){const el=document.documentElement;const rf=el.requestFullscreen||el.webkitRequestFullscreen;if(rf){try{const r=rf.call(el);if(r&&r.catch)r.catch(()=>{});}catch(e){}}}
  $('title').classList.add('hidden');$('hud').classList.remove('hidden');if(isTouch)$('touch').classList.remove('hidden');
  player.hm.g.visible=true;player.x=SPAWN.x;player.z=SPAWN.z;player.y=0.25;player.h=SPAWN.face;cam.yaw=SPAWN.face+Math.PI;cam.pitch=0.3;restoreCheckpoint();player.hm.g.position.set(player.x,player.y,player.z);player.hm.g.rotation.y=player.h;
  camera.position.set(player.x+Math.sin(cam.yaw)*6,player.y+3,player.z+Math.cos(cam.yaw)*6);
  game.state='play';updateTouchLabels();resizeMM();snapCam();startExpansion();
  setHint('Metro Vice’a hoş geldin · Binalara girebilirsin · Market ve Silahçı Little Italy’de · 📱 telefona bak',7);
  setTimeout(()=>{if(storyIdx<STORY_DEFS.length&&!story.active){notify('Deniz: Selam! Sana bir iş var, telefonuna bak.');$('phoneBtn').classList.add('ring');}},7000);
});
$('phoneBtn').addEventListener('click',()=>togglePhone());$('phoneBtn').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});
$('phClose').addEventListener('click',()=>closePhone());$('notif').addEventListener('click',()=>{if(game.state==='play')openPhone('missions');});
$('mute').addEventListener('click',toggleSound);
$('mute').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});
$('gfx').addEventListener('touchstart',e=>{e.stopPropagation();},{passive:true});
$('gfx').addEventListener('click',()=>{qLevel=(qLevel+1)%3;autoQ=false;try{localStorage.setItem('palmera_q',String(qLevel));}catch(e){}applyQuality();showToast('Grafik: '+QUALITY[qLevel].name,'#ffffff');});
for(const cs of clerkSpecs){const h=new Human(cs.colors);h.g.position.set(cs.x,cs.y,cs.z);h.g.rotation.y=cs.h;h.armL.rotation.x=-0.3;h.armR.rotation.x=-0.3;scene.add(h.g);}
buildMinimap();resizeMM();initialPopulation();applyQuality();updateSky();updateEnv(game.time,nightF,true);
for(const home of heliHomes()){if(home.cond&&!home.cond())continue;spawnHeli(home.x,home.y,home.z,home.h,home.color,home.id);}
if(OWN.cars.length&&INT.garage)spawnOwnedCar(OWN.cars.length-1,INT.garage.carSpot);
destMarker.show(true);cpMarker.show(true);try{renderer.compile(scene,camera);}catch(e){}destMarker.show(false);cpMarker.show(false);
window.PB={game,player,cars,peds,cam,mission,keys,joy,inp,jobSpots,addHeat,startMission,update,pickups,interiors,interactions,INT,nearestInteraction,QUALITY,getQ:()=>qLevel,W,helis,OWN,story,STORY_DEFS,startStory,giveWeapon,getStoryIdx:()=>storyIdx,setStoryIdx:(v)=>{storyIdx=v;},openDealer,openGunShop,openPhone,closePhone,closeMenu,spawnHostile,damagePlayer};
initExpansionUI();document.documentElement.dataset.gameReady='true';requestAnimationFrame(loop);
