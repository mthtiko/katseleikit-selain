"use strict";
/* =========================================================================
   Katseleikit – ydin: asetukset, äänet, puhe, palautetehosteet,
   viipymävalinta (dwell), valikot ja pääsilmukka.
   Ohjaus pelkällä hiiren osoittimen liikkeellä (esim. Tobii Dynavox PCEye 5).
   ========================================================================= */

/* ---------------- Asetukset ---------------- */
const DEFAULTS = { dwell:1.0, size:2, choices:2, sound:true, vol:3, speech:true, marker:2, hideCursor:true,
  backBtn:true, backMul:2, speed:1, adultLock:true, click:true, theme:"tarra", area:1, smooth:0, scratch:70, v3:true, ringCursor:false, fillT:50, fillC:0, ringStyle:"fill" };
// Valinta-ajan täytön värit (asetus "Täytön väri"); c = "r,g,b"
const FILLS=[{n:"Valkoinen",c:"255,255,255"},{n:"Musta",c:"0,0,0"},{n:"Punainen",c:"230,20,30"},{n:"Keltainen",c:"255,220,0"},{n:"Vihreä",c:"0,170,60"},{n:"Sininen",c:"0,90,230"},{n:"Violetti",c:"140,40,200"},{n:"Oranssi",c:"255,120,0"}];
function fillRGB(){ return (FILLS[S.fillC]||FILLS[0]).c; }
const DWELLS = [0.3,0.5,0.75,1,1.25,1.5,2,2.5,3,4,5];
const SIZES = [{n:"Pieni",m:0.75},{n:"Keski",m:1},{n:"Iso",m:1.25}]; // "Valtava" poistettu: meni osin yli ruudun
const VOLS = [0.15,0.35,0.6,0.85,1];
const SPEEDS = [{n:"Hidas",m:0.55},{n:"Normaali",m:1},{n:"Nopea",m:1.6}];
const MARKERS = ["Ei","Pieni","Iso"];
const AREAS = [{n:"Pieni",m:0.55,th:15},{n:"Keski",m:0.7,th:20},{n:"Iso",m:0.85,th:24},{n:"Koko alue",m:1,th:28}];
const SMOOTHS = [{n:"Ei",tau:0},{n:"Kevyt",tau:0.06},{n:"Keski",tau:0.12},{n:"Vahva",tau:0.22}];
let S = Object.assign({}, DEFAULTS);
try { const o=JSON.parse(localStorage.getItem("katseleikit-asetukset") || "{}"); if (o && typeof o==="object") for (const k in o) if (!(k in DEFAULTS) || typeof o[k]===typeof DEFAULTS[k]) S[k]=o[k]; } catch(e) {}
// Rajat kuntoon, jos tallennettu asetus on vioittunut
for (const [k,n] of [["size",SIZES.length],["vol",VOLS.length],["speed",SPEEDS.length],["marker",MARKERS.length],["area",AREAS.length],["smooth",SMOOTHS.length],["fillC",FILLS.length]]) S[k]=Math.max(0,Math.min(n-1,Math.round(S[k])||0));
if (!(S.dwell>=0.1 && S.dwell<=10)) S.dwell=DEFAULTS.dwell;
// v3: tasoitus oletuksena pois (Tobii tasoittaa jo itse; lisätasoitus tuntui laahaavalta)
if (!S.v3){ S.smooth=0; S.v3=true; try { localStorage.setItem("katseleikit-asetukset", JSON.stringify(S)); } catch(e) {} }
function saveSettings(){ try { localStorage.setItem("katseleikit-asetukset", JSON.stringify(S)); } catch(e) {} applySettings(); }
function applySettings(){ document.body.classList.toggle("nocursor", !!S.hideCursor); setTheme(S.theme); const A=AREAS[S.area]||AREAS[1]; document.body.style.setProperty("--area",A.m); document.body.classList.toggle("ring-arc", S.ringStyle==="arc"); document.body.style.setProperty("--fillC",fillRGB()); document.body.style.setProperty("--fillA",((100-(S.fillT??50))/100).toFixed(2)); document.body.style.setProperty("--th",`min(${A.th}vh, ${(A.th*0.72).toFixed(1)}vw)`); if (Snd.out) Snd.out.gain.value = VOLS[S.vol]; }
if (S.size>SIZES.length-1) S.size=SIZES.length-1;
// Kiinteät (asetuksista poistetut 20.12.2026): takaisin-nappi aina näkyvissä, hiiren klikkaus valitsee heti, raaputus valmis 70 %:ssa
S.backBtn=true; S.click=true; S.scratch=70;
const sizeMul = () => SIZES[S.size].m;

/* ---------------- Ulkoasuteemat ---------------- */
const THEMES = { kuvakirja:{ink:"#2d2a32",out:1}, pastelli:{ink:"#7a7088",out:0.55}, tarra:{ink:"#4a3426",out:0.7} };
function setTheme(name){ if (!THEMES[name]) name="tarra"; const t=THEMES[name]; for (const k in THEMES) document.body.classList.remove("th-"+k); document.body.classList.add("th-"+name); INK=t.ink; ART_OUT=t.out; }

/* ---------------- Perusmuuttujat ---------------- */
const gameCv = document.getElementById("game"), G = gameCv.getContext("2d");
const ovCv = document.getElementById("overlay"), O = ovCv.getContext("2d");
const UI = document.getElementById("ui");
let W = 0, H = 0, U = 1;  // U = mittakaava (1 ≈ 1000 px lyhyempi sivu)
let DPR = 1;
function resize(){
  W = innerWidth; H = innerHeight; U = Math.min(W,H)/1000; DPR = Math.min(2, window.devicePixelRatio || 1);
  // Terävä kuva myös Windowsin 125–200 % skaalauksella ja 4K-näytöillä
  for (const c of [gameCv, ovCv]) { c.width = Math.round(W*DPR); c.height = Math.round(H*DPR); c.style.width = W+"px"; c.style.height = H+"px"; c.getContext("2d").setTransform(DPR,0,0,DPR,0,0); }
  if (current && current.resize) current.resize();
}
addEventListener("resize", resize);

const P = { x: innerWidth/2, y: innerHeight/2 };   // tasoitettu katsepiste (käytetään kaikkialla)
const RAW = { x: innerWidth/2, y: innerHeight/2 }; // osoittimen todellinen sijainti
let gazeSeen=false; // valinnat alkavat vasta, kun osoitin on oikeasti liikkunut (ei automaattista aloitusta ruudun keskeltä)
function onMove(e){ RAW.x = e.clientX; RAW.y = e.clientY; gazeSeen=true; }
function smoothPointer(dt){ const tau=(SMOOTHS[S.smooth]||SMOOTHS[0]).tau; if (!tau){ P.x=RAW.x; P.y=RAW.y; return; } const k=1-Math.exp(-dt/tau); P.x+=(RAW.x-P.x)*k; P.y+=(RAW.y-P.y)*k; }
addEventListener("pointermove", onMove, {passive:true});
addEventListener("mousemove", onMove, {passive:true});
if ("onpointerrawupdate" in window) addEventListener("pointerrawupdate", onMove, {passive:true}); // tiheämmät sijaintipäivitykset

