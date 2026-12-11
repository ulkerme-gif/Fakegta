'use strict';
// PALMERA BAY — iç mekân eşyaları (yerel koordinat: lx = kapı duvarı boyunca, lz = kapıdan içeri derinlik)
const FR=mulberry32(4242);const FRr=(a,b)=>a+(b-a)*FR();const FRp=a=>a[Math.floor(FR()*a.length)];
const WOOD=0x8b5a3c,DWOOD=0x5e3d28,LWOOD=0xc49a6c,MET=0x8a8f96,DMET=0x3a3d42,BLK=0x1e1f22,WHT=0xf2f2f0;
const PALET=[0xe74c3c,0xf1c40f,0x3498db,0x2ecc71,0xe67e22,0x9b59b6,0xecf0f1,0xff7eb6,0x1abc9c,0xd35400,0x34495e,0xc0392b];

function fTable(fr,x,z,w,d,h,top,leg){lbox(fr,x-w/2,h-0.06,z-d/2,x+w/2,h,z+d/2,top,true);const L=leg??DWOOD;for(const sx of[-1,1])for(const sz of[-1,1])lbox(fr,x+sx*(w/2-0.09)-0.035,0,z+sz*(d/2-0.09)-0.035,x+sx*(w/2-0.09)+0.035,h-0.06,z+sz*(d/2-0.09)+0.035,L);}
function fChair(fr,x,z,f,col){col=col??WOOD;lbox(fr,x-0.22,0.42,z-0.22,x+0.22,0.48,z+0.22,col);for(const sx of[-1,1])for(const sz of[-1,1])lbox(fr,x+sx*0.18-0.02,0,z+sz*0.18-0.02,x+sx*0.18+0.02,0.42,z+sz*0.18+0.02,DMET);
  const b={'+z':[x-0.22,z-0.22,x+0.22,z-0.16],'-z':[x-0.22,z+0.16,x+0.22,z+0.22],'+x':[x-0.22,z-0.22,x-0.16,z+0.22],'-x':[x+0.16,z-0.22,x+0.22,z+0.22]}[f];lbox(fr,b[0],0.48,b[1],b[2],0.98,b[3],col);}
// koltuk: f = oturanın baktığı yön
function fSofa(fr,x0,z0,x1,z1,f,col){const c=C(col),dk=c.clone().multiplyScalar(0.82);lbox(fr,x0,0,z0,x1,0.42,z1,c,true);
  const t=0.22,B={'+z':[x0,z0,x1,z0+t],'-z':[x0,z1-t,x1,z1],'+x':[x0,z0,x0+t,z1],'-x':[x1-t,z0,x1,z1]}[f];lbox(fr,B[0],0.42,B[1],B[2],0.88,B[3],dk);
  if(f==='+z'||f==='-z'){lbox(fr,x0,0.42,z0,x0+0.2,0.62,z1,dk);lbox(fr,x1-0.2,0.42,z0,x1,0.62,z1,dk);for(let x=x0+0.25;x<x1-0.6;x+=0.75)lbox(fr,x,0.42,f==='+z'?z0+t:z0,x+0.7,0.5,f==='+z'?z1:z1-t,c.clone().multiplyScalar(1.05));}
  else{lbox(fr,x0,0.42,z0,x1,0.62,z0+0.2,dk);lbox(fr,x0,0.42,z1-0.2,x1,0.62,z1,dk);}}
function fPlant(fr,x,z,s=1){lbox(fr,x-0.22*s,0,z-0.22*s,x+0.22*s,0.45*s,z+0.22*s,0xb5651d,true);lbox(fr,x-0.2*s,0.45*s,z-0.2*s,x+0.2*s,0.48*s,z+0.2*s,0x4a3524);
  const g=[0x3f7a35,0x4f8a3e,0x2f6a2e];for(let i=0;i<3;i++){const r=(0.42-i*0.1)*s,y=(0.55+i*0.35)*s;lbox(fr,x-r,y,z-r,x+r,y+0.38*s,z+r,g[i]);}}
function fRug(fr,x0,z0,x1,z1,col,border){lbox(fr,x0,0.005,z0,x1,0.02,z1,border??C(col).multiplyScalar(0.7));lbox(fr,x0+0.18,0.006,z0+0.18,x1-0.18,0.024,z1-0.18,col);}
// duvar resmi / pano: wall = 'back' | 'left' | 'right'; p = duvar boyunca konum
function fPic(fr,wall,p,y,w,h,col,frame){const {La,Lb,D}=fr,f=frame??0x2a2420;
  if(wall==='back'){lbox(fr,p-w/2,y,D-0.06,p+w/2,y+h,D-0.01,f);lbox(fr,p-w/2+0.06,y+0.06,D-0.075,p+w/2-0.06,y+h-0.06,D-0.05,col);}
  else if(wall==='left'){lbox(fr,La+0.01,y,p-w/2,La+0.06,y+h,p+w/2,f);lbox(fr,La+0.05,y+0.06,p-w/2+0.06,La+0.075,y+h-0.06,p+w/2-0.06,col);}
  else{lbox(fr,Lb-0.06,y,p-w/2,Lb-0.01,y+h,p+w/2,f);lbox(fr,Lb-0.075,y+0.06,p-w/2+0.06,Lb-0.05,y+h-0.06,p+w/2-0.06,col);}}
function fArt(fr,wall,p,y,w,h){const cols=[0xd35400,0x2980b9,0xf1c40f,0x8e44ad,0x16a085,0xc0392b];fPic(fr,wall,p,y,w,h,FRp(cols));
  // basit soyut desen
  const {D,La,Lb}=fr;for(let i=0;i<3;i++){const a=FRr(0.15,0.6)*w,b=FRr(0.15,0.5)*h,ox=FRr(-w/2+0.1+a/2,w/2-0.1-a/2),oy=FRr(0.1+b/2,h-0.1-b/2),c=FRp(cols);
    if(wall==='back')lbox(fr,p+ox-a/2,y+oy-b/2,D-0.085,p+ox+a/2,y+oy+b/2,D-0.07,c);else if(wall==='left')lbox(fr,La+0.07,y+oy-b/2,p+ox-a/2,La+0.085,y+oy+b/2,p+ox+a/2,c);else lbox(fr,Lb-0.085,y+oy-b/2,p+ox-a/2,Lb-0.07,y+oy+b/2,p+ox+a/2,c);}}
function fWindow(fr,wall,p,y,w,h){fPic(fr,wall,p,y,w,h,0xbfe3f5,0xe8e8e4);const {D,La,Lb}=fr;
  if(wall==='back')lbox(fr,p-0.03,y,D-0.09,p+0.03,y+h,D-0.06,0xe8e8e4);else if(wall==='left')lbox(fr,La+0.06,y,p-0.03,La+0.09,y+h,p+0.03,0xe8e8e4);else lbox(fr,Lb-0.09,y,p-0.03,Lb-0.06,y+h,p+0.03,0xe8e8e4);}
