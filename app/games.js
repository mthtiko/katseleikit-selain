"use strict";
/* =========================================================================
   Katseleikit – leikit
   1 Katso ja kokeile: Tähtisade, Värisivellin, Herätä eläin, Ilmapallo, Seuraa perhosta
   2 Tutki ja löydä:   Taskulamppu, Raaputus, Ikkunat, Kukkaniitty
   3 Osu kohteeseen:   Kuplat, Kurkistaja, Hiiret, Yhdistä pisteet
   4 Valitse:          Soittorasia, Ruoki eläin, Pue koira, Etsi oikea, Muistipeli
   ========================================================================= */

/* ---------- Yhteiset taustat ---------- */
function bgFlat(col){ G.fillStyle=col; G.fillRect(0,0,W,H); }
function bgHills(sky="#bfe6f7", h1="#9fd68c", h2="#7cc36b", clouds=true){
  bgFlat(sky); G.lineWidth=Math.max(3,5*U); G.strokeStyle=INK; G.lineJoin="round";
  if (clouds){ drawThing(G,"pilvi",W*0.18,H*0.16,160*U); drawThing(G,"pilvi",W*0.78,H*0.11,120*U); }
  G.fillStyle=h1; G.beginPath(); G.moveTo(-10,H*0.72); G.quadraticCurveTo(W*0.3,H*0.56,W*0.62,H*0.7); G.quadraticCurveTo(W*0.85,H*0.78,W+10,H*0.64); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.closePath(); G.fill(); G.stroke();
  G.fillStyle=h2; G.beginPath(); G.moveTo(-10,H*0.86); G.quadraticCurveTo(W*0.45,H*0.74,W+10,H*0.88); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.closePath(); G.fill(); G.stroke();
}
function choiceCols(n){ return n<=2?[2,1]:n===3?[3,1]:n===4?[2,2]:n<=6?[3,2]:n<=8?[4,2]:[4,3]; }
function gridStyle(n){ const [c,r]=choiceCols(n); return `grid-template-columns:repeat(${c},minmax(0,1fr));grid-template-rows:repeat(${r},minmax(0,1fr));`; }
const CARD_COLS=["c-sun","c-sky","c-pink","c-leaf","c-plum","c-orange","c-teal","c-tomato"];
function card(cls, drawFn, label){ const c=el("div",`target choice ${cls}`); const ic=el("div","ic"); ic.appendChild(artCanvas(drawFn,300,300)); c.appendChild(ic); if (label) c.appendChild(el("div",null,label)); return c; }
function resetTargets(){ Dwell.clear(true); }

/* ---------- Löydetty kohde vastaa uudelleen, ja vihje löytämättömästä ---------- */
/* Löydetyn kohteen uusi valinta: katseen pitää käydä välillä muualla (guard "exit" + lukitus), osuma ei mene tilastoon.
   Kohde menee listan alkuun, joten löytämättömät kohteet ja takaisin-nappi voittavat päällekkäin osuessa. */
function replayTarget(o, fn, r=o.r*1.15){ const t={ obj:o, mul:1, noStat:true, guard:"exit", fresh:true, hit:(x,y)=>dist(x,y,o.x,o.y)<=r, onSelect:fn };
  Dwell.targets.unshift(t); o.tg=t; return t; }
// Leikit, joissa eläin ääntelee, käyttävät vain eläimiä, joilla on oma ääni (käyttäjän pyyntö)
const TALKERS = ANIMAL_KEYS.filter(k=>Voices[k]);
function cry(kind){ if (!voice(kind)) Snd.boing(); }
// Palkinto noin 2 s viimeisen löydön jälkeen: äänen ja nimen (d = voiceName-paluuarvo) pitää ehtiä kuulua ensin
const rewardAt = d => Math.max(2000, d*1000+1000);
/* Leikin hint(n): valitse katsetta lähin löytämätön kohde. Se heiluu piirrossa (isHinted) ja ääntelee ohjeen jälkeen;
   toisesta vihjeestä alkaen o.big = osuma-alue kasvaa (r = kohteen tavallinen osumasäde). */
function hintAt(me, list, n, sound, r){ if (!list.length) return;
  if (!list.includes(me.hinted)) me.hinted=list.reduce((a,b)=>dist(P.x,P.y,b.x,b.y)<dist(P.x,P.y,a.x,a.y)?b:a);
  const o=me.hinted; if (n>=2 && !o.big){ o.big=true; if (r) growTarget(o.tg,o,r*1.6); }
  const t0=S.speech?2800:0; for (const ms of [t0,t0+1700]) later(ms,()=>{ if (isHinted(me,o)) sound(o); }); }
function isHinted(me,o){ return Hint.active && me.hinted===o; }
function growTarget(t,o,r){ const h=t.hit; t.hit=(x,y)=>h(x,y) || (dist(x,y,o.x,o.y)<=r && !Dwell.targets.some(q=>q!==t && q.hit(x,y))); } // ei vie alaa muilta kohteilta
// Vihjeen hehku: kaksi läpikuultavaa kehää (ei liukuväriä)
function hintGlow(x,y,r,c="255,240,150"){ const k=Hint.pulse(); for (const [m,a] of [[1.5,0.22],[1.15,0.3]]){ G.fillStyle=`rgba(${c},${a})`; G.beginPath(); G.arc(x,y,r*m*k,0,TAU); G.fill(); } }
function hintTurn(x,y,fn,amp=0.16){ G.save(); G.translate(x,y); G.rotate(Math.sin(Hint.t*8)*amp); G.scale(Hint.pulse(),Hint.pulse()); G.translate(-x,-y); fn(); G.restore(); }
const hopK = t => t>0 ? Math.sin(Math.min(1,t/0.7)*Math.PI) : 0; // hyppy 0→1→0, kun t kulkee 0→0,7 s
/* ---------- Vihjeiden ja osuma-alueiden apurit (tasot 3 ja 4) ---------- */
/* Vihjattava kohde: yksi kerrallaan, pysyy samana niin kauan kuin se on pelissä. Palauttaa kokokertoimen kohteelle o. */
function hintPick(me,list){ if (!Hint.active) return me.hintO=null; if (!list.includes(me.hintO)) me.hintO=list[0]||null; return me.hintO; }
function hintK(me,list,o){ return hintPick(me,list)===o ? Hint.pulse() : 1; }
/* Piirrä suurennettuna pisteen (x,y) ympäri */
function scaled(k,x,y,fn){ if (k===1) return fn(); G.save(); G.translate(x,y); G.scale(k,k); G.translate(-x,-y); fn(); G.restore(); }
/* Kohteen ääni vasta, kun ohje on ehditty sanoa */
function hintSound(fn){ later(500+70*(Hint.prompt||"").length, ()=>{ if (Hint.active) fn(); }); }
/* Kortit heiluvat vuorotellen kevyesti */
function wiggleCards(sel=".choices > .target"){ [...UI.querySelectorAll(sel)].forEach((c,i)=>{ c.classList.remove("vihje","pick","shake"); void c.offsetWidth; c.style.setProperty("--vd",(i*0.7)+"s"); c.classList.add("vihje"); }); }
{ const st=document.createElement("style"); st.textContent=".target.vihje:not(.pick):not(.shake){ animation:vihje .7s ease-in-out var(--vd,0s) 1; } @keyframes vihje { 0%,100%{transform:none} 25%{transform:rotate(-2.5deg) scale(1.04)} 75%{transform:rotate(2.5deg) scale(1.04)} }"; document.head.appendChild(st); }
/* Kierroksen kysymys: eläimen oma ääni ensin, kysymys vasta sen jälkeen. Valinta (me.askId++) peruu odottavan kysymyksen. */
function askAfterVoice(me,kind,t){ const id=me.askId=(me.askId||0)+1, d=kind?voice(kind):0; if (d) later(d*1000+150,()=>{ if (me.askId===id) ask(t); }); else ask(t); }
/* Osumasäde vähintään noin 2,2 cm 15,6 tuuman näytöllä. Lähekkäisistä kohteista osuu lähin; takaisin-napin alue jää napille. */
const hitR=()=>H*0.113;
function onBack(x,y){ if (backEl.style.display==="none") return false; const b=backEl.getBoundingClientRect(), p=H*0.02; return x>b.left-p && x<b.right+p && y>b.top-p && y<b.bottom+p; }
function nearHit(o,list,x,y,r=0){ const d=dist(x,y,o.x,o.y); return d<=Math.max(r,hitR()) && !onBack(x,y) && !list.some(q=>q!==o && dist(x,y,q.x,q.y)<d); }

/* ===================== 1. KATSO JA KOKEILE ===================== */