const rand = (a,b) => a + Math.random()*(b-a);
const pick = a => a[Math.floor(Math.random()*a.length)];
const shuffle = a => { for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const dist = (ax,ay,bx,by) => Math.hypot(ax-bx, ay-by);
const clamp = (v,a,b) => Math.max(a, Math.min(b, v));
const ease = t => 1-Math.pow(1-clamp(t,0,1),3);
function el(tag, cls, html){ const e=document.createElement(tag); if (cls) e.className=cls; if (html!=null) e.innerHTML=html; return e; }
/* Ajastimet käyvät pelikellolla: pysähtyvät tauolla ja kuuluvat vain yhteen avauskertaan (go() tyhjentää ne). */
let Timers=[];
function later(ms, fn){ Timers.push({ t:ms/1000, fn }); }
function tickTimers(dt){ if (paused || !Timers.length) return; const list=Timers;
  for (const q of list) q.t-=dt;
  const due=list.filter(q=>q.t<=0).sort((a,b)=>a.t-b.t); if (!due.length) return;
  Timers=list.filter(q=>q.t>0); const mine=Timers;
  for (const q of due){ if (Timers!==mine) return; q.fn(); } }
function text(ctx, t, x, y, size, col="#2d2a32", align="center"){ ctx.font=`700 ${size}px Fredoka, "Segoe UI", sans-serif`; ctx.textAlign=align; ctx.textBaseline="middle"; ctx.fillStyle=col; ctx.fillText(t,x,y); }

// Vaalea tai kirkas teksti tummalla reunalla: erottuu kaikilla taustoilla
function textOutline(ctx, t, x, y, size, col, align="center"){ ctx.save(); ctx.font=`700 ${size}px Fredoka, "Segoe UI", sans-serif`; ctx.textAlign=align; ctx.textBaseline="middle"; ctx.lineJoin="round"; ctx.lineWidth=size*0.24; ctx.strokeStyle=INK; ctx.strokeText(t,x,y); ctx.restore(); text(ctx,t,x,y,size,col,align); }

/* ---------------- Äänet (Web Audio – ei äänitiedostoja) ---------------- */
const Snd = {
  // Reitti: master (tämän näkymän äänet) → mix (vaimenee puheen ajaksi) → pehmennys → out (äänenvoimakkuus) → kaiuttimet
  ctx:null, master:null, mix:null, out:null, DUCK:0.35,
  init(){
    try {
      if (!this.ctx){ const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)(); this.out=c.createGain(); this.out.connect(c.destination); this.mix=c.createGain(); const soft=this.soften(c); this.mix.connect(soft.first); soft.last.connect(this.out); this.master=c.createGain(); this.master.connect(this.mix); }
      if (this.ctx.state==="suspended" && !paused) this.ctx.resume();
      this.out.gain.value = VOLS[S.vol];
    } catch(e) {}
  },
  // Pehmennys: kirkkaat ylä-äänet vaimenevat, eivätkä päällekkäiset äänet säröydy. Palauttaa ketjun ensimmäisen ja viimeisen solmun.
  soften(c){ const shelf=c.createBiquadFilter(), low=c.createBiquadFilter(), lim=c.createDynamicsCompressor(), trim=c.createGain();
    shelf.type="highshelf"; shelf.frequency.value=2500; shelf.gain.value=-7; low.type="lowpass"; low.frequency.value=7000; low.Q.value=0.5;
    lim.threshold.value=-14; lim.knee.value=10; lim.ratio.value=12; lim.attack.value=0.003; lim.release.value=0.2; trim.gain.value=0.55; // kompressori nostaa tasoa itse, trim palauttaa sen
    shelf.connect(low).connect(lim).connect(trim); return { first:shelf, last:trim }; },
  // Häivytä kaikki soivat ja jo ajastetut äänet (leikistä poistuttaessa tai kierroksen vaihtuessa)
  cut(sec=0.3){ if (!this.ctx) return; const c=this.ctx, old=this.master, t=c.currentTime; this.master=c.createGain(); this.master.connect(this.mix);
    old.gain.setValueAtTime(1,t); old.gain.linearRampToValueAtTime(0,t+sec); setTimeout(()=>{ try { old.disconnect(); } catch(e){} }, sec*1000+300); },
  duck(on){ if (!this.mix) return; const t=this.ctx.currentTime, g=this.mix.gain; g.cancelScheduledValues(t); g.setTargetAtTime(on?this.DUCK:1,t,on?0.05:0.2); },
  ok(){ return S.sound && this.ctx && this.ctx.state==="running"; },
  tone(f, dur=0.25, type="sine", vol=0.25, delay=0, slide=0){
    if (!this.ok()) return; const c=this.ctx, t=c.currentTime+delay;
    const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30,f*slide), t+dur);
    g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+Math.min(0.02,dur*0.3)); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t+dur+0.05);
  },
  noise(dur=0.15, vol=0.2, freq=2000, delay=0, q=1){
    if (!this.ok()) return; const c=this.ctx, t=c.currentTime+delay;
    const b=c.createBuffer(1, Math.max(1,Math.floor(c.sampleRate*dur)), c.sampleRate), d=b.getChannelData(0);
    for (let i=0;i<d.length;i++) d[i]=Math.random()*2-1;
    const s=c.createBufferSource(); s.buffer=b; const f=c.createBiquadFilter(); f.type="bandpass"; f.frequency.value=freq; f.Q.value=q;
    const g=c.createGain(); g.gain.setValueAtTime(0.0001,t); g.gain.linearRampToValueAtTime(vol,t+0.006); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
    s.connect(f).connect(g).connect(this.master); s.start(t);
  },
  scale:[261.6,293.7,329.6,392,440,523.3,587.3,659.3,784,880,1046.5,1174.7,1318.5],
  note(i, dur=0.35, type="triangle", vol=0.2, delay=0){ i=clamp(Math.round(i),0,this.scale.length-1); this.tone(this.scale[i],dur,type,vol*1.35,delay); },
  pop(){ this.tone(600,0.12,"sine",0.42,0,2.4); this.noise(0.05,0.14,3000); },
  chime(){ this.note(7,0.5,"sine",0.15); this.note(9,0.6,"sine",0.13,0.09); },
  success(){ [4,6,8,11].forEach((n,i)=>this.note(n,0.45,"triangle",0.2,i*0.11)); },
  soft(){ this.tone(330,0.25,"sine",0.25,0,0.8); this.tone(262,0.35,"sine",0.21,0.18,0.9); },
  boing(){ this.tone(180,0.35,"sine",0.3,0,2.5); },
  boom(){ this.tone(110,0.6,"sine",0.3,0,0.4); this.noise(0.45,0.2,700,0,0.7); [8,9,11].forEach((n,i)=>this.note(n,0.4,"sine",0.06,0.15+i*0.07)); },
  tick(){ this.tone(1200,0.05,"square",0.04); },
  yawn(){ this.tone(300,0.7,"sine",0.19,0,0.5); },
  munch(){ for (let i=0;i<3;i++) this.noise(0.09,2.3,900,i*0.16,1.6); },
  flip(){ this.noise(0.1,0.7,2500,0,1.2); this.tone(500,0.12,"triangle",0.45,0,1.4); }
};

/* ---------------- Puhe (suomi, jos koneessa on suomenkielinen ääni) ---------------- */
let fiVoice = null, voicesReady = false; // ääniluettelo voi latautua viiveellä: puuttuminen todetaan vasta kun luettelo on tullut tai 4 s on kulunut
function findVoice(){ if (!window.speechSynthesis) return; const v=speechSynthesis.getVoices(); fiVoice = v.find(x=>/^fi/i.test(x.lang)) || null; if (v.length) voicesReady=true; Settings.voiceNote(); }
if (window.speechSynthesis){ setTimeout(findVoice,0); speechSynthesis.onvoiceschanged = findVoice; setTimeout(findVoice,1500); }
setTimeout(()=>{ voicesReady=true; findVoice(); Settings.voiceNote(); },4000);
let duckId=0;
function say(t){
  if (!S.speech || !window.speechSynthesis) return;
  try { speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(t); u.lang="fi-FI"; if (fiVoice) u.voice=fiVoice; u.rate=0.9; u.pitch=1.1; u.volume=S.sound?VOLS[S.vol]:VOLS[DEFAULTS.vol];
    const id=++duckId, end=()=>{ if (id===duckId) Snd.duck(false); }; u.onstart=()=>{ if (id===duckId) Snd.duck(true); }; u.onend=u.onerror=end; setTimeout(end,8000);
    speechSynthesis.speak(u); } catch(e) {}
}

/* ---------------- Vihjeet: kun mitään ei tapahdu ----------------
   ask(teksti) sanoo leikin ohjeen ja muistaa sen. Jos valintoja tai osumia ei tule, ohje toistetaan
   10 s, 25 s, 45 s ja sen jälkeen 30 s välein, ja leikin oma hint(n) kutsutaan (kohde heiluu, ääntelee).
   Hint.poke() = käyttäjä sai jotain aikaan. Hint.off() = palkinto menossa, ei vihjeitä ennen seuraavaa ask():ia. */
