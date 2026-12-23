"use strict";
/* =========================================================================
   Piirretyt hahmot ja esineet (ei kuvatiedostoja, ei emojeja).
   Tyyli: tasaiset värit, paksu tumma ääriviiva, pyöreät muodot.
   Kaikki funktiot: (ctx, x, y, s, opts) – s = koko pikseleinä (n. halkaisija).
   ========================================================================= */
let INK = "#2d2a32";
let ART_OUT = 1; // ääriviivan paksuuskerroin (teemat)
const PAL = { cream:"#fff4e0", tomato:"#ef6351", sun:"#ffc845", sky:"#5bb8e8", leaf:"#7cc36b", plum:"#a27bd6",
  pink:"#f59fb8", orange:"#f79d4a", teal:"#43b6a5", brown:"#a0673f", white:"#ffffff", grey:"#b9b6c4", night:"#243a73" };
const TAU = Math.PI*2;

function _line(c,s){ c.lineWidth = Math.max(1.5, s*0.04*ART_OUT); c.strokeStyle = INK; c.lineJoin="round"; c.lineCap="round"; }
function circ(c,x,y,r,fill,stroke=true){ c.beginPath(); c.arc(x,y,Math.max(0.1,r),0,TAU); if (fill){ c.fillStyle=fill; c.fill(); } if (stroke) c.stroke(); }
function ell(c,x,y,rx,ry,rot,fill,stroke=true){ c.beginPath(); c.ellipse(x,y,Math.max(0.1,rx),Math.max(0.1,ry),rot||0,0,TAU); if (fill){ c.fillStyle=fill; c.fill(); } if (stroke) c.stroke(); }
function poly(c,pts,fill,stroke=true){ c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); if (fill){ c.fillStyle=fill; c.fill(); } if (stroke) c.stroke(); }
function rrect(c,x,y,w,h,r,fill,stroke=true){ c.beginPath(); c.roundRect ? c.roundRect(x,y,w,h,r) : c.rect(x,y,w,h); if (fill){ c.fillStyle=fill; c.fill(); } if (stroke) c.stroke(); }

/* ---------- Eläinten päät ---------- */
const ANIMALS = {
  kissa:   { name:"kissa",   col:"#f4a259", col2:"#fde3c4", ears:"pointy", inner:"#f59fb8", snout:"cat", whiskers:true, stripes:true },
  koira:   { name:"koira",   col:"#d9a066", col2:"#fbe6cc", ears:"floppy", earCol:"#8a5a35", snout:"dog", spot:true },
  sammakko:{ name:"sammakko",col:"#7cc36b", col2:"#b9e3a6", ears:"frog", snout:"none", wide:true },
  possu:   { name:"possu",   col:"#f7b2c4", col2:"#f28aa6", ears:"pig", inner:"#f28aa6", snout:"pig" },
  pöllö:   { name:"pöllö",   col:"#9c7a5b", col2:"#f1dcb6", ears:"tufts", snout:"beak", owl:true },
  hiiri:   { name:"hiiri",   col:"#b9b6c4", col2:"#e8e6ee", ears:"mouse", inner:"#f59fb8", snout:"cat", whiskers:true },
  lehmä:   { name:"lehmä",   col:"#ffffff", col2:"#f7b2c4", ears:"cow", inner:"#f7b2c4", snout:"cow", spots:true, horns:true },
  ankka:   { name:"ankka",   col:"#ffd23f", col2:"#ffd23f", ears:"none", snout:"duckbill", tuft:true },
  // Äänettömät eläimet: vain Raaputuksessa ja Bändissä (musiikki pääosassa). Muissa leikeissä on vain eläimiä, joilla on oma ääni (käyttäjän pyyntö)
  karhu:   { name:"karhu",   col:"#a0673f", col2:"#e3b88a", ears:"round", inner:"#e3b88a", snout:"dog", extra:true },
  pupu:    { name:"pupu",    col:"#eeeaf3", col2:"#ffffff", ears:"long", inner:"#f59fb8", snout:"cat", whiskers:true, teeth:true, extra:true },
  kettu:   { name:"kettu",   col:"#ef7d3c", col2:"#ffffff", ears:"pointy", inner:"#2d2a32", snout:"fox", whiskers:true, extra:true },
  leijona: { name:"leijona", col:"#f6bd4d", col2:"#fde7b0", ears:"round", inner:"#e3963a", snout:"cat", mane:"#d9782d", whiskers:true, extra:true },
  panda:   { name:"panda",   col:"#ffffff", col2:"#ffffff", ears:"round", earCol:"#2d2a32", inner:"#2d2a32", snout:"dog", patches:true, extra:true },
  myyrä:   { name:"myyrä",   col:"#7a5c4d", col2:"#c9a58a", ears:"none", snout:"mole", whiskers:true, extra:true },
};
const ANIMAL_KEYS = Object.keys(ANIMALS).filter(k=>!ANIMALS[k].extra);