function fLamp(fr,x,z){lbox(fr,x-0.18,0,z-0.18,x+0.18,0.05,z+0.18,DMET);lbox(fr,x-0.025,0.05,z-0.025,x+0.025,1.5,z+0.025,DMET);lbox(fr,x-0.24,1.45,z-0.24,x+0.24,1.8,z+0.24,0xfff1cf);}
function fComputer(fr,x,z,f){const s=f==='+z'?1:-1;lbox(fr,x-0.3,0.75,z-0.02*s,x+0.3,1.12,z+0.02*s,BLK);lbox(fr,x-0.27,0.78,z+0.025*s,x+0.27,1.09,z+0.03*s,0x3a6ea5);lbox(fr,x-0.04,0.74,z-0.06,x+0.04,0.78,z+0.06,BLK);lbox(fr,x-0.25,0.745,z-0.3*s-0.08,x+0.25,0.765,z-0.3*s+0.08,0x2b2b2b);}
function fDesk(fr,x,z,f,col){fTable(fr,x,z,1.5,0.75,0.74,col??0xd8d2c4,DMET);fComputer(fr,x,z+(f==='+z'?0.18:-0.18),f==='+z'?'-z':'+z');fChair(fr,x,z+(f==='+z'?-0.65:0.65),f,0x2b2f38);}
function fBookshelf(fr,x0,z0,x1,z1,h){lbox(fr,x0,0,z0,x1,h,z1,DWOOD,true);const alongX=(x1-x0)>(z1-z0),n=Math.floor(h/0.42);
  for(let r=0;r<n;r++){const y=0.08+r*0.42;let p=alongX?x0+0.06:z0+0.06;const end=alongX?x1-0.06:z1-0.06;
    while(p<end-0.08){const bw=FRr(0.05,0.12),bh=FRr(0.24,0.36),c=FRp(PALET);
      if(alongX)lbox(fr,p,y,z0-0.02,Math.min(p+bw,end),y+bh,z0+0.01,c);else lbox(fr,x0-0.02,y,p,x0+0.01,y+bh,Math.min(p+bw,end),c);p+=bw+0.008;}}}
function fBed(fr,x0,z0,x1,z1,col,headAt){const hz=headAt??'max';lbox(fr,x0,0,z0,x1,0.35,z1,DWOOD,true);lbox(fr,x0+0.05,0.35,z0+0.05,x1-0.05,0.58,z1-0.05,WHT);
  const H=hz==='max'?[z1-0.12,z1]:[z0,z0+0.12];lbox(fr,x0-0.02,0,H[0],x1+0.02,1.15,H[1],DWOOD);
  const P=hz==='max'?[z1-0.6,z1-0.15]:[z0+0.15,z0+0.6];const w=x1-x0;if(w>1.4){lbox(fr,x0+0.15,0.58,P[0],x0+w/2-0.08,0.72,P[1],0xffffff);lbox(fr,x0+w/2+0.08,0.58,P[0],x1-0.15,0.72,P[1],0xffffff);}else lbox(fr,x0+0.15,0.58,P[0],x1-0.15,0.72,P[1],0xffffff);
  const B=hz==='max'?[z0+0.04,z1-0.7]:[z0+0.7,z1-0.04];lbox(fr,x0+0.02,0.58,B[0],x1-0.02,0.66,B[1],col);}
function fShelfGoods(fr,x0,x1,z0,z1,levels,base){base=base??0xcfcfcf;lbox(fr,x0,0,z0,x1,0.12,z1,0x9a9a9a,true);const h=0.45+levels*0.5;lbox(fr,(x0+x1)/2-0.04,0,z0,(x0+x1)/2+0.04,h,z1,base);
  for(let l=0;l<levels;l++){const y=0.45+l*0.5;lbox(fr,x0,y-0.04,z0,x1,y,z1,base);
    for(const side of [0,1]){let z=z0+0.05;const xa=side?x0+0.04:(x0+x1)/2+0.05,xb=side?(x0+x1)/2-0.05:x1-0.04;
      while(z<z1-0.12){const d=FRr(0.12,0.3),hh=FRr(0.14,0.34),c=FRp(PALET),w=FRr(0.6,1)*(xb-xa);lbox(fr,xa,y,z,xa+w,y+hh,Math.min(z+d,z1-0.04),c);z+=d+0.03;}}}
  lbox(fr,x0-0.02,h,z0,x1+0.02,h+0.05,z1,base);}
function fFridge(fr,x0,z0,x1,z1,face){lbox(fr,x0,0,z0,x1,2.2,z1,0xdfe5ea,true);const glassCol=0x9fc7da;
  if(face==='-z'){for(let x=x0+0.05;x<x1-0.6;x+=0.92){lbox(fr,x,0.15,z0-0.03,x+0.86,2.05,z0+0.01,glassCol);for(let y=0.35;y<2;y+=0.42)for(let k=0;k<6;k++)lbox(fr,x+0.08+k*0.13,y,z0-0.035,x+0.16+k*0.13,y+0.28,z0-0.02,FRp(PALET));lbox(fr,x+0.78,0.9,z0-0.08,x+0.82,1.4,z0-0.04,MET);}}}