/* Tähtisade: katse jättää tähtivanan, paikallaan katsominen tekee ilotulitteen */
const Starfall = {
  start(){ this.bg=Array.from({length:90},()=>({x:Math.random(),y:Math.random()*0.7,r:rand(1.5,3.5),p:rand(0,6)})); this.lx=P.x; this.ly=P.y; this.sndT=0; this.hue=0; this.time=0;
    this.still=stillDetector((x,y)=>{ burst(x,y,80,{max:700,scale:1.5,gravity:150}); Snd.boom(); }); },
  update(dt){ this.time+=dt; this.sndT-=dt; this.still.update(dt);
    const d=dist(P.x,P.y,this.lx,this.ly);
    if (d>6){ const n=Math.min(5,Math.ceil(d/22)); for (let i=0;i<n;i++){ const k=i/n;
        parts.push({x:this.lx+(P.x-this.lx)*k,y:this.ly+(P.y-this.ly)*k,vx:rand(-50,50)*U,vy:rand(-30,60)*U,life:rand(0.8,1.5),t:0,r:rand(9,16)*U*1.3*sizeMul(),c:pick(FX_COLORS),kind:"star",rot:rand(0,6),vr:rand(-3,3),g:90}); }
      if (this.sndT<=0){ Snd.note((1-P.y/H)*12,0.3,"sine",0.09); this.sndT=0.12; } this.lx=P.x; this.ly=P.y; } },
  draw(){ bgFlat("#243a73"); G.fillStyle="#fff";
    for (const s of this.bg){ G.globalAlpha=0.35+0.35*Math.sin(this.time*2+s.p); G.beginPath(); G.arc(s.x*W,s.y*H,s.r*U*1.4,0,TAU); G.fill(); } G.globalAlpha=1;
    drawThing(G,"kuu",W*0.85,H*0.18,170*U);
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#1b2b57"; G.beginPath(); G.moveTo(-10,H*0.85); G.quadraticCurveTo(W*0.3,H*0.72,W*0.6,H*0.84); G.quadraticCurveTo(W*0.85,H*0.92,W+10,H*0.8); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.fill(); G.stroke(); },
  cursorFrac(){ return this.still.frac; }
};

/* Värisivellin: katse maalaa, paikallaan katsominen painaa kukkaleiman */
const Painter = {
  FULL:0.6, GW:32, GH:18, // paperi on valmis, kun tämä osuus ruudukosta on maalattu
  start(){ this.ci=0; this.newPaper(); },
  newPaper(){ this.edge=this.layer=null; this.resize(); this.grid=new Uint8Array(this.GW*this.GH); this.filled=0; this.done=false; this.dt=0; this.lx=P.x; this.ly=P.y; this.sndT=0; this.still=stillDetector((x,y)=>this.stamp(x,y)); },
  // Kaksi kerrosta: tumma reuna (edge) alla ja värit (layer) päällä, jottei viivaan tule poikkiraitoja
  resize(){ for (const k of ["edge","layer"]){ const n=document.createElement("canvas"), old=this[k]; n.width=Math.round(W*DPR); n.height=Math.round(H*DPR); const c=n.getContext("2d"); if (old) c.drawImage(old,0,0,n.width,n.height); c.setTransform(DPR,0,0,DPR,0,0); this[k]=n; }
    this.E=this.edge.getContext("2d"); this.L=this.layer.getContext("2d"); this.lx=P.x; this.ly=P.y; },
  cover(x0,y0,x1,y1,R){ const cw=W/this.GW, ch=H/this.GH, st=Math.max(1,Math.ceil(dist(x0,y0,x1,y1)/(Math.min(cw,ch)/2)));
    for (let s=0;s<=st;s++){ const x=x0+(x1-x0)*s/st, y=y0+(y1-y0)*s/st;
      for (let j=Math.max(0,Math.floor((y-R)/ch));j<=Math.min(this.GH-1,Math.floor((y+R)/ch));j++) for (let i=Math.max(0,Math.floor((x-R)/cw));i<=Math.min(this.GW-1,Math.floor((x+R)/cw));i++){
        const q=j*this.GW+i; if (!this.grid[q] && dist((i+.5)*cw,(j+.5)*ch,x,y)<=R){ this.grid[q]=1; this.filled++; } } }
    if (!this.done && this.filled>=this.grid.length*this.FULL){ this.done=true; this.dt=0; celebrate("Hieno maalaus!"); later(4500,()=>this.newPaper()); } },
  stamp(x,y){ this.cover(x,y,x,y,66*U*sizeMul()); const k=pick(["kukka","tähti","sydän","aurinko"]); drawThing(this.L,k,x,y-(k==="kukka"?40*U:0),190*U*sizeMul(),{color:pick(FX_COLORS)}); burst(x,y,30); Snd.chime(); },
  update(dt){ if (this.done){ this.dt+=dt; return; } this.still.update(dt); this.sndT-=dt; if (this.done) return; // leima täytti paperin
    const d=dist(P.x,P.y,this.lx,this.ly);
    if (d>2){ this.ci+=d*0.004; const col=FX_COLORS[Math.floor(this.ci)%FX_COLORS.length], w=56*U*sizeMul();
      for (const [c,sc,lw] of [[this.E,INK,w+8*U],[this.L,col,w]]){ c.lineCap="round"; c.strokeStyle=sc; c.lineWidth=lw; c.beginPath(); c.moveTo(this.lx,this.ly); c.lineTo(P.x,P.y); c.stroke(); }
      this.cover(this.lx,this.ly,P.x,P.y,w/2);
      if (this.sndT<=0 && d>8){ Snd.noise(0.12,0.05,1200+(1-P.y/H)*2500,0,2); this.sndT=0.1; } this.lx=P.x; this.ly=P.y; } },
  draw(){ bgFlat(this.done?"#dfe8fb":"#fffaf0"); if (!this.done){ G.drawImage(this.edge,0,0,W,H); G.drawImage(this.layer,0,0,W,H); return; }
    // Valmis työ kehyksissä seinällä
    const k=ease(this.dt/0.8), s=1-0.28*k, w=W*s, h=H*s, x=(W-w)/2, y=(H-h)/2-H*0.02*k, p=H*0.045*k;
    G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,x-p,y-p,w+p*2,h+p*2,14*U,"#ffc845"); rrect(G,x-p*0.45,y-p*0.45,w+p*0.9,h+p*0.9,6*U,"#b97a45"); G.fillStyle="#fffaf0"; G.fillRect(x,y,w,h);
    G.drawImage(this.edge,x,y,w,h); G.drawImage(this.layer,x,y,w,h); G.strokeRect(x,y,w,h); },
  cursorFrac(){ return this.done?0:this.still.frac; }
};

/* Herätä eläin: katso nukkuvaa eläintä, niin se herää */
const WakeUp = {
  start(){ this.order=shuffle(TALKERS.slice()); this.i=-1; this.next(); },
  next(){ this.i=(this.i+1)%this.order.length; this.kind=this.order[this.i]; this.awake=false; this.t=0; this.o={x:W/2,y:H*0.5,r:200*U*sizeMul(),prog:0};
    this.tg=circleTarget(this.o, ()=>this.wake()); ask("Katso eläintä, niin se herää."); },
  wake(){ this.awake=true; this.t=0; Dwell.remove(this.tg); burst(this.o.x,this.o.y-this.o.r*0.5,40,{up:300}); Snd.boing(); Hint.off();
    const d=voiceName(this.kind,"Huomenta, "+ANIMALS[this.kind].name+"!"); later(rewardAt(d),()=>Snd.success()); later(3800,()=>{ Snd.yawn(); this.sleepy=true; }); later(5200,()=>{ this.sleepy=false; this.next(); }); },
  resize(){ if (this.o){ this.o.x=W/2; this.o.y=H*0.5; this.o.r=200*U*sizeMul(); } },
  update(dt){ this.t+=dt; },
  draw(){ bgFlat("#c9d8f2"); const o=this.o;
    // ikkuna ja sänky
    rrect(G,W*0.07,H*0.1,W*0.2,H*0.3,16*U,"#243a73"); drawThing(G,"kuu",W*0.17,H*0.25,90*U);
    G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,W/2-o.r*2,o.y+o.r*0.55,o.r*4,o.r*0.9,30*U,"#a27bd6"); ell(G,o.x,o.y+o.r*0.6,o.r*1.25,o.r*0.35,0,"#fffaf0");
    let y=o.y, mood={eyes:"closed",mouth:"flat"};
    if (this.awake && !this.sleepy){ const j=Math.abs(Math.sin(this.t*7))*Math.max(0,1-this.t/2.5); y-=j*o.r*0.5; mood={eyes:this.t%2.4<0.15?"closed":"open",mouth:"open"}; }
    else if (this.sleepy) mood={eyes:"closed",mouth:"o"};
    else { y+=Math.sin(this.t*2)*o.r*0.03; if (o.prog>0.5) mood={eyes:"closed",mouth:"o",tilt:Math.sin(this.t*20)*0.05}; }
    drawAnimal(G,this.kind,o.x,y,o.r*2,mood);
    if (!this.awake){ for (let k=0;k<3;k++){ const ph=(this.t*0.5+k/3)%1; G.globalAlpha=1-ph; text(G,"z",o.x+o.r*(0.8+ph*0.6),o.y-o.r*(0.6+ph*1.0),(40+k*14)*U,"#2d2a32"); } G.globalAlpha=1; }
    if (o.prog>0 && !this.awake) ringArc(G,o.x,o.y,o.r*1.1,o.prog,"#ffc845",14*U); }
};

/* Ilmapallo: kun katse pysyy pallossa, se täyttyy ja lopulta poksahtaa */
const Balloon = {
  start(){ this.f=0; this.col=pick(FX_COLORS); this.count=0; this.tk=0; this.hud=el("div","hud","0"); UI.appendChild(this.hud); this.t=0; this.rest=0; this.newBalloon(); },
  newBalloon(){ this.f=0; this.col=pick(FX_COLORS.filter(c=>c!==this.col)); ask("Katso palloa, niin se kasvaa."); },
  // Poksahduksen jälkeen eläin nauraa ja taputtaa
  laugh(){ [9,7,9,7,5].forEach((n,i)=>Snd.note(n,0.16,"sine",0.16,i*0.13)); for (let i=0;i<5;i++) Snd.noise(0.05,0.16,1500,0.1+i*0.22,1.2); },
  base(){ return 240*U*sizeMul(); },
  update(dt){ this.t+=dt; if (this.rest>0){ this.rest-=dt; if (this.rest<=0) this.newBalloon(); return; }
    const T=Math.max(1.5,S.dwell*3), r=this.base()*(0.45+0.75*this.f)*0.4*1.0, cx=W/2, cy=H*0.45;
    const on = dist(P.x,P.y,cx,cy) < r*1.35+40*U;
    if (on){ Hint.poke(); this.f+=dt/T; this.tk-=dt; if (this.tk<=0){ Snd.note(this.f*12,0.12,"sine",0.12); this.tk=0.16; } } else this.f=Math.max(0,this.f-dt/(T*1.5));
    if (this.f>=1){ burst(cx,cy,90,{max:800,scale:1.5,color:this.col}); burst(cx,cy,40); Snd.pop(); Snd.boom(); this.count++; this.hud.textContent=this.count; say(pick(["Poks!","Pam!","Hienoa!"]));
      this.f=0; this.rest=2; Hint.off(); later(600,()=>this.laugh()); } },
  draw(){ bgHills(); if (this.rest>0) return; const s=this.base()*(0.45+0.75*this.f), wob=Math.sin(this.t*2)*0.03; G.save(); G.translate(W/2,H*0.45); G.rotate(wob); drawThing(G,"ilmapallo",0,0,s,{color:this.col}); G.restore(); },
  cursorFrac(){ return this.f; }
};

