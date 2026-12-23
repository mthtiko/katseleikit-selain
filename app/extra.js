"use strict";
/* =========================================================================
   Katseleikit – edistymisen seuranta, taukonäkymä, katsetesti ja tulokset
   ========================================================================= */

/* ---------------- Edistymisen seuranta ---------------- */
const Stats = {
  KEY:"katseleikit-tulokset", DRAFT:"katseleikit-luonnos", cur:null,
  load(){ try { const a=JSON.parse(localStorage.getItem(this.KEY) || "[]"); return Array.isArray(a)?a.filter(r=>r && typeof r==="object" && r.d && r.g):[]; } catch(e){ return []; } },
  save(a){ try { localStorage.setItem(this.KEY, JSON.stringify(a.slice(-1000))); return true; } catch(e){ return false; } },
  nameOf(screen){ for (const L of LEVELS) for (const g of L.games) if (g.screen===screen) return g.name; return screen.statName || "?"; },
  begin(screen, name){ this.cur = { game:name || this.nameOf(screen), t0:Date.now(), hits:0, miss:0, last:performance.now(), gaps:[], pausedMs:0, choices:{}, sel:null }; },
  // bySel = viipymävalinta tai klikkaus: kirjataan heti, ja miss() peruu sen, jos vastaus osoittautuu vääräksi
  hit(bySel){ const c=this.cur; if (!c) return; const now=performance.now(); c.sel=bySel===true?{last:c.last}:null; c.gaps.push((now-c.last)/1000); c.last=now; c.hits++; },
  miss(){ const c=this.cur; if (!c || c.game==="Muistipeli") return; // muistipelin eri pari ei ole virhe
    c.miss++; if (c.sel){ c.hits--; c.gaps.pop(); c.last=c.sel.last; c.sel=null; } },
  // Leikki kertoo, mitä valittiin (esim. Stats.choice("mansikka")); kertatulokseen kenttä c
  choice(name){ const c=this.cur; if (!c || !name) return; name=String(name); c.choices[name]=(c.choices[name]||0)+1; },
  pauseShift(ms){ if (this.cur){ this.cur.last += ms; this.cur.pausedMs += ms; } },
  record(extra){ const c=this.cur; if (!c) return null;
    const dur=(Date.now()-c.t0-c.pausedMs-(paused?performance.now()-Pause.t0:0))/1000; if (dur<5 && c.hits===0) return null;
    const g=c.gaps.slice().sort((a,b)=>a-b), med = g.length ? g[Math.floor(g.length/2)] : null;
    const r={ d:c.t0, g:c.game, s:Math.round(dur), h:c.hits, m:c.miss, t: med==null?null:Math.round(med*10)/10, x:extra||null };
    if (Object.keys(c.choices).length) r.c={...c.choices}; return r; },
  // Sama kerta (d ja g) korvataan, joten luonnos ja lopullinen tulos eivät kirjaudu kahdesti
  put(r){ const a=this.load().filter(o=>!(o.d===r.d && o.g===r.g)); a.push(r); return this.save(a); },
  end(extra){ if (!this.cur) return; const r=this.record(extra); this.cur=null; if (!r || this.put(r)) this.dropDraft(); },
  dropDraft(){ try { localStorage.removeItem(this.DRAFT); } catch(e){} },
  // Kesken oleva kerta talteen sähkökatkon tai kaatumisen varalta; yhdistetään seuraavassa käynnistyksessä
  draft(){ const r=this.record(); if (r) try { localStorage.setItem(this.DRAFT, JSON.stringify(r)); } catch(e){} },
  recover(){ let r=null; try { r=JSON.parse(localStorage.getItem(this.DRAFT)||"null"); } catch(e){} if (r && r.d && r.g && !this.load().some(o=>o.d===r.d && o.g===r.g)) this.put(r); this.dropDraft(); }
};
Stats.recover();
setInterval(()=>Stats.draft(), 30000);
for (const ev of ["pagehide","beforeunload"]) addEventListener(ev, ()=>Stats.end());
const fmtS = v => v==null ? "–" : v.toLocaleString("fi-FI",{maximumFractionDigits:1})+" s";
const fmtDur = s => s>=60 ? Math.floor(s/60)+" min "+(s%60)+" s" : s+" s";
const fmtDate = t => { const d=new Date(t); return d.toLocaleDateString("fi-FI",{day:"numeric",month:"numeric"})+" klo "+d.toLocaleTimeString("fi-FI",{hour:"2-digit",minute:"2-digit"}); };