function fCounter(fr,x0,z0,x1,z1,col,top){lbox(fr,x0,0,z0,x1,1.0,z1,col,true);lbox(fr,x0-0.05,1.0,z0-0.05,x1+0.05,1.07,z1+0.05,top??0xe8e2d6);}
function fRegister(fr,x,z){lbox(fr,x-0.22,1.07,z-0.18,x+0.22,1.2,z+0.18,BLK);lbox(fr,x-0.18,1.2,z-0.05,x+0.18,1.42,z+0.02,0x2a2a2e);lbox(fr,x-0.15,1.23,z-0.06,x+0.15,1.39,z-0.05,0x4fd18b);}
function fTV(fr,wall,p,y,w){const h=w*0.56;fPic(fr,wall,p,y,w,h,0x1d2b3a,BLK);}
function fCrate(fr,x,z,s,col){lbox(fr,x-s/2,0,z-s/2,x+s/2,s,z+s/2,col??0xa07a4a,true);lbox(fr,x-s/2-0.01,s*0.45,z-s/2-0.01,x+s/2+0.01,s*0.55,z+s/2+0.01,C(col??0xa07a4a).multiplyScalar(0.75));}
function fBarrel(fr,x,z,col){lbox(fr,x-0.3,0,z-0.3,x+0.3,0.9,z+0.3,col??0x2c5aa0,true);lbox(fr,x-0.32,0.28,z-0.32,x+0.32,0.33,z+0.32,DMET);lbox(fr,x-0.32,0.6,z-0.32,x+0.32,0.65,z+0.32,DMET);}
function fTires(fr,x,z,n){for(let i=0;i<n;i++)lbox(fr,x-0.33,i*0.24,z-0.33,x+0.33,i*0.24+0.22,z+0.33,0x1b1b1b,i===0);}
function fMannequin(fr,x,z,shirt,pants){lbox(fr,x-0.2,0,z-0.2,x+0.2,0.05,z+0.2,DMET);lbox(fr,x-0.02,0.05,z-0.02,x+0.02,0.85,z+0.02,DMET);lbox(fr,x-0.16,0.6,z-0.09,x+0.16,1.0,z+0.09,pants);lbox(fr,x-0.2,1.0,z-0.11,x+0.2,1.5,z+0.11,shirt);lbox(fr,x-0.26,1.05,z-0.07,x-0.2,1.45,z+0.07,shirt);lbox(fr,x+0.2,1.05,z-0.07,x+0.26,1.45,z+0.07,shirt);lbox(fr,x-0.09,1.52,z-0.09,x+0.09,1.74,z+0.09,0xe8e2d6);}
function fVending(fr,x0,z0,x1,z1,col){lbox(fr,x0,0,z0,x1,1.9,z1,col,true);lbox(fr,x0+0.08,0.7,z0-0.02,x1-0.35,1.75,z0+0.01,0xbfe3f5);for(let r=0;r<4;r++)for(let k=0;k<4;k++){const x=x0+0.12+k*((x1-x0-0.5)/4);lbox(fr,x,0.78+r*0.24,z0-0.03,x+0.08,0.96+r*0.24,z0-0.01,FRp(PALET));}lbox(fr,x1-0.3,1.0,z0-0.02,x1-0.1,1.4,z0+0.01,BLK);}
function fWaterCooler(fr,x,z){lbox(fr,x-0.18,0,z-0.18,x+0.18,1.0,z+0.18,WHT,true);lbox(fr,x-0.14,1.0,z-0.14,x+0.14,1.45,z+0.14,0x8ec9e8);}
function fBars(fr,x0,x1,z,h){for(let x=x0;x<=x1+0.001;x+=0.18)lbox(fr,x-0.02,0,z-0.02,x+0.02,h,z+0.02,0x55595e);lbox(fr,x0,h-0.06,z-0.03,x1,h,z+0.03,0x55595e);lbox(fr,x0,1.0,z-0.03,x1,1.06,z+0.03,0x55595e);}
function fCurtain(fr,x0,z0,x1,z1,col){lbox(fr,x0,0.15,z0,x1,2.1,z1,col);lbox(fr,x0-0.02,2.1,z0-0.02,x1+0.02,2.16,z1+0.02,MET);}
function fChandelier(fr,x,z,ih){lbox(fr,x-0.02,ih-0.6,z-0.02,x+0.02,ih,z+0.02,0xc9a227);lbox(fr,x-0.5,ih-0.75,z-0.5,x+0.5,ih-0.6,z+0.5,0xffe9a8);for(const [a,b] of [[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5]])lbox(fr,x+a-0.06,ih-0.95,z+b-0.06,x+a+0.06,ih-0.75,z+b+0.06,0xfff6d8);}
function fBoard(fr,wall,p,y,w,h,text){fPic(fr,wall,p,y,w,h,0x1f2a44,0x111111);}

// ================= MEKÂNLAR =================
function marketProps(fr){const {La,Lb,D}=fr;
  fCounter(fr,Lb-4.6,1.6,Lb-0.4,2.5,0x8b5a3c);fRegister(fr,Lb-3.4,2.05);lbox(fr,Lb-1.6,1.07,1.7,Lb-0.6,1.1,2.4,0x2b2b2b);
  addClerk(fr,Lb-2.4,3.4,{skin:0xe0ac69,shirt:0x2e8b57,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1c12,cap:0x2e8b57});
  lbox(fr,Lb-4.6,0,3.9,Lb-0.4,1.9,4.3,0xd8d0c0,true);for(let y=0.5;y<1.8;y+=0.4)for(let x=Lb-4.5;x<Lb-0.6;x+=0.22)lbox(fr,x,y,3.85,x+0.16,y+0.22,3.9,FRp(PALET));
  for(let i=0;i<3;i++){const lx=La+1.8+i*3.0;fShelfGoods(fr,lx,lx+1.1,4.6,D-3.0,3);lbox(fr,lx+0.2,2.6,(4.6+D-3)/2-0.6,lx+0.9,3.0,(4.6+D-3)/2+0.6,[0xe74c3c,0x2e86de,0x27ae60][i]);}
  fFridge(fr,La+0.4,D-0.95,Lb-0.4,D-0.05,'-z');
  lbox(fr,La+0.4,0,1.2,La+1.4,0.9,3.2,0xe6eef2,true);lbox(fr,La+0.45,0.9,1.25,La+1.35,0.95,3.15,0x9fc7da);for(let z=1.4;z<3;z+=0.3)lbox(fr,La+0.55,0.6,z,La+1.25,0.85,z+0.22,FRp([0xffffff,0xf7c6d9,0xfff1a8,0xc8a2c8]));
  for(let k=0;k<4;k++)lbox(fr,-2.4,k*0.12,1.0,-1.8,k*0.12+0.1,1.5,0xd64545);
  fRug(fr,-1.2,0.4,1.2,2.0,0x3a3d42);fVending(fr,-4.2,0.6,-3.2,1.4,0xd7261e);
  fPic(fr,'left',D*0.5,2.2,4,1.0,0xf1c40f);fPic(fr,'right',D*0.5,2.4,3,0.8,0xe74c3c);
  addInteract(fr,Lb-2.5,0.9,'Atıştırmalık al ($25): canını doldurur',()=>buyHeal(25));}
function clothesProps(fr){const {La,Lb,D}=fr;
  fCounter(fr,-1.8,D-3.4,1.8,D-2.5,0xf2f2f2,0xd4a5b8);fRegister(fr,0.8,D-2.95);
  addClerk(fr,0,D-1.5,{skin:0xffdbac,shirt:0xd35d8a,pants:0x222222,shoes:0x111111,hair:0x6b4423,cap:null});
  for(const sgn of [-1,1]){const lx=sgn<0?La+0.9:Lb-0.9;
    lbox(fr,lx-0.35,0,3,lx+0.35,0.03,D-5,0xe6e6e6,true);lbox(fr,lx-0.04,1.68,3,lx+0.04,1.74,D-5,MET);lbox(fr,lx-0.05,0,3,lx+0.05,1.74,3.1,MET);lbox(fr,lx-0.05,0,D-5.1,lx+0.05,1.74,D-5,MET);
    for(let z=3.3;z<D-5.2;z+=0.3){const c=FRp(PALET);lbox(fr,lx-0.03,1.55,z+0.04,lx+0.03,1.68,z+0.08,DMET);lbox(fr,lx-0.3,0.75,z,lx+0.3,1.55,z+0.1,c);}}
  for(const lz of [D*0.35,D*0.6]){fTable(fr,0,lz+0.7,3.0,1.4,0.8,0xb98d5f);for(let i=0;i<4;i++)for(let k=0;k<3;k++)lbox(fr,-1.3+i*0.7,0.8+k*0.07,lz+0.3,-0.8+i*0.7,0.86+k*0.07,lz+1.1,FRp(PALET));}
  fMannequin(fr,-3,1.8,0xe74c3c,0x2b3a55);fMannequin(fr,3,1.8,0x2ecc71,0x3b3b3b);fMannequin(fr,-1.6,1.4,0xf1c40f,0xc2b280);
  for(let i=0;i<2;i++){const x=Lb-2.6-i*1.6;fCurtain(fr,x-0.7,D-0.95,x+0.7,D-0.9,[0x8e44ad,0x16a085][i]);lbox(fr,x-0.72,0,D-0.9,x-0.68,2.2,D-0.05,0xdddddd);}
  lbox(fr,La+0.02,0.3,1.2,La+0.08,2.4,2.6,0xdfe9f0);fRug(fr,-2.2,D*0.3,2.2,D*0.75,0xd8b4c8);
  fPlant(fr,La+0.7,1.0);fPlant(fr,Lb-0.7,1.0);fArt(fr,'back',-3,1.8,2.2,1.2);
  addInteract(fr,0,D-4.3,'Kıyafet mağazası',()=>openClothes());}