/* Seuraa perhosta: perhonen lentää kukalta kukalle vain, kun sitä katsotaan */
const Butterfly = {
  start(){ this.newField(); this.b={x:W*0.1,y:H*0.3}; this.t=0; this.sndT=0; ask("Seuraa perhosta katseella."); },
  newField(){ const n=6; this.fl=[]; const xs=shuffle([...Array(n).keys()]);
    for (let i=0;i<n;i++) this.fl.push({x:W*(0.1+0.8*(i/(n-1))), y:H*rand(0.35,0.75), open:0, col:pick(FX_COLORS)});
    shuffle(this.fl); this.target=0; },
  resize(){ this.newField(); },
  update(dt){ this.t+=dt; this.sndT-=dt; const b=this.b, R=170*U*sizeMul(); this.watch = dist(P.x,P.y,b.x,b.y)<R;
    for (const f of this.fl) if (f.blooming) f.open=Math.min(1,f.open+dt*2);
    if (this.done) return;
    const tf=this.fl[this.target], tx=tf.x, ty=tf.y-80*U*sizeMul();
    if (this.watch){ Hint.poke(); const sp=150*U*SPEEDS[S.speed].m, d=dist(b.x,b.y,tx,ty);
      if (d<8){ tf.blooming=true; burst(tf.x,tf.y,30); Snd.chime(); this.target++;
        if (this.target>=this.fl.length){ this.done=true; Hint.off(); celebrate("Kaikki kukat kukkivat!"); later(4000,()=>{ this.done=false; this.newField(); ask("Seuraa perhosta katseella."); }); } }
      else { b.x+=(tx-b.x)/d*Math.min(d,sp*dt); b.y+=(ty-b.y)/d*Math.min(d,sp*dt)+Math.sin(this.t*5)*40*U*dt; }
      if (this.sndT<=0){ Snd.note(5+Math.floor(Math.random()*6),0.25,"sine",0.07); this.sndT=0.3; }
      if (Math.random()<0.3) parts.push({x:b.x,y:b.y+20*U,vx:rand(-30,30)*U,vy:rand(10,40)*U,life:1,t:0,r:7*U,c:"#ffc845",kind:"star",rot:0,vr:2,g:30}); } },
  draw(){ bgHills("#d9f0fb","#b6e2a1","#9fd68c");
    for (const f of this.fl) drawThing(G, f.open>0?"kukka":"nuppu", f.x, f.y, 150*U*sizeMul(), {color:f.col, open:f.open});
    if (!this.done){ const tf=this.fl[this.target]; G.globalAlpha=0.5+0.3*Math.sin(this.t*4); G.strokeStyle="#fff"; G.lineWidth=6*U; G.setLineDash([12*U,12*U]); G.beginPath(); G.arc(tf.x,tf.y,95*U*sizeMul(),0,TAU); G.stroke(); G.setLineDash([]); G.globalAlpha=1; }
    const b=this.b, R=170*U*sizeMul();
    if (this.watch){ G.fillStyle="rgba(255,255,255,.35)"; G.beginPath(); G.arc(b.x,b.y,R*0.75,0,TAU); G.fill(); }
    const flap=0.35+0.65*Math.abs(Math.sin(this.t*(this.watch?11:4)));
    drawThing(G,"perhonen",b.x,b.y,230*U*sizeMul(),{color:"#a27bd6",flap}); }
};

/* ===================== 2. TUTKI JA LÖYDÄ ===================== */

/* Taskulamppu: pimeässä metsässä katse on valokeila */
const Flashlight = {
  start(){ this.dark=document.createElement("canvas"); this.newRound(); },
  resize(){ this.newRound(); },
  newRound(){
    resetTargets(); this.dark.width=Math.round(W*DPR); this.dark.height=Math.round(H*DPR); this.D=this.dark.getContext("2d"); this.D.setTransform(DPR,0,0,DPR,0,0);
    const n = S.size>=3?4:S.size>=2?5:6, r=80*U*sizeMul(); this.items=[]; this.done=false; this.t=0; this.lightAll=false;
    for (const k of shuffle(TALKERS.slice()).slice(0,n)){
      let x,y,tries=0; do { x=rand(r*1.3+170,W-r*1.3); y=rand(r*1.3,H-r*1.3); tries++; } while (tries<200 && (this.items.some(o=>dist(o.x,o.y,x,y)<r*2.8) || (window.xClearOfCorners && !xClearOfCorners(x,y,r)))); if (tries>=200) continue;
      const o={x,y,r,kind:k,found:false,ft:0,prog:0}; o.tg=circleTarget(o,()=>this.found(o)); this.items.push(o); }
    this.trees=Array.from({length:14},(_,i)=>({x:(i+0.5)/14*W+rand(-30,30)*U, y:H*rand(0.25,0.95), s:rand(150,260)*U}));
    ask("Ketä metsässä asuu? Etsi lampulla.");
  },
  found(o){ o.found=true; Dwell.remove(o.tg); burst(o.x,o.y,35); Snd.chime(); const d=voiceName(o.kind,ANIMALS[o.kind].name); replayTarget(o,()=>{ o.ft=0; cry(o.kind); });
    if (this.items.every(i=>i.found) && !this.done){ this.done=true; Hint.off(); const r=rewardAt(d); later(r,()=>{ if (!this.done) return; this.lightAll=true; celebrate("Löysit kaikki! Hienoa!"); }); later(r+4000,()=>{ if (this.done) this.newRound(); }); } },
  hint(n){ hintAt(this,this.items.filter(o=>!o.found),n,o=>cry(o.kind),this.items[0].r*1.15); },
  update(dt){ this.t+=dt; for (const o of this.items) if (o.found) o.ft+=dt; },
  draw(){
    // Metsätausta piirretään kerran välimuistiin (nopeampi, ei nykimistä)
    if (!this.bgc || this.bgc.width!==Math.round(W*DPR) || this.bgc.trees!==this.trees){ const bc=this.bgc=document.createElement("canvas"); bc.width=Math.round(W*DPR); bc.height=Math.round(H*DPR); bc.trees=this.trees; const B=bc.getContext("2d"); B.setTransform(DPR,0,0,DPR,0,0);
      B.fillStyle="#2f6b4f"; B.fillRect(0,0,W,H); B.fillStyle="#3d7f5c"; B.fillRect(0,H*0.6,W,H*0.4); for (const t of this.trees) drawThing(B,"kuusi",t.x,t.y,t.s); }
    G.drawImage(this.bgc,0,0,W,H);
    for (const o of this.items) if (!o.found) drawAnimal(G,o.kind,o.x,o.y,o.r*2);
    if (!this.lightAll){ const R=200*U*sizeMul();
      // Pimeys yhdellä säteittäisliukuvärillä (kevyt piirtää joka ruudulla)
      const rg=G.createRadialGradient(P.x,P.y,R*0.45,P.x,P.y,R); rg.addColorStop(0,"rgba(10,14,30,0)"); rg.addColorStop(1,"rgba(10,14,30,0.95)");
      G.fillStyle=rg; G.fillRect(0,0,W,H);
      for (const o of this.items) if (o.found){ G.fillStyle="rgba(255,240,170,.35)"; G.beginPath(); G.arc(o.x,o.y,o.r*1.3,0,TAU); G.fill(); }
      for (const o of this.items) if (!o.found && isHinted(this,o)){ hintGlow(o.x,o.y,o.r*0.8); G.save(); G.globalAlpha=0.5; hintTurn(o.x,o.y,()=>drawAnimal(G,o.kind,o.x,o.y,o.r*2)); G.restore(); } } // vihje hehkuu pimeyden läpi
    for (const o of this.items){
      if (o.found){ const b=Math.max(0,Math.sin(Math.min(o.ft,1)*Math.PI*3))*0.25*(1-Math.min(o.ft,1)); drawAnimal(G,o.kind,o.x,o.y-b*o.r,o.r*2*(1+b),{eyes:"open",mouth:"open"}); }
      else if (o.prog>0) ringArc(G,o.x,o.y,o.r*1.25,o.prog,"#ffc845",10*U); }
  }
};

