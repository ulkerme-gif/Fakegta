'use strict';
// PALMERA VI — METRO VICE haritası: adalar, yollar ve köprüler "Metro Vice IV" (o) oyunundan alınmıştır.
// Atlas koordinatları (u,v) metreye çevrilir: x=(u-640)*1.5, z=(v-472)*1.5 (kuzey -z yönünde).
const MV_LAND=[
['mainland','456,37 474,27 492,30 511,18 538,16 556,20 576,11 596,14 623,12 641,18 674,13 696,19 716,13 739,17 758,11 785,18 806,11 829,16 855,8 878,14 903,11 922,16 943,11 963,20 979,16 1000,22 1026,13 1045,23 1067,16 1094,24 1115,17 1132,24 1150,19 1171,28 1194,24 1214,37 1237,39 1255,56 1268,81 1262,103 1271,126 1259,147 1238,154 1210,149 1188,155 1164,152 1148,167 1144,186 1154,206 1171,226 1191,249 1200,274 1219,292 1228,318 1242,340 1250,364 1265,387 1262,412 1253,431 1237,446 1229,467 1219,481 1215,507 1227,525 1235,549 1224,569 1228,589 1213,605 1218,627 1230,651 1238,676 1252,695 1254,720 1245,741 1228,753 1198,759 1179,749 1156,753 1133,742 1107,747 1084,735 1061,744 1046,761 1024,768 1001,780 982,779 960,791 932,796 905,791 876,797 855,785 828,786 811,772 790,766 772,753 753,746 731,734 717,718 718,697 729,682 735,662 749,651 764,634 788,628 805,617 834,614 854,602 883,602 894,587 917,582 951,584 979,573 1008,578 1022,567 1024,551 1015,530 1009,507 1014,481 1023,459 1020,439 999,434 979,438 956,431 935,433 917,422 894,426 876,413 857,403 852,384 858,362 849,344 857,323 855,301 867,280 862,258 868,237 857,215 861,194 855,176 861,158 849,153 843,168 846,187 837,202 842,222 833,242 840,263 828,281 833,302 827,323 833,347 823,365 828,382 815,399 794,408 770,406 749,415 725,409 701,417 674,408 652,416 629,413 607,421 578,414 559,421 535,416 512,421 489,410 466,409 449,395 437,378 423,367 424,348 413,331 416,310 406,293 413,271 406,252 412,232 409,212 423,192 421,173 431,154 429,136 444,125 458,109 483,105 493,92 485,81 467,75 469,62 455,55'],
['westwood','13,158 23,140 46,128 57,114 80,110 93,97 113,100 132,91 154,98 177,94 197,101 219,96 239,101 265,98 289,105 311,97 336,106 360,100 380,108 403,103 424,111 438,123 426,135 414,148 413,167 399,181 396,204 388,223 390,245 381,265 385,281 368,288 350,280 326,279 305,268 281,270 258,264 230,273 207,269 186,277 160,271 138,275 116,266 94,269 76,258 56,260 40,247 21,241 14,224 18,203 11,186'],
['docklands','13,337 26,324 28,307 47,300 62,286 82,292 97,279 122,283 145,276 165,287 187,280 208,289 231,283 250,289 269,287 290,300 315,298 335,308 351,321 362,337 356,356 366,371 357,389 345,401 324,402 305,414 295,432 282,441 289,460 282,475 295,496 294,518 306,536 301,551 284,561 272,579 250,584 240,599 218,600 199,590 173,597 148,591 124,598 98,588 78,590 58,578 30,579 19,564 19,540 10,528 16,508 10,484 18,463 12,444 15,424 10,405 17,387 12,368'],
['central-park-island','380,482 391,463 409,449 427,445 449,434 467,435 490,430 515,440 538,433 564,441 588,432 608,437 635,431 661,437 688,431 715,437 737,432 761,440 780,438 799,447 813,464 830,473 838,493 852,510 848,531 837,542 839,553 822,566 807,569 787,578 764,576 745,590 721,596 700,611 678,615 650,613 632,621 610,614 584,620 558,612 532,614 513,599 493,595 471,586 448,589 430,577 407,572 402,554 389,537 392,518 384,503'],
['airport','25,687 34,668 58,660 75,645 96,644 117,634 141,635 164,629 190,634 210,627 231,633 253,625 278,636 298,629 320,636 346,631 363,639 387,635 408,641 431,636 449,649 473,646 486,658 508,663 520,678 545,684 561,698 560,715 549,729 540,747 526,760 503,766 489,781 468,785 450,797 429,805 405,807 385,821 363,824 342,840 318,840 298,856 276,857 260,870 239,879 217,880 204,866 193,846 179,828 175,807 162,791 158,774 138,766 111,771 89,764 62,767 43,759 30,747 24,731 29,713'],
['blackrock-prison','496,854 508,842 515,823 528,816 534,799 552,795 566,782 585,785 600,774 621,779 639,770 658,777 676,773 690,784 710,786 720,800 738,806 744,823 756,832 759,850 769,866 758,880 759,897 741,904 730,914 707,911 692,924 677,919 658,930 639,922 619,930 604,922 583,927 569,917 548,918 538,902 520,900 513,884 501,877'],
['central-park-lake','548,549 557,538 575,535 588,539 601,531 621,533 642,526 659,531 679,528 692,535 710,532 721,541 727,554 715,565 700,566 688,579 668,580 652,586 632,581 616,587 598,580 579,583 568,572 554,565']];
const MV_ROADS=[
['Westwood Boulevard','avenue','38,231 48,169 71,137 103,119 170,117 239,120 308,117 364,126 391,147 377,190 368,228 353,249 284,247 223,252 147,253 88,249 38,231',1],
['Magnolia Avenue','avenue','49,190 114,185 175,184 234,184 295,181 376,185',0],
['Maple Street','street','95,123 90,161 88,249',0],
['Waverly Street','street','174,117 174,184',0],
['Cedar Lane','street','242,120 237,160 234,184 228,250',0],
['Garden Street','street','310,117 302,150 295,181 291,247',0],
['Oak Lane','street','56,156 117,156 174,154 239,154 301,151 387,157',0],
['Stadium Road','street','39,221 87,220',0],
['Stadium Road','street','229,213 294,213 370,209',0],
['Westwood Crossing','bridge','364,126 415,124 449,124 475,126',0],
['Harbor Viaduct','bridge','136,253 136,278 139,305',0],
['Hillcrest Road','scenic','475,126 510,111 530,82 522,60 553,42 601,50 632,41 674,48 700,72 730,79 765,66 795,44 832,45 851,66 880,83 909,74 934,57 964,66 997,91 1031,93 1064,74 1100,83 1135,105 1173,101 1203,84 1236,94',1],
['North Hills Parkway','avenue','475,126 515,137 564,139 603,131 659,130 713,134 766,128 812,125 854,113 899,111 936,98 975,99 1014,113 1061,118 1101,112 1156,121 1200,117 1236,94',1],
['Summit Drive','scenic','552,135 590,109 611,83 601,50',1],
['Observatory Rise','scenic','713,134 739,110 765,96 765,66',1],
['Beacon Way','scenic','899,111 911,91 934,57 938,36',1],
['Laurel Bend','scenic','1099,112 1114,92 1114,62 1140,48 1170,54 1178,72 1203,84',1],
['Crescent Lane','scenic','658,130 661,102 675,87 700,72',1],
['Canal Street','avenue','475,126 455,157 446,197 440,236 434,283 441,329 454,375 485,391 553,393 621,394 687,390 744,392 793,384 808,351 808,318 815,270 815,226 810,184 809,151 812,125',1],
['Civic Avenue','avenue','449,178 497,176 552,175 600,175 650,176 704,176 758,176 809,178',0],
['Exchange Street','street','444,218 492,218 549,218 598,218 650,218 706,218 757,218 815,219',0],
['Grand Avenue','avenue','437,264 489,264 549,264 598,264 650,264 705,264 758,264 815,264',0],
['Commerce Street','street','437,316 487,316 549,316 598,316 650,316 705,316 758,316 808,316',0],
['Metro Boulevard','avenue','446,358 488,358 549,357 598,354 650,349 704,349 758,352 808,354',0],
['Market Street','street','497,135 497,176 492,218 489,264 487,316 488,358 487,391',0],
['Pearl Street','street','551,138 552,175 549,218 549,264 549,316 549,357 553,393',0],
['Broad Street','street','602,132 600,175 598,218 598,264 598,316 598,354 601,394',0],
['Central Avenue','avenue','659,130 650,176 650,218 650,264 650,316 650,349 650,392',0],
['Liberty Street','street','713,134 704,176 706,218 705,264 705,316 704,349 704,390',0],
['Tower Street','street','766,128 758,176 757,218 758,264 758,316 758,352 758,390',0],
['Freight Bridge','bridge','341,361 388,361 425,358 448,358',0],
['Italia Bridge','bridge','808,354 838,355 866,355 892,354',0],
['Old Town Crossing','bridge','812,220 839,218 867,220 893,221',0],
['Park Avenue Bridge','bridge','551,392 547,419 540,440 532,456',0],
['Foundry Road','avenue','44,379 51,335 82,312 139,305 200,308 251,309 296,318 330,334 341,361 327,385 294,397 272,423 262,459 268,496 282,526 266,549',1],
['Iron Street','street','50,338 107,336 161,336 215,337 270,341 334,345',0],
['Mill Street','avenue','40,379 102,370 160,366 211,363 262,360 313,363 341,361',0],
['Railway Road','street','38,400 93,398 153,393 209,390 263,384 327,385',0],
['Pipeworks Lane','street','107,310 107,336 102,370 93,398',0],
['Rivet Street','street','160,306 161,336 160,366 153,393 142,425',0],
['Furnace Street','street','216,309 215,337 211,363 209,390 210,424',0],
['Steel Street','street','266,312 270,341 262,360 263,384 261,420',0],
['Dock Road','avenue','44,379 38,400 37,444 48,485 53,523 56,550 105,562 167,565 220,560 266,549',1],
['Cargo Way','avenue','38,429 88,427 142,425 210,424 266,420',0],
['Warehouse Row','street','43,467 97,461 147,461 206,463 262,460',0],
['Pier Road','street','52,511 99,511 146,510 207,510 274,510',0],
['Crane Lane','street','88,427 97,461 99,511 105,562',0],
['Anchor Street','street','142,425 147,461 146,510 167,565',0],
['Wharf Street','street','210,424 206,463 207,510 220,560',0],
['Docks–Park Bridge','bridge','270,488 313,480 345,477 385,480 413,491',1],
['Airport Causeway','bridge','266,549 283,571 296,602 295,630 304,656',1],
['Park Loop','scenic','413,491 424,469 457,457 496,453 532,456 578,451 622,449 666,453 705,450 753,457 788,471 808,496 809,520 788,542 754,557 729,578 690,596 651,600 610,601 568,595 528,582 495,571 461,574 430,559 413,531 413,491',1],
['Botanic Drive','scenic','424,469 447,487 473,501 517,499 562,482 608,475 648,477 680,491 712,499 751,495 789,478',1],
['Garden Walk','scenic','461,574 471,550 496,528 517,499 532,456',1],
['Lake Shore','scenic','495,571 519,550 542,529 572,516 613,511 649,507 686,511 722,518 754,536 754,557',1],
['Park Marina Bridge','bridge','808,496 849,484 892,476 940,475 995,477 1045,478',1],
['Terminal Bridge','bridge','430,559 415,581 409,608 399,630 399,651',1],
['Palm Channel Bridge','bridge','729,578 738,599 753,618 772,632 796,650',1],
['Old Town Ring','avenue','899,111 883,140 884,170 897,199 893,221 914,231 954,226 998,228 1041,225 1070,205 1082,175 1073,146 1061,118',1],
['Heritage Street','street','884,170 918,165 955,169 992,165 1031,169 1079,170',0],
['Church Lane','street','935,100 929,132 918,165 925,195 914,231',0],
['Clocktower Street','street','975,99 955,133 955,169 956,195 954,226',0],
['Corte Street','street','1014,113 997,138 992,165 1008,198 998,228',0],
['Bellevue Lane','street','888,142 929,132 955,133 997,138 1073,146',0],
['Lantern Lane','street','897,199 925,195 956,195 1008,198 1070,205',0],
['Atlantic Highway','avenue','1156,121 1127,151 1116,182 1119,215 1140,250 1155,284 1179,321 1193,363 1207,396 1200,421 1176,449 1160,480 1156,509 1166,542 1164,574 1151,603 1156,634 1175,660 1198,685 1208,713 1181,733',1],
['Coastal Boulevard','avenue','1070,205 1083,237 1083,274 1095,308 1106,342 1107,379 1091,412 1061,440 1045,478 1037,509 1042,544 1054,578 1036,603 1008,628 978,650 950,672 931,705 908,749',1],
['Via Roma','avenue','893,221 888,258 879,294 877,326 892,354 925,365 964,366 1001,375 1032,390 1061,415 1061,440',1],
['Via Venezia','street','888,258 928,259 967,258 1008,259 1050,261 1083,260',0],
['Via Napoli','street','879,294 929,294 968,296 1010,294 1056,295 1091,294',0],
['Via San Marco','street','877,326 925,328 968,330 1004,332 1055,333 1103,333',0],
['Marina Quay','street','892,354 909,380 937,402 971,406 1004,411 1034,423 1061,440',1],
['Olive Lane','street','914,231 928,259 929,294 925,328 925,365 937,402',0],
['Market Lane','street','954,226 967,258 968,296 968,330 964,366 971,406',0],
['Piazza Street','street','998,228 1008,259 1010,294 1004,332 1001,375 1004,411',0],
['Basilica Road','street','1041,225 1050,261 1056,295 1055,333 1032,390',0],
['Beach Access','street','1082,175 1116,182',0],
['Sunrise Street','street','1083,237 1111,242 1140,250',0],
['Seaglass Avenue','street','1093,301 1125,296 1155,284',0],
['Coral Street','street','1106,342 1141,336 1180,324',0],
['Hotel Drive','street','1107,379 1140,377 1195,370',0],
['Beachfront Road','street','1091,412 1137,415 1200,421',0],
['Ocean Court','street','1061,440 1111,452 1176,449',0],
['Ocean Mall','street','1045,478 1104,482 1160,480',0],
['Boardwalk Way','street','1041,538 1104,535 1166,542',0],
['Surf Street','street','1054,578 1107,587 1164,574',0],
['Beach Road','scenic','1111,242 1131,269 1125,296 1141,336 1140,377 1137,415 1111,452 1104,482 1107,508 1104,535 1107,587',1],
['Palm Heights Drive','avenue','796,650 835,637 872,630 911,620 950,609 989,601 1036,603 1080,608 1117,619 1156,634',1],
['Yacht Club Drive','scenic','796,650 772,674 760,707 775,732 807,745 836,758 871,761 908,749 951,744 985,743 1013,725 1054,710 1094,708 1138,716 1181,733',1],
['Estate Avenue','street','772,674 815,677 860,672 909,665 950,672 1000,675 1042,679 1087,677 1136,667 1175,660',1],
['Bay Street','street','835,637 836,655 815,677 809,711 807,745',1],
['Palm Vista','street','911,620 889,644 860,672 858,715 871,761',1],
['Grove Street','street','1008,628 1011,651 1000,675 1013,725',1],
['Regatta Road','street','1080,608 1064,640 1042,679 1054,710',1],
['Lagoon Lane','street','1117,619 1118,645 1136,667 1138,716',1],
['Silver Quay','street','775,732 809,711 858,715 931,705 1002,706 1054,710',0],
['Airport–Palm Tollway','bridge','516,689 553,678 591,670 632,671 667,679 711,688 749,684 772,674',1],
['Airport Express','avenue','72,675 117,657 166,653 216,652 262,653 304,656 348,655 399,651 447,662 488,672 516,689 514,715 492,735 462,749 427,761',1],
['Terminal Avenue','avenue','72,675 57,698 64,720 97,737 140,735 186,726 232,712 276,700 320,692 359,687 398,684 442,690 479,702 514,715',1],
['Hangar Road','street','97,737 110,713 117,691 117,657',1],
['Airfreight Street','street','216,652 211,674 205,697 186,726',1],
['Arrivals Drive','street','304,656 304,672 320,692 348,708 384,714 416,709 442,690 447,662',1],
['Service Loop','street','186,726 191,756 207,786 224,798 249,788 282,777 318,763 355,748 383,737 410,743 427,761',1],
['Blackrock Causeway','bridge','760,707 744,728 717,746 691,759 667,776 649,798 635,810',1],
['Blackrock Ring','street','635,810 669,811 700,824 718,847 717,870 695,886 663,892 628,889 595,897 560,886 542,866 547,842 568,822 601,815 635,810',1],
['Blackrock Gate','lane','635,810 635,828 633,847',0]];
// ================= METRO VICE: harita mantığı =================
const MK=1.5;                                   // 1 atlas birimi = 1,5 m
const A2W=(u,v)=>({x:(u-640)*MK,z:(v-472)*MK}); // kuzey = -z (doğu sağda)
const W2A=(x,z)=>({u:x/MK+640,v:z/MK+472});
const MAPB={x0:-960,x1:960,z0:-708,z1:710};    // atlas sınırları (1280 x 945)
const SW_W=3.4, SW_BRIDGE=2.2;                  // kaldırım genişliği
const RKIND={avenue:{hw:8,lane:3.8,park:6.6},street:{hw:5.8,lane:2.7,park:4.6},scenic:{hw:6,lane:2.8,park:4.8},bridge:{hw:7.6,lane:3.6,park:0},lane:{hw:4.4,lane:2.1,park:0}};
// ---- pist (atlastaki çapraz pist, kalkış için uzatıldı)
const RWY=(()=>{const a=A2W(162,885),b=A2W(546,741),dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
  return {ax:a.x,az:a.z,bx:b.x,bz:b.z,cx:(a.x+b.x)/2,cz:(a.z+b.z)/2,dx:dx/len,dz:dz/len,len,hw:22.5,h:Math.atan2(dx/len,dz/len)};})();