function homeProps(fr){const {La,Lb,D}=fr,sz=D*0.5;
  fBed(fr,La+0.4,D-2.7,La+2.8,D-0.15,0x3d5a80,'max');lbox(fr,La+2.9,0,D-0.7,La+3.4,0.55,D-0.15,DWOOD,true);fLamp(fr,La+3.15,D-0.45);
  lbox(fr,La+0.1,0,D-5.6,La+0.75,2.2,D-3.2,0xe8dcc8,true);lbox(fr,La+0.76,1.0,D-4.45,La+0.78,1.15,D-4.35,MET);
  fSofa(fr,-1.6,sz,1.6,sz+0.95,'-z',0x7a4b3a);fRug(fr,-2.6,sz-2.4,2.6,sz+0.4,0x9b4b3a);fTable(fr,0,sz-1.0,1.2,0.6,0.42,LWOOD);
  lbox(fr,-1.0,0,sz-3.0,1.0,0.55,sz-2.5,0x2b2b2b,true);lbox(fr,-1.05,0.6,sz-2.85,1.05,1.8,sz-2.75,0x111111);lbox(fr,-0.95,0.68,sz-2.745,0.95,1.72,sz-2.73,0x3a6ea5);
  lbox(fr,-1.6,0,sz-2.95,-1.2,1.0,sz-2.55,BLK);lbox(fr,1.2,0,sz-2.95,1.6,1.0,sz-2.55,BLK);
  // mutfak
  lbox(fr,Lb-0.9,0,2.2,Lb-0.05,0.95,7.2,0xd9d4c7,true);lbox(fr,Lb-0.95,0.95,2.15,Lb,1.02,7.25,0x444444);lbox(fr,Lb-0.5,1.6,2.2,Lb-0.05,2.4,7.2,0xd9d4c7);
  lbox(fr,Lb-0.8,1.02,3.0,Lb-0.2,1.04,3.6,BLK);lbox(fr,Lb-0.8,1.0,5.2,Lb-0.25,1.03,5.9,0x9fb7c6);lbox(fr,Lb-1.0,0,7.6,Lb-0.05,2.1,8.6,0xe8e8e8,true);
  fTable(fr,Lb-2.9,4.5,1.2,2.0,0.78,LWOOD);for(const z of [3.9,5.1]){fChair(fr,Lb-3.75,z,'+x',DWOOD);fChair(fr,Lb-2.05,z,'-x',DWOOD);}
  fBookshelf(fr,La+0.1,2.0,La+0.45,4.4,2.1);fPlant(fr,La+0.6,1.0);fPlant(fr,Lb-0.6,D-0.6,0.9);
  fWindow(fr,'back',0.5,1.0,2.2,1.4);fArt(fr,'left',sz,1.4,1.6,1.0);fArt(fr,'back',-2.6,1.3,1.2,0.9);
  addInteract(fr,La+3.5,D-1.4,'Uyu ve kaydet',()=>sleepHome());}
function plazaProps(fr,rec,ch){const {La,Lb,D}=fr;
  lbox(fr,-3,0,6,3,1.1,7.2,0x26282c,true);lbox(fr,-3.1,1.1,5.9,3.1,1.18,7.3,0xf0f0f0);fComputer(fr,-1.2,6.9,'-z');fComputer(fr,1.2,6.9,'-z');
  addClerk(fr,0,8.3,{skin:0xc68642,shirt:0x2c3e50,pants:0x1f1f1f,shoes:0x111111,hair:0x111111,cap:null});
  lbox(fr,-4.2,0,D-0.18,-1.4,3.2,D-0.02,0xa7b0b8);lbox(fr,1.4,0,D-0.18,4.2,3.2,D-0.02,0xa7b0b8);lbox(fr,-2.85,0,D-0.2,-2.75,3.2,D-0.17,0x5d656d);lbox(fr,2.75,0,D-0.2,2.85,3.2,D-0.17,0x5d656d);lbox(fr,-0.6,1.3,D-0.12,0.6,1.7,D-0.04,0x2b2f33);
  lbox(fr,-3.2,3.6,9.6,3.2,4.6,9.7,0x1f2a44);lbox(fr,-2.6,3.85,9.55,2.6,4.35,9.6,0x5cb8ff);
  for(const [lx,lz] of [[La+1.2,1.4],[Lb-1.2,1.4],[La+1.2,D-1.4],[Lb-1.2,D-1.4]])fPlant(fr,lx,lz,1.5);
  for(const lx of [-7,7])for(const lz of [D*0.35,D*0.7])lbox(fr,lx-0.5,0,lz-0.5,lx+0.5,fr.ih,lz+0.5,0xdcdcd6,true);
  for(const sgn of [-1,1]){const lx=sgn<0?La+3.2:Lb-3.2;fSofa(fr,lx-1.6,D*0.42,lx+1.6,D*0.42+0.9,sgn<0?'+z':'+z',0x2c3e50);fTable(fr,lx,D*0.42+1.9,1.4,0.7,0.42,0x1e1f22);fSofa(fr,lx-1.6,D*0.42+2.9,lx+1.6,D*0.42+3.8,'-z',0x2c3e50);fRug(fr,lx-2.2,D*0.42-0.3,lx+2.2,D*0.42+4.1,0x8a8f96);}
  lbox(fr,-1.6,0,D*0.25,1.6,0.6,D*0.25+1.6,0x9aa3ab,true);lbox(fr,-1.4,0.6,D*0.25+0.2,1.4,0.62,D*0.25+1.4,0x4aa3df);
  for(let i=0;i<3;i++)lbox(fr,-1.2+i*1.2-0.05,0,3.2,-1.2+i*1.2+0.05,1.0,3.9,MET);
  fChandelier(fr,0,D*0.55,fr.ih);fArt(fr,'left',D*0.55,1.6,3,1.6);fArt(fr,'right',D*0.55,1.6,3,1.6);
  rec.elevPoint=lpoint(fr,0,D-5);addInteract(fr,0,D-1.4,'Asansör: çatıya çık',()=>goRoof());
  const b=rec.b,H=rec.H,pc=C(0x8a8680);
  ch.roof.box(b.x0,H,b.z0,b.x1,H+1.1,b.z0+0.4,pc);ch.roof.box(b.x0,H,b.z1-0.4,b.x1,H+1.1,b.z1,pc);ch.roof.box(b.x0,H,b.z0,b.x0+0.4,H+1.1,b.z1,pc);ch.roof.box(b.x1-0.4,H,b.z0,b.x1,H+1.1,b.z1,pc);
  const hx0=b.x0+1.5,hx1=b.x0+5.5,hz0=b.z0+1.5,hz1=b.z0+5;ch.roof.box(hx0,H,hz0,hx1,H+3.2,hz1,C(0xb5b0a8));ch.roof.quad([hx0+1.1,H+0.01,hz1+0.03],[hx1-1.1,H+0.01,hz1+0.03],[hx1-1.1,H+2.5,hz1+0.03],[hx0+1.1,H+2.5,hz1+0.03],C(0x5a6066));
  const hp=new THREE.Mesh(new THREE.CircleGeometry(5.5,32),new THREE.MeshLambertMaterial({map:helipadTex}));hp.rotation.x=-Math.PI/2;hp.position.set((b.x0+b.x1)/2+2,H+0.03,(b.z0+b.z1)/2+3);rec.helipad={x:(b.x0+b.x1)/2+2,y:H,z:(b.z0+b.z1)/2+3};hp.receiveShadow=true;scene.add(hp);
  rec.roofRect={x0:b.x0+1.0,x1:b.x1-1.0,z0:b.z0+1.0,z1:b.z1-1.0};rec.roofSpawn={x:(hx0+hx1)/2,z:hz1+1.8,h:0};
  interactions.push({x:(hx0+hx1)/2,z:hz1+1.2,r:1.8,label:'Asansör: lobiye in',act:()=>goLobby(),level:'roof'});}
function policeProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-3,0,4,3,1.1,5,0x23395d,true);lbox(fr,-3.1,1.1,3.9,3.1,1.18,5.1,0xf0f0f0);fComputer(fr,-1.5,4.8,'-z');fComputer(fr,1.5,4.8,'-z');
  addClerk(fr,0,6,{skin:0xc68642,shirt:0x23395d,pants:0x1a1a2e,shoes:0x111111,hair:0x111111,cap:0x1a1a2e});
  lbox(fr,La+0.3,0,1.5,La+1.0,0.5,D-2,0x6b4a33,true);lbox(fr,La+0.3,0.5,1.5,La+0.45,1.0,D-2,0x5a3d2b);
  for(let z=7.5;z<D-6;z+=2.6)for(let x=La+11;x<Lb-3;x+=2.8)fDesk(fr,x,z,'+z',0xc9c2b4);
  for(let z=8;z<D-6;z+=5){fBookshelf(fr,La+3.2,z,La+3.6,z+2.2,2.0);fPlant(fr,La+4.4,z+3.5);}
  for(let x=La+12;x<Lb-4;x+=6)fPic(fr,'back',x,1.4,2.2,1.2,0x2c3e50,0xc8a46a);for(let z=10;z<D-6;z+=7){fBoard(fr,'right',z,1.3,2.6,1.4);fBoard(fr,'left',z,1.3,2.6,1.4);}
  for(let z=12;z<D-8;z+=6)lbox(fr,-0.6,0,z,0.6,0.02,z+3,0x3a5a8a);
  const cz=D-3.2;lbox(fr,La+2,0,cz,La+2.1,3,D,0xb0b4b8,true);for(let i=0;i<2;i++){const x0=La+2.1+i*3.2;fBars(fr,x0,x0+3.0,cz,2.6);lbox(fr,x0+3.0,0,cz,x0+3.15,3,D,0xb0b4b8,true);lbox(fr,x0+0.3,0,D-0.8,x0+1.9,0.5,D-0.1,0x6b6f74);}
  lbox(fr,La+2.1,0,cz-0.05,La+8.55,0.01,cz+0.05,BLK);
  lbox(fr,Lb-0.06,1.2,2,Lb-0.01,2.3,5.5,0xc8a46a);for(let i=0;i<4;i++)lbox(fr,Lb-0.075,1.35+(i%2)*0.5,2.3+(i>>1)*1.5,Lb-0.055,1.75+(i%2)*0.5,2.9+(i>>1)*1.5,0xf4f1e4);
  lbox(fr,Lb-0.06,1.2,6.5,Lb-0.01,2.3,9,0x2c3e50);fWaterCooler(fr,Lb-0.5,1.0);fVending(fr,Lb-1.4,D-1.1,Lb-0.4,D-0.3,0x1e5aa8);
  lbox(fr,Lb-3,0,D-0.9,Lb-1.8,1.4,D-0.2,0x6b6f74,true);lbox(fr,Lb-4.3,0,D-0.9,Lb-3.1,1.4,D-0.2,0x6b6f74,true);fPlant(fr,La+1.0,0.9);}
function hospProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-3.5,0,5,3.5,1.1,6,0xf5f5f5,true);lbox(fr,-3.5,0.3,4.95,3.5,0.5,5.0,0x1fae5a);lbox(fr,-3.6,1.1,4.9,3.6,1.18,6.1,0xdfe7e4);fComputer(fr,-2,5.7,'-z');fComputer(fr,2,5.7,'-z');
  addClerk(fr,0,7,{skin:0xf1c27d,shirt:0x5fb3a3,pants:0x5fb3a3,shoes:0xeeeeee,hair:0x2a1c12,cap:null});
  for(let r=0;r<2;r++){const lz=1.6+r*1.0;for(const s of [-1,1]){const x0=s<0?La+1.0:Lb-4.6;for(let k=0;k<6;k++)fChair(fr,x0+k*0.6,lz,'-z',0x2e6da4);}}
  for(let i=0;i<14;i++)for(const s of [-1,1]){const lz=D*0.32+i*2.6,x=s<0?La+0.3:Lb-2.4;if(lz>D-2.5)continue;fBed(fr,x,lz,x+2.1,lz+1.0,0x7fb8d8);fCurtain(fr,x,lz+1.25,x+2.3,lz+1.3,0x9fd3c7);lbox(fr,x+2.2,0,lz+0.2,x+2.25,1.9,lz+0.25,MET);lbox(fr,x+2.12,1.7,lz+0.15,x+2.32,1.95,lz+0.3,0xd6eef7);}
  lbox(fr,-1.2,0,D-1.0,1.2,2.0,D-0.1,0xe9eef0,true);lbox(fr,-0.3,1.2,D-1.04,0.3,1.7,D-1.0,0xd23b3b);lbox(fr,-0.08,1.3,D-1.05,0.08,1.6,D-1.03,0xffffff);
  fVending(fr,Lb-1.2,1.0,Lb-0.3,1.7,0x2e8b57);fPlant(fr,La+0.6,4.5);fPlant(fr,Lb-0.6,4.5);fPic(fr,'left',D*0.3,1.6,2,1,0x7fc8a9);
  for(let z=D*0.3;z<D-3;z+=5){fCounter(fr,-4,z,4,z+0.8,0xf5f5f5,0xdfe7e4);fComputer(fr,-2,z+0.6,'-z');fComputer(fr,2,z+0.6,'-z');fPlant(fr,-5.4,z+0.4);fPlant(fr,5.4,z+0.4);
    for(let k=0;k<4;k++){fChair(fr,-3+k*2,z+2.2,'-z',0x2e6da4);}lbox(fr,-6,0.006,z+1.3,6,0.02,z+3.2,0x9fd3c7);}
  for(let x=La+5;x<Lb-4;x+=8)fPic(fr,'back',x,1.5,2.6,1.3,0x7fc8a9,0xffffff);
  addInteract(fr,0,3.8,'Tedavi ol ($50)',()=>buyHeal(50));}