/* Raaputus: katse raaputtaa peitteen pois. Hiljainen leikki: ainoa ääni on kilahdus, kun kuva on valmis. */
const SCRATCH = [["a","leijona"],["a","karhu"],["a","kettu"],["a","pupu"],["a","panda"],["a","myyrä"],["t","kala"],["t","perhonen"],["t","mehiläinen"],["t","auto"],["t","raketti"],["t","kakku"],["t","aurinko"],["t","talo"]];
const Scratch = {
  start(){ this.cover=document.createElement("canvas"); this.order=shuffle(SCRATCH.slice()); this.idx=-1; this.newRound(); },
  newRound(){ this.newPic(); },
  resize(){ this.newPic(true); },
  newPic(same){
    if (!same) this.idx=(this.idx+1)%this.order.length; this.pic=this.order[this.idx]; this.bg=pick(["#ffe3a3","#cdebf7","#d8f0c9","#f9d3df","#e3d7f7"]);
    this.cover.width=Math.round(W*DPR); this.cover.height=Math.round(H*DPR); const C=this.C=this.cover.getContext("2d"); C.setTransform(DPR,0,0,DPR,0,0);
    // Peite vain kuvan ympärillä (ei koko ruutua), jotta kuva paljastuu nopeasti
    const bs=Math.min(W,H)*0.8, B=this.box={x:(W-bs)/2, y:(H-bs)/2, w:bs, h:bs};
    const base=pick(["#a27bd6","#43b6a5","#ef6351","#5bb8e8","#f79d4a"]);
    C.save(); C.beginPath(); C.roundRect ? C.roundRect(B.x,B.y,B.w,B.h,24*U) : C.rect(B.x,B.y,B.w,B.h); C.clip();
    C.fillStyle=base; C.fillRect(B.x,B.y,B.w,B.h);
    C.fillStyle="rgba(255,255,255,.25)"; const st=50*U; for (let x=B.x-B.h; x<B.x+B.w; x+=st*2){ C.beginPath(); C.moveTo(x,B.y); C.lineTo(x+st,B.y); C.lineTo(x+st+B.h,B.y+B.h); C.lineTo(x+B.h,B.y+B.h); C.fill(); }
    C.restore(); C.lineWidth=6*U; C.strokeStyle=INK; C.beginPath(); C.roundRect ? C.roundRect(B.x,B.y,B.w,B.h,24*U) : C.rect(B.x,B.y,B.w,B.h); C.stroke();
    C.fillStyle="#fffaf0"; C.beginPath(); C.arc(W/2,H/2,90*U,0,TAU); C.fill(); C.stroke(); text(C,"?",W/2,H/2+6*U,120*U);
    this.cell=Math.max(24,Math.round(40*U)); this.gw=Math.ceil(B.w/this.cell); this.gh=Math.ceil(B.h/this.cell); this.grid=new Uint8Array(this.gw*this.gh); this.cleared=0;
    this.lx=P.x; this.ly=P.y; this.done=false; this.alpha=1; this.rt=0;
  },
  erase(x0,y0,x1,y1){ const R=85*U*sizeMul(), C=this.C;
    C.globalCompositeOperation="destination-out"; C.lineWidth=R*2; C.lineCap="round"; C.beginPath(); C.moveTo(x0,y0); C.lineTo(x1,y1); C.stroke(); C.globalCompositeOperation="source-over";
    const steps=Math.max(1,Math.ceil(dist(x0,y0,x1,y1)/(this.cell/2)));
    for (let s=0;s<=steps;s++){ const x=x0+(x1-x0)*s/steps-this.box.x, y=y0+(y1-y0)*s/steps-this.box.y;
      for (let cy=Math.max(0,Math.floor((y-R)/this.cell)); cy<=Math.min(this.gh-1,Math.floor((y+R)/this.cell)); cy++)
        for (let cx=Math.max(0,Math.floor((x-R)/this.cell)); cx<=Math.min(this.gw-1,Math.floor((x+R)/this.cell)); cx++){ const i=cy*this.gw+cx; if (!this.grid[i] && dist((cx+.5)*this.cell,(cy+.5)*this.cell,x,y)<=R){ this.grid[i]=1; this.cleared++; Hint.poke(); } } } },
  update(dt){
    if (this.done){ this.alpha=Math.max(0,this.alpha-dt*1.5); this.rt+=dt; return; }
    const d=dist(P.x,P.y,this.lx,this.ly);
    if (d>1.5){ this.erase(this.lx,this.ly,P.x,P.y); this.lx=P.x; this.ly=P.y; }
    if (this.cleared/(this.gw*this.gh)>=(S.scratch||60)/100){ this.done=true; this.rt=0; burst(W/2,H/2,40); Snd.chime();
      later(700,confetti); later(5000,()=>this.newRound()); } },
  draw(){ bgFlat(this.bg); const b=this.done?1+0.06*Math.sin(this.rt*6):1, s=Math.min(W,H)*0.7*b;
    G.save(); if (!this.done){ const B=this.box; G.beginPath(); G.rect(B.x,B.y,B.w,B.h); G.clip(); } // korvat eivät paljasta eläintä kehyksen yli
    if (this.pic[0]==="a") drawAnimal(G,this.pic[1],W/2,H*0.5,s,{mouth:this.done?"open":"smile"}); else drawThing(G,this.pic[1],W/2,H*0.48,s);
    G.restore();
    if (this.done) textOutline(G,this.pic[1].toUpperCase(),W/2,H*0.93,76*U,"#ffd34d");
    G.globalAlpha=this.alpha; G.drawImage(this.cover,0,0,W,H); G.globalAlpha=1;
    // Edistymismittari: täyttyy tavoiteprosenttiin asti
    if (!this.done){ const goal=(S.scratch||60)/100, pct=this.cleared/(this.gw*this.gh), f=Math.min(1,pct/goal);
      const bw=Math.min(W*0.5,520*U), bh=Math.max(18,30*U), bx=W/2-bw/2, by=Math.min(H-bh-12*U, this.box.y+this.box.h+14*U);
      G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,bx,by,bw,bh,bh/2,"#fffdf6"); if (f>0.02){ rrect(G,bx,by,bw*f,bh,bh/2,"#7cc36b",false); } rrect(G,bx,by,bw,bh,bh/2,null);
      textOutline(G,Math.round(pct*100)+" %",bx+bw+14*U,by+bh/2,26*U,"#fffdf6","left"); } }
};

/* Ikkunat: katso ikkunaa, niin se aukeaa ja joku kurkistaa */
const Windows = {
  start(){ this.newRound(); },
  newRound(){ this.setup(); ask("Kuka asuu talossa? Katso ikkunoita."); },
  resize(){ this.setup(); },
  setup(){
    resetTargets(); const n=S.size>=3?4:6, cols=n===4?2:3, rows=2; this.t=0;
    this.house={x:W*0.14,y:H*0.24,w:W*0.72,h:H*0.72};
    const kinds=shuffle(TALKERS.slice()); this.wins=[];
    const cw=this.house.w/cols, ch=(this.house.h-H*0.06)/rows, r=Math.min(cw,ch)*0.34;
    for (let i=0;i<n;i++){ const cx=this.house.x+cw*(i%cols+0.5), cy=this.house.y+H*0.03+ch*(Math.floor(i/cols)+0.5);
      const w={x:cx,y:cy,r,kind:kinds[i],open:0,opening:false,col:pick(["#43b6a5","#ef6351","#5bb8e8","#a27bd6"]),prog:0,hop:0};
      w.tg=Dwell.add({hit:(x,y)=>Math.abs(x-w.x)<w.r*1.15 && Math.abs(y-w.y)<w.r*1.15, onProgress:f=>{w.prog=f;}, onSelect:()=>this.openW(w)});
      this.wins.push(w); }
    this.done=false;
  },
  openW(w){ if (w.opening){ w.hop=0.001; cry(w.kind); burst(w.x,w.y,12); return; } // jo auki: hyppää ja ääntelee, kun katse palaa
    w.opening=true; w.tg.noStat=true; Snd.flip(); later(250,()=>Snd.chime()); burst(w.x,w.y,25); const d=voiceName(w.kind,ANIMALS[w.kind].name);
    if (!this.done && this.wins.every(v=>v.opening)){ this.done=true; Hint.off(); const r=rewardAt(d); later(r,()=>celebrate("Kaikki ystävät löytyivät!")); later(r+4500,()=>this.newRound()); } },
  hint(n){ hintAt(this,this.wins.filter(w=>!w.opening),n,w=>cry(w.kind),this.wins[0].r*1.15); },
  update(dt){ this.t+=dt; for (const w of this.wins){ if (w.opening) w.open=Math.min(1,w.open+dt*2.5); if (w.hop>0){ w.hop+=dt; if (w.hop>0.6) w.hop=0; } } },
  draw(){ bgHills("#bfe6f7","#9fd68c","#7cc36b"); const h=this.house; G.lineWidth=6*U; G.strokeStyle=INK;
    rrect(G,h.x,h.y,h.w,h.h,10*U,"#f6d6a8");
    poly(G,[[h.x-40*U,h.y+6*U],[W/2,h.y-H*0.2],[h.x+h.w+40*U,h.y+6*U]],"#ef6351");
    for (const w of this.wins){ const r=w.r, hi=!w.opening && isHinted(this,w); if (hi){ hintGlow(w.x,w.y,r*1.2,"255,200,40"); G.save(); G.translate(w.x,w.y); G.rotate(Math.sin(Hint.t*8)*0.09); G.scale(Hint.pulse(),Hint.pulse()); G.translate(-w.x,-w.y); }
      rrect(G,w.x-r,w.y-r,r*2,r*2,r*0.12,w.open>0?"#ffe9a8":"#4f6fa8");
      if (w.open>0.3){ const j=w.hop>0?Math.sin(w.hop/0.6*Math.PI)*r*0.25:0; G.save(); G.beginPath(); G.rect(w.x-r,w.y-r,r*2,r*2); G.clip();
        drawAnimal(G,w.kind,w.x,w.y+r*0.25-j-(1-ease((w.open-0.3)/0.7))*-r*1.2,r*1.7,{mouth:"open"}); G.restore(); rrect(G,w.x-r,w.y-r,r*2,r*2,r*0.12,null); }
      drawThing(G,"ikkuna",w.x,w.y,r*2/0.8,{open:w.open,color:w.col,noPane:w.open>0});
      if (hi) G.restore();
      if (w.prog>0 && w.open===0) ringArc(G,w.x,w.y,r*1.25,w.prog,"#ffc845",10*U); }
  }
};

/* Kukkaniitty: katso nuppua, niin se puhkeaa kukkaan */
const Meadow = {
  start(){ this.newRound(); },
  newRound(){ this.setup(); ask("Katso nuppuja, niin ne kukkivat."); },
  resize(){ this.setup(); },
  setup(){ resetTargets(); const n=S.size>=3?6:S.size>=2?8:10; this.fl=[]; this.t=0; this.done=false; this.bees=[];
    const r=60*U*sizeMul();
    for (let i=0;i<n;i++){ let x,y,tries=0; do { x=rand(200*U+r,W-r-40*U); y=rand(H*0.3,H*0.82); tries++; } while (tries<200 && this.fl.some(f=>dist(f.x,f.y,x,y)<r*3.2)); if (tries>=200) continue;
      const f={x,y,r,open:0,col:pick(["#ef6351","#f59fb8","#a27bd6","#ffc845","#5bb8e8","#f79d4a"]),prog:0,bl:false}; f.tg=circleTarget(f,()=>this.bloom(f),{mul:0.8,pad:1.4}); this.fl.push(f); } },
  bloom(f){ f.bl=true; f.hop=0; Dwell.remove(f.tg); const nt=4+this.fl.filter(x=>x.bl).length; // sama sävel soi, kun kukkaa katsoo uudelleen
    replayTarget(f,()=>{ f.hop=0.001; Snd.note(nt,0.5,"sine",0.22); Snd.note(nt+2,0.5,"sine",0.14,0.14); },f.r*1.4); Snd.note(nt,0.5,"sine",0.2); Snd.chime(); burst(f.x,f.y,25,{color:f.col});
    this.bees.push({x:rand(0,W),y:-50,tx:f.x,ty:f.y-f.r*1.2,t:rand(0,6)});
    if (!this.done && this.fl.every(x=>x.bl)){ this.done=true; Hint.off(); later(800,()=>celebrate("Koko niitty kukkii!")); later(5500,()=>this.newRound()); } },
  hint(n){ hintAt(this,this.fl.filter(f=>!f.bl),n,()=>Snd.chime(),this.fl[0].r*1.4); },
  update(dt){ this.t+=dt; for (const f of this.fl) if (f.bl){ f.open=Math.min(1,f.open+dt*1.8); if (f.hop>0){ f.hop+=dt; if (f.hop>0.7) f.hop=0; } }
    for (const b of this.bees){ b.t+=dt; b.x+=(b.tx+Math.sin(b.t*2)*60*U-b.x)*dt*1.5; b.y+=(b.ty+Math.cos(b.t*3)*30*U-b.y)*dt*1.5; } },
  draw(){ bgHills("#d9f0fb","#b6e2a1","#9fd68c");
    G.strokeStyle="#5ea54d"; G.lineWidth=4*U; for (let i=0;i<60;i++){ const x=(i*137)%W, y=H*0.7+((i*53)%(H*0.3)); G.beginPath(); G.moveTo(x,y); G.lineTo(x-6*U,y-18*U); G.moveTo(x,y); G.lineTo(x+6*U,y-16*U); G.stroke(); }
    for (const f of this.fl){ const hi=!f.bl && isHinted(this,f), hop=hopK(f.hop), sw=hi?Math.sin(Hint.t*8)*0.2:Math.sin(this.t*1.5+f.x)*0.04; if (hi) hintGlow(f.x,f.y,f.r*1.1);
      G.save(); G.translate(f.x,f.y+f.r*2.2-hop*f.r*0.9); G.rotate(sw); if (hi) G.scale(Hint.pulse()*1.1,Hint.pulse()*1.1); G.translate(-f.x,-f.y-f.r*2.2);
      if (f.open>0) drawThing(G,"kukka",f.x,f.y,f.r*2.4*(0.6+0.4*ease(f.open)),{color:f.col,open:ease(f.open),rot:this.t*0.2+(f.hop>0?ease(f.hop/0.7)*TAU:0)}); else drawThing(G,"nuppu",f.x,f.y,f.r*2.4,{color:f.col});
      G.restore(); if (f.prog>0 && !f.bl) ringArc(G,f.x,f.y,f.r*1.2,f.prog,"#ffc845",9*U); }
    for (const b of this.bees) drawThing(G,"mehiläinen",b.x,b.y,70*U,{flip:Math.cos(b.t*2)<0}); }
};