function drawAnimal(c, kind, x, y, s, mood={}){
  const a = ANIMALS[kind] || ANIMALS.koira, R = s*0.4;
  const eyes = mood.eyes || "open", mouth = mood.mouth || "smile";
  c.save(); _line(c,s);
  if (mood.tilt) { c.translate(x,y); c.rotate(mood.tilt); c.translate(-x,-y); }
  // harja
  if (a.mane){ for (let i=0;i<12;i++){ const ang=i/12*TAU; circ(c, x+Math.cos(ang)*R*1.02, y+Math.sin(ang)*R*1.02, R*0.34, a.mane); } }
  // korvat
  const ec = a.earCol || a.col;
  if (a.ears==="pointy"){ for (const d of [-1,1]){ poly(c,[[x+d*R*0.25,y-R*0.75],[x+d*R*0.95,y-R*1.15],[x+d*R*0.85,y-R*0.25]], ec); poly(c,[[x+d*R*0.45,y-R*0.68],[x+d*R*0.85,y-R*0.95],[x+d*R*0.78,y-R*0.45]], a.inner, false); } }
  if (a.ears==="round"){ for (const d of [-1,1]){ circ(c,x+d*R*0.72,y-R*0.72,R*0.32,ec); circ(c,x+d*R*0.72,y-R*0.72,R*0.16,a.inner||a.col2,false); } }
  if (a.ears==="mouse"){ for (const d of [-1,1]){ circ(c,x+d*R*0.8,y-R*0.72,R*0.48,ec); circ(c,x+d*R*0.8,y-R*0.72,R*0.3,a.inner,false); } }
  if (a.ears==="long"){ const flop = mood.ears||0; for (const d of [-1,1]){ ell(c,x+d*R*0.38,y-R*1.15,R*0.22,R*0.65,d*(0.15+flop),ec); ell(c,x+d*R*0.38,y-R*1.12,R*0.1,R*0.45,d*(0.15+flop),a.inner,false); } }
  if (a.ears==="pig"){ for (const d of [-1,1]) poly(c,[[x+d*R*0.35,y-R*0.8],[x+d*R*0.95,y-R*1.0],[x+d*R*0.8,y-R*0.4]], a.col); }
  if (a.ears==="cow"){ for (const d of [-1,1]){ ell(c,x+d*R*1.05,y-R*0.4,R*0.4,R*0.18,d*0.35,a.col); } }
  if (a.ears==="tufts"){ for (const d of [-1,1]) poly(c,[[x+d*R*0.2,y-R*0.85],[x+d*R*0.8,y-R*1.2],[x+d*R*0.75,y-R*0.5]], a.col); }
  if (a.horns){ for (const d of [-1,1]) poly(c,[[x+d*R*0.35,y-R*0.85],[x+d*R*0.6,y-R*1.25],[x+d*R*0.7,y-R*0.75]], "#f1dcb6"); }
  if (a.tuft){ for (const d of [-0.3,0,0.3]) ell(c,x+d*R*0.5,y-R*1.05,R*0.12,R*0.28,d,a.col); }
  // pää
  if (a.wide) ell(c,x,y+R*0.1,R*1.1,R*0.85,0,a.col); else circ(c,x,y,R,a.col);
  // kuviot
  c.save(); c.beginPath(); if (a.wide) c.ellipse(x,y+R*0.1,R*1.1,R*0.85,0,0,TAU); else c.arc(x,y,R,0,TAU); c.clip();
  if (a.stripes){ c.fillStyle="#d97f35"; for (const d of [-0.25,0,0.25]) { c.beginPath(); c.ellipse(x+d*R,y-R*0.85,R*0.07,R*0.28,0,0,TAU); c.fill(); } }
  if (a.spot){ c.fillStyle="#8a5a35"; c.beginPath(); c.ellipse(x+R*0.45,y-R*0.25,R*0.35,R*0.3,0.4,0,TAU); c.fill(); }
  if (a.spots){ c.fillStyle=INK; c.beginPath(); c.ellipse(x-R*0.55,y-R*0.55,R*0.35,R*0.28,0.5,0,TAU); c.fill(); c.beginPath(); c.ellipse(x+R*0.7,y+R*0.1,R*0.25,R*0.3,0,0,TAU); c.fill(); }
  if (a.snout==="fox"){ c.fillStyle="#fff"; c.beginPath(); c.moveTo(x-R,y); c.quadraticCurveTo(x-R*0.3,y-R*0.05,x,y+R*0.5); c.quadraticCurveTo(x+R*0.3,y-R*0.05,x+R,y); c.lineTo(x+R,y+R); c.lineTo(x-R,y+R); c.fill(); }
  if (a.owl){ c.fillStyle=a.col2; c.beginPath(); c.moveTo(x,y-R*0.55); c.bezierCurveTo(x-R*1.1,y-R*0.9,x-R*1.1,y+R*0.6,x,y+R*0.9); c.bezierCurveTo(x+R*1.1,y+R*0.6,x+R*1.1,y-R*0.9,x,y-R*0.55); c.fill(); }
  c.restore();
  if (a.wide) ell(c,x,y+R*0.1,R*1.1,R*0.85,0,null); else circ(c,x,y,R,null);
  // lurppakorvat pään päällä, roikkuvat sivuilla
  if (a.ears==="floppy"){ for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*R*0.5,y-R*0.88); c.bezierCurveTo(x+d*R*0.95,y-R*1.2,x+d*R*1.42,y-R*0.7,x+d*R*1.36,y+R*0.05); c.bezierCurveTo(x+d*R*1.33,y+R*0.42,x+d*R*0.98,y+R*0.4,x+d*R*0.92,y+R*0.05); c.bezierCurveTo(x+d*R*0.88,y-R*0.3,x+d*R*0.78,y-R*0.55,x+d*R*0.5,y-R*0.88); c.closePath(); c.fillStyle=ec; c.fill(); c.stroke(); } }
  if (a.patches){ for (const d of [-1,1]) ell(c,x+d*R*0.38,y-R*0.05,R*0.22,R*0.28,d*-0.5,"#1d1b22",false); }
  // silmät
  const ey = a.wide ? y-R*0.7 : y-R*0.12, ex = a.wide ? R*0.5 : R*0.36, er = a.owl ? R*0.26 : R*0.13;
  for (const d of [-1,1]){
    const cx = x+d*ex;
    if (a.wide) circ(c,cx,ey,R*0.32,a.col);
    if (a.owl) circ(c,cx,ey,er*1.25,"#fff");
    if (eyes==="closed"){ c.beginPath(); c.arc(cx,ey+er*0.2,er*0.9,0.15*Math.PI,0.85*Math.PI); c.stroke(); }
    else if (eyes==="happy"){ c.beginPath(); c.arc(cx,ey+er*0.6,er*0.9,1.15*Math.PI,1.85*Math.PI); c.stroke(); }
    else { const pr = a.patches||a.wide||a.owl ? er*0.8 : er; circ(c,cx,ey,pr, a.patches?"#fff":"#1d1b22", false); if (a.patches) circ(c,cx,ey,pr*0.6,"#1d1b22",false);
      circ(c,cx-pr*0.3,ey-pr*0.35,pr*0.32,"#fff",false); }
  }
  // posket
  if (!a.owl && kind!=="sammakko"){ c.globalAlpha=0.45; for (const d of [-1,1]) ell(c,x+d*R*0.62,y+R*0.22,R*0.15,R*0.1,0,"#f2557a",false); c.globalAlpha=1; }
  // kuono / nokka / suu
  const my = y+R*0.32;
  const drawMouth = (yy, w)=>{
    if (mouth==="open"){ ell(c,x,yy+w*0.35,w*0.45,w*0.5,0,"#b8344f"); ell(c,x,yy+w*0.6,w*0.25,w*0.18,0,"#f28aa6",false); }
    else if (mouth==="o"){ circ(c,x,yy+w*0.3,w*0.22,"#b8344f"); }
    else if (mouth==="flat"){ c.beginPath(); c.moveTo(x-w*0.3,yy+w*0.3); c.lineTo(x+w*0.3,yy+w*0.3); c.stroke(); }
    else { c.beginPath(); c.moveTo(x-w*0.5,yy+w*0.1); c.quadraticCurveTo(x-w*0.25,yy+w*0.45,x,yy+w*0.15); c.quadraticCurveTo(x+w*0.25,yy+w*0.45,x+w*0.5,yy+w*0.1); c.stroke(); }
  };
  if (a.snout==="cat"||a.snout==="fox"){ poly(c,[[x-R*0.1,my-R*0.08],[x+R*0.1,my-R*0.08],[x,my+R*0.04]],"#f2557a"); drawMouth(my, R*0.4);
    if (a.teeth && mouth==="smile"){ rrect(c,x-R*0.07,my+R*0.1,R*0.14,R*0.14,2,"#fff"); } }
  if (a.snout==="dog"){ ell(c,x,my+R*0.05,R*0.36,R*0.26,0,a.col2); ell(c,x,my-R*0.05,R*0.12,R*0.08,0,INK,false); drawMouth(my+R*0.02,R*0.35); }
  if (a.snout==="pig"){ ell(c,x,my,R*0.3,R*0.22,0,a.col2); for (const d of [-1,1]) ell(c,x+d*R*0.1,my,R*0.05,R*0.08,0,"#b8344f",false); drawMouth(my+R*0.2,R*0.3); }
  if (a.snout==="cow"){ ell(c,x,my+R*0.15,R*0.55,R*0.32,0,a.col2); for (const d of [-1,1]) ell(c,x+d*R*0.2,my+R*0.1,R*0.06,R*0.09,0,"#b8344f",false); }
  if (a.snout==="beak"){ poly(c,[[x-R*0.13,y+R*0.12],[x+R*0.13,y+R*0.12],[x,y+R*0.42]],"#f79d4a"); }
  if (a.snout==="duckbill"){ ell(c,x,my+R*0.05,R*0.42,R*0.18,0,"#f79d4a"); if (mouth==="open") ell(c,x,my+R*0.22,R*0.32,R*0.12,0,"#f79d4a"); }
  if (a.snout==="mole"){ ell(c,x,my,R*0.3,R*0.2,0,a.col2); circ(c,x,my-R*0.05,R*0.11,"#f2557a"); drawMouth(my+R*0.08,R*0.3); }
  if (a.snout==="none"){ drawMouth(y+R*0.05, R*0.9); }
  if (a.whiskers){ c.lineWidth=Math.max(1.5,s*0.015); for (const d of [-1,1]) for (const k of [-1,0,1]){ c.beginPath(); c.moveTo(x+d*R*0.3,my+k*R*0.06); c.lineTo(x+d*R*0.85,my+k*R*0.14-R*0.05); c.stroke(); } }
  c.restore();
}