const Hint = { t:0, n:0, on:false, prompt:null,
  poke(){ this.t=0; this.n=0; }, off(){ this.on=false; this.poke(); }, reset(){ this.off(); this.prompt=null; },
  get active(){ return this.on && this.n>0; },
  pulse(){ return this.active ? 1+0.12*Math.sin(this.t*6) : 1; }, // kerroin vihjattavan kohteen koolle
  update(dt){ if (!this.on || !current || !current.isGame) return; if (Dwell.cur && !Dwell.cur.keep) return; this.t+=dt;
    const next=[10,25,45][this.n] ?? 45+(this.n-2)*30; if (this.t<next) return; this.n++;
    if (this.prompt) say(this.prompt); if (current.hint) current.hint(this.n); } };
function ask(t){ Hint.prompt=t; Hint.on=true; Hint.poke(); say(t); }
/* Eläimen tai esineen oma ääni. Palauttaa äänen pituuden sekunteina (0 = ei omaa ääntä). Äänet: sounds.js */
const Voices = {};
function voice(kind, delay=0){ const v=Voices[kind]; if (!v || !Snd.ok()) return 0; v.play(delay); return v.dur; }
/* Oma ääni ensin ja nimi puheena heti sen jälkeen */
function voiceName(kind, name){ const d=voice(kind); if (d) later(d*1000+80,()=>say(name)); else say(name); return d; }

/* ---------------- Palautetehosteet ---------------- */
const parts = [];
const FX_COLORS = ["#ffc845","#ef6351","#5bb8e8","#7cc36b","#a27bd6","#f79d4a","#f59fb8"];
function burst(x, y, n=30, o={}){
  for (let i=0;i<n;i++){
    const a=rand(0,TAU), sp=rand(o.min||120, o.max||480)*U*1.2;
    parts.push({ x, y, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-(o.up||0)*U, life:rand(0.7,1.3)*(o.life||1), t:0,
      r:rand(7,13)*U*(o.scale||1)*1.4, c:o.color||pick(FX_COLORS), kind:o.kind||pick(["star","dot","conf"]), rot:rand(0,6), vr:rand(-6,6), g:o.gravity??420 });
  }
}
function confetti(){ for (let i=0;i<7;i++) burst(rand(W*0.1,W*0.9), rand(H*0.1,H*0.5), 35, {max:650, scale:1.3}); }
function celebrate(t){ confetti(); Snd.success(); if (t) say(t); }
function updateParts(dt){
  for (let i=parts.length-1;i>=0;i--){ const p=parts[i]; p.t+=dt; if (p.t>p.life){ parts.splice(i,1); continue; }
    p.vx*=0.985; p.vy=p.vy*0.985+p.g*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.rot+=p.vr*dt; }
  if (parts.length>1400) parts.splice(0, parts.length-1400);
}
function drawParts(ctx){
  for (const p of parts){ const k=1-p.t/p.life; ctx.globalAlpha=clamp(k*1.5,0,1); ctx.fillStyle=p.c;
    if (p.kind==="star"){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.beginPath(); for (let i=0;i<10;i++){ const rr=i%2?p.r*0.45:p.r; const a=i*Math.PI/5; ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr); } ctx.fill(); ctx.restore(); }
    else if (p.kind==="conf"){ ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r*0.6,-p.r*0.3,p.r*1.2,p.r*0.6); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x,p.y,p.r*0.6,0,TAU); ctx.fill(); } }
  ctx.globalAlpha=1;
}

/* ---------------- Viipymävalinta (dwell) ---------------- */
const GRACE = 0.25; // lyhyt katseen hyppy pois kohteesta ei nollaa edistymistä
const Dwell = {
  targets:[], cur:null, prog:0, away:0, lock:null, pauseT:0, frac:0,
  /* t.guard: jos kohde ilmestyy suoraan katseen alle, sitä ei voi valita heti.
     "exit" = katseen pitää käydä muualla (valikon nurkkanapit), luku = tai odottaa niin monta sekuntia (kortit). */
  add(t){ this.targets.push(t); if (t.guard) t.fresh=true; return t; },
  guards(dt){ for (const t of this.targets){ if (!t.guard) continue; const on=t.hit(P.x,P.y);
      if (t.fresh){ t.fresh=false; if (on){ t.block=t.guard==="exit"?Infinity:t.guard; t.out=0; } }
      else if (t.block>0){ t.block-=dt; t.out=on?0:t.out+dt; if (t.out>0.15) t.block=0; } } },
  remove(t){ if (!t) return; this.targets=this.targets.filter(x=>x!==t); if (this.cur===t) this.setCur(null); if (this.lock===t) this.lock=null; },
  clear(keepBack=true){ for (const t of this.targets) if (!(keepBack&&t.keep)) t.onProgress && t.onProgress(0,false);
    this.targets = keepBack ? this.targets.filter(t=>t.keep) : []; if (!(this.cur && this.targets.includes(this.cur))) this.setCur(null); this.lock=null; this.frac=0; }, // takaisin-napin edistyminen säilyy
  pause(sec){ this.pauseT=sec; this.setCur(null); },
  setCur(t){ if (this.cur && this.cur!==t && this.cur.onProgress) this.cur.onProgress(0,false); this.cur=t; this.prog=0; this.away=0; },
  hitAt(x,y,byGaze){ for (let i=this.targets.length-1;i>=0;i--){ const t=this.targets[i]; if (t.enabled!==false && !(Modal.el && !t.modal) && !(byGaze && (t.fresh || t.block>0 || (t.adult && S.adultLock))) && t.hit(x,y)) return t; } return null; },
  need(t){ return Math.max(0.15, S.dwell*(t.mul||1)); },
  update(dt){
    this.frac=0; if (!gazeSeen) return;
    this.guards(dt);
    if (this.pauseT>0){ this.pauseT-=dt; return; }
    let hit=this.hitAt(P.x,P.y,true);
    // valittu kohde pysyy lukittuna, kunnes katse on ollut poissa yli GRACE-ajan (lyhyt hyppy ei avaa lukkoa)
    if (this.lock){ if (!this.targets.includes(this.lock)) this.lock=null; else { this.lockOut=this.lock.hit(P.x,P.y)?0:this.lockOut+dt; if (this.lockOut>GRACE) this.lock=null; else if (hit===this.lock) hit=null; } }
    if (hit && hit!==this.cur) this.setCur(hit);
    else if (!hit && this.cur){ this.away+=dt; if (this.away>GRACE) this.setCur(null); }
    else if (hit) this.away=0;
    if (this.cur && hit===this.cur){
      this.prog+=dt; this.frac=Math.min(1,this.prog/this.need(this.cur));
      this.cur.onProgress && this.cur.onProgress(this.frac,true);
      if (this.prog>=this.need(this.cur)) this.select(this.cur);
    } else if (this.cur) this.frac=Math.min(1,this.prog/this.need(this.cur));
  },
  select(t){ this.setCur(null); t.onProgress && t.onProgress(0,false); if (!t.repeat){ this.lock=t; this.lockOut=0; } this.lastSel=performance.now(); Hint.poke(); Snd.init(); if ((typeof Stats!=="undefined") && !t.keep && current && current.isGame && !t.noStat) Stats.hit(true); t.onSelect(); }
};
addEventListener("pointerdown", e => {
  Snd.init();
  if (!S.click || !started) return;
  const t=Dwell.hitAt(e.clientX,e.clientY); if (!t) return;
  // Tobiin oma klikkaus heti viipymävalinnan perään ei valitse toista kertaa (lukitut napit eivät valikoidu viipymällä, joten niitä voi klikata nopeasti)
  if (performance.now()-(Dwell.lastSel||-9999)<800 && !(t.adult && S.adultLock)) return;
  if (t.adult) Gate.touch(); Dwell.select(t);
});
addEventListener("keydown", e => { Snd.init(); if (e.repeat && (e.key===" "||e.key.toLowerCase()==="p"||e.key==="Escape")){ e.preventDefault(); return; } if (Modal.el){ Modal.key(e); return; } if (paused){ if (e.key==="Escape"||e.key===" "||e.key.toLowerCase()==="p") Pause.close(); return; } if (e.key===" "||e.key.toLowerCase()==="p"){ if (started) Pause.open(); e.preventDefault(); return; } if (e.key==="Escape" && current && current!==Menu) go(current.parent || Menu); else if (adultKey(e)) e.preventDefault(); });

