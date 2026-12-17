'use strict';
// PALMERA V — ROKET STADYUMU: Rocket Arena 3D'den araba futbolu (kendi arabanla 1v1, 2 dakika)
const STADIUM=(()=>{
  const S={active:false,score:[0,0],t:0,goalT:0,ball:null,bot:null,car:null,saved:null,gate:null,boostPads:[],kick:0,
    x0:STAD.x-STAD.hx,x1:STAD.x+STAD.hx,z0:STAD.z-STAD.hz,z1:STAD.z+STAD.hz,gw:9,gh:7,gd:7,y:0,R:2.1};
  S.y=0.02;addFloor(S.x0-1.2,S.z0-1.2,S.x1+1.2,S.z1+1.2,0.02);
  const y=S.y,W=4.5,H=6.5,gb=new GB(),gbG=new GB(),gbB=new GB(),gbO=new GB();
  const wall=(x0,z0,x1,z1,col)=>{gb.box(x0,y,z0,x1,y+H,z1,C(col));boxCol(x0,z0,x1,z1,y+H);};
  const gz0=STAD.z-S.gw,gz1=STAD.z+S.gw;
  // yan duvarlar (kuzeyde kapı açıklığı)
  wall(S.x0-1.2,S.z0-1.2,STAD.x-7,S.z0,0x26304a);wall(STAD.x+7,S.z0-1.2,S.x1+1.2,S.z0,0x26304a);wall(S.x0-1.2,S.z1,S.x1+1.2,S.z1+1.2,0x26304a);
  // uç duvarlar (kale açıklıkları)
  for(const [x0,x1] of [[S.x0-1.2,S.x0],[S.x1,S.x1+1.2]]){wall(x0,S.z0-1.2,x1,gz0,0x26304a);wall(x0,gz1,x1,S.z1+1.2,0x26304a);gb.box(x0,y+S.gh,gz0,x1,y+H,gz1,C(0x26304a));}
  // kale kutuları (mavi batı, turuncu doğu)
  const goalBox=(xa,xb,g,col)=>{const c=C(col);g.box(Math.min(xa,xb),y,gz0-0.6,Math.max(xa,xb),y+S.gh,gz0,c);g.box(Math.min(xa,xb),y,gz1,Math.max(xa,xb),y+S.gh,gz1+0.6,c);
    const bx=xb;g.box(Math.min(bx,bx+(xb<xa?-0.6:0.6)),y,gz0-0.6,Math.max(bx,bx+(xb<xa?-0.6:0.6)),y+S.gh,gz1+0.6,c);g.box(Math.min(xa,xb),y+S.gh,gz0-0.6,Math.max(xa,xb),y+S.gh+0.4,gz1+0.6,c);
    boxCol(Math.min(xa,xb),gz0-0.6,Math.max(xa,xb),gz0,y+S.gh);boxCol(Math.min(xa,xb),gz1,Math.max(xa,xb),gz1+0.6,y+S.gh);boxCol(Math.min(bx,bx+(xb<xa?-0.6:0.6)),gz0,Math.max(bx,bx+(xb<xa?-0.6:0.6)),gz1,y+S.gh);};
  goalBox(S.x0,S.x0-S.gd,gbB,0x2e7dff);goalBox(S.x1,S.x1+S.gd,gbO,0xff7a1a);
  // tribünler
  const seat=[0xd7dde8,0x2e7dff,0xff7a1a,0xb9c2d2];
  for(let k=0;k<3;k++){const o=2+k*2.6,h=H*0.4+k*1.6,c=C(seat[k%4]);
    gb.box(S.x0-1.2-o-2.6,y,S.z0-10,S.x0-1.2-o,y+h,S.z1+10,c);gb.box(S.x1+1.2+o,y,S.z0-10,S.x1+1.2+o+2.6,y+h,S.z1+10,c);
    gb.box(S.x0-8,y,S.z1+1.2+o,S.x1+8,y+h,S.z1+1.2+o+2.6,c);
    gb.box(S.x0-8,y,S.z0-1.2-o-2.6,STAD.x-8,y+h,S.z0-1.2-o,c);gb.box(STAD.x+8,y,S.z0-1.2-o-2.6,S.x1+8,y+h,S.z0-1.2-o,c);}
  boxCol(S.x0-11,S.z0-11,S.x0-1.2,S.z1+11,y+H);boxCol(S.x1+1.2,S.z0-11,S.x1+11,S.z1+11,y+H);boxCol(S.x0-8,S.z1+1.2,S.x1+8,S.z1+11,y+H);
  boxCol(S.x0-8,S.z0-11,STAD.x-8,S.z0-1.2,y+H);boxCol(STAD.x+8,S.z0-11,S.x1+8,S.z0-1.2,y+H);
  // ışık direkleri
  for(const [px,pz] of [[S.x0-11,S.z0-9],[S.x1+11,S.z0-9],[S.x0-11,S.z1+9],[S.x1+11,S.z1+9]]){gb.box(px-0.5,y,pz-0.5,px+0.5,y+30,pz+0.5,C(0x8a8f96));gb.box(px-2.5,y+30,pz-1,px+2.5,y+32.5,pz+1,C(0xf4f4f2));circCol(px,pz,0.8);}
  meshFrom(gb,MAT.roof);
  const em=(c,e)=>new THREE.MeshLambertMaterial({vertexColors:true,emissive:e,emissiveIntensity:0.9});
  meshFrom(gbB,em(0x2e7dff,0x1a4fd0));meshFrom(gbO,em(0xff7a1a,0xd05a10));
  // çim ve çizgiler
  const turf=canvasTex((g)=>{g.fillStyle='#2f8f46';g.fillRect(0,0,512,356);for(let i=0;i<10;i++){g.fillStyle=i%2?'#2b8540':'#349a4c';g.fillRect(i*51.2,0,51.2,356);}
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=4;g.strokeRect(6,6,500,344);g.beginPath();g.moveTo(256,6);g.lineTo(256,350);g.stroke();g.beginPath();g.arc(256,178,52,0,Math.PI*2);g.stroke();
    g.strokeRect(6,118,40,120);g.strokeRect(466,118,40,120);g.fillStyle='rgba(46,125,255,.35)';g.fillRect(6,6,250,344);g.fillStyle='rgba(255,122,26,.3)';g.fillRect(256,6,250,344);},512,false,356);
  const tm=new THREE.Mesh(new THREE.PlaneGeometry(S.x1-S.x0,S.z1-S.z0),new THREE.MeshLambertMaterial({map:turf,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  tm.rotation.x=-Math.PI/2;tm.position.set(STAD.x,y+0.04,STAD.z);tm.receiveShadow=true;scene.add(tm);
  {const sm=new THREE.Mesh(new THREE.PlaneGeometry(40,10),new THREE.MeshBasicMaterial({map:makeSignTex('ROKET STADYUMU','#16213e','#ffb02e'),side:THREE.DoubleSide}));sm.position.set(STAD.x,y+H*0.4+3*1.6+5,S.z0-9.6);scene.add(sm);}
  // kapı (maç sırasında kapanır)
  S.gate={x0:STAD.x-7,z0:S.z0-1.2,x1:STAD.x+7,z1:S.z0,h:y+H,camOnly:true,y0:999};addCollider(S.gate);
  S.gateMesh=new THREE.Mesh(new THREE.BoxGeometry(14,3,1.2),new THREE.MeshLambertMaterial({color:0xffb02e,emissive:0x553300}));S.gateMesh.position.set(STAD.x,y+1.5,S.z0-0.6);S.gateMesh.visible=false;scene.add(S.gateMesh);
  // top
  const bm=new THREE.Mesh(new THREE.IcosahedronGeometry(S.R,2),new THREE.MeshStandardMaterial({color:0xf2f2f2,roughness:0.5,metalness:0.1,flatShading:true,emissive:0x111111}));bm.castShadow=true;bm.visible=false;scene.add(bm);
  S.ball={m:bm,x:STAD.x,y:y+S.R,z:STAD.z,vx:0,vy:0,vz:0};
  // takviye noktaları (nitro doldurur)
  for(const [px,pz] of [[S.x0+10,S.z0+8],[S.x0+10,S.z1-8],[S.x1-10,S.z0+8],[S.x1-10,S.z1-8],[STAD.x,S.z0+6],[STAD.x,S.z1-6]]){
    const pm=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.5,0.25,16),new THREE.MeshBasicMaterial({color:0xffc23a,transparent:true,opacity:0.85}));pm.position.set(px,y+0.15,pz);pm.visible=false;scene.add(pm);S.boostPads.push({x:px,z:pz,m:pm,t:0});}
  return S;
})();
const STAD_ENTRY={x:STAD.x,z:STADIUM.z0-12};
interactions.push({x:STAD_ENTRY.x,z:STAD_ENTRY.z,r:7,label:'Roket Stadyumu: 1v1 araba futbolu',act:()=>startStadium(),level:null,inCar:true});
interactions.push({x:STAD_ENTRY.x,z:STAD_ENTRY.z,r:5,label:'Roket Stadyumu: maç için arabayla gel',act:()=>setHint('Maça arabanla girmelisin',2),level:null});

function stadKick(){
  const S=STADIUM,b=S.ball;b.x=STAD.x;b.z=STAD.z;b.y=S.y+S.R+3;b.vx=b.vz=0;b.vy=0;
  const pc=S.car,bc=S.bot;pc.place(S.x0+14,STAD.z,Math.PI/2);bc.place(S.x1-14,STAD.z,-Math.PI/2);
  for(const c of [pc,bc]){c.vx=c.vz=0;c.jy=0;c.jvy=0;c.nitroFuel=1;}S.kick=1.2;cam.yaw=-Math.PI/2;
}
function startStadium(){
  const S=STADIUM;if(S.active)return;const c=player.car;
  if(!c||c.geo.bike){setHint('Maça bir arabayla girmelisin (motosiklet olmaz)',2.5);return;}
  if(game.stars>0){setHint('Polis peşindeyken stadyuma giremezsin',2.5);return;}
  const sst=story.active&&story.active.def.steps[story.active.step];if((story.active&&!(sst&&sst.stadium))||mission.active||JOB.kind){setHint('Önce mevcut görevi bitir',2.5);return;}
  fade(()=>{
    S.active=true;S.score=[0,0];S.t=120;S.goalT=0;S.car=c;S.saved={max:c.T.max,acc:c.T.acc,nitro:c.mods.nitro,health:c.health};
    c.T.max=Math.min(c.T.max,32);c.T.acc=Math.max(c.T.acc,18);c.mods.nitro=1;c.health=100;
    const bot=new Car('sport');bot.role='script';bot.keep=true;cars.push(bot);S.bot=bot;bot.T.max=27;bot.T.acc=16;bot.mods.nitro=1;
    S.gate.camOnly=false;S.gate.y0=undefined;S.gateMesh.visible=true;S.ball.m.visible=true;for(const p of S.boostPads)p.m.visible=true;
    stadKick();$('stadhud').classList.remove('hidden');updateStadHUD();showBig('MAÇ BAŞLIYOR');
    setHint(isTouch?'Topu doğudaki turuncu kaleye sok · NİTRO: takviye · ZIPLA: zıpla':'Topu turuncu kaleye sok · Shift/N: nitro · Boşluk: zıpla',6);
  });
}
function endStadium(forfeit){
  const S=STADIUM;if(!S.active)return;S.active=false;
  const [a,b]=S.score;let msg,pay=0;S.last={a,b,forfeit:!!forfeit,t:now()};
  if(forfeit){msg='MAÇ BIRAKILDI';}else if(a>b){pay=1500+a*250;msg='KAZANDIN!';}else if(a===b){pay=400;msg='BERABERE';}else msg='KAYBETTİN';
  if(pay){player.money+=pay;save();showToast('+$'+pay,'#7dffa8');}showBig(msg);notify(`Roket Stadyumu: ${a} - ${b}${pay?' · +$'+pay:''}`);
  const c=S.car;if(c&&S.saved){c.T.max=S.saved.max;c.T.acc=S.saved.acc;c.mods.nitro=S.saved.nitro;c.jy=0;c.jvy=0;}
  if(S.bot){const i=cars.indexOf(S.bot);if(i>=0)cars.splice(i,1);S.bot.remove();S.bot=null;}
  S.gate.camOnly=true;S.gate.y0=999;S.gateMesh.visible=false;S.ball.m.visible=false;for(const p of S.boostPads)p.m.visible=false;$('stadhud').classList.add('hidden');
}
function updateStadHUD(){const S=STADIUM;$('stadScore').textContent=`${S.score[0]} - ${S.score[1]}`;const t=Math.max(0,Math.ceil(S.t));$('stadTime').textContent=`${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}`;}
// bot: topun arkasına geç, rakip kaleye (batı) doğru vur; top kendi kalesine yakınsa savun
function stadBotAI(dt){
  const S=STADIUM,c=S.bot,b=S.ball;if(!c)return;
  const gx=S.x0-2,gzz=STAD.z;let ax=gx-b.x,az=gzz-b.z;const al=Math.hypot(ax,az)||1;ax/=al;az/=al;
  let tx=b.x-ax*4.5,tz=b.z-az*4.5;const toBx=b.x-c.x,toBz=b.z-c.z,dB=Math.hypot(toBx,toBz)||1;
  const al2=(toBx*ax+toBz*az)/dB,behind=al2>0.55;let slow=false;
  if(behind){tx=b.x+ax*2;tz=b.z+az*2;}
  else{const side=((c.x-b.x)*(-az)+(c.z-b.z)*ax)>=0?1:-1,wide=dB<14?11:7;tx=b.x-ax*8+(-az)*side*wide;tz=b.z-az*8+ax*side*wide;slow=dB<10;}
  tx=clamp(tx,S.x0+3,S.x1-3);tz=clamp(tz,S.z0+3,S.z1-3);
  if(b.x>S.x1-26&&c.x<b.x-2){tx=S.x1-4;tz=STAD.z+clamp(b.z-STAD.z,-6,6);}
  const want=Math.atan2(tx-c.x,tz-c.z),d=angDiff(c.h,want),dist=Math.hypot(tx-c.x,tz-c.z);
  c.botStuck=(c.botStuck||0);if(Math.abs(c.speed)<1.5&&S.kick<=0)c.botStuck+=dt;else c.botStuck=Math.max(0,c.botStuck-dt);
  if(c.botStuck>1.2){c.input.thr=-1;c.input.steer=clamp(d*2,-1,1);if(c.botStuck>2.2)c.botStuck=0;}
  else{c.input.steer=clamp(-d*2.4,-1,1);c.input.thr=Math.abs(d)>1.9&&dist<12?-0.6:slow?0.55:1;}
  c.input.brake=false;c.input.hb=Math.abs(d)>1.2&&c.speed>12;c.input.nitro=behind&&Math.abs(d)<0.25&&dist<30;
  if(behind&&dB<9&&b.y>S.y+S.R+1.4&&(c.jy||0)===0&&Math.random()<0.04){c.jvy=7.5;}
}
const _bn={x:0,y:0,z:0};
function stadBall(dt){
  const S=STADIUM,b=S.ball,R=S.R,fy=S.y;
  b.vy-=11*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;
  const air=Math.exp(-0.12*dt);b.vx*=air;b.vz*=air;
  if(b.y<fy+R){b.y=fy+R;if(b.vy<0)b.vy=-b.vy*0.62;if(Math.abs(b.vy)<1.2)b.vy=0;const f=Math.exp(-0.5*dt);b.vx*=f;b.vz*=f;}
  if(b.y>fy+26){b.y=fy+26;if(b.vy>0)b.vy=-b.vy*0.5;}
  const inGoalZ=Math.abs(b.z-STAD.z)<S.gw-R*0.6&&b.y<fy+S.gh-R*0.5;
  if(b.z<S.z0+R){b.z=S.z0+R;b.vz=Math.abs(b.vz)*0.7;}if(b.z>S.z1-R){b.z=S.z1-R;b.vz=-Math.abs(b.vz)*0.7;}
  if(!inGoalZ){if(b.x<S.x0+R){b.x=S.x0+R;b.vx=Math.abs(b.vx)*0.7;}if(b.x>S.x1-R){b.x=S.x1-R;b.vx=-Math.abs(b.vx)*0.7;}}
  else{if(b.x<S.x0-S.gd+R){b.x=S.x0-S.gd+R;b.vx=Math.abs(b.vx)*0.3;}if(b.x>S.x1+S.gd-R){b.x=S.x1+S.gd-R;b.vx=-Math.abs(b.vx)*0.3;}
    if(b.z<STAD.z-S.gw+R){b.z=STAD.z-S.gw+R;b.vz=Math.abs(b.vz)*0.5;}if(b.z>STAD.z+S.gw-R){b.z=STAD.z+S.gw-R;b.vz=-Math.abs(b.vz)*0.5;}}
  // arabalar
  for(const c of [S.car,S.bot]){if(!c)continue;const fx=Math.sin(c.h),fz=Math.cos(c.h),hl=Math.max(0.3,c.geo.L-0.9);
    const rx=b.x-c.x,rz=b.z-c.z,t=clamp(rx*fx+rz*fz,-hl,hl),px=c.x+fx*t,pz=c.z+fz*t,py=c.y+(c.jy||0)+0.7;
    let nx=b.x-px,ny=b.y-py,nz=b.z-pz;const d=Math.hypot(nx,ny,nz),m=R+Math.max(0.9,c.geo.W*0.45);
    if(d<m&&d>1e-4){nx/=d;ny/=d;nz/=d;b.x+=nx*(m-d);b.y+=ny*(m-d);b.z+=nz*(m-d);
      const cvy=c.jvy||0,rvx=b.vx-c.vx,rvy=b.vy-cvy,rvz=b.vz-c.vz,vn=rvx*nx+rvy*ny+rvz*nz;
      if(vn<0){const j=-1.55*vn;b.vx+=j*nx;b.vy+=j*ny;b.vz+=j*nz;const sp=Math.hypot(c.vx,c.vz);b.vy+=Math.min(6,sp*0.18);c.vx*=0.93;c.vz*=0.93;
        audio.thud();if(sp>8)parts.emit('spark',b.x-nx*R,b.y-ny*R,b.z-nz*R,4);}}}
  b.m.position.set(b.x,b.y,b.z);b.m.rotation.x+=b.vz*dt/R;b.m.rotation.z-=b.vx*dt/R;
  // gol
  if(S.goalT<=0){let who=-1;if(b.x<S.x0-R*0.9&&inGoalZ)who=1;else if(b.x>S.x1+R*0.9&&inGoalZ)who=0;
    if(who>=0){S.score[who]++;S.goalT=2.6;updateStadHUD();showBig(who===0?'GOL!':'BOT GOL ATTI');parts.emit('flash',b.x,b.y,b.z,3);parts.emit('bfire',b.x,b.y,b.z,20);audio.boom(0.6);cam.shake=0.4;}}
}
function updateStadium(dt){
  const S=STADIUM;
  for(const p of S.boostPads){if(!S.active)break;p.t-=dt;p.m.visible=p.t<=0;if(p.t<=0&&S.car&&Math.hypot(S.car.x-p.x,S.car.z-p.z)<2.6){S.car.nitroFuel=1;p.t=6;audio.pickup();}if(p.t<=0&&S.bot&&Math.hypot(S.bot.x-p.x,S.bot.z-p.z)<2.6){S.bot.nitroFuel=1;p.t=6;}p.m.rotation.y+=dt;}
  if(!S.active)return;
  if(player.car!==S.car||game.state!=='play'){endStadium(true);return;}
  S.car.health=100;if(S.bot)S.bot.health=100;
  // zıplama
  const jumpKey=keys.Space||touchAct;
  if(jumpKey&&!S.jl&&(S.car.jy||0)===0){S.car.jvy=7.5;S.jl=true;audio.tone(260,0.08,'square',0.05);}if(!jumpKey)S.jl=false;
  S.car.input.hb=false;S.car.input.nitro=!!(keys.KeyN||keys.ShiftLeft||keys.ShiftRight||touchRun);
  for(const c of [S.car,S.bot]){if(!c)continue;if(c.jvy||c.jy){c.jvy-=20*dt;c.jy=Math.max(0,(c.jy||0)+c.jvy*dt);if(c.jy===0)c.jvy=0;}
    c.x=clamp(c.x,S.x0+1.4,S.x1-1.4);c.z=clamp(c.z,S.z0+1.4,S.z1-1.4);}
  if(S.kick>0){S.kick-=dt;S.car.input.thr=Math.min(S.car.input.thr,0);if(S.bot){S.bot.input.thr=0;S.bot.input.brake=true;}if(S.kick<=0)showToast('BAŞLA!','#ffffff');}
  else stadBotAI(dt);
  stadBall(dt);
  if(S.goalT>0){S.goalT-=dt;if(S.goalT<=0)stadKick();}
  else{S.t-=dt;if(S.t<=0){S.t=0;updateStadHUD();endStadium(false);return;}}
  S.hudT=(S.hudT||0)-dt;if(S.hudT<=0){S.hudT=0.25;updateStadHUD();}
}