function inRunway(x,z,m=0){const px=x-RWY.cx,pz=z-RWY.cz,al=px*RWY.dx+pz*RWY.dz,lat=-px*RWY.dz+pz*RWY.dx;return Math.abs(al)<RWY.len/2+m&&Math.abs(lat)<RWY.hw+m;}
const MV=(()=>{
  const pairs=t=>t.trim().split(/\s+/).map(p=>p.split(',').map(Number));
  const toPts=t=>pairs(t).map(([u,v])=>A2W(u,v));
  const poly=(id,pts)=>{const xs=pts.map(p=>p.x),zs=pts.map(p=>p.z);return{id,points:pts,bounds:{minX:Math.min(...xs),maxX:Math.max(...xs),minZ:Math.min(...zs),maxZ:Math.max(...zs)}};};
  const land=[],water=[];
  for(const [id,c] of MV_LAND){(id.includes('lake')?water:land).push(poly(id,toPts(c)));}
  // pist platformu (doldurma arazi): pistin çevresi
  {const m=30,e=40,R=RWY,ux=R.dx,uz=R.dz,nx=-uz,nz=ux,L=R.len/2+e,W=R.hw+m;
   land.push(poly('runway',[[-L,-W],[L,-W],[L,W],[-L,W]].map(([a,b])=>({x:R.cx+ux*a+nx*b,z:R.cz+uz*a+nz*b}))));}
  function contains(s,x,z){const b=s.bounds;if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return false;let ins=false;const P=s.points;
    for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],c=P[j];if((a.z>z)!==(c.z>z)&&x<(c.x-a.x)*(z-a.z)/(c.z-a.z)+a.x)ins=!ins;}return ins;}
  const isLandPoly=(x,z)=>land.some(s=>contains(s,x,z))&&!water.some(s=>contains(s,x,z));
  // ---- yollar
  function smooth(points,stepU){const res=[points[0]];
    for(let i=0;i<points.length-1;i++){const a=points[Math.max(i-1,0)],b=points[i],c=points[i+1],d=points[Math.min(i+2,points.length-1)];
      const steps=Math.max(1,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/stepU));
      for(let j=1;j<=steps;j++){const t=j/steps,t2=t*t,t3=t2*t;res.push([0,1].map(k=>(2*b[k]+(-a[k]+c[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(-a[k]+3*b[k]-3*c[k]+d[k])*t3)/2));}}
    return res;}
  const guide=[],lines=[];
  for(const [name,kind,coords,curved] of MV_ROADS){const raw=pairs(coords),line=curved?smooth(raw,9):raw;const P=line.map(([u,v])=>A2W(u,v));lines.push({name,kind,pts:P});
    for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if(Math.hypot(a.x-b.x,a.z-b.z)<0.05)continue;guide.push({a,b,name,kind,cuts:[0,1]});}}
  const cross=(ax,az,bx,bz)=>ax*bz-az*bx;
  for(let i=0;i<guide.length;i++){const s=guide[i],dx=s.b.x-s.a.x,dz=s.b.z-s.a.z;
    for(let j=i+1;j<guide.length;j++){const r=guide[j],rx=r.b.x-r.a.x,rz=r.b.z-r.a.z;
      if(Math.max(s.a.x,s.b.x)+.03<Math.min(r.a.x,r.b.x)||Math.max(r.a.x,r.b.x)+.03<Math.min(s.a.x,s.b.x)||Math.max(s.a.z,s.b.z)+.03<Math.min(r.a.z,r.b.z)||Math.max(r.a.z,r.b.z)+.03<Math.min(s.a.z,s.b.z))continue;
      const den=cross(dx,dz,rx,rz);if(Math.abs(den)<1e-9)continue;const qx=r.a.x-s.a.x,qz=r.a.z-s.a.z,t=cross(qx,qz,rx,rz)/den,u=cross(qx,qz,dx,dz)/den;
      if(t>=-1e-5&&t<=1+1e-5&&u>=-1e-5&&u<=1+1e-5){s.cuts.push(Math.min(1,Math.max(0,t)));r.cuts.push(Math.min(1,Math.max(0,u)));}}}
  const ends=[];for(const g of guide)ends.push(g.a,g.b);
  for(const g of guide)for(const p of ends){const dx=g.b.x-g.a.x,dz=g.b.z-g.a.z,t=((p.x-g.a.x)*dx+(p.z-g.a.z)*dz)/(dx*dx+dz*dz);if(t>.001&&t<.999&&Math.hypot(p.x-g.a.x-t*dx,p.z-g.a.z-t*dz)<3.4)g.cuts.push(t);}
  const nodes=[],roads=[],ncells=new Map(),ekeys=new Set();const key=(a,b)=>a+','+b;
  function node(x,z){const i=Math.floor(x/4),j=Math.floor(z/4);
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){const bk=ncells.get(key(u,v));if(!bk)continue;for(const n of bk)if(Math.hypot(n.x-x,n.z-z)<3.4)return n;}
    const e={id:nodes.length,x,z,edges:[]};nodes.push(e);const id=key(i,j);if(!ncells.has(id))ncells.set(id,[]);ncells.get(id).push(e);return e;}
  for(const g of guide){const cuts=g.cuts.sort((a,b)=>a-b),dx=g.b.x-g.a.x,dz=g.b.z-g.a.z;let a=node(g.a.x,g.a.z);
    for(let i=1;i<cuts.length;i++){const t=cuts[i],b=node(g.a.x+t*dx,g.a.z+t*dz);if(a.id===b.id)continue;const h=key(Math.min(a.id,b.id),Math.max(a.id,b.id));
      if(!ekeys.has(h)){ekeys.add(h);const K=RKIND[g.kind],len=Math.hypot(b.x-a.x,b.z-a.z);
        const r={id:roads.length,a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,hw:K.hw,lane:K.lane,park:K.park,name:g.name,kind:g.kind,bridge:g.kind==='bridge',sw:g.kind==='bridge'?SW_BRIDGE:SW_W};
        roads.push(r);a.edges.push(r);b.edges.push(r);}a=b;}}
  // ---- uzamsal dizin
  const BS=32,cells=new Map();
  for(const s of roads){const m=s.hw+s.sw+8;
    for(let i=Math.floor((Math.min(s.a.x,s.b.x)-m)/BS);i<=Math.floor((Math.max(s.a.x,s.b.x)+m)/BS);i++)for(let j=Math.floor((Math.min(s.a.z,s.b.z)-m)/BS);j<=Math.floor((Math.max(s.a.z,s.b.z)+m)/BS);j++){const id=i*10007+j;let c=cells.get(id);if(!c){c=[];cells.set(id,c);}c.push(s);}}
  const EMPTY=[];const local=(x,z)=>cells.get(Math.floor(x/BS)*10007+Math.floor(z/BS))||EMPTY;
  function proj(s,x,z){const t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/s.len,0,1),px=s.a.x+t*s.len*s.dx,pz=s.a.z+t*s.len*s.dz;return{x:px,z:pz,t,segment:s,distance:Math.hypot(x-px,z-pz)};}
  function segDist(s,x,z){const t=clamp(((x-s.a.x)*s.dx+(z-s.a.z)*s.dz),0,s.len);const px=s.a.x+t*s.dx,pz=s.a.z+t*s.dz;return Math.hypot(x-px,z-pz);}
  function nearestRoad(x,z,filter){let best=null;const visit=list=>{for(const s of list){if(filter&&!filter(s))continue;const p=proj(s,x,z);if(!best||p.distance<best.distance)best=p;}};
    visit(local(x,z));if(!best||best.distance>12)visit(roads);return best;}
  // en yakın yol kenarına mesafe (negatif = yolun üstünde)
  const EI={e:1e9,s:null};
  function edgeInfo(x,z){let e=1e9,best=null;const L=local(x,z);for(let i=0;i<L.length;i++){const s=L[i],d=segDist(s,x,z)-s.hw;if(d<e){e=d;best=s;}}EI.e=e;EI.s=best;return EI;}
  function onRoad(x,z,margin=0){const L=local(x,z);for(let i=0;i<L.length;i++){const s=L[i];if(segDist(s,x,z)<=s.hw+margin)return true;}return false;}
  // ---- A* rota
  const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
  function route(from,to){if(!from||!to)return[];const first=nearestRoad(from.x,from.z),last=nearestRoad(to.x,to.z);let path=[];
    if(first.segment!==last.segment){const n=nodes.length,cost=new Float64Array(n).fill(Infinity),par=new Int32Array(n).fill(-1),closed=new Uint8Array(n),heap=[];
      const push=(id)=>{heap.push({id,f:cost[id]+dist(nodes[id],last)});heap.sort((a,b)=>b.f-a.f);};
      for(const s of [first.segment.a,first.segment.b]){cost[s.id]=dist(first,s);push(s.id);}let goal=-1;
      while(heap.length){const {id}=heap.pop();if(closed[id])continue;closed[id]=1;const cur=nodes[id];if(cur===last.segment.a||cur===last.segment.b){goal=id;break;}
        for(const e of cur.edges){const nx=e.a===cur?e.b:e.a,g=cost[id]+e.len;if(!closed[nx.id]&&g<cost[nx.id]){cost[nx.id]=g;par[nx.id]=id;push(nx.id);}}}
      if(goal===-1)return[];for(let id=goal;id!==-1;id=par[id])path.push(nodes[id]);path.reverse();}
    const out=[];for(const p of [from,first,...path,last,to])if(!out.length||dist(p,out[out.length-1])>.05)out.push({x:p.x,z:p.z});return out;}
  // ---- semtler (Metro Vice IV kuralları)
  const N=(id,name,tr,u,v,style)=>({id,name,tr,...A2W(u,v),style});
  const districts=[N('westwood','Westwood','Westwood',226,159,'residential'),N('north-hills','North Hills','Kuzey Tepeleri',734,66,'hills'),N('old-town','Old Town','Eski Şehir',966,153,'oldtown'),
    N('downtown','Downtown','Downtown',649,244,'downtown'),N('little-italy','Little Italy','Little Italy',997,275,'italy'),N('industrial','Industrial District','Sanayi Bölgesi',123,362,'industrial'),
    N('south-docks','South Docks','Güney Rıhtımı',151,499,'docks'),N('central-park','Central Park Island','Merkez Park Adası',662,480,'park'),N('vice-beach','Vice Beach','Vice Beach',1178,374,'beach'),
    N('ocean-drive','Ocean Drive','Ocean Drive',1134,520,'deco'),N('palm-heights','Palm Heights','Palm Heights',1046,688,'estate'),N('airport','Metro International Airport','Metro Havalimanı',202,685,'airport'),
    N('blackrock','Blackrock Prison','Blackrock Cezaevi',632,848,'prison')];
  const LI=id=>land.find(l=>l.id===id);
  function districtAt(x,z){
    if(contains(LI('westwood'),x,z))return districts[0];
    if(contains(LI('docklands'),x,z))return W2A(x,z).v<412?districts[5]:districts[6];
    if(contains(LI('central-park-island'),x,z))return districts[7];
    if(contains(LI('airport'),x,z)||contains(LI('runway'),x,z))return districts[11];
    if(contains(LI('blackrock-prison'),x,z))return districts[12];
    const {u,v}=W2A(x,z);
    // atlas bantları yalnızca anakarada geçerli; köprü ve suda en yakın semt
    if(contains(LI('mainland'),x,z)){if(v<127)return districts[1];if(v>594)return districts[10];if(v>434)return districts[9];if(u>1074)return districts[8];if(u>850)return v<237?districts[2]:districts[4];return districts[3];}
    let pick=districts[3],bd=1e9;for(const d of districts){const e=dist(d,{x,z});if(e<bd){bd=e;pick=d;}}return pick;}
  const landmarks=[
    ['marina','Marina','marina',962,415],['safehouse','Westwood Safehouse','safehouse',236,213],['armory','Metro Armory','armory',1071,346],['police-hq','Police HQ','police',694,309],
    ['central-bank','Central Bank','bank',495,295],['union-bank','Union Bank','bank',804,299],['diamond-bank','Diamond Bank','bank',943,392],['airport-terminal','Metro Terminal','airport',319,709],
    ['ocean-drive','Ocean Drive Promenade','plaza',1131,526],['prison-gate','Blackrock Gate','prison',635,809],['park-lake','Park Lake','park',662,549],['dock-cranes','Container Port','port',159,554],
    ['hills-beacon','North Hills Beacon','lighthouse',936,39],['stadium','Westwood Stadium','stadium',149,224],['central-hospital','Metro Hospital','hospital',650,195],
    ['beach-hospital','Beach Hospital','hospital',1092,420],['airport-hospital','Airport Clinic','hospital',460,693],['docks-depot','Freight Yard','rail',103,435],['docks-armory','Dockside Armory','armory',242,421],
    ['old-town-house','Old Town Safehouse','safehouse',1040,197],['palm-house','Palm Heights Estate','villa',907,685],['palm-marina','Palm Heights Marina','marina',1110,724],['italy-plaza','Piazza Fontana','plaza',1004,333]
  ].map(([id,name,kind,u,v])=>({id,name,kind,...A2W(u,v)}));
  const LM={};for(const l of landmarks)LM[l.id]=l;
  return {land,water,roads,nodes,lines,districts,landmarks,LM,contains,isLandPoly,nearestRoad,edgeInfo,onRoad,route,districtAt,local,proj,segDist,dist};
})();
// ---- kıyı uzaklık alanı (SDF): + denizde (karaya uzaklık), − karada (denize uzaklık)
const SDF=(()=>{
  const R=2,X0=MAPB.x0-60,Z0=MAPB.z0-60,W=Math.ceil((MAPB.x1-MAPB.x0+120)/R),H=Math.ceil((MAPB.z1-MAPB.z0+120)/R);
  const mask=new Uint8Array(W*H);
  const fillPoly=(pts,val)=>{let zmin=1e9,zmax=-1e9;for(const p of pts){zmin=Math.min(zmin,p.z);zmax=Math.max(zmax,p.z);}
    const j0=Math.max(0,Math.floor((zmin-Z0)/R)),j1=Math.min(H-1,Math.ceil((zmax-Z0)/R));const xs=[];
    for(let j=j0;j<=j1;j++){const z=Z0+(j+0.5)*R;xs.length=0;for(let i=0,k=pts.length-1;i<pts.length;k=i++){const a=pts[i],c=pts[k];if((a.z>z)!==(c.z>z))xs.push(a.x+(z-a.z)*(c.x-a.x)/(c.z-a.z));}
      xs.sort((a,b)=>a-b);for(let q=0;q+1<xs.length;q+=2){const i0=Math.max(0,Math.ceil((xs[q]-X0)/R-0.5)),i1=Math.min(W-1,Math.floor((xs[q+1]-X0)/R-0.5));for(let i=i0;i<=i1;i++)mask[j*W+i]=val;}}};
  for(const l of MV.land)fillPoly(l.points,1);for(const w of MV.water)fillPoly(w.points,0);
  for(const s of MV.roads){const m=s.hw+s.sw*(s.bridge?1:0.5);const i0=Math.max(0,Math.floor((Math.min(s.a.x,s.b.x)-m-X0)/R)),i1=Math.min(W-1,Math.ceil((Math.max(s.a.x,s.b.x)+m-X0)/R)),j0=Math.max(0,Math.floor((Math.min(s.a.z,s.b.z)-m-Z0)/R)),j1=Math.min(H-1,Math.ceil((Math.max(s.a.z,s.b.z)+m-Z0)/R));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(MV.segDist(s,X0+(i+0.5)*R,Z0+(j+0.5)*R)<=m)mask[j*W+i]=1;}}
  const EXTRA=[];
  function addRect(x0,z0,x1,z1){EXTRA.push([x0,z0,x1,z1]);for(let j=Math.max(0,Math.floor((z0-Z0)/R));j<=Math.min(H-1,Math.ceil((z1-Z0)/R));j++)for(let i=Math.max(0,Math.floor((x0-X0)/R));i<=Math.min(W-1,Math.ceil((x1-X0)/R));i++){const x=X0+(i+0.5)*R,z=Z0+(j+0.5)*R;if(x>=x0&&x<=x1&&z>=z0&&z<=z1)mask[j*W+i]=1;}}
  const d=new Float32Array(W*H);
  function compute(){
    // iki geçişli chamfer mesafesi, her iki sınıf için
    const INF=1e9,a=1,b=Math.SQRT2;
    const run=(inside)=>{const f=new Float32Array(W*H);for(let k=0;k<W*H;k++)f[k]=(mask[k]===inside)?INF:0;
      for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;let v=f[k];if(v===0)continue;if(i>0)v=Math.min(v,f[k-1]+a);if(j>0){v=Math.min(v,f[k-W]+a);if(i>0)v=Math.min(v,f[k-W-1]+b);if(i<W-1)v=Math.min(v,f[k-W+1]+b);}f[k]=v;}
      for(let j=H-1;j>=0;j--)for(let i=W-1;i>=0;i--){const k=j*W+i;let v=f[k];if(v===0)continue;if(i<W-1)v=Math.min(v,f[k+1]+a);if(j<H-1){v=Math.min(v,f[k+W]+a);if(i<W-1)v=Math.min(v,f[k+W+1]+b);if(i>0)v=Math.min(v,f[k+W-1]+b);}f[k]=v;}
      return f;};
    const wat=run(0),lnd=run(1);// wat: su hücrelerinde karaya mesafe; lnd: kara hücrelerinde suya mesafe
    for(let k=0;k<W*H;k++)d[k]=mask[k]?-(lnd[k]-0.5)*R:(wat[k]-0.5)*R;
  }
  compute();
  function at(x,z){const fx=(x-X0)/R-0.5,fz=(z-Z0)/R-0.5;if(fx<0||fz<0||fx>=W-1||fz>=H-1)return 80;const i=Math.floor(fx),j=Math.floor(fz),u=fx-i,v=fz-j,k=j*W+i;
    return (d[k]*(1-u)+d[k+1]*u)*(1-v)+(d[k+W]*(1-u)+d[k+W+1]*u)*v;}
  return {R,X0,Z0,W,H,mask,d,at,addRect,compute,EXTRA};
})();
// ---- Kuzey Tepeleri yükseltisi
const HILLS=[{u:936,v:42,r:95,h:20},{u:610,v:56,r:110,h:14},{u:770,v:70,r:90,h:10},{u:1120,v:70,r:90,h:12}];
function hillN(x,z){const {u,v}=W2A(x,z);if(v>128||u<445||u>1275)return 0;
  const base=clamp((128-v)/58,0,1),bm=base*base*(3-2*base);if(bm<=0)return 0;
  let h=9;for(const k of HILLS){const dd=((u-k.u)**2+(v-k.v)**2)/(k.r*k.r);if(dd<4)h+=k.h*Math.exp(-dd*1.6);}
  h+=2.2*Math.sin(u*0.031+1.2)*Math.sin(v*0.05);
  const s=SDF.at(x,z),cf=clamp(-s/34,0,1);return h*bm*cf*cf*(3-2*cf);}