/* Valinta-ajan kaari DOM-kohteille (kortit, napit), kun asetus "Valinta-ajan tyyli" = Kaari.
   Sama ulkoasu kuin leikkien arcRing: läpikuultava keltainen kaari, kärjessä pieni vaalea poikkiviiva. */
const SVGNS="http://www.w3.org/2000/svg";
function arcHosts(e){
  if (e.id==="back") return [[e,"circle"]];
  const rb=e.querySelector(":scope > .rb"); if (rb) return [[rb,"circle"]];
  const th=[...e.querySelectorAll(".thumb")]; if (th.length) return th.map(x=>[x,"rect"]);
  return [[e,"rect"]];
}
function arcPath(shape,w,h,o,rr){
  if (shape==="circle"){ const r=w/2+o; return `M ${w/2} ${h/2-r} A ${r} ${r} 0 1 1 ${w/2-0.01} ${h/2-r}`; }
  const x0=o,y0=o,x1=w-o,y1=h-o, r=Math.max(2,Math.min(rr-o,(x1-x0)/2,(y1-y0)/2));
  return `M ${w/2} ${y0} L ${x1-r} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y0+r} L ${x1} ${y1-r} A ${r} ${r} 0 0 1 ${x1-r} ${y1} L ${x0+r} ${y1} A ${r} ${r} 0 0 1 ${x0} ${y1-r} L ${x0} ${y0+r} A ${r} ${r} 0 0 1 ${x0+r} ${y0} Z`;
}
function domArc(elm,f){
  for (const [h,shape] of arcHosts(elm)){
    let sv=h.querySelector(":scope > svg.parc");
    if (!(f>0) || S.ringStyle!=="arc"){ if (sv) sv.style.display="none"; continue; }
    if (!sv){ sv=document.createElementNS(SVGNS,"svg"); sv.setAttribute("class","parc"); h.appendChild(sv); }
    const w=h.offsetWidth, hh=h.offsetHeight; if (!w||!hh) continue;
    const sw=Math.max(7,innerHeight*0.013), rr=parseFloat(getComputedStyle(h).borderTopLeftRadius)||12;
    const key=w+"x"+hh+shape;
    if (sv.dataset.k!==key){ sv.dataset.k=key; sv.setAttribute("width",w); sv.setAttribute("height",hh);
      const d=arcPath(shape,w,hh, shape==="circle"? sw*0.9 : sw/2+3, rr);
      sv.innerHTML=`<g opacity="0.6"><path class="a1" d="${d}" fill="none" stroke="#2d2a32" stroke-width="${sw+6}" stroke-linejoin="round"/><path class="a2" d="${d}" fill="none" stroke="#ffc845" stroke-width="${sw}" stroke-linejoin="round"/></g>`+
        `<line class="h1" stroke="#2d2a32" stroke-linecap="round" stroke-width="${sw*0.33+4}"/><line class="h2" stroke="#fffdf6" stroke-linecap="round" stroke-width="${sw*0.33}"/>`;
      sv._len=sv.querySelector(".a1").getTotalLength(); }
    sv.style.display="block";
    const len=sv._len, l=len*Math.min(1,f);
    for (const c of [".a1",".a2"]){ const pth=sv.querySelector(c); pth.setAttribute("stroke-dasharray",`${l} ${len+10}`); }
    const pth=sv.querySelector(".a1"), p1=pth.getPointAtLength(Math.max(0,l-1)), p2=pth.getPointAtLength(Math.min(len,l+0.01)), p=pth.getPointAtLength(l);
    let tx=p2.x-p1.x, ty=p2.y-p1.y; const tl=Math.hypot(tx,ty)||1; tx/=tl; ty/=tl; const L=sw*0.42+4;
    for (const c of [".h1",".h2"]){ const ln=sv.querySelector(c); ln.setAttribute("x1",p.x-ty*L); ln.setAttribute("y1",p.y+tx*L); ln.setAttribute("x2",p.x+ty*L); ln.setAttribute("y2",p.y-tx*L); }
  }
}
function domTarget(elm, onSelect, o={}){
  const pad=o.pad??0;
  return Dwell.add({ el:elm, mul:o.mul||1, repeat:!!o.repeat, keep:!!o.keep, adult:!!o.adult, noStat:!!o.noStat, guard:o.guard??((/topleft|topright/.test(elm.className)||elm.id==="back")?"exit":2.5),
    hit(x,y){ if (!elm.isConnected || elm.style.display==="none") return false; const r=elm.getBoundingClientRect(); return x>=r.left-pad && x<=r.right+pad && y>=r.top-pad && y<=r.bottom+pad; },
    onProgress(f,on){ elm.style.setProperty("--p",f); elm.classList.toggle("hover",!!on); domArc(elm,f); },
    onSelect(){ elm.classList.remove("pick"); void elm.offsetWidth; elm.classList.add("pick"); onSelect(); } });
}
function circleTarget(obj, onSelect, o={}){
  return Dwell.add({ obj, mul:o.mul||1, repeat:!!o.repeat,
    hit(x,y){ return dist(x,y,obj.x,obj.y) <= obj.r*(o.pad||1.15); },
    onProgress(f){ obj.prog=f; }, onSelect });
}
function centerOf(elm){ const r=elm.getBoundingClientRect(); return [r.left+r.width/2, r.top+r.height/2]; }

/* Paikallaan katsomisen tunnistin (syy–seuraus-leikkeihin) */
function stillDetector(onStill, mul=1){
  return { ax:P.x, ay:P.y, t:0, cool:0, frac:0,
    update(dt){
      if (this.cool>0){ this.cool-=dt; this.ax=P.x; this.ay=P.y; this.t=0; this.frac=0; return; }
      if (Dwell.cur && Dwell.cur.keep){ this.ax=P.x; this.ay=P.y; this.t=0; this.frac=0; return; } // takaisin-napin päällä ei leimata eikä näytetä toista ajastinta (QA 20.12.)
      if (dist(P.x,P.y,this.ax,this.ay)>45*U){ this.ax=P.x; this.ay=P.y; this.t=0; } else this.t+=dt;
      const need=S.dwell*mul; this.frac=Math.min(1,this.t/need);
      if (this.t>=need){ onStill(this.ax,this.ay); this.t=0; this.cool=0.6; this.frac=0; }
    } };
}

/* ---------------- Aikuisen paneelit: lukitus ja vahvistukset ----------------
   Paneelin aikana vain sen omat napit ovat valittavissa. o.keys(e) saa näppäimet, Esc = peruuta. */
const Modal = {
  el:null, tgs:[], onKey:null, onCancel:null,
  open(cls, title, onCancel, onKey){
    this.close(); Dwell.setCur(null); const m=el("div","modal "+cls); m.appendChild(el("div","md-panel")); m.appendChild(el("div","md-title",title));
    document.body.appendChild(m); this.el=m; this.onCancel=onCancel||null; this.onKey=onKey||null; return m; },
  btn(b, fn, o={}){ this.el.appendChild(b); const t=domTarget(b,fn,o); t.modal=true; this.tgs.push(t); return t; },
  close(){ if (!this.el) return; this.el.remove(); this.el=null; for (const t of this.tgs) Dwell.remove(t); this.tgs=[]; this.onKey=this.onCancel=null;
    for (const t of Dwell.targets) if (t.guard) t.fresh=true; // paneelin alta paljastuva nappi ei valikoidu heti
    Dwell.pause(0.7); },
  cancel(){ const f=this.onCancel; this.close(); if (f) f(); },
  key(e){ if (e.key==="Escape") this.cancel(); else if (this.onKey) this.onKey(e); }
};
/* Kysy vahvistus: Ei vasemmalla, Kyllä oikealla alempana – kaukana toisistaan ja kaikista kysyvistä napeista */
function confirmBox(title, onYes){
  const yes=()=>{ Modal.close(); onYes(); };
  Modal.open("confirm", title, null, e=>{ if (e.key==="Enter" && !e.repeat) yes(); });
  const no=el("div","target bigbtn md-no c-leaf","Ei"), ok=el("div","target bigbtn md-yes c-tomato","Kyllä"); lockBadge(ok);
  Modal.btn(no, ()=>Modal.cancel(), {mul:1.3}); Modal.btn(ok, yes, {mul:2, adult:true});
}
/* Aikuisen portti: Tobiin oma katseklikkaus voi olla päällä, joten pelkkä klikkaus ei riitä asetuksiin.
   Avaus on voimassa 60 s viimeisestä klikkauksesta lukittuun nappiin. */