// Leikkikohtaiset osumat niissä leikeissä, joissa ei valita viipymällä
(function hookGames(){
  const wrap=(obj,fn,before)=>{ const o=obj[fn]; obj[fn]=function(...a){ before.apply(this,a); return o.apply(this,a); }; };
  wrap(Painter,"stamp",()=>Stats.hit());
  const ba=Balloon.update; Balloon.update=function(dt){ const n=this.count; ba.call(this,dt); if (this.count>n) Stats.hit(); };
  const sf=Starfall.start; Starfall.start=function(){ sf.call(this); const s=this.still, o=s.update; s.update=function(dt){ const before=this.t; o.call(this,dt); if (before>0 && this.t===0 && this.cool>0.59) Stats.hit(); }; };
  const bu=Butterfly.update; Butterfly.update=function(dt){ const n=this.target; bu.call(this,dt); if (this.target>n) Stats.hit(); };
  const sc=Scratch.update; Scratch.update=function(dt){ const d=this.done; sc.call(this,dt); if (!d && this.done) Stats.hit(); };
})();

/* ---------------- Taukonäkymä ---------------- */
const Pause = {
  el:null, tg:null, t0:0,
  open(){
    if (paused || !started) return; paused=true; this.t0=performance.now(); Dwell.setCur(null);
    if (window.speechSynthesis) speechSynthesis.cancel();
    const p=el("div",null); p.id="pause";
    const sky=el("div","pz-sky"); for (let i=0;i<4;i++){ const cl=el("div","pz-cloud"); cl.style.top=(10+i*18)+"vh"; cl.style.animationDelay=(-i*11)+"s"; cl.style.animationDuration=(38+i*9)+"s"; cl.appendChild(artCanvas((c,w,h)=>drawThing(c,"pilvi",w/2,h/2,h*1.1,{}),260,160)); sky.appendChild(cl); }
    p.appendChild(sky);
    const sleeper=el("div","pz-bear"); sleeper.appendChild(artCanvas((c,w,h)=>{ drawAnimal(c,"koira",w/2,h*0.55,h*0.7,{eyes:"closed",mouth:"flat"}); text(c,"z",w*0.82,h*0.2,46); text(c,"z",w*0.74,h*0.32,32); },360,360));
    p.appendChild(sleeper); p.appendChild(el("div","ctitle pz-title","Tauko"));
    const go_=roundBtn("aurinko","Jatka"); go_.classList.add("pz-go"); p.appendChild(go_);
    p.appendChild(el("div","pz-note","Tauon aikana mitään ei valita. Jatka: katso aurinkoa pitkään, tai paina välilyöntiä, P tai Esc."));
    document.body.appendChild(p); this.el=p;
    this.tg=domTarget(go_, ()=>this.close(), {mul:3, keep:true}); this.tg.pauseOk=true; this.tg.noStat=true;
    Dwell.pause(1.0); if (Snd.ctx) Snd.ctx.suspend(); // kaikki äänet ja ajastettu musiikki pysähtyvät
  },
  close(){
    if (!paused) return; paused=false; if (this.el) this.el.remove(); this.el=null; Dwell.remove(this.tg); this.tg=null;
    Stats.pauseShift(performance.now()-this.t0); Dwell.pause(0.8); if (Snd.ctx) Snd.ctx.resume().then(()=>Snd.chime());
  }
};
// Tauon aikana vain Jatka-nappi on valittavissa
(function(){ const h=Dwell.hitAt.bind(Dwell); Dwell.hitAt=function(x,y,g){ if (!paused) return h(x,y,g); for (let i=this.targets.length-1;i>=0;i--){ const t=this.targets[i]; if (t.pauseOk && !(g && (t.fresh||t.block>0)) && t.hit(x,y)) return t; } return null; }; })();

