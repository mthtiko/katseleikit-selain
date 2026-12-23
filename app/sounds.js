"use strict";
/* =========================================================================
   Katseleikit – eläinten ja esineiden omat äänet.
   Täyttää core.js:n taulun Voices: { avain:{ dur, play(viive) } }.
   Useimmat eläimet: aidot äänitykset (animal-sounds.js, tekijät LUEMINUT.txt:ssä).
   Esineet: jokainen ääni lasketaan näytteinä ensimmäisellä soittokerralla
   (äänihuulipulssi tai kohina → liikkuvat formantit → verhokäyrä) ja jää muistiin.
   Taso asetetaan laskettaessa, joten kaikki soivat yhtä lujaa kuin onnistumisäänet.
   ========================================================================= */
{
  const LEVEL=0.0935, PEAK=0.85; // soivan osan tehollisarvo ja suurin huippu ennen äänenvoimakkuuden säätöä
  let seed=1; const rnd=()=>{ seed=seed*16807%2147483647; return (seed-1)/2147483646; }; // sama ääni joka kerta
  // Käyrä [aika,arvo, aika,arvo, …] pehmeästi välipisteiden kautta (tai pelkkä luku)
  const cv=(p,t)=>{ if (typeof p==="number") return p; if (t<=p[0]) return p[1];
    for (let i=2;i<p.length;i+=2) if (t<p[i]){ const k=(t-p[i-2])/(p[i]-p[i-2]); return p[i-1]+(p[i+1]-p[i-1])*k*k*(3-2*k); } return p[p.length-1]; };

  /* Ääntöväylä: f = perustaajuus, a = voimakkuus, fm = formantit [taajuus, leveys, voimakkuus], kaikki käyriä.
     v = äänihuulten osuus, br = hengityskohina, pn = kohina äänihuulten tahdissa, jit = epätasaisuus,
     sub = joka toinen värähdys heikompi (karheus), vib = [Hz, syvyys], am = [Hz, syvyys] (pärinä), drive = säröytyminen */
  function vocal(sr,o){ const n=Math.floor(sr*o.dur), out=new Float32Array(n), B=32, F=o.fm.map(()=>({x1:0,x2:0,y1:0,y2:0,b:0,a1:0,a2:0,g:0}));
    const T1=o.t1||0.4, T2=o.t2||0.16; let ph=0, per=1, jit=1, f=0, a=0, a1=cv(o.a,0), v=0, br=0, pn=0, am=1, ap=0;
    for (let i=0;i<n;i++){ const t=i/sr;
      if (i%B===0){ f=cv(o.f||100,t)*(o.vib?1+o.vib[1]*Math.sin(TAU*o.vib[0]*t):1); a=a1; a1=cv(o.a,t+B/sr); v=cv(o.v??1,t); br=cv(o.br||0,t); pn=cv(o.pn||0,t);
        if (o.am){ ap+=TAU*o.am[0]*(0.75+0.5*rnd())*B/sr; am=1-o.am[1]*(0.5+0.5*Math.sin(ap)); }
        o.fm.forEach((q,k)=>{ const s=F[k], w=TAU*Math.min(sr*0.45,cv(q[0],t))/sr, al=Math.sin(w)*cv(q[1],t)/(2*Math.max(50,cv(q[0],t))), a0=1+al; s.b=al/a0; s.a1=-2*Math.cos(w)/a0; s.a2=(1-al)/a0; s.g=cv(q[2],t)*(k%2?-1:1); }); }
      ph+=f*jit/sr; if (ph>=1){ ph-=1; per=per<1?1:1-(o.sub||0); jit=1+(o.jit||0)*(rnd()*2-1); }
      const open=ph<T1+T2, g=ph<T1?0.45*Math.sin(Math.PI*ph/T1):open?-Math.sin(Math.PI/2*(ph-T1)/T2):0, nz=rnd()*2-1;
      const x=g*v*per+nz*(br+pn*(open?1:0.15)*per); let y=0;
      for (const s of F){ const r=s.b*(x-s.x2)-s.a1*s.y1-s.a2*s.y2; s.x2=s.x1; s.x1=x; s.y2=s.y1; s.y1=r; y+=r*s.g; }
      y*=(a+(a1-a)*(i%B)/B)*am; out[i]=o.drive?Math.tanh(y*o.drive)/o.drive:y; }
    return out; }
  /* Osasävelet [kerroin, voimakkuus, sammumisaika s]: kellot, soittorasia, huhuilu, piipitys */
  function tones(sr,o){ const n=Math.floor(sr*o.dur), out=new Float32Array(n), ph=o.p.map(()=>0);
    for (let i=0;i<n;i++){ const t=i/sr, f=cv(o.f,t)*(o.vib?1+o.vib[1]*Math.sin(TAU*o.vib[0]*t):1), a=cv(o.a??1,t)*Math.min(1,t/0.004)*Math.min(1,(o.dur-t)/(o.dur>0.5?0.15:0.02)); let y=0;
      for (let k=0;k<ph.length;k++){ const q=o.p[k]; ph[k]+=TAU*f*q[0]/sr; y+=Math.sin(ph[k])*q[1]*(q[2]?Math.exp(-t/q[2]):1); } out[i]=y*a; }
    return out; }
  // Osat samaan ääneen: [näytteet, alkuhetki s, voimakkuus]
  function mix(sr,dur,list){ const out=new Float32Array(Math.floor(sr*dur)); for (const [d,at,g] of list){ const o=Math.floor(at*sr); for (let i=0;i<d.length && i+o<out.length;i++) out[i+o]+=d[i]*g; } return out; }
  // Lyhyen äännähdyksen verhokäyrä: nopea alku, pito, lasku
  const puff=(d,up=0.02,hold=0.5)=>[0,0, up,1, d*hold,0.8, d,0];
  const BELL=[[1,1,0.42],[2,0.55,0.32],[3.01,0.3,0.28],[4.17,0.22,0.18],[5.43,0.14,0.1]];

  const RECIPES={
    /* ----- Esineet ----- */
    // Sytytys, jylinä ja nouseva suhina
    raketti:[1.6,(sr,D)=>mix(sr,D,[[vocal(sr,{dur:D,f:[0,45, D,95],a:[0,0, 0.06,0.9, 0.5,1, 1.1,0.8, D,0],v:0.3,pn:0.6,br:0.7,jit:0.3,drive:1.5,fm:[[[0,220, D,420],180,1],[[0,450, 0.5,800, D,3400],[0,300, D,900],1],[[0,900, D,5200],[0,500, D,1500],0.5]]}),0,1],[tones(sr,{dur:D,f:[0,260, 0.4,330, D,1500],a:[0,0, 0.4,0.6, 1.2,1, D,0],p:[[1,1],[2,0.3]]}),0,0.07]])],
    // Ovikello "ding dong"
    talo:[1.5,(sr,D)=>mix(sr,D,[[tones(sr,{dur:0.9,f:659.3,p:[[1,1,0.35],[2,0.3,0.2],[3,0.35,0.12],[6.2,0.12,0.03]]}),0,1],[tones(sr,{dur:0.98,f:523.3,p:[[1,1,0.42],[2,0.3,0.25],[3,0.35,0.14],[6.2,0.12,0.03]]}),0.52,1]])],
    // Synttärilaulun alku soittorasialla
    kakku:[1.6,(sr,D)=>mix(sr,D,[[784,0],[784,0.17],[880,0.27],[784,0.51],[1046.5,0.75],[987.8,0.99]].map(([f,at])=>[tones(sr,{dur:D-at,f,p:[[1,1,0.26],[2,0.35,0.14],[3,0.18,0.08],[5.4,0.12,0.025]]}),at,1]))],
    // Aamu: lämmin nouseva sointu ja linnun viserrys
    aurinko:[1.6,(sr,D)=>{ const lir=(d,k)=>tones(sr,{dur:d,f:[0,2500*k, d*0.3,3700*k, d*0.6,2900*k, d,4100*k],a:puff(d,0.015,0.6),p:[[1,1],[2,0.08]]});
      return mix(sr,D,[...[261.6,329.6,392,523.3].map((f,i)=>[tones(sr,{dur:D-i*0.13,f,a:[0,0, 0.12,1, D-0.75-i*0.13,0.8, D-i*0.13,0],vib:[4.5,0.004],p:[[1,1],[2,0.4],[3,0.22],[4,0.1]]}),i*0.13,0.45]),[lir(0.12,1),0.62,0.4],[lir(0.12,1.06),0.8,0.4],[lir(0.2,0.96),0.98,0.4]]); }],
    // Käsikello: kaksi kilahdusta
    kello:[1.5,(sr,D)=>mix(sr,D,[[tones(sr,{dur:D,f:1175,p:BELL}),0,0.8],[tones(sr,{dur:D-0.34,f:1175,p:BELL}),0.34,1]])]
  };

  /* Taso: tehollisarvo lasketaan vain soivista kohdista (tauot haukahdusten välissä eivät nosta voimakkuutta) */
  function level(d,sr){ const n=Math.floor(sr*0.05), e=[]; for (let i=0;i+n<=d.length;i+=n){ let s=0; for (let k=i;k<i+n;k++) s+=d[k]*d[k]; e.push(s/n); }
    const top=Math.max(...e), on=e.filter(x=>x>top*0.01), rms=Math.sqrt(on.reduce((a,b)=>a+b,0)/on.length); let pk=0; for (const x of d) pk=Math.max(pk,Math.abs(x));
    const g=Math.min(LEVEL/rms,PEAK/pk); for (let i=0;i<d.length;i++) d[i]*=g; return d; }
  // Hienosäätö desibeleinä mitatun kuulovoimakkuuden mukaan, jotta mikään ääni ei ole muita kovempi
  const TRIM={ kello:-4, talo:-3.8, pöllö:-3.5, kakku:-2.6, kissa:-2.6, aurinko:-1.4, sammakko:-1, raketti:-0.8, ankka:0.8, koira:1.4, lehmä:1.4, possu:2 };
  function route(kind){ const g=Snd.ctx.createGain(); g.gain.value=Math.pow(10,(TRIM[kind]||0)/20); g.connect(Snd.master); return g; }
  const cache={};
  function buffer(kind,c){ const b=cache[kind]; if (b && b.sampleRate===c.sampleRate) return b;
    const [dur,make]=RECIPES[kind]; seed=4711; const d=level(make(c.sampleRate,dur),c.sampleRate), nb=c.createBuffer(1,d.length,c.sampleRate); nb.getChannelData(0).set(d); return cache[kind]=nb; }
  for (const kind in RECIPES) Voices[kind]={ dur:RECIPES[kind][0], play(delay=0){ if (!Snd.ok()) return; const c=Snd.ctx, s=c.createBufferSource(); s.buffer=buffer(kind,c); s.connect(route(kind)); s.start(c.currentTime+delay); } };
  // Aidot äänitykset puretaan heti käynnistyksessä. Jos soitto ehtii ensin, ääni alkaa heti kun purku on valmis.
  const dec=new OfflineAudioContext(1,1,44100);
  for (const kind in Recordings){ const [dur,b64]=Recordings[kind], ready=dec.decodeAudioData(Uint8Array.from(atob(b64),c=>c.charCodeAt(0)).buffer).then(b=>cache[kind]=b,()=>null);
    const start=(b,delay)=>{ const c=Snd.ctx, s=c.createBufferSource(); s.buffer=b; s.connect(route(kind)); s.start(c.currentTime+delay); };
    Voices[kind]={ dur, play(delay=0){ if (!Snd.ok()) return; if (cache[kind]) start(cache[kind],delay); else ready.then(b=>{ if (b && Snd.ok()) start(b,delay); }); } }; }
  // Lasketaan äänet valmiiksi yksi kerrallaan, ettei ensimmäinen soitto nykäise kuvaa
  const todo=Object.keys(RECIPES); (function warm(){ if (!todo.length) return; if (Snd.ctx) buffer(todo.shift(),Snd.ctx); setTimeout(warm,200); })();
}