const Gate = {
  until:-1, OPEN:60000,
  get unlocked(){ return performance.now()<this.until; },
  touch(){ if (this.unlocked) this.until=performance.now()+this.OPEN; },
  ask(fn){
    if (!S.adultLock || this.unlocked) return fn();
    let n=0; const nums=[], reset=()=>{ n=0; nums.forEach(b=>b.classList.remove("on")); };
    const press=k=>{ if (k!==n+1){ reset(); Snd.soft(); const p=m.querySelector(".md-panel"); p.classList.remove("shake"); void p.offsetWidth; p.classList.add("shake"); return; }
      n++; nums.find(b=>+b.textContent===k).classList.add("on"); Snd.tick(); if (n<3) return;
      Modal.close(); this.until=performance.now()+this.OPEN; fn(); };
    const m=Modal.open("gate","Aikuiselle: paina numerot järjestyksessä 1, 2, 3", null, e=>{ if (/^[123]$/.test(e.key) && !e.repeat) press(+e.key); });
    shuffle([1,2,3]).forEach((k,i)=>{ const b=el("div","target bigbtn md-num c-paper",String(k)); b.style.left=[27,50,73][i]+"%"; nums.push(b); Modal.btn(b,()=>press(k),{adult:true, repeat:true}); });
    Modal.btn(el("div","target bigbtn md-cancel c-leaf","Peruuta"), ()=>Modal.cancel(), {mul:1.3});
    later(15000, ()=>{ if (Modal.el===m) Modal.cancel(); });
  }
};
function lockBadge(b){ if (!S.adultLock) return; const d=el("div","lockb"); d.appendChild(artCanvas((c,w,h)=>drawIconLock(c,w),80,80)); b.appendChild(d); }
/* Lyhyt ilmoitus alareunassa (pikanäppäimet) */
let toastEl=null, toastT=0;
function toast(t){ if (!toastEl){ toastEl=el("div","toast"); document.body.appendChild(toastEl); } toastEl.textContent=t; toastEl.style.display="block"; clearTimeout(toastT); toastT=setTimeout(()=>{ toastEl.style.display="none"; },1500); }

/* ---------------- Säädöt, jotka toimivat sekä asetuksissa että näppäimillä ---------------- */
const stepIn=(arr,v,d,def)=>{ let i=arr.indexOf(v); if (i<0) i=def; return arr[clamp(i+d,0,arr.length-1)]; };
const dwellText=()=>S.dwell.toLocaleString("fi-FI")+" s", volText=()=>S.sound?(S.vol+1)+" / 5":"Pois";
function stepDwell(d){ S.dwell=stepIn(DWELLS,S.dwell,d,3); }
function stepVol(d){ let l=S.sound?S.vol+1:0; l=clamp(l+d,0,5); S.sound=l>0; if (l>0) S.vol=l-1; }
/* + ja − = viive, nuoli ylös ja alas = äänenvoimakkuus, A valikossa = asetukset. Palauttaa true, jos näppäin käytettiin. */
function adultKey(e){
  if (!started || e.ctrlKey || e.altKey || e.metaKey) return false; const k=e.key;
  if (k==="+"||k==="-"){ stepDwell(k==="+"?1:-1); saveSettings(); toast("Viive "+dwellText()); }
  else if (k==="ArrowUp"||k==="ArrowDown"){ stepVol(k==="ArrowUp"?1:-1); saveSettings(); Snd.tick(); toast(S.sound?"Ääni "+volText():"Ääni pois"); }
  else if (k.toLowerCase()==="a" && current===Menu){ if (!e.repeat) go(Settings); return true; }
  else return false;
  if (current===Settings) Settings.refresh(); return true;
}

/* ---------------- Näkymät ja valikot ---------------- */
let current=null, started=false, paused=false;
const backEl=document.getElementById("back");
backEl.appendChild(artCanvas((c,w,h)=>drawThing(c,"nuoli",w/2,h/2,w*0.92/0.4/2), 200, 200));
function go(screen){
  if (!started){ started=true; const se=document.getElementById("start"); if (se) se.style.display="none"; } // esim. Esc aloitussivulla
  Modal.close();
  if (screen===Menu) Settings.tab="perus";
  if (current && current.stop) current.stop();
  Timers=[]; Hint.reset(); Snd.cut();
  if ((typeof Stats!=="undefined")) Stats.end();
  Dwell.clear(false); UI.innerHTML=""; parts.length=0; G.clearRect(0,0,W,H);
  if (window.speechSynthesis) speechSynthesis.cancel();
  current=screen;
  const showBack = screen.isGame && S.backBtn;
  backEl.style.display = showBack ? "flex" : "none";
  if (showBack) domTarget(backEl, ()=>go(screen.parent||Menu), {mul:S.backMul, keep:true});
  screen.start();
  if ((typeof Stats!=="undefined") && screen.isGame) Stats.begin(screen);
  Dwell.pause(0.7);
}
// Taustan piirto valikoissa: rauhallinen paperi (CSS hoitaa), canvas tyhjäksi
const MenuBg = { draw(){ G.clearRect(0,0,W,H); } };

const LEVELS = [
  { name:"Katso ja kokeile", desc:"Syy ja seuraus", cls:"c-sun",  col:"#ff8a3d", games:[] },
  { name:"Tutki ja löydä",  desc:"Ruudun tutkiminen", cls:"c-teal", col:"#24a58c", games:[] },
  { name:"Osu kohteeseen",  desc:"Kohdistus", cls:"c-sky",  col:"#3b8fd9", games:[] },
  { name:"Valitse",         desc:"Valinnat", cls:"c-pink", col:"#e0517d", games:[] },
];
function registerGame(level, g){ g.screen.isGame=true; g.screen.parent=LevelScreens[level]; LEVELS[level].games.push(g); }
function tileArt(fn){ const d=el("div","ic"); d.appendChild(artCanvas(fn, 300, 220)); return d; }
// Pelin pikkukuva: värillinen neliö ja piirretty kuva
function thumb(gm, cls){ const t=el("div",`thumb ${cls||gm.cls}`); t.appendChild(artCanvas((c,w,h)=>{ c.save(); c.translate(0,h*0.135); gm.icon(c,w,h*0.73); c.restore(); },300,300)); return t; }
function roundBtn(kind, label){ const b=el("div","target wrap roundbtn"); const i=el("div","rb"); i.appendChild(artCanvas((c,w,h)=>drawThing(c,kind,w/2,h/2,w*0.92/0.4/2),200,200)); b.appendChild(i); if (label) b.appendChild(el("div","rbl",label)); return b; }