/* ---------------- Katsetesti ---------------- */
const GT_POS = (()=>{ const a=[]; for (const y of [0.15,0.5,0.85]) for (const x of [0.1,0.37,0.63,0.9]) a.push([x,y]); return a; })();
const GazeTest = {
  parent: Settings, statName:"Katsetesti",
  start(){ this.order=shuffle(GT_POS.map((p,i)=>i)); this.k=-1; this.res=new Array(GT_POS.length).fill(undefined); this.phase="intro"; this.t=0; this.o=null;
    Stats.begin(this,"Katsetesti"); say("Katsetesti. Katso tähteä, kun se ilmestyy."); later(2200,()=>this.next()); },
  next(){ this.k++; if (this.o){ Dwell.remove(this.o.tg); }
    if (this.k>=this.order.length) return this.finish();
    const i=this.order[this.k], [fx,fy]=GT_POS[i]; const r=60*U*sizeMul();
    const o={i, x:clamp(fx*W, r+10, W-r-10), y:clamp(fy*H, r+10, H-r-10), r, prog:0, t:0, reach:null, done:false}; this.o=o; this.phase="target";
    o.tg=circleTarget(o, ()=>{ o.done=true; this.res[o.i]={reach:o.reach, total:Math.round(o.t*10)/10}; Stats.hit(); burst(o.x,o.y,25); Snd.chime(); later(600,()=>this.next()); });
    Snd.pop(); },
  finish(){ this.phase="done"; this.o=null; resetTargets();
    const ok=this.res.filter(r=>r), avg=ok.length? ok.reduce((a,r)=>a+r.total,0)/ok.length : null;
    const grid=this.res.map(r=>r?r.total:null); if (Stats.cur) Stats.cur.miss=this.res.length-ok.length;
    Stats.end({grid}); this.summary=`Osui ${ok.length}/${this.res.length} · keskiaika ${fmtS(avg==null?null:Math.round(avg*10)/10)}`;
    celebrate("Valmis! Hienoa!");
    const bb=el("div","bigbtns gt-btns"); const again=el("div","target bigbtn c-sun","Uudestaan"), res=el("div","target bigbtn c-teal","Tulokset"), bk=el("div","target bigbtn c-leaf","Asetuksiin");
    [again,res,bk].forEach(b=>bb.appendChild(b)); UI.appendChild(bb);
    domTarget(again,()=>go(GazeTest)); domTarget(res,()=>go(Results)); domTarget(bk,()=>go(Settings)); },
  update(dt){ this.t+=dt; const o=this.o; if (!o || o.done) return; o.t+=dt;
    if (o.reach==null && dist(P.x,P.y,o.x,o.y)<=o.r*1.15) o.reach=Math.round(o.t*10)/10;
    if (o.t>10){ o.done=true; this.res[o.i]=null; Snd.soft(); later(300,()=>this.next()); } },
  draw(){ bgFlat("#fffaf0");
    if (this.phase==="intro"){ text(G,"Katso tähteä",W/2,H/2,80*U); return; }
    if (this.phase==="done"){ drawHeat(G,0,0,W,H,this.res.map(r=>r===undefined?null:(r?r.total:null)),true); G.lineWidth=5*U; G.strokeStyle=INK; rrect(G,W/2-330*U,H*0.02,660*U,H*0.15,16*U,"#fffdf6"); text(G,"Katsetestin tulos",W/2,H*0.06,50*U); text(G,this.summary,W/2,H*0.125,32*U); return; }
    const o=this.o; if (!o) return; const s=1+0.06*Math.sin(this.t*5);
    drawThing(G,"tähti",o.x,o.y,o.r*2.2*s,{color:"#ffc845"}); if (o.prog>0) ringArc(G,o.x,o.y,o.r*1.2,o.prog,"#ffc845",10*U);
    text(G,`${this.k+1} / ${GT_POS.length}`,W-90*U,H-40*U,30*U,"rgba(45,42,50,.5)"); }
};
// Lämpökartta: 4 × 3 ruutua, vihreä = helppo, keltainen = hitaampi, punainen = ei osunut / hyvin hidas
function drawHeat(ctx,x,y,w,h,vals,big){
  const cw=w/4, ch=h/3;
  vals.forEach((v,i)=>{ const cx=x+(i%4)*cw, cy=y+Math.floor(i/4)*ch;
    const col = v==null ? "#ef6351" : v<=S.dwell+1.5 ? "#7cc36b" : v<=S.dwell+4 ? "#ffc845" : "#f79d4a";
    ctx.globalAlpha=big?0.55:0.9; ctx.fillStyle=col; ctx.fillRect(cx+2,cy+2,cw-4,ch-4); ctx.globalAlpha=1;
    text(ctx, v==null ? "ei osunut" : fmtS(v), cx+cw/2, cy+ch/2, big?Math.min(cw,ch)*0.16:Math.min(cw,ch)*0.24); });
}