const displaySpecs=[];let DEALER_SPOT=null;
function gunProps(fr){const {La,Lb,D}=fr;
  lbox(fr,-3.2,0,D-3.6,3.2,1.05,D-2.7,0x3b3b3e,true);lbox(fr,-3.3,1.05,D-3.7,3.3,1.12,D-2.6,0x9fb7c6);for(let i=0;i<5;i++)lbox(fr,-2.8+i*1.2,0.92,D-3.5,-2.3+i*1.2,0.98,D-2.8,BLK);
  addClerk(fr,0,D-1.6,{skin:0xc68642,shirt:0x4a5a3a,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1c12,cap:0x4a5a3a});
  lbox(fr,-4.5,1.0,D-0.12,4.5,3.4,D-0.02,0x6b4a33);for(let i=0;i<5;i++){const lx=-3.8+i*1.9;lbox(fr,lx,1.3+(i%2)*0.9,D-0.16,lx+1.4,1.5+(i%2)*0.9,D-0.1,0x1e1f22);lbox(fr,lx+0.2,1.15+(i%2)*0.9,D-0.16,lx+0.4,1.35+(i%2)*0.9,D-0.1,0x1e1f22);}
  for(const sgn of [-1,1]){const lx=sgn<0?La+0.5:Lb-0.5;lbox(fr,lx-0.35,0,2,lx+0.35,1.0,D-5,0x2a2a2e,true);lbox(fr,lx-0.36,1.0,2,lx+0.36,1.08,D-5,0x9fb7c6);for(let z=2.3;z<D-5.3;z+=0.9)lbox(fr,lx-0.2,0.88,z,lx+0.2,0.96,z+0.5,BLK);
    const wx=sgn<0?'left':'right';for(let k=0;k<3;k++)fPic(fr,wx,3+k*2.2,1.6,1.6,1.2,0xe8e2d6,0x3a3d42);}
  for(let k=0;k<4;k++)fCrate(fr,-2+((k%2)*0.7),2+Math.floor(k/2)*0.7,0.6,0x4a5a3a);fBarrel(fr,2.5,2.2,0x4a5a3a);fRug(fr,-1.5,1.0,1.5,D-4.2,0x3a3d42);
  addInteract(fr,0,D-4.7,'Silah dükkanı',()=>openGunShop());}
function dealerProps(fr,rec){const {La,Lb,D}=fr;
  lbox(fr,-2.6,0,D-4.2,2.6,1.05,D-3.2,0xffffff,true);lbox(fr,-2.7,1.05,D-4.3,2.7,1.12,D-3.1,0x26282c);fComputer(fr,-1,D-3.4,'-z');
  addClerk(fr,0,D-2.2,{skin:0xffdbac,shirt:0xf5f5f5,pants:0x1f2a44,shoes:0x111111,hair:0x6b4423,cap:null});
  for(const [lx,lz,ty,col,rot] of [[-6.5,8,'super',0xd11f2b,0.6],[0,13,'muscle',0x24384f,0],[6.5,8,'offroad',0xf2c12e,-0.6]]){const p=lpoint(fr,lx,lz);displaySpecs.push({x:p.x,z:p.z,h:fr.rotOut+Math.PI+rot,type:ty,color:col});lbox(fr,lx-2.6,0.005,lz-3.2,lx+2.6,0.03,lz+3.2,0x9aa3ab);lbox(fr,lx-2.8,0.002,lz-3.4,lx+2.8,0.012,lz+3.4,0x2b2f33);}
  for(let k=0;k<2;k++)fDesk(fr,Lb-3.5,D-2.4-k*2.6,'-z',0xffffff);fSofa(fr,La+0.5,D-4.5,La+1.4,D-1.5,'+x',0x2b2f38);fTable(fr,La+2.3,D-3,0.7,1.2,0.42,0x1e1f22);
  fTires(fr,La+0.6,2.0,4);fTires(fr,La+1.4,2.0,3);for(let i=0;i<3;i++)lbox(fr,-6.5+i*6.5-1.5,3.6,D-0.06,-6.5+i*6.5+1.5,4.6,D-0.02,[0xd11f2b,0x24384f,0xf2c12e][i]);
  fPlant(fr,Lb-0.7,0.9,1.3);fPlant(fr,La+0.7,D-0.7,1.3);
  addInteract(fr,0,D-5.6,'Araba satın al',()=>openDealer());}
function garageProps(fr,rec){const {La,Lb,D}=fr;
  lbox(fr,La+0.2,0,D-1.6,La+3.2,1.0,D-0.2,0x6b4a33,true);lbox(fr,La+0.2,1.0,D-1.6,La+3.2,1.08,D-0.2,MET);lbox(fr,La+0.2,1.3,D-0.08,La+3.2,2.6,D-0.02,0x7a8a6a);for(let i=0;i<9;i++)lbox(fr,La+0.4+i*0.3,1.6+(i%3)*0.3,D-0.11,La+0.5+i*0.3,1.85+(i%3)*0.3,D-0.08,FRp([0xd23b3b,0x2c3e50,0xf1c40f,MET]));
  lbox(fr,Lb-0.8,0,D-4,Lb-0.1,2.2,D-0.4,0x4a5562,true);for(let y=0.4;y<2.1;y+=0.5)lbox(fr,Lb-0.82,y,D-3.9,Lb-0.1,y+0.04,D-0.5,0x2c3340);lbox(fr,-1.6,0.005,D*0.35,1.6,0.02,D*0.75,0x2b2b2b);
  lbox(fr,Lb-1.6,0,1.0,Lb-0.6,1.0,1.6,0xd23b3b,true);fTires(fr,La+0.6,1.2,4);fBarrel(fr,La+0.6,2.4,0x2c5aa0);fBarrel(fr,La+1.4,2.4,0xd23b3b);
  const c=lpoint(fr,0,D*0.55);rec.carSpot={x:c.x,z:c.z,h:fr.rotOut};
  interactions.push({x:c.x,z:c.z,r:3.6,label:'Arabayı garaja koy',act:()=>storeCar(),level:null,inCar:true});
  addInteract(fr,La+1.0,1.4,'Garajdan araç çıkar',()=>openGarageMenu());}
