'use strict';
// PALMERA V — telefon uygulamaları, hileler, harita işaretleri, başlık ekranı
CAR_NAMES.banana='Muz Araba';
// ---- hileler (GTA usulü): klavyeden yaz ya da Telefon → Hileler
const CHEATS={
  PARABABA:['+$50.000',()=>{player.money+=50000;save();}],
  SILAHLAR:['Bütün silahlar',()=>{for(const k of WORDER){if(k==='fist')continue;const wd=WEAPONS[k];if(wd.melee)W.owned[k]=true;else giveWeapon(k,(wd.ammoPack||3)*3);}selectWeapon('carbine');saveWeapons();}],
  MUZARABA:['Muz araba (Rocket Arena gizli arabası)',()=>{if(player.car||player.plane||player.heli)return;const c=new Car('banana');c.place(player.x+Math.sin(player.h)*5,player.z+Math.cos(player.h)*5,player.h);c.role='empty';cars.push(c);setMark&&setMark(c,10);}],
  JETVER:['Pistte F-16',()=>{rollOut('f16',false,true);}],
  POLISYOK:['Aranma seviyesi sıfır',()=>{game.heat=0;game.stars=0;}],
  CANDOLU:['Can ve zırh dolu',()=>{player.health=100;player.armor=100;}],
  GECEGUNDUZ:['Saat 12 saat ilerler',()=>{game.time=(game.time+12)%24;}],
};
function runCheat(code){code=String(code||'').toUpperCase().replace(/[^A-ZÇĞİÖŞÜ]/g,'').replace(/İ/g,'I').replace(/Ş/g,'S').replace(/Ç/g,'C').replace(/Ğ/g,'G').replace(/Ö/g,'O').replace(/Ü/g,'U');
  const c=CHEATS[code];if(!c)return false;c[1]();showToast('HİLE: '+c[0],'#ff9a5a');audio.tone(880,0.12,'square',0.05);return true;}
{let buf='';addEventListener('keydown',e=>{if(game.state!=='play'||uiOpen()||e.key.length!==1)return;buf=(buf+e.key.toUpperCase()).slice(-14);for(const k in CHEATS)if(buf.endsWith(k)){buf='';runCheat(k);}});}
// ---- telefon
APPS.push(['stad','⚽','Stadyum'],['air','✈️','Havaalanı'],['cheat','🕹️','Hileler']);
{const rp=renderPhone;renderPhone=function(){
  if(PH.screen==='stad'){PH.screen='home';closePhone();setNav(STAD_ENTRY.x,STAD_ENTRY.z,'Roket Stadyumu');notify('GPS: Roket Stadyumu — maça arabayla gir');return;}
  if(PH.screen==='air'){PH.screen='home';closePhone();setNav(HANGAR_PT.x,HANGAR_PT.z,'Uçak hangarı');notify('GPS: Havaalanı hangarı — jet ve yolcu uçakları');return;}
  if(PH.screen==='cheat'){rp();const body=$('phBody');body.innerHTML='';$('phTitle').textContent='Hileler';
    const inp=el('input','pcheat');inp.placeholder='Hile kodu yaz';inp.autocapitalize='characters';inp.spellcheck=false;body.appendChild(inp);
    const msg=el('div','pnote','');const go=phBtn('UYGULA','pbtn go',()=>{msg.textContent=runCheat(inp.value)?'Uygulandı':'Böyle bir kod yok';inp.value='';});
    body.appendChild(go);body.appendChild(msg);
    const list=el('div','pcard');list.appendChild(el('div','pfrom','BİLİNEN KODLAR'));for(const k in CHEATS)list.appendChild(el('div','ptext',k+' — '+CHEATS[k][0]));body.appendChild(list);
    body.appendChild(phBtn('‹ Geri','pbtn',()=>{PH.screen='home';renderPhone();}));setTimeout(()=>inp.focus(),50);return;}
  rp();};}
// ---- mini harita: stadyum
{const eb=extraBlips;extraBlips=function(blip,u){eb(blip,u);blip(STAD_ENTRY.x,STAD_ENTRY.z,'#ffb02e',5*u,true);};}
// ---- başlık ve yardım
document.title='PALMERA V — Üç Hayat, Tek Şehir';
{const t=$('title');t.querySelector('h1').textContent='PALMERA V';t.querySelector('.sub').textContent='ÜÇ HAYAT · TEK ŞEHİR · AÇIK DÜNYA';
  const f=t.querySelector('.title-features');if(f)f.innerHTML='3 KARAKTER <span>•</span> 10 GERÇEK UÇAK <span>•</span> 22 ARABA <span>•</span> 10 SİLAH <span>•</span> ROKET STADYUMU <span>•</span> 20 HİKÂYE GÖREVİ';}