// Tepelerde yol yüzeyi: her yolun kesiti düzdür (yükseklik orta çizgiden), yan yana/üst üste binen yollar ağırlıkla karışır,
// yol bandının dışında doğal tepeye yumuşakça bağlanır (yarma/dolgu). Yol, kaldırım ve arazi aynı yüzeyi kullanır.
function hillY(x,z){const v=z/MK+472,u=x/MK+640;if(v>134||u<438||u>1282)return 0;
  const L=MV.local(x,z);let ws=0,hs=0,emin=1e9,band=0;
  for(let i=0;i<L.length;i++){const sg=L[i],t=clamp((x-sg.a.x)*sg.dx+(z-sg.a.z)*sg.dz,0,sg.len),px=sg.a.x+sg.dx*t,pz=sg.a.z+sg.dz*t,e=Math.hypot(x-px,z-pz)-sg.hw,B=sg.sw+2.5;
    if(e>B+13)continue;const w=(B+13-e)**4,rh=hillN(px,pz);ws+=w;hs+=w*rh;if(e-B<emin){emin=e-B;}}
  if(ws<=0)return hillN(x,z);const rh=hs/ws;if(emin<=0)return rh;const k=clamp(emin/13,0,1);return lerp(rh,hillN(x,z),k*k*(3-2*k));}