const Menu = {
  start(){
    const s=el("div","screen menu");
    s.appendChild(el("div","mtitle ctitle","Katseleikit"));
    const st=roundBtn("ratas","Asetukset"); st.classList.add("topright"); lockBadge(st.firstChild); s.appendChild(st);
    const pz=roundBtn("kuu","Tauko"); pz.classList.add("topleft"); s.appendChild(pz);
    const g=el("div","stackgrid");
    LEVELS.forEach((L,i)=>{
      const stk=el("div","target wrap stack"); const fan=el("div","fan");
      L.games.slice(0,3).forEach((gm,k)=>{ const t=thumb(gm, L.cls); t.style.setProperty("--rot",[-12,0,12][k]+"deg"); t.style.setProperty("--dx",[-62,0,62][k]+"%"); t.style.zIndex=k===1?3:1; fan.appendChild(t); });
      stk.appendChild(fan); const ti=el("div","ctitle",L.name); ti.style.color=L.col; ti.style.setProperty("--cc",L.col); stk.appendChild(ti);
      g.appendChild(stk); domTarget(stk, ()=>go(LevelScreens[i]));
    });
    s.appendChild(g); UI.appendChild(s);
    domTarget(st, ()=>Gate.ask(()=>go(Settings)), {mul:1.5, adult:true});
    domTarget(pz, ()=>Pause.open(), {mul:1.5});
  }
};
// Sovita tasovalikon kuvaruudukko ruudulle: tasaiset rivit, kuvat pienenevät
// tarvittaessa, mutta kohteiden välit (valinta-alueiden koko) säilyvät.
function fitGrid(g){
  if (!g || !g.isConnected) return;
  const tiles=[...g.children], n=tiles.length; if (!n) return;
  const maxCols = innerHeight>innerWidth ? 3 : n>8 ? 5 : 4; // pystynäytöllä vähemmän sarakkeita, jotta kuvat pysyvät isoina
  const rows0 = Math.ceil(n/Math.min(n,maxCols));
  const bk=document.querySelector(".screen .topleft");
  const limit = innerHeight - innerHeight*0.02;
  const fits=()=>{
    const rs=tiles.map(t=>t.getBoundingClientRect());
    const tops=new Set(rs.map(r=>Math.round(r.top)));
    if (Math.max(...rs.map(r=>r.bottom))>limit) return false;
    const ttl=g.parentElement && g.parentElement.querySelector(".ltitle");
    if (ttl && Math.min(...rs.map(r=>r.top)) < ttl.getBoundingClientRect().bottom + innerHeight*0.05) return false;
    if (tops.size>rowsNow) return false;
    for (const e of [bk, document.querySelector(".screen .topright")]) if (e){ const b=e.getBoundingClientRect(); if (rs.some(r=>r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)) return false; }
    return true;
  };
  let rowsNow=rows0;
  for (let sc=1; sc>=0.5; sc=+(sc-0.05).toFixed(2)){
    g.style.setProperty("--gs", sc);
    for (rowsNow=rows0; rowsNow<=rows0+1; rowsNow++){
      const cols=Math.ceil(n/rowsNow);
      g.style.maxWidth="none"; tiles.forEach(t=>t.style.width="");
      const cs=getComputedStyle(g), gap=parseFloat(cs.columnGap)||0;
      const w=Math.ceil(Math.max(...tiles.map(t=>t.getBoundingClientRect().width)));
      tiles.forEach(t=>t.style.width=w+"px"); // tasaleveät ruudut -> siistit sarakkeet
      g.style.maxWidth=(cols*w+(cols-1)*gap+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+2)+"px";
      if (fits()) return;
    }
  }
}
addEventListener("resize", ()=>fitGrid(document.querySelector(".screen .tgrid")));
// Valitse-tason oikea yläkulma: kuinka monta vaihtoehtoa leikeissä näkyy kerralla (2→3→4→6→2).
// Kuvana ruudut, joten näkee lukematta; pidempi viive ettei vaihdu vahingossa.
const CHOICES=[2,3,4,6];
function choicesBtn(){
  const b=el("div","target wrap roundbtn topright chbtn"), i=el("div","rb"), lab=el("div","rbl","");
  const draw=()=>{ i.innerHTML=""; const n=S.choices; lab.textContent="Valintoja: "+n;
    i.appendChild(artCanvas((c,w,h)=>{ c.fillStyle="#fffdf6"; c.beginPath(); c.arc(w/2,h/2,w*0.46,0,TAU); c.fill(); c.lineWidth=w*0.04; c.strokeStyle=INK; c.stroke();
      const cols=n<=3?n:(n===4?2:3), rows=Math.ceil(n/cols), cell=w*0.58/Math.max(cols,rows), g=cell*0.22, s0=cell-g;
      const x0=w/2-(cols*cell-g)/2, y0=h/2-(rows*cell-g)/2, cl=["#e0517d","#3b8fd9","#ffc845","#5bbf6a","#ff8a3d","#9a6ad9"];
      for (let k=0;k<n;k++){ const x=x0+(k%cols)*cell, y=y0+Math.floor(k/cols)*cell; c.fillStyle=cl[k]; c.fillRect(x,y,s0,s0); c.lineWidth=w*0.025; c.strokeRect(x,y,s0,s0); } },200,200)); lockBadge(i); };
  b.appendChild(i); b.appendChild(lab); draw();
  domTarget(b, ()=>Gate.ask(()=>{ const k=CHOICES.indexOf(S.choices); S.choices=CHOICES[(k+1)%CHOICES.length]; saveSettings(); Snd.init(); Snd.tick(); draw(); }), {mul:2, adult:true});
  return b;
}
const LevelScreens = LEVELS.map((L,i)=>({
  parent: Menu,
  start(){
    const s=el("div","screen menu");
    const ti=el("div","ctitle ltitle",L.name); ti.style.color=L.col; ti.style.setProperty("--cc",L.col); s.appendChild(ti);
    const bk=roundBtn("nuoli"); bk.classList.add("topleft"); s.appendChild(bk);
    const g=el("div","tgrid");
    for (const gm of L.games){
      const tl=el("div","target wrap gtile"); tl.appendChild(thumb(gm, L.cls)); tl.appendChild(el("div","glabel",gm.name));
      g.appendChild(tl); domTarget(tl, ()=>go(gm.screen));
    }
    if (L.name==="Valitse") s.appendChild(choicesBtn());
    s.appendChild(g); UI.appendChild(s);
    fitGrid(g);
    domTarget(bk, ()=>go(Menu), {mul:1.3});
  }
}));

