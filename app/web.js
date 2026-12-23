"use strict";
/* Selainversio (nettisivu tai index.html selaimessa). Windows-ohjelmassa (Electron) tämä ei tee mitään.
   Selain avaa äänet, puheen ja koko näytön vasta klikkauksesta tai näppäimestä, joten pelkkä katse ei aloita leikkejä. */
const Web = {
  on: !/Electron/i.test(navigator.userAgent),
  full(){
    const d=document.documentElement; if (document.fullscreenElement || !d.requestFullscreen) return;
    // Esc pysyy ohjelman omana näppäimenä koko näytöllä (Chrome ja Edge); pitkä Esc sulkee koko näytön
    d.requestFullscreen({ navigationUI:"hide" }).then(()=>navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(["Escape"])).catch(()=>{});
  },
  // Sivu ei voi sulkea välilehteä: poistutaan koko näytöltä ja palataan aloitussivulle
  quit(){ const back=()=>location.reload(); if (document.fullscreenElement) document.exitFullscreen().then(back,back); else back(); },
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
      if (e.key.toLowerCase()==="f" && !e.repeat){ if (document.fullscreenElement) document.exitFullscreen(); else this.full(); }
    }, true);
  }
};