// ---- yeni mekânlar
const JEWEL_CASES=[];
function jewelProps(fr,rec){const {La,Lb,D}=fr;
  lbox(fr,-2.2,0,D-3.0,2.2,1.0,D-2.2,0x2a2420,true);lbox(fr,-2.3,1.0,D-3.1,2.3,1.06,D-2.1,0xc9a227);fRegister(fr,1.2,D-2.6);
  addClerk(fr,0,D-1.4,{skin:0xf1c27d,shirt:0x1f1f1f,pants:0x1f1f1f,shoes:0x111111,hair:0x888888,cap:null});
  const pos=[[La+1.2,3.0],[La+1.2,6.0],[Lb-1.2,3.0],[Lb-1.2,6.0]];
  pos.forEach(([x,z],i)=>{lbox(fr,x-0.55,0,z-1.1,x+0.55,0.95,z+1.1,0x2a2420,true);lbox(fr,x-0.55,0.95,z-1.1,x+0.55,1.0,z+1.1,0x4a3a2a);lbox(fr,x-0.5,1.0,z-1.05,x+0.5,1.03,z+1.05,0x7a1f2b);
    for(let k=0;k<6;k++){const zz=z-0.85+k*0.33;lbox(fr,x-0.14,1.03,zz,x+0.14,1.07,zz+0.14,k%2?0xf3d36b:0xdfe8f0);}
    lbox(fr,x-0.55,1.42,z-1.1,x+0.55,1.45,z+1.1,0xbfe3f5);const p=lpoint(fr,x+(x<0?0.95:-0.95),z);JEWEL_CASES.push(p);});
  lbox(fr,Lb-1.6,0,D-1.3,Lb-0.2,2.0,D-0.15,0x6b6f74,true);lbox(fr,Lb-1.35,0.6,D-1.32,Lb-0.45,1.5,D-1.3,0x55595e);lbox(fr,Lb-1.0,0.95,D-1.36,Lb-0.8,1.15,D-1.32,0xc9a227);
  fChandelier(fr,0,4.5,fr.ih);fRug(fr,-1.6,0.8,1.6,D-3.6,0x7a1f2b,0xc9a227);fPlant(fr,La+0.7,D-0.7);fPic(fr,'back',-3,1.5,2,1.2,0xc9a227);lbox(fr,Lb-0.4,fr.ih-0.4,0.5,Lb-0.1,fr.ih-0.2,0.8,BLK);}
function burgerProps(fr){const {La,Lb,D}=fr;
  fCounter(fr,-3.5,D-3.6,3.5,D-2.8,0xc0392b,0xf2f2f0);fRegister(fr,-1.5,D-3.2);fRegister(fr,1.5,D-3.2);
  addClerk(fr,0,D-2.0,{skin:0xe0ac69,shirt:0xc0392b,pants:0x2b2b2b,shoes:0x111111,hair:0x2a1c12,cap:0xf1c40f});
  for(let i=0;i<3;i++)lbox(fr,-3.5+i*2.4,2.4,D-0.08,-1.4+i*2.4,3.4,D-0.03,[0x2b2b2b,0x2b2b2b,0x2b2b2b][i]);for(let i=0;i<3;i++)for(let k=0;k<4;k++)lbox(fr,-3.3+i*2.4,2.55+k*0.2,D-0.1,-2.0+i*2.4-(k%2)*0.3,2.65+k*0.2,D-0.07,0xf1c40f);
  lbox(fr,-3.5,0,D-0.9,3.5,0.95,D-0.2,MET,true);lbox(fr,-3.4,0.95,D-0.85,-1.8,1.0,D-0.25,BLK);lbox(fr,1,0.95,D-0.85,2.6,1.15,D-0.25,0x3a3d42);
  for(let r=0;r<3;r++){const z=2.2+r*2.4;for(const s of [-1,1]){const x=s<0?La+1.0:Lb-1.0;fTable(fr,x,z,0.9,1.1,0.74,0xf2f2f0,MET);lbox(fr,x-0.5,0,z-1.2,x+0.5,0.45,z-0.6,0xc0392b);lbox(fr,x-0.5,0.45,z-1.2,x+0.5,1.1,z-1.05,0xa93226);lbox(fr,x-0.5,0,z+0.6,x+0.5,0.45,z+1.2,0xc0392b);lbox(fr,x-0.5,0.45,z+1.05,x+0.5,1.1,z+1.2,0xa93226);
    lbox(fr,x-0.1,0.74,z-0.1,x+0.1,0.86,z+0.1,0xd9973f);}}
  for(let i=0;i<2;i++){fTable(fr,-1+i*2,3.5,0.8,0.8,0.74,0xf2f2f0,MET);fChair(fr,-1+i*2,2.9,'+z',0xf1c40f);fChair(fr,-1+i*2,4.1,'-z',0xf1c40f);}
  fPic(fr,'left',D*0.5,1.5,2.4,1.4,0xf1c40f,0xc0392b);fPic(fr,'right',D*0.5,1.5,2.4,1.4,0xd9973f,0xc0392b);fPlant(fr,La+0.6,0.8);fPlant(fr,Lb-0.6,0.8);
  addInteract(fr,0,D-4.3,'Kıyı Burger: yemek ye',()=>openFood());}