const Settings = {
  parent: Menu, tab:"perus",
  start(){
    const s=el("div","screen settings-screen");
    s.appendChild(el("div","head","<div style='text-align:center'><h1>Asetukset</h1></div>"));
    const tabs=el("div","tabs");
    for (const [k,n] of [["perus","Perusasetukset"],["lisa","Lisäasetukset"],["tyokalut","Tulokset ja testit"]]){
      const t=el("div","target tab"+(this.tab===k?" on":""),n); tabs.appendChild(t); domTarget(t,()=>{ this.tab=k; go(Settings); },{adult:true});
    }
    s.appendChild(tabs);
    const TH=Object.keys(THEMES), THN={kuvakirja:"Kuvakirja",pastelli:"Pastelli",tarra:"Tarrat"};
    const MK=["Iso rengas","Pieni rengas","Hiiren nuoli"], mkIdx=()=>S.hideCursor?(S.marker===1?1:0):2;
    const ROWS={
      perus:[
        ["Viiveaika","Kuinka kauan katseen pitää pysyä kohteessa", dwellText, stepDwell],
        ["Valinta-alueiden koko","Pienempi = isommat välit kuvien välissä", ()=>AREAS[S.area].n, d=>{ S.area=clamp(S.area+d,0,AREAS.length-1); }],
        ["Kohteiden koko","Leikkien eläimet, kuplat ym.", ()=>SIZES[S.size].n, d=>{ S.size=clamp(S.size+d,0,SIZES.length-1); }],
        ["Äänet","Pois tai voimakkuus 1–5", volText, stepVol],
        ["Puhe","Ohjeet ääneen suomeksi", ()=>S.speech?"Päällä":"Pois", ()=>{ S.speech=!S.speech; }],
        ["Aikuisen lukitus","Katse ei avaa asetuksia, klikkaus ja näppäimet toimivat", ()=>S.adultLock?"Päällä":"Pois", ()=>{ S.adultLock=!S.adultLock; }],
      ],
      lisa:[
        ["Liikkeen nopeus","Liikkuvat kohteet", ()=>SPEEDS[S.speed].n, d=>{ S.speed=clamp(S.speed+d,0,2); }],
        ["Katseen tasoitus","Vähentää osoittimen tärinää", ()=>SMOOTHS[S.smooth].n, d=>{ S.smooth=clamp(S.smooth+d,0,SMOOTHS.length-1); }],
        ["Katseen merkki","Mikä näkyy katseen kohdalla", ()=>MK[mkIdx()], d=>{ const i=clamp(mkIdx()+d,0,2); S.marker=[2,1,0][i]; S.hideCursor=i<2; }],
        ["Valinta-ajan tyyli","Kaikissa leikeissä, korteissa ja napeissa", ()=>S.ringStyle==="arc"?"Kaari":"Täyttö", d=>{ S.ringStyle=S.ringStyle==="arc"?"fill":"arc"; }],
        ["Täytön läpinäkyvyys","Valinta-ajan täyttö: isompi = haaleampi", ()=>(S.fillT??50)+" %", d=>{ S.fillT=clamp((S.fillT??50)+d*10,10,90); }],
        ["Täytön väri","Valinta-ajan täytön väri", ()=>(FILLS[S.fillC]||FILLS[0]).n, d=>{ S.fillC=(((S.fillC||0)+d)%FILLS.length+FILLS.length)%FILLS.length; /* kiertää ympäri */ applySettings(); }],
        ["Valinta-ajan rengas","Missä valinnan eteneminen näkyy", ()=>S.ringCursor?"Kohteessa ja merkissä":"Vain kohteessa", d=>{ S.ringCursor=!S.ringCursor; }],
        ["Ulkoasu","", ()=>THN[S.theme]||S.theme, d=>{ S.theme=TH[(TH.indexOf(S.theme)+d+TH.length)%TH.length]; }],
      ]
    };
    // Sulje ohjelma oikeassa yläkulmassa kaikilla välilehdillä (välilehdet pysyvät paikallaan)
    const cl=el("div","target wrap roundbtn topright closebtn"); const ci=el("div","rb"); ci.appendChild(artCanvas((c,w,h)=>drawIconClose(c,w),200,200)); lockBadge(ci); cl.appendChild(ci); cl.appendChild(el("div","rbl",Web.on?"Lopeta":"Sulje ohjelma")); s.appendChild(cl);
    domTarget(cl,()=>confirmBox(Web.on?"Lopetetaanko leikit?":"Suljetaanko ohjelma?",()=>Web.on?Web.quit():window.close()),{mul:2, adult:true});
    if (this.tab==="tyokalut"){
      // Malli C (käyttäjän valinta 20.12.): isot Tulokset ja Katsetesti, pieni oletusnappi vasemmalla alhaalla, punainen Sulje ohjelma oikealla ylhäällä
      const g=el("div","toolgrid big2");
      for (const [n,d,cls,ic,fn] of [["Tulokset","Leikkikerrat, valinnat ja ajat","c-plum",drawIconBars,()=>go(Results)],["Katsetesti","Missä ruudun kohdissa katse osuu","c-teal",drawIconHeat,()=>go(GazeTest)]]){
        const b=el("div",`target tool ${cls}`); b.appendChild(artCanvas((c,w,h)=>ic(c,w),220,220)); b.appendChild(el("div","tooltx",`<b>${n}</b><small>${d}</small>`)); g.appendChild(b); domTarget(b,fn,{adult:true}); }
      s.appendChild(g);
      const rs=el("div","target resetbtn"); rs.appendChild(artCanvas((c,w,h)=>drawIconReset(c,w),80,80)); rs.appendChild(el("span","","Oletusasetukset")); s.appendChild(rs);
      lockBadge(rs);
      domTarget(rs,()=>confirmBox("Palautetaanko oletusasetukset?",()=>{ S=Object.assign({},DEFAULTS); saveSettings(); applySettings(); go(Settings); }),{mul:2, adult:true});
    } else {
      const box=el("div","settings1");
      for (const [lab,sub,get,set] of ROWS[this.tab]){
        const r=el("div","row"); r.dataset.n=lab; const minus=el("div","target btn","−"), val=el("div","val",get()), plus=el("div","target btn","+");
        r.appendChild(el("div","lab",lab+(sub?`<small>${sub}</small>`:""))); r.appendChild(minus); r.appendChild(val); r.appendChild(plus);
        const f=d=>{ const th=S.theme, al=S.adultLock; set(d); val.textContent=get(); saveSettings(); Snd.init(); Snd.tick(); if (th!==S.theme || al!==S.adultLock) go(Settings); };
        r.show=()=>{ val.textContent=get(); };
        domTarget(minus,()=>f(-1),{repeat:true, adult:true}); domTarget(plus,()=>f(1),{repeat:true, adult:true});
        box.appendChild(r);
      }
      s.appendChild(box);
    }
    // Takaisin: sama pyöreä nuoli kuin tasovalikoissa, vie kategorioihin (käyttäjän pyyntö 20.12.)
    const bk=roundBtn("nuoli"); bk.classList.add("topleft"); s.appendChild(bk); domTarget(bk,()=>go(this.parent||Menu),{mul:1.3});
    s.appendChild(el("div","note","Aikuiselle: Esc = takaisin, välilyönti tai P = tauko, + ja − = viive, nuolet ylös ja alas = ääni, "+(Web.on?"F = koko näyttö.":"F11 = koko näyttö, Ctrl+Q = sulje.")));
    UI.appendChild(s);
    // kapeilla näytöillä välilehdet nuolen alapuolelle
    this.resize=()=>{ if (!bk.isConnected) return; tabs.style.marginTop=""; let need=0;
      const gap=Math.max(14,innerHeight*0.03); // selvä väli napin ja välilehden välissä
      for (const e of [bk, s.querySelector(".closebtn")]) if (e){ const a=e.getBoundingClientRect(); for (const tc of tabs.children){ const t=tc.getBoundingClientRect(); if (t.left<a.right && t.right>a.left && t.top<a.bottom+gap) need=Math.max(need,Math.ceil(a.bottom+gap-t.top)); } }
      if (need) tabs.style.marginTop=`calc(-1vh + ${need}px)`; };
    this.resize(); this.voiceNote();
  },
  refresh(){ for (const r of document.querySelectorAll(".settings1 .row")) r.show(); },
  // Puhe-rivin huomautus, jos koneessa ei ole suomenkielistä ääntä
  voiceNote(){ const sm=document.querySelector('.settings1 .row[data-n="Puhe"] small'); if (!sm) return; const miss=voicesReady && !fiVoice;
    sm.textContent=miss?"Suomenkielistä puheääntä ei löytynyt, katso LUEMINUT":"Ohjeet ääneen suomeksi"; sm.classList.toggle("warn",miss); }
};

/* Asetussivun ikonit (Tulokset, Katsetesti, oletukset, sulje) */
function drawIconBars(c,n){ c.fillStyle="#fffdf6"; c.strokeStyle=INK; c.lineWidth=n*.035; c.beginPath(); c.roundRect(n*.08,n*.1,n*.84,n*.8,n*.08); c.fill(); c.stroke();
  for (const [x,y,col] of [[.2,.5,"#e0517d"],[.42,.3,"#3b8fd9"],[.64,.15,"#24a58c"]]){ c.fillStyle=col; c.fillRect(n*x,n*(y+.12),n*.16,n*(.66-y)); c.strokeRect(n*x,n*(y+.12),n*.16,n*(.66-y)); } }
function drawIconHeat(c,n){ c.fillStyle="#fffdf6"; c.strokeStyle=INK; c.lineWidth=n*.035; c.beginPath(); c.roundRect(n*.08,n*.14,n*.84,n*.72,n*.06); c.fill(); c.stroke();
  const cols=["#ffe7a3","#ffc845","#ff8a3d","#ffe7a3","#ff8a3d","#e23b2e","#ffc845","#ffe7a3","#ffc845","#ff8a3d","#ffe7a3","#ffc845"];
  for (let i=0;i<12;i++){ c.fillStyle=cols[i]; c.fillRect(n*.13+(i%4)*n*.19,n*.19+Math.floor(i/4)*n*.21,n*.17,n*.19); }
  c.beginPath(); c.arc(n*.5,n*.5,n*.12,0,TAU); c.lineWidth=n*.05; c.stroke(); c.beginPath(); c.arc(n*.5,n*.5,n*.03,0,TAU); c.fillStyle=INK; c.fill(); }
function drawIconReset(c,n){ c.strokeStyle=INK; c.lineWidth=n*.12; c.lineCap="round"; c.beginPath(); c.arc(n*.5,n*.52,n*.3,-2.2,2.6); c.stroke(); c.fillStyle=INK; c.beginPath(); c.moveTo(n*.06,n*.12); c.lineTo(n*.42,n*.2); c.lineTo(n*.16,n*.45); c.fill(); }
function drawIconLock(c,n){ c.lineWidth=n*.13; c.strokeStyle=INK; c.beginPath(); c.arc(n*.5,n*.4,n*.2,Math.PI,0); c.lineTo(n*.7,n*.55); c.moveTo(n*.3,n*.4); c.lineTo(n*.3,n*.55); c.stroke();
  c.fillStyle="#ffc845"; c.lineWidth=n*.07; c.beginPath(); c.roundRect(n*.18,n*.48,n*.64,n*.42,n*.08); c.fill(); c.stroke(); c.fillStyle=INK; c.beginPath(); c.arc(n*.5,n*.69,n*.07,0,TAU); c.fill(); }