// ---- plaj bölgeleri (doğu kıyısı ve Palm Heights)
function beachK(x,z){const {u,v}=W2A(x,z);if(u>1105&&v>150&&v<770)return 1;if(u>960&&v>735&&v<790)return clamp((u-960)/40,0,1);return 0;}
// ---- zemin yüksekliği
const PIER={x0:0,x1:0,z0:0,z1:0,y:0.85,ry:0,on:false};
function pierY(x){return x<PIER.x0+10?lerp(PIER.ry,PIER.y,clamp((x-PIER.x0)/10,0,1)):PIER.y;}
function onPier(x,z){return PIER.on&&x>PIER.x0&&x<PIER.x1&&z>PIER.z0&&z<PIER.z1;}
function terrainY(x,z){const s=SDF.at(x,z),bk=beachK(x,z);
  if(s<=0){let y=hillY(x,z);if(bk>0){const B=24;if(s>-B)y=lerp(y,-0.62+(-s/B)*0.62,bk);}else if(s>-1.6)y=lerp(-0.9,y,clamp(-s/1.6,0,1));return y;}
  const deep=bk>0?-0.62-s*0.085:-2.6-s*0.06;return Math.max(-7,deep);}
const FLOORS=[];const FLOOR_GRID=new Map();
function addFloor(x0,z0,x1,z1,y){const f={x0,z0,x1,z1,y};FLOORS.push(f);for(let i=Math.floor(x0/32);i<=Math.floor(x1/32);i++)for(let j=Math.floor(z0/32);j<=Math.floor(z1/32);j++){const k=i*10007+j;let a=FLOOR_GRID.get(k);if(!a){a=[];FLOOR_GRID.set(k,a);}a.push(f);}}
function floorAt(x,z){const a=FLOOR_GRID.get(Math.floor(x/32)*10007+Math.floor(z/32));if(!a)return null;for(const f of a)if(x>=f.x0&&x<=f.x1&&z>=f.z0&&z<=f.z1)return f;return null;}
function groundY(x,z){
  if(onPier(x,z))return pierY(x);
  const ei=MV.edgeInfo(x,z),e=ei.e,s=ei.s,h=s?hillY(x,z):0;
  if(e<=0)return h;
  const f=floorAt(x,z);if(f)return f.y;
  if(s&&e<=s.sw&&(s.bridge||SDF.at(x,z)<0.5))return h+0.25;
  return terrainY(x,z);}
