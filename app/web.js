"use strict";
/* Selainversio (nettisivu tai index.html selaimessa). Windows-ohjelmassa (Electron) tämä ei tee mitään.
   Selain avaa äänet, puheen ja koko näytön vasta klikkauksesta tai näppäimestä, joten pelkkä katse ei aloita leikkejä. */
const Web = {
  on: !/Electron/i.test(navigator.userAgent),
  away:false,   // osoitin on poistunut sivulta (selaimen palkit, toinen näyttö): core.js:n loop odottaa
  want:false,   // koko näyttö halutaan: jos se sulkeutuu muuten kuin F:llä, seuraava klikkaus palauttaa sen
  full(){
    const d=document.documentElement; if (document.fullscreenElement || !d.requestFullscreen) return; this.want=true;
    // Esc pysyy ohjelman omana näppäimenä koko näytöllä (Chrome ja Edge); pitkä Esc sulkee koko näytön
    d.requestFullscreen({ navigationUI:"hide" }).then(()=>navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(["Escape"])).catch(()=>{});
  },
  // Sivu ei voi sulkea välilehteä: poistutaan koko näytöltä ja palataan aloitussivulle
  quit(){ this.want=false; const back=()=>location.reload(); if (document.fullscreenElement) document.exitFullscreen().then(back,back); else back(); },
  // Aloitussivu: klikkaus tai kosketus missä tahansa, Enter tai välilyönti
  start(startEl, begin){
    const go_=()=>{ if (started) return; this.full(); begin(); };
    const p=startEl.querySelector(".adult"); p.textContent="Aikuiselle: aloita klikkaamalla. Esc = valikkoon, F = koko näyttö.";
    if (/^http/.test(location.protocol)){ const a=document.createElement("a"); a.href="LUEMINUT.txt"; a.target="_blank"; a.rel="noopener"; a.textContent="Ohjeet ja äänten tekijät"; p.append(" ",a); }
    startEl.addEventListener("click", e=>{ if (!e.target.closest("a")) go_(); });
    addEventListener("keydown", e=>{
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (!started){ if (e.target.closest && e.target.closest("a")) return;
        if (e.key==="Enter"||e.key===" "){ e.preventDefault(); e.stopImmediatePropagation(); go_(); } else if (e.key==="Escape") e.stopImmediatePropagation(); return; }
      if (e.key.toLowerCase()==="f" && !e.repeat){ if (document.fullscreenElement){ this.want=false; document.exitFullscreen(); } else this.full(); }
    }, true);
    this.guard();
  },
  // Selaimen omat tilanteet, joita Windows-ohjelmassa ei ole
  guard(){
    document.body.classList.add("web");
    const root=document.documentElement;
    root.addEventListener("mouseleave", ()=>{ if (!gazeSeen) return; this.away=true; Dwell.setCur(null); O.clearRect(0,0,W,H); });
    for (const ev of ["pointermove","mousemove","pointerdown","mouseenter"]) root.addEventListener(ev, ()=>{ this.away=false; }, {capture:true, passive:true});
    // Toinen välilehti tai pienennetty ikkuna: leikki tauolle, niin aika ja äänet pysähtyvät
    document.addEventListener("visibilitychange", ()=>{ if (document.hidden && started && !paused && current && current.isGame) Pause.open(); });
    document.addEventListener("fullscreenchange", ()=>{ this.note(!document.fullscreenElement && this.want); });
    addEventListener("click", ()=>{ if (started && this.want) this.full(); });
    addEventListener("contextmenu", e=>{ if (!(e.target.closest && e.target.closest("a"))) e.preventDefault(); });
    addEventListener("wheel", e=>{ if (e.ctrlKey) e.preventDefault(); }, {passive:false});
  },
  noteEl:null,
  note(show){
    if (this.noteEl){ this.noteEl.remove(); this.noteEl=null; } if (!show) return;
    this.noteEl=el("div","toast webnote","Koko näyttö sulkeutui. Klikkaa ruutua tai paina F."); document.body.appendChild(this.noteEl);
  }
};