/* ---------- Esineet ja luonto ---------- */
function drawThing(c, kind, x, y, s, o={}){
  c.save(); _line(c,s); const r = s*0.4;
  switch(kind){
    case "kukka": { const col=o.color||PAL.pink, open=o.open??1;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+r*2.2); c.stroke();
      ell(c,x+r*0.35,y+r*1.5,r*0.35,r*0.15,-0.5,PAL.leaf);
      if (open<0.05){ ell(c,x,y,r*0.35,r*0.5,0,col); break; }
      const pr=r*0.42*open+r*0.1; for (let i=0;i<6;i++){ const ang=i/6*TAU+(o.rot||0); circ(c,x+Math.cos(ang)*pr*1.1,y+Math.sin(ang)*pr*1.1,pr*0.75,col); }
      circ(c,x,y,pr*0.7,PAL.sun); break; }
    case "nuppu": { c.beginPath(); c.moveTo(x,y); c.lineTo(x,y+r*2.2); c.stroke(); ell(c,x-r*0.35,y+r*1.4,r*0.35,r*0.15,0.5,PAL.leaf); ell(c,x,y,r*0.3,r*0.45,0,o.color||PAL.leaf); break; }
    case "ilmapallo": { const col=o.color||PAL.tomato;
      c.beginPath(); c.moveTo(x,y+r*1.05); c.quadraticCurveTo(x-r*0.3,y+r*1.6,x+r*0.1,y+r*2.3); c.stroke();
      ell(c,x,y,r*0.85,r*1.0,0,col); poly(c,[[x-r*0.12,y+r*1.12],[x+r*0.12,y+r*1.12],[x,y+r*0.98]],col);
      c.globalAlpha=0.6; ell(c,x-r*0.35,y-r*0.45,r*0.15,r*0.25,0.5,"#fff",false); c.globalAlpha=1; break; }
    case "tähti": { const pts=[]; for (let i=0;i<10;i++){ const rr=i%2?r*0.45:r; const ang=-Math.PI/2+i*Math.PI/5; pts.push([x+Math.cos(ang)*rr,y+Math.sin(ang)*rr]); } poly(c,pts,o.color||PAL.sun); break; }
    case "aurinko": { for (let i=0;i<10;i++){ const ang=i/10*TAU+(o.rot||0); c.beginPath(); c.moveTo(x+Math.cos(ang)*r*0.8,y+Math.sin(ang)*r*0.8); c.lineTo(x+Math.cos(ang)*r*1.15,y+Math.sin(ang)*r*1.15); c.stroke(); } circ(c,x,y,r*0.65,PAL.sun); break; }
    case "kuu": { c.beginPath(); c.arc(x,y,r*0.8,0.6,TAU-0.6+0.0001,false); c.quadraticCurveTo(x-r*0.15,y,x+Math.cos(0.6)*r*0.8,y+Math.sin(0.6)*r*0.8); c.fillStyle="#fde7b0"; c.fill(); c.stroke(); break; }
    case "pilvi": { c.fillStyle="#fff"; c.beginPath(); c.arc(x-r*0.5,y+r*0.1,r*0.4,0,TAU); c.arc(x,y-r*0.15,r*0.55,0,TAU); c.arc(x+r*0.55,y+r*0.1,r*0.4,0,TAU); c.fill(); if (o.ink!==false){ c.beginPath(); c.arc(x-r*0.5,y+r*0.1,r*0.4,Math.PI*0.5,Math.PI*1.6); c.arc(x,y-r*0.15,r*0.55,Math.PI*1.1,Math.PI*1.95); c.arc(x+r*0.55,y+r*0.1,r*0.4,Math.PI*1.4,Math.PI*0.5); c.closePath(); c.stroke(); } break; }
    case "omena": { ell(c,x,y+r*0.1,r*0.85,r*0.8,0,PAL.tomato); c.beginPath(); c.moveTo(x,y-r*0.6); c.lineTo(x+r*0.1,y-r*0.95); c.stroke(); ell(c,x+r*0.35,y-r*0.85,r*0.25,r*0.12,-0.4,PAL.leaf); c.globalAlpha=0.6; ell(c,x-r*0.4,y-r*0.15,r*0.12,r*0.2,0.4,"#fff",false); c.globalAlpha=1; break; }
    case "banaani": { c.beginPath(); c.moveTo(x-r*0.9,y-r*0.3); c.quadraticCurveTo(x,y+r*1.1,x+r*0.9,y-r*0.6); c.quadraticCurveTo(x,y+r*0.2,x-r*0.9,y-r*0.3); c.fillStyle=PAL.sun; c.fill(); c.stroke(); circ(c,x+r*0.9,y-r*0.6,r*0.06,INK,false); break; }
    case "porkkana": { poly(c,[[x-r*0.35,y-r*0.6],[x+r*0.35,y-r*0.6],[x,y+r*1.0]],PAL.orange); for (const d of [-0.3,0,0.3]) ell(c,x+d*r,y-r*0.85,r*0.1,r*0.3,d,PAL.leaf); break; }
    case "juusto": { poly(c,[[x-r*0.9,y+r*0.5],[x+r*0.9,y+r*0.5],[x+r*0.9,y-r*0.2],[x-r*0.9,y+r*0.05]],"#ffd23f"); poly(c,[[x-r*0.9,y+r*0.05],[x+r*0.9,y-r*0.2],[x+r*0.2,y-r*0.55]],"#ffe27a"); circ(c,x-r*0.3,y+r*0.25,r*0.1,"#e8b52c",false); circ(c,x+r*0.4,y+r*0.15,r*0.14,"#e8b52c",false); break; }
    case "mansikka": { c.beginPath(); c.moveTo(x-r*0.7,y-r*0.4); c.quadraticCurveTo(x-r*0.7,y+r*0.6,x,y+r*0.95); c.quadraticCurveTo(x+r*0.7,y+r*0.6,x+r*0.7,y-r*0.4); c.quadraticCurveTo(x,y-r*0.6,x-r*0.7,y-r*0.4); c.fillStyle=PAL.tomato; c.fill(); c.stroke();
      c.fillStyle="#fff4a8"; for (const [dx,dy] of [[-0.3,0],[0.3,0],[0,0.3],[-0.15,0.55],[0.15,0.55],[0,-0.2]]){ c.beginPath(); c.ellipse(x+dx*r,y+dy*r,r*0.04,r*0.07,0,0,TAU); c.fill(); }
      for (const d of [-1,0,1]) ell(c,x+d*r*0.25,y-r*0.5,r*0.22,r*0.1,d*0.6,PAL.leaf); break; }
    case "leipä": { c.beginPath(); c.moveTo(x-r*0.8,y+r*0.6); c.lineTo(x-r*0.8,y-r*0.2); c.arc(x-r*0.45,y-r*0.3,r*0.4,Math.PI,0); c.arc(x+r*0.35,y-r*0.3,r*0.45,Math.PI,0); c.lineTo(x+r*0.8,y+r*0.6); c.closePath(); c.fillStyle="#e3a35b"; c.fill(); c.stroke(); rrect(c,x-r*0.6,y-r*0.2,r*1.2,r*0.65,r*0.1,"#fbe6cc"); break; }
    case "kala": { const col=o.color||PAL.orange, d=o.flip?-1:1; poly(c,[[x-d*r*0.6,y],[x-d*r*1.05,y-r*0.45],[x-d*r*1.05,y+r*0.45]],col); ell(c,x,y,r*0.75,r*0.5,0,col); circ(c,x+d*r*0.4,y-r*0.1,r*0.08,INK,false); c.beginPath(); c.arc(x+d*r*0.05,y,r*0.3,-0.9,0.9); c.stroke(); break; }
    case "pallo": { circ(c,x,y,r*0.85,o.color||PAL.tomato); c.save(); c.beginPath(); c.arc(x,y,r*0.85,0,TAU); c.clip(); c.fillStyle="#fff"; c.fillRect(x-r,y-r*0.15,r*2,r*0.3); c.restore(); c.beginPath(); c.moveTo(x-r*0.85,y-r*0.15); c.lineTo(x+r*0.85,y-r*0.15); c.moveTo(x-r*0.85,y+r*0.15); c.lineTo(x+r*0.85,y+r*0.15); c.stroke(); circ(c,x,y,r*0.85,null); break; }
    case "auto": { const col=o.color||PAL.sky; c.beginPath(); c.moveTo(x-r*1.0,y+r*0.35); c.lineTo(x-r*1.0,y-r*0.05); c.lineTo(x-r*0.6,y-r*0.1); c.lineTo(x-r*0.35,y-r*0.55); c.lineTo(x+r*0.4,y-r*0.55); c.lineTo(x+r*0.65,y-r*0.1); c.lineTo(x+r*1.0,y-r*0.05); c.lineTo(x+r*1.0,y+r*0.35); c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
      poly(c,[[x-r*0.28,y-r*0.45],[x,y-r*0.45],[x,y-r*0.12],[x-r*0.48,y-r*0.12]],"#d6f0ff"); poly(c,[[x+r*0.08,y-r*0.45],[x+r*0.35,y-r*0.45],[x+r*0.52,y-r*0.12],[x+r*0.08,y-r*0.12]],"#d6f0ff");
      for (const d of [-0.55,0.55]){ circ(c,x+d*r,y+r*0.38,r*0.24,INK); circ(c,x+d*r,y+r*0.38,r*0.1,"#ddd",false); } break; }
    case "talo": { rrect(c,x-r*0.75,y-r*0.15,r*1.5,r*1.05,4,o.color||"#f6d6a8"); poly(c,[[x-r*0.95,y-r*0.1],[x,y-r*0.95],[x+r*0.95,y-r*0.1]],PAL.tomato); rrect(c,x-r*0.15,y+r*0.35,r*0.3,r*0.55,3,PAL.brown); rrect(c,x+r*0.3,y+r*0.05,r*0.3,r*0.3,3,"#d6f0ff"); rrect(c,x-r*0.6,y+r*0.05,r*0.3,r*0.3,3,"#d6f0ff"); break; }
    case "puu": { rrect(c,x-r*0.15,y+r*0.1,r*0.3,r*0.9,3,PAL.brown); circ(c,x-r*0.35,y-r*0.1,r*0.45,PAL.leaf); circ(c,x+r*0.35,y-r*0.1,r*0.45,PAL.leaf); circ(c,x,y-r*0.5,r*0.5,PAL.leaf); c.fillStyle=PAL.leaf; c.beginPath(); c.arc(x,y-r*0.15,r*0.4,0,TAU); c.fill(); break; }
    case "kuusi": { rrect(c,x-r*0.12,y+r*0.6,r*0.24,r*0.4,2,PAL.brown); for (let i=0;i<3;i++){ const yy=y-r*0.9+i*r*0.45, w=r*(0.45+i*0.25); poly(c,[[x,yy],[x-w,yy+r*0.7],[x+w,yy+r*0.7]],o.color||"#3f8f5a"); } break; }
    case "sydän": { c.beginPath(); c.moveTo(x,y+r*0.85); c.bezierCurveTo(x-r*1.2,y,x-r*0.7,y-r*0.95,x,y-r*0.4); c.bezierCurveTo(x+r*0.7,y-r*0.95,x+r*1.2,y,x,y+r*0.85); c.fillStyle=o.color||PAL.tomato; c.fill(); c.stroke(); break; }
    case "ympyrä": circ(c,x,y,r*0.85,o.color||PAL.sky); break;
    case "neliö": rrect(c,x-r*0.75,y-r*0.75,r*1.5,r*1.5,r*0.08,o.color||PAL.leaf); break;
    case "kolmio": poly(c,[[x,y-r*0.9],[x+r*0.9,y+r*0.7],[x-r*0.9,y+r*0.7]],o.color||PAL.orange); break;
    case "nalle": { for (const d of [-1,1]) { circ(c,x+d*r*0.45,y-r*0.65,r*0.22,PAL.brown); } ell(c,x,y+r*0.45,r*0.6,r*0.5,0,PAL.brown); circ(c,x,y-r*0.25,r*0.55,PAL.brown); ell(c,x,y-r*0.1,r*0.22,r*0.16,0,"#e3b88a"); circ(c,x,y-r*0.15,r*0.06,INK,false); for (const d of [-1,1]) circ(c,x+d*r*0.22,y-r*0.38,r*0.06,INK,false); ell(c,x,y+r*0.5,r*0.3,r*0.28,0,"#e3b88a"); break; }
    case "kenkä": { c.beginPath(); c.moveTo(x-r*0.8,y+r*0.45); c.lineTo(x-r*0.8,y-r*0.5); c.lineTo(x-r*0.25,y-r*0.5); c.quadraticCurveTo(x-r*0.1,y-r*0.05,x+r*0.5,y); c.quadraticCurveTo(x+r*0.95,y+r*0.1,x+r*0.9,y+r*0.45); c.closePath(); c.fillStyle=o.color||PAL.plum; c.fill(); c.stroke(); c.fillStyle="#fff"; c.fillRect(x-r*0.8,y+r*0.3,r*1.7,r*0.15); c.beginPath(); c.moveTo(x-r*0.8,y+r*0.3); c.lineTo(x+r*0.88,y+r*0.3); c.stroke(); break; }
    case "pyörä": { for (const d of [-1,1]) { circ(c,x+d*r*0.55,y+r*0.25,r*0.38,null); circ(c,x+d*r*0.55,y+r*0.25,r*0.05,INK,false); } c.strokeStyle=PAL.tomato; c.lineWidth*=1.4; c.beginPath(); c.moveTo(x-r*0.55,y+r*0.25); c.lineTo(x-r*0.1,y-r*0.3); c.lineTo(x+r*0.4,y-r*0.3); c.lineTo(x+r*0.55,y+r*0.25); c.moveTo(x-r*0.1,y-r*0.3); c.lineTo(x,y+r*0.25); c.lineTo(x+r*0.4,y-r*0.3); c.stroke(); _line(c,s); c.beginPath(); c.moveTo(x+r*0.4,y-r*0.3); c.lineTo(x+r*0.35,y-r*0.5); c.lineTo(x+r*0.55,y-r*0.55); c.stroke(); break; }
    case "kakku": { rrect(c,x-r*0.8,y-r*0.1,r*1.6,r*0.85,r*0.1,"#f7b2c4"); c.beginPath(); c.moveTo(x-r*0.8,y+r*0.15); for (let i=0;i<=8;i++) c.quadraticCurveTo(x-r*0.8+(i-0.5)*r*0.2,y+r*0.35,x-r*0.8+i*r*0.2,y+r*0.15); c.stroke(); rrect(c,x-r*0.06,y-r*0.6,r*0.12,r*0.5,2,PAL.sky); ell(c,x,y-r*0.75,r*0.08,r*0.14,0,PAL.sun); break; }
    case "mehiläinen": { const d=o.flip?-1:1; c.globalAlpha=0.85; ell(c,x-d*r*0.1,y-r*0.55,r*0.3,r*0.4,-0.3*d,"#eaf6ff"); ell(c,x+d*r*0.25,y-r*0.5,r*0.25,r*0.35,0.3*d,"#eaf6ff"); c.globalAlpha=1; ell(c,x,y,r*0.75,r*0.5,0,PAL.sun);
      c.save(); c.beginPath(); c.ellipse(x,y,r*0.75,r*0.5,0,0,TAU); c.clip(); c.fillStyle=INK; for (const k of [-0.25,0.15]) c.fillRect(x+k*r,y-r,r*0.18,r*2); c.restore(); ell(c,x,y,r*0.75,r*0.5,0,null); circ(c,x+d*r*0.5,y-r*0.1,r*0.07,INK,false); break; }
    case "perhonen": { const col=o.color||PAL.plum, f=o.flap??1; for (const d of [-1,1]){ ell(c,x+d*r*0.45*f,y-r*0.3,r*0.5*f,r*0.45,d*0.3,col); ell(c,x+d*r*0.35*f,y+r*0.35,r*0.35*f,r*0.3,-d*0.3,col); circ(c,x+d*r*0.45*f,y-r*0.3,r*0.14*f,"#fff",false); }
      ell(c,x,y,r*0.1,r*0.55,0,INK); c.beginPath(); c.moveTo(x,y-r*0.5); c.lineTo(x-r*0.2,y-r*0.85); c.moveTo(x,y-r*0.5); c.lineTo(x+r*0.2,y-r*0.85); c.stroke(); break; }
    case "sieni": { rrect(c,x-r*0.2,y-r*0.1,r*0.4,r*0.8,r*0.12,"#fbe6cc"); c.beginPath(); c.moveTo(x-r*0.85,y); c.quadraticCurveTo(x-r*0.8,y-r*0.9,x,y-r*0.9); c.quadraticCurveTo(x+r*0.8,y-r*0.9,x+r*0.85,y); c.closePath(); c.fillStyle=PAL.tomato; c.fill(); c.stroke(); for (const [dx,dy] of [[-0.4,-0.35],[0.1,-0.6],[0.45,-0.25]]) circ(c,x+dx*r,y+dy*r,r*0.1,"#fff",false); break; }
    case "raketti": { c.beginPath(); c.moveTo(x,y-r); c.quadraticCurveTo(x+r*0.45,y-r*0.4,x+r*0.3,y+r*0.5); c.lineTo(x-r*0.3,y+r*0.5); c.quadraticCurveTo(x-r*0.45,y-r*0.4,x,y-r); c.fillStyle="#eee"; c.fill(); c.stroke(); circ(c,x,y-r*0.2,r*0.16,PAL.sky); for (const d of [-1,1]) poly(c,[[x+d*r*0.3,y+r*0.1],[x+d*r*0.6,y+r*0.6],[x+d*r*0.3,y+r*0.5]],PAL.tomato); poly(c,[[x-r*0.18,y+r*0.5],[x+r*0.18,y+r*0.5],[x,y+r*0.95]],PAL.orange); break; }
    case "ksylofoni": { const cols=[PAL.tomato,PAL.orange,PAL.sun,PAL.leaf,PAL.sky,PAL.plum]; cols.forEach((col,i)=>{ const h=r*(1.5-i*0.15); rrect(c,x-r*0.95+i*r*0.33,y-h/2,r*0.26,h,r*0.06,col); }); c.beginPath(); c.moveTo(x+r*0.2,y+r*0.9); c.lineTo(x+r*0.9,y+r*0.2); c.stroke(); circ(c,x+r*0.9,y+r*0.2,r*0.12,PAL.brown); break; }
    case "rumpu": { ell(c,x,y+r*0.5,r*0.85,r*0.28,0,PAL.tomato); c.fillStyle=PAL.tomato; c.fillRect(x-r*0.85,y-r*0.3,r*1.7,r*0.8); c.beginPath(); c.moveTo(x-r*0.85,y-r*0.3); c.lineTo(x-r*0.85,y+r*0.5); c.moveTo(x+r*0.85,y-r*0.3); c.lineTo(x+r*0.85,y+r*0.5); c.stroke(); ell(c,x,y-r*0.3,r*0.85,r*0.28,0,"#fdf1dc");
      c.beginPath(); for (let i=0;i<5;i++){ const xx=x-r*0.85+i*r*0.42; c.moveTo(xx,y-r*0.1+(i%2)*0.0); c.lineTo(xx+r*0.21,y+r*0.6); } c.stroke(); for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*r*0.2,y-r*0.45); c.lineTo(x+d*r*0.8,y-r*1.0); c.stroke(); circ(c,x+d*r*0.8,y-r*1.0,r*0.1,PAL.sun); } break; }
    case "kello": { c.beginPath(); c.moveTo(x-r*0.75,y+r*0.45); c.quadraticCurveTo(x-r*0.55,y+r*0.2,x-r*0.5,y-r*0.2); c.quadraticCurveTo(x-r*0.45,y-r*0.75,x,y-r*0.75); c.quadraticCurveTo(x+r*0.45,y-r*0.75,x+r*0.5,y-r*0.2); c.quadraticCurveTo(x+r*0.55,y+r*0.2,x+r*0.75,y+r*0.45); c.closePath(); c.fillStyle=PAL.sun; c.fill(); c.stroke(); circ(c,x,y+r*0.55,r*0.14,PAL.orange); circ(c,x,y-r*0.85,r*0.1,PAL.orange); break; }
    case "marakassi": { for (const d of [-1,1]){ c.save(); c.translate(x+d*r*0.35,y); c.rotate(d*0.35); rrect(c,-r*0.08,r*0.1,r*0.16,r*0.8,r*0.06,PAL.brown); ell(c,0,-r*0.25,r*0.35,r*0.45,0,d<0?PAL.teal:PAL.plum); c.fillStyle="#fff"; for (const k of [-0.4,-0.1,0.2]) { c.beginPath(); c.arc(k*r*0.5,-r*0.25+k*r*0.3,r*0.05,0,TAU); c.fill(); } c.restore(); } break; }
    case "piano": { rrect(c,x-r*0.95,y-r*0.55,r*1.9,r*1.1,r*0.1,"#fff"); for (let i=1;i<6;i++){ c.beginPath(); c.moveTo(x-r*0.95+i*r*0.317,y-r*0.55); c.lineTo(x-r*0.95+i*r*0.317,y+r*0.55); c.stroke(); } for (const i of [1,2,4,5]) rrect(c,x-r*0.95+i*r*0.317-r*0.08,y-r*0.55,r*0.16,r*0.6,2,INK); break; }
    case "torvi": { c.beginPath(); c.moveTo(x-r*0.9,y-r*0.08); c.lineTo(x+r*0.3,y-r*0.12); c.lineTo(x+r*0.9,y-r*0.5); c.lineTo(x+r*0.9,y+r*0.5); c.lineTo(x+r*0.3,y+r*0.12); c.lineTo(x-r*0.9,y+r*0.08); c.closePath(); c.fillStyle=PAL.sun; c.fill(); c.stroke(); ell(c,x+r*0.9,y,r*0.12,r*0.5,0,PAL.orange); for (const k of [-0.3,0,0.3]) rrect(c,x+k*r-r*0.05,y-r*0.38,r*0.1,r*0.28,2,PAL.orange); break; }
    case "myyränkolo": { ell(c,x,y,r*0.95,r*0.32,0,"#5a3e30"); ell(c,x,y-r*0.05,r*0.75,r*0.18,0,"#2b1d17",false); break; }
    case "ikkuna": { const open=o.open||0; rrect(c,x-r,y-r,r*2,r*2,r*0.12,o.noPane?null:"#4f6fa8"); // ikkunaluukut
      const w=r*(1-open*0.9); rrect(c,x-r,y-r,w,r*2,r*0.12,o.color||PAL.teal); rrect(c,x+r-w,y-r,w,r*2,r*0.12,o.color||PAL.teal);
      if (open<0.5){ for (const d of [-1,1]) { c.beginPath(); for (let k=-2;k<=2;k++){ c.moveTo(x+d*r*0.15+(d<0?-w:0)+d*0,y+k*r*0.35); } c.stroke(); circ(c,x+d*r*0.12*(1-open),y,r*0.07,PAL.sun); } }
      rrect(c,x-r*1.12,y+r*0.95,r*2.24,r*0.2,r*0.05,"#f6d6a8"); break; }
    case "hattu-pipo": { c.beginPath(); c.moveTo(x-r*0.8,y+r*0.3); c.quadraticCurveTo(x-r*0.8,y-r*0.7,x,y-r*0.7); c.quadraticCurveTo(x+r*0.8,y-r*0.7,x+r*0.8,y+r*0.3); c.closePath(); c.fillStyle=o.color||PAL.tomato; c.fill(); c.stroke(); rrect(c,x-r*0.85,y+r*0.1,r*1.7,r*0.35,r*0.15,"#fff"); circ(c,x,y-r*0.8,r*0.22,"#fff"); break; }
    case "hattu-kruunu": { poly(c,[[x-r*0.8,y+r*0.35],[x-r*0.8,y-r*0.5],[x-r*0.4,y-r*0.1],[x,y-r*0.7],[x+r*0.4,y-r*0.1],[x+r*0.8,y-r*0.5],[x+r*0.8,y+r*0.35]],PAL.sun); for (const k of [-0.5,0,0.5]) circ(c,x+k*r,y+r*0.15,r*0.1,k?PAL.sky:PAL.tomato); break; }
    case "hattu-lippis": { c.beginPath(); c.moveTo(x-r*0.7,y+r*0.25); c.quadraticCurveTo(x-r*0.7,y-r*0.6,x,y-r*0.6); c.quadraticCurveTo(x+r*0.7,y-r*0.6,x+r*0.7,y+r*0.25); c.closePath(); c.fillStyle=o.color||PAL.sky; c.fill(); c.stroke(); ell(c,x+r*0.7,y+r*0.25,r*0.55,r*0.14,0,o.color||PAL.sky); circ(c,x,y-r*0.62,r*0.08,PAL.sun); break; }
    case "hattu-juhla": { poly(c,[[x-r*0.6,y+r*0.35],[x,y-r*1.0],[x+r*0.6,y+r*0.35]],o.color||PAL.plum); for (const [dx,dy] of [[-0.15,0],[0.15,-0.3],[0,0.2]]) circ(c,x+dx*r,y+dy*r,r*0.08,PAL.sun,false); circ(c,x,y-r*1.05,r*0.15,PAL.pink); break; }
    case "huivi": { const col=o.color||PAL.tomato; rrect(c,x-r*0.9,y-r*0.25,r*1.8,r*0.5,r*0.2,col); rrect(c,x+r*0.2,y,r*0.35,r*0.9,r*0.1,col); c.globalAlpha=0.35; c.fillStyle="#fff"; for (let k=-0.6;k<0.9;k+=0.4) c.fillRect(x+k*r,y-r*0.25,r*0.15,r*0.5); c.globalAlpha=1; break; }
    case "lasit": { const col=o.color||INK; c.lineWidth*=1.3; if (o.style==="tähti"){ for (const d of [-1,1]) drawThing(c,"tähti",x+d*r*0.45,y,r*1.0,{color:col}); } else { for (const d of [-1,1]) { circ(c,x+d*r*0.45,y,r*0.32,o.style==="aurinko"?INK:"rgba(214,240,255,.5)"); } } c.beginPath(); c.moveTo(x-r*0.15,y); c.lineTo(x+r*0.15,y); c.stroke(); break; }
    case "nuoli": { circ(c,x,y,r,"#fffdf6"); poly(c,[[x-r*0.62,y],[x-r*0.05,y-r*0.55],[x-r*0.05,y-r*0.22],[x+r*0.6,y-r*0.22],[x+r*0.6,y+r*0.22],[x-r*0.05,y+r*0.22],[x-r*0.05,y+r*0.55]],o.color||"#ff6a3d"); break; }
    case "ratas": { c.save(); c.translate(x,y); c.beginPath(); for (let i=0;i<16;i++){ const rr=i%2?r*0.62:r*0.82; const a0=i/16*TAU, a1=(i+1)/16*TAU; c.lineTo(Math.cos(a0)*rr,Math.sin(a0)*rr); c.lineTo(Math.cos(a1)*rr,Math.sin(a1)*rr); } c.closePath(); c.fillStyle=o.color||"#8d8aa0"; c.fill(); c.stroke(); circ(c,0,0,r*0.28,"#fffdf6"); c.restore(); break; }
    default: circ(c,x,y,r,o.color||PAL.sky);
  }
  c.restore();
}