function isWater(x,z){return SDF.at(x,z)>0.6&&!onPier(x,z);}
const WATER_Y=-0.45;
// ---- dünya sınırı: su ve harita dışı (zeminde yürüyen/süren her şey)
function walkOK(x,z,lim){const s=SDF.at(x,z);if(s<-1.2)return true;if(onPier(x,z))return true;if(s>=lim)return false;
  const ei=MV.edgeInfo(x,z);if(ei.s&&ei.s.bridge&&ei.e>0&&s>-3)return ei.e<ei.s.sw-0.6;return true;}
function nearestWalk(x,z){for(let k=0;k<40;k++){const s=SDF.at(x,z);if(s<-1.5)break;const e=1.5,gx=SDF.at(x+e,z)-SDF.at(x-e,z),gz=SDF.at(x,z+e)-SDF.at(x,z-e),l=Math.hypot(gx,gz)||1;const st=Math.max(1,s+2);x-=gx/l*st;z-=gz/l*st;}return{x,z};}
// lim: suya ne kadar girilebilir (+ metre denize doğru); arabalar için negatif (kıyıdan uzak durur)
function clampBounds(o,air,lim=0.3){
  o.x=clamp(o.x,MAPB.x0-40,MAPB.x1+40);o.z=clamp(o.z,MAPB.z0-40,MAPB.z1+40);if(air)return;
  if(walkOK(o.x,o.z,lim)){o._bx=o.x;o._bz=o.z;return;}
  if(o._bx===undefined||Math.hypot(o.x-o._bx,o.z-o._bz)>30){const p=nearestWalk(o.x,o.z);o.x=p.x;o.z=p.z;o._bx=o.x;o._bz=o.z;return;}
  if(walkOK(o._bx,o.z,lim))o.x=o._bx;else if(walkOK(o.x,o._bz,lim))o.z=o._bz;else{o.x=o._bx;o.z=o._bz;}}
const headingFor=(dx,dz)=>Math.atan2(dx,dz);
// ---- yol üstü noktalar
function segPoint(s,t,off){const x=s.a.x+s.dx*s.len*t,z=s.a.z+s.dz*s.len*t;return{x:x-s.dz*off,z:z+s.dx*off};}// off>0: a→b yönünün sağı
function roadSpotAt(x,z,side,kind){const p=MV.nearestRoad(x,z);const s=p.segment;let t=p.t;if(s.len>14)t=clamp(t,7/s.len,1-7/s.len);
  const lat=(x-s.a.x)*(-s.dz)+(z-s.a.z)*s.dx;const sd=side||(lat>=0?1:-1);const off=kind==='walk'?s.hw+s.sw*0.5:kind==='park'?(s.park||s.lane):kind==='lane'?s.lane:0;
  // kavşağın içine düşmesin: parçanın ortasına doğru kaydır
  const okAt=(q)=>{const L=MV.local(q.x,q.z);for(const o of L){if(o===s)continue;if(MV.segDist(o,q.x,q.z)<o.hw+(kind==='walk'?0.3:1.5))return false;}return true;};
  let q=segPoint(s,t,sd*off);for(let k=1;k<12&&!okAt(q);k++){const tt=t+(0.5-t)*k/11;q=segPoint(s,tt,sd*off);}
  const dir=sd;const h=Math.atan2(s.dx*dir,s.dz*dir);return{x:q.x,z:q.z,h,face:Math.atan2(sd*s.dz,-sd*s.dx),seg:s,t,dir,side:sd};}