function modProps(fr,rec){const {La,Lb,D}=fr;
  for(const s of [-1,1]){const x=s*4.5;lbox(fr,x-1.6,0.005,D*0.3,x+1.6,0.03,D*0.85,0xd6b23a);lbox(fr,x-1.9,0,D*0.3,x-1.6,3.2,D*0.3+0.3,0xd23b3b,true);lbox(fr,x+1.6,0,D*0.3,x+1.9,3.2,D*0.3+0.3,0xd23b3b,true);}
  lbox(fr,La+0.2,0,D-1.6,La+4.2,1.0,D-0.2,0x6b4a33,true);lbox(fr,La+0.2,1.0,D-1.6,La+4.2,1.08,D-0.2,MET);lbox(fr,La+0.2,1.3,D-0.08,La+4.2,2.8,D-0.02,0x5a6a7a);
  for(let i=0;i<14;i++)lbox(fr,La+0.4+i*0.27,1.5+(i%3)*0.4,D-0.11,La+0.5+i*0.27,1.8+(i%3)*0.4,D-0.08,FRp([0xd23b3b,0x2c3e50,0xf1c40f,MET]));
  fTires(fr,Lb-0.6,1.0,5);fTires(fr,Lb-1.4,1.0,4);fTires(fr,Lb-0.6,1.8,3);lbox(fr,Lb-2.2,0,D-1.2,Lb-0.2,2.4,D-0.2,0x2c3e50,true);
  for(let i=0;i<6;i++)lbox(fr,Lb-2.1+i*0.32,0.3,D-1.24,Lb-1.85+i*0.32,0.9,D-1.2,FRp(PALET));
  lbox(fr,-2.5,fr.ih-0.6,D-0.08,2.5,fr.ih-0.1,D-0.02,0x111111);lbox(fr,-2.3,fr.ih-0.5,D-0.1,2.3,fr.ih-0.2,D-0.07,0xff3fa4);
  fBarrel(fr,La+0.6,2.0,0xd23b3b);fBarrel(fr,La+1.4,2.0,0x2c5aa0);
  addClerk(fr,Lb-3.2,D-2.0,{skin:0xc68642,shirt:0x2c3e50,pants:0x2c3e50,shoes:0x111111,hair:0x111111,cap:0xd23b3b});
  const c=lpoint(fr,0,D*0.5);rec.carSpot={x:c.x,z:c.z,h:fr.rotOut};
  interactions.push({x:c.x,z:c.z,r:4.2,label:'Modifiye dükkânı',act:()=>openModShop(),level:null,inCar:true});}
function villaProps(fr,rec){const {La,Lb,D}=fr,sz=D*0.45;
  fSofa(fr,-3,sz,1.0,sz+1.0,'-z',0xe8e2d6);fSofa(fr,1.0,sz-2.2,2.0,sz+1.0,'-x',0xe8e2d6);fTable(fr,-1,sz-1.3,1.6,0.9,0.4,0x1e1f22,0xc9a227);fRug(fr,-3.6,sz-3.2,2.6,sz+1.4,0xcfc6b6);
  lbox(fr,-2.6,0,sz-4.2,0.6,0.5,sz-3.8,BLK,true);fTV(fr,'left',sz-1,1.2,2.6);lbox(fr,La+0.02,1.0,sz-2.4,La+0.08,2.6,sz+0.4,BLK);lbox(fr,La+0.06,1.05,sz-2.35,La+0.09,2.55,sz+0.35,0x23415f);
  fBed(fr,Lb-3.4,D-3.2,Lb-0.4,D-0.15,0x8e2b3a,'max');lbox(fr,Lb-3.9,0,D-0.7,Lb-3.45,0.55,D-0.15,DWOOD,true);lbox(fr,Lb-0.35,0,D-3.8,Lb-0.05,0.55,D-3.3,DWOOD,true);fLamp(fr,Lb-3.7,D-0.45);
  fCounter(fr,Lb-3.5,2.0,Lb-0.3,2.8,0x1e1f22,0xf2f2f0);for(let i=0;i<4;i++)fChair(fr,Lb-3.1+i*0.75,1.5,'+z',0xc9a227);lbox(fr,Lb-0.6,1.3,0.8,Lb-0.1,2.4,3.6,0x3a2a1a);for(let i=0;i<8;i++)lbox(fr,Lb-0.55,1.45+(i%2)*0.5,0.9+i*0.32,Lb-0.45,1.8+(i%2)*0.5,1.0+i*0.32,FRp([0x6b1d1d,0x2e5a2e,0xc9a227]));
  lbox(fr,La+0.4,0,D-1.4,La+2.4,1.0,D-0.3,0x1e1f22,true);lbox(fr,La+0.4,1.0,D-1.4,La+2.4,1.25,D-1.1,0x111111);lbox(fr,La+0.6,0,D-2.3,La+2.2,0.5,D-1.8,0x1e1f22);
  fWindow(fr,'back',0,0.4,4,2.6);fArt(fr,'right',sz,1.3,2.2,1.4);fArt(fr,'back',-4.5,1.3,1.6,1.2);fChandelier(fr,-1,sz-1,fr.ih);
  fPlant(fr,La+0.7,1.0,1.4);fPlant(fr,Lb-0.7,4.0,1.4);fPlant(fr,-4.3,D-0.8,1.2);
  addInteract(fr,0,2.4,'Villa',()=>villaInteract());addInteract(fr,Lb-1.9,D-1.6,'Uyu ve kaydet',()=>villaSleep());}
function clubProps(fr,rec){const {La,Lb,D}=fr;
  const cols=[0xff3fa4,0x3fd0ff,0xb15cff,0xffd23f,0x3fff8a];for(let x=-4;x<4;x+=1)for(let z=D*0.35;z<D*0.35+6;z+=1)lbox(fr,x+0.03,0.006,z+0.03,x+0.97,0.022,z+0.97,cols[(Math.floor(x)+Math.floor(z))%5+(((Math.floor(x)+Math.floor(z))%5)<0?5:0)]);
  lbox(fr,-2,0,D-2.2,2,1.1,D-1.2,0x111111,true);lbox(fr,-1.4,1.1,D-2.0,-0.4,1.2,D-1.5,0x2b2b2b);lbox(fr,0.4,1.1,D-2.0,1.4,1.2,D-1.5,0x2b2b2b);lbox(fr,-2.5,1.5,D-0.08,2.5,3.6,D-0.02,0x1a1a2e);for(let i=0;i<10;i++)lbox(fr,-2.3+i*0.48,1.7,D-0.1,-2.0+i*0.48,1.7+FRr(0.4,1.7),D-0.07,cols[i%5]);
  addClerk(fr,0,D-0.8,{skin:0x8d5524,shirt:0x111111,pants:0x111111,shoes:0x111111,hair:0x111111,cap:0xff3fa4});
  fCounter(fr,La+0.5,3,La+1.4,D-4,0x2b0f3a,0x3fd0ff);for(let z=3.4;z<D-4.3;z+=1)fChair(fr,La+1.9,z,'-x',0xb15cff);lbox(fr,La+0.05,1.3,3,La+0.3,2.6,D-4,0x1a1a2e);for(let z=3.2;z<D-4.2;z+=0.25)lbox(fr,La+0.3,1.4+((z*7)%3)*0.4,z,La+0.36,1.7+((z*7)%3)*0.4,z+0.12,FRp(cols));
  for(let r=0;r<3;r++){const z=3+r*3;fSofa(fr,Lb-2.2,z,Lb-0.3,z+1.6,'-x',0x6b1d4a);fTable(fr,Lb-3.0,z+0.8,0.8,0.8,0.5,0x111111);}
  for(let i=0;i<5;i++)lbox(fr,-4+i*2-0.15,fr.ih-0.35,D*0.35+3-0.15,-4+i*2+0.15,fr.ih-0.05,D*0.35+3+0.15,cols[i]);
  addInteract(fr,La+2.0,D-4.6,'Kulüp',()=>clubInteract());}