/* Koko koira (pukeutumispeliin) */
function drawDogBody(c, x, y, s, wear={}, mood={}){
  c.save(); _line(c,s);
  const r=s*0.4;
  for (const d of [-1,1]) { ell(c,x+d*r*0.45,y+r*1.95,r*0.28,r*0.2,0,"#d9a066"); ell(c,x+d*r*0.85,y+r*1.1+(mood.wave&&d>0?-r*0.4:0),r*0.2,r*0.42,d*(mood.wave&&d>0?-0.9:0.5),"#d9a066"); }
  ell(c,x,y+r*1.35,r*0.75,r*0.7,0,"#d9a066"); ell(c,x,y+r*1.45,r*0.45,r*0.45,0,"#fbe6cc");
  drawAnimal(c,"koira",x,y+r*0.15,s*0.95,mood);
  c.restore();
  if (wear.huivi) drawThing(c,"huivi",x,y+r*1.05,s*0.9,{color:wear.huivi});
  if (wear.lasit) drawThing(c,"lasit",x,y+r*0.02,s*0.8,{style:wear.lasit, color:wear.lasit==="tähti"?PAL.pink:INK});
  if (wear.hattu) drawThing(c,"hattu-"+wear.hattu,x,y-r*0.72,s*0.85,{});
}

/* Pieni piirtoalusta DOM-elementteihin (valikon kuvakkeet, valintakortit) */
function artCanvas(draw, w=400, h=400){
  const d=Math.min(2, window.devicePixelRatio||1); // terävä myös suurilla skaalauksilla
  const cv=document.createElement("canvas"); cv.width=Math.round(w*d); cv.height=Math.round(h*d); cv.className="art"; const c=cv.getContext("2d");
  cv.redraw = (fn)=>{ c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,w,h); (fn||draw)(c,w,h); }; cv.redraw(); return cv;
}