function drawIconClose(c,n){ c.fillStyle="#e23b2e"; c.strokeStyle=INK; c.lineWidth=n*.045; c.beginPath(); c.arc(n/2,n/2,n*.46,0,TAU); c.fill(); c.stroke();
  c.strokeStyle="#fff"; c.lineCap="round"; c.lineWidth=n*.1; c.beginPath(); c.moveTo(n*.33,n*.33); c.lineTo(n*.67,n*.67); c.moveTo(n*.67,n*.33); c.lineTo(n*.33,n*.67); c.stroke(); }

/* ---------------- Piirtoapu ja katseen merkki ---------------- */
// Leikkien kohteiden valinta-aika: kaari tai vaalea täyttö alhaalta (asetus "Valinta-aika leikeissä")
function ringArc(ctx,x,y,r,f,col="#ffc845",w=10){
  if (S.ringStyle==="arc") return arcRing(ctx,x,y,r,f,col,w); // sama tyyli myös katseen merkissä (QA 20.12.)
  ctx.save(); ctx.beginPath(); ctx.arc(x,y,r,0,TAU); ctx.clip();
  ctx.fillStyle=`rgba(${fillRGB()},${((100-(S.fillT??50))/100).toFixed(2)})`; ctx.fillRect(x-r,y+r-2*r*f,2*r,2*r*f); ctx.restore();
}
// Kaari (malli "A + viiva", 20.12.2026): läpikuultava keltainen kaari (kohde näkyy alta),
// alku pyöreä, loppu suora; kärjessä kulkee pieni vaalea poikkiviiva tummalla reunalla.
function arcRing(ctx,x,y,r,f,col="#ffc845",w=10){
  const s=-Math.PI/2, e=s+f*TAU;
  ctx.save(); ctx.lineCap="butt"; ctx.globalAlpha=0.6;
  ctx.strokeStyle="#2d2a32"; ctx.lineWidth=w+6; ctx.beginPath(); ctx.arc(x,y,r,s,e); ctx.stroke();
  ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); ctx.arc(x,y,r,s,e); ctx.stroke();
  ctx.globalAlpha=1; ctx.lineCap="round";
  const ca=Math.cos(e), sa=Math.sin(e), L=w*0.42+4;
  for (const [c,lw] of [["#2d2a32",w*0.33+4],["#fffdf6",w*0.33]]){
    ctx.strokeStyle=c; ctx.lineWidth=lw; ctx.beginPath(); ctx.moveTo(x+ca*(r-L),y+sa*(r-L)); ctx.lineTo(x+ca*(r+L),y+sa*(r+L)); ctx.stroke(); }
  ctx.restore();
}
function drawMarker(){
  const mx=RAW.x, my=RAW.y; // merkki piirretään aina todelliseen kohtaan ilman viivettä
  // Valinta-aika näytetään oletuksena vain kohteessa; katseen merkissä vain jos asetus on päällä.
  // (Leikeissä, joissa ei ole kohdetta, esim. maalaus, aika näkyy aina merkissä.)
  const f=Math.max(S.ringCursor ? Dwell.frac : 0, current && current.cursorFrac ? current.cursorFrac() : 0);
  const r=(S.marker===2?30:S.marker===1?16:22)*Math.max(0.8,U);
  if (S.marker>0){
    O.lineWidth=5; O.strokeStyle="#2d2a32"; O.beginPath(); O.arc(mx,my,r,0,TAU); O.stroke();
    O.lineWidth=2.5; O.strokeStyle="#fff"; O.beginPath(); O.arc(mx,my,r,0,TAU); O.stroke();
    O.fillStyle="#2d2a32"; O.beginPath(); O.arc(mx,my,Math.max(4,r*0.2),0,TAU); O.fill();
  }
  if (f>0) ringArc(O,mx,my,r+12,f,"#ffc845",9);
}

/* ---------------- Pääsilmukka ---------------- */
let lastT=performance.now();
function loop(now){
  const real=(now-lastT)/1000, dt=Math.min(0.05,real); lastT=now;
  if (Web.away){ requestAnimationFrame(loop); return; } // katse on poissa sivulta: kaikki odottaa
  smoothPointer(dt); tickTimers(Math.min(0.25,real));
  if (current){ Dwell.update(dt); if (!paused){ current.update && current.update(dt); if (current.draw) current.draw(dt); Hint.update(dt); } }
  updateParts(dt);
  O.clearRect(0,0,W,H); drawParts(O); if (current) drawMarker();
  requestAnimationFrame(loop);
}
function boot(){
  resize(); applySettings(); Snd.init();
  const startEl=document.getElementById("start"), btn=document.getElementById("startBtn");
  // Iso pyöreä aloitusnappi (kolmio = "aloita") ja koristetarrat reunoilla
  document.getElementById("startPlay").appendChild(artCanvas((c,w,h)=>{ const r=w*0.46;
    c.save(); c.fillStyle="rgba(74,52,38,.3)"; c.beginPath(); c.arc(w/2,h/2+h*0.03,r,0,TAU); c.fill(); c.restore();
    c.fillStyle="#fffdf6"; c.beginPath(); c.arc(w/2,h/2,r,0,TAU); c.fill();
    c.fillStyle="#ffc845"; c.strokeStyle="#2d2a32"; c.lineWidth=w*0.035; c.beginPath(); c.arc(w/2,h/2,r*0.86,0,TAU); c.fill(); c.stroke();
    c.fillStyle="#4a3426"; c.lineJoin="round"; c.beginPath(); c.moveTo(w*0.41,h*0.31); c.lineTo(w*0.41,h*0.69); c.lineTo(w*0.71,h*0.5); c.closePath(); c.fill(); },400,400));
  // Koristetarrat leijuvat hitaasti alas ruudun reunoilla (ei keskellä nappia), kunnes leikit alkavat
  const stk=document.getElementById("startStickers"), drops=[];
  [["ilmapallo","#ffc845"],["tähti","#24a58c"],["pilvi","#3b8fd9"],["kukka","#e0517d",{color:"#f59fb8"}],["perhonen","#3b8fd9"],["omena","#24a58c"]].forEach(([k,bg,o],i)=>{
    const d=el("div","stk"); d.appendChild(artCanvas((c,w,h)=>{ c.fillStyle=bg; c.fillRect(0,0,w,h); drawThing(c,k,w/2,h/2,h*0.62,o||{}); },200,200)); stk.appendChild(d);
    const side=i<3?0:1, n=i%3; // kolme tarraa kummallakin reunalla, tasavälein
    drops.push({d, side, x:[0.34,0.66,0.5][n], ph:n/3+(side?1/6:0), rot:rand(-10,10), sw:rand(0.6,1.1), sp:rand(0,6)}); });
  let t0=performance.now();
  (function fall(now){ if (started){ stk.innerHTML=""; return; }
    const t=(now-t0)/1000, sz=Math.min(innerHeight*0.15, innerWidth*0.11), lane=Math.min(innerWidth*0.22, innerWidth*0.5-innerHeight*0.26)-sz*0.2;
    const span=innerHeight+sz*2, per=26; // 26 s ruudun läpi = hidas
    for (const f of drops){ const y=((t/per+f.ph)%1)*span-sz, sway=Math.sin(t*0.6*f.sw+f.sp)*sz*0.18;
      const cx=f.side===0 ? sz*0.7+f.x*lane : innerWidth-sz*0.7-f.x*lane;
      f.d.style.transform=`translate(${cx-sz/2+sway}px,${y}px) rotate(${f.rot+Math.sin(t*0.5*f.sw+f.sp)*8}deg)`; }
    requestAnimationFrame(fall); })(t0);
  current={ start(){}, update(){} };
  const begin=()=>{ if (started) return; started=true; Snd.init(); startEl.style.display="none"; go(Menu); };
  if (Web.on) Web.start(startEl, begin);
  else { domTarget(btn, begin); btn.addEventListener("click", begin); }
  document.fonts && document.fonts.load('700 20px Fredoka');
  requestAnimationFrame(function first(now){ lastT=now; requestAnimationFrame(loop); });
}