/* ---------------- Tulokset ---------------- */
// Viimeiset 7 päivää (tämä päivä mukana): leikit eniten pelatusta ja yleisimmät valinnat. Katsetesti ei ole leikki.
function weekSummary(all, now=Date.now()){
  const d0=new Date(now); d0.setHours(0,0,0,0); d0.setDate(d0.getDate()-6);
  const G_={}, C={}; let s=0, n=0;
  for (const r of all){ if (r.d<d0.getTime() || r.g==="Katsetesti") continue; const g=G_[r.g]=G_[r.g]||{g:r.g,s:0,n:0}; g.s+=r.s||0; g.n++; s+=r.s||0; n++;
    for (const k in r.c||{}) C[k]=(C[k]||0)+(+r.c[k]||0); }
  return { s, n, games:Object.values(G_).sort((a,b)=>b.s-a.s||b.n-a.n), choices:Object.entries(C).sort((a,b)=>b[1]-a[1]) };
}
const fmtMin = s => s<60 ? "alle 1 min" : Math.round(s/60)+" min", fmtN = n => n===1 ? "1 kerta" : n+" kertaa";
const Results = {
  parent: Settings, tab:"viikko",
  start(){
    const s=el("div","screen results"); s.appendChild(el("div","head","<div style='text-align:center'><h1>Tulokset</h1></div>"));
    const tabs=el("div","tabs"); for (const [k,n] of [["viikko","Viikko"],["kerrat","Kerrat"]]){ const t=el("div","target tab"+(this.tab===k?" on":""),n); tabs.appendChild(t); domTarget(t,()=>{ this.tab=k; go(Results); }); }
    s.appendChild(tabs);
    const wrapper=el("div","res-wrap"), all=Stats.load(); s.appendChild(wrapper);
    const bb=el("div","bigbtns"); const csv=el("div","target bigbtn c-sky","Tallenna CSV"), clr=el("div","target bigbtn c-tomato","Tyhjennä"), bk=el("div","target bigbtn c-leaf","Asetuksiin");
    lockBadge(csv); lockBadge(clr); [csv,clr,bk].forEach(b=>bb.appendChild(b)); s.appendChild(bb); UI.appendChild(s);
    if (this.tab==="viikko") this.week(wrapper,all); else this.runs(wrapper,all);
    this.resize();
    domTarget(csv,()=>this.csv(),{adult:true}); domTarget(bk,()=>go(Settings));
    domTarget(clr,()=>confirmBox("Tyhjennetäänkö kaikki tulokset?",()=>{ Stats.save([]); go(Results); }),{mul:3, adult:true});
  },
  // Näytä vain rivit, jotka mahtuvat kokonaan
  resize(){ const w=document.querySelector(".res-wrap"); if (!w) return; const rows=[...w.querySelectorAll(".fitrow")]; rows.forEach(r=>r.style.display="");
    for (const r of rows.reverse()){ const box=r.closest(".fitbox"); if (box.getBoundingClientRect().bottom<=w.getBoundingClientRect().bottom-4) continue; r.style.display="none"; } },
  week(w,all){
    const q=weekSummary(all), left=el("div","wk-games"), right=el("div","res-side wk-ch"), lb=el("div","fitbox"), rb=el("div","fitbox"); left.appendChild(lb); right.appendChild(rb); w.append(left,right);
    lb.appendChild(el("div","res-h",q.n?`Viimeiset 7 päivää: ${fmtMin(q.s)}, ${fmtN(q.n)}`:"Viimeiset 7 päivää: ei vielä leikkikertoja"));
    const max=Math.max(60,...q.games.map(g=>g.s));
    for (const g of q.games.slice(0,10)){ const r=el("div","wk-row fitrow"), t=el("div","wk-track"), b=el("div","wk-bar"), n=el("div","wk-name"); n.textContent=g.g; b.style.width=`calc((100% - 11em) * ${(g.s/max).toFixed(3)})`;
      t.append(b, el("div","wk-val",`${fmtMin(g.s)}, ${fmtN(g.n)}`)); r.append(n,t); lb.appendChild(r); }
    rb.appendChild(el("div","res-h","Valittiin useimmin"));
    if (!q.choices.length) rb.appendChild(el("div","res-note","Tähän tulee, mitä leikeissä on valittu eniten."));
    for (const [k,n] of q.choices.slice(0,5)){ const r=el("div","wk-pick fitrow"), a=el("span"), c=el("b",null,String(n)); a.textContent=k.charAt(0).toUpperCase()+k.slice(1); r.append(a,c); rb.appendChild(r); }
  },
  runs(wrapper,all){
    const rows=all.slice(-11).reverse(), tbl=el("table","res fitbox");
    tbl.innerHTML="<tr><th>Milloin</th><th>Leikki</th><th>Kesto</th><th>Valinnat</th><th>Virheet</th><th>Aika / valinta</th></tr>" +
      (rows.length ? rows.map(r=>`<tr class="fitrow"><td>${fmtDate(r.d)}</td><td>${r.g}</td><td>${fmtDur(r.s)}</td><td>${r.h}</td><td>${r.m||0}</td><td>${fmtS(r.t)}</td></tr>`).join("") : "<tr><td colspan=6>Ei vielä tuloksia. Pelaa leikkejä, niin tulokset tallentuvat tähän.</td></tr>");
    wrapper.appendChild(tbl);
    const side=el("div","res-side"); const lastT=all.slice().reverse().find(r=>r.g==="Katsetesti" && r.x && r.x.grid);
    side.appendChild(el("div","res-h", lastT ? "Viimeisin katsetesti, "+fmtDate(lastT.d) : "Katsetestiä ei ole vielä tehty"));
    if (lastT) side.appendChild(artCanvas((c,w,h)=>{ c.fillStyle="#fffaf0"; c.fillRect(0,0,w,h); drawHeat(c,0,0,w,h,lastT.x.grid,false); }, 480, 270));
    side.appendChild(el("div","res-note","Vihreä = osui nopeasti, keltainen ja oranssi = hitaammin, punainen = ei osunut. Aika / valinta = tyypillinen aika valintojen välillä."));
    wrapper.appendChild(side);
  },
  csv(){ const a=Stats.load(); const lines=["paivamaara;leikki;kesto_s;valinnat;virheet;aika_per_valinta_s;katsetesti_ruudut;valitut"];
    for (const r of a) lines.push([new Date(r.d).toISOString(), r.g, r.s, r.h, r.m||0, r.t==null?"":String(r.t).replace(".",","), r.x&&r.x.grid? r.x.grid.map(v=>v==null?"x":String(v).replace(".",",")).join(" "):"", Object.entries(r.c||{}).sort((p,q)=>q[1]-p[1]).map(([k,n])=>k.replace(/[;\r\n]/g," ")+": "+n).join(", ")].join(";"));
    const blob=new Blob(["\ufeff"+lines.join("\r\n")],{type:"text/csv"}); const u=URL.createObjectURL(blob); const l=document.createElement("a"); l.href=u; l.download="katseleikit-tulokset.csv"; document.body.appendChild(l); l.click(); l.remove(); setTimeout(()=>URL.revokeObjectURL(u),2000); Snd.chime(); }
};
window.Stats = Stats; window.Pause = Pause; // muut tiedostot voivat tarkistaa window.Stats