function sidewalkNear(x,z){return roadSpotAt(x,z,0,'walk');}
// ================= ŞEHİR PLANI: binaların, ağaçların ve sokak eşyalarının yerleşimi =================
const PLAN=(()=>{
  const rnd=mulberry32(60606);const RR=(a,b)=>a+(b-a)*rnd();const RP=a=>a[Math.floor(rnd()*a.length)];
  const lots=[],trees=[],palms=[],lamps=[],tlights=[],benches=[],bins=[],hydrants=[],busstops=[],bushes=[],reserved=[];
  // ---- doluluk ızgarası (yerleştirilen dikdörtgenler)
  const OG=24,occ=new Map();
  const occAdd=r=>{for(let i=Math.floor(r.x0/OG);i<=Math.floor(r.x1/OG);i++)for(let j=Math.floor(r.z0/OG);j<=Math.floor(r.z1/OG);j++){const k=i*10007+j;let a=occ.get(k);if(!a){a=[];occ.set(k,a);}a.push(r);}};
  const overlaps=(r,g)=>{for(let i=Math.floor((r.x0-g)/OG);i<=Math.floor((r.x1+g)/OG);i++)for(let j=Math.floor((r.z0-g)/OG);j<=Math.floor((r.z1+g)/OG);j++){const a=occ.get(i*10007+j);if(!a)continue;
      for(const o of a)if(r.x0-g<o.x1&&r.x1+g>o.x0&&r.z0-g<o.z1&&r.z1+g>o.z0)return true;}return false;};
  function reserve(x0,z0,x1,z1,tag){const r={x0,z0,x1,z1,tag:tag||'res'};reserved.push(r);occAdd(r);return r;}
  // ---- yol mesafesi kontrolü
  function segRect(s,r){// parça ile dikdörtgen arası mesafe
    const ax=s.a.x,az=s.a.z,bx=s.b.x,bz=s.b.z;
    const inR=(x,z)=>x>=r.x0&&x<=r.x1&&z>=r.z0&&z<=r.z1;if(inR(ax,az)||inR(bx,bz))return 0;
    const segInt=(cx,cz,dx2,dz2)=>{const d1x=bx-ax,d1z=bz-az,d2x=dx2-cx,d2z=dz2-cz,den=d1x*d2z-d1z*d2x;if(Math.abs(den)<1e-9)return false;const t=((cx-ax)*d2z-(cz-az)*d2x)/den,u=((cx-ax)*d1z-(cz-az)*d1x)/den;return t>=0&&t<=1&&u>=0&&u<=1;};
    if(segInt(r.x0,r.z0,r.x1,r.z0)||segInt(r.x1,r.z0,r.x1,r.z1)||segInt(r.x1,r.z1,r.x0,r.z1)||segInt(r.x0,r.z1,r.x0,r.z0))return 0;
    const pr=(x,z)=>{const dx=clamp(x,r.x0,r.x1)-x,dz=clamp(z,r.z0,r.z1)-z;return Math.hypot(dx,dz);};
    let d=Math.min(pr(ax,az),pr(bx,bz));for(const [x,z] of [[r.x0,r.z0],[r.x1,r.z0],[r.x0,r.z1],[r.x1,r.z1]])d=Math.min(d,MV.segDist(s,x,z));return d;}
  function roadClear(r,clr){const seen=new Set();
    for(let i=Math.floor((r.x0-24)/32);i<=Math.floor((r.x1+24)/32);i++)for(let j=Math.floor((r.z0-24)/32);j<=Math.floor((r.z1+24)/32);j++){const L=MV.local(i*32+1,j*32+1);
      for(const s of L){if(seen.has(s))continue;seen.add(s);if(segRect(s,r)<s.hw+s.sw+clr)return false;}}return true;}
  function onLand(r,m){const st=8;for(let x=r.x0;x<=r.x1+0.01;x+=Math.max(1,Math.min(st,(r.x1-r.x0)/2)))for(let z=r.z0;z<=r.z1+0.01;z+=Math.max(1,Math.min(st,(r.z1-r.z0)/2))){if(SDF.at(Math.min(x,r.x1),Math.min(z,r.z1))>-m)return false;}return true;}
  // ---- semt stilleri
  const ST={
    downtown:{w:[20,34],d:[20,32],set:0.4,gap:2.2,infill:true},
    italy:{w:[12,20],d:[12,18],set:0.2,gap:0.8,infill:true},
    oldtown:{w:[11,18],d:[11,16],set:0.2,gap:0.8,infill:true},
    beach:{w:[16,28],d:[16,24],set:1.2,gap:3,infill:true},
    deco:{w:[14,24],d:[14,20],set:1,gap:2.4,infill:true},
    residential:{w:[10,13],d:[9,12],set:4,gap:5,infill:false},
    hills:{w:[13,18],d:[11,15],set:6,gap:12,infill:false},
    estate:{w:[14,20],d:[12,16],set:6,gap:10,infill:false},
    industrial:{w:[22,40],d:[18,30],set:3,gap:5,infill:true},
    docks:{w:[24,44],d:[16,26],set:3,gap:6,infill:true},
  };
  function styleAt(x,z){return MV.districtAt(x,z).style;}
  function heightFor(st,x,z){const {u,v}=W2A(x,z);
    switch(st){
      case 'downtown':{const c=1-clamp(Math.hypot(u-655,v-258)/190,0,1);return RR(26+c*40,48+c*85);}
      case 'beach':return rnd()<0.25?RR(28,46):RR(12,24);
      case 'deco':return RR(9,22);
      case 'italy':return RR(10,19);case 'oldtown':return RR(8,15);
      case 'industrial':case 'docks':return RR(7,13);
      default:return RR(3.6,7);}}
  function kindFor(st){switch(st){case 'downtown':return 'office';case 'industrial':case 'docks':return 'ind';case 'residential':case 'hills':case 'estate':return 'house';default:return 'stucco';}}
  function pushLot(r,st,front,extra){const l=Object.assign({x0:r.x0,z0:r.z0,x1:r.x1,z1:r.z1,style:st,kind:kindFor(st),front,h:heightFor(st,(r.x0+r.x1)/2,(r.z0+r.z1)/2),seed:Math.floor(rnd()*1e6),y:0},extra||{});
    l.y=Math.max(hillY(r.x0,r.z0),hillY(r.x1,r.z0),hillY(r.x0,r.z1),hillY(r.x1,r.z1),hillY((r.x0+r.x1)/2,(r.z0+r.z1)/2));l.yLow=Math.min(hillY(r.x0,r.z0),hillY(r.x1,r.z0),hillY(r.x0,r.z1),hillY(r.x1,r.z1));
    lots.push(l);occAdd(l);return l;}
  // ---- yola bakan yerleşim
  function frontRect(s,t,side,w,d,setb){// t: metre (yol boyunca), w: cephe, d: derinlik
    const nx=-s.dz*side,nz=s.dx*side,axX=Math.abs(nx)>=Math.abs(nz);
    const hx=axX?d/2:w/2,hz=axX?w/2:d/2,sup=Math.abs(nx)*hx+Math.abs(nz)*hz;
    const px=s.a.x+s.dx*t,pz=s.a.z+s.dz*t,off=s.hw+s.sw+setb+sup,cx=px+nx*off,cz=pz+nz*off;
    const front=axX?(nx>0?'W':'E'):(nz>0?'N':'S');
    return {x0:cx-hx,x1:cx+hx,z0:cz-hz,z1:cz+hz,front};}
  function valid(r,setb,gap,landM){return !overlaps(r,gap)&&onLand(r,landM??2)&&roadClear(r,Math.max(0,setb-0.35))&&!inRunway((r.x0+r.x1)/2,(r.z0+r.z1)/2,60);}
  // özel bina: hedef noktanın yakınında yola bakan geçerli bir arsa bul
  function placeAtRoad(x,z,w,d,o={}){const setb=o.setb??0.3,cands=[];
    const near=[];for(const s of MV.roads){if(s.bridge)continue;const dd=MV.segDist(s,x,z);if(dd<(o.radius||90))near.push([dd,s]);}near.sort((a,b)=>a[0]-b[0]);
    for(const [dd,s] of near.slice(0,14)){if(o.road&&!s.name.includes(o.road))continue;for(const side of [1,-1]){for(let t=0;t<=s.len;t+=3){const r=frontRect(s,t,side,w,d,setb);
      if(o.side&&r.front!==o.side)continue;const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2;if(valid(r,setb,o.gap??1,o.land)){cands.push({r,s,t,side,score:Math.hypot(cx-x,cz-z)});}}}}
    if(!cands.length)return null;cands.sort((a,b)=>a.score-b.score);const c=cands[0],r=c.r;
    const res=reserve(r.x0,r.z0,r.x1,r.z1,o.tag||'special');
    // kapının ekseni: yola bakan yüzde, yolun en yakın noktası
    const cx=(r.x0+r.x1)/2,cz=(r.z0+r.z1)/2,pr=MV.proj(c.s,cx,cz);let dc=(r.front==='W'||r.front==='E')?clamp(pr.z,r.z0+3,r.z1-3):clamp(pr.x,r.x0+3,r.x1-3);
    return {x0:r.x0,x1:r.x1,z0:r.z0,z1:r.z1,side:r.front,dc,seg:c.s,res};}
  function streetFront(skip){
    for(const s of MV.roads){if(s.bridge)continue;for(const side of [1,-1]){let t=2;
      while(t<s.len-1){const mid=segPoint(s,t/s.len,side*(s.hw+s.sw+8));const st=styleAt(mid.x,mid.z),S=ST[st];if(!S||skip(mid.x,mid.z,st)){t+=6;continue;}
        let ok=false;for(let k=0;k<3&&!ok;k++){const f=1-k*0.25,w=RR(S.w[0],S.w[1])*f,d=RR(S.d[0],S.d[1])*f;const tc=t+w/2;if(tc>s.len+w*0.3)break;
          const r=frontRect(s,Math.min(tc,s.len),side,w,d,S.set+(st==='residential'||st==='hills'||st==='estate'?RR(0,3):0));
          if(valid(r,S.set,S.gap*0.5)){pushLot(r,st,r.front);t+=w+S.gap*RR(0.6,1.2);ok=true;}}
        if(!ok)t+=5;}}}}
  function infill(skip){
    for(let x=MAPB.x0;x<MAPB.x1;x+=13)for(let z=MAPB.z0;z<MAPB.z1;z+=13){const px=x+RR(-4,4),pz=z+RR(-4,4);if(SDF.at(px,pz)>-6)continue;const st=styleAt(px,pz),S=ST[st];if(!S||!S.infill||skip(px,pz,st))continue;
      if(MV.edgeInfo(px,pz).e<6)continue;
      for(let k=0;k<3;k++){const f=1-k*0.25,w=RR(S.w[0],S.w[1])*f,d=RR(S.d[0],S.d[1])*f;const r={x0:px-w/2,x1:px+w/2,z0:pz-d/2,z1:pz+d/2};
        if(valid(r,S.set+1,S.gap*0.5)){const ei=MV.nearestRoad(px,pz).segment;const nx=px-MV.proj(ei,px,pz).x,nz=pz-MV.proj(ei,px,pz).z;const front=Math.abs(nx)>Math.abs(nz)?(nx>0?'W':'E'):(nz>0?'N':'S');pushLot(r,st,front,{inner:true});break;}}}}
  // ---- ağaçlar, palmiyeler, sokak eşyaları
  function freeSpot(x,z,r){if(SDF.at(x,z)>=-1.5||inRunway(x,z,50))return false;const ei=MV.edgeInfo(x,z);if(ei.s&&ei.e<ei.s.sw+r+0.2)return false;return !overlaps({x0:x-r,x1:x+r,z0:z-r,z1:z+r},0.3);}
  function greenery(skip){
    for(let x=MAPB.x0;x<MAPB.x1;x+=9)for(let z=MAPB.z0;z<MAPB.z1;z+=9){const px=x+RR(-4,4),pz=z+RR(-4,4);if(SDF.at(px,pz)>-3)continue;const st=styleAt(px,pz);if(skip(px,pz,st,true))continue;
      const e=MV.edgeInfo(px,pz);const dens={park:0.55,hills:0.5,residential:0.3,estate:0.42,beach:0.06,deco:0.12,italy:0.05,oldtown:0.07,downtown:0.04,industrial:0.04,docks:0.02,airport:0.05,prison:0.02}[st]??0.1;
      if(rnd()>dens)continue;if(!freeSpot(px,pz,1.2))continue;
      const palm=st==='beach'||st==='deco'||st==='estate'||(st==='residential'&&rnd()<0.45)||(st==='park'&&rnd()<0.3)||rnd()<0.25;
      if(palm)palms.push({x:px,z:pz,h:RR(7,12),y:hillY(px,pz)});else trees.push({x:px,z:pz,s:RR(2.2,3.6),h:RR(2.4,3.8),y:hillY(px,pz)});
      if((st==='park'||st==='residential'||st==='estate'||st==='hills')&&rnd()<0.35)bushes.push({x:px+RR(-2,2),z:pz+RR(-2,2),y:hillY(px,pz),s:RR(0.7,1.3),r:RR(0,6)});}}
  function streetProps(){
    const used=[];const far=(x,z,r)=>{for(const u of used)if((u.x-x)**2+(u.z-z)**2<r*r)return false;return true;};
    for(const s of MV.roads){if(s.len<6)continue;const sideBase=s.id%2?1:-1;
      for(const side of [sideBase,-sideBase]){
        for(let t=4;t<s.len-3;t+=13){const p=segPoint(s,t/s.len,side*(s.hw+0.9));if(SDF.at(p.x,p.z)>0&&!s.bridge)continue;if(MV.onRoad(p.x,p.z,0.3))continue;
          const face=Math.atan2(s.dz*side,-s.dx*side);// yola doğru
          const st=styleAt(p.x,p.z),y=hillY(p.x,p.z);
          if(far(p.x,p.z,24)&&(side===sideBase||s.hw>7)){lamps.push({x:p.x,z:p.z,rot:face,y:y+0.25});used.push(p);continue;}
          if(s.bridge)continue;
          const q=segPoint(s,t/s.len,side*(s.hw+s.sw-0.45));if(MV.onRoad(q.x,q.z,0.2)||MV.edgeInfo(q.x,q.z).e<s.sw-0.7)continue;
          const busy=st==='downtown'||st==='italy'||st==='oldtown'||st==='beach'||st==='deco';const r=rnd();
          if((st==='beach'||st==='deco'||(st==='residential'&&s.hw>7))&&r<0.35&&far(q.x,q.z,10)){palms.push({x:q.x,z:q.z,h:RR(8,12),y:y+0.25,street:true});used.push(q);}
          else if(busy&&r<0.22)benches.push({x:q.x,z:q.z,r:face+Math.PI,y:y+0.25});
          else if(busy&&r<0.36)bins.push({x:q.x,z:q.z,r:face,y:y+0.25});
          else if(r<0.42&&far(q.x,q.z,30)){hydrants.push({x:q.x,z:q.z,r:face,y:y+0.25});used.push(q);}
          else if(busy&&r<0.5&&far(q.x,q.z,60)){busstops.push({x:q.x,z:q.z,r:face+Math.PI,y:y+0.25});used.push(q);}
        }}}
    // trafik ışıkları: 3+ kollu kavşaklar
    for(const n of MV.nodes){if(n.edges.length<3)continue;if(n.edges.some(e=>e.bridge))continue;
      for(const e of n.edges){const out=e.a===n?1:-1,dx=e.dx*out,dz=e.dz*out;const back=Math.max(e.hw,6)+1.2;
        // gelen trafiğin sağ köşesi: düğümden uzaklaşan yöne göre solda
        const px=n.x+dx*back+dz*(e.hw+0.8),pz=n.z+dz*back-dx*(e.hw+0.8);if(MV.onRoad(px,pz,0.2)||SDF.at(px,pz)>0)continue;
        tlights.push({x:px,z:pz,r:Math.atan2(-dx,-dz)+Math.PI,y:hillY(px,pz)+0.25});}}
  }
  return {lots,trees,palms,lamps,tlights,benches,bins,hydrants,busstops,bushes,reserved,reserve,placeAtRoad,streetFront,infill,greenery,streetProps,overlaps,valid,frontRect,roadClear,onLand,freeSpot,ST,styleAt,rnd,RR,RP,pushLot};
})();
// ================= ÖZEL YERLER (iç mekânlar, stadyum, havalimanı, benzinlik, depo, zirve, iskele) =================
const SITES=(()=>{
  const S={};const at=(u,v)=>A2W(u,v);
  // ---- Roket Stadyumu (Westwood Stadium): kapısı Magnolia Caddesi'ne bakar
  {const p=at(158,0),mag=MV.nearestRoad(p.x,at(158,184).z,s=>s.name==='Magnolia Avenue');const zr=mag.z;
   const hx=40,hz=26,z0=zr+mag.segment.hw+mag.segment.sw+15;S.stad={x:p.x,z:z0+hz,hx,hz};
   PLAN.reserve(p.x-hx-14,z0-12,p.x+hx+14,z0+2*hz+13,'stadium');}
  // ---- iç mekânlar: [id, hedef(u,v), cephe, derinlik, ek seçenek]
  const INT_SPEC=[
    ['plaza',700,238,26,33,{}],['police',694,309,44,25,{}],['hospital',650,195,44,38,{}],['dealer',785,262,24,29,{}],
    ['home',1043,196,18,16,{}],['garage',1043,196,11,12,{gap:0.5}],['market',1000,330,21,17,{}],['clothes',1000,330,21,17,{}],
    ['gunshop',1071,346,17,15,{}],['jewel',946,390,17,14,{}],['mod',968,412,20,21,{}],['wash',968,412,18,12,{}],
    ['burger',1128,522,18,14,{}],['club',1136,378,22,20,{}],['villa',907,688,21,18,{setb:8,gap:2}],
  ];
  S.int={};
  for(const [id,u,v,w,d,o] of INT_SPEC){const p=at(u,v);const r=PLAN.placeAtRoad(p.x,p.z,w,d,Object.assign({tag:id},o));S.int[id]=r;}
  // villa bahçesi (havuz ve iki ev) villanın arkasında
  {const v=S.int.villa;if(v){const n={W:[1,0],E:[-1,0],N:[0,1],S:[0,-1]}[v.side],cx0=(v.x0+v.x1)/2,cz0=(v.z0+v.z1)/2;
    // bahçe villanın arkasında ya da yanında; yola ve başka binaya taşmamalı
    for(const [ax,az,d] of [[n[0],n[1],30],[n[1],n[0],32],[-n[1],-n[0],32],[n[0],n[1],36]]){const cx=cx0+ax*d,cz=cz0+az*d,r={x0:cx-20,x1:cx+20,z0:cz-14,z1:cz+14};
      if(PLAN.valid(r,1.5,0.5,2)){S.villaYard=r;PLAN.reserve(r.x0,r.z0,r.x1,r.z1,'yard');break;}}}}
  // ---- havalimanı
  {const R=RWY,ux=R.dx,uz=R.dz,nx=uz,nz=-ux;// n: pistin kuzeyine (terminal tarafı)
   const P=(a,b)=>({x:R.cx+ux*a+nx*b,z:R.cz+uz*a+nz*b});S.airP=P;
   S.rwyStart={...P(-R.len/2+40,0),h:Math.atan2(ux,uz)};
   const t=A2W(300,720);S.terminal=PLAN.placeAtRoad(t.x,t.z,80,22,{tag:'terminal',radius:140,land:1});
   const h=A2W(232,812);S.hangar=PLAN.placeAtRoad(h.x,h.z,52,26,{tag:'hangar',road:'Service',radius:120,land:1});
   if(S.hangar){const hr=S.hangar,n={W:[-1,0],E:[1,0],N:[0,-1],S:[0,1]}[hr.side];const cx=(hr.x0+hr.x1)/2,cz=(hr.z0+hr.z1)/2;S.hangarPt={x:cx+n[0]*((hr.x1-hr.x0)/2+3),z:cz+n[1]*((hr.z1-hr.z0)/2+3)};}
   const hd=Math.atan2(-nx,-nz);
   // apron noktaları: yoldan ve pistten uzak, karada
   const spot=(a0,a1,b0,b1,clr,used)=>{let best=null;for(let a=a0;a<=a1;a+=6)for(let b=b0;b<=b1;b+=4){const p=P(a,b);if(SDF.at(p.x,p.z)>-12||inRunway(p.x,p.z,4))continue;const e=MV.edgeInfo(p.x,p.z);if(e.e<clr)continue;
       if(used.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<clr*1.6))continue;if(PLAN.overlaps({x0:p.x-clr*0.7,x1:p.x+clr*0.7,z0:p.z-clr*0.7,z1:p.z+clr*0.7},0))continue;const sc=Math.abs(b-R.hw-30)*0.5+Math.abs(a-(a0+a1)/2)*0.1;if(!best||sc<best.sc)best={...p,sc};}return best;};
   const used=[];const add=(id,a0,a1,clr,role)=>{const p=spot(a0,a1,R.hw+16,R.hw+110,clr,used);if(p){used.push(p);PLAN.reserve(p.x-clr*0.6,p.z-clr*0.6,p.x+clr*0.6,p.z+clr*0.6,'plane');return {id,x:p.x,z:p.z,h:hd,role};}return null;};
   S.parked=[add('b777',-140,60,34,'parked'),add('f16',R.len/2-170,R.len/2-30,16,'military'),add('f15',R.len/2-170,R.len/2-30,16,'military')].filter(Boolean);
   S.airCenter=P(0,R.hw+40);S.apronCenter=S.parked[0]||P(-20,R.hw+52);
   {const c=A2W(345,735);let best=null;for(let dx=-60;dx<=60;dx+=3)for(let dz=-60;dz<=60;dz+=3){const x=c.x+dx,z=c.z+dz,r={x0:x-6,x1:x+6,z0:z-6,z1:z+6};if(PLAN.overlaps(r,1)||!PLAN.onLand(r,3)||!PLAN.roadClear(r,1)||inRunway(x,z,10))continue;const d=Math.hypot(dx,dz);if(!best||d<best.d)best={x,z,d};}
    S.tower=best||c;if(best)PLAN.reserve(best.x-6,best.z-6,best.x+6,best.z+6,'tower');}}
  // ---- benzinlik (Atlantik Otoyolu üstü)
  {const p=at(1128,262);S.gas=PLAN.placeAtRoad(p.x,p.z,52,30,{tag:'gas',road:'Atlantic',radius:140,setb:1});}
  // ---- Kızıl Akrep deposu (Freight Yard)
  {const p=at(110,450);S.depot=PLAN.placeAtRoad(p.x,p.z,56,40,{tag:'depot',radius:170,setb:2})||PLAN.placeAtRoad(p.x,p.z,46,34,{tag:'depot',radius:220,setb:1});}
  // ---- Fener Tepesi zirvesi
  {const p=at(936,44);const r=MV.nearestRoad(p.x,p.z);S.summit={x:p.x,z:p.z};const sx=p.x,sz=p.z;PLAN.reserve(sx-24,sz-24,sx+24,sz+24,'summit');}
  // ---- iskele (Ocean Drive'ın doğusunda denize)
  {const z=at(0,526).z;let x=at(1150,0).x;for(let k=0;k<200;k++){if(SDF.at(x,z)>-1)break;x+=1;}
   const x0=x-26,x1=x+120;Object.assign(PIER,{x0,x1,z0:z-3,z1:z+3,on:true});SDF.addRect(x0,z-3,x1,z+3);S.pier={x0,x1,z,root:{x:x0-6,z:z+12}};}
  // ---- heli pisti (plajda)
  {const z=at(0,612).z;let x=at(1150,0).x;for(let k=0;k<200;k++){if(SDF.at(x,z)>-14)break;x+=1;}S.heliport={x,z};}
  // ---- cezaevi avlusu ve liman vinçleri
  {const a=A2W(566,830),b=A2W(701,878);PLAN.reserve(a.x,a.z,b.x,b.z,'prison');}
  S.cranes=[];for(let u=60;u<300;u+=34){let best=null;for(let v=545;v<600;v+=2){const p=A2W(u,v);if(SDF.at(p.x,p.z)>-3)break;best=p;}
    if(best&&SDF.at(best.x,best.z)>-9&&!MV.onRoad(best.x,best.z,3)&&S.cranes.length<6){const c={x:best.x,z:best.z-6};if(!PLAN.overlaps({x0:c.x-6,x1:c.x+6,z0:c.z-6,z1:c.z+6},0)){S.cranes.push(c);PLAN.reserve(c.x-6,c.z-6,c.x+6,c.z+6,'crane');}}}
  SDF.compute();
  return S;
})();