/* ===================== 3. OSU KOHTEESEEN ===================== */

/* Kuplat */
const BUBBLE_IN=["tähti","sydän","kala","omena","pallo","kukka"];
const Bubbles = {
  start(){ this.list=[]; this.count=0; this.spawnT=0; this.time=0; this.hud=el("div","hud","0"); UI.appendChild(this.hud); ask("Katso kuplaa, niin se poksahtaa."); },
  hint(){ hintSound(()=>{ Snd.tone(500,0.15,"sine",0.28,0,1.6); Snd.tone(650,0.15,"sine",0.24,0.2,1.6); }); },
  hintList(){ return this.list.filter(b=>b.y<H-b.r && b.y>H*0.35).concat(this.list.filter(b=>b.y<H && b.y>0)); },
  spawn(){ const r=(80+rand(-8,14))*U*sizeMul(); let x,tries=0; do { x=rand(r+20,W-r-20); tries++; } while (tries<30 && this.list.some(b=>Math.abs(b.x-x)<r*2.2 && b.y>H-r*4));
    const b={x,bx:x,y:H+r,r,vy:-rand(45,70)*U*SPEEDS[S.speed].m,ph:rand(0,6),prog:0,alive:true,inside:pick(BUBBLE_IN),col:pick(FX_COLORS)}; b.tg=circleTarget(b,()=>this.pop(b)); this.list.push(b); },
  pop(b){ b.alive=false; Dwell.remove(b.tg); burst(b.x,b.y,35,{color:"#ffffff",kind:"dot"}); burst(b.x,b.y,20); Snd.pop(); this.count++; this.hud.textContent=this.count;
    if (this.count%10===0) celebrate("Hienoa!"); },
  update(dt){ this.time+=dt; this.spawnT-=dt; const max=S.size>=3?3:S.size>=2?4:5;
    if (this.spawnT<=0 && this.list.length<max){ this.spawn(); this.spawnT=rand(1.2,2.2)/SPEEDS[S.speed].m; }
    for (const b of this.list){ const slow=b.prog>0?0.2:1; b.y+=b.vy*dt*slow; b.x=b.bx+Math.sin(this.time*1.2+b.ph)*25*U; if (b.y<-b.r){ b.alive=false; Dwell.remove(b.tg); } }
    this.list=this.list.filter(b=>b.alive); },
  draw(){ bgFlat("#5bb8e8"); G.fillStyle="#4aa6d6"; for (let i=0;i<6;i++){ G.beginPath(); G.arc((i*331)%W,H*0.2+(i*197)%(H*0.7),90*U,0,TAU); G.fill(); }
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#f2d48f"; G.beginPath(); G.moveTo(-10,H*0.92); G.quadraticCurveTo(W/2,H*0.86,W+10,H*0.93); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.fill(); G.stroke();
    const hl=this.hintList();
    for (const b of this.list) scaled(hintK(this,hl,b),b.x,b.y,()=>{ drawThing(G,b.inside,b.x,b.y,b.r*1.1,{color:b.col});
      G.fillStyle="rgba(255,255,255,.28)"; G.beginPath(); G.arc(b.x,b.y,b.r,0,TAU); G.fill(); G.lineWidth=5*U; G.strokeStyle=INK; G.stroke();
      G.lineWidth=3*U; G.strokeStyle="#fff"; G.beginPath(); G.arc(b.x,b.y,b.r*0.75,-2.6,-1.9); G.stroke();
      if (b.prog>0) ringArc(G,b.x,b.y,b.r+10*U,b.prog,"#ffc845",10*U); }); }
};

/* Kurkistaja: kukkuloilla on paikallaan pysyvät pusikot, ja eläin kurkistaa vuorollaan jonkin takaa.
   Pusikoiden koko ja paikat eivät riipu kokoasetuksesta (käyttäjän toive). */
function quadY(x,p0,p1,p2){ let a=0,b=1; for (let k=0;k<30;k++){ const t=(a+b)/2, xt=(1-t)*(1-t)*p0[0]+2*(1-t)*t*p1[0]+t*t*p2[0]; if (xt<x) a=t; else b=t; } const t=(a+b)/2; return (1-t)*(1-t)*p0[1]+2*(1-t)*t*p1[1]+t*t*p2[1]; }
function hill1Y(x){ return x<=W*0.62 ? quadY(x,[-10,H*0.72],[W*0.3,H*0.56],[W*0.62,H*0.7]) : quadY(x,[W*0.62,H*0.7],[W*0.85,H*0.78],[W+10,H*0.64]); }
function hill2Y(x){ return quadY(x,[-10,H*0.86],[W*0.45,H*0.74],[W+10,H*0.88]); }
function drawBush(c,x,gy,w){ const h=w*0.62, lumps=[[-0.3,0.42,0.3],[0,0.62,0.36],[0.3,0.44,0.3],[-0.12,0.3,0.28],[0.16,0.3,0.28]];
  c.save(); c.fillStyle="rgba(74,52,38,.18)"; c.beginPath(); c.ellipse(x,gy,w*0.56,w*0.08,0,0,TAU); c.fill(); c.restore();
  c.save(); c.beginPath(); c.rect(x-w,gy-h*2,w*2,h*2); c.clip(); // pohja suoraan maata vasten
  c.lineWidth=Math.max(6,10*U); c.strokeStyle=INK; c.fillStyle="#5ea54d";
  for (const [dx,dy,rr] of lumps){ c.beginPath(); c.arc(x+dx*w,gy-dy*h+h*0.2,rr*w,0,TAU); c.stroke(); }
  for (const [dx,dy,rr] of lumps){ c.beginPath(); c.arc(x+dx*w,gy-dy*h+h*0.2,rr*w,0,TAU); c.fill(); }
  c.fillStyle="#6fbb5b"; for (const [dx,dy,rr] of lumps.slice(0,3)){ c.beginPath(); c.arc(x+dx*w-rr*w*0.25,gy-dy*h+h*0.2-rr*w*0.3,rr*w*0.38,0,TAU); c.fill(); }
  c.restore();
  c.lineWidth=Math.max(3,5*U); c.strokeStyle=INK; c.beginPath(); c.moveTo(x-w*0.6,gy); c.lineTo(x+w*0.6,gy); c.stroke(); }
const Peeker = {
  start(){ this.count=0; this.times=[]; this.hud=el("div","hud",""); UI.appendChild(this.hud); this.o={x:W/2,y:H/2,r:0,prog:0}; this.cur=-1; this.layout(); this.place(true); this.updHud(); },
  resize(){ this.layout(); if (this.o.kind) this.setPos(); },
  layout(){ const wb=Math.min(W*0.16,H*0.27), wf=Math.min(W*0.19,H*0.32);
    this.bushes=[[0.16,1,wb],[0.5,1,wb],[0.84,1,wb],[0.31,2,wf],[0.69,2,wf]].map(([fx,hill,w])=>{ const x=W*fx; return {x, gy:(hill===1?hill1Y(x):hill2Y(x))+w*0.04, w, hill}; }); },
  setPos(){ const b=this.bushes[this.cur], o=this.o; o.r=b.w*0.36; o.x=b.x; o.y=b.gy-b.w*0.62-o.r*0.45; },
  place(first){ const o=this.o; let i; do { i=Math.floor(Math.random()*this.bushes.length); } while (i===this.cur); this.cur=i; this.setPos();
    o.kind=pick(TALKERS); o.appear=0; o.wait=0; o.hinted=false; o.jump=0;
    if (o.tg) Dwell.remove(o.tg); o.tg=circleTarget(o,()=>this.hit()); this.lastT=performance.now(); if (first) ask("Kuka kurkistaa? Etsi se!"); },
  hint(){ hintSound(()=>{ const o=this.o; if (o.tg && !voice(o.kind)) Snd.chime(); }); },
  hit(){ const o=this.o; this.times.push((performance.now()-this.lastT)/1000); this.count++; burst(o.x,o.y,40); o.hold=voiceName(o.kind,ANIMALS[o.kind].name); if (!o.hold) Snd.success(); // ääni ja nimi kuuluvat rauhassa
    o.jump=0.001; Dwell.remove(o.tg); o.tg=null; this.updHud(); later(1100+(o.hold?o.hold*1000+300:0),()=>this.place()); },
  updHud(){ this.hud.textContent=`★ ${this.count}`; },
  update(dt){ const o=this.o; o.appear=Math.min(1,o.appear+dt*2.5); if (o.jump>0) o.jump+=dt; else o.wait+=dt; if (o.wait>6 && !o.hinted){ o.hinted=true; Snd.chime(); } },
  draw(){ bgHills("#cdebf7","#b6e2a1","#9fd68c"); const o=this.o;
    this.bushes.forEach((b,i)=>{
      if (i===this.cur && o.kind){ let up=ease(o.appear); if (o.jump>0) up=1-ease((o.jump-(o.hold||0))*1.4);
        const pulse=o.jump>0?1:Hint.active?Hint.pulse():o.wait>6?1+0.08*Math.sin(o.wait*6):1, hide=b.gy-b.w*0.2;
        G.save(); G.beginPath(); G.rect(0,0,W,hide); G.clip();
        drawAnimal(G,o.kind,o.x,o.y+(1-up)*(hide-o.y+o.r*1.2),o.r*2*pulse,{mouth:o.jump>0?"open":"smile",eyes:o.jump>0?"happy":"open"}); G.restore(); }
      drawBush(G,b.x,b.gy,b.w);
      if (i===this.cur && o.prog>0 && o.jump===0) ringArc(G,o.x,o.y,o.r*1.15,o.prog,"#ffc845",12*U); }); }
};

