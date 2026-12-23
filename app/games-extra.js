"use strict";
/* =========================================================================
   Katseleikit – lisäleikit (erillinen tiedosto, ladataan games.js:n jälkeen)
   1 Katso ja kokeile: Katsekaveri, Sadepilvi
   2 Tutki ja löydä:   Tähtitaivas, Lehtikasa
   3 Osu kohteeseen:   Omenapuu, Tulikärpäset
   4 Valitse:          Väritä, Kyllä vai ei, rakennuspelit Synttärikakku, Oma auto, Jäätelö, Pizza, Akvaario, Ilotulitus; vanhat Ruoki eläin, Pue koira, Etsi oikea, Muistipeli uudella tyylillä (Soittorasia ja Väritä poistettu)
   Heittopelit (taso 3): Pullot aidalla, Tikanheitto, Keilailu, Palikkatorni, Lumipallot, Purkkitorni
   Bändi: 6 omaa kappaletta; kappale vaihtuu itsestään noin minuutin välein (esirippu + aplodit) ja joka avauskerralla, soittajat päälle/pois katseella (Band-sekvensseri)
   Soittimet: 14 soitinta (Synth-äänet), Soittorasia käyttää niitä, Piano-leikki tasolla 1
   Kaikki kuvat piirretään koodilla. Leikit noudattavat asetuksia:
   kohteiden koko (sizeMul), liikkeen nopeus (SPEEDS), viiveaika (S.dwell),
   valintoja kerralla (S.choices), valinta-alueiden koko (.choices-ruudukko)
   ja katseen tasoitus (P on jo tasoitettu katsepiste).
   Leikit toimivat ilman lukemista: palaute ensisijaisesti äänellä, puheella
   ja kuvalla. Pisteet saavat näkyä vain pienenä ja hillittynä (smallHud).
   Tulosseuranta: viipymävalinnat lasketaan automaattisesti; muut osumat
   ja väärät vastaukset kirjataan Stats.hit()/Stats.miss() -kutsuilla.
   ========================================================================= */

/* Taso-ruudukko: kun leikkejä on yli 6, mahtuu riville 4 kuvaa (2 riviä riittää 8 leikille) */
(function(){ const st=document.createElement("style");
  st.textContent=".tgrid:has(> .gtile:nth-child(7)){ max-width:calc(var(--th) * 4.4 + 3 * (3vw + (1 - var(--area)) * 10vw)); }";
  document.head.appendChild(st); })();

/* Pieni, hillitty pistemäärä oikeaan yläkulmaan (ei pääosassa) */
function smallHud(){ const h=el("div","hud","0"); h.style.cssText="font-size:2.6vh;padding:.2vh .9vw;opacity:.6;border-width:3px;box-shadow:none;"; UI.appendChild(h); return h; }

/* Pidä kohteet poissa takaisin-napin (vasen yläkulma) ja pistetaulun (oikea yläkulma) alta */
function xClearOfCorners(x,y,r){ /* takaisin-nappi: left max(4vw,44px), top max(5vh,36px), koko 12vh */ const bw=Math.max(170, Math.max(W*0.04,44)+H*0.12+20)+r, bh=Math.max(170, Math.max(H*0.05,36)+H*0.12+20)+r; return !((x<bw || x>W-bw*1.3) && y<bh); }

/* ===================== 1. KATSO JA KOKEILE ===================== */

/* Katsekaveri: iso kaveri seuraa katsetta silmillään, ja kun sitä katsoo, se tekee tempun */
const BUDDY_COLS=["#7cc36b","#5bb8e8","#f79d4a","#a27bd6","#f59fb8","#43b6a5","#ffc845"];
function drawBuddy(c,x,y,r,col,o={}){
  c.save(); _line(c,r*1.6);
  const lx=o.lx||0, ly=o.ly||0, wave=o.wave||0;
  // jalat ja kädet
  for (const d of [-1,1]) ell(c,x+d*r*0.45,y+r*0.9,r*0.26,r*0.16,0,col);
  for (const d of [-1,1]){ const up = d>0 ? wave : 0; c.save(); c.translate(x+d*r*0.95,y+r*0.15); c.rotate(d*(0.5-up*1.6)); ell(c,0,-up*r*0.2,r*0.16,r*0.34,0,col); c.restore(); }
  // tupsut päälaella
  for (const d of [-0.22,0,0.22]){ c.beginPath(); c.moveTo(x+d*r,y-r*0.88); c.quadraticCurveTo(x+d*r*1.8,y-r*1.25,x+d*r*0.6+r*0.08,y-r*1.18); c.stroke(); }
  // vartalo
  ell(c,x,y,r,r*0.92,0,col);
  c.save(); c.globalAlpha=0.35; ell(c,x,y+r*0.35,r*0.55,r*0.42,0,"#ffffff",false); c.restore();
  // posket
  c.save(); c.globalAlpha=0.5; for (const d of [-1,1]) ell(c,x+d*r*0.62,y+r*0.12,r*0.13,r*0.08,0,"#ef6351",false); c.restore();
  // silmät
  for (const d of [-1,1]){ const ex=x+d*r*0.34, ey=y-r*0.22, er=r*0.25;
    if (o.blink){ c.beginPath(); c.arc(ex,ey,er*0.7,0.2,Math.PI-0.2); c.stroke(); continue; }
    if (o.happy){ c.beginPath(); c.arc(ex,ey+er*0.3,er*0.7,Math.PI+0.3,TAU-0.3); c.stroke(); continue; }
    circ(c,ex,ey,er,"#ffffff");
    const px=ex+lx*er*0.48, py=ey+ly*er*0.48; circ(c,px,py,er*0.5,INK,false); circ(c,px-er*0.17,py-er*0.18,er*0.16,"#ffffff",false); }
  // suu
  const my=y+r*0.28;
  if (o.mouth==="open"){ ell(c,x,my+r*0.05,r*0.22,r*0.17,0,"#7a2e3a"); c.save(); c.beginPath(); c.ellipse(x,my+r*0.05,r*0.22,r*0.17,0,0,TAU); c.clip(); ell(c,x,my+r*0.2,r*0.14,r*0.09,0,"#f59fb8",false); c.restore(); }
  else if (o.mouth==="o"){ ell(c,x,my+r*0.05,r*0.09,r*0.11,0,"#7a2e3a"); }
  else { c.beginPath(); c.arc(x,my-r*0.08,r*0.2,0.35,Math.PI-0.35); c.stroke(); }
  c.restore();
}
const BUDDY_TRICKS=["hyppy","pyörähdys","väri","nauru","kasva","tähdet"];
const Buddy = {
  start(){ this.t=0; this.col=pick(BUDDY_COLS); this.trick=null; this.tt=0; this.blinkT=rand(2,4); this.blink=0; this.away=0; this.lx=0; this.ly=0;
    this.o={x:W/2,y:H/2,r:100,prog:0}; this.resize(); this.order=[];
    this.tg=circleTarget(this.o,()=>this.doTrick(),{repeat:true,pad:1.05}); ask("Katso kaveria!"); },
  resize(){ if (!this.o) return; this.o.x=W/2; this.o.y=H*0.53; this.o.r=Math.min(H*0.34, 230*U*sizeMul()); },
  doTrick(){ if (this.trick) return; if (!this.order.length) this.order=shuffle(BUDDY_TRICKS.slice());
    const k=this.order.pop(); this.trick={kind:k,dur:k==="kasva"?1.8:1.5}; this.tt=0; this.tg.enabled=false; const o=this.o;
    if (k==="hyppy"){ Snd.boing(); later(500,()=>Snd.boing()); }
    if (k==="pyörähdys"){ Snd.tone(300,0.9,"sine",0.2,0,3); }
    if (k==="väri"){ const old=this.col; this.col=pick(BUDDY_COLS.filter(x=>x!==old)); burst(o.x,o.y,50,{color:this.col}); Snd.chime(); }
    if (k==="nauru"){ [9,7,9,7,5].forEach((n,i)=>Snd.note(n,0.16,"sine",0.18,i*0.13)); say("Hihii!"); }
    if (k==="kasva"){ Snd.tone(200,0.8,"triangle",0.15,0,2.5); later(900,()=>Snd.tone(500,0.6,"triangle",0.15,0,0.4)); }
    if (k==="tähdet"){ burst(o.x,o.y-o.r*0.9,60,{kind:"star",up:500,max:600}); Snd.success(); } },
  update(dt){ this.t+=dt; const o=this.o;
    // silmät seuraavat katsetta
    const dx=P.x-o.x, dy=P.y-(o.y-o.r*0.22), d=Math.hypot(dx,dy)||1, k=Math.min(1,d/(o.r*1.4));
    this.lx+=(dx/d*k-this.lx)*Math.min(1,dt*10); this.ly+=(dy/d*k-this.ly)*Math.min(1,dt*10);
    this.blinkT-=dt; if (this.blinkT<=0){ this.blink=0.15; this.blinkT=rand(2.5,5); } if (this.blink>0) this.blink-=dt;
    if (d>o.r*1.3) this.away+=dt; else this.away=0;
    if (this.trick){ this.tt+=dt; if (this.tt>=this.trick.dur){ this.trick=null; this.tg.enabled=true; } } },
  draw(){ bgHills("#d9f0fb","#b6e2a1","#9fd68c"); const o=this.o; let x=o.x, y=o.y, r=o.r, rot=0, sx=1, sy=1, mouth="smile", happy=false, wave=0;
    if (o.prog>0){ mouth="o"; }
    const tr=this.trick;
    if (tr){ const k=this.tt/tr.dur; happy=true; mouth="open";
      if (tr.kind==="hyppy"){ y-=Math.abs(Math.sin(k*TAU))*Math.min(r*0.45,Math.max(0,o.y-r*1.3)); const sq=Math.max(0,Math.cos(k*TAU*2))*0.08; sx=1+sq; sy=1-sq; }
      if (tr.kind==="pyörähdys"){ rot=ease(k)*TAU; }
      if (tr.kind==="väri"){ const p=Math.sin(k*Math.PI)*0.12; sx=1+p; sy=1+p; }
      if (tr.kind==="nauru"){ x+=Math.sin(k*60)*r*0.04; sy=1+Math.sin(k*40)*0.04; }
      if (tr.kind==="kasva"){ const p=Math.sin(Math.min(1,k*1.1)*Math.PI)*0.3; sx=1+p; sy=1+p; mouth="o"; happy=false; }
      if (tr.kind==="tähdet"){ wave=Math.abs(Math.sin(k*TAU)); y-=Math.sin(k*Math.PI)*r*0.1; } }
    else if (this.away>4){ wave=Math.abs(Math.sin(this.t*5)); }
    else { sy=1+Math.sin(this.t*2.2)*0.02; }
    // varjo
    G.save(); G.globalAlpha=0.18; G.fillStyle="#2d2a32"; G.beginPath(); G.ellipse(o.x,o.y+r*1.05,r*0.8*(1-(o.y-y)/(r*1.2)),r*0.12,0,0,TAU); G.fill(); G.restore();
    G.save(); G.translate(x,y); G.rotate(rot); G.translate(-x,-y); G.translate(x,y+r*0.9); G.scale(sx,sy); G.translate(-x,-y-r*0.9);
    drawBuddy(G,x,y,r,this.col,{lx:this.lx,ly:this.ly,blink:this.blink>0&&!tr,happy,mouth,wave});
    G.restore();
    if (o.prog>0 && !tr) ringArc(G,o.x,o.y,r*1.12,o.prog,"#ffc845",14*U); }
};

/* Sadepilvi: katso kukkaa (tai sen multaa), pilvi liukuu sen yläpuolelle ja sataa. Sade kasvattaa kukat.
   Katsekohde on kukka eikä pilvi, jotta kasvun näkee. Pilven katsominen sataa myös. */
const RainCloud = {
  start(){ this.t=0; this.drops=[]; this.cx=W/2; this.sndT=0; this.newRound(); },
  newRound(){ resetTargets(); const n=S.size>=3?4:5; this.plants=[]; this.done=false; this.sunT=0;
    const cols=shuffle(["#ef6351","#f59fb8","#a27bd6","#ffc845","#5bb8e8","#f79d4a"]);
    for (let i=0;i<n;i++) this.plants.push({fx:(i+0.5)/n, g:0, col:cols[i%cols.length], bloomed:false, wig:0, hop:0, get x(){ return this.fx*W; }, get y(){ return H*0.8; }});
    ask("Katso kukkaa, niin pilvi tuo sateen."); },
  resize(){},
  cloudR(){ return Math.min(W*0.16, 300*U*sizeMul()*0.4); },
  update(dt){ this.t+=dt; this.sndT-=dt; const r=this.cloudR(), cy=H*0.2;
const gy=H*0.8, pw0=W/this.plants.length, pi=Math.floor(clamp(P.x,0,W-1)/pw0), tp=this.plants[pi];
    // toisesta vihjeestä alkaen (big) vihjattu kukka saa sateen myös naapurina olevan valmiin kukan kohdalta
    const hp=this.plants.find(p=>p.big&&!p.bloomed), nearHp=hp && P.y>cy+r*0.6 && (tp===hp || (tp.bloomed && Math.abs(P.x-hp.x)<pw0*0.95));
    const wantX=nearHp?hp.x:P.x;
    this.cx+=(clamp(wantX,r*1.1,W-r*1.1)-this.cx)*Math.min(1,dt*1.6*SPEEDS[S.speed].m);
    const atCloud = Math.abs(P.x-this.cx)<r*1.3 && P.y>cy-r*1.2 && P.y<cy+r*1.1;
    // katse kukan kohdalla: kukan yläpuolelta (pilven alta) multaan asti
    this.lookPlant = (P.y>cy+r*0.6 && P.y<gy+H*0.12 && tp && !tp.bloomed && Math.abs(P.x-tp.fx*W)<pw0*0.45) ? tp : nearHp ? hp : null;
    this.raining = !this.done && (atCloud || (this.lookPlant && Math.abs(wantX-this.cx)<r*1.0));
    if (this.raining){ for (let i=0;i<Math.ceil(dt*55);i++) this.drops.push({x:this.cx+rand(-r*0.85,r*0.85), y:cy+r*0.3, vy:rand(600,800)*U});
      if (this.sndT<=0){ Snd.noise(0.12,0.05,4500,0,0.8); this.sndT=0.08; } }
    const pw=W/this.plants.length;
    for (let i=this.drops.length-1;i>=0;i--){ const d=this.drops[i]; d.y+=d.vy*dt;
      if (d.y>=gy){ this.drops.splice(i,1); if (Math.random()<0.15) parts.push({x:d.x,y:gy,vx:rand(-80,80)*U,vy:-rand(80,160)*U,life:0.4,t:0,r:5*U,c:"#7cc8f0",kind:"dot",rot:0,vr:0,g:600});
        const pl=this.plants[Math.floor(d.x/pw)]; if (pl && Math.abs(d.x-pl.fx*W)<pw*0.42 && pl.g<1){ pl.g=Math.min(1,pl.g+0.0085); pl.wig=0.3; Hint.poke();
          if (pl.g>=1 && !pl.bloomed){ pl.bloomed=true; if (window.Stats) Stats.hit(); Snd.chime(); const nt=4+this.plants.filter(p=>p.bloomed).length; Snd.note(nt,0.5,"triangle",0.18); this.replay(pl,nt); burst(pl.fx*W,gy-this.plantS()*0.88,30,{color:pl.col});
            if (this.plants.every(p=>p.bloomed)) this.finish(); } } } }
    for (const p of this.plants){ if (p.wig>0) p.wig-=dt; if (p.hop>0){ p.hop+=dt; if (p.hop>0.7) p.hop=0; } }
    if (this.done) this.sunT+=dt; },
  // Valmis kukka hyppää ja soi, kun katse palaa siihen
  replay(p,nt){ const t=replayTarget(p,()=>{ p.hop=0.001; Snd.note(nt,0.5,"triangle",0.2); Snd.note(nt+2,0.5,"triangle",0.13,0.14); }); t.hit=(x,y)=>{ const s=this.plantS(); return dist(x,y,p.x,p.y-s*0.7)<=s*0.6; }; },
  hint(n){ hintAt(this,this.plants.filter(p=>!p.bloomed),n,()=>Snd.chime()); },
  finish(){ this.done=true; Hint.off(); later(600,()=>celebrate("Kaikki kukat kasvoivat!")); later(6500,()=>this.newRound()); },
  plantS(){ return Math.min(W/this.plants.length*0.7, 170*U*sizeMul()); },
  draw(){ const gy=H*0.8, r=this.cloudR(), cy=H*0.2;
    bgFlat(this.done?"#bfe6f7":"#cfd9e6");
    if (this.done){ // sateenkaari ja aurinko
      const k=ease(this.sunT/1.5), rr=Math.min(W,H)*0.55; G.save(); G.globalAlpha=k; G.lineWidth=rr*0.07;
      ["#ef6351","#f79d4a","#ffc845","#7cc36b","#5bb8e8","#a27bd6"].forEach((c,i)=>{ G.strokeStyle=c; G.beginPath(); G.arc(W/2,gy,rr-i*rr*0.07,Math.PI,TAU); G.stroke(); }); G.restore();
      drawThing(G,"aurinko",W*0.86,H*0.17-(1-k)*H*0.2,170*U,{rot:this.t*0.3}); }
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#9fd68c"; G.fillRect(0,gy,W,H-gy); G.beginPath(); G.moveTo(0,gy); G.lineTo(W,gy); G.stroke();
    G.fillStyle="#a0673f"; G.globalAlpha=0.25; G.fillRect(0,gy+H*0.08,W,H*0.12); G.globalAlpha=1;
    // kasvit
    const sMax=this.plantS();
    for (const p of this.plants){ const x=p.fx*W, hi=!p.bloomed && isHinted(this,p), sw=hi?Math.sin(Hint.t*8)*0.2:p.wig>0?Math.sin(this.t*30)*0.04:Math.sin(this.t*1.5+x)*0.02;
      if (this.lookPlant===p){ G.save(); G.globalAlpha=0.35+0.15*Math.sin(this.t*5); ell(G,x,gy+4*U,sMax*0.45,sMax*0.14,0,"#fffdf6"); G.restore(); }
      G.lineWidth=5*U; G.strokeStyle=INK; ell(G,x,gy+4*U,sMax*0.32,sMax*0.09,0,"#8a5a35");
      if (hi) hintGlow(x,gy-sMax*(p.g<0.06?0.25:0.6),sMax*0.42,"255,253,246");
      if (hi && p.g<0.06){ hintTurn(x,gy,()=>drawThing(G,"nuppu",x,gy-sMax*0.4,sMax*0.45,{color:"#7cc36b"}),0.2); continue; } // siemenestä kurkistaa verso
      if (p.g<0.06){ ell(G,x,gy-4*U,sMax*0.06,sMax*0.05,0,"#c9a58a"); continue; }
      const s=sMax*(0.3+0.7*Math.min(1,p.g/0.6)); G.save(); G.translate(x,gy-hopK(p.hop)*s*0.3); G.rotate(sw); G.translate(-x,-gy);
      if (p.g<0.6) drawThing(G,"nuppu",x,gy-s*0.88,s,{color:p.g<0.3?"#7cc36b":p.col});
      else drawThing(G,"kukka",x,gy-s*0.88,s,{color:p.col,open:ease((p.g-0.6)/0.4),rot:p.hop>0?ease(p.hop/0.7)*TAU:0});
      G.restore(); }
    // sadepisarat
    G.strokeStyle="#4a90c8"; G.lineWidth=Math.max(2,5*U); G.lineCap="round"; G.beginPath();
    for (const d of this.drops){ G.moveTo(d.x,d.y); G.lineTo(d.x,d.y+18*U); } G.stroke();
    // pilvi kasvoineen
    const bob=Math.sin(this.t*1.5)*6*U, x=this.cx, y=cy+bob;
    if (!this.done || this.sunT<1.5){ G.save(); if (this.done) G.globalAlpha=1-clamp(this.sunT/1.5,0,1);
      drawThing(G,"pilvi",x,y,r/0.4); G.lineWidth=Math.max(3,6*U); G.strokeStyle=INK;
      for (const d of [-1,1]){ if (this.raining){ G.beginPath(); G.arc(x+d*r*0.28,y-r*0.05,r*0.09,Math.PI+0.3,TAU-0.3); G.stroke(); } else circ(G,x+d*r*0.28,y-r*0.05,r*0.06,INK,false); }
      G.beginPath(); if (this.raining) G.arc(x,y+r*0.08,r*0.14,0.2,Math.PI-0.2); else G.arc(x,y+r*0.12,r*0.1,0.4,Math.PI-0.4); G.stroke();
      G.restore(); } }
};

/* ===================== 2. TUTKI JA LÖYDÄ ===================== */

/* Tähtitaivas: katso himmeitä tähtiä, ne syttyvät ja muodostavat tähtikuvion */
const SKY_SHAPES = DOT_SHAPES.filter(s=>s.pts.length>3);
const StarSky = {
  start(){ this.order=shuffle(SKY_SHAPES.slice()); this.idx=-1; this.t=0; this.shoot=null; this.shootT=rand(4,8);
    this.bg=Array.from({length:140},()=>({x:Math.random(),y:Math.random(),r:rand(1,2.6),p:rand(0,6)})); this.next(); },
  resize(){ this.layout(); },
  next(){ this.idx=(this.idx+1)%this.order.length; this.sh=this.order[this.idx]; this.done=false; this.fill=0; this.stars=[]; this.layout(); ask("Katso tähtiä, niin ne syttyvät."); },
  layout(){ resetTargets(); const bw=Math.min(W*0.78,H*1.05), bh=H*0.74, bx=(W-bw)/2, by=H*0.16, r=40*U*sizeMul();
    const old=this.stars||[]; const same=old.length===this.sh.pts.length;
    this.stars=this.sh.pts.map((p,i)=>({x:bx+p[0]*bw, y:by+p[1]*bh, r, i, prog:0, lit:same&&old[i].lit, lt:same?old[i].lt:0, nt:same?old[i].nt:0, hop:0}));
    // Työnnä liian lähekkäiset tähdet erilleen, jotta osuma-alueet eivät mene päällekkäin
    const minD=r*3.4; for (let it=0;it<60;it++){ let moved=false;
      for (let a=0;a<this.stars.length;a++) for (let b=a+1;b<this.stars.length;b++){ const A=this.stars[a], B=this.stars[b]; let dx=B.x-A.x, dy=B.y-A.y, d=Math.hypot(dx,dy);
        if (d<minD){ if (d<0.01){ dx=1; dy=0; d=1; } const push=(minD-d)/2; A.x-=dx/d*push; A.y-=dy/d*push; B.x+=dx/d*push; B.y+=dy/d*push; moved=true; } }
      for (const q of this.stars){ q.x=clamp(q.x,r*2,W-r*2); q.y=clamp(q.y,H*0.13,H*0.92); }
      if (!moved) break; }
    for (const s of this.stars) if (s.lit) this.replay(s); else s.tg=circleTarget(s,()=>this.light(s),{mul:0.8,pad:1.6}); },
  // Syttynyt tähti pyörähtää ja soittaa oman sävelensä, kun katse palaa siihen
  replay(s){ replayTarget(s,()=>{ s.hop=0.001; Snd.note(s.nt,0.6,"sine",0.22); Snd.note(s.nt+2,0.5,"sine",0.12,0.14); burst(s.x,s.y,8,{kind:"star",color:"#fff3b0",gravity:60,max:200}); },s.r*1.6); },
  hint(n){ hintAt(this,this.stars.filter(s=>!s.lit),n,s=>{ Snd.note(8,0.5,"sine",0.18); Snd.note(10,0.6,"sine",0.14,0.15); },this.stars[0].r*1.6); },
  light(s){ s.lit=true; s.lt=0; Dwell.remove(s.tg); const n=this.stars.filter(x=>x.lit).length; s.nt=3+n; this.replay(s); Snd.note(s.nt,0.6,"sine",0.2); Snd.note(10,0.4,"sine",0.06,0.05);
    burst(s.x,s.y,18,{kind:"star",color:"#fff3b0",gravity:60,max:250});
    if (this.stars.every(x=>x.lit) && !this.done){ this.done=true; Hint.off(); later(400,()=>celebrate(this.sh.name+"! Tähdistä tuli "+this.sh.name+".")); later(5500,()=>this.next()); } },
  update(dt){ this.t+=dt; for (const s of this.stars) if (s.lit){ s.lt+=dt; if (s.hop>0){ s.hop+=dt; if (s.hop>0.7) s.hop=0; } } if (this.done) this.fill=Math.min(1,this.fill+dt*0.8);
    this.shootT-=dt; if (this.shootT<=0 && !this.shoot){ this.shoot={x:rand(W*0.2,W*0.9),y:rand(0,H*0.3),t:0}; this.shootT=rand(6,12); }
    if (this.shoot){ this.shoot.t+=dt; if (this.shoot.t>1.2) this.shoot=null; } },
  draw(){ bgFlat("#1c2850"); G.fillStyle="#fff";
    for (const b of this.bg){ G.globalAlpha=0.25+0.3*Math.sin(this.t*1.7+b.p); G.beginPath(); G.arc(b.x*W,b.y*H,b.r*U*1.4,0,TAU); G.fill(); } G.globalAlpha=1;
    if (this.shoot){ const s=this.shoot, k=s.t/1.2, x=s.x-k*W*0.3, y=s.y+k*H*0.18; G.strokeStyle="#fff"; G.globalAlpha=1-k; G.lineWidth=4*U; G.beginPath(); G.moveTo(x,y); G.lineTo(x+60*U,y-36*U); G.stroke(); G.globalAlpha=1; }
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#141d3d"; G.beginPath(); G.moveTo(-10,H*0.93); G.quadraticCurveTo(W*0.4,H*0.86,W+10,H*0.94); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.fill(); G.stroke();
    const st=this.stars, n=st.length;
    if (this.done){ G.save(); G.globalAlpha=this.fill*0.45; G.lineWidth=0; poly(G,st.map(s=>[s.x,s.y]),this.sh.col,false); G.restore(); }
    // viivat syttyneiden tähtien välillä
    G.lineCap="round";
    for (let i=0;i<n;i++){ const a=st[i], b=st[(i+1)%n]; if (!(a.lit&&b.lit)) continue; const k=Math.min(1,Math.min(a.lt,b.lt)*2);
      G.strokeStyle="rgba(255,236,150,.35)"; G.lineWidth=16*U; G.beginPath(); G.moveTo(a.x,a.y); G.lineTo(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k); G.stroke();
      G.strokeStyle="#ffe58a"; G.lineWidth=5*U; G.stroke(); }
    for (const s of st){
      if (s.lit){ const sc=1+0.3*Math.max(0,1-s.lt*3)+0.05*Math.sin(this.t*3+s.i)+0.45*hopK(s.hop);
        G.fillStyle="rgba(255,236,150,.25)"; G.beginPath(); G.arc(s.x,s.y,s.r*1.5*sc,0,TAU); G.fill();
        G.save(); G.translate(s.x,s.y); G.rotate(Math.sin(this.t+s.i)*0.15+(s.hop>0?ease(s.hop/0.7)*TAU:0)); drawThing(G,"tähti",0,0,s.r*2.4*sc,{color:"#ffd84a"}); G.restore(); }
      else { const pulse=0.5+0.5*Math.sin(this.t*2.5+s.i);
        if (isHinted(this,s)){ hintGlow(s.x,s.y,s.r*1.5); hintTurn(s.x,s.y,()=>drawThing(G,"tähti",s.x,s.y,s.r*2,{color:"#fff3b0"}),0.4); if (s.prog>0) ringArc(G,s.x,s.y,s.r*1.35,s.prog,"#ffc845",8*U); continue; }
        G.fillStyle=`rgba(255,255,255,${0.10+0.12*pulse})`; G.beginPath(); G.arc(s.x,s.y,s.r*1.25,0,TAU); G.fill();
        G.fillStyle="#e8ecff"; G.beginPath(); G.arc(s.x,s.y,s.r*0.42,0,TAU); G.fill();
        if (s.prog>0) ringArc(G,s.x,s.y,s.r*1.35,s.prog,"#ffc845",8*U); } }
    if (this.done) text(G,this.sh.name.toUpperCase(),W/2,H*0.08,64*U,"#ffe58a"); }
};

/* Lehtikasa: katse puhaltaa lehtiä pois, ja niiden alta löytyy eläimiä */
const LEAF_COLS=["#f79d4a","#ef6351","#ffc845","#d9782d","#c0503f","#e8b52c"];
function drawLeaf(c,x,y,s,rot,col){
  c.save(); c.translate(x,y); c.rotate(rot); c.lineWidth=Math.max(1.5,s*0.06*ART_OUT); c.strokeStyle=INK; c.lineJoin="round";
  c.beginPath(); c.moveTo(-s*0.5,0); c.quadraticCurveTo(-s*0.1,-s*0.36,s*0.5,0); c.quadraticCurveTo(-s*0.1,s*0.36,-s*0.5,0); c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-s*0.62,0); c.lineTo(s*0.36,0); c.stroke(); c.restore();
}
const LeafPile = {
  start(){ this.t=0; this.sndT=0; this.newRound(); },
  resize(){ this.newRound(); },
  newRound(){ resetTargets(); const n=S.size>=2?3:4, r=Math.min(H*0.16, 80*U*sizeMul()); this.animals=[]; this.leaves=[]; this.done=false;
    const kinds=shuffle(TALKERS.slice());
    for (let i=0;i<n;i++){ let x,y,tries=0; do { x=rand(r*1.4,W-r*1.4); y=rand(H*0.22+r,H-r*1.3); tries++; } while (tries<300 && (this.animals.some(a=>dist(a.x,a.y,x,y)<r*3.4) || !xClearOfCorners(x,y,r)));
      if (tries>=300 && i>0) break;
      this.animals.push({x,y,r,kind:kinds[i],found:false,ft:0}); }
    const ls=()=>rand(60,85)*U*Math.max(1,sizeMul());
    const add=(x,y)=>this.leaves.push({x,y,vx:0,vy:0,rot:rand(0,TAU),vr:0,s:ls(),col:pick(LEAF_COLS)});
    for (const a of this.animals) for (let k=0;k<30;k++){ const an=rand(0,TAU), d=Math.sqrt(Math.random())*a.r*1.05; add(a.x+Math.cos(an)*d,a.y+Math.sin(an)*d); }
    const extra=Math.round(W*H/(120*120*U*U)*0.9); for (let k=0;k<Math.min(260,extra);k++) add(rand(0,W),rand(H*0.08,H));
    shuffle(this.leaves); ask("Kuka piileskelee lehtien alla? Puhalla lehdet pois katseella."); },
  update(dt){ this.t+=dt; this.sndT-=dt; const R=150*U*sizeMul(), F=2600*U, fr=Math.exp(-3.2*dt), ha=this.animals.find(a=>a.big&&!a.found); let moving=0;
    for (const l of this.leaves){ const dx=l.x-P.x, dy=l.y-P.y, d=Math.hypot(dx,dy), Rl=ha && dist(l.x,l.y,ha.x,ha.y)<ha.r*1.1 ? R*1.7 : R; // vihjatun eläimen lehdet lentävät kauempaakin
      if (d<Rl && d>0.01){ const f=(1-d/Rl)*F*dt; l.vx+=dx/d*f-dy/d*f*0.3; l.vy+=dy/d*f+dx/d*f*0.3; l.vr+=rand(-8,8)*dt*(1-d/Rl)*4; moving++; }
      l.vx*=fr; l.vy*=fr; l.vr*=fr; l.x+=l.vx*dt; l.y+=l.vy*dt; l.rot+=l.vr*dt;
      if (l.x<0){ l.x=0; l.vx=Math.abs(l.vx)*0.4; } if (l.x>W){ l.x=W; l.vx=-Math.abs(l.vx)*0.4; }
      if (l.y<H*0.05){ l.y=H*0.05; l.vy=Math.abs(l.vy)*0.4; } if (l.y>H){ l.y=H; l.vy=-Math.abs(l.vy)*0.4; } }
    if (moving>2 && this.sndT<=0){ Snd.noise(0.14,0.045,2600,0,1.1); this.sndT=0.13; }
    for (const a of this.animals){ if (a.found){ a.ft+=dt; continue; }
      let cover=0; for (const l of this.leaves) if (dist(l.x,l.y,a.x,a.y)<a.r*0.8) cover++;
      if (cover<=2) this.find(a); } },
  find(a){ a.found=true; a.ft=0; if (window.Stats) Stats.hit(); Hint.poke(); burst(a.x,a.y,35); Snd.chime(); const d=voiceName(a.kind,ANIMALS[a.kind].name+"!"); replayTarget(a,()=>{ a.ft=0; cry(a.kind); });
    if (!this.done && this.animals.every(x=>x.found)){ this.done=true; Hint.off(); const r=rewardAt(d); later(r,()=>celebrate("Löysit kaikki!")); later(r+4800,()=>this.newRound()); } },
  hint(n){ hintAt(this,this.animals.filter(a=>!a.found),n,a=>cry(a.kind)); },
  draw(){ bgFlat("#8bbf6a"); G.fillStyle="#7aae5b"; for (let i=0;i<40;i++){ const x=(i*211)%W, y=(i*137)%H; G.beginPath(); G.ellipse(x,y,70*U,30*U,0,0,TAU); G.fill(); }
    for (const a of this.animals) if (!a.found) drawAnimal(G,a.kind,a.x,a.y,a.r*2,{eyes:Math.sin(this.t*1.3+a.x)>0.95?"closed":"open"});
    const hi=this.animals.find(a=>!a.found && isHinted(this,a)), sh=Math.sin(Hint.t*14);
    this.leaves.forEach((l,i)=>{ const w=hi && dist(l.x,l.y,hi.x,hi.y)<hi.r*1.2 ? sh*(i%2?1:-1) : 0; drawLeaf(G,l.x+w*9*U,l.y-Math.abs(w)*7*U,l.s,l.rot+w*0.35,l.col); });
    if (hi){ hintGlow(hi.x,hi.y,hi.r*0.8); G.save(); G.globalAlpha=0.45; hintTurn(hi.x,hi.y,()=>drawAnimal(G,hi.kind,hi.x,hi.y,hi.r*2)); G.restore(); } // vihje: lehdet kahisevat ja eläin häämöttää
    for (const a of this.animals) if (a.found){ const b=Math.max(0,Math.sin(Math.min(a.ft,1.2)*Math.PI*2.5))*(1-Math.min(a.ft,1.2)/1.2);
      drawAnimal(G,a.kind,a.x,a.y-b*a.r*0.6,a.r*2*(1+b*0.2),{eyes:"happy",mouth:"open"}); } }
};

/* ===================== 3. OSU KOHTEESEEN ===================== */

/* Omenapuu: katso omenaa, niin se putoaa koriin */
function drawApple(c,x,y,r,col){ c.save(); _line(c,r*2.2); ell(c,x,y+r*0.08,r*0.95,r*0.88,0,col);
  c.beginPath(); c.moveTo(x,y-r*0.7); c.lineTo(x+r*0.1,y-r*1.1); c.stroke(); ell(c,x+r*0.4,y-r*0.98,r*0.3,r*0.13,-0.4,"#5ea54d");
  c.globalAlpha=0.55; ell(c,x-r*0.42,y-r*0.2,r*0.13,r*0.24,0.4,"#fff",false); c.restore(); }
function drawBasket(c,x,y,w){ c.save(); _line(c,w*0.8); const h=w*0.42;
  c.beginPath(); c.arc(x,y-h*0.5,w*0.42,Math.PI*1.05,Math.PI*1.95); c.lineWidth*=1.8; c.strokeStyle="#8a5a35"; c.stroke(); _line(c,w*0.8);
  c.beginPath(); c.moveTo(x-w*0.5,y-h*0.5); c.lineTo(x+w*0.5,y-h*0.5); c.lineTo(x+w*0.4,y+h*0.5); c.lineTo(x-w*0.4,y+h*0.5); c.closePath(); c.fillStyle="#d9a066"; c.fill(); c.stroke();
  c.strokeStyle="rgba(74,52,38,.45)"; c.lineWidth=Math.max(1,w*0.012); for (let k=1;k<4;k++){ const yy=y-h*0.5+h*k/4; c.beginPath(); c.moveTo(x-w*(0.5-0.1*k/4),yy); c.lineTo(x+w*(0.5-0.1*k/4),yy); c.stroke(); }
  c.restore(); }
const APPLE_COLS=["#ef6351","#ef6351","#ffc845"]; // ei vihreitä: ne katoavat lehtiin
const AppleTree = {
  start(){ this.t=0; this.count=0; this.hud=smallHud(); this.newRound(); },
  hint(){ hintSound(()=>{ Snd.tone(700,0.2,"sine",0.24,0,1.3); Snd.tone(800,0.25,"sine",0.22,0.25,1.3); }); },
  geom(){ const R=Math.min(W*0.33,H*0.36); return { cx:W*0.44, cy:H*0.4, R, bx:Math.min(W*0.86, W*0.44+R+W*0.2), by:H*0.86, bw:Math.min(W*0.2,300*U) }; },
  resize(){ this.newRound(); },
  newRound(){ resetTargets(); const g=this.geom(), n=[7,6,5,4][S.size]||6, r=Math.min(g.R*0.18, 48*U*sizeMul()); this.apples=[]; this.inBasket=0; this.done=false;
    for (let i=0;i<n;i++){ let x,y,tries=0; do { const an=rand(0,TAU), d=Math.sqrt(Math.random())*g.R*0.78; x=g.cx+Math.cos(an)*d; y=g.cy+Math.sin(an)*d*0.85; tries++; }
      while (tries<300 && (this.apples.some(a=>dist(a.x,a.y,x,y)<Math.max(r*3.2,hitR()*1.25)) || !xClearOfCorners(x,y,r)));
      if (tries>=300) break; // ei tilaa: vähemmän omenoita mieluummin kuin päällekkäisiä
      const a={x,y,x0:x,y0:y,r,prog:0,state:"tree",t:0,col:pick(APPLE_COLS),ph:rand(0,6)}; a.tg=Dwell.add({ obj:a, hit:(px,py)=>nearHit(a,this.onTree(),px,py,a.r*1.3), onProgress:f=>{ a.prog=f; }, onSelect:()=>this.pickA(a) }); this.apples.push(a); }
    ask("Katso omenaa, niin se putoaa koriin."); },
  onTree(){ return this.apples.filter(a=>a.state==="tree"); },
  pickA(a){ a.state="fall"; a.t=0; Dwell.remove(a.tg); Snd.flip(); Snd.tone(700,0.5,"sine",0.12,0,0.5); },
  update(dt){ this.t+=dt; const g=this.geom();
    for (const a of this.apples){ if (a.state!=="fall") continue; a.t+=dt/0.9; const k=Math.min(1,a.t), ex=g.bx+(this.inBasket%4-1.5)*a.r*1.2, ey=g.by-g.bw*0.25-Math.floor(this.inBasket/4)*a.r*0.9;
      a.x=a.x0+(ex-a.x0)*k; a.y=a.y0+(ey-a.y0)*(k*k)-Math.sin(k*Math.PI)*H*0.06;
      if (k>=1){ a.state="basket"; this.inBasket++; this.count++; this.hud.textContent=this.count; Snd.pop(); Snd.note(2+this.inBasket,0.3,"triangle",0.16); burst(a.x,a.y,16);
        if (this.apples.every(x=>x.state==="basket") && !this.done){ this.done=true; Hint.off(); later(300,()=>celebrate("Kori on täynnä! Hienoa!")); later(4500,()=>this.newRound()); } } } },
  draw(){ bgHills("#cdebf7","#b6e2a1","#9fd68c"); const g=this.geom(); G.lineWidth=6*U; G.strokeStyle=INK;
    rrect(G,g.cx-g.R*0.13,g.cy+g.R*0.4,g.R*0.26,H*0.88-(g.cy+g.R*0.4),10*U,"#a0673f");
    const blobs=[[0,-0.45,0.55],[-0.55,-0.1,0.5],[0.55,-0.1,0.5],[-0.35,0.35,0.5],[0.35,0.35,0.5],[0,0.05,0.6]];
    for (const [dx,dy,rr] of blobs) circ(G,g.cx+dx*g.R,g.cy+dy*g.R,rr*g.R,"#6cb85a");
    G.fillStyle="#6cb85a"; G.beginPath(); G.arc(g.cx,g.cy,g.R*0.75,0,TAU); G.fill();
    G.fillStyle="#5ea54d"; for (const [dx,dy] of [[-0.4,-0.3],[0.3,-0.5],[0.5,0.2],[-0.2,0.45],[0.05,-0.05]]){ G.beginPath(); G.ellipse(g.cx+dx*g.R,g.cy+dy*g.R,g.R*0.12,g.R*0.06,0.5,0,TAU); G.fill(); }
    drawBasket(G,g.bx,g.by,g.bw);
    const tree=this.onTree();
    for (const a of this.apples){ const sw=a.state==="tree"?Math.sin(this.t*1.6+a.ph)*0.05:0; const r=a.r*hintK(this,tree,a);
      G.save(); G.translate(a.x,a.y-r); G.rotate(sw); G.translate(-a.x,-a.y+r); drawApple(G,a.x,a.y,r,a.col); G.restore();
      if (a.prog>0 && a.state==="tree") ringArc(G,a.x,a.y,a.r*1.35,a.prog,"#ffc845",9*U); }
    // korin etureuna omenoiden päälle
    G.save(); _line(G,g.bw*0.8); const h=g.bw*0.42; G.beginPath(); G.moveTo(g.bx-g.bw*0.48,g.by-h*0.25); G.lineTo(g.bx+g.bw*0.48,g.by-h*0.25); G.lineTo(g.bx+g.bw*0.4,g.by+h*0.5); G.lineTo(g.bx-g.bw*0.4,g.by+h*0.5); G.closePath(); G.fillStyle="#d9a066"; G.fill(); G.stroke(); G.restore(); }
};

/* Tulikärpäset: hämärässä syttyy tulikärpänen, katso sitä niin se lentää purkkiin */
function drawFirefly(c,x,y,r,glow,flap){
  c.save(); c.globalAlpha=0.22*glow; c.fillStyle="#fff27a"; c.beginPath(); c.arc(x,y+r*0.25,r*1.6,0,TAU); c.fill(); c.globalAlpha=0.35*glow; c.beginPath(); c.arc(x,y+r*0.25,r*0.95,0,TAU); c.fill(); c.restore();
  c.save(); _line(c,r*1.6); c.globalAlpha=0.8; for (const d of [-1,1]) ell(c,x+d*r*0.35,y-r*0.3,r*0.38*flap+r*0.05,r*0.22,d*0.6,"#eaf6ff"); c.globalAlpha=1;
  ell(c,x,y+r*0.32,r*0.28,r*0.34,0,glow>0.3?"#fff27a":"#c9c27a"); circ(c,x,y-r*0.15,r*0.26,"#4a3a5a"); circ(c,x,y-r*0.5,r*0.18,"#4a3a5a");
  c.beginPath(); c.moveTo(x-r*0.06,y-r*0.62); c.lineTo(x-r*0.2,y-r*0.88); c.moveTo(x+r*0.06,y-r*0.62); c.lineTo(x+r*0.2,y-r*0.88); c.stroke(); c.restore(); }
const Fireflies = {
  GOAL:10,
  start(){ this.t=0; this.flies=[]; this.caught=0; this.spawnT=0.8; this.release=null; this.hud=smallHud(); this.total=0; this.jarFlies=[]; this.askIt(); },
  askIt(){ ask("Katso tulikärpästä, niin se lentää purkkiin."); },
  hint(){ hintSound(()=>{ Snd.tone(990,0.25,"sine",0.2); Snd.tone(1180,0.3,"sine",0.18,0.25); }); },
  flying(){ return this.flies.filter(f=>f.state==="fly"); },
  resize(){},
  jar(){ const s=Math.min(H*0.2,W*0.13); return {x:W/2,y:H*0.86-s*0.5,s}; },
  spawn(){ const r=Math.min(H*0.06,40*U*sizeMul()); let x,y,tries=0;
    do { x=rand(W*0.08,W*0.92); y=rand(H*0.12,H*0.64); tries++; } while (tries<200 && (dist(x,y,P.x,P.y)<Math.min(W,H)*0.28 || !xClearOfCorners(x,y,r*1.6) || this.flies.some(f=>dist(f.x,f.y,x,y)<Math.min(W,H)*0.3)));
    const f={ax:x,ay:y,x,y,r,prog:0,state:"fly",t:0,ph:rand(0,6),vx:rand(-1,1),vy:rand(-1,1),wait:0}; f.tg=Dwell.add({ obj:f, hit:(px,py)=>nearHit(f,this.flying(),px,py,f.r*1.4), onProgress:p=>{ f.prog=p; }, onSelect:()=>this.catchF(f) }); this.flies.push(f); Snd.tone(880,0.3,"sine",0.06,0,1.3); },
  catchF(f){ f.state="go"; f.t=0; f.x0=f.x; f.y0=f.y; Dwell.remove(f.tg); Snd.chime(); burst(f.x,f.y,14,{color:"#fff27a",kind:"dot",gravity:0,max:200}); },
  update(dt){ this.t+=dt; const m=SPEEDS[S.speed].m, j=this.jar(), max=S.size>=3?1:2;
    if (!this.release){ this.spawnT-=dt; if (this.spawnT<=0 && this.flies.filter(f=>f.state==="fly").length<max && this.caught+this.flies.length<this.GOAL){ this.spawn(); this.spawnT=rand(1.2,2.2)/m; } }
    for (const f of this.flies){ f.t+=dt;
      if (f.state==="fly"){ f.wait+=dt; const sp=(f.prog>0?0.15:1)*25*U*m; f.ax+=f.vx*sp*dt; f.ay+=f.vy*sp*dt;
        if (f.ax<W*0.08||f.ax>W*0.92) f.vx*=-1; if (f.ay<H*0.12||f.ay>H*0.64) f.vy*=-1;
        const amp=(f.prog>0?0.3:1)*30*U*m; f.x=f.ax+Math.sin(f.t*1.1+f.ph)*amp; f.y=f.ay+Math.cos(f.t*1.6+f.ph)*amp*0.6;
        if (f.wait>9){ f.wait=0; Snd.tone(990,0.25,"sine",0.06); } }
      else if (f.state==="go"){ const k=Math.min(1,f.t/1.1), ex=j.x+rand(-1,1)*j.s*0.05, ey=j.y; f.x=f.x0+(ex-f.x0)*ease(k)+Math.sin(k*Math.PI*2)*40*U; f.y=f.y0+(ey-f.y0)*ease(k)-Math.sin(k*Math.PI)*60*U;
        if (k>=1){ f.state="in"; this.caught++; this.total++; this.hud.textContent=this.total; Snd.note(2+this.caught,0.4,"sine",0.18); this.jarFlies.push({px:rand(-0.28,0.28),py:rand(-0.3,0.3),ph:rand(0,6)});
          if (this.caught>=this.GOAL) this.full(); } } }
    this.flies=this.flies.filter(f=>f.state!=="in");
    if (this.release){ const R=this.release; R.t+=dt; for (const q of R.list){ q.x+=q.vx*dt; q.y+=q.vy*dt; q.vx+=Math.sin(R.t*3+q.ph)*500*U*dt; } } },
  full(){ Hint.off(); later(400,()=>celebrate("Purkki loistaa! Hienoa!")); const j=this.jar();
    later(2600,()=>{ this.release={t:0,list:this.jarFlies.map(q=>({x:j.x+q.px*j.s,y:j.y+q.py*j.s,vx:rand(-200,200)*U,vy:-rand(150,320)*U,ph:q.ph}))}; this.jarFlies=[]; this.caught=0; Snd.flip(); });
    later(6000,()=>{ this.release=null; this.spawnT=0.5; this.askIt(); }); },
  draw(){ bgFlat("#26335c"); G.fillStyle="#fff"; for (let i=0;i<50;i++){ G.globalAlpha=0.2+0.2*Math.sin(this.t+i); G.beginPath(); G.arc((i*173)%W,(i*97)%(H*0.5),2*U,0,TAU); G.fill(); } G.globalAlpha=1;
    drawThing(G,"kuu",W*0.86,H*0.15,140*U);
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#2f5a45"; G.beginPath(); G.moveTo(-10,H*0.74); G.quadraticCurveTo(W*0.25,H*0.66,W*0.55,H*0.74); G.quadraticCurveTo(W*0.8,H*0.8,W+10,H*0.7); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.closePath(); G.fill(); G.stroke();
    G.strokeStyle="#3f7a5c"; G.lineWidth=4*U; for (let i=0;i<50;i++){ const x=(i*157)%W, y=H*0.8+((i*61)%(H*0.18)); G.beginPath(); G.moveTo(x,y); G.lineTo(x-6*U,y-20*U); G.moveTo(x,y); G.lineTo(x+7*U,y-18*U); G.stroke(); }
    // purkki
    const j=this.jar(), fillK=this.caught/this.GOAL;
    G.save(); G.globalAlpha=0.15+0.5*fillK; G.fillStyle="#fff27a"; G.beginPath(); G.arc(j.x,j.y,j.s*(0.7+0.4*fillK),0,TAU); G.fill(); G.restore();
    G.lineWidth=6*U; G.strokeStyle=INK; G.fillStyle="rgba(214,240,255,.35)"; rrect(G,j.x-j.s*0.4,j.y-j.s*0.5,j.s*0.8,j.s,j.s*0.15,"rgba(214,240,255,.35)");
    for (const q of this.jarFlies){ const x=j.x+q.px*j.s+Math.sin(this.t*2+q.ph)*j.s*0.04, y=j.y+q.py*j.s+Math.cos(this.t*2.5+q.ph)*j.s*0.04; G.globalAlpha=0.6+0.4*Math.sin(this.t*4+q.ph); G.fillStyle="#fff27a"; G.beginPath(); G.arc(x,y,j.s*0.06,0,TAU); G.fill(); G.globalAlpha=1; }
    rrect(G,j.x-j.s*0.46,j.y-j.s*0.62,j.s*0.92,j.s*0.16,j.s*0.05,"#a0673f");
    G.save(); G.globalAlpha=0.5; G.strokeStyle="#fff"; G.lineWidth=5*U; G.beginPath(); G.moveTo(j.x-j.s*0.28,j.y-j.s*0.3); G.lineTo(j.x-j.s*0.28,j.y+j.s*0.2); G.stroke(); G.restore();
    if (this.release){ const k=this.release.t; for (const q of this.release.list){ G.globalAlpha=Math.max(0,1-k/3.4); drawFirefly(G,q.x,q.y,26*U,1,Math.abs(Math.sin(k*20+q.ph))); } G.globalAlpha=1; }
    const fl=this.flying(); for (const f of this.flies){ const glow=Math.min(1,f.t/0.6)*(0.7+0.3*Math.sin(this.t*4+f.ph)), flap=Math.abs(Math.sin(this.t*22+f.ph));
      drawFirefly(G,f.x,f.y,(f.state==="go"?f.r*0.8:f.r)*hintK(this,fl,f),glow,flap);
      if (f.prog>0 && f.state==="fly") ringArc(G,f.x,f.y,f.r*1.5,f.prog,"#ffc845",8*U); } }
};

/* ===================== 4. VALITSE ===================== */

/* Väritä: valitse väri, ja kuva maalautuu sillä */
const PAINTS=[["punainen","#ef6351"],["sininen","#5bb8e8"],["keltainen","#ffc845"],["vihreä","#7cc36b"],["violetti","#a27bd6"],["oranssi","#f79d4a"],["pinkki","#f59fb8"]];
const COLOR_PICS=[
  {k:"auto",n:"auto",sc:1,dy:0}, {k:"kala",n:"kala",sc:1,dy:0}, {k:"ilmapallo",n:"ilmapallo",sc:0.72,dy:-0.3}, {k:"perhonen",n:"perhonen",sc:1,dy:0},
  {k:"sydän",n:"sydän",sc:0.95,dy:0}, {k:"tähti",n:"tähti",sc:1,dy:0}, {k:"kenkä",n:"kenkä",sc:1,dy:0}, {k:"talo",n:"talo",sc:1,dy:0.05},
  {k:"hattu-pipo",n:"pipo",sc:1,dy:0.08}, {k:"pallo",n:"pallo",sc:1,dy:0}, {k:"kukka",n:"kukka",sc:0.55,dy:-0.45},
];
function drawPaintBlob(c,x,y,s,col){ c.save(); _line(c,s); const r=s*0.4;
  c.beginPath(); for (let i=0;i<=24;i++){ const a=i/24*TAU, rr=r*(0.82+0.12*Math.sin(a*5)+0.06*Math.cos(a*3)); const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr*0.9; i?c.lineTo(px,py):c.moveTo(px,py); } c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
  for (const [dx,dy,rr] of [[0.95,-0.55,0.12],[-0.9,0.6,0.09],[0.75,0.75,0.07]]) circ(c,x+dx*r,y+dy*r,rr*r,col);
  c.globalAlpha=0.5; ell(c,x-r*0.35,y-r*0.3,r*0.16,r*0.1,-0.5,"#fff",false); c.restore(); }
const ColorIn = {
  start(){ this.order=shuffle(COLOR_PICS.slice()); this.idx=-1; this.t=0; this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; this.idx=(this.idx+1)%this.order.length; this.pic=this.order[this.idx]; this.col=null; this.prev="#ffffff"; this.ft=1; this.busy=false;
    const pr=el("div","prompt",`Minkä värinen <b>${this.pic.n}</b>?`); pr.style.cssText+="left:46vw;right:2vw;font-size:5.4vh;white-space:nowrap;"; UI.appendChild(pr);
    const n=Math.min(S.choices,6), box=el("div","choices"); const [cc,rr]=n<=2?[1,2]:n===3?[1,3]:[2,Math.ceil(n/2)];
    box.style.cssText=`left:48vw;grid-template-columns:repeat(${cc},minmax(0,1fr));grid-template-rows:repeat(${rr},minmax(0,1fr));`;
    shuffle(PAINTS.slice()).slice(0,n).forEach(([name,col])=>{ const c=card("",(cx,w,h)=>drawPaintBlob(cx,w/2,h/2,h*0.85,col),name); c.style.background=col; if (n<4){ c.style.flexDirection="row"; c.style.gap="1vw"; } c.style.fontSize=n<4?"4.4vh":"3.4vh"; box.appendChild(c); domTarget(c,()=>this.choose(c,name,col)); });
    UI.appendChild(box); say("Minkä värinen "+this.pic.n+"?"); },
  geom(){ const s=Math.min(W*0.34,H*0.62); return {x:W*0.235,y:H*0.52,s}; },
  choose(c,name,col){ if (this.busy) return; this.busy=true; this.prev=this.col||"#ffffff"; this.col=col; this.ft=0; const g=this.geom();
    c.classList.add("right"); burst(g.x,g.y,45,{color:col}); burst(g.x,g.y,20); Snd.chime(); later(250,()=>Snd.success());
    const nm=name.charAt(0).toUpperCase()+name.slice(1); say(nm+" "+this.pic.n+"!"); later(3000,()=>this.round()); },
  update(dt){ this.t+=dt; this.ft=Math.min(1,this.ft+dt*1.6); },
  draw(){ G.clearRect(0,0,W,H); const g=this.geom(), p=this.pic; G.lineWidth=6*U; G.strokeStyle=INK;
    rrect(G,g.x-g.s*0.62,g.y-g.s*0.62,g.s*1.24,g.s*1.24,26*U,"#fffdf6");
    const s=g.s*p.sc, y=g.y+p.dy*g.s, wob=this.col&&this.ft<1?Math.sin(this.ft*Math.PI*3)*0.04*(1-this.ft):0;
    G.save(); G.translate(g.x,y); G.rotate(wob); G.translate(-g.x,-y);
    drawThing(G,p.k,g.x,y,s,{color:this.prev});
    if (this.col){ G.save(); G.beginPath(); G.arc(g.x,g.y,g.s*0.9*ease(this.ft),0,TAU); G.clip(); drawThing(G,p.k,g.x,y,s,{color:this.col}); G.restore(); }
    G.restore(); }
};

/* Kyllä vai ei: harjoitellaan vastaamaan kyllä tai ei. Kyllä on aina vasemmalla. */
const YN_SETS=[
  {kind:"a", items:TALKERS},
  {kind:"t", items:["omena","banaani","porkkana","mansikka","juusto","leipä","kakku"]},
  {kind:"t", items:["auto","pallo","talo","kala","aurinko","kenkä","nalle","raketti","puu","pyörä"]},
];
function drawYesNo(c,w,h,yes){ c.save(); const x=w/2, y=h/2, r=h*0.36; c.lineWidth=h*0.03*ART_OUT; c.strokeStyle=INK; circ(c,x,y,r,"#fffdf6");
  c.lineCap="round"; c.lineJoin="round";
  for (const [col,lw] of [[INK,h*0.17],[yes?"#5ea54d":"#e0517d",h*0.11]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath();
    if (yes){ c.moveTo(x-r*0.5,y+r*0.02); c.lineTo(x-r*0.12,y+r*0.4); c.lineTo(x+r*0.52,y-r*0.38); }
    else { c.moveTo(x-r*0.4,y-r*0.4); c.lineTo(x+r*0.4,y+r*0.4); c.moveTo(x+r*0.4,y-r*0.4); c.lineTo(x-r*0.4,y+r*0.4); }
    c.stroke(); }
  c.restore(); }
const YesNo = {
  start(){ this.t=0; this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; this.over=false; this.wrong=0; this.pop=0;
    const set=pick(YN_SETS), opts=shuffle(set.items.slice()); this.kind=set.kind; this.item=opts[0]; this.truth=Math.random()<0.5; this.asked=this.truth?this.item:opts[1];
    UI.appendChild(el("div","prompt",`Onko tämä <b>${this.asked}</b>?`));
    const box=el("div","choices"); box.style.cssText="top:57vh;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:minmax(0,1fr);"; this.btns={};
    for (const yes of [true,false]){ const c=el("div",`target choice ${yes?"c-leaf":"c-tomato"}`); const ic=el("div","ic"); c._art=(cx,w,h)=>drawYesNo(cx,w,h,yes); c.appendChild(ic); c.appendChild(el("div",null,yes?"Kyllä":"Ei"));
      box.appendChild(c); this.btns[yes]=c; domTarget(c,()=>this.answer(yes,c)); }
    UI.appendChild(box); fitCards(box,"min(5vh,3.4vw)"); ask("Onko tämä "+this.asked+"?"); },
  hint(){ wiggleCards(); },
  answer(yes,c){ if (this.over) return; const name=this.item;
    if (yes===this.truth){ this.over=true; c.classList.add("right"); this.pop=0.001; const [x,y]=centerOf(c); burst(x,y,40);
      Hint.off(); const d=this.kind==="a"?voice(name)*1000:0, yay=()=>celebrate(yes?"Kyllä! Tämä on "+name+".":"Ei ole! Tämä on "+name+"."); // eläimen ääni ensin
      if (d) later(d+100,yay); else yay(); later(3200+d,()=>this.round()); }
    else { this.wrong++; if (window.Stats) Stats.miss(); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); Snd.soft();
      say(this.truth?"Tämä on "+name+". Kyllä on.":"Tämä on "+name+", ei "+this.asked+".");
      this.btns[this.truth].classList.add("right"); } },
  geom(){ const s=Math.min(H*0.39,W*0.42); return {x:W/2,y:H*0.335,s}; },
  update(dt){ this.t+=dt; if (this.pop>0) this.pop+=dt; },
  draw(){ G.clearRect(0,0,W,H); const g=this.geom(); G.lineWidth=6*U; G.strokeStyle=INK;
    rrect(G,g.x-g.s*0.6,g.y-g.s*0.5,g.s*1.2,g.s,24*U,"#fffdf6");
    const b=this.pop>0?Math.max(0,Math.sin(Math.min(this.pop,1)*Math.PI*3))*0.08*(1-Math.min(this.pop,1)):0, s=g.s*0.82*(1+b);
    if (this.kind==="a") drawAnimal(G,this.item,g.x,g.y+s*0.04,s,this.pop>0?{mouth:"open",eyes:"happy"}:{}); else drawThing(G,this.item,g.x,g.y,s*0.95); }
};

/* ---------- Rekisteröinti ---------- */
registerGame(0,{name:"Katsekaveri", desc:"Kaveri katsoo sinua", icon:(c,w,h)=>drawBuddy(c,w/2,h*0.55,h*0.36,"#7cc36b",{lx:0.6,ly:0.2}), screen:Buddy});
registerGame(0,{name:"Sadepilvi", desc:"Katse tuo sateen", icon:(c,w,h)=>{ c.strokeStyle="#4a90c8"; c.lineWidth=6; c.lineCap="round"; for (const x of [0.3,0.42,0.54,0.66]){ c.beginPath(); c.moveTo(w*x,h*0.5); c.lineTo(w*x-4,h*0.62); c.stroke(); } drawThing(c,"pilvi",w/2,h*0.32,h*0.62); drawThing(c,"kukka",w*0.7,h*0.72,h*0.22,{color:"#f59fb8"}); }, screen:RainCloud});
registerGame(1,{name:"Tähtitaivas", desc:"Sytytä tähdet", icon:(c,w,h)=>{ c.fillStyle="#1c2850"; c.beginPath(); c.roundRect(w*0.12,h*0.06,w*0.76,h*0.88,24); c.fill(); const pts=[[0.3,0.3],[0.62,0.22],[0.72,0.6],[0.38,0.72]]; c.strokeStyle="#ffe58a"; c.lineWidth=5; c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(w*x,h*y):c.moveTo(w*x,h*y)); c.stroke(); pts.forEach(([x,y],i)=>{ if (i<3) drawThing(c,"tähti",w*x,h*y,h*0.2,{color:"#ffd84a"}); else { c.fillStyle="#e8ecff"; c.beginPath(); c.arc(w*x,h*y,6,0,TAU); c.fill(); } }); }, screen:StarSky});
registerGame(1,{name:"Lehtikasa", desc:"Kuka lehtien alla?", icon:(c,w,h)=>{ drawAnimal(c,"hiiri",w/2,h*0.52,h*0.6); for (const [x,y,r,col] of [[0.3,0.75,0.4,"#f79d4a"],[0.6,0.8,1.2,"#ef6351"],[0.75,0.6,2.2,"#ffc845"],[0.45,0.88,2.8,"#d9782d"],[0.22,0.55,0.9,"#ffc845"]]) drawLeaf(c,w*x,h*y,h*0.3,r,col); }, screen:LeafPile});
registerGame(2,{name:"Omenapuu", desc:"Poimi omenat koriin", icon:(c,w,h)=>{ c.lineWidth=6; c.strokeStyle=INK; rrect(c,w*0.45,h*0.6,w*0.1,h*0.35,6,"#a0673f"); circ(c,w*0.5,h*0.42,h*0.36,"#6cb85a"); for (const [x,y] of [[0.4,0.35],[0.6,0.3],[0.52,0.55]]) drawApple(c,w*x,h*y,h*0.08,"#ef6351"); }, screen:AppleTree});
registerGame(2,{name:"Tulikärpäset", desc:"Kerää valot purkkiin", icon:(c,w,h)=>{ c.fillStyle="#26335c"; c.beginPath(); c.roundRect(w*0.12,h*0.06,w*0.76,h*0.88,24); c.fill(); drawFirefly(c,w*0.38,h*0.32,h*0.13,1,0.8); drawFirefly(c,w*0.66,h*0.5,h*0.1,1,0.5); c.lineWidth=5; c.strokeStyle=INK; rrect(c,w*0.4,h*0.62,w*0.2,h*0.28,10,"rgba(255,242,122,.6)"); rrect(c,w*0.38,h*0.58,w*0.24,h*0.06,4,"#a0673f"); }, screen:Fireflies});
registerGame(3,{name:"Kyllä vai ei", desc:"Vastaa kyllä tai ei", icon:(c,w,h)=>{ c.save(); c.translate(w*0.04,h*0.2); drawYesNo(c,w*0.46,h*0.6,true); c.restore(); c.save(); c.translate(w*0.5,h*0.2); drawYesNo(c,w*0.46,h*0.6,false); c.restore(); }, screen:YesNo});

/* ===================== SOITTIMET ===================== */
/* Soitinäänet syntetisoidaan Web Audiolla (ei äänitiedostoja). */
const mf = m => 440*Math.pow(2,(m-69)/12);   // MIDI-numero → taajuus
const Synth = {
  _ks:{},
  env(g,t,a,peak,dur,rel=0.0001){ g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(rel,t+dur); },
  osc(type,f,t,dur,dest,detune=0){ const o=Snd.ctx.createOscillator(); o.type=type; o.frequency.setValueAtTime(f,t); o.detune.value=detune; o.connect(dest); o.start(t); o.stop(t+dur+0.1); return o; },
  vib(o,t,dur,rate,depth){ const l=Snd.ctx.createOscillator(), g=Snd.ctx.createGain(); l.frequency.value=rate; g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(depth,t+0.25); l.connect(g).connect(o.frequency); l.start(t); l.stop(t+dur+0.1); },
  lp(f,q=0.7){ const b=Snd.ctx.createBiquadFilter(); b.type="lowpass"; b.frequency.value=f; b.Q.value=q; return b; },
  out(vol){ const g=Snd.ctx.createGain(); g.connect(Snd.master); return g; },
  // Piano: muutama osasävel, nopea isku ja pitkä hiipuminen
  piano(m,delay=0,vol=0.22,dur=1.4){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay, f=mf(m), g=this.out(); this.env(g,t,0.006,vol,dur);
    const f1=this.lp(Math.min(8000,f*7)); f1.connect(g);
    this.osc("triangle",f,t,dur,f1); const g2=Snd.ctx.createGain(); g2.gain.value=0.35; g2.connect(f1); this.osc("sine",f*2,t,dur,g2,3);
    const g3=Snd.ctx.createGain(); g3.gain.value=0.12; g3.connect(f1); this.osc("sine",f*3,t,dur*0.6,g3,-4); },
  // Kielisoittimet (kitara, kantele): Karplus–Strong-näppäys
  pluck(m,delay=0,vol=0.35,dur=1.6,bright=0.5){ if (!Snd.ok()) return; const c=Snd.ctx, key=m+"_"+bright+"_"+dur;
    let buf=this._ks[key];
    if (!buf){ const sr=c.sampleRate, N=Math.max(2,Math.round(sr/mf(m))), len=Math.floor(sr*dur); buf=c.createBuffer(1,len,sr); const d=buf.getChannelData(0);
      for (let i=0;i<N;i++) d[i]=Math.random()*2-1; const k=0.5*(0.993+0.006*bright);
      for (let i=N;i<len;i++) d[i]=k*(d[i-N]+d[i-N+1>=len?i-N:i-N+1]) ; this._ks[key]=buf; }
    const t=c.currentTime+delay, s=c.createBufferSource(); s.buffer=buf; const f=this.lp(2000+bright*5000), g=this.out(); g.gain.value=vol; s.connect(f).connect(g); s.start(t); },
  // Viulu: sahalaita, suodin, vibrato ja pehmeä alku
  bow(m,delay=0,vol=0.12,dur=0.6){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay, f=mf(m), g=this.out(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.12); g.gain.setValueAtTime(vol,t+dur-0.1); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.15);
    const fl=this.lp(2600,1.2); fl.connect(g); const o=this.osc("sawtooth",f,t,dur+0.2,fl); const o2=this.osc("sawtooth",f,t,dur+0.2,fl,7); this.vib(o,t,dur,5.6,f*0.007); this.vib(o2,t,dur,5.3,f*0.006); },
  // Huilu: siniääni, vibrato ja hiukan puhallusta
  flute(m,delay=0,vol=0.2,dur=0.5){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay, f=mf(m), g=this.out(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.07); g.gain.setValueAtTime(vol,t+dur-0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.12);
    const o=this.osc("sine",f,t,dur+0.15,g); this.vib(o,t,dur,5,f*0.005); const g2=Snd.ctx.createGain(); g2.gain.value=0.12; g2.connect(g); this.osc("triangle",f*2,t,dur+0.15,g2);
    Snd.noise(Math.min(0.25,dur),vol*0.25,f*1.5,delay,2); },
  // Harmonikka: kaksi hieman eri vireistä kanttiaaltoa
  reed(ms,delay=0,vol=0.07,dur=0.5){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay, g=this.out(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.04); g.gain.setValueAtTime(vol,t+dur-0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.08);
    const fl=this.lp(2200,0.9); fl.connect(g); for (const m of [].concat(ms)){ this.osc("square",mf(m),t,dur+0.1,fl,-6); this.osc("sawtooth",mf(m),t,dur+0.1,fl,6); } },
  // Trumpetti: kirkas sahalaita, suodin aukeaa alussa
  brass(m,delay=0,vol=0.1,dur=0.4){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay, f=mf(m), g=this.out(); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.05); g.gain.setValueAtTime(vol,t+dur-0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.1);
    const fl=this.lp(800,2); fl.frequency.setValueAtTime(700,t); fl.frequency.exponentialRampToValueAtTime(3500,t+0.08); fl.frequency.exponentialRampToValueAtTime(2200,t+dur); fl.connect(g); const o=this.osc("sawtooth",f,t,dur+0.1,fl); this.vib(o,t,dur,5.5,f*0.004); },
  // Triangeli: epäharmoniset osasävelet, pitkä soiminen
  ting(delay=0,vol=0.12){ if (!Snd.ok()) return; const t=Snd.ctx.currentTime+delay; for (const [r,v] of [[1,1],[2.76,0.5],[5.4,0.3],[8.9,0.15]]){ const g=this.out(); this.env(g,t,0.002,vol*v,1.8); this.osc("sine",2200*r/2.2,t,1.8,g); } },
  // Tamburiini: kulkuset + kalvo
  jingle(delay=0,vol=0.25){ if (!Snd.ok()) return; Snd.noise(0.18,vol*1.8,4200,delay,0.8); Snd.noise(0.08,vol*0.9,4200,delay+0.03,3); Snd.tone(180,0.12,"sine",vol*0.8,delay,0.7); },
  kick(delay=0,vol=0.5){ Snd.tone(120,0.35,"sine",vol,delay,0.35); },
  snare(delay=0,vol=0.3){ Snd.noise(0.16,vol,2500,delay,0.7); Snd.tone(220,0.1,"triangle",vol*0.5,delay,0.6); },
  hat(delay=0,vol=0.12){ Snd.noise(0.05,vol,9000,delay,1); },
  cymbal(delay=0,vol=0.2){ Snd.noise(1.2,vol,6500,delay,0.4); },
};
const play = (fn, seq, step) => seq.forEach((m,i)=>{ if (m!=null) fn(m,i*step); });

/* Soitinten kuvat (uudet soittimet; vanhat piirtää drawThing) */
function drawInstr(c,kind,x,y,s){
  c.save(); _line(c,s); const r=s*0.4;
  switch(kind){
    case "kitara": { c.save(); c.translate(x,y); c.rotate(-0.6);
      rrect(c,-r*0.09,-r*1.15,r*0.18,r*1.1,r*0.04,"#8a5a35"); rrect(c,-r*0.13,-r*1.3,r*0.26,r*0.22,r*0.05,"#5a3e30");
      circ(c,0,r*0.15,r*0.42,"#f79d4a"); circ(c,0,r*0.62,r*0.52,"#f79d4a"); c.fillStyle="#f79d4a"; c.beginPath(); c.arc(0,r*0.15,r*0.4,0,TAU); c.arc(0,r*0.62,r*0.5,0,TAU); c.fill();
      circ(c,0,r*0.3,r*0.14,"#5a3e30"); rrect(c,-r*0.2,r*0.75,r*0.4,r*0.08,2,"#5a3e30");
      c.lineWidth=Math.max(1,s*0.008); for (const d of [-0.05,0,0.05]){ c.beginPath(); c.moveTo(d*r,-r*1.2); c.lineTo(d*r,r*0.78); c.stroke(); } c.restore(); break; }
    case "basso": { c.save(); c.translate(x,y); c.rotate(-0.6);
      rrect(c,-r*0.07,-r*1.35,r*0.14,r*1.3,r*0.04,"#8a5a35"); rrect(c,-r*0.12,-r*1.5,r*0.24,r*0.22,r*0.05,"#5a3e30");
      c.beginPath(); c.moveTo(-r*0.15,-r*0.1); c.quadraticCurveTo(-r*0.55,-r*0.3,-r*0.5,r*0.3); c.quadraticCurveTo(-r*0.55,r*0.9,0,r*0.9); c.quadraticCurveTo(r*0.55,r*0.9,r*0.48,r*0.3); c.quadraticCurveTo(r*0.6,-r*0.2,r*0.3,-r*0.45); c.quadraticCurveTo(r*0.2,-r*0.1,r*0.15,-r*0.1); c.closePath(); c.fillStyle="#5bb8e8"; c.fill(); c.stroke();
      rrect(c,-r*0.2,r*0.15,r*0.4,r*0.12,2,INK); rrect(c,-r*0.15,r*0.55,r*0.3,r*0.08,2,"#fffdf6");
      c.lineWidth=Math.max(1,s*0.008); for (const d of [-0.045,-0.015,0.015,0.045]){ c.beginPath(); c.moveTo(d*r,-r*1.4); c.lineTo(d*r,r*0.6); c.stroke(); } c.restore(); break; }
    case "tuuba": { c.save(); c.translate(x,y);
      rrect(c,-r*0.2,-r*0.95,r*0.32,r*0.7,r*0.08,PAL.sun);
      c.fillStyle=PAL.sun; c.beginPath(); c.moveTo(-r*0.2,-r*0.85); c.lineTo(-r*0.58,-r*1.35); c.lineTo(r*0.5,-r*1.35); c.lineTo(r*0.12,-r*0.85); c.closePath(); c.fill(); c.stroke();
      ell(c,-r*0.04,-r*1.35,r*0.54,r*0.12,0,"#e8b52c");
      ell(c,0,r*0.2,r*0.52,r*0.62,0,PAL.sun); ell(c,0,r*0.2,r*0.28,r*0.38,0,"#e8b52c");
      for (const k of [-0.1,0.1,0.3]) rrect(c,r*0.36,k*r-r*0.05,r*0.26,r*0.1,2,"#e8b52c"); c.restore(); break; }
    case "kontrabasso": { c.save(); c.translate(x,y); c.rotate(-0.12);
      rrect(c,-r*0.06,-r*1.5,r*0.12,r*1.1,r*0.04,"#2d2a32"); circ(c,0,-r*1.53,r*0.09,"#8a5a35");
      c.fillStyle="#a0673f"; c.beginPath(); c.moveTo(0,-r*0.55); c.bezierCurveTo(r*0.45,-r*0.6,r*0.42,-r*0.15,r*0.28,r*0.02); c.bezierCurveTo(r*0.55,r*0.2,r*0.6,r*0.95,0,r*0.95);
      c.bezierCurveTo(-r*0.6,r*0.95,-r*0.55,r*0.2,-r*0.28,r*0.02); c.bezierCurveTo(-r*0.42,-r*0.15,-r*0.45,-r*0.6,0,-r*0.55); c.closePath(); c.fill(); c.stroke();
      for (const d of [-1,1]){ c.beginPath(); c.moveTo(d*r*0.16,0); c.quadraticCurveTo(d*r*0.24,r*0.22,d*r*0.14,r*0.42); c.stroke(); }
      rrect(c,-r*0.1,r*0.6,r*0.2,r*0.07,2,"#2d2a32"); rrect(c,-r*0.025,r*0.95,r*0.05,r*0.15,1,"#8d8aa0");
      c.lineWidth=Math.max(1,s*0.006); for (const d of [-0.04,-0.013,0.013,0.04]){ c.beginPath(); c.moveTo(d*r,-r*1.45); c.lineTo(d*r,r*0.62); c.stroke(); } c.restore(); break; }
    case "ukulele": { c.save(); c.translate(x,y); c.rotate(-0.6); const k=0.72;
      rrect(c,-r*0.08*k,-r*1.15*k,r*0.16*k,r*1.1*k,r*0.04,"#8a5a35"); rrect(c,-r*0.12*k,-r*1.3*k,r*0.24*k,r*0.2*k,r*0.05,"#5a3e30");
      c.fillStyle="#ffc845"; c.beginPath(); c.arc(0,r*0.12*k,r*0.36*k,0,TAU); c.arc(0,r*0.55*k,r*0.45*k,0,TAU); c.fill();
      c.beginPath(); c.arc(0,r*0.12*k,r*0.38*k,Math.PI*1.12,Math.PI*1.88); c.stroke(); c.beginPath(); c.arc(0,r*0.58*k,r*0.47*k,-Math.PI*0.2,Math.PI*1.2); c.stroke();
      circ(c,0,r*0.28*k,r*0.12*k,"#5a3e30"); rrect(c,-r*0.18*k,r*0.68*k,r*0.36*k,r*0.08*k,2,"#5a3e30");
      c.lineWidth=Math.max(1,s*0.007); for (const d of [-0.045,-0.015,0.015,0.045]){ c.beginPath(); c.moveTo(d*r*k,-r*1.2*k); c.lineTo(d*r*k,r*0.7*k); c.stroke(); } c.restore(); break; }
    case "saksofoni": { c.save(); c.translate(x,y); c.rotate(0.15);
      c.fillStyle=PAL.sun; c.beginPath(); c.moveTo(-r*0.13,-r*0.9); c.lineTo(r*0.09,-r*0.9); c.lineTo(r*0.11,r*0.45); c.quadraticCurveTo(r*0.11,r*0.88,-r*0.25,r*0.88); c.quadraticCurveTo(-r*0.52,r*0.88,-r*0.56,r*0.5);
      c.lineTo(-r*0.72,r*0.12); c.lineTo(-r*0.24,r*0.12); c.lineTo(-r*0.3,r*0.42); c.quadraticCurveTo(-r*0.3,r*0.6,-r*0.2,r*0.6); c.quadraticCurveTo(-r*0.12,r*0.6,-r*0.12,r*0.4); c.closePath(); c.fill(); c.stroke();
      ell(c,-r*0.48,r*0.12,r*0.24,r*0.07,0,"#e8b52c");
      c.beginPath(); c.moveTo(-r*0.02,-r*0.9); c.quadraticCurveTo(0,-r*1.15,-r*0.3,-r*1.15); c.stroke(); rrect(c,-r*0.46,-r*1.2,r*0.17,r*0.1,2,INK);
      for (let i=0;i<5;i++) circ(c,-r*0.01,-r*0.68+i*r*0.22,r*0.06,"#fffdf6"); c.restore(); break; }
    case "bongot": { rrect(c,x-r*0.14,y+r*0.12,r*0.28,r*0.14,2,"#5a3e30");
      for (const [dx,rr,col] of [[-0.44,0.42,"#d9a066"],[0.42,0.34,"#c8834a"]]){ const xx=x+dx*r; c.fillStyle=col; c.beginPath(); c.moveTo(xx-rr*r,y-r*0.1); c.lineTo(xx-rr*r*0.72,y+r*0.75); c.lineTo(xx+rr*r*0.72,y+r*0.75); c.lineTo(xx+rr*r,y-r*0.1); c.closePath(); c.fill(); c.stroke();
        rrect(c,xx-rr*r*0.9,y+r*0.2,rr*r*1.8,r*0.08,2,"#5a3e30"); ell(c,xx,y-r*0.1,rr*r,r*0.13,0,"#fdf1dc"); } break; }
    case "viulu": { c.save(); c.translate(x,y); c.rotate(0.5);
      rrect(c,-r*0.07,-r*1.2,r*0.14,r*0.9,r*0.04,"#2d2a32"); circ(c,0,-r*1.22,r*0.1,"#8a5a35");
      c.beginPath(); c.moveTo(0,-r*0.45); c.bezierCurveTo(r*0.55,-r*0.5,r*0.45,-r*0.05,r*0.3,r*0.12); c.bezierCurveTo(r*0.55,r*0.3,r*0.6,r*0.95,0,r*0.95); c.bezierCurveTo(-r*0.6,r*0.95,-r*0.55,r*0.3,-r*0.3,r*0.12); c.bezierCurveTo(-r*0.45,-r*0.05,-r*0.55,-r*0.5,0,-r*0.45); c.fillStyle="#c0503f"; c.fill(); c.stroke();
      for (const d of [-1,1]){ c.beginPath(); c.moveTo(d*r*0.17,r*0.05); c.quadraticCurveTo(d*r*0.25,r*0.25,d*r*0.15,r*0.42); c.stroke(); }
      rrect(c,-r*0.12,r*0.6,r*0.24,r*0.07,2,"#2d2a32"); c.restore();
      c.save(); c.translate(x,y); c.rotate(-0.9); rrect(c,-r*0.03,-r*1.15,r*0.06,r*2.1,2,"#a0673f"); c.restore(); break; }
    case "huilu": { c.save(); c.translate(x,y); c.rotate(-0.45); rrect(c,-r*1.1,-r*0.1,r*2.2,r*0.2,r*0.1,"#d9dbe6"); for (let i=0;i<6;i++) circ(c,-r*0.5+i*r*0.25,0,r*0.045,INK,false); ell(c,-r*0.8,0,r*0.06,r*0.04,0,INK,false); c.restore(); break; }
    case "triangeli": { c.lineWidth*=1.6; c.strokeStyle="#8d8aa0"; c.beginPath(); c.moveTo(x-r*0.1,y-r*0.75); c.lineTo(x-r*0.7,y+r*0.6); c.lineTo(x+r*0.6,y+r*0.6); c.lineTo(x+r*0.05,y-r*0.65); c.stroke(); _line(c,s);
      c.beginPath(); c.moveTo(x-r*0.05,y-r*0.75); c.lineTo(x,y-r*1.05); c.stroke(); c.save(); c.translate(x+r*0.55,y-r*0.1); c.rotate(0.7); rrect(c,-r*0.04,-r*0.6,r*0.08,r*1.0,2,"#8d8aa0"); c.restore(); break; }
    case "tamburiini": { circ(c,x,y,r*0.85,"#d9a066"); circ(c,x,y,r*0.68,"#fdf1dc"); for (let i=0;i<6;i++){ const a=i/6*TAU+0.3; c.save(); c.translate(x+Math.cos(a)*r*0.77,y+Math.sin(a)*r*0.77); c.rotate(a); ell(c,0,0,r*0.07,r*0.13,0,"#ffc845"); c.restore(); }
      c.save(); c.globalAlpha=0.3; for (const [dx,dy,rr] of [[-0.2,-0.15,0.12],[0.15,0.1,0.1]]) circ(c,x+dx*r,y+dy*r,rr*r,PAL.tomato,false); c.restore(); break; }
    case "harmonikka": { rrect(c,x-r*0.95,y-r*0.55,r*0.42,r*1.1,r*0.08,"#ef6351"); rrect(c,x+r*0.53,y-r*0.55,r*0.42,r*1.1,r*0.08,"#ef6351");
      c.beginPath(); for (let i=0;i<=6;i++){ const xx=x-r*0.53+i*r*0.177; c.moveTo(xx,y-r*0.5); c.lineTo(xx+(i<6?r*0.088:0),y-r*0.5+(i<6?r*0.08:0)); } c.stroke();
      rrect(c,x-r*0.53,y-r*0.45,r*1.06,r*0.9,2,"#2d2a32"); c.strokeStyle="#fffdf6"; c.lineWidth=Math.max(1,s*0.01); for (let i=1;i<6;i++){ c.beginPath(); c.moveTo(x-r*0.53+i*r*0.177,y-r*0.45); c.lineTo(x-r*0.53+i*r*0.177,y+r*0.45); c.stroke(); } _line(c,s);
      for (let i=0;i<4;i++) rrect(c,x-r*0.88,y-r*0.42+i*r*0.22,r*0.26,r*0.14,2,"#fffdf6"); for (let i=0;i<3;i++) for (let j=0;j<2;j++) circ(c,x+r*0.66+j*r*0.16,y-r*0.3+i*r*0.3,r*0.06,"#fffdf6"); break; }
    case "kantele": { c.beginPath(); c.moveTo(x-r*0.95,y-r*0.15); c.lineTo(x+r*0.75,y-r*0.6); c.quadraticCurveTo(x+r*1.0,y-r*0.6,x+r*0.98,y-r*0.3); c.lineTo(x+r*0.95,y+r*0.5); c.lineTo(x-r*0.95,y+r*0.5); c.closePath(); c.fillStyle="#d9a066"; c.fill(); c.stroke();
      circ(c,x-r*0.1,y+r*0.1,r*0.13,"#5a3e30"); c.lineWidth=Math.max(1,s*0.008); for (let i=0;i<5;i++){ const yy=y-r*0.05+i*r*0.1; c.beginPath(); c.moveTo(x-r*0.85,yy+r*0.03); c.lineTo(x+r*0.8,yy-r*0.42+i*r*0.08); c.stroke(); } break; }
    case "trumpetti": { c.save(); c.translate(x,y); rrect(c,-r*0.9,-r*0.07,r*1.3,r*0.14,r*0.05,PAL.sun); c.beginPath(); c.moveTo(r*0.35,-r*0.07); c.lineTo(r*0.95,-r*0.4); c.lineTo(r*0.95,r*0.4); c.lineTo(r*0.35,r*0.07); c.closePath(); c.fillStyle=PAL.sun; c.fill(); c.stroke(); ell(c,r*0.95,0,r*0.1,r*0.4,0,"#e8b52c");
      rrect(c,-r*0.5,r*0.07,r*0.8,r*0.32,r*0.12,null); for (const k of [-0.25,-0.05,0.15]) rrect(c,k*r-r*0.04,-r*0.32,r*0.08,r*0.25,2,"#e8b52c"); rrect(c,-r*1.0,-r*0.1,r*0.12,r*0.2,2,"#8d8aa0"); c.restore(); break; }
    case "rumpusetti": { ell(c,x,y+r*0.35,r*0.5,r*0.45,0,"#5bb8e8"); ell(c,x,y+r*0.35,r*0.32,r*0.3,0,"#fdf1dc"); rrect(c,x-r*0.95,y-r*0.05,r*0.45,r*0.55,r*0.05,"#5bb8e8"); ell(c,x-r*0.72,y-r*0.05,r*0.23,r*0.08,0,"#fdf1dc");
      c.beginPath(); c.moveTo(x+r*0.75,y+r*0.8); c.lineTo(x+r*0.75,y-r*0.45); c.stroke(); ell(c,x+r*0.75,y-r*0.5,r*0.33,r*0.07,-0.15,PAL.sun); rrect(c,x+r*0.15,y-r*0.25,r*0.35,r*0.3,r*0.04,"#5bb8e8"); break; }
    default: drawThing(c,kind,x,y,s);
  }
  c.restore();
}

/* Kaikki soittimet: [kuva, nimi, korttiväri, soitto] */
const ALL_INSTRUMENTS = [
  ["piano","Piano","c-plum", ()=>{ play((m,d)=>Synth.piano(m,d),[60,64,67,72],0.16); Synth.piano(48,0.65,0.18,1.8); Synth.piano(64,0.65,0.14,1.8); Synth.piano(67,0.65,0.14,1.8); }],
  ["kitara","Kitara","c-orange", ()=>{ play((m,d)=>Synth.pluck(m,d,0.3,1.6,0.4),[52,59,64,67,71,76],0.05); play((m,d)=>Synth.pluck(m,0.6+d,0.3,1.6,0.4),[55,59,62,67,71,79],0.05); }],
  ["viulu","Viulu","c-tomato", ()=>{ play((m,d)=>Synth.bow(m,d,0.1,0.32),[67,69,71,72],0.33); Synth.bow(74,1.32,0.1,0.8); }],
  ["huilu","Huilu","c-sky", ()=>{ play((m,d)=>Synth.flute(m,d,0.18,0.22),[79,76,79,81,79],0.24); }],
  ["rumpu","Rumpu","c-tomato", ()=>{ Synth.kick(0); Synth.kick(0.3); Synth.snare(0.45); Synth.kick(0.75); Synth.snare(0.9,0.35); }],
  ["rumpusetti","Rumpusetti","c-teal", ()=>{ for (let i=0;i<8;i++){ Synth.hat(i*0.15); if (i%4===0) Synth.kick(i*0.15); if (i%4===2) Synth.snare(i*0.15); } Synth.cymbal(1.2); Synth.kick(1.2); }],
  ["kantele","Kantele","c-leaf", ()=>{ play((m,d)=>Synth.pluck(m,d,0.32,2.2,0.9),[62,64,65,67,69,null,69],0.2); }],
  ["ksylofoni","Ksylofoni","c-sky", ()=>{ [0,2,4,5,7,9].forEach((n,i)=>Snd.note(n+2,0.35,"sine",0.18,i*0.09)); }],
  ["trumpetti","Trumpetti","c-sun", ()=>{ play((m,d)=>Synth.brass(m,d,0.18,0.16),[67,67,67,72],0.2); Synth.brass(72,0.8,0.18,0.5); }],
  ["harmonikka","Harmonikka","c-pink", ()=>{ Synth.reed([60,64,67],0,0.05,0.45); Synth.reed([62,65,69],0.5,0.05,0.45); Synth.reed([64,67,72],1.0,0.05,0.7); }],
  ["kello","Kello","c-sun", ()=>{ [10,8,10,8].forEach((n,i)=>Snd.note(n,0.7,"sine",0.17,i*0.18)); }],
  ["marakassi","Marakassit","c-leaf", ()=>{ for (let i=0;i<4;i++) Snd.noise(0.12,1,4500,i*0.15,0.8); }],
  ["tamburiini","Tamburiini","c-orange", ()=>{ for (const d of [0,0.25,0.5,0.62,0.75]) Synth.jingle(d,0.42); }],
  ["triangeli","Triangeli","c-paper", ()=>{ Synth.ting(0,0.17); Synth.ting(0.5,0.12); }],
];

/* Soittorasia: joka kerta eri soittimet (satunnaisesti kaikista), kortteja asetuksen "Valintoja kerralla" verran.
   Kuuden soiton jälkeen tulee uusi soitinvalikoima, jotta kaikki soittimet tulevat tutuiksi. */
Music.start = function(){ this.pool=[]; this.plays=0; this.cur=[]; this.round(true); };
Music.round = function(first){
  resetTargets(); UI.innerHTML=""; UI.appendChild(el("div","prompt","Valitse soitin"));
  const n=S.choices; const pick=[]; while (pick.length<n){ if (!this.pool.length) this.pool=shuffle(ALL_INSTRUMENTS.filter(x=>!this.cur.includes(x))); const it=this.pool.pop(); if (it && !pick.includes(it)) pick.push(it); if (!this.pool.length && pick.length<n && ALL_INSTRUMENTS.length<=n) break; }
  this.cur=pick; this.plays=0;
  const box=el("div","choices"); box.style.cssText=gridStyle(n);
  for (const [k,name,cls,fn] of pick){ const c=card(cls,(cx,w,h)=>drawInstr(cx,k,w/2,h/2,h*0.8),name); box.appendChild(c);
    domTarget(c,()=>{ Snd.init(); fn(); const [x,y]=centerOf(c); burst(x,y,30); this.plays++; if (this.plays>=6) later(2600,()=>{ Snd.flip(); this.round(); }); },{repeat:true}); }
  UI.appendChild(box); if (first) say("Valitse soitin.");
};

/* Piano: isot värikkäät koskettimet, katse soittaa */
const KEY_COLS=["#ef6351","#f79d4a","#ffc845","#7cc36b","#43b6a5","#5bb8e8","#a27bd6","#f59fb8"];
const KEY_NAMES=["C","D","E","F","G","A","H","C"];
const PianoGame = {
  start(){ this.t=0; this.notes=[]; this.layout(); ask("Katso koskettimia, niin piano soi."); },
  resize(){ this.layout(); },
  layout(){ resetTargets(); const n=[8,8,8,6][S.size]||8, A=(AREAS[S.area]||AREAS[1]).m, gap=W*0.008+(1-A)*W*0.05;
    const x0=W*0.06, w=(W*0.88-gap*(n-1))/n, top=H*0.42, h=H*0.52; const scale=[60,62,64,65,67,69,71,72]; const idx=n===8?[0,1,2,3,4,5,6,7]:n===6?[0,2,4,5,6,7]:[0,2,4,6,7];
    this.keys=idx.map((s,i)=>({x:x0+i*(w+gap),y:top,w,h,m:scale[s],col:KEY_COLS[s],nm:KEY_NAMES[s],down:0,prog:0}));
    for (const k of this.keys) k.tg=Dwell.add({repeat:true,mul:0.6, hit:(x,y)=>x>=k.x && x<=k.x+k.w && y>=k.y-H*0.04 && y<=k.y+k.h, onProgress:f=>{k.prog=f;}, onSelect:()=>this.hit(k)}); },
  hit(k){ Synth.piano(k.m,0,0.28,1.6); k.down=1; this.notes.push({x:k.x+k.w/2,y:k.y-20*U,t:0,col:k.col,dx:rand(-40,40)*U}); burst(k.x+k.w/2,k.y,10,{color:k.col,kind:"star"}); },
  update(dt){ this.t+=dt; for (const k of this.keys) k.down=Math.max(0,k.down-dt*4); for (const n of this.notes) n.t+=dt; this.notes=this.notes.filter(n=>n.t<2); },
  draw(){ bgFlat("#fdf0dc"); G.lineWidth=6*U; G.strokeStyle=INK;
    rrect(G,W*0.03,H*0.36,W*0.94,H*0.62,24*U,"#2d2a32");
    for (const k of this.keys){ const d=k.down*H*0.015; rrect(G,k.x,k.y+d,k.w,k.h-d,16*U,k.col);
      G.save(); G.globalAlpha=0.35; rrect(G,k.x+k.w*0.15,k.y+d+k.h*0.06,k.w*0.7,k.h*0.08,8*U,"#ffffff",false); G.restore();
      if (k.prog>0){ if (S.ringStyle==="arc") ringArc(G,k.x+k.w/2,k.y+k.h*0.72,Math.min(k.w*0.32,k.h*0.2),k.prog,"#ffc845",8*U); else { G.save(); G.globalAlpha=(100-(S.fillT??50))/100; G.fillStyle=`rgb(${fillRGB()})`; G.fillRect(k.x+4*U,k.y+k.h*(1-k.prog),k.w-8*U,k.h*k.prog-4*U); G.restore(); } } }
    for (const n of this.notes){ const k=n.t/2, x=n.x+n.dx*k+Math.sin(n.t*4)*15*U, y=n.y-k*H*0.3; G.globalAlpha=1-k; drawNote(G,x,y,60*U,n.col); } G.globalAlpha=1;
    // nuottiviivasto koristeena
    G.save(); G.globalAlpha=0.25; G.lineWidth=3*U; for (let i=0;i<5;i++){ G.beginPath(); G.moveTo(W*0.2,H*0.1+i*H*0.04); G.lineTo(W*0.8,H*0.1+i*H*0.04); G.stroke(); } G.restore(); }
};
function drawNote(c,x,y,s,col){ c.save(); _line(c,s*1.5); ell(c,x,y,s*0.28,s*0.2,-0.4,col); c.beginPath(); c.moveTo(x+s*0.25,y-s*0.05); c.lineTo(x+s*0.25,y-s*0.85); c.quadraticCurveTo(x+s*0.55,y-s*0.6,x+s*0.5,y-s*0.35); c.stroke(); c.restore(); }

registerGame(0,{name:"Piano", desc:"Soita katseella", icon:(c,w,h)=>{ c.lineWidth=5; c.strokeStyle=INK; rrect(c,w*0.1,h*0.25,w*0.8,h*0.6,14,"#2d2a32"); for (let i=0;i<5;i++) rrect(c,w*0.14+i*w*0.146,h*0.3,w*0.13,h*0.5,8,KEY_COLS[i*2%8]); drawNote(c,w*0.72,h*0.18,h*0.22,"#a27bd6"); }, screen:PianoGame});

/* ===================== BÄNDI ===================== */
/* Omia sävellyksiä (8 tahtia, silmukka). Jokainen soittaja on yksi kappaleen raita.
   Lava on aluksi hiljainen, ja katse herättää soittajat yksi kerrallaan. Kun kaikki soittavat, kuuluu koko kappale.
   Kappale vaihtuu joka kerta, kun Bändi-leikki avataan uudelleen. */
const BAR_STEPS = 16, SONG_BARS = 8;
const BAND_SONGS = [
  { name:"Aurinkolaulu", vol:0.82, bpm:100, style:"pop", lead:"huilu",
    chords:[["C"],["Am"],["F"],["G"],["C"],["Am"],["F","G"],["C"]],
    defs:{ C:{root:36,tones:[60,64,67]}, Am:{root:33,tones:[57,60,64]}, F:{root:41,tones:[57,60,65]}, G:{root:43,tones:[55,59,62]} },
    melody:[ [[0,76,2],[2,79,2],[4,84,4],[8,83,2],[10,79,2],[12,76,4]], [[0,84,4],[4,83,2],[6,81,2],[8,76,6]],
      [[0,77,2],[2,81,2],[4,84,4],[8,81,2],[10,77,2],[12,81,4]], [[0,79,6],[6,77,2],[8,76,2],[10,74,2],[12,71,4]],
      [[0,76,2],[2,79,2],[4,84,2],[6,86,2],[8,88,6],[14,86,2]], [[0,84,4],[4,81,4],[8,76,4],[12,81,4]],
      [[0,81,2],[2,79,2],[4,77,4],[8,79,2],[10,81,2],[12,83,4]], [[0,84,10]] ] },
  { name:"Iltalaulu", bpm:76, style:"soft", lead:"huilu",
    chords:[["F"],["Dm"],["Bb"],["C"],["F"],["Dm"],["Gm","C"],["F"]],
    defs:{ F:{root:41,tones:[57,60,65]}, Dm:{root:38,tones:[57,62,65]}, Bb:{root:46,tones:[58,62,65]}, C:{root:36,tones:[55,60,64]}, Gm:{root:43,tones:[55,58,62]} },
    melody:[ [[0,81,4],[4,79,2],[6,77,2],[8,72,8]], [[0,74,4],[4,77,4],[8,81,6],[14,79,2]],
      [[0,82,4],[4,81,2],[6,79,2],[8,77,4],[12,74,4]], [[0,76,6],[6,77,2],[8,79,8]],
      [[0,81,4],[4,84,4],[8,86,4],[12,84,4]], [[0,81,6],[6,79,2],[8,77,8]],
      [[0,79,4],[4,82,4],[8,79,2],[10,76,2],[12,72,4]], [[0,77,12]] ] },
  { name:"Hyppyhippa", bpm:126, style:"rock", lead:"trumpetti",
    chords:[["G"],["C"],["G"],["D"],["G"],["C"],["D"],["G"]],
    defs:{ G:{root:43,tones:[55,59,62]}, C:{root:36,tones:[55,60,64]}, D:{root:38,tones:[57,62,66]} },
    melody:[ [[0,79,2],[2,79,2],[4,83,2],[6,86,2],[8,86,4],[12,83,4]], [[0,84,2],[2,84,2],[4,88,2],[6,84,2],[8,83,4],[12,81,4]],
      [[0,79,2],[2,83,2],[4,86,2],[6,91,2],[8,88,2],[10,86,2],[12,83,4]], [[0,81,4],[4,78,2],[6,81,2],[8,86,8]],
      [[0,79,2],[2,79,2],[4,83,2],[6,86,2],[8,86,4],[12,83,4]], [[0,84,2],[2,88,2],[4,91,4],[8,88,2],[10,84,2],[12,81,4]],
      [[0,86,2],[2,84,2],[4,83,2],[6,81,2],[8,78,4],[12,81,4]], [[0,79,4],[4,74,2],[6,79,2],[8,79,6]] ] },
];
BAND_SONGS.push(
  { name:"Keinulaulu", vol:0.72, bpm:88, style:"reggae", lead:"huilu",
    chords:[["G"],["Em"],["C"],["D"],["G"],["Em"],["C","D"],["G"]],
    defs:{ G:{root:43,tones:[55,59,62]}, Em:{root:40,tones:[55,59,64]}, C:{root:36,tones:[55,60,64]}, D:{root:38,tones:[57,62,66]} },
    melody:[ [[0,74,2],[2,79,2],[4,79,2],[6,81,2],[8,83,6],[14,81,2]], [[0,79,4],[4,76,4],[8,79,4],[12,83,4]],
      [[0,84,2],[2,83,2],[4,81,2],[6,79,2],[8,76,8]], [[0,78,4],[4,81,4],[8,86,6],[14,84,2]],
      [[0,74,2],[2,79,2],[4,79,2],[6,81,2],[8,83,6],[14,81,2]], [[0,83,2],[2,81,2],[4,79,4],[8,76,4],[12,79,4]],
      [[0,76,2],[2,79,2],[4,84,4],[8,81,2],[10,78,2],[12,74,4]], [[0,79,12]] ] },
  { name:"Diskotanssi", bpm:118, style:"disco", lead:"trumpetti",
    chords:[["Am"],["F"],["C"],["G"],["Am"],["F"],["G"],["G"]],
    defs:{ Am:{root:45,tones:[57,60,64]}, F:{root:41,tones:[57,60,65]}, C:{root:36,tones:[55,60,64]}, G:{root:43,tones:[55,59,62]} },
    melody:[ [[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,88,4],[12,86,2],[14,84,2]], [[0,81,4],[4,77,2],[6,81,2],[8,84,6]],
      [[0,79,2],[3,79,1],[4,84,2],[6,88,2],[8,86,4],[12,84,4]], [[0,83,4],[4,79,2],[6,83,2],[8,86,8]],
      [[0,81,2],[3,81,1],[4,84,2],[6,81,2],[8,88,4],[12,86,2],[14,84,2]], [[0,81,2],[2,84,2],[4,89,4],[8,88,2],[10,84,2],[12,81,4]],
      [[0,83,2],[2,86,2],[4,83,2],[6,79,2],[8,83,4],[12,86,4]], [[0,81,8],[12,76,2],[14,79,2]] ] },
  { name:"Paraatimarssi", vol:1.5, bpm:112, style:"march", lead:"ksylofoni",
    chords:[["C"],["G"],["C"],["F"],["C"],["G"],["F","G"],["C"]],
    defs:{ C:{root:36,tones:[55,60,64]}, G:{root:43,tones:[55,59,62]}, F:{root:41,tones:[57,60,65]} },
    melody:[ [[0,72,2],[2,76,2],[4,79,4],[8,79,2],[10,81,2],[12,79,4]], [[0,74,2],[2,77,2],[4,83,4],[8,81,2],[10,79,2],[12,77,4]],
      [[0,76,2],[2,79,2],[4,84,4],[8,84,2],[10,83,2],[12,81,4]], [[0,81,2],[2,77,2],[4,81,2],[6,84,2],[8,81,4],[12,77,4]],
      [[0,72,2],[2,76,2],[4,79,4],[8,79,2],[10,81,2],[12,79,4]], [[0,79,2],[2,83,2],[4,86,4],[8,83,2],[10,79,2],[12,74,4]],
      [[0,77,2],[2,81,2],[4,84,4],[8,83,2],[10,81,2],[12,79,4]], [[0,84,4],[4,79,4],[8,72,8]] ] }
);
const BASS_PAT = { pop:{0:[0,3],3:[0,2],6:[12,2],8:[0,3],11:[7,2],14:[12,2]}, soft:{0:[0,7],8:[0,4],12:[7,3]},
  rock:{0:[0,1.5],2:[12,1.5],4:[0,1.5],6:[12,1.5],8:[0,1.5],10:[12,1.5],12:[0,1.5],14:[12,1.5]},
  disco:{0:[0,1.5],2:[12,1.5],4:[0,1.5],6:[12,1.5],8:[0,1.5],10:[12,1.5],12:[0,1.5],14:[12,1.5]},
  march:{0:[0,3],4:[7,3],8:[0,3],12:[7,3]}, reggae:{0:[0,3],4:[7,2],6:[12,2],10:[7,2],12:[0,3]} };
/* Kokoonpanot: jokaisella kappaleella omat soittajat ja soittimet.
   role: drums (rummut), perc (rytmisoitin), bass (basso), piano (soinnut), kitara (näppäily), lead (melodia).
   opt: true = jätetään pois kapealla (4:3) näytöllä tai Valtava-koolla. */
const L = (id,role,instr,animal,col,opt) => ({id,role,instr,animal,col,opt:!!opt});
const DEFAULT_LINEUP = lead => [ L("rummut","drums","rumpusetti","karhu","#ffc845"), L("basso","bass","basso","possu","#5bb8e8"), L("piano","piano","piano","pupu","#a27bd6"), L("kitara","kitara","kitara","kettu","#f79d4a",true), L("melodia","lead",lead,"pöllö","#7cc36b") ];
BAND_SONGS[0].lineup = DEFAULT_LINEUP("huilu");
BAND_SONGS[1].lineup = [ L("rummut","drums","rumpusetti","karhu","#ffc845"), L("basso","bass","kontrabasso","leijona","#f79d4a"), L("piano","piano","piano","koira","#a27bd6"), L("kitara","kitara","kantele","hiiri","#7cc36b",true), L("melodia","lead","viulu","kissa","#ef6351") ];
BAND_SONGS[2].lineup = DEFAULT_LINEUP("trumpetti");
BAND_SONGS[3].lineup = [ L("rummut","drums","rumpusetti","sammakko","#7cc36b"), L("basso","bass","basso","karhu","#5bb8e8"), L("piano","piano","harmonikka","ankka","#ef6351"), L("kitara","kitara","ukulele","pupu","#ffc845",true), L("melodia","lead","huilu","pöllö","#a27bd6") ];
BAND_SONGS[4].lineup = [ L("rummut","drums","rumpusetti","leijona","#ffc845"), L("basso","bass","basso","kettu","#5bb8e8"), L("kitara","kitara","kitara","koira","#f79d4a"), L("perc","perc","tamburiini","hiiri","#f59fb8",true), L("melodia","lead","saksofoni","kissa","#a27bd6") ];
BAND_SONGS[5].lineup = [ L("rummut","drums","rumpusetti","karhu","#ef6351"), L("basso","bass","tuuba","lehmä","#ffc845"), L("piano","piano","harmonikka","possu","#5bb8e8"), L("kitara","kitara","trumpetti","ankka","#f79d4a",true), L("melodia","lead","ksylofoni","pupu","#7cc36b") ];
BAND_SONGS.push(
  { name:"Merimiespolkka", vol:1.9, bpm:120, style:"polka",
    chords:[["D"],["A"],["D"],["G"],["D"],["A"],["A"],["D"]],
    defs:{ D:{root:38,tones:[57,62,66]}, A:{root:45,tones:[57,61,64]}, G:{root:43,tones:[55,59,62]} },
    melody:[ [[0,74,2],[2,78,2],[4,81,4],[8,81,2],[10,83,2],[12,81,4]], [[0,85,4],[4,83,2],[6,81,2],[8,76,8]],
      [[0,78,2],[2,81,2],[4,86,4],[8,85,2],[10,83,2],[12,81,4]], [[0,79,4],[4,83,4],[8,86,6],[14,83,2]],
      [[0,81,2],[2,78,2],[4,74,4],[8,78,2],[10,81,2],[12,86,4]], [[0,85,2],[2,83,2],[4,81,4],[8,79,2],[10,78,2],[12,76,4]],
      [[0,76,2],[2,78,2],[4,79,2],[6,81,2],[8,83,2],[10,85,2],[12,86,4]], [[0,86,4],[4,81,4],[8,74,8]] ],
    lineup:[ L("perc","perc","tamburiini","hiiri","#ffc845"), L("basso","bass","tuuba","lehmä","#5bb8e8"), L("piano","piano","harmonikka","ankka","#ef6351"), L("kitara","kitara","kitara","kettu","#f79d4a",true), L("melodia","lead","viulu","kissa","#a27bd6") ] },
  { name:"Rantapäivä", bpm:104, style:"latin",
    chords:[["F"],["Gm"],["C"],["F"],["F"],["Bb"],["C"],["F"]],
    defs:{ F:{root:41,tones:[57,60,65]}, Gm:{root:43,tones:[55,58,62]}, C:{root:36,tones:[55,60,64]}, Bb:{root:46,tones:[58,62,65]} },
    melody:[ [[0,81,3],[3,84,3],[6,81,2],[8,77,6]], [[0,79,3],[3,82,3],[6,86,2],[8,84,6]],
      [[0,84,3],[3,82,3],[6,81,2],[8,79,4],[12,76,4]], [[0,77,8],[10,72,2],[12,77,2],[14,79,2]],
      [[0,81,3],[3,84,3],[6,86,2],[8,84,6]], [[0,82,3],[3,86,3],[6,82,2],[8,81,4],[12,79,4]],
      [[0,79,3],[3,81,3],[6,82,2],[8,84,4],[12,76,4]], [[0,77,12]] ],
    lineup:[ L("perc","perc","bongot","sammakko","#7cc36b"), L("basso","bass","kontrabasso","karhu","#f79d4a"), L("kitara","kitara","ukulele","pupu","#ffc845"), L("perc2","perc","marakassi","hiiri","#f59fb8",true), L("melodia","lead","saksofoni","kettu","#5bb8e8") ] },
  { name:"Unilaulu", vol:1.25, bpm:68, style:"lullaby",
    chords:[["C"],["Am"],["F"],["G"],["C"],["F"],["G"],["C"]],
    defs:{ C:{root:36,tones:[60,64,67]}, Am:{root:33,tones:[57,60,64]}, F:{root:41,tones:[57,60,65]}, G:{root:43,tones:[55,59,62]} },
    melody:[ [[0,76,4],[4,79,4],[8,84,8]], [[0,83,4],[4,81,4],[8,76,8]], [[0,77,4],[4,81,4],[8,84,4],[12,81,4]], [[0,79,12]],
      [[0,76,4],[4,79,4],[8,84,6],[14,86,2]], [[0,84,4],[4,81,4],[8,77,8]], [[0,79,4],[4,74,4],[8,77,4],[12,74,4]], [[0,72,12]] ],
    lineup:[ L("kitara","kitara","kantele","pöllö","#7cc36b"), L("basso","bass","kontrabasso","karhu","#a27bd6"), L("piano","piano","piano","kissa","#5bb8e8"), L("perc","perc","triangeli","hiiri","#ffc845",true), L("melodia","lead","ksylofoni","pupu","#f59fb8") ] },
  { name:"Jazzkissa", bpm:116, style:"swing", swing:true,
    chords:[["C"],["Am"],["Dm"],["G"],["C"],["Am"],["Dm","G"],["C"]],
    defs:{ C:{root:36,tones:[57,60,64,67]}, Am:{root:33,tones:[55,60,64,67]}, Dm:{root:38,tones:[57,60,62,65]}, G:{root:43,tones:[53,57,59,62]} },
    melody:[ [[0,76,3],[3,79,1],[4,81,2],[6,79,2],[8,76,4],[12,72,4]], [[0,81,3],[3,79,1],[4,76,4],[8,72,2],[10,74,2],[12,76,4]],
      [[0,77,3],[3,81,1],[4,84,4],[8,81,2],[10,77,2],[12,74,4]], [[0,79,6],[6,77,2],[8,74,4],[12,71,4]],
      [[0,76,3],[3,79,1],[4,84,4],[8,86,2],[10,84,2],[12,81,4]], [[0,79,3],[3,76,1],[4,72,4],[8,75,2],[10,76,2],[12,79,4]],
      [[0,77,2],[2,81,2],[4,84,2],[6,81,2],[8,79,2],[10,77,2],[12,74,4]], [[0,72,8],[10,79,2],[12,84,4]] ],
    lineup:[ L("rummut","drums","rumpusetti","karhu","#ffc845"), L("basso","bass","kontrabasso","leijona","#f79d4a"), L("piano","piano","piano","pupu","#a27bd6"), L("kitara","kitara","kitara","koira","#5bb8e8",true), L("melodia","lead","saksofoni","kissa","#ef6351") ] }
);
Object.assign(BASS_PAT,{ polka:{0:[0,3],8:[7,3]}, latin:{0:[0,3],6:[7,2],8:[0,3],14:[7,2]}, lullaby:{0:[0,12]}, swing:{0:[0,3.5],4:[7,3.5],8:[12,3.5],12:[9,3.5]} });
const Band = {
  ctx:null, bus:null, last:{},
  setup(){ const c=Snd.ctx; if (!c) return false; if (this.ctx===c) return true; this.ctx=c;
    this.bus=c.createGain(); this.bus.gain.value=0.4; const comp=c.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=4; comp.attack.value=0.005; comp.release.value=0.2;
    const lvl=this.lvl=c.createGain(); lvl.gain.value=0.56; this.bus.connect(comp).connect(lvl).connect(Snd.mix); // -5 dB: bändi samalle tasolle muiden leikkien kanssa
    // pieni huonekaiku: kohinasta tehty impulssivaste
    const len=Math.floor(c.sampleRate*1.6), ir=c.createBuffer(2,len,c.sampleRate);
    for (let ch=0;ch<2;ch++){ const d=ir.getChannelData(ch); for (let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2); }
    const cv=c.createConvolver(); cv.buffer=ir; this.wet=c.createGain(); this.wet.gain.value=0.22; this.wet.connect(cv).connect(comp);
    this.noiseBuf=c.createBuffer(1,c.sampleRate,c.sampleRate); const nd=this.noiseBuf.getChannelData(0); for (let i=0;i<nd.length;i++) nd[i]=Math.random()*2-1;
    return true; },
  dest(vol,wet=0.5){ const g=this.ctx.createGain(); g.gain.value=vol*(this.songVol||1); g.connect(this.bus); if (wet>0){ const s=this.ctx.createGain(); s.gain.value=wet; g.connect(s).connect(this.wet); } return g; },
  noise(t,dur,type,freq,q,vol,wet){ const c=this.ctx, s=c.createBufferSource(); s.buffer=this.noiseBuf; const f=c.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
    const g=c.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.0001,t+dur); s.connect(f).connect(g).connect(this.dest(1,wet)); s.start(t,Math.random()*0.5); s.stop(t+dur+0.05); },
  kick(t,v=1){ const c=this.ctx, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(45,t+0.12);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.9*v,t+0.004); g.gain.exponentialRampToValueAtTime(0.0001,t+0.42); o.connect(g).connect(this.dest(1,0.05)); o.start(t); o.stop(t+0.5);
    this.noise(t,0.02,"highpass",3000,0.7,0.25*v,0); },
  snare(t,v=1){ this.noise(t,0.2,"highpass",1500,0.7,0.45*v,0.6); const c=this.ctx, o=c.createOscillator(), g=c.createGain(); o.type="triangle"; o.frequency.setValueAtTime(200,t); o.frequency.exponentialRampToValueAtTime(150,t+0.08);
    g.gain.setValueAtTime(0.5*v,t); g.gain.exponentialRampToValueAtTime(0.0001,t+0.12); o.connect(g).connect(this.dest(1,0.3)); o.start(t); o.stop(t+0.15); },
  hat(t,v=1,open=false){ this.noise(t,open?0.35:0.05,"highpass",8000,0.8,0.22*v,0.2); },
  crash(t){ this.noise(t,1.6,"highpass",5000,0.5,0.25,0.5); },
  bass(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.05); const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=4; lp.frequency.setValueAtTime(900,t); lp.frequency.exponentialRampToValueAtTime(220,t+dur);
    const v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(0.5,t+0.008); v.gain.setValueAtTime(0.42,t+dur*0.7); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.05);
    lp.connect(v).connect(g); for (const [type,det,vol] of [["sawtooth",0,0.5],["square",-5,0.3],["sine",0,0.9]]){ const o=c.createOscillator(), og=c.createGain(); o.type=type; o.frequency.value=type==="sine"?f/2*2:f; o.detune.value=det; og.gain.value=vol; o.connect(og).connect(lp); o.start(t); o.stop(t+dur+0.1); } },
  piano(t,m,dur,vol){ const c=this.ctx, f=mf(m), g=this.dest(1,0.5), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(vol,t+0.005); v.gain.exponentialRampToValueAtTime(vol*0.35,t+0.25); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.6);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.setValueAtTime(Math.min(9000,f*8),t); lp.frequency.exponentialRampToValueAtTime(Math.min(4000,f*3),t+0.4); lp.connect(v).connect(g);
    for (const [type,mul,vv,det] of [["triangle",1,1,0],["sine",2,0.4,4],["sine",3,0.12,-3],["sine",1,0.5,-6]]){ const o=c.createOscillator(), og=c.createGain(); o.type=type; o.frequency.value=f*mul; o.detune.value=det; og.gain.value=vv; o.connect(og).connect(lp); o.start(t); o.stop(t+dur+0.7); } },
  ks:{},
  pluck(t,m,vol){ const c=this.ctx; let buf=this.ks[m];
    if (!buf){ const sr=c.sampleRate, N=Math.max(2,Math.round(sr/mf(m))), len=Math.floor(sr*1.4); buf=c.createBuffer(1,len,sr); const d=buf.getChannelData(0);
      for (let i=0;i<N;i++) d[i]=(Math.random()*2-1)*0.8; for (let i=N;i<len;i++) d[i]=0.4985*(d[i-N]+d[i-N+1]); this.ks[m]=buf; }
    const s=c.createBufferSource(); s.buffer=buf; const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=3200; const g=this.dest(vol,0.6); s.connect(lp).connect(g); s.start(t); },
  flute(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.8), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(0.16,t+0.05); v.gain.setValueAtTime(0.14,t+Math.max(0.06,dur-0.04)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.1); v.connect(g);
    const o=c.createOscillator(); o.frequency.value=f; const o2=c.createOscillator(); o2.type="triangle"; o2.frequency.value=f*2; const g2=c.createGain(); g2.gain.value=0.08;
    const l=c.createOscillator(), lg=c.createGain(); l.frequency.value=5.2; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*0.006,t+Math.min(0.4,dur)); l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    o.connect(v); o2.connect(g2).connect(v); for (const x of [o,o2,l]){ x.start(t); x.stop(t+dur+0.15); }
    this.noise(t,Math.min(0.12,dur),"bandpass",f*2,3,0.035,0.3); },
  brass(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.5), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(0.11,t+0.03); v.gain.setValueAtTime(0.09,t+Math.max(0.04,dur-0.03)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.08);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=2; lp.frequency.setValueAtTime(600,t); lp.frequency.exponentialRampToValueAtTime(3800,t+0.05); lp.frequency.exponentialRampToValueAtTime(2000,t+dur); lp.connect(v).connect(g);
    for (const det of [-5,5]){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.value=f; o.detune.value=det; o.connect(lp); o.start(t); o.stop(t+dur+0.1); } },
  glock(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.6); for (const [mul,vv,d] of [[1,0.16,1.1],[2.76,0.05,0.4],[5.4,0.025,0.2]]){ const o=c.createOscillator(), v=c.createGain(); o.frequency.value=f*mul; v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(vv,t+0.003); v.gain.exponentialRampToValueAtTime(0.0001,t+Math.max(d,Math.min(1.4,dur*2))); o.connect(v).connect(g); o.start(t); o.stop(t+1.5); } },
  clap(t,v=1){ for (const d of [0,0.012,0.024]) this.noise(t+d,0.09,"bandpass",1500,1.5,0.3*v,0.6); },
  applause(t,dur=2.2){ for (let i=0;i<70;i++){ const d=Math.random()*dur; this.noise(t+d,0.05,"bandpass",1200+Math.random()*2500,2,0.12*Math.sin(Math.PI*d/dur)+0.02,0.5); } },
  rim(t,v=1){ this.noise(t,0.04,"bandpass",1900,4,0.35*v,0.4); },
  strum(t,tones,vol,gap=0.025){ tones.forEach((m,k)=>this.pluck(t+k*gap,m,vol)); },
  // --- soittimen äänet (instr = soittimen nimi) ---
  sax(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.6), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(0.1,t+0.04); v.gain.setValueAtTime(0.085,t+Math.max(0.05,dur-0.04)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.1);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.Q.value=1.5; lp.frequency.setValueAtTime(900,t); lp.frequency.exponentialRampToValueAtTime(2200,t+0.06); lp.connect(v).connect(g);
    const o=c.createOscillator(); o.type="sawtooth"; o.frequency.value=f; const o2=c.createOscillator(); o2.type="square"; o2.frequency.value=f; const g2=c.createGain(); g2.gain.value=0.35;
    const l=c.createOscillator(), lg=c.createGain(); l.frequency.value=5; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*0.008,t+Math.min(0.5,dur)); l.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    o.connect(lp); o2.connect(g2).connect(lp); for (const x of [o,o2,l]){ x.start(t); x.stop(t+dur+0.15); } this.noise(t,Math.min(0.1,dur),"bandpass",f*3,2,0.03,0.2); },
  bow(t,m,dur,vol=0.09){ const c=this.ctx, f=mf(m), g=this.dest(1,0.7), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(vol,t+0.09); v.gain.setValueAtTime(vol*0.9,t+Math.max(0.1,dur-0.05)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.15);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2800; lp.Q.value=1.2; lp.connect(v).connect(g);
    for (const det of [-6,6]){ const o=c.createOscillator(); o.type="sawtooth"; o.frequency.value=f; o.detune.value=det; const l=c.createOscillator(), lg=c.createGain(); l.frequency.value=5.6; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(f*0.007,t+Math.min(0.4,dur)); l.connect(lg).connect(o.frequency); o.connect(lp); o.start(t); o.stop(t+dur+0.2); l.start(t); l.stop(t+dur+0.2); } },
  reed(t,tones,dur,vol=0.035){ const c=this.ctx, g=this.dest(1,0.5), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(vol,t+0.03); v.gain.setValueAtTime(vol,t+Math.max(0.04,dur-0.03)); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.06);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=2400; lp.connect(v).connect(g);
    for (const m of tones) for (const [type,det] of [["square",-7],["sawtooth",7]]){ const o=c.createOscillator(); o.type=type; o.frequency.value=mf(m); o.detune.value=det; o.connect(lp); o.start(t); o.stop(t+dur+0.1); } },
  tuba(t,m,dur){ const c=this.ctx, f=mf(m), g=this.dest(1,0.15), v=c.createGain(); v.gain.setValueAtTime(0.0001,t); v.gain.exponentialRampToValueAtTime(0.4,t+0.03); v.gain.exponentialRampToValueAtTime(0.18,t+dur*0.6); v.gain.exponentialRampToValueAtTime(0.0001,t+dur+0.05);
    const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.setValueAtTime(350,t); lp.frequency.exponentialRampToValueAtTime(700,t+0.04); lp.frequency.exponentialRampToValueAtTime(400,t+dur); lp.connect(v).connect(g);
    for (const [type,vv] of [["sawtooth",0.5],["triangle",1]]){ const o=c.createOscillator(), og=c.createGain(); o.type=type; o.frequency.value=f; og.gain.value=vv; o.connect(og).connect(lp); o.start(t); o.stop(t+dur+0.1); } },
  pluckLow(t,m,vol=0.7){ const c=this.ctx; let buf=this.ks["L"+m];
    if (!buf){ const sr=c.sampleRate, N=Math.max(2,Math.round(sr/mf(m))), len=Math.floor(sr*1.2); buf=c.createBuffer(1,len,sr); const d=buf.getChannelData(0);
      for (let i=0;i<N;i++) d[i]=Math.sin(i/N*TAU)*0.8+(Math.random()*2-1)*0.2; for (let i=N;i<len;i++) d[i]=0.4975*(d[i-N]+d[i-N+1]); this.ks["L"+m]=buf; }
    const s=c.createBufferSource(); s.buffer=buf; const lp=c.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=700; const g=this.dest(vol,0.15); s.connect(lp).connect(g); s.start(t); },
  drum(t,f,vol){ const c=this.ctx, o=c.createOscillator(), g=c.createGain(); o.frequency.setValueAtTime(f*1.5,t); o.frequency.exponentialRampToValueAtTime(f,t+0.05);
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+0.003); g.gain.exponentialRampToValueAtTime(0.0001,t+0.25); o.connect(g).connect(this.dest(1,0.3)); o.start(t); o.stop(t+0.3); this.noise(t,0.02,"bandpass",f*4,2,vol*0.4,0.2); },
  shaker(t,v){ this.noise(t,0.06,"highpass",6500,0.8,0.16*v,0.2); },
  tingT(t,v){ const c=this.ctx; for (const [r,vv] of [[1,1],[2.76,0.4],[5.4,0.2]]){ const o=c.createOscillator(), g=c.createGain(); o.frequency.value=2000*r; g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.05*v*vv,t+0.002); g.gain.exponentialRampToValueAtTime(0.0001,t+1.4); o.connect(g).connect(this.dest(1,0.5)); o.start(t); o.stop(t+1.5); } },
  jingleT(t,v){ this.noise(t,0.16,"highpass",7000,0.7,0.22*v,0.3); this.noise(t+0.02,0.08,"bandpass",5000,3,0.12*v,0.3); },
  note(instr,t,m,dur,vol=1){
    switch(instr){
      case "piano": return this.piano(t,m,dur,0.08*vol);
      case "harmonikka": return this.reed(t,[m],dur,0.04*vol);
      case "kitara": return this.pluck(t,m,0.3*vol);
      case "ukulele": return this.pluck(t,m<64?m+12:m,0.26*vol);
      case "kantele": return this.pluck(t,m,0.3*vol);
      case "trumpetti": return this.brass(t,m,dur);
      case "saksofoni": return this.sax(t,m,dur);
      case "viulu": return this.bow(t,m,dur);
      case "ksylofoni": return this.glock(t,m,dur);
      case "huilu": return this.flute(t,m,dur);
      case "tuuba": return this.tuba(t,m,dur);
      case "kontrabasso": return this.pluckLow(t,m,0.75*vol);
      default: return this.bass(t,m,dur);
    } },
  chord(instr,t,tones,dur,vol=1,gap=0.02){
    if (instr==="harmonikka") return this.reed(t,tones,dur,0.032*vol);
    if (instr==="kitara"||instr==="ukulele"||instr==="kantele") return tones.forEach((m,k)=>this.note(instr,t+k*gap,m,dur,vol*0.75));
    if (instr==="trumpetti"||instr==="saksofoni") return tones.forEach(m=>this.note(instr,t,m,dur,vol));
    tones.forEach(m=>this.note(instr,t,m,dur,vol)); },
  // Yksi kuudestoistaosa-askel kaikille päällä oleville soittajille
  step(t,i,on,song,parts){ const bar=Math.floor(i/BAR_STEPS)%SONG_BARS, s=i%BAR_STEPS, chs=song.chords[bar], ch=song.defs[chs[s<8||chs.length===1?0:1]], st=song.style, SP=60/song.bpm/4;
    this.songVol=song.vol||1; if (song.swing && s%4===2) t+=SP*0.33;
    for (const p of parts){ if (!on[p.id]) continue; if (this.part(p,t,i,bar,s,ch,song,st,SP)) this.last[p.id]=t; } },
  part(p,t,i,bar,s,ch,song,st,SP){ const tn=ch.tones; let hit=false;
    if (p.role==="drums"){
      if (st==="pop"){ if (s===0||s===6||s===8||(s===11&&bar%2===1)){ this.kick(t,s===0?1:0.8); hit=true; } if (s===4||s===12){ this.snare(t); hit=true; } if (bar===7&&s>=13) this.snare(t,0.5+0.15*(s-13));
        if (s%2===0) this.hat(t,s%4===0?0.9:0.6,bar===7&&s===14); else if (s===15) this.hat(t,0.4); }
      if (st==="soft"){ if (s===0||s===10){ this.kick(t,0.55); hit=true; } if (s===8){ this.rim(t,0.9); hit=true; } if (s%4===2) this.hat(t,0.35); if (bar===7&&s===12) this.rim(t,0.6); }
      if (st==="rock"){ if (s%4===0){ this.kick(t,0.95); hit=true; } if (s===4||s===12){ this.snare(t,1); hit=true; } if (s%4===2) this.hat(t,0.8,s===14&&bar%2===1); if (bar===7&&s>=12) this.snare(t,0.45+0.15*(s-12)); }
      if (st==="disco"){ if (s%4===0){ this.kick(t,0.95); hit=true; } if (s===4||s===12){ this.snare(t,0.7); this.clap(t); hit=true; } if (s%4===2) this.hat(t,0.8,true); else this.hat(t,0.3); }
      if (st==="march"){ if (s===0||s===8){ this.kick(t,0.9); hit=true; } if (s===4||s===12||(s%2===1&&s>=12)){ this.snare(t,s%2?0.45:0.9); hit=true; } if (bar%2===1&&(s===14||s===15)) this.snare(t,0.5); }
      if (st==="reggae"){ if (s===8){ this.kick(t,0.9); this.rim(t,1); hit=true; } if (s%4===0 && s!==8) this.hat(t,0.5); if (s%4===3) this.hat(t,0.3); if (bar===7&&s===12) this.rim(t,0.7); }
      if (st==="polka"){ if (s===0||s===8){ this.kick(t,0.8); hit=true; } if (s===4||s===12){ this.snare(t,0.6); hit=true; } }
      if (st==="latin"){ if (s===0||s===8){ this.kick(t,0.6); hit=true; } const clave=bar%2===0?[0,6,12]:[4,8]; if (clave.includes(s)){ this.rim(t,0.9); hit=true; } this.hat(t,s%4===2?0.4:0.2); }
      if (st==="swing"){ if (s===0||s===8){ this.kick(t,0.5); hit=true; } if (s%4===0||s%4===2&&(s===6||s===14)) this.hat(t,s%4===0?0.7:0.5); if (s===4||s===12){ this.noise(t,0.15,"bandpass",2500,0.8,0.22,0.5); hit=true; } }
      if (st==="lullaby"){ if (s===0){ this.kick(t,0.35); hit=true; } if (s===8) this.rim(t,0.4); }
      if (i%(BAR_STEPS*SONG_BARS)===0 && st!=="lullaby") this.crash(t); return hit; }
    if (p.role==="perc"){
      if (p.instr==="tamburiini"){ if (s===4||s===12){ this.jingleT(t,1); return true; } if (s%4===2) this.jingleT(t,0.45); }
      if (p.instr==="marakassi"){ if (s%2===0){ this.shaker(t,s%4===2?1:0.55); return s%4===2; } }
      if (p.instr==="bongot"){ if ([2,6,10,14,15].includes(s)){ this.drum(t,420,0.35); return true; } if ([0,8,11].includes(s)){ this.drum(t,290,0.4); return true; } }
      if (p.instr==="triangeli"){ if (s===0){ this.tingT(t,1); return true; } if (s===8) this.tingT(t,0.5); }
      return false; }
    if (p.role==="bass"){ const pat=BASS_PAT[st][s]; if (pat){ this.note(p.instr,t,ch.root+pat[0],pat[1]*SP*0.9); return true; } return false; }
    if (p.role==="piano"){ const I=p.instr;
      if (st==="pop" && (s===0||s===6||s===10)){ this.chord(I,t,tn,s===0?SP*6:SP*3,s===0?1.1:0.8); hit=true; }
      if (st==="soft" && s%2===0){ const arp=[tn[0],tn[1],tn[2],tn[0]+12,tn[2],tn[1],tn[2],tn[0]+12][s/2]; this.note(I,t,arp,SP*4,0.9); if (s===0) this.note(I,t,ch.root+24,SP*14,0.75); hit=true; }
      if ((st==="rock"||st==="disco"||st==="reggae") && s%4===2){ this.chord(I,t,tn,SP*1.2,0.9); hit=true; }
      if (st==="march" && s%4===0){ this.chord(I,t,tn,SP*1.6,s%8===0?1:0.75); hit=true; }
      if (st==="polka" && (s===4||s===12)){ this.chord(I,t,tn,SP*1.5,0.9); hit=true; }
      if (st==="latin" && [0,3,6,10,12].includes(s)){ this.chord(I,t,tn,SP*1.5,0.8); hit=true; }
      if (st==="swing" && (s===0||s===6||(s===10&&bar%2))){ this.chord(I,t,tn,SP*(s===0?3:1.5),0.75); hit=true; }
      if (st==="lullaby" && s%4===0){ this.note(I,t,[tn[0],tn[1],tn[2],tn[1]][s/4]+(I==="harmonikka"?0:12),SP*4,0.8); if (s===0) this.chord(I,t,[ch.root+24],SP*16,0.6); hit=true; }
      return hit; }
    if (p.role==="kitara"){ const I=p.instr;
      if ((st==="pop"||st==="latin") && s%2===0){ const tt=[...tn.slice(0,3),tn[0]+12]; this.note(I,t,tt[[0,1,2,3,2,1,0,1][s/2]],SP*2,1.05); hit=true; }
      if (st==="soft" && (s===0||s===8)){ this.chord(I,t,[tn[0]-12,tn[0],tn[1],tn[2],tn[0]+12],SP*8,0.85,0.045); hit=true; }
      if ((st==="disco"||st==="reggae"||st==="polka") && s%4===2){ this.chord(I,t,tn.slice(0,3),SP*1.2,0.7,0.008); hit=true; }
      if (st==="march" && (s===4||s===12)){ this.chord(I,t,[ch.root+12,tn[0],tn[1],tn[2]],SP*2,0.8); hit=true; }
      if (st==="rock" && [0,3,6,8,11,14].includes(s)){ this.chord(I,t,[ch.root+12,ch.root+19,ch.root+24],SP*1.5,0.9,0.012); hit=true; }
      if (st==="swing" && s%4===0){ this.chord(I,t,tn.slice(0,3),SP*1.5,0.55,0.01); hit=true; }
      if (st==="lullaby" && s%2===0){ const tt=[...tn.slice(0,3),tn[0]+12]; this.note(I,t,tt[[0,1,2,3,2,1,2,1][s/2]]+12,SP*3,0.65); hit=true; }
      return hit; }
    if (p.role==="lead"){ for (const [st0,m,len] of song.melody[bar]) if (st0===s){ this.note(p.instr,t,m,len*SP*(p.instr==="trumpetti"?0.85:0.95)); hit=true; } return hit; }
    return false; }
};
/* Soittaja lavalla: x = keskikohta, fy = jalkojen taso, u = koko */
function drawPlayer(c,m,instr,x,fy,u,on,pulse,t,bpm){
  const beat=t*bpm/60, bob=on?Math.abs(Math.sin(beat*Math.PI))*u*0.03+pulse*u*0.02:0, tilt=on?Math.sin(beat*Math.PI)*0.08:0.12;
  const a=ANIMALS[m.animal], hy=fy-u*0.8-bob+(on?0:u*0.05), headS=u*0.5;
  c.save(); _line(c,u*0.9);
  // jalat ja vartalo
  for (const d of [-1,1]) ell(c,x+d*u*0.11,fy-u*0.03,u*0.1,u*0.05,0,a.col);
  ell(c,x,fy-u*0.32-bob*0.5,u*0.2,u*0.26,0,a.col); ell(c,x,fy-u*0.28-bob*0.5,u*0.12,u*0.16,0,a.col2,false);
  c.restore();
  const playY=fy-u*0.32-bob*0.5;
  if (instr==="rumpusetti"){ c.save(); c.translate(x,hy); c.rotate(on?tilt*0.6:0.15); drawAnimal(c,m.animal,0,0,headS,on?{eyes:"happy",mouth:"open"}:{eyes:"closed",mouth:"flat"}); c.restore();
    drawInstr(c,"rumpusetti",x+u*0.04,fy-u*0.24,u*1.2*(1+pulse*0.04));
    if (on){ c.save(); _line(c,u*0.8); const hit=pulse>0.5; for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*u*0.18,playY-u*0.05); c.lineTo(x+d*u*0.32,playY-(hit&&d<0?u*0.02:u*0.2)); c.stroke(); } c.restore(); }
    return; }
  if (instr==="piano"){ // koskettimisto telineellä soittajan edessä
    c.save(); c.translate(x,hy); c.rotate(on?tilt:0.15); drawAnimal(c,m.animal,0,0,headS,on?{eyes:"happy",mouth:"open"}:{eyes:"closed",mouth:"flat"}); c.restore();
    c.save(); _line(c,u*0.9); for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*u*0.28,fy-u*0.36); c.lineTo(x-d*u*0.28,fy); c.stroke(); } c.restore();
    drawThing(c,"piano",x,fy-u*0.4+(on?pulse*u*0.01:0),u*0.75); return; }
  const blow=["huilu","trumpetti","saksofoni","tuuba"].includes(instr);
  c.save(); c.translate(x,hy); c.rotate(on?tilt:0.15); drawAnimal(c,m.animal,0,0,headS,on?{eyes:"happy",mouth:blow?"o":"open"}:{eyes:"closed",mouth:"flat"}); c.restore();
  if (instr==="ksylofoni"||instr==="bongot"){ // soitin telineellä edessä, kapulat tai kädet
    const iy=fy-u*(instr==="bongot"?0.2:0.24); c.save(); _line(c,u*0.9); for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*u*0.24,iy); c.lineTo(x+d*u*0.3,fy); c.stroke(); } c.restore();
    drawInstr(c,instr,x,iy+(on?pulse*u*0.01:0),u*(instr==="bongot"?0.62:0.8));
    if (on){ c.save(); _line(c,u*0.8); for (const d of [-1,1]){ const up=(pulse>0.5)===(d<0)?u*0.02:u*0.12; c.beginPath(); c.moveTo(x+d*u*0.16,playY-u*0.02); c.lineTo(x+d*u*0.2,iy-up); c.stroke(); } c.restore(); }
    return; }
  if (instr==="kontrabasso"){ drawInstr(c,"kontrabasso",x+u*0.2,fy-u*0.46,u*0.92); return; }
  if (instr==="marakassi"||instr==="triangeli"||instr==="tamburiini"){ const sh=on?Math.sin(beat*Math.PI*2)*u*0.04+pulse*u*0.03:0; drawInstr(c,instr,x+u*0.28,playY-u*0.2-sh,u*0.58); return; }
  if (instr==="huilu") drawInstr(c,"huilu",x+u*0.3,hy+u*0.25,u*0.6);
  else if (instr==="trumpetti") drawInstr(c,"trumpetti",x+u*0.32,hy+u*0.14,u*0.5);
  else if (instr==="saksofoni") drawInstr(c,"saksofoni",x+u*0.14,playY-u*0.02,u*0.56);
  else if (instr==="tuuba") drawInstr(c,"tuuba",x+u*0.16,playY+u*0.02,u*0.58);
  else { c.save(); c.translate(x,playY); c.rotate(on?Math.sin(beat*Math.PI)*0.05:0.25); drawInstr(c,instr,0,0,u*0.72); c.restore(); }
}
function drawStageBg(c,t,bpm,lights){
  // takaseinä ja paneelit
  c.fillStyle="#2b2140"; c.fillRect(0,0,W,H); c.fillStyle="#33284c"; for (let i=0;i<12;i++) if (i%2) c.fillRect(i/12*W,0,W/12,H*0.74);
  // tähtiä taustakankaalla
  c.fillStyle="#ffe58a"; for (let i=0;i<24;i++){ const x=((i*197)%1000)/1000*W, y=H*(0.14+((i*131)%500)/1000), a=0.3+0.3*Math.sin(t*2+i); c.globalAlpha=a; drawThing(c,"tähti",x,y,14*U,{color:"#ffe58a"}); } c.globalAlpha=1;
  // lattia (lankut)
  const fy=H*0.74; c.lineWidth=5*U; c.strokeStyle=INK; c.fillStyle="#b97a45"; c.fillRect(0,fy,W,H-fy); c.beginPath(); c.moveTo(0,fy); c.lineTo(W,fy); c.stroke();
  c.strokeStyle="rgba(74,52,38,.35)"; c.lineWidth=3*U; for (let i=-8;i<=8;i++){ c.beginPath(); c.moveTo(W/2+i*W*0.06,fy); c.lineTo(W/2+i*W*0.13,H); c.stroke(); }
  for (const k of [0.33,0.62]){ c.beginPath(); c.moveTo(0,fy+(H-fy)*k); c.lineTo(W,fy+(H-fy)*k); c.stroke(); }
  // etureunan valot
  c.fillStyle="#3a2a20"; c.fillRect(0,H*0.955,W,H*0.045); for (let i=0;i<14;i++){ const x=(i+0.5)/14*W; c.globalAlpha=0.8+0.2*Math.sin(t*3+i); circ(c,x,H*0.96,9*U,"#fff27a",false); } c.globalAlpha=1;
  // kaiuttimet sivuilla
  for (const x of [W*0.035,W*0.965]){ c.lineWidth=5*U; c.strokeStyle=INK; const w=W*0.05, h=H*0.2; rrect(c,x-w/2,fy-h+H*0.02,w,h,6*U,"#2d2a32"); const p=1+0.05*Math.sin(t*bpm/60*TAU*2);
    circ(c,x,fy-h*0.62+H*0.02,w*0.3*p,"#555066"); circ(c,x,fy-h*0.2+H*0.02,w*0.2*p,"#555066"); }
}
function drawCurtains(c,t,k=0){
  c.lineWidth=5*U; c.strokeStyle=INK;
  for (const side of [-1,1]){ const x0=side<0?0:W, w=W*0.075+k*(W*0.5-W*0.075+W*0.02); c.fillStyle="#c23a52"; c.beginPath(); c.moveTo(x0,0); c.lineTo(x0-side*w,0); c.quadraticCurveTo(x0-side*w*(0.55+0.45*k),H*0.5,x0-side*w*(1.1-0.1*k),H*0.98); c.lineTo(x0,H*0.98); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle="rgba(74,20,30,.45)"; c.lineWidth=4*U; for (let k=1;k<4;k++){ c.beginPath(); c.moveTo(x0-side*w*k/4,0); c.quadraticCurveTo(x0-side*w*k/4*0.6,H*0.5,x0-side*w*k/4*1.05,H*0.98); c.stroke(); } c.strokeStyle=INK; c.lineWidth=5*U; }
  // ylähelma
  c.fillStyle="#c23a52"; c.beginPath(); c.moveTo(0,0); c.lineTo(W,0); c.lineTo(W,H*0.07); const n=12; for (let i=n;i>=0;i--){ const x=i/n*W; c.quadraticCurveTo(x+W/n/2,H*0.12,x,H*0.07); } c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#ffc845"; for (let i=0;i<n;i++){ circ(c,(i+0.5)/n*W,H*0.105,7*U,"#ffc845"); }
}
const BandGame = {
  start(){ this.t=0; this.on={}; this.step=0; this.next=0; this.lights=0; this.notes=[]; this.seen={};
    let idx=-1; try { idx=parseInt(localStorage.getItem("katseleikit-bandi-kpl")); } catch(e){} if (isNaN(idx)) idx=-1;
    this.songIdx=(idx+1)%BAND_SONGS.length; try { localStorage.setItem("katseleikit-bandi-kpl",String(this.songIdx)); } catch(e){}
    this.song=BAND_SONGS[this.songIdx]; this.loopSteps=0; this.curtain=0; this.change=null;
    this.setLoops(); this.applyLineup(); Snd.init(); if (Band.lvl){ const g=Band.lvl.gain; g.cancelScheduledValues(0); g.setValueAtTime(0.56,Band.ctx.currentTime); } ask("Katso soittajaa, niin musiikki alkaa."); },
  // kappaleen oma kokoonpano; kapealla näytöllä tai isoilla kohteilla enintään 4 soittajaa
  applyLineup(){ const narrow=(W/H<1.5 || S.size>=3);
    this.members=this.song.lineup.filter(p=>!narrow||!p.opt).map(p=>Object.assign({},p,{key:p.id,prog:0}));
    this.on={}; for (const m of this.members){ this.on[m.key]=false; m.hop=0; } this.wasAll=false; // lava on hiljainen: katse herättää soittajat (käyttäjän valinta 23.12.2026)
    this.notes=[]; this.layout(); },
  resize(){ this.layout(); },
  // Kappale soi noin minuutin (kokonaisina kierroksina), sitten esirippu sulkeutuu ja tulee seuraava kappale
  setLoops(){ const loopDur=SONG_BARS*BAR_STEPS*60/this.song.bpm/4; this.loops=Math.max(2,Math.round(BandGame.SONG_SECONDS/loopDur)); this.step=0; },
  SONG_SECONDS:60,
  nextSong(){ this.songIdx=(this.songIdx+1)%BAND_SONGS.length; try { localStorage.setItem("katseleikit-bandi-kpl",String(this.songIdx)); } catch(e){}
    this.song=BAND_SONGS[this.songIdx]; this.setLoops(); this.applyLineup(); ask("Katso soittajaa, niin musiikki alkaa."); },
  layout(){ resetTargets(); const n=this.members.length, x0=W*0.1, span=W*0.8, sw=span/n, A=(AREAS[S.area]||AREAS[1]).m;
    this.members.forEach((m,i)=>{ m.x=x0+sw*(i+0.5); m.fy=H*0.86; m.u=Math.min(sw*1.05,H*0.62); m.hw=sw*(0.5+0.45*A)/2; m.top=m.fy-m.u*1.15;
      m.tg=Dwell.add({ hit:(x,y)=>Math.abs(x-m.x)<=m.hw && y>=m.top && y<=m.fy+H*0.04, onProgress:f=>{ m.prog=f; }, onSelect:()=>this.toggle(m) }); }); },
  // Katse herättää nukkuvan soittajan. Hereillä oleva hyppää ja saa nuotteja, mutta ei lopeta soittoa.
  toggle(m){ m.hop=0.001; burst(m.x,m.fy-m.u*0.6,25,{color:m.col});
    if (this.on[m.key]){ Snd.pop(); for (let i=0;i<4;i++) this.notes.push({x:m.x+rand(-0.25,0.25)*m.u,y:m.fy-m.u*1.05,t:-i*0.12,col:m.col,dx:rand(-40,40)*U}); return; }
    if (!this.members.some(x=>this.on[x.key])){ this.step=0; this.next=0; } // ensimmäinen soittaja aloittaa kappaleen alusta
    this.on[m.key]=true; if (Stats.choice) Stats.choice(m.instr);
    const all=this.members.every(x=>this.on[x.key]); Hint.off(); if (all){ if (!this.wasAll){ this.lights=4; later(150,()=>confetti()); } } this.wasAll=all; },
  // Vihje: yksi nukkuva soittaja heiluu ja sen ääni kuuluu
  hint(){ const m=this.members.find(x=>!this.on[x.key]); if (m){ m.hop=0.001; later(1500,()=>{ m.hop=0.001; Snd.boing(); }); } },
  stop(){ this.next=0; if (Band.lvl){ const g=Band.lvl.gain, t=Band.ctx.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value,t); g.linearRampToValueAtTime(0,t+0.3); } },
  update(dt){ this.t+=dt; if (this.lights>0) this.lights-=dt;
    for (const n of this.notes) n.t+=dt; this.notes=this.notes.filter(n=>n.t<1.6);
    for (const m of this.members) if (m.hop>0){ m.hop+=dt; if (m.hop>0.8) m.hop=0; }
    // esiripun liike vaihdon aikana: kiinni 0–1,2 s, auki 2,6–3,8 s
    if (this.change){ this.change.t+=dt; const ct=this.change.t; this.curtain=ct<1.2?ease(ct/1.2):ct<2.6?1:1-ease((ct-2.6)/1.2);
      if (ct>=2.6 && !this.change.switched){ this.change.switched=true; this.nextSong(); this.next=0; }
      if (ct>=3.8){ this.change=null; this.curtain=0; } }
    if (!Snd.ok() || !Band.setup()) return; const now=Band.ctx.currentTime, SP=60/this.song.bpm/4;
    if (this.change && !this.change.switched) return;
    if (!this.change && !this.members.some(m=>this.on[m.key])){ this.next=0; return; } // kukaan ei ole hereillä: kappale odottaa
    if (!this.next || this.next<now-0.3) this.next=now+0.08;
    while (this.next<now+0.12){
      if (this.step>=this.loops*SONG_BARS*BAR_STEPS){ // kappale loppuu: loppusointu, aplodit ja esirippu
        if (!this.change){ const t=this.next, d=this.song.defs[this.song.chords[0][0]], P=this.members.filter(m=>this.on[m.key]);
          if (P.some(m=>m.role==="drums"||m.role==="perc")){ Band.kick(t); Band.crash(t); }
          for (const m of P){ if (m.role==="piano"||m.role==="kitara") Band.chord(m.instr,t,d.tones.slice(0,3),1.6,1); if (m.role==="bass") Band.note(m.instr,t,d.root,1.2); }
          Band.applause(t+0.4,2.2); this.change={t:0,switched:false}; }
        this.next=0; return; }
      Band.step(this.next,this.step,this.on,this.song,this.members); this.step++; this.next+=SP; }
    for (const m of this.members){ const lt=Band.last[m.key]||0; if (lt!==this.seen[m.key] && lt<=now && this.on[m.key]){ this.seen[m.key]=lt; if (Math.random()<0.35) this.notes.push({x:m.x+rand(-0.2,0.2)*m.u,y:m.fy-m.u*1.05,t:0,col:m.col,dx:rand(-30,30)*U}); } } },
  draw(){ const all=this.members.every(x=>this.on[x.key]), bpm=this.song.bpm, now=Band.ctx?Band.ctx.currentTime:0;
    drawStageBg(G,this.t,bpm,this.lights);
    // valokeilat päällä oleville soittajille
    const beat=(this.t*bpm/60)%1;
    for (const m of this.members){ if (!this.on[m.key]) continue; G.save(); G.globalAlpha=(all?0.24:0.16)*(1-beat*0.35)*(this.lights>0?1.4:1); G.fillStyle=m.col;
      const sway=all?Math.sin(this.t*1.3+m.x)*W*0.03:0; G.beginPath(); G.moveTo(m.x+sway-W*0.015,H*0.08); G.lineTo(m.x+sway+W*0.015,H*0.08); G.lineTo(m.x+m.hw*1.1,m.fy+H*0.03); G.lineTo(m.x-m.hw*1.1,m.fy+H*0.03); G.closePath(); G.fill();
      G.globalAlpha*=1.4; G.beginPath(); G.ellipse(m.x,m.fy+H*0.01,m.hw*1.05,H*0.035,0,0,TAU); G.fill(); G.restore(); }
    // soittajat
    for (const m of this.members){ const on=this.on[m.key], lt=Band.last[m.key]||0, pulse=on?Math.max(0,1-Math.max(0,now-lt)/0.25):0;
      drawPlayer(G,m,m.instr,m.x,m.fy-(m.hop>0?Math.sin(m.hop/0.8*Math.PI)*m.u*0.12:0),m.u,on,pulse,this.t,bpm);
      if (!on){ G.save(); G.globalAlpha=0.38; G.fillStyle="#1a1226"; G.beginPath(); G.roundRect(m.x-m.hw,m.top,m.hw*2,m.fy+H*0.05-m.top,24*U); G.fill(); G.restore();
        G.save(); G.globalAlpha=0.85; const zt=(this.t*0.6)%1; text(G,"z",m.x+m.u*0.3,m.fy-m.u*(1.0+zt*0.25),m.u*0.12,"#fffdf6"); G.restore(); }
      if (m.prog>0){ G.save(); G.lineWidth=6*U; G.strokeStyle="rgba(255,253,246,.85)"; G.setLineDash([14*U,10*U]); G.beginPath(); G.roundRect(m.x-m.hw,m.top,m.hw*2,m.fy+H*0.04-m.top,20*U); G.stroke(); G.restore();
        ringArc(G,m.x,m.top+H*0.02,Math.min(m.hw*0.5,40*U),m.prog,"#ffc845",9*U); } }
    for (const n of this.notes){ if (n.t<0) continue; const k=n.t/1.6; G.globalAlpha=1-k; drawNote(G,n.x+n.dx*k+Math.sin(n.t*5)*10*U,n.y-k*H*0.18,48*U,n.col); } G.globalAlpha=1;
    // discopallo kun koko bändi soittaa
    if (all){ const x=W/2, y=H*0.17, r=34*U; G.save(); G.lineWidth=3*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(x,H*0.06); G.lineTo(x,y-r); G.stroke(); circ(G,x,y,r,"#d9dbe6");
      G.save(); G.beginPath(); G.arc(x,y,r,0,TAU); G.clip(); for (let i=-3;i<=3;i++) for (let j=-3;j<=3;j++){ if ((i+j+Math.floor(this.t*6))%3===0){ G.fillStyle="#fffdf6"; G.fillRect(x+i*r*0.3-r*0.12,y+j*r*0.3-r*0.12,r*0.24,r*0.24); } } G.restore(); circ(G,x,y,r,null);
      G.globalAlpha=0.6; for (let k=0;k<8;k++){ const an=this.t*1.5+k*TAU/8; G.fillStyle=pick(FX_COLORS); G.beginPath(); G.arc(x+Math.cos(an)*W*0.3,y+H*0.25+Math.sin(an)*H*0.18,6*U,0,TAU); G.fill(); } G.restore(); }
    drawCurtains(G,this.t,this.curtain); }
};
registerGame(0,{name:"Bändi", desc:"Herätä soittajat", icon:(c,w,h)=>{ c.fillStyle="#2b2140"; c.beginPath(); c.roundRect(w*0.08,h*0.06,w*0.84,h*0.88,24); c.fill(); c.fillStyle="#b97a45"; c.fillRect(w*0.08,h*0.72,w*0.84,h*0.22);
  drawPlayer(c,{animal:"karhu"},"rumpusetti",w*0.32,h*0.86,h*0.6,true,0,0.25,100); drawPlayer(c,{animal:"kettu"},"kitara",w*0.7,h*0.86,h*0.6,true,0,0.25,100);
  c.fillStyle="#c23a52"; c.fillRect(w*0.08,h*0.06,w*0.84,h*0.08); }, screen:BandGame});

/* ===================== HEITTOPELIT (Osu kohteeseen) ===================== */
/* Yhteinen apu: lentävät heittopallot ja kaatuvat/lentävät palaset */
function shotAdd(list,o){ o.t=0; o.x=o.x0; o.y=o.y0; list.push(o); Snd.noise(0.25,0.3,1400,0,0.8); Snd.tone(500,0.25,"sine",0.05,0,1.8); return o; }
function shotsUpdate(list,dt){ for (const o of list){ o.t+=dt/o.dur; const k=Math.min(1,o.t); o.x=o.x0+(o.x1-o.x0)*k; o.y=o.y0+(o.y1-o.y0)*k-Math.sin(k*Math.PI)*(o.arc||0); o.sc=1+(o.grow||0.6)*(1-k);
    if (k>=1 && !o.done){ o.done=true; o.onHit && o.onHit(o); } } for (let i=list.length-1;i>=0;i--) if (list[i].done) list.splice(i,1); }
function shotsDraw(c,list){ for (const o of list){ const r=o.r*o.sc; G.save(); G.globalAlpha=0.2; G.fillStyle="#2d2a32"; G.beginPath(); G.ellipse(o.x,o.y+r*1.4+(o.arc?Math.sin(Math.min(1,o.t)*Math.PI)*o.arc*0.3:0),r*0.8,r*0.25,0,0,TAU); G.fill(); G.restore();
    if (o.kind==="lumi"){ c.save(); _line(c,r*2); circ(c,o.x,o.y,r,"#ffffff"); c.restore(); }
    else if (o.kind==="keila"){ c.save(); _line(c,r*2); circ(c,o.x,o.y,r,"#3a3f73"); for (const [dx,dy] of [[-0.25,-0.3],[0.1,-0.4],[-0.05,-0.05]]) circ(c,o.x+dx*r,o.y+dy*r,r*0.12,"#1d2040",false); c.restore(); }
    else if (o.kind==="tikka"){ drawDart(c,o.x,o.y,r*3,o.col||"#ef6351"); }
    else drawThing(c,"pallo",o.x,o.y,r*2.4,{color:o.col||"#ef6351"}); } }
function debrisUpdate(list,dt){ for (const d of list){ d.vy+=(d.g??1800*U)*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.rot+=d.vr*dt; d.life-=dt;
    if (d.floor!=null && d.y>d.floor){ d.y=d.floor; d.vy*=-0.3; d.vx*=0.65; d.vr*=0.5; if (Math.abs(d.vy)<60*U) d.vy=0; } }
  for (let i=list.length-1;i>=0;i--) if (list[i].life<=0 || list[i].y>H*1.4) list.splice(i,1); }
function debrisDraw(c,list){ for (const d of list){ c.save(); c.globalAlpha=Math.min(1,d.life/0.5); c.translate(d.x,d.y); c.rotate(d.rot); d.draw(c); c.restore(); } }
const SFX = {
  glass(){ for (let i=0;i<7;i++) Snd.tone(rand(1300,2600),rand(0.08,0.35),"sine",0.085,rand(0,0.12)); Snd.noise(0.3,0.2,3800,0,0.7); Snd.noise(0.12,0.17,3000,0.02,1); },
  thunk(){ Snd.tone(150,0.18,"sine",0.35,0,0.5); Snd.noise(0.06,0.18,900); },
  clack(d=0){ Snd.tone(rand(900,1300),0.07,"triangle",0.24,d,0.7); Snd.noise(0.05,0.24,2400,d,2); },
  clang(d=0){ const f=rand(700,1100); Snd.tone(f,0.3,"triangle",0.14,d); Snd.tone(f*2.4,0.2,"sine",0.08,d); Snd.noise(0.06,0.2,4000,d,2); },
  rumble(dur=0.9){ Snd.noise(dur,0.15,250,0,0.5); Snd.tone(55,dur,"sine",0.2,0,0.9); },
  splat(){ Snd.noise(0.18,0.6,1100,0,0.6); Snd.tone(220,0.12,"sine",0.32,0,0.5); },
};
function glassShard(col){ const pts=[[rand(-8,8),rand(-8,8)],[rand(-8,8),rand(-8,8)],[rand(-8,8),rand(-8,8)]].map(([a,b])=>[a*U*1.4,b*U*1.4]);
  return c=>{ c.fillStyle=col; c.strokeStyle="rgba(255,255,255,.7)"; c.lineWidth=1.5; c.beginPath(); pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); c.fill(); c.stroke(); }; }

/* ---- Pullot aidalla ---- */
const BOTTLE_COLS=["#5ea54d","#a0673f","#5bb8e8","#43b6a5","#7cc36b"];
function drawBottle(c,x,y,h,col){ c.save(); _line(c,h*0.7); const w=h*0.36;
  rrect(c,x-w*0.18,y-h,w*0.36,h*0.32,w*0.08,col); rrect(c,x-w*0.24,y-h*1.02,w*0.48,h*0.08,w*0.06,"#d9dbe6");
  c.beginPath(); c.moveTo(x-w*0.18,y-h*0.7); c.quadraticCurveTo(x-w*0.5,y-h*0.62,x-w*0.5,y-h*0.48); c.lineTo(x-w*0.5,y-h*0.06); c.quadraticCurveTo(x-w*0.5,y,x-w*0.42,y); c.lineTo(x+w*0.42,y); c.quadraticCurveTo(x+w*0.5,y,x+w*0.5,y-h*0.06); c.lineTo(x+w*0.5,y-h*0.48); c.quadraticCurveTo(x+w*0.5,y-h*0.62,x+w*0.18,y-h*0.7); c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
  rrect(c,x-w*0.5,y-h*0.38,w,h*0.18,0,"#fffdf6"); c.globalAlpha=0.5; rrect(c,x-w*0.36,y-h*0.6,w*0.1,h*0.5,w*0.05,"#ffffff",false); c.restore(); }
const Bottles = {
  start(){ this.t=0; this.shots=[]; this.deb=[]; this.count=0; this.hud=smallHud(); this.newRound(); },
  hint(){ hintSound(()=>{ Snd.tone(1000,0.25,"sine",0.2); Snd.tone(1270,0.3,"sine",0.16,0.2); }); },
  resize(){ this.newRound(); },
  newRound(){ resetTargets(); this.fy=H*0.62; const bh=Math.min(H*0.26,200*U*sizeMul()), bw=bh*0.36; let n=[6,5,4,3][S.size]||5;
    while (n>2 && W*0.74/(n-1)<bw*3.2) n--; this.bh=bh; this.done=false; this.bottles=[];
    for (let i=0;i<n;i++){ const b={x:W*(0.13+0.74*(n===1?0.5:i/(n-1))), y:this.fy, col:pick(BOTTLE_COLS), alive:true, prog:0, pop:0, wob:rand(0,6)};
      b.tg=Dwell.add({ hit:(x,y)=>b.alive && Math.abs(x-b.x)<bw*1.1 && y>b.y-bh*1.15 && y<b.y+bh*0.1, onProgress:f=>{ b.prog=f; }, onSelect:()=>this.throwAt(b) }); this.bottles.push(b); }
    ask("Katso pulloa, niin pallo rikkoo sen."); },
  throwAt(b){ b.tg.enabled=false; shotAdd(this.shots,{x0:W/2,y0:H*1.05,x1:b.x,y1:b.y-this.bh*0.45,dur:0.45,arc:H*0.12,r:22*U*sizeMul(),col:pick(["#ef6351","#5bb8e8","#ffc845"]),onHit:()=>this.smash(b)}); },
  smash(b){ b.alive=false; Dwell.remove(b.tg); SFX.glass(); this.count++; this.hud.textContent=this.count;
    for (let i=0;i<26;i++) this.deb.push({x:b.x+rand(-1,1)*this.bh*0.15,y:b.y-rand(0.1,0.9)*this.bh,vx:rand(-500,500)*U,vy:-rand(200,900)*U,rot:rand(0,6),vr:rand(-12,12),life:rand(1,1.8),floor:H*0.95,draw:glassShard(b.col)});
    burst(b.x,b.y-this.bh*0.5,14,{kind:"star"});
    if (!this.done && this.bottles.every(x=>!x.alive)){ this.done=true; Hint.off(); later(500,()=>celebrate("Kaikki pullot rikki!")); later(3800,()=>this.newRound()); } },
  update(dt){ this.t+=dt; shotsUpdate(this.shots,dt); debrisUpdate(this.deb,dt); },
  draw(){ bgHills("#cdebf7","#b6e2a1","#9fd68c"); const fy=this.fy; G.lineWidth=5*U; G.strokeStyle=INK;
    for (let i=0;i<14;i++){ const x=(i+0.5)/14*W; rrect(G,x-W*0.022,fy-H*0.02,W*0.044,H*0.36,6*U,"#d9a066"); poly(G,[[x-W*0.022,fy-H*0.02],[x,fy-H*0.05],[x+W*0.022,fy-H*0.02]],"#d9a066"); }
    rrect(G,-10,fy,W+20,H*0.045,4*U,"#b97a45"); rrect(G,-10,fy+H*0.18,W+20,H*0.04,4*U,"#b97a45");
    const hl=this.bottles.filter(b=>b.alive);
    for (const b of this.bottles){ if (!b.alive) continue; const sh=b.prog>0?Math.sin(this.t*30)*b.prog*0.03:0; G.save(); G.translate(b.x,b.y); G.rotate(sh); G.translate(-b.x,-b.y); drawBottle(G,b.x,b.y,this.bh*hintK(this,hl,b),b.col); G.restore();
      if (b.prog>0) ringArc(G,b.x,b.y-this.bh*0.5,this.bh*0.62,b.prog,"#ffc845",9*U); }
    debrisDraw(G,this.deb); shotsDraw(G,this.shots); }
};

/* ---- Tikanheitto ---- */
function drawDart(c,x,y,s,col){ c.save(); _line(c,s*0.8); c.beginPath(); c.moveTo(x,y); c.lineTo(x+s*0.1,y+s*0.55); c.stroke();
  rrect(c,x+s*0.06,y+s*0.3,s*0.08,s*0.25,s*0.03,"#8d8aa0"); poly(c,[[x+s*0.12,y+s*0.5],[x+s*0.28,y+s*0.75],[x+s*0.14,y+s*0.68]],col); poly(c,[[x+s*0.12,y+s*0.5],[x-s*0.02,y+s*0.78],[x+s*0.1,y+s*0.7]],col); c.restore(); }
const Darts = {
  start(){ this.t=0; this.shots=[]; this.stuck=[]; this.count=0; this.hud=smallHud(); this.layout(); ask("Katso taulua, niin tikka lentää siihen."); },
  hint(){ hintSound(()=>{ Snd.tone(160,0.12,"sine",0.3,0,0.6); Snd.tone(160,0.12,"sine",0.3,0.3,0.6); }); },
  resize(){ this.layout(); },
  layout(){ resetTargets(); this.cx=W/2; this.cy=H*0.5; this.R=Math.min(H*0.42,W*0.3,250*U*sizeMul()); this.prog=0;
    this.tg=Dwell.add({ repeat:true, hit:(x,y)=>dist(x,y,this.cx,this.cy)<this.R*1.02, onProgress:f=>{ this.prog=f; }, onSelect:()=>this.throwDart() }); },
  throwDart(){ if (this.stuck.length>=5) return; let dx=P.x-this.cx, dy=P.y-this.cy; const d=Math.hypot(dx,dy), m=this.R*0.95; if (d>m){ dx*=m/d; dy*=m/d; }
    const col=pick(["#ef6351","#5bb8e8","#7cc36b","#a27bd6","#ffc845"]);
    shotAdd(this.shots,{x0:W/2+rand(-0.2,0.2)*W,y0:H*1.08,x1:this.cx+dx,y1:this.cy+dy,dur:0.35,arc:H*0.05,r:30*U,kind:"tikka",col,onHit:o=>this.hit(o)}); },
  hit(o){ const d=dist(o.x,o.y,this.cx,this.cy)/this.R; this.stuck.push({x:o.x,y:o.y,col:o.col,t:0}); this.count++; this.hud.textContent=this.count;
    Snd.tone(160,0.12,"sine",0.35,0,0.6); Snd.noise(0.05,0.2,1500);
    if (d<0.14){ burst(o.x,o.y,90,{max:800,scale:1.4}); Snd.boom(); Snd.success(); say(pick(["Napakymppi!","Keskelle!","Huippua!"])); }
    else if (d<0.55){ burst(o.x,o.y,35); Snd.chime(); } else { burst(o.x,o.y,14,{kind:"star"}); Snd.note(5,0.3,"sine",0.15); }
    if (this.stuck.length>=5) later(1600,()=>{ this.stuck=[]; Snd.flip(); later(150,()=>Snd.flip()); }); },
  update(dt){ this.t+=dt; shotsUpdate(this.shots,dt); for (const s of this.stuck) s.t+=dt; },
  draw(){ bgFlat("#6fa9c9"); G.fillStyle="#5e97b7"; for (let i=0;i<10;i++) G.fillRect(i/10*W,0,W/20,H); G.fillStyle="#b97a45"; G.fillRect(0,H*0.9,W,H*0.1);
    const R=this.R*(this.stuck.length?1:(Hint.pulse()-1)*0.4+1), x=this.cx, y=this.cy; G.lineWidth=6*U; G.strokeStyle=INK; circ(G,x,y,R*1.12,"#2d2a32");
    const segs=16; for (let i=0;i<segs;i++){ const a0=i/segs*TAU, a1=(i+1)/segs*TAU; for (const [r0,r1,c1,c2] of [[0.55,1,"#fffdf6","#2d2a32"],[0.14,0.55,"#ffc845","#ef6351"]]){ G.fillStyle=i%2?c1:c2; G.beginPath(); G.arc(x,y,R*r1,a0,a1); G.arc(x,y,R*r0,a1,a0,true); G.closePath(); G.fill(); } }
    G.lineWidth=3*U; for (const rr of [1,0.55,0.14]){ G.beginPath(); G.arc(x,y,R*rr,0,TAU); G.stroke(); } circ(G,x,y,R*0.14,"#7cc36b"); circ(G,x,y,R*0.06,"#ef6351");
    for (const s of this.stuck){ const wob=Math.sin(s.t*30)*Math.max(0,1-s.t*3)*0.15; G.save(); G.translate(s.x,s.y); G.rotate(wob); drawDart(G,0,0,90*U,s.col); G.restore(); }
    if (this.prog>0) ringArc(G,P.x,P.y,46*U,this.prog,"#ffc845",9*U);
    shotsDraw(G,this.shots); }
};

/* ---- Keilailu ---- */
function drawPin(c,x,y,h){ c.save(); _line(c,h*0.8); const w=h*0.32;
  c.beginPath(); c.moveTo(x,y-h); c.bezierCurveTo(x+w*0.55,y-h,x+w*0.5,y-h*0.7,x+w*0.25,y-h*0.6); c.bezierCurveTo(x+w*0.75,y-h*0.45,x+w*0.6,y-h*0.05,x+w*0.35,y); c.lineTo(x-w*0.35,y); c.bezierCurveTo(x-w*0.6,y-h*0.05,x-w*0.75,y-h*0.45,x-w*0.25,y-h*0.6); c.bezierCurveTo(x-w*0.5,y-h*0.7,x-w*0.55,y-h,x,y-h); c.closePath(); c.fillStyle="#fffdf6"; c.fill(); c.stroke();
  c.fillStyle="#ef6351"; c.fillRect(x-w*0.26,y-h*0.74,w*0.52,h*0.05); c.fillRect(x-w*0.27,y-h*0.66,w*0.54,h*0.035); c.restore(); }
/* Keilailu: yksi leveä rata, 10 keilaa kolmiossa. Katsottu keila saa pallon:
   kärkikeila (edessä keskellä) kaataa kaikki, sivulle osuminen kaataa vain sen puolen keiloja. */
const Bowling = {
  start(){ this.t=0; this.shots=[]; this.deb=[]; this.fly=[]; this.count=0; this.hud=smallHud(); this.rack(); },
  hint(){ hintSound(()=>{ SFX.clack(); SFX.clack(0.2); }); },
  resize(){ const alive=this.pins?this.pins.map(p=>p.alive):null; this.layout(); if (alive) this.pins.forEach((p,i)=>p.alive=alive[i]); this.targets(); },
  geom(){ const cx=W/2, fw=Math.min(W*0.6,H*1.05), sp=fw/3.4; return {cx,sp,top:H*0.36,mask:H*0.17}; },
  layout(){ const g=this.geom(); this.pins=[];
    const rows=[[H*0.44,4,0.78],[H*0.54,3,0.86],[H*0.65,2,0.93],[H*0.77,1,1]]; // takarivi ensin (piirto- ja osumajärjestys)
    for (const [y,n,sc] of rows) for (let k=0;k<n;k++){ const x=g.cx+(k-(n-1)/2)*g.sp*sc; this.pins.push({x,y,ph:Math.min(H*0.2,g.sp*0.95)*sc,sc,alive:true,prog:0,head:n===1,pick:!((n===4&&(k===1||k===2))||(n===3&&k===1))}); } },
  rack(){ this.layout(); this.pins.forEach((p,i)=>p.drop=1+i*0.06); this.shotsLeft=2; this.busy=false; this.targets(); SFX.clack(); if (!Hint.on) ask("Katso keilaa, niin pallo vierii sitä kohti."); },
  targets(){ resetTargets(); if (this.busy) return;
    for (const p of this.pins) if (p.alive && p.pick) p.tg=Dwell.add({ hit:(x,y)=>!this.busy && this.nearest(x,y)===p, onProgress:f=>{ p.prog=f; }, onSelect:()=>this.roll(p) }); },
  nearest(x,y){ const g=this.geom(); let best=null, bd=1e9; // lähin pystyssä oleva keila (katseelle isot, toisiaan peittämättömät alueet)
    for (const q of this.pins) if (q.alive && q.pick){ const d=Math.hypot((x-q.x)/q.sc,(y-(q.y-q.ph*0.5))/q.sc*1.2); if (d<bd){ bd=d; best=q; } }
    return bd<g.sp*0.62 ? best : null; },
  roll(p){ this.busy=true; this.targets(); this.pins.forEach(q=>q.prog=0); SFX.rumble(0.8); const g=this.geom();
    shotAdd(this.shots,{x0:g.cx+(p.x-g.cx)*1.3,y0:H*0.97,x1:p.x,y1:p.y-p.ph*0.1,dur:0.85,arc:0,grow:1.2,r:Math.min(H*0.05,g.sp*0.2),kind:"keila",onHit:()=>this.knock(p)}); },
  knock(p){ const g=this.geom(), side=Math.sign(Math.round(p.x-g.cx)); let fall;
    if (p.head) fall=this.pins.filter(q=>q.alive);                                  // kärki: kaikki kaatuvat
    else if (side===0) fall=this.pins.filter(q=>q.alive && Math.abs(q.x-g.cx)<g.sp*0.6); // keskeltä: keskilinja
    else fall=this.pins.filter(q=>q.alive && (q.x-p.x)*side>=-g.sp*0.35 && q.y<=p.y+1); // sivulta: siitä ulospäin ja takana
    if (!fall.includes(p)) fall.push(p);
    for (const q of fall){ q.alive=false; const dx=(q.x-p.x)/g.sp; this.fly.push({x:q.x,y:q.y-q.ph*0.5,ph:q.ph,vx:(dx*0.6+rand(-0.3,0.3))*260*U,vy:-rand(380,620)*U,rot:0,vr:rand(-9,9),t:0}); } // keilat lentävät taakse kuoppaan
    for (let k=0;k<Math.min(8,fall.length);k++) SFX.clack(k*0.05); Snd.noise(0.25,0.1+fall.length*0.01,1800,0,0.7);
    burst(p.x,p.y-p.ph*0.5,10+fall.length*4); this.count+=fall.length; this.hud.textContent=this.count; this.shotsLeft--;
    const all=this.pins.every(q=>!q.alive);
    if (all){ later(400,()=>{ Snd.success(); if (fall.length===10) { Hint.off(); confetti(); say("Kaato!"); } }); later(1900,()=>this.rack()); }
    else if (this.shotsLeft<=0){ later(500,()=>Snd.chime()); later(1900,()=>this.rack()); }
    else later(1100,()=>{ this.busy=false; this.targets(); }); },
  update(dt){ this.t+=dt; shotsUpdate(this.shots,dt); debrisUpdate(this.deb,dt);
    for (const f of this.fly){ f.t+=dt; f.vy+=700*U*dt; f.x+=f.vx*dt; f.y+=f.vy*dt; f.rot+=f.vr*dt; } this.fly=this.fly.filter(f=>f.t<1.2);
    for (const p of this.pins) if (p.drop>0) p.drop=Math.max(0,p.drop-dt*2.2); },
  draw(){ const g=this.geom(); bgFlat("#1f1a30");
    const top=g.top, mk=g.mask, tw=g.sp*1.7, bw=Math.min(W*0.44,g.sp*3.1), gt=g.sp*0.18, gb=g.sp*0.4, pw=tw+gt; // pw = kuopan puolileveys
    // --- naapuriradat sivuilla ---
    G.fillStyle="#3b3355"; G.fillRect(0,top,W,H-top);
    for (const d of [-1,1]){ G.fillStyle="#4a4066"; G.beginPath(); G.moveTo(g.cx+d*(pw+g.sp*0.25),top); G.lineTo(g.cx+d*(pw+g.sp*2.6),top); G.lineTo(g.cx+d*(bw+gb+W*0.5),H); G.lineTo(g.cx+d*(bw+gb+g.sp*0.5),H); G.closePath(); G.fill(); }
    // --- kourut ---
    G.lineWidth=4*U; G.strokeStyle=INK;
    for (const d of [-1,1]){ G.fillStyle="#1f1a30"; G.beginPath(); G.moveTo(g.cx+d*tw,top); G.lineTo(g.cx+d*pw,top); G.lineTo(g.cx+d*(bw+gb),H); G.lineTo(g.cx+d*bw,H); G.closePath(); G.fill(); G.stroke();
      G.strokeStyle="rgba(255,253,246,.18)"; G.beginPath(); G.moveTo(g.cx+d*(tw+gt*0.5),top); G.lineTo(g.cx+d*(bw+gb*0.5),H); G.stroke(); G.strokeStyle=INK; }
    // --- puulattia, laudat, keilakansi ---
    const lx=y=>tw+(bw-tw)*(y-top)/(H-top);
    G.fillStyle="#e8b77a"; G.beginPath(); G.moveTo(g.cx-tw,top); G.lineTo(g.cx+tw,top); G.lineTo(g.cx+bw,H); G.lineTo(g.cx-bw,H); G.closePath(); G.fill(); G.stroke();
    const dk=H*0.49; G.fillStyle="#f3d2a2"; G.beginPath(); G.moveTo(g.cx-tw,top); G.lineTo(g.cx+tw,top); G.lineTo(g.cx+lx(dk),dk); G.lineTo(g.cx-lx(dk),dk); G.closePath(); G.fill();
    G.strokeStyle="rgba(140,90,45,.35)"; G.lineWidth=3*U; G.beginPath(); G.moveTo(g.cx-lx(dk),dk); G.lineTo(g.cx+lx(dk),dk); G.stroke();
    G.strokeStyle="rgba(140,90,45,.22)"; G.lineWidth=2*U; for (let k=1;k<14;k++){ const f=k/14; G.beginPath(); G.moveTo(g.cx-tw+2*tw*f,top); G.lineTo(g.cx-bw+2*bw*f,H); G.stroke(); }
    G.fillStyle="rgba(255,253,246,.16)"; G.beginPath(); G.moveTo(g.cx-tw*0.25,dk); G.lineTo(g.cx+tw*0.05,dk); G.lineTo(g.cx-bw*0.1,H); G.lineTo(g.cx-bw*0.55,H); G.closePath(); G.fill(); // valon heijastus
    for (const k of [-2,-1,0,1,2]){ const yy=H*0.9, x=g.cx+k*bw*0.17; poly(G,[[x,yy-9*U],[x-8*U,yy+7*U],[x+8*U,yy+7*U]],"#8a5a35",false); }
    // --- takaosa: musta keilakuoppa, puiset sivulevyt, naapurikuopat ---
    G.fillStyle="#120f1c"; G.fillRect(0,mk,W,top-mk);
    G.fillStyle="#0b0912"; G.fillRect(g.cx-pw,mk,pw*2,top-mk);
    G.fillStyle="#2b2540"; G.fillRect(g.cx-pw,mk,pw*2,(top-mk)*0.12); // kuopan yläreunan varjo
    G.lineWidth=4*U; G.strokeStyle=INK;
    for (const d of [-1,1]){ const x0=g.cx+d*pw, x1=g.cx+d*(pw+g.sp*0.42);
      G.fillStyle="#b07a48"; G.beginPath(); G.moveTo(x0,mk); G.lineTo(x1,mk); G.lineTo(x1+d*g.sp*0.05,top); G.lineTo(x0,top); G.closePath(); G.fill(); G.stroke();
      G.fillStyle="#8a5a35"; const ix=Math.min(x0,x1)+g.sp*0.08; G.fillRect(ix,mk+(top-mk)*0.2,g.sp*0.26,(top-mk)*0.6); }
    // --- kaatuneet keilat lentävät kuoppaan (näkyvät vain radan ja kuopan kohdalla) ---
    G.save(); G.beginPath(); G.rect(g.cx-pw,mk,pw*2,H-mk); G.clip();
    for (const f of this.fly){ const sc=1-Math.min(0.5,f.t*0.45); G.save(); G.globalAlpha=Math.max(0,1-Math.max(0,f.t-0.7)*2); G.translate(f.x,f.y); G.rotate(f.rot); G.scale(sc,sc); drawPin(G,0,f.ph*0.5,f.ph); G.restore(); }
    G.restore();
    // --- pystyssä olevat keilat ---
    const hl=this.busy?[]:this.pins.filter(p=>p.alive&&p.pick).reverse(); // vihje: edessä oleva keila sykkii
    for (const p of this.pins) if (p.alive){ const dr=Math.min(1,p.drop||0); if (dr>=1) continue; G.save(); G.globalAlpha=1-dr; drawPin(G,p.x,p.y-dr*p.ph*0.9,p.ph*hintK(this,hl,p)); G.restore(); }
    for (const p of this.pins) if (p.alive && p.prog>0) ringArc(G,p.x,p.y-p.ph*0.5,p.ph*0.62,p.prog,"#ffc845",8*U);
    // --- yläpaneeli (värikäs taulu) ja palkki numerolla ja valoilla ---
    G.save(); G.beginPath(); G.rect(0,0,W,mk); G.clip();
    G.fillStyle="#ff8a3d"; G.fillRect(0,0,W,mk);
    const blobs=[[0.08,0.2,0.16,"#ffc845"],[0.3,0.9,0.22,"#e0517d"],[0.52,0.1,0.14,"#3b8fd9"],[0.7,0.8,0.2,"#24a58c"],[0.9,0.3,0.15,"#a27bd6"],[0.42,0.55,0.07,"#fffdf6"],[0.82,0.55,0.06,"#ffc845"]];
    G.lineWidth=4*U; G.strokeStyle=INK; for (const [fx,fy,fr,c] of blobs){ G.fillStyle=c; G.beginPath(); G.arc(W*fx,mk*0.78*fy,Math.min(W,H)*fr*0.5,0,TAU); G.fill(); G.stroke(); }
    G.restore();
    const bh2=H*0.045; G.fillStyle="#2b2540"; G.fillRect(0,mk-bh2,W,bh2); G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(0,mk-bh2); G.lineTo(W,mk-bh2); G.moveTo(0,mk); G.lineTo(W,mk); G.stroke();
    G.fillStyle="#fffdf6"; G.font=`700 ${bh2*0.8}px Fredoka, sans-serif`; G.textAlign="center"; G.textBaseline="middle"; G.fillText("1",g.cx,mk-bh2*0.48);
    for (const d of [-1,1]){ const on=Math.sin(this.t*3+d)>0; G.fillStyle=on?"#ef6351":"#7a2b2b"; G.beginPath(); G.arc(g.cx+d*bh2*1.3,mk-bh2*0.5,bh2*0.22,0,TAU); G.fill(); }
    debrisDraw(G,this.deb); shotsDraw(G,this.shots); }
};

/* ---- Palikkatorni ---- */
const BLOCK_COLS=["#ef6351","#ffc845","#5bb8e8","#7cc36b","#a27bd6","#f79d4a","#f59fb8"];
function drawBlock(c,x,y,s,col){ c.save(); _line(c,s*1.4); rrect(c,x-s/2,y-s/2,s,s,s*0.12,col); c.globalAlpha=0.35; rrect(c,x-s*0.38,y-s*0.38,s*0.76,s*0.18,s*0.08,"#ffffff",false); c.globalAlpha=1; drawThing(c,"tähti",x,y+s*0.06,s*0.5,{color:"#fffdf6"}); c.restore(); }
const BlockTower = {
  start(){ this.t=0; this.shots=[]; this.deb=[]; this.stack=[]; this.hud=smallHud(); this.count=0; this.falling=false; this.newBlock(); this.askIt(); },
  askIt(){ ask("Katso palikkaa, niin se lentää torniin."); },
  hint(){ hintSound(()=>{ Snd.tone(700,0.15,"sine",0.28,0,1.4); Snd.tone(700,0.15,"sine",0.28,0.25,1.4); }); },
  resize(){ this.newBlock(true); },
  bs(){ return Math.min(H*0.09,W*0.07,75*U*sizeMul()); },
  goal(){ return Math.max(4,Math.min(8,Math.floor(H*0.62/this.bs()))); },
  newBlock(keep){ resetTargets(); if (this.falling) return; const s=this.bs(); let x,y,tries=0;
    do { x=rand(s*1.5,W-s*1.5); y=rand(H*0.18,H*0.8); tries++; } while (tries<200 && (Math.abs(x-W/2)<s*3 || !xClearOfCorners(x,y,s) || dist(x,y,P.x,P.y)<Math.min(W,H)*0.3)); // ei suoraan katseen alle
    const b={x,y,s,col:BLOCK_COLS[this.stack.length%BLOCK_COLS.length],prog:0,ph:rand(0,6),appear:0}; this.b=b;
    b.tg=Dwell.add({ obj:b, hit:(px,py)=>nearHit(b,[],px,py,b.s), onProgress:f=>{ b.prog=f; }, onSelect:()=>this.fly() }); if (!keep) Snd.tone(700,0.15,"sine",0.06,0,1.4); },
  fly(){ const b=this.b; Dwell.remove(b.tg); this.b=null; const s=b.s, ty=H*0.9-s*(this.stack.length+0.5);
    this.flyB={x0:b.x,y0:b.y,x1:W/2,y1:ty,t:0,col:b.col,s}; Snd.tone(400,0.4,"sine",0.14,0,2); },
  land(){ const f=this.flyB; this.flyB=null; this.stack.push({col:f.col,off:rand(-0.08,0.08)*f.s}); this.count++; this.hud.textContent=this.count; SFX.thunk(); Snd.note(this.stack.length+1,0.3,"triangle",0.18);
    burst(W/2,f.y1+f.s*0.5,12,{kind:"dot",color:"#fffdf6",gravity:300});
    if (this.stack.length>=this.goal()){ this.falling=true; Hint.off(); later(900,()=>this.topple()); } else later(350,()=>this.newBlock()); },
  topple(){ const s=this.bs(), dir=Math.random()<0.5?-1:1; Snd.tone(300,0.6,"sine",0.12,0,0.4);
    this.stack.forEach((b,i)=>{ const y=H*0.9-s*(i+0.5); this.deb.push({x:W/2+b.off,y,vx:dir*(150+i*90)*U+rand(-60,60)*U,vy:-rand(50,250)*U,rot:0,vr:dir*rand(2,6),life:3.2,floor:H*0.9-s*0.5,draw:c=>drawBlock(c,0,0,s,b.col)}); SFX.clack(0.25+i*0.07); });
    this.stack=[]; later(500,()=>celebrate("Torni kaatui! Bum!")); later(3500,()=>{ this.falling=false; this.deb=[]; this.newBlock(); this.askIt(); }); },
  update(dt){ this.t+=dt; debrisUpdate(this.deb,dt); if (this.b) this.b.appear=Math.min(1,this.b.appear+dt*3);
    if (this.flyB){ const f=this.flyB; f.t+=dt/0.6; if (f.t>=1) this.land(); } },
  draw(){ bgFlat("#fde9c9"); G.fillStyle="#f7d6a3"; G.fillRect(0,H*0.9,W,H*0.1); G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(0,H*0.9); G.lineTo(W,H*0.9); G.stroke();
    const s=this.bs(), n=this.stack.length, wob=n>2?Math.sin(this.t*3)*0.006*n:0;
    G.save(); G.translate(W/2,H*0.9); G.rotate(wob); G.translate(-W/2,-H*0.9); this.stack.forEach((b,i)=>drawBlock(G,W/2+b.off,H*0.9-s*(i+0.5),s,b.col)); G.restore();
    // tavoitekorkeus: himmeät haamupalikat
    if (!this.falling){ G.save(); G.globalAlpha=0.12; for (let i=n;i<this.goal();i++) rrect(G,W/2-s/2,H*0.9-s*(i+1),s,s,s*0.12,"#ffffff"); G.restore(); }
    if (this.flyB){ const f=this.flyB, k=ease(f.t); drawBlock(G,f.x0+(f.x1-f.x0)*k,f.y0+(f.y1-f.y0)*k-Math.sin(k*Math.PI)*H*0.15,f.s,f.col); }
    const b=this.b; if (b){ const by=b.y+Math.sin(this.t*2+b.ph)*6*U; G.save(); G.translate(b.x,by); G.scale(b.appear,b.appear); drawBlock(G,0,0,b.s*(1+b.prog*0.1)*Hint.pulse(),b.col); G.restore(); if (b.prog>0) ringArc(G,b.x,by,b.s*0.9,b.prog,"#ffc845",9*U); }
    debrisDraw(G,this.deb); }
};

/* ---- Lumipallot ---- */
function drawSnowman(c,x,fy,s,o={}){ c.save(); _line(c,s*0.6); circ(c,x,fy-s*0.3,s*0.32,"#ffffff"); circ(c,x,fy-s*0.82,s*0.25,"#ffffff"); circ(c,x,fy-s*1.25,s*0.2,"#ffffff");
  for (const k of [0.72,0.88]) circ(c,x,fy-s*k,s*0.03,INK,false); const hy=fy-s*1.28;
  circ(c,x-s*0.09,hy-s*0.02,s*0.03,INK,false); circ(c,x+s*0.09,hy-s*0.02,s*0.03,INK,false);
  poly(c,[[x,hy+s*0.05],[x+s*0.2,hy+s*0.09],[x,hy+s*0.12]],"#f79d4a");
  if (o.mouth==="o") circ(c,x,hy+s*0.17,s*0.04,INK,false); else { c.beginPath(); c.arc(x,hy+s*0.1,s*0.09,0.4,Math.PI-0.4); c.stroke(); }
  c.lineWidth*=1.4; c.strokeStyle="#8a5a35"; for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*s*0.24,fy-s*0.88); c.lineTo(x+d*s*0.55,fy-s*(1.05+(o.wave&&d>0?0.2:0))); c.stroke(); }
  c.restore(); c.save(); _line(c,s*0.6); rrect(c,x-s*0.24,fy-s*1.1,s*0.48,s*0.07,s*0.035,"#ef6351"); c.restore(); }
function drawTopHat(c,x,y,s){ c.save(); _line(c,s*0.6); rrect(c,x-s*0.26,y-s*0.04,s*0.52,s*0.07,s*0.03,"#2d2a32"); rrect(c,x-s*0.17,y-s*0.36,s*0.34,s*0.34,s*0.03,"#2d2a32"); c.fillStyle="#ef6351"; c.fillRect(x-s*0.17,y-s*0.12,s*0.34,s*0.06); c.restore(); }
const Snowballs = {
  start(){ this.t=0; this.shots=[]; this.deb=[]; this.snow=Array.from({length:80},()=>({x:Math.random(),y:Math.random(),s:rand(2,5),v:rand(0.03,0.08)})); this.count=0; this.hud=smallHud(); this.layout(); ask("Heitä lumipallo katsomalla."); },
  hint(){ hintSound(()=>{ const o=hintPick(this,this.ready()); if (o && !(o.kind==="kissa" && voice("kissa"))) { Snd.tone(520,0.18,"sine",0.14,0,1.4); Snd.tone(620,0.2,"sine",0.14,0.25,1.4); } }); },
  ready(){ return [1,0,2].map(i=>this.items[i]).filter(it=>it.state===0); }, // vihje: kissa ensin
  resize(){ this.layout(); },
  layout(){ resetTargets(); const s=Math.min(H*0.5,W*0.24,360*U*sizeMul()), fy=H*0.88; this.fy=fy; this.s=s;
    this.items=[ {kind:"hattu",x:W*0.24,y:fy-s*1.58,r:s*0.22,state:0,t:0,prog:0},
                 {kind:"kissa",x:W*0.56,y:fy-s*0.55,r:s*0.3,state:0,t:0,prog:0},
                 {kind:"puu",x:W*0.84,y:fy-s*0.75,r:s*0.3,state:0,t:0,prog:0} ];
    for (const it of this.items) it.tg=Dwell.add({ hit:(x,y)=>it.state===0 && dist(x,y,it.x,it.y)<it.r*1.3, onProgress:f=>{ it.prog=f; }, onSelect:()=>this.throwAt(it) }); },
  throwAt(it){ it.state=1; shotAdd(this.shots,{x0:W/2,y0:H*1.05,x1:it.x,y1:it.y,dur:0.5,arc:H*0.15,r:24*U*sizeMul(),kind:"lumi",onHit:()=>this.hit(it)}); },
  hit(it){ SFX.splat(); it.state=2; it.t=0; this.count++; this.hud.textContent=this.count; burst(it.x,it.y,30,{color:"#ffffff",kind:"dot",gravity:900});
    if (it.kind==="hattu"){ Snd.boing(); this.deb.push({x:it.x,y:it.y,vx:rand(250,450)*U,vy:-650*U,rot:0,vr:7,life:2,floor:this.fy-this.s*0.02,draw:c=>drawTopHat(c,0,0,this.s)}); }
    if (it.kind==="kissa") voice("kissa",0.15);
    if (it.kind==="puu"){ for (let i=0;i<40;i++) this.deb.push({x:it.x+rand(-1,1)*it.r,y:it.y+rand(-1,0.6)*it.r,vx:rand(-80,80)*U,vy:rand(-100,50)*U,rot:0,vr:0,life:1.4,floor:this.fy,draw:c=>circ(c,0,0,7*U,"#ffffff",false)}); Snd.noise(0.5,0.08,2000,0.1,0.6); }
    later(2600,()=>{ it.state=3; it.t=0; if (it.kind==="hattu") Snd.tone(900,0.3,"sine",0.08,0,0.6); }); later(3200,()=>{ it.state=0; it.prog=0; }); },
  update(dt){ this.t+=dt; shotsUpdate(this.shots,dt); debrisUpdate(this.deb,dt); for (const it of this.items) it.t+=dt; for (const f of this.snow){ f.y+=f.v*dt; f.x+=Math.sin(this.t+f.y*10)*0.0005; if (f.y>1) f.y=0; } },
  draw(){ bgFlat("#bcd6ee"); const fy=this.fy, s=this.s; G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#fbfdff"; G.beginPath(); G.moveTo(-10,fy-H*0.04); G.quadraticCurveTo(W*0.5,fy-H*0.12,W+10,fy-H*0.03); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.closePath(); G.fill(); G.stroke();
    const [hat,cat,tree]=this.items, hl=this.ready();
    // puu
    G.save(); const tsh=tree.state===2?Math.sin(tree.t*40)*Math.max(0,1-tree.t*2)*0.05:0; G.translate(tree.x,fy); G.rotate(tsh); { const k=hintK(this,hl,tree); G.scale(k,k); } G.translate(-tree.x,-fy); drawThing(G,"kuusi",tree.x,fy-s*0.55,s*1.1);
    if (tree.state===0||tree.state===3){ G.fillStyle="#ffffff"; const tr=s*0.44, ty=fy-s*0.55; for (let i=0;i<3;i++){ const yy=ty-tr*0.9+i*tr*0.45, ww=tr*(0.45+i*0.25); G.beginPath(); G.moveTo(tree.x,yy); G.lineTo(tree.x-ww*0.45,yy+tr*0.32); G.quadraticCurveTo(tree.x,yy+tr*0.42,tree.x+ww*0.45,yy+tr*0.32); G.closePath(); G.fill(); } } G.restore();
    // lumiukko ja hattu
    drawSnowman(G,hat.x,fy,s,{mouth:hat.state===2?"o":"smile",wave:hat.state===2});
    if (hat.state===0) drawTopHat(G,hat.x,fy-s*1.42,s*hintK(this,hl,hat)); else if (hat.state===3){ const k=ease(hat.t/0.6); drawTopHat(G,hat.x,fy-s*1.42-(1-k)*H*0.6,s); }
    // kissa
    const jump=cat.state===2?Math.abs(Math.sin(cat.t*8))*Math.max(0,1-cat.t)*s*0.12:0;
    G.save(); _line(G,s*0.6); ell(G,cat.x,fy-s*0.15-jump,s*0.22,s*0.18,0,"#f4a259"); G.restore();
    drawAnimal(G,"kissa",cat.x,cat.y-jump,s*0.7*hintK(this,hl,cat),cat.state===2?{eyes:"happy",mouth:"open"}:{});
    if (cat.state===2 && cat.t<1.6){ G.save(); G.globalAlpha=1-cat.t/1.6; G.fillStyle="#ffffff"; G.beginPath(); G.arc(cat.x-s*0.05,cat.y-jump+s*0.02,s*0.12,0,TAU); G.fill(); G.restore(); }
    for (const it of this.items) if (it.prog>0 && it.state===0) ringArc(G,it.x,it.y,it.r*1.25,it.prog,"#ffc845",9*U);
    debrisDraw(G,this.deb); shotsDraw(G,this.shots);
    G.fillStyle="#ffffff"; for (const f of this.snow){ G.globalAlpha=0.8; G.beginPath(); G.arc(f.x*W,f.y*H,f.s*U*1.3,0,TAU); G.fill(); } G.globalAlpha=1; }
};

/* ---- Purkkitorni ---- */
const CAN_COLS=["#ef6351","#5bb8e8","#ffc845","#7cc36b","#a27bd6"];
function drawCan(c,x,y,w,h,col){ c.save(); _line(c,w*1.2); rrect(c,x-w/2,y-h,w,h,w*0.08,col); c.fillStyle="#fffdf6"; c.fillRect(x-w/2,y-h*0.62,w,h*0.24); c.strokeRect(x-w/2,y-h*0.62,w,h*0.24);
  ell(c,x,y-h,w*0.5,w*0.12,0,"#d9dbe6"); c.globalAlpha=0.35; c.fillStyle="#fff"; c.fillRect(x-w*0.34,y-h*0.92,w*0.1,h*0.8); c.restore(); }
const CanTower = {
  start(){ this.t=0; this.shots=[]; this.deb=[]; this.count=0; this.slot=-1; this.hud=smallHud(); this.newRound(); ask("Katso purkkeja, niin pallo kaataa ne."); },
  hint(){ hintSound(()=>{ SFX.clang(); SFX.clang(0.25); }); },
  resize(){ this.newRound(true); },
  newRound(keep){ resetTargets(); this.ty=H*0.68; const cw=Math.min(W*0.065,H*0.09,62*U*sizeMul()), ch=cw*1.35; this.cw=cw; this.ch=ch; const rows=S.size>=3?2:3;
    if (!keep){ let sl; do { sl=Math.floor(Math.random()*3); } while (sl===this.slot); this.slot=sl; }
    const x=W*[0.27,0.5,0.73][this.slot]; this.cans=[]; let k=0; for (let r=0;r<rows;r++){ const n=rows-r; for (let i=0;i<n;i++){ this.cans.push({x:x+(i-(n-1)/2)*cw*1.08, y:this.ty-r*ch, col:CAN_COLS[k++%CAN_COLS.length], drop:keep?0:0.25+r*0.15+i*0.05}); } }
    const tw=rows*cw*1.08/2, th=rows*ch; this.p={x,alive:true,prog:0}; const p=this.p;
    p.tg=Dwell.add({ hit:(px,py)=>p.alive && Math.abs(px-x)<tw+cw*0.5 && py>this.ty-th-ch*0.3 && py<this.ty+ch*0.2, onProgress:f=>{ p.prog=f; }, onSelect:()=>this.throwAt() });
    if (!keep) later(250,()=>{ for (let i=0;i<this.cans.length;i++) SFX.clang(i*0.08); }); },
  throwAt(){ const p=this.p; p.tg.enabled=false; const top=this.ty-this.ch*(this.cans.length>3?1.5:1);
    shotAdd(this.shots,{x0:W/2,y0:H*1.05,x1:p.x+rand(-0.3,0.3)*this.cw,y1:top,dur:0.5,arc:H*0.12,r:22*U*sizeMul(),col:pick(["#ef6351","#5bb8e8"]),onHit:o=>this.crash(o)}); },
  crash(o){ const p=this.p; p.alive=false; Dwell.remove(p.tg); this.count++; this.hud.textContent=this.count; burst(o.x,o.y,30);
    for (const cn of this.cans){ const dx=(cn.x-o.x)/(this.cw*2); this.deb.push({x:cn.x,y:cn.y-this.ch/2,vx:(dx*600+rand(-200,200))*U+ (cn.x>=o.x?200:-200)*U,vy:-rand(400,900)*U,rot:0,vr:rand(-10,10),life:2.2,floor:H*0.93,draw:c=>drawCan(c,0,this.ch/2,this.cw,this.ch,cn.col)}); }
    this.cans=[]; for (let i=0;i<7;i++) SFX.clang(i*0.07+rand(0,0.05)); later(500,()=>{ Snd.success(); if (this.count%5===0) confetti(); }); later(2800,()=>this.newRound()); },
  update(dt){ this.t+=dt; shotsUpdate(this.shots,dt); debrisUpdate(this.deb,dt); for (const cn of this.cans) cn.drop=Math.max(0,cn.drop-dt); },
  draw(){ bgFlat("#f3d9e6"); G.fillStyle="#ecc6d6"; for (let i=0;i<16;i++) if (i%2) G.fillRect(i/16*W,0,W/16,H); G.lineWidth=5*U; G.strokeStyle=INK;
    rrect(G,W*0.08,this.ty,W*0.84,H*0.05,6*U,"#a0673f"); for (const x of [W*0.12,W*0.88]) rrect(G,x-W*0.015,this.ty+H*0.05,W*0.03,H*0.3,4*U,"#8a5a35");
    scaled(Hint.pulse(),this.p.x,this.ty,()=>{ for (const cn of this.cans){ const k=ease(1-Math.min(1,cn.drop/0.25)); drawCan(G,cn.x,cn.y-(1-k)*H*0.5,this.cw,this.ch,cn.col); } });
    const p=this.p; if (p.alive && p.prog>0) ringArc(G,p.x,this.ty-this.ch*1.5,this.cw*1.9,p.prog,"#ffc845",9*U);
    debrisDraw(G,this.deb); shotsDraw(G,this.shots); }
};

registerGame(2,{name:"Pullot aidalla", desc:"Riko pullo pallolla", icon:(c,w,h)=>{ c.lineWidth=5; c.strokeStyle=INK; rrect(c,w*0.08,h*0.7,w*0.84,h*0.08,4,"#b97a45"); drawBottle(c,w*0.3,h*0.7,h*0.45,"#5ea54d"); drawBottle(c,w*0.55,h*0.7,h*0.45,"#5bb8e8"); drawThing(c,"pallo",w*0.78,h*0.35,h*0.22,{color:"#ef6351"}); }, screen:Bottles});
registerGame(2,{name:"Tikanheitto", desc:"Tikka tauluun", icon:(c,w,h)=>{ c.lineWidth=5; c.strokeStyle=INK; for (const [r,col] of [[0.4,"#2d2a32"],[0.34,"#fffdf6"],[0.2,"#ef6351"],[0.08,"#7cc36b"]]) circ(c,w/2,h/2,h*r,col); drawDart(c,w*0.52,h*0.46,h*0.4,"#5bb8e8"); }, screen:Darts});
registerGame(2,{name:"Keilailu", desc:"Kaada keilat", icon:(c,w,h)=>{ drawPin(c,w*0.38,h*0.7,h*0.42); drawPin(c,w*0.55,h*0.66,h*0.42); c.lineWidth=5; c.strokeStyle=INK; circ(c,w*0.73,h*0.65,h*0.14,"#3a3f73"); }, screen:Bowling});
registerGame(2,{name:"Palikkatorni", desc:"Rakenna ja kaada", icon:(c,w,h)=>{ [0,1,2].forEach(i=>drawBlock(c,w*0.42,h*0.82-h*0.2*(i+0.5),h*0.2,BLOCK_COLS[i])); drawBlock(c,w*0.72,h*0.3,h*0.2,BLOCK_COLS[3]); }, screen:BlockTower});
registerGame(2,{name:"Lumipallot", desc:"Heitä hattu pois", icon:(c,w,h)=>{ drawSnowman(c,w*0.45,h*0.95,h*0.55); drawTopHat(c,w*0.45,h*0.95-h*0.55*1.42,h*0.55); c.save(); _line(c,h*0.3); circ(c,w*0.78,h*0.3,h*0.07,"#ffffff"); c.restore(); }, screen:Snowballs});
registerGame(2,{name:"Purkkitorni", desc:"Kaada purkit", icon:(c,w,h)=>{ const cw=h*0.17, ch=cw*1.35; [[0,0],[1,0],[2,0],[0.5,1],[1.5,1],[1,2]].forEach(([i,r],k)=>drawCan(c,w*0.25+i*cw*1.08,h*0.85-r*ch,cw,ch,CAN_COLS[k%5])); }, screen:CanTower});

/* =========================================================================
   VALITSE: RAKENNUSPELIT (20.12.2026)
   Valitaan vaihe kerrallaan (väri, koriste, täyte …). Jokainen valinta näkyy heti
   kuvassa, ja lopuksi tulee palkinto: kynttilät ja laulu, auto ajaa, eläin syö …
   Synttärikakku, Oma auto, Jäätelö, Pizza, Akvaario, Ilotulitus
   ========================================================================= */
const BC = { punainen:"#ef6351", sininen:"#5bb8e8", keltainen:"#ffc845", vihreä:"#7cc36b", violetti:"#a27bd6", oranssi:"#f79d4a", pinkki:"#f59fb8", ruskea:"#9a6240", valkoinen:"#fffdf6" };
const colOpts = names => names.map(n=>({n, c:BC[n]}));
function tint(hex,k){ const v=parseInt(hex.slice(1),16), f=x=>Math.round(x+(255-x)*k); return `rgb(${f((v>>16)&255)},${f((v>>8)&255)},${f(v&255)})`; }
function shadeC(hex,k){ const v=parseInt(hex.slice(1),16), f=x=>Math.round(x*k); return `rgb(${f((v>>16)&255)},${f((v>>8)&255)},${f(v&255)})`; }
function srand(seed){ let s=(Math.abs(seed)%2147483646)+1; return ()=>{ s=s*16807%2147483647; return (s-1)/2147483646; }; }
const capFi = t => t.charAt(0).toUpperCase()+t.slice(1);

/* Kuvan paikka: valitessa vasemmalla (oikealla valintakortit), palkinnossa keskellä */
function bGeom(b){ const a={x:W*0.27,y:H*0.57,s:Math.min(W*0.44,H*0.68)}, z={x:W*0.5,y:H*0.56,s:Math.min(W*0.62,H*0.74)};
  const f=b.fin?ease(Math.min(1,b.fin.t/0.8)):0; return {x:a.x+(z.x-a.x)*f, y:a.y+(z.y-a.y)*f, s:a.s+(z.s-a.s)*f}; }

/* Isot valintakortit: kuva rajataan omiin ääriviivoihinsa ja skaalataan täyttämään kuva-alue, joten jokainen
   kuva on yhtä iso piirtofunktion mitoista riippumatta. Matalassa kortissa kuva on vasemmalla ja sana oikealla,
   korkeassa sana on alla. Piirtofunktio saa alueen 300 x 300, ja kuva saa mennä 150 yli reunojen. */
const FIT_C=document.createElement("canvas").getContext("2d",{willReadFrequently:true}); FIT_C.canvas.width=FIT_C.canvas.height=300;
function artBox(fn){ const c=FIT_C, n=300; c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,n,n); c.setTransform(0.5,0,0,0.5,75,75); c.save(); fn(c,300,300); c.restore();
  const d=c.getImageData(0,0,n,n).data; let x0=n,y0=n,x1=-1,y1=-1; for (let y=0;y<n;y++) for (let x=0;x<n;x++) if (d[(y*n+x)*4+3]>20){ if (x<x0) x0=x; if (x>x1) x1=x; if (y<y0) y0=y; if (y>y1) y1=y; }
  return x1<0 ? {x:0,y:0,w:300,h:300} : {x:x0*2-150,y:y0*2-150,w:(x1-x0+1)*2,h:(y1-y0+1)*2}; }
function bigCard(cls,fn,label){ const c=el("div",`target choice ${cls}`); c._art=fn; c.appendChild(el("div","ic")); if (label) c.appendChild(el("div",null,label)); return c; }
/* Kutsutaan, kun kortit ovat jo sivulla (koko tiedossa) */
function fitCards(box,font="min(3vh,1.7vw)"){ box._font=font; for (const c of box.children){ if (!c._art) continue; const ic=c.querySelector(".ic"), lab=ic.nextElementSibling, row=lab && c.clientWidth>c.clientHeight*1.35;
    c.style.flexDirection=row?"row":"column"; c.style.gap=row?"0.8vw":"0.4vh"; ic.style.flex=row?"0 0 66%":"1"; ic.style.height=row?"100%":""; ic.style.width=row?"":"100%"; if (lab){ lab.style.fontSize=font; lab.style.flex=row?"1 1 0":""; lab.style.minWidth="0"; lab.style.textAlign="center"; lab.style.lineHeight="1.1"; for (let k=0.95;k>=0.55 && lab.scrollWidth>lab.clientWidth;k-=0.05) lab.style.fontSize=`calc(${font} * ${k.toFixed(2)})`; }
    const w=Math.max(40,ic.clientWidth), h=Math.max(40,ic.clientHeight), b=artBox(c._art), k=Math.min(w*0.92/b.w,h*0.92/b.h);
    ic.innerHTML=""; ic.appendChild(artCanvas(cx=>{ cx.save(); cx.translate(w/2,h/2); cx.scale(k,k); cx.translate(-b.x-b.w/2,-b.y-b.h/2); c._art(cx,300,300); cx.restore(); },w,h)); } }
addEventListener("resize",()=>{ const b=UI.querySelector(".choices"); if (b && b._font) fitCards(b,b._font); });
/* Kortin taustaväri, joka erottuu kuvan väristä (ei keltaista tähteä keltaisella) */
const CARD_HEX={"c-sun":"#ffc845","c-sky":"#7cc8f0","c-pink":"#f9b4c8","c-leaf":"#9fd68c","c-plum":"#c3a6ec","c-orange":"#f9b06e","c-teal":"#6fd0c1","c-tomato":"#f4897b"};
function cardColFor(cols,hex){ const v=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)), a=v(hex), far=cols.findIndex(k=>{ const b=v(CARD_HEX[k]); return Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])>125; }); return cols.splice(Math.max(0,far),1)[0]; }
/* Väriläiskä värivalintoihin: kortissa näkyy pelkkä väri */
const colorIcon=(c,w,h,o)=>drawPaintBlob(c,w/2,h/2,w,o.c);

/* Yhteinen moottori: def = { steps:[{q, key|apply, opts, icon, bg}], bg, scene, finStart, finUpdate, finDraw, tick } */
function makeBuilder(def){
  return {
    start(){ this.t=0; this.round(); },
    round(){ this.busy=false; this.st=def.init?def.init.call(this):{}; this.prev=null; this.si=-1; this.fin=null; this.pop=1; this.next(); },
    next(){ this.si++; resetTargets(); UI.innerHTML="";
      if (this.si>=def.steps.length){ Hint.off(); this.fin={t:0}; if (def.finStart) def.finStart.call(this); return; }
      const stp=def.steps[this.si], all=typeof stp.opts==="function"?stp.opts.call(this,this.st):stp.opts;
      const n=Math.min(S.choices,4,all.length), opts=shuffle(all.slice()).slice(0,n);
      const q=typeof stp.q==="function"?stp.q.call(this,this.st):stp.q; const pr=el("div","prompt",promptChip(q)); pr.style.cssText+="left:52vw;right:2vw;top:2vh;font-size:min(5vh,3.1vw);"; UI.appendChild(pr);
      const box=el("div","choices"), [cc,rr]=n<=3?[1,n]:[2,2];
      box.style.cssText=`left:55vw;grid-template-columns:repeat(${cc},minmax(0,1fr));grid-template-rows:repeat(${rr},minmax(0,1fr));`;
      const cols=shuffle(CARD_COLS.slice());
      // värivalinnoissa (stp.bg) tausta on vaalea, jotta vain valittava väri näkyy
      opts.forEach(o=>{ const c=bigCard(stp.bg?"c-paper":cardColFor(cols,o.c),(cx,w,h)=>stp.icon.call(this,cx,w,h,o),o.n); box.appendChild(c); domTarget(c,()=>this.choose(c,stp,o)); });
      UI.appendChild(box); fitCards(box); askAfterVoice(this,stp.greet&&stp.greet.call(this,this.st),q.replace(/<[^>]+>/g,"")); },
    hint(){ wiggleCards(); },
    choose(c,stp,o){ if (this.busy) return; this.busy=true; this.askId++; if (Stats.choice) Stats.choice(o.n); this.prev=def.noReveal?null:structuredClone(this.st);
      if (stp.apply) stp.apply.call(this,this.st,o); else this.st[stp.key]=o;
      c.classList.add("right"); this.pop=0; const g=bGeom(this); burst(g.x,g.y-g.s*0.1,36,{color:o.c}); Snd.chime(); if (stp.sfx) stp.sfx.call(this,o);
      say(o.say||capFi(o.n)+"!"); later(stp.wait||1800,()=>{ this.busy=false; this.next(); }); },
    update(dt){ this.t+=dt; this.pop=Math.min(1,this.pop+dt*1.4); if (def.tick) def.tick.call(this,dt); if (this.fin){ this.fin.t+=dt; if (def.finUpdate) def.finUpdate.call(this,dt); } },
    draw(){ const g=bGeom(this); def.bg.call(this,G,g);
      if (this.prev && this.pop<1){ def.scene.call(this,G,this.prev,g); G.save(); G.beginPath(); G.arc(g.x,g.y,g.s*0.95*ease(this.pop),0,TAU); G.clip(); def.scene.call(this,G,this.st,g); G.restore(); }
      else def.scene.call(this,G,this.st,g);
      if (def.finDraw && this.fin) def.finDraw.call(this,G,g); }
  };
}
/* Eläin tulee syömään (jäätelö, pizza) */
const EATERS=["kissa","koira","possu","lehmä","hiiri","ankka"];
function eaterDraw(b,g,mood){ const e=b.fin.eat; if (!e) return; const k=ease(Math.min(1,e.t/1)), lean=e.lean>0?Math.sin(Math.min(1,e.lean)*Math.PI):0;
  const x=W+g.s*0.4+(g.x+g.s*0.5-W-g.s*0.4)*k-lean*g.s*0.12, y=g.y-g.s*0.12;
  drawAnimal(G,e.kind,x,y,g.s*0.55,mood); }

/* ---------------------------- SYNTTÄRIKAKKU ---------------------------- */
const CAKE_COLS=[["pinkki","#f59fb8"],["ruskea","#9a6240"],["keltainen","#ffd977"],["violetti","#b598e6"],["vihreä","#8fd18a"],["valkoinen","#fffdf6"],["sininen","#7cc4ee"]];
function drawCake(c,x,y,s,o={}){ // y = lautasen taso
  c.save(); _line(c,s*0.45);
  const w=s*0.8, h=s*0.34, ry=s*0.075, bot=y-s*0.03, top=bot-h, col=o.col||"#f3e6d0";
  const ic=o.deco==="suklaa"?"#6b4026":(col==="#fffdf6"?"#f7c6d4":tint(col.startsWith("#")?col:"#f3e6d0",0.6));
  ell(c,x,y,w*0.68,s*0.075,0,"#e4e0ec");
  c.beginPath(); c.moveTo(x-w/2,top); c.lineTo(x-w/2,bot); c.ellipse(x,bot,w/2,ry,0,Math.PI,0,true); c.lineTo(x+w/2,top); c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
  c.save(); c.lineWidth=s*0.028; c.strokeStyle="#fffdf6"; c.beginPath(); c.ellipse(x,bot-h*0.42,w/2-c.lineWidth*0.4,ry,0,Math.PI*0.97,Math.PI*0.03,true); c.stroke(); c.restore();
  // kuorrute valumineen
  const N=7, pt=i=>{ const a=Math.PI-i/N*Math.PI; return [x+Math.cos(a)*w/2, top+Math.sin(a)*ry]; };
  c.beginPath(); c.moveTo(x-w/2,top);
  for (let i=0;i<N;i++){ const [x1,y1]=pt(i+1), [x0,y0]=pt(i), L=h*(0.2+0.25*(((i*37)%5)/5)); c.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+L*2,x1,y1); }
  c.ellipse(x,top,w/2,ry,0,0,Math.PI,true); c.closePath(); c.fillStyle=ic; c.fill(); c.stroke();
  const side=(k,yy)=>{ const dx=k*w*0.2; return [x+dx, yy+ry*Math.sqrt(Math.max(0,1-(dx/(w/2))**2))]; };
  // koristeet kyljessä
  if (o.deco==="sydämet") for (const k of [-1.5,-0.5,0.5,1.5]){ const [px,py]=side(k,bot-h*0.15); drawThing(c,"sydän",px,py-ry*0.5,s*0.13,{color:"#ef6351"}); }
  if (o.deco==="tähdet") for (const k of [-1.5,-0.5,0.5,1.5]){ const [px,py]=side(k,bot-h*0.15); drawThing(c,"tähti",px,py-ry*0.5,s*0.14,{color:"#ffc845"}); }
  if (o.deco==="kukat") for (const k of [-1.6,-0.55,0.55,1.6]){ const [px,py]=side(k,bot-h*0.15), pr=s*0.022; for (let i=0;i<5;i++){ const a=i/5*TAU; circ(c,px+Math.cos(a)*pr*1.3,py-ry*0.5+Math.sin(a)*pr*1.3,pr,"#fffdf6"); } circ(c,px,py-ry*0.5,pr*0.9,"#ffc845"); }
  if (o.deco==="strösselit"){ const r=srand(7); c.save(); c.lineWidth=Math.max(1,s*0.006); for (let i=0;i<46;i++){ const a=r()*TAU, rr=Math.sqrt(r()), px=x+Math.cos(a)*rr*w*0.45, py=top+Math.sin(a)*rr*ry*0.85;
      c.save(); c.translate(px,py); c.rotate(r()*TAU); c.fillStyle=FX_COLORS[i%FX_COLORS.length]; c.fillRect(-s*0.012,-s*0.004,s*0.024,s*0.008); c.restore(); } c.restore(); }
  if (o.deco==="suklaa"){ const r=srand(3); for (let i=0;i<7;i++){ const a=r()*TAU, rr=0.3+0.6*r(); rrect(c,x+Math.cos(a)*rr*w*0.38-s*0.02,top+Math.sin(a)*rr*ry*0.7-s*0.015,s*0.04,s*0.03,s*0.006,"#4a2a18"); } }
  // kynttilät
  if (o.cand){ const n=5, cw=s*0.038, ch=s*0.17;
    for (let i=0;i<n;i++){ const cx=x+(i-2)*w*0.17, cy=top+ry*(i%2?-0.25:0.2);
      rrect(c,cx-cw/2,cy-ch,cw,ch,cw*0.3,o.cand.c);
      if (o.cand.stripes){ c.save(); c.beginPath(); c.rect(cx-cw/2,cy-ch,cw,ch); c.clip(); c.fillStyle="#fffdf6"; for (let k=0;k<5;k++){ c.beginPath(); c.moveTo(cx-cw,cy-ch+k*ch*0.24); c.lineTo(cx+cw,cy-ch+k*ch*0.24-cw*0.9); c.lineTo(cx+cw,cy-ch+k*ch*0.24-cw*0.45); c.lineTo(cx-cw,cy-ch+k*ch*0.24+cw*0.45); c.fill(); } c.restore(); rrect(c,cx-cw/2,cy-ch,cw,ch,cw*0.3,null); }
      c.beginPath(); c.moveTo(cx,cy-ch); c.lineTo(cx,cy-ch-s*0.022); c.stroke();
      const lit=(o.lit||0)>i, fl=1+0.12*Math.sin((o.t||0)*13+i*2);
      if (lit){ c.save(); c.globalAlpha=0.28; circ(c,cx,cy-ch-s*0.05,s*0.075*fl,"#fff2a8",false); c.restore();
        ell(c,cx,cy-ch-s*0.055,s*0.026*fl,s*0.05*fl,0,"#ffc845"); ell(c,cx,cy-ch-s*0.045,s*0.012,s*0.025,0,"#fff6c8",false); }
      else if (o.smoke!=null && o.smoke<2.5){ c.save(); for (let k=0;k<4;k++){ const st=o.smoke-k*0.15; if (st<0) continue; c.globalAlpha=Math.max(0,0.45*(1-st/2.5)); circ(c,cx+Math.sin(st*4+i+k)*s*0.02,cy-ch-s*0.04-st*s*0.12,s*(0.015+st*0.012),"#c9c6d2",false); } c.restore(); } } }
  // mansikat ja kirsikat yläreunalla
  if (o.deco==="mansikat") for (let i=0;i<5;i++){ const a=Math.PI*(0.12+0.76*i/4); drawThing(c,"mansikka",x+Math.cos(a)*w*0.42,top+Math.sin(a)*ry*0.75-s*0.02,s*0.15); }
  if (o.deco==="kirsikat") for (let i=0;i<5;i++){ const a=Math.PI*(0.12+0.76*i/4), px=x+Math.cos(a)*w*0.42, py=top+Math.sin(a)*ry*0.75-s*0.02;
    c.beginPath(); c.moveTo(px,py-s*0.03); c.quadraticCurveTo(px+s*0.01,py-s*0.08,px+s*0.035,py-s*0.09); c.stroke(); circ(c,px,py,s*0.035,"#d9304a"); circ(c,px-s*0.012,py-s*0.012,s*0.009,"#fff",false); }
  c.restore(); }
/* Kakun koriste isona valintakorttiin */
function drawDeco(c,v,w,h){ const x=w/2, y=h/2; c.save(); _line(c,w*0.8);
  if (v==="mansikat") drawThing(c,"mansikka",x,y,w); if (v==="sydämet") drawThing(c,"sydän",x,y,w,{color:"#ef6351"}); if (v==="tähdet") drawThing(c,"tähti",x,y,w,{color:"#ffc845"});
  if (v==="kirsikat"){ for (const d of [-1,1]){ c.beginPath(); c.moveTo(x+d*w*0.2,y+h*0.05); c.quadraticCurveTo(x+d*w*0.15,y-h*0.2,x+w*0.05,y-h*0.36); c.stroke(); } for (const d of [-1,1]){ circ(c,x+d*w*0.2,y+h*0.18,w*0.17,"#d9304a"); circ(c,x+d*w*0.2-w*0.06,y+h*0.12,w*0.035,"#fff",false); } ell(c,x+w*0.17,y-h*0.36,w*0.13,h*0.06,-0.2,"#5ea54d"); }
  if (v==="kukat"){ for (let i=0;i<5;i++){ const a=i/5*TAU-Math.PI/2; circ(c,x+Math.cos(a)*w*0.2,y+Math.sin(a)*w*0.2,w*0.15,"#fffdf6"); } circ(c,x,y,w*0.13,"#ffc845"); }
  if (v==="strösselit") [[-0.28,-0.2,0.5],[0.02,-0.27,-0.4],[0.29,-0.16,1.1],[-0.14,-0.03,-0.9],[0.13,0.01,0.3],[-0.31,0.13,1.4],[0.32,0.13,-0.6],[-0.04,0.2,0.9],[0.2,0.28,-0.2],[-0.2,0.31,-0.2]].forEach(([dx,dy,a],i)=>{ c.save(); c.translate(x+dx*w,y+dy*h); c.rotate(a); rrect(c,-w*0.09,-w*0.032,w*0.18,w*0.064,w*0.032,FX_COLORS[i%FX_COLORS.length]); c.restore(); });
  if (v==="suklaa") for (let i=0;i<3;i++) for (let j=0;j<2;j++){ const px=x+(i-1.5)*w*0.24, py=y+(j-1)*w*0.24; rrect(c,px,py,w*0.24,w*0.24,w*0.02,"#6b4026"); rrect(c,px+w*0.05,py+w*0.05,w*0.14,w*0.14,w*0.02,"#845234"); }
  c.restore(); }
/* Kolme isoa kynttilää valintakorttiin */
function drawCandles(c,w,h,o){ c.save(); _line(c,w*0.8); const cw=w*0.17, ch=h*0.5, top=h*0.4; for (let i=0;i<3;i++){ const x=w*(0.22+i*0.28), y=top+(i%2?-h*0.06:0);
    rrect(c,x-cw/2,y,cw,ch+(top-y),cw*0.15,o.c);
    if (o.stripes){ c.save(); c.beginPath(); c.rect(x-cw/2,y,cw,ch+(top-y)); c.clip(); c.fillStyle="#fffdf6"; for (let k=0;k<6;k++){ const yy=y+k*ch*0.24; poly(c,[[x-cw,yy+cw*0.5],[x+cw,yy-cw*0.5],[x+cw,yy-cw*0.05],[x-cw,yy+cw*0.95]],"#fffdf6",false); } c.restore(); rrect(c,x-cw/2,y,cw,ch+(top-y),cw*0.15,null); }
    c.beginPath(); c.moveTo(x,y); c.lineTo(x,y-h*0.05); c.stroke(); ell(c,x,y-h*0.13,w*0.055,h*0.1,0,"#ffc845"); ell(c,x,y-h*0.1,w*0.022,h*0.045,0,"#fff6c8",false); }
  c.restore(); }
function playBirthday(){ const B=0.42;
  const mel=[[67,.75],[67,.25],[69,1],[67,1],[72,1],[71,2],[67,.75],[67,.25],[69,1],[67,1],[74,1],[72,2],[67,.75],[67,.25],[79,1],[76,1],[72,1],[71,1],[69,2],[77,.75],[77,.25],[76,1],[72,1],[74,1],[72,3]];
  let t=0; const times=[]; for (const [m,d] of mel){ Synth.piano(m,t*B,0.2,Math.max(0.6,d*B*1.5)); Synth.piano(m+12,t*B,0.04,0.5); times.push(t*B); t+=d; }
  const ch={C:[48,55,64],G:[43,55,59,62],F:[41,57,60,65]}; ["C","G","G","C","C","F","C","G","C"].forEach((k,i)=>{ const at=(1+i*3)*B; for (const m of ch[k]) Synth.piano(m,at,0.07,B*2.8); });
  return {dur:t*B, times}; }
const CakeGame = makeBuilder({
  steps:[
    { q:"Minkä <b>värinen</b> kakku?", key:"col", bg:true, opts:CAKE_COLS.map(([n,c])=>({n,c})), icon:colorIcon },
    { q:"Mitä kakun <b>päälle</b>?", key:"deco", opts:[{n:"mansikat",v:"mansikat",c:"#ef6351"},{n:"kirsikat",v:"kirsikat",c:"#d9304a"},{n:"strösselit",v:"strösselit",c:"#a27bd6"},{n:"sydämet",v:"sydämet",c:"#ef6351"},{n:"tähdet",v:"tähdet",c:"#ffc845"},{n:"kukat",v:"kukat",c:"#fffdf6"},{n:"suklaa",v:"suklaa",c:"#6b4026"}],
      icon:(c,w,h,o)=>drawDeco(c,o.v,w,h) },
    { q:"Minkä väriset <b>kynttilät</b>?", key:"cand", bg:true, opts:[{n:"punaiset",c:"#ef6351"},{n:"siniset",c:"#5bb8e8"},{n:"keltaiset",c:"#ffc845"},{n:"vihreät",c:"#7cc36b"},{n:"violetit",c:"#a27bd6"},{n:"raidalliset",c:"#f59fb8",stripes:true}],
      icon:drawCandles } ],
  bg(c,g){ c.fillStyle="#fde9c9"; c.fillRect(0,0,W,H); const ty=g.y+g.s*0.3; c.fillStyle="#d9935c"; c.fillRect(0,ty,W,H-ty); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,ty); c.lineTo(W,ty); c.stroke();
    // juhlaliput
    c.beginPath(); c.moveTo(0,H*0.05); c.quadraticCurveTo(W/2,H*0.13,W,H*0.05); c.lineWidth=3*U; c.stroke(); c.lineWidth=3*U;
    for (let i=0;i<14;i++){ const k=(i+0.5)/14, px=k*W, py=H*0.05+(H*0.08)*4*k*(1-k)*0.5*2; poly(c,[[px-W*0.022,py],[px+W*0.022,py],[px,py+H*0.06]],FX_COLORS[i%FX_COLORS.length]); } },
  scene(c,st,g){ const f=this.fin; drawCake(c,g.x,g.y+g.s*0.3,g.s*1.05,{col:st.col&&st.col.c,deco:st.deco&&st.deco.v,cand:st.cand,lit:f?f.lit:0,smoke:f&&f.blown!=null?f.t-f.blown:null,t:this.t}); },
  finStart(){ const f=this.fin; f.lit=0; f.notes=[]; f.prog=0;
    for (let i=0;i<5;i++) later(1000+i*420,()=>{ f.lit=i+1; Snd.noise(0.12,0.45,2500); Snd.tone(1500,0.06,"sine",0.05); });
    later(3400,()=>{ const song=playBirthday(); const g=bGeom(this); song.times.forEach((tt,i)=>later(tt*1000,()=>f.notes.push({x:g.x+rand(-0.4,0.4)*g.s,y:g.y-g.s*0.35,t:0,col:FX_COLORS[i%FX_COLORS.length]})));
      later((song.dur+0.6)*1000,()=>{ say("Puhalla kynttilät!"); f.canBlow=true;
        later(8000,()=>{ if (f.blown==null) say("Puhalla kynttilät!"); }); later(15000,()=>{ if (this.fin===f) this.blow(); }); // sammuvat lopulta itsestään
        Dwell.add({ hit:(x,y)=>{ const g=bGeom(this); return Math.abs(x-g.x)<g.s*0.5 && y>g.y-g.s*0.5 && y<g.y+g.s*0.3; }, onProgress:p=>{ f.prog=p; }, onSelect:()=>this.blow() }); }); }); },
  finUpdate(dt){ const f=this.fin; for (const n of f.notes) n.t+=dt; f.notes=f.notes.filter(n=>n.t<2); },
  finDraw(c,g){ const f=this.fin; for (const n of f.notes){ const k=n.t/2; c.globalAlpha=1-k; drawNote(c,n.x+Math.sin(n.t*4)*12*U,n.y-k*H*0.25,46*U,n.col); } c.globalAlpha=1;
    if (f.canBlow && f.blown==null){ const cy=g.y-g.s*0.18, pulse=0.5+0.5*Math.sin(this.t*4); c.save(); c.globalAlpha=0.25+0.25*pulse; c.lineWidth=8*U; c.strokeStyle="#fffdf6"; c.setLineDash([16*U,12*U]); c.beginPath(); c.ellipse(g.x,cy,g.s*0.5,g.s*0.22,0,0,TAU); c.stroke(); c.restore();
      if (f.prog>0) ringArc(c,g.x,cy-g.s*0.28,40*U,f.prog,"#ffc845",9*U); } }
});
CakeGame.blow=function(){ const f=this.fin; if (!f || f.blown!=null) return; f.blown=f.t; resetTargets(); Snd.cut(0.4); Snd.noise(0.6,0.55,900,0,0.5);
  const n=f.lit; for (let i=0;i<n;i++) later(i*110,()=>{ f.lit=Math.max(0,f.lit-1); }); f.blown=f.t;
  later(700,()=>celebrate("Hurraa! Hyvää syntymäpäivää!")); later(6000,()=>this.round()); };

/* ------------------------------ OMA AUTO ------------------------------ */
function drawWheel(c,x,y,r,rot,hub="#d9dbe6"){ circ(c,x,y,r,"#3a3640"); circ(c,x,y,r*0.5,hub); c.save(); c.translate(x,y); c.rotate(rot); for (let i=0;i<3;i++){ c.rotate(TAU/3); c.beginPath(); c.moveTo(r*0.12,0); c.lineTo(r*0.48,0); c.stroke(); } c.restore(); circ(c,x,y,r*0.12,"#8d8aa0"); }
const VEH={ auto:{roof:[0,-0.5],band:[0,-0.22,0.8]}, kilpa:{roof:[0.04,-0.4],band:[0.05,-0.18,0.7]}, kuorma:{roof:[-0.17,-0.6],band:[-0.17,-0.37,0.54]}, bussi:{roof:[0,-0.58],band:[0,-0.2,0.86]}, traktori:{roof:[-0.23,-0.66],band:[0.16,-0.27,0.34]} };
function drawVehicle(c,x,y,s,o={}){ const col=o.col||"#d9dbe6", tp=o.type||"auto", wr=o.wr||0, win="#cfeaf7", V=VEH[tp], S_=k=>k*s;
  c.save(); _line(c,s*0.42);
  const [rx,ry]=V.roof, roofX=x+rx*s, roofY=y+ry*s;
  if (o.extra==="ilmapallot") [[-0.14,-0.34,"#ef6351"],[0.02,-0.44,"#ffc845"],[0.17,-0.32,"#5bb8e8"]].forEach(([dx,dy,bc],i)=>{ const bx=roofX+dx*s+Math.sin((o.t||0)*2+i)*s*0.015, by=roofY+dy*s;
    c.beginPath(); c.moveTo(roofX,roofY); c.quadraticCurveTo(bx-s*0.03,(by+roofY)/2+s*0.05,bx,by+s*0.085); c.stroke(); ell(c,bx,by,s*0.065,s*0.08,0,bc); poly(c,[[bx,by+s*0.078],[bx-s*0.015,by+s*0.1],[bx+s*0.015,by+s*0.1]],bc); ell(c,bx-s*0.02,by-s*0.025,s*0.012,s*0.02,-0.4,"#fff",false); });
  let wheels=[];
  if (tp==="auto"){ poly(c,[[x-S_(0.27),y-S_(0.33)],[x-S_(0.17),y-S_(0.5)],[x+S_(0.13),y-S_(0.5)],[x+S_(0.27),y-S_(0.33)]],col);
    poly(c,[[x-S_(0.21),y-S_(0.34)],[x-S_(0.145),y-S_(0.455)],[x-S_(0.03),y-S_(0.455)],[x-S_(0.03),y-S_(0.34)]],win);
    poly(c,[[x+S_(0.01),y-S_(0.34)],[x+S_(0.01),y-S_(0.455)],[x+S_(0.11),y-S_(0.455)],[x+S_(0.2),y-S_(0.34)]],win);
    rrect(c,x-S_(0.46),y-S_(0.34),S_(0.92),S_(0.22),S_(0.07),col); ell(c,x+S_(0.43),y-S_(0.27),S_(0.025),S_(0.035),0,"#fff27a"); rrect(c,x-S_(0.475),y-S_(0.3),S_(0.03),S_(0.05),S_(0.01),"#ef6351");
    wheels=[[x-S_(0.27),y-S_(0.11),S_(0.11)],[x+S_(0.27),y-S_(0.11),S_(0.11)]]; }
  if (tp==="kilpa"){ c.beginPath(); c.moveTo(x-S_(0.44),y-S_(0.29)); c.lineTo(x-S_(0.44),y-S_(0.4)); c.stroke(); rrect(c,x-S_(0.5),y-S_(0.43),S_(0.15),S_(0.045),S_(0.015),col);
    poly(c,[[x-S_(0.48),y-S_(0.12)],[x-S_(0.48),y-S_(0.28)],[x-S_(0.2),y-S_(0.3)],[x-S_(0.06),y-S_(0.4)],[x+S_(0.12),y-S_(0.4)],[x+S_(0.22),y-S_(0.29)],[x+S_(0.48),y-S_(0.22)],[x+S_(0.48),y-S_(0.12)]],col);
    poly(c,[[x-S_(0.02),y-S_(0.375)],[x+S_(0.1),y-S_(0.375)],[x+S_(0.17),y-S_(0.3)],[x-S_(0.08),y-S_(0.3)]],win);
    circ(c,x-S_(0.24),y-S_(0.205),S_(0.055),"#fffdf6"); ell(c,x+S_(0.46),y-S_(0.17),S_(0.02),S_(0.025),0,"#fff27a");
    wheels=[[x-S_(0.3),y-S_(0.12),S_(0.12)],[x+S_(0.31),y-S_(0.11),S_(0.11)]]; }
  if (tp==="kuorma"){ rrect(c,x-S_(0.48),y-S_(0.6),S_(0.62),S_(0.44),S_(0.03),col); rrect(c,x+S_(0.16),y-S_(0.46),S_(0.31),S_(0.3),S_(0.06),col); rrect(c,x+S_(0.3),y-S_(0.42),S_(0.13),S_(0.12),S_(0.02),win);
    rrect(c,x-S_(0.48),y-S_(0.18),S_(0.96),S_(0.06),S_(0.01),"#3a3640"); ell(c,x+S_(0.45),y-S_(0.23),S_(0.02),S_(0.03),0,"#fff27a");
    wheels=[[x-S_(0.33),y-S_(0.1),S_(0.1)],[x-S_(0.1),y-S_(0.1),S_(0.1)],[x+S_(0.3),y-S_(0.1),S_(0.1)]]; }
  if (tp==="bussi"){ rrect(c,x-S_(0.48),y-S_(0.58),S_(0.96),S_(0.46),S_(0.06),col); for (let i=0;i<5;i++) rrect(c,x-S_(0.42)+i*S_(0.15),y-S_(0.52),S_(0.12),S_(0.15),S_(0.02),win);
    rrect(c,x+S_(0.36),y-S_(0.52),S_(0.1),S_(0.24),S_(0.02),win); ell(c,x+S_(0.45),y-S_(0.2),S_(0.02),S_(0.03),0,"#fff27a");
    wheels=[[x-S_(0.3),y-S_(0.1),S_(0.1)],[x+S_(0.3),y-S_(0.1),S_(0.1)]]; }
  if (tp==="traktori"){ rrect(c,x+S_(0.22),y-S_(0.52),S_(0.03),S_(0.17),S_(0.01),"#3a3640"); rrect(c,x-S_(0.4),y-S_(0.66),S_(0.34),S_(0.42),S_(0.04),col); rrect(c,x-S_(0.35),y-S_(0.6),S_(0.24),S_(0.18),S_(0.02),win);
    rrect(c,x-S_(0.08),y-S_(0.37),S_(0.46),S_(0.19),S_(0.04),col); ell(c,x+S_(0.37),y-S_(0.3),S_(0.02),S_(0.03),0,"#fff27a");
    wheels=[[x-S_(0.24),y-S_(0.2),S_(0.2),"#ffc845"],[x+S_(0.27),y-S_(0.1),S_(0.1),"#ffc845"]]; }
  // koristeet
  const [bx,by,bw]=V.band, BX=x+bx*s, BY=y+by*s, BW=bw*s;
  if (o.extra==="raidat"){ c.fillStyle="#fffdf6"; c.fillRect(BX-BW/2,BY-S_(0.035),BW,S_(0.025)); c.fillRect(BX-BW/2,BY+S_(0.005),BW,S_(0.025)); }
  if (o.extra==="kukat") for (const k of [-0.3,0,0.3]){ const px=BX+k*BW, py=BY, pr=S_(0.022); for (let i=0;i<5;i++){ const a=i/5*TAU; circ(c,px+Math.cos(a)*pr*1.3,py+Math.sin(a)*pr*1.3,pr,k===0?"#f59fb8":"#fffdf6"); } circ(c,px,py,pr*0.9,"#ffc845"); }
  if (o.extra==="tähdet") for (const k of [-0.3,0,0.3]) drawThing(c,"tähti",BX+k*BW,BY,S_(0.1),{color:"#ffc845"});
  if (o.extra==="sireeni"){ const on=o.flash?Math.floor((o.t||0)*6)%2:0; if (o.flash){ c.save(); c.globalAlpha=0.35; circ(c,roofX+(on?S_(0.03):-S_(0.03)),roofY-S_(0.04),S_(0.12),on?"#ef6351":"#5bb8e8",false); c.restore(); }
    rrect(c,roofX-S_(0.07),roofY-S_(0.07),S_(0.07),S_(0.07),[S_(0.03),0,0,0],o.flash&&!on?"#9fd8ff":"#3d8fd6"); rrect(c,roofX,roofY-S_(0.07),S_(0.07),S_(0.07),[0,S_(0.03),0,0],o.flash&&on?"#ffb0a3":"#d64a3d"); }
  for (const [wx,wy,r,hub] of wheels) drawWheel(c,wx,wy,r,wr,hub);
  c.restore(); }
/* Auton koriste isona valintakorttiin (raidat = palanen auton maalipintaa) */
function drawCarExtra(c,v,w,h,col){ const x=w/2, y=h/2; c.save(); _line(c,w*0.8);
  if (v==="tähdet") drawThing(c,"tähti",x,y,w,{color:"#ffc845"}); if (v==="kukat") drawDeco(c,"kukat",w,h);
  if (v==="raidat"){ rrect(c,x-w*0.4,y-h*0.25,w*0.8,h*0.5,w*0.06,col); c.fillStyle="#fffdf6"; for (const d of [-0.13,0.05]) c.fillRect(x-w*0.4,y+d*h,w*0.8,h*0.08); rrect(c,x-w*0.4,y-h*0.25,w*0.8,h*0.5,w*0.06,null); }
  if (v==="sireeni"){ rrect(c,x-w*0.34,y-h*0.14,w*0.34,h*0.32,[w*0.14,0,0,0],"#3d8fd6"); rrect(c,x,y-h*0.14,w*0.34,h*0.32,[0,w*0.14,0,0],"#d64a3d"); rrect(c,x-w*0.42,y+h*0.18,w*0.84,h*0.1,w*0.03,"#d9dbe6");
    c.lineWidth*=1.4; for (const [a,b] of [[-0.3,-0.26],[0,-0.32],[0.3,-0.26]]){ c.beginPath(); c.moveTo(x+a*w,y+b*h+h*0.05); c.lineTo(x+a*w*1.18,y+b*h-h*0.05); c.stroke(); } }
  if (v==="ilmapallot") for (const [dx,dy,bc] of [[-0.24,-0.05,"#ef6351"],[0.24,-0.02,"#5bb8e8"],[0,-0.16,"#ffc845"]]){ c.beginPath(); c.moveTo(x+dx*w,y+dy*h+h*0.18); c.lineTo(x,y+h*0.42); c.stroke(); ell(c,x+dx*w,y+dy*h,w*0.15,h*0.19,0,bc); ell(c,x+dx*w-w*0.05,y+dy*h-h*0.07,w*0.025,h*0.045,0.4,"#fff",false); }
  c.restore(); }
const CarGame = makeBuilder({
  init:()=>({type:{v:"auto"}}),
  steps:[
    { q:"Mikä <b>auto</b>?", key:"type", opts:[{n:"henkilöauto",v:"auto",c:"#ef6351"},{n:"kilpa-auto",v:"kilpa",c:"#ffc845"},{n:"kuorma-auto",v:"kuorma",c:"#5bb8e8"},{n:"bussi",v:"bussi",c:"#ffc845"},{n:"traktori",v:"traktori",c:"#7cc36b"}],
      icon:(c,w,h,o)=>drawVehicle(c,w/2,h*0.8,w*0.92,{type:o.v,col:"#d9dbe6"}) },
    { q:"Minkä <b>värinen</b> auto?", key:"col", bg:true, opts:colOpts(["punainen","sininen","keltainen","vihreä","violetti","oranssi","pinkki"]), icon:colorIcon },
    { q:"Mitä <b>autoon</b>?", key:"extra", opts:[{n:"sireeni",v:"sireeni",c:"#5bb8e8"},{n:"raidat",v:"raidat",c:"#fffdf6"},{n:"kukat",v:"kukat",c:"#f59fb8"},{n:"tähdet",v:"tähdet",c:"#ffc845"},{n:"ilmapallot",v:"ilmapallot",c:"#ef6351"}],
      icon(c,w,h,o){ drawCarExtra(c,o.v,w,h,this.st.col.c); } } ],
  bg(c,g){ c.fillStyle="#bfe6f7"; c.fillRect(0,0,W,H); drawThing(c,"pilvi",W*0.15,H*0.2,90*U); drawThing(c,"pilvi",W*0.62,H*0.14,70*U);
    const gy=g.y+g.s*0.3; c.fillStyle="#8fd18a"; c.fillRect(0,gy-g.s*0.2,W,H); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,gy-g.s*0.2); c.lineTo(W,gy-g.s*0.2); c.stroke();
    c.fillStyle="#6f6b7a"; c.fillRect(0,gy-g.s*0.1,W,g.s*0.24); c.beginPath(); c.moveTo(0,gy-g.s*0.1); c.lineTo(W,gy-g.s*0.1); c.moveTo(0,gy+g.s*0.14); c.lineTo(W,gy+g.s*0.14); c.stroke();
    c.fillStyle="#fffdf6"; for (let i=0;i<12;i++) c.fillRect(i/12*W+W*0.01,gy+g.s*0.015,W*0.045,g.s*0.018); },
  scene(c,st,g){ const f=this.fin; drawVehicle(c,g.x+(f?f.dx||0:0),g.y+g.s*0.3+(f&&f.bump?Math.sin(f.t*30)*2*U:0),g.s*0.95,{type:st.type&&st.type.v,col:st.col&&st.col.c,extra:st.extra&&st.extra.v,wr:f?f.wr||0:0,t:this.t,flash:!!f}); },
  finStart(){ const f=this.fin; f.dx=0; f.wr=0; f.dust=[]; const siren=this.st.extra&&this.st.extra.v==="sireeni";
    later(900,()=>say(siren?"Iiu iiu!":"Tööt tööt!")); // auto ajaa ilman torvea, sireeniä ja moottorin ääntä (käyttäjän pyyntö)
    later(5700,()=>celebrate()); later(8000,()=>this.round()); },
  finUpdate(dt){ const f=this.fin, g=bGeom(this), t=f.t, old=f.dx;
    if (t<1.5) f.dx=0; else if (t<3.4){ const k=(t-1.5)/1.9; f.dx=k*k*(W*0.5+g.s); } else if (t<4.2) f.dx=-(W*0.5+g.s); else if (t<5.6){ const k=(t-4.2)/1.4; f.dx=-(W*0.5+g.s)*(1-k)*(1-k); } else f.dx=0;
    if (t>=3.4 && t<4.2) f.wr+=dt*12; else f.wr+=(f.dx-old)/(g.s*0.1);
    if (Math.abs(f.dx-old)>0.5 && Math.abs(f.dx-old)<W*0.2 && Math.random()<0.5) f.dust.push({x:g.x+f.dx-g.s*0.45*Math.sign(f.dx-old),y:g.y+g.s*0.27,t:0});
    for (const d of f.dust) d.t+=dt; f.dust=f.dust.filter(d=>d.t<0.8); f.bump=t>0.9&&t<1.5; },
  finDraw(c,g){ for (const d of this.fin.dust){ c.globalAlpha=0.5*(1-d.t/0.8); circ(c,d.x,d.y-d.t*30*U,(10+d.t*30)*U,"#e4e0ec",false); } c.globalAlpha=1; }
});

/* ------------------------------- JÄÄTELÖ ------------------------------- */
const FLAV=[["mansikka","#f7a1b8"],["suklaa","#9a6240"],["vanilja","#fbefc8"],["mustikka","#a58ce0"],["minttu","#9ee0c0"],["sitruuna","#ffe27a"],["vadelma","#ef6380"]];
function drawScoop(c,x,y,r,col){ c.beginPath(); c.moveTo(x-r,y+r*0.35); c.bezierCurveTo(x-r*1.12,y-r*1.25,x+r*1.12,y-r*1.25,x+r,y+r*0.35);
  for (let i=0;i<5;i++){ const px=x+r-i*r*0.4; c.quadraticCurveTo(px-r*0.2,y+r*0.78,px-r*0.4,y+r*0.35); } c.closePath(); c.fillStyle=col; c.fill(); c.stroke();
  c.save(); c.globalAlpha=0.45; ell(c,x-r*0.4,y-r*0.35,r*0.16,r*0.1,-0.6,"#fff",false); c.restore(); }
function drawIceCream(c,x,y,s,o={}){ // y = alareuna
  c.save(); _line(c,s*0.6);
  if (o.cut!=null){ const R=s*0.055; c.beginPath(); c.moveTo(x-s,o.cut); for (let px=x-s*0.32;px<x+s*0.32;px+=R*2){ c.lineTo(px,o.cut); c.arc(px+R,o.cut,R,Math.PI,0,true); } c.lineTo(x+s,o.cut); c.lineTo(x+s,y+s); c.lineTo(x-s,y+s); c.closePath(); c.clip(); }
  const base=o.base||"tötterö"; let yT;
  if (base==="kuppi"){ poly(c,[[x-s*0.24,y-s*0.42],[x+s*0.24,y-s*0.42],[x+s*0.17,y],[x-s*0.17,y]],"#5bb8e8"); for (const [dx,dy] of [[-0.12,-0.3],[0.08,-0.25],[-0.03,-0.12],[0.12,-0.1],[-0.1,-0.06]]) circ(c,x+dx*s,y+dy*s,s*0.022,"#fffdf6",false);
    rrect(c,x-s*0.26,y-s*0.47,s*0.52,s*0.065,s*0.025,"#3d8fd6"); yT=y-s*0.46; }
  else { const tc=base==="suklaa"?"#7a4a2a":"#e3a857"; poly(c,[[x-s*0.19,y-s*0.56],[x+s*0.19,y-s*0.56],[x,y]],tc);
    c.save(); c.beginPath(); c.moveTo(x-s*0.19,y-s*0.56); c.lineTo(x+s*0.19,y-s*0.56); c.lineTo(x,y); c.closePath(); c.clip(); c.strokeStyle=shadeC(base==="suklaa"?"#7a4a2a":"#e3a857",0.72); c.lineWidth=s*0.012;
      for (let k=-6;k<=6;k++){ c.beginPath(); c.moveTo(x+k*s*0.07-s*0.3,y-s*0.6); c.lineTo(x+k*s*0.07+s*0.3,y); c.stroke(); c.beginPath(); c.moveTo(x+k*s*0.07+s*0.3,y-s*0.6); c.lineTo(x+k*s*0.07-s*0.3,y); c.stroke(); } c.restore();
    poly(c,[[x-s*0.19,y-s*0.56],[x+s*0.19,y-s*0.56],[x,y]],null); rrect(c,x-s*0.215,y-s*0.62,s*0.43,s*0.07,s*0.03,tc); yT=y-s*0.6; }
  let tx=null, ty=null, tr=null;
  if (o.s1){ drawScoop(c,x,yT-s*0.08,s*0.2,o.s1); tx=x; ty=yT-s*0.08; tr=s*0.2; }
  if (o.s2){ drawScoop(c,x+s*0.01,yT-s*0.33,s*0.18,o.s2); tx=x+s*0.01; ty=yT-s*0.33; tr=s*0.18; }
  if (tx!=null){
    if (o.top==="kastike"){ c.beginPath(); c.moveTo(tx-tr*0.98,ty-tr*0.05); c.bezierCurveTo(tx-tr*1.1,ty-tr*1.25,tx+tr*1.1,ty-tr*1.25,tx+tr*0.98,ty-tr*0.05);
      for (let i=0;i<4;i++){ const px=tx+tr*0.98-i*tr*0.49; c.quadraticCurveTo(px-tr*0.25,ty+tr*(i%2?0.2:0.55),px-tr*0.49,ty-tr*0.05); } c.closePath(); c.fillStyle="#5a3420"; c.fill(); c.stroke(); }
    if (o.top==="strösselit"){ const r=srand(11); for (let i=0;i<26;i++){ const a=Math.PI*(1.05+0.9*r()), rr=tr*(0.25+0.6*r()); c.save(); c.translate(tx+Math.cos(a)*rr,ty+Math.sin(a)*rr*0.9); c.rotate(r()*TAU); c.fillStyle=FX_COLORS[i%FX_COLORS.length]; c.fillRect(-s*0.014,-s*0.005,s*0.028,s*0.01); c.restore(); } }
    if (o.top==="keksi"){ c.save(); c.translate(tx+tr*0.35,ty-tr*0.7); c.rotate(0.35); rrect(c,-s*0.03,-s*0.2,s*0.06,s*0.24,s*0.01,"#e3a857"); c.strokeStyle=shadeC("#e3a857",0.7); for (let k=1;k<5;k++){ c.beginPath(); c.moveTo(-s*0.03,-s*0.2+k*s*0.045); c.lineTo(s*0.03,-s*0.2+k*s*0.045); c.stroke(); } c.restore(); }
    if (o.top==="kirsikka"){ const cx=tx+s*0.01, cy=ty-tr*0.92; c.beginPath(); c.moveTo(cx,cy-s*0.04); c.quadraticCurveTo(cx+s*0.01,cy-s*0.11,cx+s*0.06,cy-s*0.13); c.stroke(); circ(c,cx,cy,s*0.055,"#d9304a"); circ(c,cx-s*0.018,cy-s*0.018,s*0.013,"#fff",false); } }
  c.restore(); }
const scoopIcon=(c,w,h,o)=>{ c.save(); _line(c,w*0.8); drawScoop(c,w/2,h/2,w*0.42,o.c); c.restore(); };
/* Jäätelön päällinen isona valintakorttiin */
function drawTopIcon(c,v,w,h){ const x=w/2, y=h/2; c.save(); _line(c,w*0.8);
  if (v==="strösselit") drawDeco(c,"strösselit",w,h);
  if (v==="kirsikka"){ c.beginPath(); c.moveTo(x,y-h*0.05); c.quadraticCurveTo(x+w*0.02,y-h*0.3,x+w*0.2,y-h*0.38); c.stroke(); circ(c,x,y+h*0.12,w*0.26,"#d9304a"); circ(c,x-w*0.1,y+h*0.03,w*0.05,"#fff",false); }
  if (v==="kastike"){ c.beginPath(); c.moveTo(x-w*0.4,y+h*0.02); c.bezierCurveTo(x-w*0.42,y-h*0.36,x+w*0.42,y-h*0.36,x+w*0.4,y+h*0.02); [[0.27,0.3],[0.13,0.05],[0,0.24],[-0.13,0.05],[-0.27,0.34]].reduce((px,[dx,dy])=>{ const nx=x+dx*w-w*0.065; c.bezierCurveTo(px,y+h*(dy+0.1),nx,y+h*(dy+0.1),nx,y+h*0.02); return nx; },x+w*0.4); c.closePath(); c.fillStyle="#5a3420"; c.fill(); c.stroke(); ell(c,x-w*0.2,y-h*0.12,w*0.07,h*0.03,-0.5,"#a87650",false); }
  if (v==="keksi"){ c.translate(x,y); c.rotate(0.6); rrect(c,-w*0.14,-h*0.42,w*0.28,h*0.84,w*0.03,"#e3a857"); c.strokeStyle=shadeC("#e3a857",0.7); c.beginPath(); for (let k=1;k<7;k++){ c.moveTo(-w*0.14,-h*0.42+k*h*0.12); c.lineTo(w*0.14,-h*0.42+k*h*0.12); } c.moveTo(0,-h*0.42); c.lineTo(0,h*0.42); c.stroke(); }
  c.restore(); }
const flavOpts = FLAV.map(([n,c])=>({n,c}));
const IceGame = makeBuilder({
  steps:[
    { q:"Tötterö vai <b>kuppi</b>?", key:"base", opts:[{n:"tötterö",v:"tötterö",c:"#e3a857"},{n:"suklaatötterö",v:"suklaa",c:"#7a4a2a"},{n:"kuppi",v:"kuppi",c:"#5bb8e8"}], icon:(c,w,h,o)=>drawIceCream(c,w/2,h*0.95,h*1.2,{base:o.v}) },
    { q:"Mikä <b>maku</b>?", key:"s1", bg:true, opts:flavOpts, icon:scoopIcon },
    { q:"Vielä <b>toinen</b> pallo?", key:"s2", bg:true, opts:flavOpts, icon:scoopIcon },
    { q:"Mitä <b>päälle</b>?", key:"top", opts:[{n:"kirsikka",v:"kirsikka",c:"#d9304a"},{n:"strösselit",v:"strösselit",c:"#a27bd6"},{n:"suklaakastike",v:"kastike",c:"#5a3420"},{n:"keksi",v:"keksi",c:"#e3a857"}],
      icon:(c,w,h,o)=>drawTopIcon(c,o.v,w,h) } ],
  bg(c,g){ c.fillStyle="#d8f0f7"; c.fillRect(0,0,W,H); c.fillStyle="#c4e6f2"; for (let i=0;i<10;i++) if (i%2) c.fillRect(i/10*W,0,W/10,H);
    const ty=g.y+g.s*0.42; c.fillStyle="#f7c6d4"; c.fillRect(0,ty,W,H-ty); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,ty); c.lineTo(W,ty); c.stroke(); },
  scene(c,st,g){ const f=this.fin, s=g.s*0.8, y=g.y+g.s*0.42;
    ell(c,g.x,y,g.s*0.16,g.s*0.03,0,"#c98b5a");
    drawIceCream(c,g.x,y,s,{base:st.base&&st.base.v,s1:st.s1&&st.s1.c,s2:st.s2&&st.s2.c,top:st.top&&st.top.v,cut:f&&f.bites?y-s*1.32+f.bites*(s*1.36/5):null}); },
  finStart(){ const f=this.fin; f.bites=0; f.eat={kind:pick(EATERS),t:0,lean:0}; f.mood={mouth:"open"};
    for (let i=0;i<5;i++) later(1600+i*850,()=>{ f.eat.lean=0.001; Snd.munch(); later(250,()=>{ f.bites=i+1; const g=bGeom(this); burst(g.x+g.s*0.1,g.y-g.s*0.3+i*g.s*0.15,10,{color:"#fffdf6",max:200}); }); });
    later(6200,()=>{ f.mood={eyes:"happy",mouth:"smile"}; celebrate("Nam nam! Kiitos!"); }); later(9000,()=>this.round()); },
  finUpdate(dt){ const e=this.fin.eat; e.t+=dt; if (e.lean>0){ e.lean+=dt*3.3; if (e.lean>=1) e.lean=0; } },
  finDraw(c,g){ const f=this.fin; eaterDraw(this,g,f.eat.lean>0?{mouth:"open"}:f.mood); }
});

/* -------------------------------- PIZZA -------------------------------- */
function drawTopping(c,k,x,y,s,rot){ c.save(); c.translate(x,y); c.rotate(rot);
  if (k==="salami"){ circ(c,0,0,s*0.055,"#c0392b"); c.fillStyle="#f3b0a0"; for (const [dx,dy] of [[-0.02,-0.015],[0.02,0.01],[-0.005,0.025]]){ c.beginPath(); c.arc(dx*s,dy*s,s*0.008,0,TAU); c.fill(); } }
  if (k==="kinkku") rrect(c,-s*0.045,-s*0.035,s*0.09,s*0.07,s*0.015,"#f4a3a8");
  if (k==="sieni"){ c.beginPath(); c.arc(0,0,s*0.045,Math.PI,0); c.lineTo(s*0.015,0); c.lineTo(s*0.015,s*0.04); c.lineTo(-s*0.015,s*0.04); c.lineTo(-s*0.015,0); c.closePath(); c.fillStyle="#eadbc8"; c.fill(); c.stroke(); }
  if (k==="ananas") poly(c,[[-s*0.04,-s*0.03],[s*0.04,-s*0.03],[s*0.025,s*0.03],[-s*0.025,s*0.03]],"#ffd84a");
  if (k==="oliivi"){ circ(c,0,0,s*0.03,"#3a3640"); circ(c,0,0,s*0.012,"#ffe08a",false); }
  if (k==="paprika"){ c.lineWidth=s*0.03; c.beginPath(); c.arc(0,0,s*0.04,0,Math.PI*1.2); c.stroke(); c.lineWidth=s*0.018; c.strokeStyle="#4caf50"; c.stroke(); }
  if (k==="tomaatti"){ circ(c,0,0,s*0.05,"#e8463a"); c.fillStyle="#ffb3a0"; for (let i=0;i<4;i++){ const a=i/4*TAU+0.4; c.beginPath(); c.ellipse(Math.cos(a)*s*0.024,Math.sin(a)*s*0.024,s*0.01,s*0.006,a,0,TAU); c.fill(); } }
  c.restore(); }
function drawPizza(c,x,y,s,o={}){ const R=s*0.5, bake=o.bake||0; c.save(); _line(c,s*0.45);
  if (o.eaten){ c.beginPath(); c.rect(x-R*1.3,y-R*1.3,R*2.6,R*2.6); c.moveTo(x,y); c.arc(x,y,R*1.2,-0.35,0.45); c.closePath(); c.clip("evenodd"); }
  circ(c,x,y,R,bake>0.5?"#d99a4e":"#ecc489"); circ(c,x,y,R*0.84,"#d9473a",false);
  c.beginPath(); for (let i=0;i<=40;i++){ const a=i/40*TAU, rr=R*(0.76+0.04*Math.sin(a*7)+0.02*Math.cos(a*5)); const px=x+Math.cos(a)*rr, py=y+Math.sin(a)*rr; i?c.lineTo(px,py):c.moveTo(px,py); } c.closePath(); c.fillStyle="#ffe08a"; c.fill();
  if (bake>0){ c.save(); c.globalAlpha=bake*0.6; const r=srand(5); for (let i=0;i<14;i++){ const a=r()*TAU, rr=Math.sqrt(r())*R*0.7; circ(c,x+Math.cos(a)*rr,y+Math.sin(a)*rr,R*(0.03+0.03*r()),"#e0a040",false); } c.restore(); }
  (o.tops||[]).forEach((tp,slot)=>{ const r=srand(slot*31+7); for (let k=0;k<24;k++) if (k%3===slot){ const a=k*2.39996+0.3, rr=R*0.7*Math.sqrt((k+0.5)/24); drawTopping(c,tp,x+Math.cos(a)*rr,y+Math.sin(a)*rr,s,r()*TAU); } });
  circ(c,x,y,R,null); c.restore();
  if (o.eaten){ c.save(); _line(c,s*0.45); c.beginPath(); c.moveTo(x+Math.cos(-0.35)*R,y+Math.sin(-0.35)*R); c.lineTo(x,y); c.lineTo(x+Math.cos(0.45)*R,y+Math.sin(0.45)*R); c.stroke(); c.restore(); } }
const PTOPS=[["salami","#c0392b"],["kinkku","#f4a3a8"],["sieni","#eadbc8"],["ananas","#ffd84a"],["oliivi","#3a3640"],["paprika","#4caf50"],["tomaatti","#e8463a"]];
const pizzaStep = i => ({ q:"Mitä <b>pizzaan</b>?", apply(st,o){ st.tops=(st.tops||[]).concat(o.v); }, opts(st){ return PTOPS.filter(([n])=>!(st.tops||[]).includes(n)).map(([n,c])=>({n,v:n,c})); },
  icon:(c,w,h,o)=>{ c.save(); _line(c,w*0.8); drawTopping(c,o.v,w/2,h/2,w*7,0.3); c.restore(); } });
const PizzaGame = makeBuilder({
  init:()=>({tops:[]}),
  steps:[pizzaStep(0),pizzaStep(1),pizzaStep(2)],
  bg(c,g){ c.fillStyle="#fbe3c4"; c.fillRect(0,0,W,H); c.fillStyle="#f4d2a8"; for (let i=0;i<8;i++) for (let j=0;j<6;j++) if ((i+j)%2) c.fillRect(i/8*W,j/6*H*0.5,W/8,H/12);
    const ty=H*0.5; c.fillStyle="#b97a45"; c.fillRect(0,ty,W,H-ty); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,ty); c.lineTo(W,ty); c.stroke(); },
  scene(c,st,g){ const f=this.fin, s=g.s*0.82; let x=g.x, y=g.y+g.s*0.04, sc=1, vis=true;
    if (f){ const t=f.t; if (t>1.2 && t<1.9){ const k=ease((t-1.2)/0.7); y-=k*g.s*0.25; sc=1-0.55*k; } else if (t>=1.9 && t<4.4) vis=false; else if (t>=4.4 && t<5.1){ const k=1-ease((t-4.4)/0.7); y-=k*g.s*0.25; sc=1-0.55*k; } }
    if (f && f.t>0.9 && f.t<5.4) this.drawOven(c,g,f);
    if (vis){ c.save(); c.translate(x,y); c.scale(sc,sc); c.lineWidth=5*U; c.strokeStyle=INK; circ(c,0,0,s*0.56,"#c98b5a"); drawPizza(c,0,0,s,{tops:st.tops,bake:f&&f.t>4.4?1:0,eaten:f&&f.eaten}); c.restore(); } },
  finStart(){ const f=this.fin; f.eat=null; f.mood={mouth:"open"};
    later(1400,()=>Snd.tone(300,0.5,"sine",0.12,0,0.6));
    for (let i=0;i<12;i++) later(2000+i*190,()=>Snd.noise(0.05,0.07,3500+Math.random()*2000,0,2));
    later(4300,()=>{ Snd.note(10,0.5,"sine",0.17); Snd.note(10,0.6,"sine",0.25,0.3); say("Pizza on valmis!"); });
    later(5500,()=>{ f.eat={kind:pick(EATERS),t:0,lean:0}; });
    later(6900,()=>{ f.eat.lean=0.001; Snd.munch(); later(300,()=>{ f.eaten=true; }); });
    later(7700,()=>{ f.mood={eyes:"happy",mouth:"smile"}; celebrate("Nam! Herkullista pizzaa!"); }); later(10500,()=>this.round()); },
  finUpdate(dt){ const e=this.fin.eat; if (!e) return; e.t+=dt; if (e.lean>0){ e.lean+=dt*3; if (e.lean>=1) e.lean=0; } },
  finDraw(c,g){ const f=this.fin; if (f.eat) eaterDraw(this,g,f.eat.lean>0?{mouth:"open"}:f.mood); }
});
PizzaGame.drawOven=function(c,g,f){ const t=f.t, a=t<1.3?(t-0.9)/0.4:t>5.0?(5.4-t)/0.4:1, ox=g.x, oy=g.y-g.s*0.2, ow=g.s*0.9, oh=g.s*0.62;
  c.save(); c.globalAlpha=clamp(a,0,1); _line(c,g.s*0.5);
  rrect(c,ox-ow/2,oy-oh/2,ow,oh,g.s*0.05,"#c0563f"); c.strokeStyle="rgba(74,30,20,.4)"; c.lineWidth=3*U;
  for (let r=1;r<6;r++){ const yy=oy-oh/2+r*oh/6; c.beginPath(); c.moveTo(ox-ow/2,yy); c.lineTo(ox+ow/2,yy); c.stroke(); for (let k=0;k<6;k++){ const xx=ox-ow/2+(k+(r%2?0.5:0))*ow/6; c.beginPath(); c.moveTo(xx,yy-oh/6); c.lineTo(xx,yy); c.stroke(); } }
  _line(c,g.s*0.5); const mw=ow*0.62, mh=oh*0.5; c.beginPath(); c.moveTo(ox-mw/2,oy+mh/2); c.lineTo(ox-mw/2,oy-mh*0.1); c.quadraticCurveTo(ox-mw/2,oy-mh/2,ox,oy-mh/2); c.quadraticCurveTo(ox+mw/2,oy-mh/2,ox+mw/2,oy-mh*0.1); c.lineTo(ox+mw/2,oy+mh/2); c.closePath(); c.fillStyle="#3a2a20"; c.fill(); c.stroke();
  if (t>1.9 && t<4.4){ const fl=0.5+0.5*Math.sin(t*14); c.save(); c.globalAlpha*=0.55+0.25*fl; for (let i=-2;i<=2;i++) ell(c,ox+i*mw*0.17,oy+mh*0.38,mw*0.07,mh*(0.22+0.08*Math.sin(t*9+i)),0,i%2?"#ffc845":"#f79d4a",false); c.restore();
    c.save(); c.translate(ox,oy+mh*0.2); c.scale(1,0.4); drawPizza(c,0,0,mw*0.62,{tops:this.st.tops,bake:clamp((t-1.9)/2.5,0,1)}); c.restore(); }
  c.restore(); };

/* ------------------------------- AKVAARIO ------------------------------- */
const SEA=[{n:"punainen kala",k:"kala",c:"#ef6351"},{n:"sininen kala",k:"kala",c:"#5bb8e8"},{n:"keltainen kala",k:"kala",c:"#ffc845"},{n:"violetti kala",k:"kala",c:"#a27bd6"},
  {n:"pallokala",k:"pallo",c:"#f7c873"},{n:"raitakala",k:"raita",c:"#f79d4a"},{n:"mustekala",k:"muste",c:"#f59fb8"},{n:"rapu",k:"rapu",c:"#ef6351"},{n:"meritähti",k:"tahti",c:"#f79d4a"},{n:"kilpikonna",k:"konna",c:"#7cc36b"}];
function drawSea(c,k,x,y,s,col,dir=1,t=0){ c.save(); c.translate(x,y); c.scale(dir,1); _line(c,s*0.5); const S_=v=>v*s;
  const eye=(ex,ey,r)=>{ circ(c,ex,ey,r,"#fff"); circ(c,ex+r*0.25,ey,r*0.5,INK,false); };
  if (k==="kala"||k==="raita"){ const wag=Math.sin(t*8)*S_(0.04); poly(c,[[-S_(0.26),0],[-S_(0.46),-S_(0.17)+wag],[-S_(0.46),S_(0.17)+wag]],col); poly(c,[[-S_(0.08),-S_(0.18)],[S_(0.04),-S_(0.3)],[S_(0.12),-S_(0.17)]],shadeC(col,0.85));
    ell(c,0,0,S_(0.32),S_(0.2),0,col);
    if (k==="raita"){ c.save(); c.beginPath(); c.ellipse(0,0,S_(0.32),S_(0.2),0,0,TAU); c.clip(); c.fillStyle="#fffdf6"; for (const sx of [-0.15,0.06]) c.fillRect(S_(sx),-S_(0.25),S_(0.07),S_(0.5)); c.restore(); ell(c,0,0,S_(0.32),S_(0.2),0,null); }
    eye(S_(0.17),-S_(0.05),S_(0.055)); c.beginPath(); c.arc(S_(0.25),S_(0.06),S_(0.04),0.2,1.6); c.stroke(); }
  if (k==="pallo"){ for (let i=0;i<12;i++){ const a=i/12*TAU; poly(c,[[Math.cos(a-0.12)*S_(0.27),Math.sin(a-0.12)*S_(0.27)],[Math.cos(a)*S_(0.37),Math.sin(a)*S_(0.37)],[Math.cos(a+0.12)*S_(0.27),Math.sin(a+0.12)*S_(0.27)]],shadeC(col,0.85)); }
    poly(c,[[-S_(0.26),0],[-S_(0.4),-S_(0.1)],[-S_(0.4),S_(0.1)]],col); circ(c,0,0,S_(0.29),col); eye(S_(0.12),-S_(0.07),S_(0.075)); circ(c,S_(0.25),S_(0.05),S_(0.035),"#e98a6b"); }
  if (k==="muste"){ for (let i=0;i<6;i++){ const bx=-S_(0.18)+i*S_(0.072); c.beginPath(); c.moveTo(bx,S_(0.08)); for (let j=1;j<=6;j++) c.lineTo(bx+Math.sin(t*3+i+j*0.9)*S_(0.04),S_(0.08)+j*S_(0.05)); c.lineWidth=S_(0.07); c.stroke(); c.lineWidth=S_(0.045); c.strokeStyle=col; c.stroke(); _line(c,s*0.5); }
    ell(c,0,-S_(0.06),S_(0.25),S_(0.25),0,col); eye(-S_(0.08),-S_(0.06),S_(0.055)); eye(S_(0.08),-S_(0.06),S_(0.055)); c.beginPath(); c.arc(0,S_(0.04),S_(0.05),0.3,Math.PI-0.3); c.stroke(); }
  if (k==="rapu"){ for (const d of [-1,1]){ for (let i=0;i<3;i++){ c.beginPath(); c.moveTo(d*S_(0.12+i*0.06),S_(0.08)); c.lineTo(d*S_(0.22+i*0.07),S_(0.2)+Math.sin(t*10+i)*S_(0.015)); c.stroke(); }
      c.beginPath(); c.moveTo(d*S_(0.2),-S_(0.04)); c.lineTo(d*S_(0.3),-S_(0.14)); c.stroke(); circ(c,d*S_(0.34),-S_(0.18),S_(0.08),col); poly(c,[[d*S_(0.34),-S_(0.18)],[d*S_(0.46),-S_(0.26)],[d*S_(0.42),-S_(0.12)]],"#d8f3ff",false);
      c.beginPath(); c.moveTo(d*S_(0.06),-S_(0.12)); c.lineTo(d*S_(0.08),-S_(0.24)); c.stroke(); eye(d*S_(0.08),-S_(0.26),S_(0.045)); }
    ell(c,0,0,S_(0.26),S_(0.16),0,col); c.beginPath(); c.arc(0,S_(0.02),S_(0.06),0.3,Math.PI-0.3); c.stroke(); }
  if (k==="tahti"){ drawThing(c,"tähti",0,0,S_(0.85),{color:col}); circ(c,-S_(0.05),-S_(0.02),S_(0.03),INK,false); circ(c,S_(0.05),-S_(0.02),S_(0.03),INK,false); c.beginPath(); c.arc(0,S_(0.03),S_(0.04),0.3,Math.PI-0.3); c.stroke(); }
  if (k==="konna"){ const fl=Math.sin(t*4)*0.4; for (const [fx,fy,r] of [[0.18,0.15,0.6],[-0.18,0.15,-0.6],[0.16,-0.15,-0.6],[-0.18,-0.15,0.6]]) ell(c,S_(fx),S_(fy),S_(0.1),S_(0.05),r+fl,"#a7d88f");
    circ(c,S_(0.33),-S_(0.03),S_(0.1),"#a7d88f"); eye(S_(0.36),-S_(0.06),S_(0.035)); ell(c,0,0,S_(0.28),S_(0.19),0,col);
    c.save(); c.strokeStyle=shadeC(col,0.6); for (const [hx,hy] of [[0,0],[-0.13,-0.05],[0.13,-0.05],[-0.1,0.09],[0.1,0.09]]){ c.beginPath(); for (let i=0;i<6;i++){ const a=i/6*TAU; c.lineTo(S_(hx)+Math.cos(a)*S_(0.06),S_(hy)+Math.sin(a)*S_(0.05)); } c.closePath(); c.stroke(); } c.restore(); }
  c.restore(); }
function tankRect(g){ return {x:g.x-g.s*0.5,y:g.y-g.s*0.4,w:g.s,h:g.s*0.74}; }
const FLOOR_SEA=["rapu","tahti"];
const aquaStep = { q:"Kuka <b>akvaarioon</b>?", opts(st){ return SEA.filter(o=>!st.fish.some(f=>f.n===o.n)); }, icon:(c,w,h,o)=>drawSea(c,o.k,w/2,h/2,h*0.85,o.c),
  apply(st,o){ const floor=FLOOR_SEA.includes(o.k); st.fish.push({n:o.n,k:o.k,c:o.c,u:floor?rand(-0.7,0.7):0.75,v0:floor?0.78:rand(-0.55,0.45),du:(floor?0.12:rand(0.18,0.28))*(Math.random()<0.5?-1:1),ph:rand(0,6),age:0,floor}); } };
const AquaGame = makeBuilder({ noReveal:true,
  init(){ this.bubbles=[]; return {fish:[]}; },
  steps:[aquaStep,aquaStep,aquaStep,aquaStep],
  bg(c,g){ c.fillStyle="#e9f4ea"; c.fillRect(0,0,W,H); const ty=g.y+g.s*0.38; c.fillStyle="#c98b5a"; c.fillRect(0,ty,W,H-ty); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,ty); c.lineTo(W,ty); c.stroke(); },
  scene(c,st,g){ const T=tankRect(g), f=this.fin; c.save(); _line(c,g.s*0.5);
    rrect(c,T.x,T.y,T.w,T.h,g.s*0.03,"#8fd3f0"); c.save(); c.beginPath(); c.roundRect(T.x,T.y,T.w,T.h,g.s*0.03); c.clip();
    c.fillStyle="#7fc6e8"; c.fillRect(T.x,T.y,T.w,T.h*0.12);
    c.fillStyle="#f3d79b"; c.beginPath(); c.moveTo(T.x,T.y+T.h*0.86); for (let i=0;i<=8;i++) c.quadraticCurveTo(T.x+(i-0.5)*T.w/8,T.y+T.h*(0.82+0.03*(i%2)),T.x+i*T.w/8,T.y+T.h*0.86); c.lineTo(T.x+T.w,T.y+T.h); c.lineTo(T.x,T.y+T.h); c.closePath(); c.fill(); c.stroke();
    for (const [px,ph,hh] of [[0.1,0,0.45],[0.17,1,0.3],[0.86,2,0.5],[0.92,3,0.32]]){ c.save(); c.lineWidth=g.s*0.035; c.strokeStyle="#4f9a4a"; c.beginPath(); c.moveTo(T.x+px*T.w,T.y+T.h*0.88); for (let j=1;j<=6;j++) c.lineTo(T.x+px*T.w+Math.sin(this.t*1.5+ph+j)*g.s*0.02,T.y+T.h*(0.88-hh*j/6)); c.stroke(); c.restore(); }
    ell(c,T.x+T.w*0.3,T.y+T.h*0.9,g.s*0.07,g.s*0.04,0,"#a9a6b4");
    // aarrearkku
    const ax=T.x+T.w*0.66, ay=T.y+T.h*0.9, aw=g.s*0.16, open=f?clamp((f.t-0.9)/0.6,0,1):0;
    rrect(c,ax-aw/2,ay-aw*0.45,aw,aw*0.45,aw*0.05,"#9a6240"); if (open>0){ c.save(); c.globalAlpha=open; ell(c,ax,ay-aw*0.45,aw*0.4,aw*0.12,0,"#ffc845",false); c.restore(); }
    c.save(); c.translate(ax-aw/2,ay-aw*0.45); c.rotate(-open*0.9); rrect(c,0,-aw*0.25,aw,aw*0.25,[aw*0.2,aw*0.2,0,0],"#b07448"); c.restore(); rrect(c,ax-aw*0.06,ay-aw*0.4,aw*0.12,aw*0.12,2,"#ffc845");
    for (const b of this.bubbles){ c.globalAlpha=0.7; circ(c,T.x+b.u*T.w,T.y+b.v*T.h,b.r*g.s,"#e8f8ff"); } c.globalAlpha=1;
    for (const fh of st.fish){ const px=g.x+fh.u*g.s*0.4, py=fh.floor?T.y+T.h*0.86:g.y-g.s*0.03+fh.v*g.s*0.25, sc=Math.min(1,fh.age*2)*(f?1.08:1);
      drawSea(c,fh.k,px,py-(fh.k==="rapu"?g.s*0.04:0),g.s*0.32*sc,fh.c,fh.floor&&fh.k!=="rapu"?1:Math.sign(fh.du)||1,this.t+fh.ph); }
    c.restore(); rrect(c,T.x,T.y,T.w,T.h,g.s*0.03,null); c.save(); c.globalAlpha=0.35; c.fillStyle="#fff"; c.fillRect(T.x+T.w*0.04,T.y+T.h*0.15,T.w*0.02,T.h*0.5); c.restore(); c.restore(); },
  tick(dt){ for (const fh of this.st.fish){ fh.age+=dt; const sp=this.fin?2:1; fh.u+=fh.du*dt*sp; if (fh.u>0.85){ fh.u=0.85; fh.du=-Math.abs(fh.du); } if (fh.u<-0.85){ fh.u=-0.85; fh.du=Math.abs(fh.du); } if (!fh.floor) fh.v=fh.v0+Math.sin(this.t*1.3+fh.ph)*0.08; }
    if (Math.random()<dt*(this.fin&&this.fin.t>1?14:1.5)) this.bubbles.push({u:this.fin?0.66+rand(-0.04,0.04):rand(0.05,0.95),v:0.84,r:rand(0.008,0.02)});
    for (const b of this.bubbles){ b.v-=dt*0.25; b.u+=Math.sin(b.v*20)*dt*0.02; } this.bubbles=this.bubbles.filter(b=>b.v>0.08); },
  finStart(){ later(900,()=>{ Snd.tone(220,0.5,"sine",0.12,0,1.6); }); later(1500,()=>celebrate("Hieno akvaario!")); later(7000,()=>this.round()); }
});

/* ------------------------------ ILOTULITUS ------------------------------ */
function drawRocket(c,x,y,s,col){ c.save(); _line(c,s*0.5);
  c.beginPath(); c.moveTo(x,y+s*0.12); c.lineTo(x,y+s*0.45); c.lineWidth=s*0.03; c.strokeStyle="#8a5a35"; c.stroke(); _line(c,s*0.5);
  for (const d of [-1,1]) poly(c,[[x+d*s*0.08,y],[x+d*s*0.2,y+s*0.14],[x+d*s*0.08,y+s*0.1]],shadeC(col,0.8));
  rrect(c,x-s*0.09,y-s*0.3,s*0.18,s*0.42,s*0.03,col); poly(c,[[x-s*0.09,y-s*0.3],[x+s*0.09,y-s*0.3],[x,y-s*0.48]],shadeC(col,0.8));
  for (const k of [-0.18,-0.02]){ c.fillStyle="#fffdf6"; c.fillRect(x-s*0.09,y+k*s,s*0.18,s*0.04); } rrect(c,x-s*0.09,y-s*0.3,s*0.18,s*0.42,s*0.03,null); c.restore(); }
const FW_SHAPES=["peony","heart","double","star","willow"];
const FireGame = makeBuilder({ noReveal:true,
  init(){ this.fw=this.fw||[]; this.shots=this.shots||0; return {}; },
  steps:[{ q:"Minkä <b>värinen</b> raketti?", key:"col", bg:true, opts:colOpts(["punainen","sininen","keltainen","vihreä","violetti","oranssi","pinkki"]), icon:(c,w,h,o)=>{ c.save(); c.translate(w/2,h/2); c.rotate(0.85); drawRocket(c,0,0,h,o.c); c.restore(); }, wait:300 }],
  bg(c,g){ c.fillStyle="#1c2850"; c.fillRect(0,0,W,H); c.fillStyle="#fff7c8"; for (let i=0;i<40;i++){ c.globalAlpha=0.35+0.3*Math.sin(this.t*2+i); c.fillRect(((i*271)%1000)/1000*W,((i*137)%600)/1000*H,3*U,3*U); } c.globalAlpha=1;
    circ(c,W*0.1,H*0.32,H*0.05,"#fff4c2",false);
    const gy=H*0.84; c.fillStyle="#141b38"; for (let i=0;i<14;i++){ const bw=W/14, bh=H*(0.08+0.12*(((i*53)%7)/7)); c.fillRect(i*bw,gy-bh,bw*0.92,bh+H); c.fillStyle="#ffd977"; for (let k=0;k<3;k++) for (let j=0;j<Math.floor(bh/(H*0.04));j++) if ((i+k+j)%3===0) c.fillRect(i*bw+bw*(0.15+k*0.27),gy-bh+H*0.015+j*H*0.04,bw*0.14,H*0.018); c.fillStyle="#141b38"; }
    c.fillStyle="#2c3a2a"; c.fillRect(0,gy,W,H-gy); },
  scene(c,st,g){ const f=this.fin; if (f && f.rk){ if (!f.rk.boom) drawRocket(c,f.rk.x,f.rk.y,g.s*0.42,st.col.c); }
    else drawRocket(c,g.x,H*0.84-g.s*0.2,g.s*0.42,st.col?st.col.c:"#d9dbe6");
    c.save(); c.globalCompositeOperation="lighter"; c.lineCap="round"; for (const p of this.fw){ const k=p.t/p.life; c.globalAlpha=k<0.55?1:Math.max(0,1-(k-0.55)/0.45); c.strokeStyle=c.fillStyle=p.col; c.lineWidth=p.r*(1-k*0.4); c.beginPath(); c.moveTo(p.x-p.vx*0.06,p.y-p.vy*0.06); c.lineTo(p.x,p.y); c.stroke(); }
    for (const fl of this.flash||[]){ c.globalAlpha=Math.max(0,1-fl.t/0.35)*0.6; c.fillStyle="#fff7d6"; c.beginPath(); c.arc(fl.x,fl.y,fl.r*(0.6+fl.t*2),0,TAU); c.fill(); } c.restore(); c.globalAlpha=1; },
  tick(dt){ for (const p of this.fw){ p.t+=dt; p.vx*=Math.pow(0.35,dt); p.vy=p.vy*Math.pow(0.35,dt)+(p.g||70)*U*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; } this.fw=this.fw.filter(p=>p.t<p.life); this.flash=(this.flash||[]).filter(fl=>(fl.t+=dt)<0.35); if (this.fw.length>3000) this.fw.splice(0,this.fw.length-3000); },
  finStart(){ const f=this.fin, g=bGeom(this); this.shots++; f.rk={x:W*0.5,y:H*0.84-g.s*0.15,vy:0,boom:false}; Snd.tone(260,1.1,"sine",0.1,0,4); Snd.noise(1.0,0.08,2500,0,0.6); },
  finUpdate(dt){ const f=this.fin, rk=f.rk; if (!rk || rk.boom) return; rk.vy=Math.min(rk.vy+dt*2,1); rk.y-=H*0.75*dt*(0.6+rk.vy); rk.x+=Math.sin(f.t*5)*0.6*U;
    if (Math.random()<0.8) this.fw.push({x:rk.x+rand(-3,3)*U,y:rk.y+H*0.06,vx:rand(-20,20)*U,vy:rand(40,90)*U,t:0,life:0.5,r:5*U,col:"#ffd977",g:10});
    if (rk.y<H*0.32){ rk.boom=true; this.explode(rk.x,rk.y,this.st.col.c,FW_SHAPES[(this.shots-1)%FW_SHAPES.length],1);
      if (this.shots%4===0) [[0.25,0.3],[0.75,0.28],[0.5,0.18]].forEach(([px,py],i)=>later(450+i*380,()=>this.explode(W*px,H*py,pick(Object.values(BC).slice(0,7)),pick(FW_SHAPES),0.8)));
      later(400,()=>say(this.shots%4===0?"Vau! Iso ilotulitus!":"Pum!")); later(this.shots%4===0?3600:2600,()=>this.round()); } }
});
FireGame.explode=function(x,y,col,shape,big){ const g=bGeom(this), V=g.s*0.62*big, n=shape==="double"?170:150, cols=[col,tint(col,0.5),"#fffdf6"]; (this.flash=this.flash||[]).push({x,y,r:g.s*0.12*big,t:0});
  for (let i=0;i<n;i++){ const a=i/n*TAU; let vx,vy;
    if (shape==="heart"){ const hx=16*Math.sin(a)**3, hy=-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)); vx=hx/17*V; vy=hy/17*V; }
    else if (shape==="star"){ const r=0.55+0.45*Math.abs(Math.cos(a*2.5)); vx=Math.cos(a)*r*V; vy=Math.sin(a)*r*V; }
    else if (shape==="double"){ const r=i%2?1:0.55; vx=Math.cos(a)*r*V; vy=Math.sin(a)*r*V; }
    else { const r=shape==="willow"?rand(0.3,1):Math.sqrt(rand(0.15,1)); vx=Math.cos(a)*r*V; vy=Math.sin(a)*r*V; }
    this.fw.push({x,y,vx,vy,t:0,life:shape==="willow"?2.6:1.9,r:(i%2?9:7)*U*big,col:i%2&&shape==="double"?"#fffdf6":cols[i%3===2?1:0],g:shape==="willow"?110:70}); }
  Snd.boom(); Snd.noise(0.5,0.2,600,0,0.5); for (let i=0;i<10;i++) Snd.noise(0.03,0.08,5000+Math.random()*3000,0.4+Math.random()*0.8,3); };

/* Rekisteröinti: uudet valintaleikit Valitse-tason alkuun, Soittorasia pois (käyttäjän toive 20.12.2026) */
registerGame(3,{name:"Synttärikakku", desc:"Väri, koristeet, kynttilät", icon:(c,w,h)=>drawCake(c,w/2,h*0.86,h*0.98,{col:"#f59fb8",deco:"mansikat",cand:{c:"#5bb8e8"},lit:5}), screen:CakeGame});
registerGame(3,{name:"Oma auto", desc:"Valitse auto ja väri", icon:(c,w,h)=>drawVehicle(c,w/2,h*0.78,w*0.88,{type:"auto",col:"#ef6351",extra:"raidat"}), screen:CarGame});
registerGame(3,{name:"Jäätelö", desc:"Maut ja koristeet", icon:(c,w,h)=>drawIceCream(c,w/2,h*0.96,h*0.74,{base:"tötterö",s1:"#f7a1b8",s2:"#9a6240",top:"kirsikka"}), screen:IceGame});
registerGame(3,{name:"Pizza", desc:"Valitse täytteet", icon:(c,w,h)=>{ c.lineWidth=5; c.strokeStyle=INK; circ(c,w/2,h/2,h*0.45,"#c98b5a"); drawPizza(c,w/2,h/2,h*0.8,{tops:["salami","sieni","oliivi"]}); }, screen:PizzaGame});
registerGame(3,{name:"Akvaario", desc:"Kuka ui akvaarioon?", icon:(c,w,h)=>{ c.lineWidth=5; c.strokeStyle=INK; rrect(c,w*0.08,h*0.15,w*0.84,h*0.7,16,"#8fd3f0"); c.fillStyle="#f3d79b"; c.fillRect(w*0.1,h*0.72,w*0.8,h*0.11);
  drawSea(c,"kala",w*0.36,h*0.4,h*0.42,"#ef6351",1); drawSea(c,"raita",w*0.66,h*0.55,h*0.36,"#f79d4a",-1); }, screen:AquaGame});
registerGame(3,{name:"Ilotulitus", desc:"Valitse raketin väri", icon:(c,w,h)=>{ c.fillStyle="#1c2850"; c.beginPath(); c.roundRect(w*0.06,h*0.06,w*0.88,h*0.88,24); c.fill();
  c.lineCap="round"; c.lineWidth=7; for (let i=0;i<12;i++){ const a=i/12*TAU; c.strokeStyle=FX_COLORS[i%FX_COLORS.length]; c.beginPath(); c.moveTo(w*0.6+Math.cos(a)*h*0.08,h*0.35+Math.sin(a)*h*0.08); c.lineTo(w*0.6+Math.cos(a)*h*0.24,h*0.35+Math.sin(a)*h*0.24); c.stroke(); }
  drawRocket(c,w*0.28,h*0.62,h*0.5,"#ef6351"); }, screen:FireGame});
{ const NEW=["Synttärikakku","Oma auto","Jäätelö","Pizza","Akvaario","Ilotulitus"], L3=LEVELS[3];
  const keep=L3.games.filter(g=>g.name!=="Soittorasia").sort((a,b)=>(NEW.includes(a.name)?0:1)-(NEW.includes(b.name)?0:1)); L3.games.length=0; L3.games.push(...keep); }

/* =========================================================================
   VANHAT VALITSE-LEIKIT UUDELLA TYYLILLÄ (20.12.2026)
   Ruoki eläin, Pue koira, Etsi oikea ja Muistipeli piirretään nyt omilla
   maisemillaan, kysymys on valkoisessa lapussa ja valinnasta tulee iso palkinto.
   Alkuperäiset (games.js) jäävät koskematta; tässä vaihdetaan vain näkymä.
   ========================================================================= */
function promptChip(q){ return `<span style="display:inline-block;background:#fffdf6;color:#2d2a32;text-shadow:none;border:4px solid #2d2a32;border-radius:18px;padding:.1em .6em;">${q}</span>`; }
/* Eläin kokonaisena: jalat, vartalo, kädet ja pää (u = koko, fy = jalkojen taso) */
function drawCritter(c,kind,x,fy,u,mood={},o={}){ const a=ANIMALS[kind]||ANIMALS.koira, bob=o.bob||0;
  c.save(); _line(c,u*0.9);
  for (const d of [-1,1]) ell(c,x+d*u*0.12,fy-u*0.04,u*0.11,u*0.055,0,a.col);
  for (const d of [-1,1]) ell(c,x+d*u*0.22,fy-u*0.36-bob*0.5+(o.armsUp?-u*0.14:0),u*0.06,u*0.13,d*(o.armsUp?-2.5:0.5),a.col);
  ell(c,x,fy-u*0.32-bob*0.5,u*0.22,u*0.27,0,a.col); ell(c,x,fy-u*0.28-bob*0.5,u*0.13,u*0.17,0,a.col2,false);
  c.restore(); drawAnimal(c,kind,x,fy-u*0.8-bob,u*0.56,mood); }
/* Teemataustat */
function bgMeadow(c,t){ c.fillStyle="#bfe6f7"; c.fillRect(0,0,W,H); circ(c,W*0.9,H*0.14,H*0.07,"#ffd34d",false); drawThing(c,"pilvi",W*0.2,H*0.16,100*U); drawThing(c,"pilvi",W*0.62,H*0.1,80*U);
  c.lineWidth=5*U; c.strokeStyle=INK; c.fillStyle="#a6dc8f"; c.beginPath(); c.moveTo(0,H*0.6); c.quadraticCurveTo(W*0.25,H*0.42,W*0.55,H*0.58); c.quadraticCurveTo(W*0.8,H*0.46,W,H*0.56); c.lineTo(W,H); c.lineTo(0,H); c.closePath(); c.fill(); c.stroke();
  c.fillStyle="#8fd18a"; c.fillRect(0,H*0.68,W,H); c.beginPath(); c.moveTo(0,H*0.68); c.lineTo(W,H*0.68); c.stroke();
  for (let i=0;i<9;i++){ const x=(i+0.5)/9*W; drawThing(c,"kukka",x+((i*37)%20-10)*U,H*(0.92+((i*13)%5)/100),36*U,{color:FX_COLORS[i%FX_COLORS.length]}); } }
function bgKitchen(c){ c.fillStyle="#fbe3c4"; c.fillRect(0,0,W,H); c.fillStyle="#f4d2a8"; for (let i=0;i<10;i++) for (let j=0;j<6;j++) if ((i+j)%2) c.fillRect(i/10*W,j/6*H*0.62,W/10,H*0.62/6);
  c.fillStyle="#b97a45"; c.fillRect(0,H*0.62,W,H); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,H*0.62); c.lineTo(W,H*0.62); c.stroke(); }
function bgRoom(c,wall="#f3e3ff",stripe="#ead3fb",floor="#d9b48a"){ c.fillStyle=wall; c.fillRect(0,0,W,H); c.fillStyle=stripe; for (let i=0;i<14;i++) if (i%2) c.fillRect(i/14*W,0,W/14,H*0.78);
  c.fillStyle=floor; c.fillRect(0,H*0.78,W,H); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,H*0.78); c.lineTo(W,H*0.78); c.stroke();
  c.strokeStyle="rgba(74,52,38,.3)"; c.lineWidth=3*U; for (let i=1;i<10;i++){ c.beginPath(); c.moveTo(i/10*W,H*0.78); c.lineTo(i/10*W+(i-5)*W*0.02,H); c.stroke(); } }
function bgPlay(c){ c.fillStyle="#d8f0f7"; c.fillRect(0,0,W,H); c.fillStyle="#c4e6f2"; for (let i=0;i<12;i++) if (i%2) c.fillRect(i/12*W,0,W/12,H);
  c.lineWidth=3*U; c.strokeStyle=INK; c.beginPath(); c.moveTo(0,H*0.06); c.quadraticCurveTo(W/2,H*0.14,W,H*0.06); c.stroke();
  for (let i=0;i<14;i++){ const k=(i+0.5)/14, px=k*W, py=H*0.06+H*0.08*4*k*(1-k); poly(c,[[px-W*0.02,py],[px+W*0.02,py],[px,py+H*0.05]],FX_COLORS[i%FX_COLORS.length]); } }

/* ------------------------------ RUOKI ELÄIN ------------------------------ */
const FOOD_COL={omena:"#ef6351",banaani:"#ffc845",porkkana:"#f79d4a",juusto:"#ffd84a",mansikka:"#ef6351",leipä:"#d9a066",kakku:"#f59fb8"};
const FeedGame = makeBuilder({ noReveal:true,
  init(){ const pool=TALKERS.filter(k=>k!==this.lastKind); const kind=pick(pool); this.lastKind=kind; this.enter=0; return {kind}; },
  steps:[{ q(st){ return `Mitä <b>${ANIMALS[st.kind].name}</b> syö?`; }, key:"food", wait:300, greet(st){ return st.kind; }, // eläin tervehtii ennen kysymystä
     opts:()=>FOODS.map(f=>({n:f,v:f,c:FOOD_COL[f]||"#ffc845",say:capFi(f)+"!"})), icon:(c,w,h,o)=>drawThing(c,o.v,w/2,h/2,h*0.8) }],
  bg(c){ bgMeadow(c,this.t); },
  scene(c,st,g){ const f=this.fin, fy=g.y+g.s*0.42, u=g.s*0.78, ent=ease(Math.min(1,this.enter)), x=g.x-(1-ent)*(g.x+u);
    // piknikliina ja lautanen
    c.save(); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.ellipse(g.x,fy+g.s*0.02,g.s*0.5,g.s*0.09,0,0,TAU); c.fillStyle="#ef6351"; c.fill(); c.clip();
    c.fillStyle="#fffdf6"; for (let i=-8;i<8;i++) for (let j=-2;j<2;j++) if ((i+j)%2===0) c.fillRect(g.x+i*g.s*0.07,fy+g.s*0.02+j*g.s*0.045,g.s*0.07,g.s*0.045); c.restore(); c.lineWidth=5*U; c.strokeStyle=INK; c.beginPath(); c.ellipse(g.x,fy+g.s*0.02,g.s*0.5,g.s*0.09,0,0,TAU); c.stroke();
    let mood={mouth:"o"}, bob=Math.sin(this.t*2)*3*U, arms=false;
    if (this.enter<1) bob=Math.abs(Math.sin(this.t*10))*8*U;
    if (f){ const t=f.t; if (t<0.8) mood={mouth:"open"}; else if (t<2.4) mood={mouth:Math.floor((t-0.8)*4)%2?"smile":"open",eyes:"happy"}; else { mood={mouth:"open",eyes:"happy"}; bob=Math.abs(Math.sin(t*7))*u*0.08; arms=true; } }
    drawCritter(c,st.kind,x,fy,u,mood,{bob,armsUp:arms});
    ell(c,g.x+u*0.36,fy-u*0.02,u*0.16,u*0.045,0,"#fffdf6");
    if (f && st.food){ const t=f.t, mx=x, my=fy-u*0.8-bob+u*0.56*0.2, k=t<0.8?ease(t/0.8):1, x0=W*0.72, y0=H*0.5;
      const bites=t<0.8?0:Math.min(3,Math.floor((t-0.8)/0.5)+1), sc=[1,0.7,0.4,0][bites]; if (sc>0) drawThing(c,st.food.v,x0+(mx-x0)*k,y0+(my-y0)*k-Math.sin(k*Math.PI)*H*0.15,u*0.32*(1-0.3*k)*sc); } },
  tick(dt){ if (this.enter<1){ this.enter+=dt*0.9; } },
  finStart(){ Snd.tone(420,0.5,"sine",0.12,0,2); for (let i=0;i<3;i++) later(800+i*500,()=>Snd.munch());
    later(2400,()=>{ const g=bGeom(this); for (let i=0;i<10;i++) burst(g.x+rand(-0.2,0.2)*g.s,g.y-g.s*0.25,4,{color:"#ef6351"}); celebrate("Nam nam! Kiitos!"); });
    later(5600,()=>this.round()); }
});

/* ------------------------------- PUE KOIRA ------------------------------- */
const HOLD_ITEMS=[{n:"ilmapallo",v:"ilmapallo",c:"#ef6351"},{n:"kukka",v:"kukka",c:"#f59fb8"},{n:"nalle",v:"nalle",c:"#d9a066"},{n:"sydän",v:"sydän",c:"#ef6351"},{n:"tähti",v:"tähti",c:"#ffc845"}];
function drawHeld(c,v,x,y,s){ if (v==="ilmapallo"){ c.save(); _line(c,s); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+s*0.1,y-s*0.4,x,y-s*0.7); c.stroke(); c.restore(); ell(c,x,y-s*0.95,s*0.24,s*0.3,0,"#ef6351"); ell(c,x-s*0.08,y-s*1.05,s*0.05,s*0.08,-0.4,"#fff",false); }
  else if (v==="kukka") drawThing(c,"kukka",x,y-s*0.3,s*0.8,{color:"#f59fb8"}); else if (v==="nalle") drawThing(c,"nalle",x,y-s*0.15,s*0.6); else drawThing(c,v,x,y-s*0.2,s*0.55,{color:v==="sydän"?"#ef6351":"#ffc845"}); }
function dogScene(c,x,headY,s,wear,mood,hold,t){ drawDogBody(c,x,headY,s,wear,mood); if (hold){ const r=s*0.4; drawHeld(c,hold,x+r*0.95,headY+r*(mood.wave?0.62:1.05),s*0.6); } }
const WEAR_Q={hattu:"Mikä <b>hattu</b>?",huivi:"Minkä värinen <b>huivi</b>?",lasit:"Mitkä <b>lasit</b>?"};
// Tanssi mahtuu kierrokseen: dur = pituus sekunteina (16 tahtiosaa, viimeinen sävel jää soimaan)
function playDance(dur=7.7){ const B=dur/32, mel=[72,76,79,76,77,81,84,81,79,83,86,83,84,79,76,72]; const ch=[[48,60,64,67],[53,60,65,69],[55,59,62,67],[48,60,64,67]];
  for (let i=0;i<32;i++){ const tt=i*B; if (i%4===0) Synth.kick(tt,0.4); if (i%8===4) Synth.snare(tt,0.2); Synth.hat(tt,0.06); }
  mel.forEach((m,i)=>Synth.piano(m,i*B*2,0.15,0.5)); ch.forEach((cc,i)=>cc.forEach(m=>Synth.piano(m,i*8*B,0.05,B*8))); return dur; }
const DressGame = makeBuilder({
  init:()=>({}),
  steps:[...WEAR_STEPS.map((stp,i)=>({ greet:()=>i?null:"koira", q:WEAR_Q[stp.key]||stp.q, key:stp.key, bg:stp.key==="huivi",
      opts:stp.items.map(([v,label],i)=>({n:label.toLowerCase(),v,c:stp.key==="huivi"?v:FX_COLORS[i%FX_COLORS.length]})),
      icon(c,w,h,o){ stp.art(c,o.v,w,h); } })),
    { q:"Mitä koiralle <b>käteen</b>?", key:"hold", opts:HOLD_ITEMS, icon:(c,w,h,o)=>drawHeld(c,o.v,w/2,h*0.85,h*0.7) } ],
  bg(c,g){ bgRoom(c); const f=this.fin; c.lineWidth=5*U; c.strokeStyle=INK;
    // ikkuna ja taulu
    rrect(c,W*0.06,H*0.16,W*0.12,H*0.22,8*U,"#bfe6f7"); c.beginPath(); c.moveTo(W*0.12,H*0.16); c.lineTo(W*0.12,H*0.38); c.moveTo(W*0.06,H*0.27); c.lineTo(W*0.18,H*0.27); c.stroke();
    ell(c,g.x,g.y+g.s*0.44,g.s*0.42,g.s*0.07,0,"#a27bd6");
    if (f && f.t>0.8){ const k=Math.min(1,(f.t-0.8)/0.6); c.save(); c.globalAlpha=0.3*k; c.fillStyle="#1a1226"; c.fillRect(0,0,W,H); c.restore();
      for (let i=0;i<4;i++){ c.save(); c.globalAlpha=0.22*k; c.fillStyle=FX_COLORS[(i+Math.floor(this.t*2))%FX_COLORS.length]; const sx=W*(0.2+i*0.2)+Math.sin(this.t*1.5+i)*W*0.08; c.beginPath(); c.moveTo(sx-W*0.02,0); c.lineTo(sx+W*0.02,0); c.lineTo(g.x+W*0.14*(i-1.5)+W*0.08,H); c.lineTo(g.x+W*0.14*(i-1.5)-W*0.08,H); c.closePath(); c.fill(); c.restore(); }
      const x=W/2, y=H*0.12, r=30*U; c.save(); c.globalAlpha=k; c.lineWidth=3*U; c.beginPath(); c.moveTo(x,0); c.lineTo(x,y-r); c.stroke(); circ(c,x,y,r,"#d9dbe6"); c.fillStyle="#fffdf6"; for (let i=-2;i<=2;i++) for (let j=-2;j<=2;j++) if ((i+j+Math.floor(this.t*6))%3===0) c.fillRect(x+i*r*0.35-r*0.12,y+j*r*0.35-r*0.12,r*0.24,r*0.24); c.restore(); } },
  scene(c,st,g){ const f=this.fin, s=g.s*0.6, dance=f&&f.t>0.8; let x=g.x, hy=g.y-g.s*0.12, tilt=0;
    const just=this.pop<1; if (dance){ hy-=Math.abs(Math.sin(f.t*Math.PI*2.1))*g.s*0.05; tilt=Math.sin(f.t*Math.PI*2.1)*0.1; } else if (just) hy-=Math.sin(this.pop*Math.PI)*g.s*0.03;
    c.save(); c.translate(x,g.y+g.s*0.42); c.rotate(tilt); c.translate(-x,-(g.y+g.s*0.42));
    dogScene(c,x,hy,s,{hattu:st.hattu&&st.hattu.v,huivi:st.huivi&&st.huivi.v,lasit:st.lasit&&st.lasit.v},dance?{eyes:"happy",mouth:"open",wave:Math.floor(f.t*2)%2===0}:{mouth:just?"open":"smile",eyes:just?"happy":"open"},st.hold&&st.hold.v,this.t); c.restore(); },
  finStart(){ later(800,()=>{ playDance(); say("Koira tanssii!"); }); later(1400,()=>confetti()); later(5000,()=>celebrate("Koira on valmis juhliin!")); later(9000,()=>this.round()); }
});

/* ------------------------------- ETSI OIKEA ------------------------------- */
const FindGame = {
  start(){ this.t=0; this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; this.over=false; this.wrong=0; this.win=null;
    const set=pick(FIND_SETS.filter(s=>s!==this.set)||FIND_SETS); this.set=set; const opts=shuffle(set.items.slice()).slice(0,Math.min(S.choices,set.items.length)), ans=pick(opts); this.ans=ans;
    const nm=o=>Array.isArray(o)?o[0]:o; this.nm=nm(ans);
    const pr=el("div","prompt",promptChip(`Etsi <b>${this.nm}</b>`)); pr.style.cssText+="top:2vh;font-size:min(5.4vh,3.6vw);"; UI.appendChild(pr);
    const box=el("div","choices"); box.style.cssText=gridStyle(opts.length)+"top:14vh;"; this.cards=[];
    opts.forEach(o=>{ const c=bigCard("c-paper",(cx,w,h)=>this.art(cx,o,w/2,h/2,h*0.8)); // sama vaalea tausta kaikilla: vain kuva erottaa kortit
      box.appendChild(c); this.cards.push([c,o]); domTarget(c,()=>this.choose(c,o,nm(o))); });
    UI.appendChild(box); fitCards(box); askAfterVoice(this,set.kind==="a"?ans:null,"Etsi "+this.nm+"."); },
  hint(){ wiggleCards(); },
  art(c,o,x,y,s){ const k=this.set.kind; if (k==="a") drawAnimal(c,o,x,y,s); else if (k==="c") drawPaintBlob(c,x,y,s,o[1]); else if (k==="s") drawThing(c,o,x,y,s*0.95,{color:"#5bb8e8"}); else drawThing(c,o,x,y,s*0.95); },
  choose(c,o,name){ if (this.over) return; this.askId++;
    if (o===this.ans){ this.over=true; Hint.off(); c.classList.add("right"); const [x,y]=centerOf(c); burst(x,y,40); Snd.chime();
      later(450,()=>{ resetTargets(); UI.innerHTML=""; this.win={o,name,t:0,x,y}; celebrate("Oikein! "+capFi(name)+"."); }); later(3600,()=>this.round()); }
    else { this.wrong++; Stats.miss(); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); Snd.soft(); say("Tämä on "+name+". Etsi "+this.nm+".");
      if (this.wrong>=2) for (const [cc,oo] of this.cards) if (oo===this.ans) cc.classList.add("right"); } },
  update(dt){ this.t+=dt; if (this.win) this.win.t+=dt; },
  draw(){ const k=this.set?this.set.kind:"a"; if (k==="a") bgMeadow(G,this.t); else if (k==="t" && FIND_SETS.indexOf(this.set)===1) bgKitchen(G); else bgPlay(G);
    const w=this.win; if (!w) return; const e=ease(Math.min(1,w.t/0.6)), s=Math.min(W*0.45,H*0.6), x=w.x+(W/2-w.x)*e, y=w.y+(H*0.52-w.y)*e, b=1+Math.sin(Math.min(1,w.t/0.6)*Math.PI)*0.15;
    G.save(); G.globalAlpha=0.5*e; G.fillStyle="#fffdf6"; G.beginPath(); G.arc(W/2,H*0.52,s*0.62*e,0,TAU); G.fill(); G.restore();
    if (this.set.kind==="a") drawCritter(G,w.o,x,y+s*0.55,s*(0.5+0.5*e)*b,{eyes:"happy",mouth:"open"},{bob:Math.abs(Math.sin(w.t*6))*12*U,armsUp:true});
    else this.art(G,w.o,x,y+Math.sin(w.t*5)*8*U,s*(0.5+0.5*e)*b);
    if (e>=1){ const pr=s*0.1; G.save(); G.font=`700 ${Math.round(H*0.07)}px Fredoka, "Segoe UI", sans-serif`; G.textAlign="center"; G.textBaseline="middle"; const tw=G.measureText(capFi(w.name)).width;
      G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,W/2-tw/2-pr,H*0.86-H*0.05,tw+pr*2,H*0.1,18*U,"#fffdf6"); G.fillStyle=INK; G.fillText(capFi(w.name),W/2,H*0.865); G.restore(); } }
};

/* ------------------------------- MUISTIPELI ------------------------------- */
const MemoryGame = Object.assign({}, Memory, {
  start(){ this.t=0; this.parade=null; Memory.start.call(this); this.restyle(); },
  restyle(){ for (const o of this.cards||[]){ o.c.className="target choice c-plum memback"; o.cv.redraw((cx,w,h)=>this.back(cx,w,h)); } },
  back(c,w,h){ c.save(); c.lineWidth=5; c.strokeStyle="rgba(255,253,246,.55)"; for (let i=1;i<6;i++){ c.beginPath(); c.arc(w/2,h/2,i*h*0.09,0,TAU); c.stroke(); } c.restore(); drawThing(c,"tähti",w/2,h/2,h*0.42,{color:"#ffc845"}); },
  show(o,up){ Memory.show.call(this,o,up); if (!up) o.c.className="target choice c-plum memback"+(o.done?" right":""); },
  round(){ this.parade=null; Memory.round.call(this); if (this.cards) this.restyle(); },
  hint(){ wiggleCards(".choices > .memback"); },
  flip(o){ if (this.busy || o.up || o.done) return; Snd.flip(); this.show(o,true); this.open.push(o);
    if (this.open.length===2){ const [a,b]=this.open; this.busy=true;
      if (a.k===b.k){ later(400,()=>{ a.done=b.done=true; this.show(a,true); this.show(b,true); Dwell.remove(a.tg); Dwell.remove(b.tg); const d=voiceName(a.k,capFi(ANIMALS[a.k].name)+"!"); if (!d) Snd.chime(); const [x,y]=centerOf(b.c); burst(x,y,30); this.open=[]; this.busy=false; this.found++;
          if (this.found===this.pairs) Hint.off(), later(d?d*1000+1100:900,()=>{ resetTargets(); UI.innerHTML=""; this.parade={t:0,kinds:[...new Set(this.cards.map(c=>c.k))]}; playDance(); celebrate("Löysit kaikki parit!"); later(8200,()=>this.round()); }); }); }
      else { Stats.miss(); later(1400,()=>{ this.show(a,false); this.show(b,false); this.open=[]; this.busy=false; }); } } },
  update(dt){ this.t+=dt; if (this.parade) this.parade.t+=dt; },
  draw(){ bgRoom(G,"#e3f2e0","#d4eacf","#c98b5a"); const p=this.parade; if (!p) return; const n=p.kinds.length, u=Math.min(H*0.5,W*0.8/n);
    p.kinds.forEach((k,i)=>{ const x=W*0.1+W*0.8*(i+0.5)/n, ph=p.t*Math.PI*2.1+i*0.8, hop=Math.abs(Math.sin(ph))*u*0.12, e=ease(Math.min(1,p.t/0.8));
      drawCritter(G,k,x,H*0.86+(1-e)*H*0.5,u,{eyes:"happy",mouth:"open"},{bob:hop,armsUp:Math.sin(ph)>0}); }); }
});

/* ------------------------------- KYLLÄ VAI EI ------------------------------- */
YesNo.draw=function(){ const k=this.kind; if (k==="a") bgMeadow(G,this.t); else if (k==="t") bgKitchen(G); else bgPlay(G);
  const g=this.geom(); G.lineWidth=6*U; G.strokeStyle=INK; rrect(G,g.x-g.s*0.66,g.y-g.s*0.56,g.s*1.32,g.s*1.12,30*U,"#f79d4a"); rrect(G,g.x-g.s*0.58,g.y-g.s*0.48,g.s*1.16,g.s*0.96,22*U,"#fffdf6");
  const b=this.pop>0?Math.max(0,Math.sin(Math.min(this.pop,1)*Math.PI*3))*0.08*(1-Math.min(this.pop,1)):0, s=g.s*0.82*(1+b);
  if (k==="a") drawCritter(G,this.item,g.x,g.y+s*0.5,s*0.82,this.pop>0?{mouth:"open",eyes:"happy"}:{},{bob:this.pop>0?Math.abs(Math.sin(this.pop*8))*8*U:0,armsUp:this.pop>0}); else drawThing(G,this.item,g.x,g.y,s*0.95); };
{ const r=YesNo.round; YesNo.round=function(){ r.call(this); const pr=UI.querySelector(".prompt"); if (pr){ pr.innerHTML=promptChip(pr.innerHTML); pr.style.top="2vh"; pr.style.fontSize="min(5.4vh,3.6vw)"; } }; }

/* Vaihdetaan näkymät Valitse-tasolle ja poistetaan Väritä (käyttäjän toive 20.12.2026) */
{ const L3=LEVELS[3], swap={"Ruoki eläin":FeedGame,"Pue koira":DressGame,"Etsi oikea":FindGame,"Muistipeli":MemoryGame};
  for (const g of L3.games) if (swap[g.name]){ const s=swap[g.name]; s.isGame=true; s.parent=LevelScreens[3]; g.screen=s; }
  const ok=L3.games.find(g=>g.name==="Pue koira"); if (ok) ok.desc="Hattu, huivi, lasit ja lelu";
  const keep=L3.games.filter(g=>g.name!=="Väritä"); L3.games.length=0; L3.games.push(...keep); }

/* =========================================================================
   TASOJEN 1–3 VANHAT LEIKIT UUDELLA TYYLILLÄ (20.12.2026)
   Pelilogiikka ja asetukset ennallaan (games.js koskematon). Jokaisen leikin
   piirto kääritään: tyhjä pohjaväri korvataan teemamaisemalla, ja kuvan päälle
   piirretään lisäosat (eläimet, kalusteet, palkinnot).
   ========================================================================= */
function restyleDraw(screen,o){ const d=screen.draw;
  screen.draw=function(){ const bf=bgFlat, bh=bgHills, me=this, orig={bgFlat:bf,bgHills:bh};
    let inBg=false; const wrap=f=>function(...a){ if (inBg) return f(...a); inBg=true; try { o.bg.call(me,orig,...a); } finally { inBg=false; } };
    if (o.bg){ bgFlat=wrap(bf); bgHills=wrap(bh); }
    try { d.call(this); } finally { bgFlat=bf; bgHills=bh; }
    if (o.after) o.after.call(this); }; }
const TS=()=>(performance.now()/1000);
function drawTown(c,y0,col="#16224a",lit="#ffd977",seed=3){ const r=srand(seed); let x=-W*0.02;
  while (x<W){ const bw=W*(0.05+0.05*r()), bh=H*(0.08+0.14*r()); c.fillStyle=col; c.fillRect(x,y0-bh,bw,bh+H); if (r()<0.4) poly(c,[[x,y0-bh],[x+bw/2,y0-bh-H*0.05],[x+bw,y0-bh]],col,false);
    c.fillStyle=lit; for (let j=0;j<Math.floor(bh/(H*0.045));j++) for (let k=0;k<2;k++) if (r()<0.5) c.fillRect(x+bw*(0.2+k*0.4),y0-bh+H*0.02+j*H*0.045,bw*0.2,H*0.02); x+=bw+W*0.005; } }
function drawFence(c,y,x0,x1,h,col="#fffdf6"){ c.save(); c.lineWidth=Math.max(2,4*U); c.strokeStyle=INK; const n=Math.max(2,Math.round((x1-x0)/(h*0.55)));
  rrect(c,x0,y-h*0.7,x1-x0,h*0.12,2,col); rrect(c,x0,y-h*0.35,x1-x0,h*0.12,2,col);
  for (let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n; poly(c,[[x-h*0.1,y],[x-h*0.1,y-h*0.85],[x,y-h],[x+h*0.1,y-h*0.85],[x+h*0.1,y]],col); } c.restore(); }
function drawSunFace(c,x,y,r){ c.save(); c.lineWidth=Math.max(2,5*U); c.strokeStyle=INK; c.lineCap="round"; const t=TS();
  for (let i=0;i<10;i++){ const a=i/10*TAU+t*0.2; c.beginPath(); c.moveTo(x+Math.cos(a)*r*1.2,y+Math.sin(a)*r*1.2); c.lineTo(x+Math.cos(a)*r*1.5,y+Math.sin(a)*r*1.5); c.stroke(); }
  circ(c,x,y,r,"#ffd34d"); circ(c,x-r*0.3,y-r*0.1,r*0.08,INK,false); circ(c,x+r*0.3,y-r*0.1,r*0.08,INK,false); c.beginPath(); c.arc(x,y+r*0.1,r*0.35,0.3,Math.PI-0.3); c.stroke(); c.restore(); }
function drawTree(c,x,y,s){ c.save(); c.lineWidth=Math.max(2,5*U); c.strokeStyle=INK; drawThing(c,"puu",x,y,s); c.restore(); }

/* ------------------------------ 1 KATSO JA KOKEILE ------------------------------ */
restyleDraw(Starfall,{
  bg(){ G.fillStyle="#1f2f63"; G.fillRect(0,0,W,H); drawTown(G,H*0.84,"#16224a","#ffd977",5); },
  after(){ const t=this.time||0; // pöllö katselee tähtiä kukkulalla
    drawCritter(G,"pöllö",W*0.12,H*0.86,H*0.24,{eyes:Math.sin(t*0.7)>0.95?"closed":"open",mouth:"smile"},{bob:Math.abs(Math.sin(t*1.5))*3*U}); } });

restyleDraw(Painter,{
  bg(){ if (this.done) return bgRoom(G,"#dfe8fb","#d1ddf6","#c98b5a"); // valmis työ seinällä
    G.fillStyle="#fffaf0"; G.fillRect(0,0,W,H); G.fillStyle="rgba(45,42,50,.07)"; const st=40*U; for (let x=st/2;x<W;x+=st) for (let y=st/2;y<H;y+=st){ G.beginPath(); G.arc(x,y,2.2*U,0,TAU); G.fill(); } },
  after(){ if (this.done) return; const b=Math.max(10,H*0.022); G.save(); G.fillStyle="#b97a45"; G.fillRect(0,0,W,b); G.fillRect(0,H-b,W,b); G.fillRect(0,0,b,H); G.fillRect(W-b,0,b,H); G.lineWidth=4*U; G.strokeStyle=INK; G.strokeRect(b,b,W-2*b,H-2*b);
    G.globalAlpha=0.85; for (const [x,y,r] of [[b*2.4,b*2.4,-0.7],[W-b*2.4,b*2.4,0.7],[b*2.4,H-b*2.4,0.7],[W-b*2.4,H-b*2.4,-0.7]]){ G.save(); G.translate(x,y); G.rotate(r); G.fillStyle="#f7e8b8"; G.fillRect(-b*2,-b*0.7,b*4,b*1.4); G.restore(); } G.restore(); } });

restyleDraw(WakeUp,{
  bg(){ const o=this.o; bgRoom(G,"#dfe8fb","#d1ddf6","#c98b5a");
    // taulu ja yövalo
    G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,W*0.78,H*0.12,W*0.13,H*0.16,6*U,"#ffc845"); rrect(G,W*0.79,H*0.135,W*0.11,H*0.13,4*U,"#bfe6f7"); drawThing(G,"aurinko",W*0.845,H*0.2,H*0.08);
    // sängyn pääty
    rrect(G,o.x-o.r*2,o.y-o.r*0.9,o.r*4,o.r*1.7,o.r*0.35,"#b97a45"); for (const d of [-1,1]) circ(G,o.x+d*o.r*1.85,o.y-o.r*0.9,o.r*0.16,"#d9a066");
    ell(G,o.x,H*0.95,o.r*2.2,o.r*0.22,0,"#f79d4a"); },
  after(){ const o=this.o, day=this.awake&&!this.sleepy, wx=W*0.07, wy=H*0.1, ww=W*0.2, wh=H*0.3;
    // peiton kuvio
    G.save(); G.beginPath(); G.roundRect(W/2-o.r*2,o.y+o.r*0.55,o.r*4,o.r*0.9,30*U); G.clip(); G.fillStyle="rgba(255,253,246,.35)"; for (let i=-6;i<6;i++) for (let j=0;j<3;j++) if ((i+j)%2===0){ G.beginPath(); G.arc(W/2+i*o.r*0.4,o.y+o.r*(0.75+j*0.3),o.r*0.07,0,TAU); G.fill(); } G.restore();
    if (day){ G.save(); G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,wx,wy,ww,wh,16*U,"#bfe6f7"); const k=Math.min(1,this.t/1.2); drawSunFace(G,wx+ww*0.5,wy+wh*(1.1-0.6*k),Math.min(ww,wh)*0.16);
      G.save(); G.beginPath(); G.rect(wx,wy,ww,wh); G.clip(); drawThing(G,"pilvi",wx+ww*0.25+this.t*12*U,wy+wh*0.25,ww*0.35); G.restore(); rrect(G,wx,wy,ww,wh,16*U,null);
      G.beginPath(); G.moveTo(wx+ww/2,wy); G.lineTo(wx+ww/2,wy+wh); G.moveTo(wx,wy+wh/2); G.lineTo(wx+ww,wy+wh/2); G.stroke(); G.restore(); }
    else { G.save(); G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(wx+ww/2,wy); G.lineTo(wx+ww/2,wy+wh); G.moveTo(wx,wy+wh/2); G.lineTo(wx+ww,wy+wh/2); G.stroke(); G.restore(); } } });

restyleDraw(Balloon,{
  bg(orig){ orig.bgHills(); drawSunFace(G,W*0.88,H*0.16,H*0.06); drawTree(G,W*0.1,H*0.6,H*0.3); drawTree(G,W*0.9,H*0.66,H*0.24); },
  after(){ if (!this.kind) this.kind=pick(["kissa","koira","possu","lehmä"]); const s=this.base()*(0.45+0.75*this.f), r=s*0.4, ex=W/2+r*0.1, ey=H*0.45+r*2.3;
    const u=Math.min(H*0.34,W*0.22), fx=W*0.24, fy=H*0.98, px=fx+u*0.24, py=fy-u*0.52;
    // pallo poksahti: eläin nauraa ja taputtaa, kunnes tulee uusi pallo
    if (this.rest>0){ const c=Math.sin(this.t*14)>0; drawCritter(G,this.kind,fx,fy,u,{eyes:"happy",mouth:"open",tilt:Math.sin(this.t*9)*0.07},{armsUp:c,bob:Math.abs(Math.sin(this.t*7))*u*0.08}); return; }
    G.save(); G.lineWidth=Math.max(1.5,s*0.016); G.strokeStyle=INK; G.beginPath(); G.moveTo(ex,ey); G.quadraticCurveTo((ex+px)/2,Math.max(ey,py)+u*0.1,px,py); G.stroke(); G.restore();
    const big=this.f>0.7; drawCritter(G,this.kind,fx,fy,u,{eyes:big?"open":"happy",mouth:big?"o":"smile"},{armsUp:true,bob:Math.abs(Math.sin(this.t*3))*4*U}); } });
{ const up=Balloon.update; Balloon.update=function(dt){ const r=this.rest>0; up.call(this,dt); if (r && !(this.rest>0)) this.kind=pick(["kissa","koira","possu","lehmä","hiiri","ankka"].filter(k=>k!==this.kind)); }; }

restyleDraw(Butterfly,{
  bg(orig,...a){ orig.bgHills(...a); drawSunFace(G,W*0.9,H*0.15,H*0.06); drawTree(G,W*0.06,H*0.55,H*0.26); drawFence(G,H*0.66,W*0.6,W*0.98,H*0.12); } });

/* ------------------------------ 2 TUTKI JA LÖYDÄ ------------------------------ */
{ const d0=Flashlight.draw; Flashlight.draw=function(){
    if (!this.bgc || this.bgc.width!==Math.round(W*DPR) || this.bgc.trees!==this.trees){ const bc=this.bgc=document.createElement("canvas"); bc.width=Math.round(W*DPR); bc.height=Math.round(H*DPR); bc.trees=this.trees; const B=bc.getContext("2d"); B.setTransform(DPR,0,0,DPR,0,0);
      B.fillStyle="#1f3d5c"; B.fillRect(0,0,W,H); B.fillStyle="#fff7c8"; for (let i=0;i<50;i++) B.fillRect(((i*271)%1000)/1000*W,((i*137)%400)/1000*H,3*U,3*U); B.lineWidth=5*U; B.strokeStyle=INK; circ(B,W*0.82,H*0.13,H*0.06,"#fff4c2");
      B.fillStyle="#2f6b4f"; B.beginPath(); B.moveTo(0,H*0.45); B.quadraticCurveTo(W*0.5,H*0.32,W,H*0.45); B.lineTo(W,H); B.lineTo(0,H); B.fill(); B.stroke();
      B.fillStyle="#3d7f5c"; B.fillRect(0,H*0.62,W,H); B.beginPath(); B.moveTo(0,H*0.62); B.lineTo(W,H*0.62); B.stroke();
      for (const t of this.trees) drawThing(B,"kuusi",t.x,t.y,t.s);
      const r=srand(9); for (let i=0;i<10;i++) drawThing(B,"sieni",W*r(),H*(0.7+0.28*r()),40*U); }
    d0.call(this);
    if (this.lightAll){ for (let i=0;i<8;i++){ const a=TS()*1.5+i; G.save(); G.globalAlpha=0.7+0.3*Math.sin(a*3); circ(G,W*(0.1+0.8*((i*0.37)%1))+Math.sin(a)*30*U,H*(0.2+0.5*((i*0.61)%1))+Math.cos(a*1.3)*20*U,7*U,"#fff27a",false); G.restore(); } } }; }

restyleDraw(Scratch,{
  bg(){ bgRoom(G,"#fdf0d8","#f8e5c3","#c98b5a"); const B=this.box, p=Math.max(14,B.w*0.05); G.lineWidth=6*U; G.strokeStyle=INK;
    // maalausteline ja kehys
    for (const d of [-1,1]){ G.beginPath(); G.moveTo(W/2+d*B.w*0.3,B.y+B.h); G.lineTo(W/2+d*B.w*0.42,H); G.lineWidth=14*U; G.strokeStyle="#8a5a35"; G.stroke(); }
    rrect(G,B.x-p,B.y-p,B.w+p*2,B.h+p*2,18*U,"#b97a45"); G.lineWidth=6*U; G.strokeStyle=INK; rrect(G,B.x-p,B.y-p,B.w+p*2,B.h+p*2,18*U,null); rrect(G,B.x,B.y,B.w,B.h,12*U,this.bg); } });

restyleDraw(Windows,{
  bg(orig,...a){ orig.bgHills(...a); const h=this.house; drawSunFace(G,W*0.92,H*0.14,H*0.055); drawTree(G,W*0.06,H*0.6,H*0.32);
    G.lineWidth=6*U; G.strokeStyle=INK; rrect(G,h.x+h.w*0.72,h.y-H*0.2,h.w*0.08,H*0.18,4*U,"#c0563f");
    for (let i=0;i<4;i++){ const ph=(TS()*0.35+i/4)%1; G.save(); G.globalAlpha=0.6*(1-ph); circ(G,h.x+h.w*0.76+Math.sin(ph*6)*12*U,h.y-H*0.22-ph*H*0.18,(10+ph*26)*U,"#eef0f4",false); G.restore(); } },
  after(){ const h=this.house; for (let i=0;i<8;i++) drawThing(G,"kukka",h.x+h.w*(i+0.5)/8,h.y+h.h+H*0.02,H*0.07,{color:FX_COLORS[i%FX_COLORS.length]});
    if (this.done) for (const w of this.wins){ const ph=TS()*2+w.x; G.save(); G.globalAlpha=0.9; drawNote(G,w.x+Math.sin(ph)*w.r*0.6,w.y-w.r*1.1-((ph*0.3)%1)*w.r*0.6,w.r*0.4,FX_COLORS[Math.floor(w.x)%FX_COLORS.length]); G.restore(); } } });

restyleDraw(Meadow,{
  bg(orig,...a){ orig.bgHills(...a); drawSunFace(G,W*0.9,H*0.14,H*0.06); drawTree(G,W*0.08,H*0.5,H*0.26); drawTree(G,W*0.72,H*0.5,H*0.2); drawFence(G,H*0.66,W*0.25,W*0.6,H*0.07); },
  after(){ if (!this.done) return; for (let i=0;i<4;i++){ const a=TS()*1.2+i*1.6; drawThing(G,"perhonen",W/2+Math.cos(a)*W*0.32,H*0.35+Math.sin(a*1.7)*H*0.15,90*U,{color:FX_COLORS[i],flap:0.35+0.65*Math.abs(Math.sin(TS()*10+i))}); } } });

/* ------------------------------ 3 OSU KOHTEESEEN ------------------------------ */
restyleDraw(Bubbles,{
  bg(){ G.fillStyle="#4aa6d6"; G.fillRect(0,0,W,H); G.fillStyle="#5bb8e8"; G.fillRect(0,0,W,H*0.08);
    G.save(); G.globalAlpha=0.12; G.fillStyle="#fff"; for (let i=0;i<5;i++){ const x=W*(0.1+i*0.2)+Math.sin(TS()*0.3+i)*W*0.02; G.beginPath(); G.moveTo(x,0); G.lineTo(x+W*0.06,0); G.lineTo(x+W*0.16,H); G.lineTo(x+W*0.04,H); G.closePath(); G.fill(); } G.restore();
    // kaukana uivat kalat
    for (let i=0;i<4;i++){ const sp=(i%2?1:-1), x=((TS()*W*0.04*(1+i*0.3)*sp+i*W*0.37)%(W*1.2)+W*1.2)%(W*1.2)-W*0.1; G.save(); G.globalAlpha=0.35; drawSea(G,"kala",x,H*(0.2+i*0.14),H*0.09,"#2f7fae",sp,TS()); G.restore(); } },
  after(){ for (const [x,ph,hh] of [[0.03,0,0.3],[0.08,1,0.22],[0.93,2,0.32],[0.97,3,0.2]]){ G.save(); G.lineWidth=H*0.028; G.strokeStyle="#3f8f5a"; G.lineCap="round"; G.beginPath(); G.moveTo(W*x,H); for (let j=1;j<=6;j++) G.lineTo(W*x+Math.sin(TS()*1.4+ph+j)*H*0.015,H*(1-hh*j/6)); G.stroke(); G.restore(); }
    drawSea(G,"rapu",W*0.2+Math.sin(TS()*0.6)*W*0.05,H*0.93,H*0.12,"#ef6351",1,TS()); drawSea(G,"tahti",W*0.8,H*0.95,H*0.1,"#f79d4a",1,0); } });

restyleDraw(Peeker,{
  bg(orig,...a){ orig.bgHills(...a); drawSunFace(G,W*0.9,H*0.14,H*0.055); drawTree(G,W*0.04,H*0.5,H*0.22); drawFence(G,H*0.6,W*0.38,W*0.58,H*0.06); },
  after(){ for (let i=0;i<10;i++){ const x=(i+0.5)/10*W; drawThing(G,"kukka",x,H*(0.95+((i*13)%4)/100),H*0.06,{color:FX_COLORS[i%FX_COLORS.length]}); } } });

restyleDraw(Moles,{
  bg(){ G.fillStyle="#cdebf7"; G.fillRect(0,0,W,H); G.lineWidth=5*U; G.strokeStyle=INK;
    // punainen lato horisontissa
    const bx=W*0.62, by=H*0.4, bw=W*0.12, bh=H*0.13; rrect(G,bx,by-bh,bw,bh,4*U,"#c0563f"); poly(G,[[bx-bw*0.08,by-bh],[bx+bw/2,by-bh-H*0.07],[bx+bw*1.08,by-bh]],"#8a3a2c"); rrect(G,bx+bw*0.35,by-bh*0.55,bw*0.3,bh*0.55,2,"#fffdf6");
    G.beginPath(); G.moveTo(bx+bw*0.35,by-bh*0.55); G.lineTo(bx+bw*0.65,by); G.moveTo(bx+bw*0.65,by-bh*0.55); G.lineTo(bx+bw*0.35,by); G.stroke();
    drawTree(G,W*0.32,H*0.34,H*0.18); drawTree(G,W*0.42,H*0.36,H*0.14); },
  after(){ const n=7; for (let i=0;i<n;i++){ const x=W*(0.05+0.9*i/(n-1)), y=H*0.97; G.save(); G.lineWidth=4*U; G.strokeStyle=INK; for (const d of [-1,0,1]){ G.beginPath(); G.moveTo(x,y); G.quadraticCurveTo(x+d*H*0.02,y-H*0.03,x+d*H*0.03,y-H*0.06); G.strokeStyle="#4f9a4a"; G.lineWidth=H*0.012; G.stroke(); } G.restore(); } } });

/* Yhdistä pisteet: valmiista kuvasta tulee oikea esine, joka hyppii */
restyleDraw(Dots,{
  bg(){ bgRoom(G,"#e3f2e0","#d4eacf","#c98b5a"); const b=this.box, p=b.s*0.06; G.lineWidth=6*U; G.strokeStyle=INK; rrect(G,b.x-p,b.y-p,b.s+p*2,b.s+p*2,16*U,"#fffdf6");
    for (const [x,y] of [[b.x-p,b.y-p],[b.x+b.s+p,b.y-p]]){ G.save(); G.translate(x,y); G.rotate(x<W/2?-0.6:0.6); G.fillStyle="rgba(247,232,184,.9)"; G.fillRect(-p*0.9,-p*0.3,p*1.8,p*0.6); G.restore(); } },
  after(){ if (!this.done || this.fill<1) return; const k=this.sh.name, ok=["tähti","talo","kala","sydän","kolmio"].includes(k); if (!ok) return;
    const b=this.box, t=(this.t||0), j=Math.abs(Math.sin(t*5))*b.s*0.03; G.save(); G.globalAlpha=0.92; drawThing(G,k,b.x+b.s/2,b.y+b.s*0.52-j,b.s*0.62,{color:this.sh.col}); G.restore(); } });