// ---- genel yerleşim (özel yerler ayrıldıktan sonra)
(function(){const skip=(x,z,st,green)=>{if(st==='park'&&!green)return true;if(st==='airport'||st==='prison')return !green;if(beachK(x,z)>0&&SDF.at(x,z)>-70)return !green;return false;};
  PLAN.streetFront(skip);PLAN.infill(skip);PLAN.greenery(skip);PLAN.streetProps();})();
// ---- rastgele kaldırım noktaları (bozuk para, teslimat, görev noktaları)
const SW_SEGS=MV.roads.filter(s=>!s.bridge&&s.len>12);const SW_TOT=SW_SEGS.reduce((a,s)=>a+s.len,0);
function randomSidewalk(rf){const r=rf||Math.random;for(let k=0;k<40;k++){let x=r()*SW_TOT,s=SW_SEGS[0];for(const q of SW_SEGS){x-=q.len;if(x<=0){s=q;break;}}
  const side=r()<0.5?1:-1,t=0.15+r()*0.7,p=segPoint(s,t,side*(s.hw+s.sw*0.55));if(SDF.at(p.x,p.z)>-1||MV.onRoad(p.x,p.z,0.3))continue;
  return {x:p.x,z:p.z,face:Math.atan2(side*s.dz,-side*s.dx),seg:s};}return {x:0,z:0,face:0};}
function sidewalkA(u,v){const p=A2W(u,v),s=roadSpotAt(p.x,p.z,0,'walk');return {x:s.x,z:s.z,face:s.face,h:s.h};}
function laneA(u,v,park){const p=A2W(u,v),s=roadSpotAt(p.x,p.z,0,park?'park':'lane');return {x:s.x,z:s.z,h:s.h};}