/* Hiiret: hiiri nousee kolosta ja odottaa, kunnes sitä katsotaan; se houkuttelee äänellä ja heilumalla */
const Moles = {
  start(){ this.setup(); this.count=0; this.hud=el("div","hud","0"); UI.appendChild(this.hud); ask("Katso hiirtä, kun se nousee kolosta."); },
  hint(){ if (this.m) this.m.lureT=0.5+0.07*Hint.prompt.length; }, // houkutus vasta ohjeen jälkeen
  lure(m){ m.lureT=6; m.dance=1; if (!voice("hiiri")){ Snd.tone(420,0.14,"sine",0.14,0,1.5); Snd.tone(520,0.18,"sine",0.14,0.2,1.5); } },
  resize(){ this.setup(); },
  setup(){ if (this.m && this.m.tg) Dwell.remove(this.m.tg); const n=S.size>=3?3:6, cols=3, rows=n/cols; this.holes=[]; const r=(rows===1?150:120)*U*sizeMul();
    for (let i=0;i<n;i++) this.holes.push({x:W*(0.2+0.3*(i%cols)), y: rows===1?H*0.8:H*(0.62+0.26*Math.floor(i/cols)), r});
    this.m=null; this.wait=0.8; this.t=0; },
  spawn(){ const h=pick(this.holes.filter(x=>x!==this.lastH)); const m={h,x:h.x,y:h.y-h.r*0.55,r:h.r*0.62,up:0,state:"up",t:0,prog:0,hit:false,lureT:3,dance:0}; m.tg=circleTarget(m,()=>this.hitM(m),{pad:1.35}); this.m=m; Snd.tone(300,0.15,"sine",0.24,0,1.6); },
  hitM(m){ m.hit=true; m.state="happy"; m.t=0; Dwell.remove(m.tg); this.count++; this.hud.textContent=this.count; burst(m.x,m.y,35,{kind:"star"}); m.stay=1.2+voice("hiiri"); const n=this.count; later((m.stay-1.2)*1000,()=>{ Snd.success(); if (n%5===0) say(pick(["Hienoa!","Jee!","Hyvä!"])); }); },
  update(dt){ this.t+=dt; const m=this.m;
    if (!m){ this.wait-=dt; if (this.wait<=0) this.spawn(); return; }
    const sp=SPEEDS[S.speed].m; m.t+=dt; m.dance=Math.max(0,m.dance-dt);
    if (m.state==="up"){ m.up=Math.min(1,m.up+dt*3*sp); if (m.prog===0){ m.lureT-=dt; if (m.lureT<=0) this.lure(m); } }
    else if (m.state==="happy"){ if (m.t>m.stay) m.state="down"; }
    else if (m.state==="down"){ m.up=Math.max(0,m.up-dt*3*sp); if (m.up===0){ this.wait=rand(0.5,1.2)/sp; this.lastH=m.h; this.m=null; } } },
  draw(){ bgFlat("#cdebf7"); drawThing(G,"pilvi",W*0.2,H*0.14,150*U); drawThing(G,"pilvi",W*0.75,H*0.1,110*U); drawThing(G,"aurinko",W*0.9,H*0.17,130*U);
    G.lineWidth=5*U; G.strokeStyle=INK; G.fillStyle="#9fd68c"; G.beginPath(); G.moveTo(-10,H*0.42); G.quadraticCurveTo(W*0.3,H*0.34,W*0.6,H*0.41); G.quadraticCurveTo(W*0.85,H*0.46,W+10,H*0.38); G.lineTo(W+10,H+10); G.lineTo(-10,H+10); G.closePath(); G.fill(); G.stroke();
    for (const h of this.holes){ drawThing(G,"myyränkolo",h.x,h.y,h.r*2.1); }
    const m=this.m; if (m){ const h=m.h; G.save(); G.beginPath(); G.rect(h.x-h.r*1.2,0,h.r*2.4,h.y); G.clip();
      const y=h.y+h.r*0.9-ease(m.up)*h.r*1.55-Math.abs(Math.sin(m.dance*Math.PI*3))*h.r*0.18, k=m.state==="up"?Hint.pulse():1; drawAnimal(G,"hiiri",h.x,y,h.r*1.5*k,{tilt:Math.sin(m.dance*Math.PI*4)*0.14,eyes:m.state==="happy"?"happy":"open",mouth:m.state==="happy"?"open":"smile"});
      G.restore(); m.y=y; if (m.prog>0) ringArc(G,m.x,m.y,m.r*1.3,m.prog,"#ffc845",10*U);
      G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.ellipse(h.x,h.y,h.r*0.95*1.05,h.r*0.32*1.05,0,0,Math.PI); G.stroke(); } }
};

/* Yhdistä pisteet: katso aina keltaista pistettä, kuva syntyy (ei numeroita; alkaa kolmiosta) */
const DOT_SHAPES = [
  { name:"tähti", col:"#ffc845", pts:(()=>{ const a=[]; for (let i=0;i<10;i++){ const rr=i%2?0.24:0.48, an=-Math.PI/2+i*Math.PI/5; a.push([0.5+Math.cos(an)*rr,0.53+Math.sin(an)*rr]); } return a; })() },
  { name:"talo", col:"#ef6351", pts:[[0.2,0.9],[0.2,0.45],[0.5,0.1],[0.8,0.45],[0.8,0.9]] },
  { name:"kala", col:"#f79d4a", pts:[[0.06,0.5],[0.3,0.22],[0.65,0.3],[0.95,0.12],[0.95,0.88],[0.65,0.7],[0.3,0.78]] },
  { name:"sydän", col:"#f59fb8", pts:[[0.5,0.3],[0.7,0.12],[0.9,0.25],[0.88,0.5],[0.5,0.9],[0.12,0.5],[0.1,0.25],[0.3,0.12]] },
  { name:"vene", col:"#5bb8e8", pts:[[0.1,0.65],[0.45,0.65],[0.45,0.08],[0.82,0.6],[0.92,0.65],[0.75,0.9],[0.25,0.9]] },
  { name:"kolmio", col:"#7cc36b", pts:[[0.5,0.1],[0.9,0.85],[0.1,0.85]] },
];
const Dots = {
  start(){ const tri=DOT_SHAPES.find(s=>s.name==="kolmio"); this.order=[tri,...shuffle(DOT_SHAPES.filter(s=>s!==tri))]; this.idx=-1; this.next(); },
  resize(){ this.layout(); },
  hint(){ hintSound(()=>{ Snd.note(8,0.3,"triangle",0.18); Snd.note(9,0.4,"triangle",0.18,0.25); }); },
  next(){ this.idx=(this.idx+1)%this.order.length; this.sh=this.order[this.idx]; this.n=0; this.done=false; this.fill=0; this.layout(); ask("Katso keltaista."); },
  layout(){ resetTargets(); const sz=Math.min(W*0.75,H*0.78); this.box={x:(W-sz)/2,y:(H-sz)/2+H*0.03,s:sz}; const r=46*U*sizeMul();
    this.dots=this.sh.pts.map((p,i)=>({x:this.box.x+p[0]*sz, y:this.box.y+p[1]*sz, r, i, prog:0}));
    this.dots.forEach(d=>{ d.tg=Dwell.add({ obj:d, mul:0.8, hit:(x,y)=>nearHit(d,this.dots,x,y,d.r*1.3), onProgress:f=>{ d.prog=f; }, onSelect:()=>this.hitDot(d) }); d.tg.enabled=d.i===this.n; }); },
  hitDot(d){ this.n++; Snd.note(this.n+1,0.3,"triangle",0.2); burst(d.x,d.y,14);
    if (this.n>=this.dots.length){ this.done=true; Hint.off(); later(300,()=>celebrate(this.sh.name+"! Hienoa!")); later(4200,()=>this.next()); }
    this.dots.forEach(x=>{ x.tg.enabled = x.i===this.n; }); },
  update(dt){ this.t=(this.t||0)+dt; if (this.done) this.fill=Math.min(1,this.fill+dt*1.5); },
  draw(){ bgFlat("#fffaf0"); const d=this.dots; G.lineCap="round"; G.lineJoin="round";
    if (this.done){ G.globalAlpha=this.fill; poly(G,d.map(p=>[p.x,p.y]),this.sh.col,false); G.globalAlpha=1; }
    // ohuet apuviivat
    G.setLineDash([10*U,14*U]); G.lineWidth=4*U; G.strokeStyle="rgba(45,42,50,.25)"; G.beginPath(); d.forEach((p,i)=>i?G.lineTo(p.x,p.y):G.moveTo(p.x,p.y)); G.closePath(); G.stroke(); G.setLineDash([]);
    G.lineWidth=12*U; G.strokeStyle=INK; G.beginPath(); for (let i=0;i<this.n && i<d.length;i++){ i?G.lineTo(d[i].x,d[i].y):G.moveTo(d[i].x,d[i].y); } if (this.done) G.closePath(); if (this.n>1||this.done) G.stroke();
    for (const p of d){ const active=p.i===this.n && !this.done, doneDot=p.i<this.n;
      const r=p.r*(active?(Hint.active?2*Hint.pulse()-1:1+0.08*Math.sin(this.t*6)):1); G.lineWidth=5*U; G.strokeStyle=INK;
      circ(G,p.x,p.y,r,doneDot?"#7cc36b":active?"#ffc845":"#fffaf0");
      if (active && p.prog>0) ringArc(G,p.x,p.y,r+12*U,p.prog,"#ffc845",9*U); }
    if (this.done) text(G,this.sh.name.toUpperCase(),W/2,H*0.08,64*U); }
};

/* ===================== 4. VALITSE ===================== */

/* Soittorasia */
const INSTRUMENTS = [
  ["rumpu","Rumpu","c-tomato", ()=>{ for (const d of [0,0.3,0.45]){ Snd.tone(110,0.3,"sine",0.5,d,0.5); Snd.noise(0.1,0.2,900,d); } }],
  ["kello","Kello","c-sun", ()=>{ [10,8,10,8].forEach((n,i)=>Snd.note(n,0.7,"sine",0.2,i*0.18)); }],
  ["ksylofoni","Ksylofoni","c-sky", ()=>{ [0,2,4,5,7,9].forEach((n,i)=>Snd.note(n+2,0.35,"sine",0.25,i*0.09)); }],
  ["marakassi","Marakassit","c-leaf", ()=>{ for (let i=0;i<4;i++) Snd.noise(0.12,0.25,6000,i*0.15,0.8); }],
  ["piano","Piano","c-plum", ()=>{ [0,4,7].forEach(n=>Snd.note(n,0.9,"triangle",0.15)); [2,5,9].forEach(n=>Snd.note(n,0.9,"triangle",0.12,0.5)); }],
  ["torvi","Torvi","c-orange", ()=>{ [3,5,7].forEach((n,i)=>Snd.note(n,0.3,"sawtooth",0.08,i*0.18)); Snd.note(7,0.7,"sawtooth",0.08,0.55); }],
];
const Music = {
  start(){ UI.appendChild(el("div","prompt","Valitse soitin")); const box=el("div","choices"); box.style.cssText=gridStyle(S.choices);
    for (const [k,name,cls,play] of INSTRUMENTS.slice(0,S.choices)){ const c=card(cls,(cx,w,h)=>drawThing(cx,k,w/2,h/2,h*0.8),name); box.appendChild(c);
      domTarget(c,()=>{ play(); const [x,y]=centerOf(c); burst(x,y,30); },{repeat:true}); }
    UI.appendChild(box); say("Valitse soitin."); }
};

/* Ruoki eläin: valitse ruoka, eläin syö sen */
const FOODS=["omena","banaani","porkkana","juusto","mansikka","leipä","kakku"];
const Feed = {
  start(){ this.order=shuffle(TALKERS.slice()); this.i=-1; this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; this.i=(this.i+1)%this.order.length; this.kind=this.order[this.i]; this.state="hungry"; this.t=0; this.fly=null;
    const name=ANIMALS[this.kind].name;
    const pr=el("div","prompt",`Mitä <b>${name}</b> syö?`); pr.style.top="1.5vh"; UI.appendChild(pr);
    const n=Math.min(S.choices,4), box=el("div","choices"); box.style.cssText=`top:54vh;grid-template-columns:repeat(${n},minmax(0,1fr));grid-template-rows:minmax(0,1fr);`;
    const foods=shuffle(FOODS.slice()).slice(0,n); const cols=shuffle(CARD_COLS.slice());
    foods.forEach((f,i)=>{ const c=card(cols[i],(cx,w,h)=>drawThing(cx,f,w/2,h/2,h*0.75)); box.appendChild(c); domTarget(c,()=>this.feed(c,f)); });
    UI.appendChild(box); say("Mitä "+name+" syö?"); },
  feed(c,f){ if (this.state!=="hungry") return; const [x,y]=centerOf(c); this.fly={f,x0:x,y0:y,t:0}; this.state="flying"; Snd.tone(400,0.4,"sine",0.15,0,2); },
  update(dt){ this.t+=dt; if (this.fly){ this.fly.t+=dt*1.6; if (this.fly.t>=1 && this.state==="flying"){ this.state="eating"; this.t=0; Snd.munch(); say("Nam nam!"); later(700,()=>{ burst(W/2,H*0.25,30,{kind:"star"}); Snd.success(); }); later(3200,()=>this.round()); } } },
  draw(){ bgFlat("#fde9c9"); G.fillStyle="#f7d6a3"; G.fillRect(0,H*0.46,W,H*0.54); G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(0,H*0.46); G.lineTo(W,H*0.46); G.stroke();
    const s=Math.min(H*0.4,W*0.3), ax=W/2, ay=H*0.28;
    let mood={mouth:"o"}; if (this.state==="flying") mood={mouth:"open"}; if (this.state==="eating") mood={eyes:"happy",mouth:Math.floor(this.t*6)%2?"open":"smile"};
    const bob = this.state==="eating"?Math.abs(Math.sin(this.t*8))*10*U:Math.sin(this.t*2)*4*U;
    drawAnimal(G,this.kind,ax,ay-bob+20*U,s,mood);
    if (this.fly && this.fly.t<1){ const k=ease(this.fly.t), x=this.fly.x0+(ax-this.fly.x0)*k, y=this.fly.y0+(ay+s*0.15-this.fly.y0)*k-Math.sin(k*Math.PI)*120*U; drawThing(G,this.fly.f,x,y,s*0.45*(1-0.5*k)); } }
};

/* Pue koira */
const WEAR_STEPS = [
  { key:"hattu", q:"Valitse hattu", items:[["pipo","Pipo"],["kruunu","Kruunu"],["lippis","Lippis"],["juhla","Juhlahattu"]], art:(c,v,w,h)=>drawThing(c,"hattu-"+v,w/2,h*0.55,h*0.85) },
  { key:"huivi", q:"Valitse huivi", items:[["#ef6351","Punainen"],["#5bb8e8","Sininen"],["#7cc36b","Vihreä"],["#ffc845","Keltainen"],["#a27bd6","Violetti"],["#f59fb8","Pinkki"]], art:(c,v,w,h)=>drawThing(c,"huivi",w/2,h*0.42,h*0.85,{color:v}) },
  { key:"lasit", q:"Valitse lasit", items:[["pyöreä","Pyöreät"],["tähti","Tähtilasit"],["aurinko","Aurinkolasit"]], art:(c,v,w,h)=>drawThing(c,"lasit",w/2,h/2,h*0.9,{style:v,color:v==="tähti"?"#f59fb8":INK}) },
];
const DressUp = {
  start(){ this.wear={}; this.step=0; this.t=0; this.dance=0; this.showStep(); },
  showStep(){ resetTargets(); UI.innerHTML=""; const st=WEAR_STEPS[this.step];
    const pr=el("div","prompt",st.q); pr.style.cssText+="left:44vw;right:2vw;"; UI.appendChild(pr);
    const n=Math.min(S.choices,st.items.length), box=el("div","choices"); const [cc,rr]=n<=2?[1,2]:n===3?[1,3]:[2,Math.ceil(n/2)];
    box.style.cssText=`left:46vw;grid-template-columns:repeat(${cc},minmax(0,1fr));grid-template-rows:repeat(${rr},minmax(0,1fr));`;
    const cols=shuffle(CARD_COLS.slice());
    shuffle(st.items.slice()).slice(0,n).forEach(([v,label],i)=>{ const c=card(cols[i],(cx,w,h)=>st.art(cx,v,w,h),label); c.style.fontSize="3.4vh"; box.appendChild(c); domTarget(c,()=>this.choose(st.key,v,label)); });
    UI.appendChild(box); say(st.q+"."); },
  choose(k,v,label){ this.wear[k]=v; Snd.chime(); burst(W*0.23,H*0.4,30); this.dance=0.001; say(pick(["Hieno!","Komea!","Ihana!"]));
    this.step++; if (this.step>=WEAR_STEPS.length){ resetTargets(); UI.innerHTML=""; later(500,()=>celebrate("Koira on valmis juhliin!")); later(5000,()=>this.start()); this.done=true; } else later(900,()=>this.showStep()); },
  update(dt){ this.t+=dt; if (this.dance>0) this.dance+=dt; if (this.dance>1.2 && this.step<WEAR_STEPS.length) this.dance=0; },
  draw(){ bgFlat("#f3e3ff"); G.fillStyle="#e6cff9"; G.fillRect(0,H*0.82,W,H*0.18); G.lineWidth=5*U; G.strokeStyle=INK; G.beginPath(); G.moveTo(0,H*0.82); G.lineTo(W,H*0.82); G.stroke();
    const s=Math.min(H*0.42,W*0.26), done=this.step>=WEAR_STEPS.length, d=this.dance>0||done;
    const tilt = d?Math.sin(this.t*6)*0.06:0, by=H*0.3-(d?Math.abs(Math.sin(this.t*6))*15*U:0);
    G.save(); G.translate(W*0.23,H*0.6); G.rotate(tilt); G.translate(-W*0.23,-H*0.6); drawDogBody(G,W*0.23,by,s,this.wear,{mouth:d?"open":"smile",eyes:d?"happy":"open",wave:done}); G.restore(); }
};

/* Etsi oikea */
const FIND_SETS = [
  { kind:"a", items:TALKERS },
  { kind:"t", items:["omena","banaani","porkkana","juusto","mansikka","leipä","kakku"] },
  { kind:"t", items:["pallo","auto","talo","puu","aurinko","kenkä","nalle","pyörä","kala","raketti"] },
  { kind:"c", items:[["punainen","#ef6351"],["sininen","#5bb8e8"],["keltainen","#ffc845"],["vihreä","#7cc36b"],["violetti","#a27bd6"],["oranssi","#f79d4a"]] },
  { kind:"s", items:["ympyrä","neliö","kolmio","sydän","tähti"] },
];
const FindIt = {
  start(){ this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; this.over=false; this.wrong=0;
    const set=pick(FIND_SETS), opts=shuffle(set.items.slice()).slice(0,S.choices), ans=pick(opts); this.ans=ans;
    const nm = o => Array.isArray(o)?o[0]:o;
    const art = o => (c,w,h)=>{ if (set.kind==="a") drawAnimal(c,o,w/2,h/2+h*0.04,h*0.8); else if (set.kind==="c") drawThing(c,"pallo",w/2,h/2,h*0.8,{color:o[1]}); else if (set.kind==="s") drawThing(c,o,w/2,h/2,h*0.75,{color:"#5bb8e8"}); else drawThing(c,o,w/2,h/2,h*0.75); };
    this.nm=nm(ans); UI.appendChild(el("div","prompt",`Etsi <b>${this.nm}</b>`));
    const box=el("div","choices"); box.style.cssText=gridStyle(S.choices); this.cards=[];
    opts.forEach(o=>{ const c=card("c-paper",art(o)); box.appendChild(c); this.cards.push([c,o]); domTarget(c,()=>this.choose(c,o,nm(o))); });
    UI.appendChild(box); say("Etsi "+this.nm+"."); },
  choose(c,o,name){ if (this.over) return;
    if (o===this.ans){ this.over=true; c.classList.add("right"); c.appendChild(el("div",null,name)); const [x,y]=centerOf(c); burst(x,y,50); celebrate("Oikein! "+name+"."); later(2600,()=>this.round()); }
    else { this.wrong++; Stats.miss(); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); Snd.soft(); say("Tämä on "+name+". Etsi "+this.nm+".");
      if (this.wrong>=2) for (const [cc,oo] of this.cards) if (oo===this.ans) cc.classList.add("right"); } }
};

/* Muistipeli */
const Memory = {
  start(){ this.round(); },
  round(){ resetTargets(); UI.innerHTML=""; const pairs=clamp(S.choices,2,3), n=pairs*2; /* enintään 6 korttia */ this.open=[]; this.busy=false; this.found=0; this.pairs=pairs;
    const kinds=shuffle(TALKERS.slice()).slice(0,pairs), deck=shuffle([...kinds,...kinds]);
    const box=el("div","choices"); box.style.cssText=gridStyle(n)+"top:4vh;left:calc(max(4vw, 44px) + 14vh);right:3vw;";
    this.cards=deck.map(k=>{ const c=el("div","target choice c-sky memback"); const ic=el("div","ic"); const cv=artCanvas((cx,w,h)=>this.back(cx,w,h),300,300); ic.appendChild(cv); c.appendChild(ic); box.appendChild(c);
      const o={c,cv,k,up:false,done:false}; o.tg=domTarget(c,()=>this.flip(o),{mul:0.9}); return o; });
    UI.appendChild(box); ask("Etsi parit."); },
  back(c,w,h){ drawThing(c,"tähti",w/2,h/2,h*0.5,{color:"#ffc845"}); },
  show(o,up){ o.up=up; o.c.className="target choice "+(up?"c-paper":"c-sky memback")+(o.done?" right":""); o.cv.redraw(up?(cx,w,h)=>drawAnimal(cx,o.k,w/2,h/2+h*0.04,h*0.8):(cx,w,h)=>this.back(cx,w,h)); },
  flip(o){ if (this.busy || o.up || o.done) return; Snd.flip(); this.show(o,true); this.open.push(o);
    if (this.open.length===2){ const [a,b]=this.open; this.busy=true;
      if (a.k===b.k){ later(400,()=>{ a.done=b.done=true; this.show(a,true); this.show(b,true); Dwell.remove(a.tg); Dwell.remove(b.tg); Snd.chime(); say(ANIMALS[a.k].name); const [x,y]=centerOf(b.c); burst(x,y,30); this.open=[]; this.busy=false; this.found++;
          if (this.found===this.pairs){ later(600,()=>celebrate("Löysit kaikki parit!")); later(4500,()=>this.round()); } }); }
      else { Stats.miss(); later(1400,()=>{ this.show(a,false); this.show(b,false); this.open=[]; this.busy=false; }); } } }
};

/* ---------- Kuvakkeet ja rekisteröinti ---------- */
registerGame(0,{name:"Tähtisade", desc:"Katse jättää tähtiä", icon:(c,w,h)=>{ c.fillStyle="#243a73"; c.beginPath(); c.roundRect(w*0.12,h*0.06,w*0.76,h*0.88,24); c.fill(); for (const [x,y,s] of [[0.35,0.35,0.35],[0.62,0.55,0.45],[0.4,0.72,0.22],[0.7,0.25,0.2]]) drawThing(c,"tähti",w*x,h*y,h*s); }, screen:Starfall});
registerGame(0,{name:"Värisivellin", desc:"Maalaa katseella", icon:(c,w,h)=>{ c.lineCap="round"; for (const [col,y] of [["#ef6351",0.35],["#5bb8e8",0.55],["#7cc36b",0.75]]){ c.strokeStyle=INK; c.lineWidth=34; c.beginPath(); c.moveTo(w*0.2,h*y); c.quadraticCurveTo(w*0.5,h*(y-0.2),w*0.8,h*y); c.stroke(); c.strokeStyle=col; c.lineWidth=24; c.stroke(); } }, screen:Painter});
registerGame(0,{name:"Herätä eläin", desc:"Katso, niin se herää", icon:(c,w,h)=>{ drawAnimal(c,"koira",w/2,h*0.55,h*0.75,{eyes:"closed",mouth:"flat"}); text(c,"z",w*0.8,h*0.2,40); text(c,"z",w*0.72,h*0.32,28); }, screen:WakeUp});
registerGame(0,{name:"Ilmapallo", desc:"Katso, niin se kasvaa", icon:(c,w,h)=>drawThing(c,"ilmapallo",w/2,h*0.38,h*0.7,{color:"#ef6351"}), screen:Balloon});
registerGame(0,{name:"Seuraa perhosta", desc:"Katse kuljettaa perhosta", icon:(c,w,h)=>{ drawThing(c,"kukka",w*0.75,h*0.45,h*0.4,{color:"#f59fb8"}); drawThing(c,"perhonen",w*0.35,h*0.4,h*0.6,{color:"#a27bd6"}); }, screen:Butterfly});
registerGame(1,{name:"Taskulamppu", desc:"Etsi eläimet pimeästä", icon:(c,w,h)=>{ c.fillStyle="#1d2440"; c.beginPath(); c.roundRect(w*0.12,h*0.06,w*0.76,h*0.88,24); c.fill(); c.fillStyle="#fff7c2"; c.beginPath(); c.arc(w*0.5,h*0.5,h*0.36,0,TAU); c.fill(); drawAnimal(c,"pöllö",w*0.5,h*0.52,h*0.5); }, screen:Flashlight});
registerGame(1,{name:"Raaputus", desc:"Mikä kuvan alla on?", icon:(c,w,h)=>{ drawAnimal(c,"leijona",w/2,h/2,h*0.8); c.fillStyle="#a27bd6"; c.beginPath(); c.moveTo(w*0.55,0); c.lineTo(w,0); c.lineTo(w,h); c.lineTo(w*0.35,h); c.quadraticCurveTo(w*0.6,h*0.5,w*0.55,0); c.fill(); }, screen:Scratch});
registerGame(1,{name:"Ikkunat", desc:"Kuka kurkistaa?", icon:(c,w,h)=>{ drawThing(c,"ikkuna",w*0.32,h*0.5,h*0.55,{open:0}); c.save(); c.beginPath(); c.rect(w*0.57,h*0.28,h*0.44,h*0.44); c.clip(); c.fillStyle="#ffe9a8"; c.fill(); drawAnimal(c,"kissa",w*0.57+h*0.22,h*0.55,h*0.4); c.restore(); drawThing(c,"ikkuna",w*0.57+h*0.22,h*0.5,h*0.55,{open:1,noPane:true}); }, screen:Windows});
registerGame(1,{name:"Kukkaniitty", desc:"Katso nuput kukkaan", icon:(c,w,h)=>{ drawThing(c,"nuppu",w*0.28,h*0.3,h*0.35,{color:"#ef6351"}); drawThing(c,"kukka",w*0.55,h*0.25,h*0.4,{color:"#f59fb8"}); drawThing(c,"kukka",w*0.78,h*0.38,h*0.32,{color:"#ffc845"}); }, screen:Meadow});
registerGame(2,{name:"Kuplat", desc:"Poksauta katseella", icon:(c,w,h)=>{ for (const [x,y,s] of [[0.35,0.55,0.32],[0.65,0.4,0.24],[0.55,0.78,0.16]]){ c.lineWidth=6; c.strokeStyle=INK; c.fillStyle="rgba(91,184,232,.45)"; c.beginPath(); c.arc(w*x,h*y,h*s,0,TAU); c.fill(); c.stroke(); } drawThing(c,"tähti",w*0.35,h*0.55,h*0.3); }, screen:Bubbles});
registerGame(2,{name:"Kurkistaja", desc:"Kuka pensaassa?", icon:(c,w,h)=>{ drawAnimal(c,"kissa",w/2,h*0.45,h*0.6); c.lineWidth=6; c.strokeStyle=INK; for (const [dx,rr] of [[-0.2,0.2],[0,0.24],[0.2,0.2]]) circ(c,w*(0.5+dx),h*0.78,h*rr,"#5ea54d"); }, screen:Peeker});
registerGame(2,{name:"Hiiret", desc:"Katso hiirtä", icon:(c,w,h)=>{ drawAnimal(c,"hiiri",w/2,h*0.45,h*0.55); drawThing(c,"myyränkolo",w/2,h*0.78,h*0.7); }, screen:Moles});
registerGame(2,{name:"Yhdistä pisteet", desc:"Katso keltaista pistettä", icon:(c,w,h)=>{ const pts=[[0.3,0.75],[0.5,0.25],[0.7,0.75]]; c.lineWidth=10; c.strokeStyle=INK; c.beginPath(); c.moveTo(w*0.3,h*0.75); c.lineTo(w*0.5,h*0.25); c.stroke(); pts.forEach(([x,y],i)=>{ c.lineWidth=5; circ(c,w*x,h*y,h*0.11,i<2?"#7cc36b":"#ffc845"); }); }, screen:Dots});
registerGame(3,{name:"Soittorasia", desc:"Valitse soitin", icon:(c,w,h)=>{ drawThing(c,"rumpu",w*0.33,h*0.55,h*0.5); drawThing(c,"kello",w*0.7,h*0.5,h*0.45); }, screen:Music});
registerGame(3,{name:"Ruoki eläin", desc:"Mitä se syö?", icon:(c,w,h)=>{ drawAnimal(c,"hiiri",w*0.4,h*0.55,h*0.55,{mouth:"open"}); drawThing(c,"juusto",w*0.75,h*0.55,h*0.4); }, screen:Feed});
registerGame(3,{name:"Pue koira", desc:"Hattu, huivi, lasit", icon:(c,w,h)=>{ drawAnimal(c,"koira",w/2,h*0.6,h*0.55); drawThing(c,"hattu-kruunu",w/2,h*0.28,h*0.35); }, screen:DressUp});
registerGame(3,{name:"Etsi oikea", desc:"Kuuntele ja valitse", icon:(c,w,h)=>{ drawThing(c,"omena",w*0.32,h*0.5,h*0.4); drawAnimal(c,"kissa",w*0.68,h*0.52,h*0.42); }, screen:FindIt});
registerGame(3,{name:"Muistipeli", desc:"Etsi parit", icon:(c,w,h)=>{ c.lineWidth=6; c.strokeStyle=INK; rrect(c,w*0.18,h*0.15,w*0.28,h*0.7,14,"#7cc8f0"); drawThing(c,"tähti",w*0.32,h*0.5,h*0.25); rrect(c,w*0.54,h*0.15,w*0.28,h*0.7,14,"#fffaf0"); drawAnimal(c,"possu",w*0.68,h*0.52,h*0.3); }, screen:Memory});
