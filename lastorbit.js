/* Last Orbit: space typing arcade. Stat keys stay "endless*" so saves carry over. */
(()=>{
const W={2:"ax ox up go am an as at be by do he hi if in is it me my no of oh on or so to us we ye lo ma pa re ta",
3:"arc bay cog dim elf fog gas hex ion jet key low max net orb pod ray sun tug urn vex wax yaw zap ace age aim air ale ant any ape apt ark art ash ask ate awe axe bad bag ban bar bat bed bee bet big bin bit bow box boy bud bug bun bus but buy cab can cap car cat cob cod cop cow cub cup cut dab day den dew did dig doe dog dot dry due ear eat eel egg ego elm end era eye fan far fat fed few fig fin fir fit fix fly foe for fox fry fun fur gap gem get got gum gun guy gym had ham has hat hay hen her hid him hip his hit hog hop hot how hub hue hug hum hut ice ill ink inn ivy jam jar jaw jay job jog joy jug kid kin kit lab lad lap law lay led leg let lid lie lip lit log lot mad man map mat may men met mix mob mop mud mug nag nap new nod nor not now nut oak oar oat odd off oil old one ore our out owe owl own pad pal pan pat paw pay pea peg pen pet pie pig pin pit pop pot pub pug pun pup put rag ram ran rap rat raw red rib rid rig rim rip rob rod rot row rub rug run sad sag sap saw say sea set sew shy sin sip sir sit six sky sly son sow soy spy sum tab tag tan tap tar tax tea ten the tie tin tip toe ton top tot tow toy try tub two van vat vet vow wad wag wan war was way web wed wet who why wig win wit woe won wow yak yam yes yet zip zoo",
5:"amber blaze comet drift ember flare ghost haven ivory joker karma lunar metal nerve orbit pulse quark raven solar titan ultra vapor watch xenon yield zenith atlas bluff brisk cabin cedar charm cliff crane delta eagle flute forge glade grove haste hover jolly knack ledge lever lilac linen lodge loyal lyric maple marsh medal mercy mimic noble oasis olive otter pearl pilot porch pride quest quilt",
8:"asteroid backbone corridor daybreak eclipse fragment gravity horizon infinite junction keystone lanterns meteoric nebulous overload particle quantum redshift skylight telemetry umbrella velocity wormhole yearning zeppelin abruptly backdrop bluebird bungalow campfire cinnamon daylight doorstep dovetail evermore firewood flotilla goldfish handbook hazelnut keepsake landmark lavender moonbeam nightjar overhang pinecone platinum snowfall starfish sunlight tomorrow upstream vagabond windmill woodland zucchini"};
/* r: size, t: seconds to reach the ship at wave 1, len: word length, n: words to destroy */
const K={rock:{r:30,t:13,len:5,n:1,pts:10,c:"#8d7f9e"},
 dart:{r:19,t:7.5,len:3,n:1,pts:15,c:"#ff6b6b"},
 hauler:{r:42,t:18,len:5,n:2,pts:30,c:"#6fa8a0"},
 splitter:{r:34,t:14,len:5,n:1,pts:20,c:"#b57be0"},
 shard:{r:15,t:7,len:2,n:1,pts:8,c:"#b57be0"},
 mine:{r:27,t:17,len:8,n:1,pts:35,c:"#e0a84a"},
 comet:{r:21,t:9,len:8,n:1,pts:100,c:"#ffe27a"},
 warden:{r:78,t:42,len:8,n:4,pts:250,c:"#d9536f"}};
const TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const easeOut=e=>1-Math.pow(1-clamp(e,0,1),3);
const rnd=a=>a[Math.random()*a.length|0];
const calm=()=>{ try{ return !!(typeof appSettings!=="undefined"&&appSettings.reducedMotion)||matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } };

/* ---------- colour helpers + theme palette ---------- */
function toRgb(h){
  h=String(h||"").trim();
  if(h[0]==="#"){ if(h.length===4)h="#"+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]; const n=parseInt(h.slice(1),16); if(!isNaN(n))return [(n>>16)&255,(n>>8)&255,n&255]; }
  const m=h.match(/-?\d+(\.\d+)?/g); return m&&m.length>=3?[+m[0],+m[1],+m[2]]:[255,255,255];
}
function rgba(h,a){ const c=toRgb(h); return "rgba("+c[0]+","+c[1]+","+c[2]+","+a+")"; }
function mix(a,b,t){ const x=toRgb(a),y=toRgb(b); return "rgb("+Math.round(lerp(x[0],y[0],t))+","+Math.round(lerp(x[1],y[1],t))+","+Math.round(lerp(x[2],y[2],t))+")"; }
function shade(h,f){ const c=toRgb(h); return "rgb("+Math.round(clamp(c[0]*f,0,255))+","+Math.round(clamp(c[1]*f,0,255))+","+Math.round(clamp(c[2]*f,0,255))+")"; }
let PAL=null;
function readPalette(){
  let cs=null; try{ cs=getComputedStyle(document.body); }catch(e){}
  const v=(n,d)=>cs?(cs.getPropertyValue(n).trim()||d):d;
  const key=(document.body&&document.body.dataset.theme)||"pixelated";
  const light=(typeof isLightTheme==="function")?isLightTheme(key):(key==="paper"||key==="sakura");
  const pal={ key, light,
    bg:v("--bg","#0B0B1A"), bg2:v("--bg2","#15152E"), card:v("--card","#1D1D3D"), card2:v("--card2","#262650"),
    line:v("--line","#4A4A8C"), ink:v("--ink","#F4F1E8"), muted:v("--muted","#B4B0DA"),
    p:v("--p","#5EE6FF"), pd:v("--p-d","#22A6CC"), e:v("--e","#FF5D8F"), combo:v("--combo","#FFE066"),
    crit:v("--crit","#FF9F43"), blue:v("--blue","#7C9CFF"), violet:v("--violet","#C77DFF") };
  if(light){
    pal.skyTop=mix(pal.bg,"#ffffff",.55);
    pal.skyBot=mix(pal.bg2,pal.p,.12);
    pal.star=shade(mix(pal.p,pal.ink,.25),.92);
    pal.starA=.42;
    pal.horizon=mix(pal.p,pal.bg2,.55);
    pal.chip="rgba(255,255,255,.92)";
    pal.chipLine=rgba(pal.ink,.15);
  }else{
    pal.skyTop=mix(pal.bg,"#04050d",.32);
    pal.skyBot=mix(pal.bg2,pal.bg,.38);
    pal.star="#e6e9ff";
    pal.starA=.85;
    pal.horizon=mix(pal.p,pal.bg2,.7);
    pal.chip="rgba(8,7,22,.84)";
    pal.chipLine="rgba(255,255,255,.11)";
  }
  return pal;
}
function pal(){
  const key=(document.body&&document.body.dataset.theme)||"";
  if(!PAL||PAL.key!==key)PAL=readPalette();
  return PAL;
}

/* ---------- state + background layers ---------- */
const stars=Array.from({length:146},()=>({x:Math.random(),y:Math.random(),z:Math.random(),ph:Math.random()*TAU}));
let s=null,cv=null,g=null,raf=0,last=0,bgCache=null,bgKey="";
const mult=()=>Math.min(5,1+(s.combo/5|0));
const best=()=>profile.stats.endlessHardBestScore||0;

/* ---------- Last Orbit sound effects (synthesised via shared AudioContext) ---------- */
function ac(){ try{ return typeof ensureAudio==="function"?ensureAudio():null; }catch(e){ return null; } }
function sTone(ctx,t,f,dur,type,vol,slide){
  const o=ctx.createOscillator(),gn=ctx.createGain();
  o.type=type||"sine"; o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(20,slide),t+dur);
  gn.gain.setValueAtTime(.0001,t); gn.gain.linearRampToValueAtTime(vol,t+Math.min(.014,dur*.3)); gn.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(gn); gn.connect(ctx.destination); o.start(t); o.stop(t+dur+.04);
}
function sNoise(ctx,t,dur,vol,f1,f2,q,type){
  const n=Math.max(1,Math.floor(ctx.sampleRate*dur)),buf=ctx.createBuffer(1,n,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.7);
  const src=ctx.createBufferSource(); src.buffer=buf;
  const f=ctx.createBiquadFilter(); f.type=type||"lowpass"; f.frequency.setValueAtTime(f1,t); if(f2)f.frequency.exponentialRampToValueAtTime(Math.max(30,f2),t+dur); if(q)f.Q.value=q;
  const gn=ctx.createGain(); gn.gain.value=vol;
  src.connect(f); f.connect(gn); gn.connect(ctx.destination); src.start(t);
}
const sfx={
  shot(step){ const c=ac(); if(!c)return; const t=c.currentTime,p=1+((step%7)*.032);
    sTone(c,t,940*p,.07,"triangle",.042,340*p); sTone(c,t,1880*p,.045,"sine",.016,760*p); },
  lock(){ const c=ac(); if(!c)return; const t=c.currentTime; sTone(c,t,700,.06,"sine",.034,1120); },
  kill(big,type){ const c=ac(); if(!c)return; const t=c.currentTime;
    sNoise(c,t,big?.34:.2,big?.25:.16,big?1300:2000,big?120:260,0,"lowpass");
    sTone(c,t,big?116:148,.28,"sine",big?.21:.13,big?38:54);
    sNoise(c,t+.02,.12,.07,3600,1200,1.1,"bandpass");
    if(type==="comet"){ sTone(c,t+.02,1240,.1,"triangle",.05); sTone(c,t+.09,1660,.13,"triangle",.045); }
  },
  block(){ const c=ac(); if(!c)return; const t=c.currentTime; sNoise(c,t,.07,.08,2600,900,1,"highpass"); sTone(c,t,900,.1,"triangle",.05,1380); sTone(c,t+.05,1380,.12,"sine",.035,1760); },
  bad(){ const c=ac(); if(!c)return; const t=c.currentTime; sTone(c,t,150,.12,"sawtooth",.045,86); sTone(c,t,104,.15,"square",.025,64); sNoise(c,t,.08,.05,900,300,0,"lowpass"); },
  hitShip(){ const c=ac(); if(!c)return; const t=c.currentTime;
    sNoise(c,t,.42,.26,900,110,0,"lowpass"); sTone(c,t,96,.46,"sine",.25,30);
    sTone(c,t+.04,560,.13,"square",.045,300); sTone(c,t+.18,430,.18,"square",.045,220); },
  pulse(){ const c=ac(); if(!c)return; const t=c.currentTime;
    sNoise(c,t,.55,.17,260,4200,1.4,"bandpass"); sTone(c,t,82,.55,"sawtooth",.09,860); sTone(c,t+.12,60,.6,"sine",.24,28);
    [0,80,160,250].forEach((d,i)=>sTone(c,t+.05+d/1000,440*Math.pow(1.26,i),.22,"triangle",.05));
    sNoise(c,t+.18,.35,.13,3200,300,0,"lowpass"); },
  ready(){ const c=ac(); if(!c)return; const t=c.currentTime; [660,880,1320].forEach((f,i)=>sTone(c,t+i*.07,f,.16,"sine",.042)); },
  combo(m){ const c=ac(); if(!c)return; const t=c.currentTime,f=430+m*120; sTone(c,t,f,.09,"triangle",.045); sTone(c,t+.055,f*1.5,.12,"sine",.035); },
  wave(){ const c=ac(); if(!c)return; const t=c.currentTime; sNoise(c,t,.3,.07,400,2400,.9,"bandpass"); sTone(c,t+.05,523,.12,"triangle",.04); sTone(c,t+.14,784,.16,"triangle",.038); },
  boss(){ const c=ac(); if(!c)return; const t=c.currentTime; sTone(c,t,196,.24,"square",.036,180); sTone(c,t+.26,155,.3,"square",.04,140); sTone(c,t+.05,98,.6,"sine",.14,64); sNoise(c,t+.02,.5,.07,600,200,0,"lowpass"); },
  shield(){ const c=ac(); if(!c)return; const t=c.currentTime; [523,659,784,1047].forEach((f,i)=>sTone(c,t+i*.065,f,.24,"sine",.045)); },
  over(){ const c=ac(); if(!c)return; const t=c.currentTime; [392,311,261,196].forEach((f,i)=>sTone(c,t+i*.13,f,.32,"triangle",.055)); sNoise(c,t,.55,.16,700,80,0,"lowpass"); sTone(c,t,70,.6,"sine",.18,32); }
};

/* ---------- helpers ---------- */
function word(len){
  const used=new Set(s.enemies.map(e=>e.word[0]));
  const free=l=>W[l].split(" ").filter(w=>!used.has(w[0]));
  for(const l of [len,5,3,8,2]){const f=free(l);if(f.length)return rnd(f);}
  return null;
}
function ring(x,y,r0,r1,dur,c,lw,a){ s.rings.push({x,y,r0,r1,t:dur,dur,c,lw:lw||3,a:a??1}); }
function popText(text,x,y,c,size){ s.fx.push({text:String(text),x,y,vx:0,vy:-40,t:.9,max:.9,c,size:size||17}); if(s.fx.length>460)s.fx.splice(0,s.fx.length-460); }
function burst(x,y,c,n,spd){
  const k=calm()?Math.max(2,Math.round(n/5)):n;
  for(let i=0;i<k;i++){ const a=Math.random()*TAU,v=(30+Math.random()*200)*(spd||1); s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:i%5===0?"#ffffff":c,t:.3+Math.random()*.5,max:.8,size:1.4+Math.random()*2.6,glow:true}); }
  if(s.fx.length>460)s.fx.splice(0,s.fx.length-460);
}
function add(type,x,y=type==="warden"?.2:.09){
  const k=K[type],w=word(k.len);if(!w)return false;
  const e={type,k,word:w,left:k.n,x:x??.1+Math.random()*.8,y,p:0,age:Math.random()*6,born:0,dir:Math.random()<.5?1:-1,boost:1,clean:true,flash:0,hitWobble:0,emit:0};
  e.x0=e.x;e.y0=y;
  if(type==="comet"){e.x0=e.dir>0?-.05:1.05;e.y0=.2;}
  if(cv&&cv.W){ e.sx=e.x*cv.W; e.sy=e.y*cv.H; }
  s.enemies.push(e);
  if(cv&&cv.W&&type!=="shard")ring(e.x*cv.W,e.y*cv.H,4,26+(type==="warden"?46:0),.34,k.c,2,.7);
  return true;
}
function nextWave(){
  const n=++s.wave,q=[];
  if(n%5===0)q.push("warden","rock","dart","rock");
  else{
    const pool=["rock","rock","rock"];
    if(n>1)pool.push("dart","dart");
    if(n>2)pool.push("hauler");
    if(n>3)pool.push("splitter");
    if(n>5)pool.push("mine");
    for(let i=0;i<4+Math.min(14,n*1.3|0);i++)q.push(rnd(pool));
    if(n>1&&n%3===0)q.splice(2,0,"comet");
    if(n%4===0)q.push("dart","dart","dart");
    if(n===2)q[0]="dart";if(n===3)q[0]="hauler";if(n===4)q[0]="splitter";if(n===6)q[0]="mine";
  }
  s.queue=q;s.wait=2.4;s.slip=false;s.spawn=0;s.waveTotal=q.length;s.waveKills=0;
  const intro={1:"Type a word’s first letter to lock on",2:"Darts are fast",3:"Haulers carry two words",4:"Splitters break in two",6:"Mines lunge if you mistype them"};
  banner(n%5===0?"Warden inbound":"Wave "+n,intro[n]||"");
  if(n%5===0)sfx.boss(); else if(n>1)sfx.wave();
}
function banner(a,b){s.banner={a,b,t:2.4};}

function hitShip(e){
  s.lives--;s.combo=0;s.shownMult=1;s.slip=true;s.shake=.5;s.hurtT=.6;s.flash=Math.max(s.flash,.35);
  const P=pal(),x=cv.W/2,y=cv.H-60;
  burst(x,y,P.e,52,1.25); ring(x,y,14,150,.5,P.e,4,.85); ring(x,y,6,80,.34,"#ffffff",2,.7);
  sfx.hitShip();
  if(s.target===e){s.target=null;s.typed="";}
  if(s.lives<=0)finish();
}
function kill(e,byPulse){
  const i=s.enemies.indexOf(e); if(i<0)return;
  s.enemies.splice(i,1);
  if(s.target===e){s.target=null;s.typed="";}
  const P=pal(),ex=e.sx||0,ey=e.sy||0,big=e.k.r>32;
  burst(ex,ey,e.k.c,big?64:26,big?1.15:1); ring(ex,ey,e.k.r*.4,e.k.r*(big?4.4:3.2),big?.5:.36,e.k.c,big?3.5:2.2);
  if(big)ring(ex,ey,8,e.k.r*6.5,.62,mix(e.k.c,"#ffffff",.35),2,.8);
  const pts=Math.round(e.k.pts*mult()*(e.type==="comet"&&!e.clean?.25:1));
  s.score+=pts;s.kills++;s.waveKills++;
  popText("+"+pts,ex,ey-e.k.r*.4,pts>=100?mix(P.combo,"#ffffff",.25):P.combo,pts>=100?22:17);
  if(e.type==="comet"&&e.clean)popText("COMET",ex,ey-e.k.r*.4-20,P.crit,12);
  if(mult()>1&&pts>=60)popText("×"+mult()+" BONUS",ex,ey+e.k.r*.5,P.p,12);
  if(!byPulse)s.charge=Math.min(12,s.charge+(e.clean?1:0));
  if(big)s.shake=Math.max(s.shake,.22);
  sfx.kill(big,e.type);
  if(e.type==="splitter")for(const d of [-.08,.08]){add("shard",Math.min(.94,Math.max(.06,e.x+d)),Math.min(.55,e.y));}
  if(e.type==="warden"){
    s.bosses++;profile.stats.bossesDefeated=(profile.stats.bossesDefeated||0)+1;
    s.diamonds+=awardDiamonds(1);s.lives=Math.min(3,s.lives+1);s.shieldT=1.1;s.flash=Math.max(s.flash,.6);
    ring(cv.W/2,cv.H-60,20,Math.max(cv.W,cv.H),.8,P.p,4,.9);sfx.shield();
    banner("Warden destroyed","Shield restored");
  }
}
function firePulse(){
  if(s.charge<12)return;
  s.charge=0;s.ready=false;s.readyT=0;s.pulseT=.7;s.flash=1;s.shake=Math.max(s.shake,.32);s.recoil=1;s.muzzle=.09;
  const P=pal(),x=cv.W/2,y=cv.H-60,R=Math.hypot(cv.W,cv.H);
  ring(x,y,26,R,.78,P.p,6); ring(x,y,16,R*.78,.62,P.violet,3.5,.85); ring(x,y,10,R*.52,.46,"#ffffff",2.2,.8);
  for(let i=0;i<26;i++){const a=Math.PI+Math.random()*Math.PI,v=140+Math.random()*300;s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.45+Math.random()*.35,max:.8,c:i%2?P.p:P.violet,size:2+Math.random()*3,glow:true});}
  sfx.pulse();
  for(const e of [...s.enemies]){ if(e.type==="warden"){e.p=Math.max(0,e.p-.25);e.flash=.18;e.hitWobble=.25;} else kill(e,true); }
}
function key(ch){
  if(!s||state.screen!=="endless")return;
  if(ch==="Backspace"){s.target=null;s.typed="";return;}
  if(ch===" "){ if(s.charge<12)return; firePulse(); return; }
  ch=ch.toLowerCase();if(!/[a-z]/.test(ch))return;
  let t=s.target,fresh=false;
  if(!t){t=s.enemies.find(e=>e.word[0]===ch&&e.sy>0);fresh=!!t;}
  if(t&&t.word[s.typed.length]===ch){
    if(fresh)sfx.lock();
    s.target=t;s.typed+=ch;s.correct++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);t.flash=.09;t.hitWobble=.16;
    const P=pal(),tx=t.sx||cv.W*.5,ty=t.sy||cv.H*.3;
    s.shots.push({x:tx,y:ty,t:.13,dur:.13,c:P.p});
    s.recoil=1;s.muzzle=.09;
    for(let i=0;i<3;i++){const a=Math.random()*TAU,v=40+Math.random()*90;s.fx.push({x:tx,y:ty,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.16+Math.random()*.14,max:.3,c:i?"#ffffff":P.p,size:1.6,glow:true});}
    sfx.shot(s.combo);
    const m=mult(); if(m>s.shownMult){ s.shownMult=m; popText("×"+m+" STREAK",cv.W/2,cv.H*.3,P.combo,20); sfx.combo(m); }
    if(s.typed===t.word){
      if(--t.left>0){
        s.typed="";s.target=null;t.p=Math.max(0,t.p-.07);t.flash=.14;
        burst(tx,ty,P.p,22,1.1); ring(tx,ty,t.k.r*.5,t.k.r*2.1,.3,P.p,2,.85); popText("BREAK",tx,ty-t.k.r-8,P.p,13);
        sfx.block();
        const old=t.word;t.word="";t.word=word(t.k.len)||old;
        if(t.type==="warden")add("dart",t.x+(t.x>.5?-.2:.2),.12);
      }else kill(t);
    }
  }else{
    s.mistakes++;s.combo=0;s.shownMult=1;s.slip=true;s.err=.22;s.shake=Math.max(s.shake,.12);
    sfx.bad();
    if(t){t.clean=false;if(t.type==="mine")t.boost=Math.min(2.2,t.boost+.4);}
  }
}
function step(dt){
  s.time+=dt;
  if(s.wait>0)s.wait-=dt;
  else if(s.queue.length){
    s.spawn-=dt;
    const cap=Math.min(7,2+(s.wave/2|0));
    if((s.spawn<=0||!s.enemies.length)&&s.enemies.length<cap&&add(s.queue[0])){
      s.queue.shift();s.spawn=Math.max(.9,2.7-s.wave*.13);
    }
  }else if(!s.enemies.length){
    if(!s.slip){const b=s.wave*50;s.score+=b;popText("FLAWLESS +"+b,cv.W/2,cv.H*.48,pal().combo,22);nextWave();s.banner.b="Flawless wave, +"+b;}else nextWave();
  }
  const speed=1+Math.min(.9,(s.wave-1)*.055);
  for(const e of [...s.enemies]){
    e.age+=dt;e.born+=dt;e.flash-=dt;e.hitWobble-=dt;e.p+=dt*speed*e.boost/e.k.t;
    if(e.type==="comet"){
      e.x=e.x0+e.dir*e.p*1.1;e.y=e.y0+e.p*.25;
      e.emit+=dt;
      if(e.emit>.05&&e.sx!==undefined){ e.emit=0; if(!calm())s.fx.push({x:e.sx,y:e.sy,vx:(Math.random()-.5)*26-e.dir*20,vy:18+Math.random()*30,t:.45,max:.45,c:Math.random()<.5?"#ffe27a":pal().crit,size:1.6+Math.random()*2.2,glow:true}); }
      if(e.p>=1){s.enemies.splice(s.enemies.indexOf(e),1);if(s.target===e){s.target=null;s.typed="";}}
    }else{
      const q=e.p*e.p*.45+e.p*.55;
      e.x=e.x0+(.5-e.x0)*q*q+(e.type==="dart"?Math.sin(e.age*3)*.04*(1-e.p):0);
      e.y=e.y0+(.86-e.y0)*e.p;
      if(e.p>=1){s.enemies.splice(s.enemies.indexOf(e),1);hitShip(e);if(!s.active)return;}
    }
  }
  for(const f of s.fx){
    f.t-=dt; if(f.text){ f.vy*=Math.pow(.12,dt); f.x+=f.vx*dt; } else { const k=Math.pow(f.drag??.16,dt); f.vx*=k; f.vy*=k; }
    f.x+=f.vx*dt; f.y+=f.vy*dt;
  }
  for(const a of [s.shots,s.rings])for(const f of a)f.t-=dt;
  s.fx=s.fx.filter(f=>f.t>0);s.shots=s.shots.filter(f=>f.t>0);s.rings=s.rings.filter(f=>f.t>0);
  s.shake-=dt;s.err-=dt;s.banner.t-=dt;s.flash-=dt*2.6;s.hurtT-=dt;s.pulseT-=dt;s.readyT-=dt;s.shieldT-=dt;s.recoil=Math.max(0,s.recoil-dt*7);s.muzzle-=dt;
  if(s.score>s.shownScore)s.shownScore=Math.min(s.score,s.shownScore+Math.max(1,(s.score-s.shownScore)*Math.min(1,dt*11)));
  if(s.charge>=12){ if(!s.ready){s.ready=true;s.readyT=1.4;sfx.ready();} } else s.ready=false;
  const sx=cv.W/2,sy=cv.H-60;
  const want=s.target?clamp(Math.atan2((s.target.sx||sx)-sx,sy-(s.target.sy||sy)),-1.1,1.1):0;
  s.aim=lerp(s.aim||0,want,1-Math.pow(.0008,dt));
}
/* ---------- drawing helpers ---------- */
function poly(pts,fill,stroke,lw){ g.beginPath(); pts.forEach((p,i)=>g[i?"lineTo":"moveTo"](p[0],p[1])); g.closePath(); if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||1;g.stroke();} }
function disc(x,y,r,c){ if(r<=0)return; g.fillStyle=c; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); }
function rr(x,y,w,h,r){ r=Math.max(0,Math.min(r,w/2,h/2)); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function text(t,x,y,size,c,align,weight){ g.font=(weight||700)+" "+size+"px ui-monospace,Menlo,Consolas,monospace"; g.textAlign=align||"center"; g.textBaseline="middle"; g.fillStyle=c; g.fillText(t,x,y); }

/* Background layer cached per size/theme: sky, nebula glow, ringed planet, horizon planet. */
function glow(x,cx,cy,r,col,a){ const gr=x.createRadialGradient(cx,cy,0,cx,cy,r); gr.addColorStop(0,rgba(col,a)); gr.addColorStop(1,rgba(col,0)); x.fillStyle=gr; x.beginPath(); x.arc(cx,cy,r,0,TAU); x.fill(); }
function bgPlanet(x,cx,cy,r,P){
  x.save(); x.translate(cx,cy); x.rotate(-.42);
  x.strokeStyle=rgba(P.light?P.violet:P.p,P.light?.42:.4); x.lineWidth=Math.max(2,r*.09);
  x.beginPath(); x.ellipse(0,0,r*1.85,r*.55,0,Math.PI,TAU); x.stroke();
  x.restore();
  const pg=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r*1.05);
  if(P.light){ pg.addColorStop(0,mix(P.card2,P.p,.38)); pg.addColorStop(.6,mix(P.card2,P.violet,.26)); pg.addColorStop(1,mix(P.bg2,P.p,.36)); }
  else{ pg.addColorStop(0,mix(P.violet,P.card2,.35)); pg.addColorStop(.55,mix(P.violet,P.bg2,.62)); pg.addColorStop(1,mix(P.violet,P.bg,.86)); }
  x.fillStyle=pg; x.beginPath(); x.arc(cx,cy,r,0,TAU); x.fill();
  x.save(); x.beginPath(); x.arc(cx,cy,r,0,TAU); x.clip();
  x.globalAlpha=P.light?.32:.26; x.fillStyle=P.light?P.p:P.violet;
  for(let i=-1;i<=1;i++){ x.beginPath(); x.ellipse(cx,cy+i*r*.42+r*.12,r*1.1,r*.11,0,0,TAU); x.fill(); }
  x.restore();
  x.save(); x.translate(cx,cy); x.rotate(-.42);
  x.strokeStyle=rgba(P.light?P.violet:P.p,P.light?.72:.62); x.lineWidth=Math.max(2,r*.09);
  x.beginPath(); x.ellipse(0,0,r*1.85,r*.55,0,0,Math.PI); x.stroke();
  x.restore();
  const mx=cx-r*2.75,my=cy-r*1.5,mr=Math.max(5,r*.3);
  const mg=x.createRadialGradient(mx-mr*.35,my-mr*.35,mr*.1,mx,my,mr*1.1);
  mg.addColorStop(0,P.light?mix(P.card2,P.combo,.4):mix(P.ink,P.violet,.5)); mg.addColorStop(1,P.light?shade(P.combo,.9):mix(P.card2,P.bg,.55));
  disc(x,mx,my,mr,mg);
  x.globalAlpha=.3; disc(x,mx-mr*.3,my-mr*.25,mr*.24,P.bg); x.globalAlpha=1;
}
function buildBg(w,h,P){
  const d=Math.min(2,devicePixelRatio||1);
  const c=document.createElement("canvas"); c.width=Math.max(1,Math.round(w*d)); c.height=Math.max(1,Math.round(h*d));
  const x=c.getContext("2d"); x.setTransform(d,0,0,d,0,0);
  const sky=x.createLinearGradient(0,0,w*.15,h);
  sky.addColorStop(0,P.skyTop); sky.addColorStop(.55,P.skyBot); sky.addColorStop(1,P.light?mix(P.bg2,P.p,.16):mix(P.bg,P.bg2,.5));
  x.fillStyle=sky; x.fillRect(0,0,w,h);
  glow(x,w*.18,h*.3,Math.min(w,h)*.62,P.violet,P.light?.16:.15);
  glow(x,w*.88,h*.14,Math.min(w,h)*.55,P.blue,P.light?.14:.12);
  glow(x,w*.55,h*.74,Math.min(w,h)*.75,P.p,P.light?.10:.08);
  bgPlanet(x,w*.82,h*.2,Math.min(w,h)*.09,P);
  const cx0=w*.5,R=w*1.5,cyOuter=h+w*1.42,cyInner=h+w*1.445;
  const rim=x.createLinearGradient(0,h-w*.09,0,h+w*.03);
  rim.addColorStop(0,P.light?mix(P.p,P.card2,.35):mix(P.p,P.bg2,.15));
  rim.addColorStop(.5,P.light?mix(P.p,P.bg2,.55):mix(P.p,P.bg,.6));
  rim.addColorStop(1,P.light?mix(P.bg2,P.p,.2):mix(P.bg2,P.bg,.25));
  x.fillStyle=rim; x.beginPath(); x.arc(cx0,cyOuter,R,0,TAU); x.fill();
  const surf=x.createLinearGradient(0,h-w*.07,0,h);
  surf.addColorStop(0,P.light?mix(P.bg2,P.p,.1):mix(P.p,P.bg,.86));
  surf.addColorStop(.3,P.light?P.bg2:mix(P.bg2,P.bg,.3));
  surf.addColorStop(1,P.light?mix(P.bg2,P.bg,.16):mix(P.bg,"#02020a",.4));
  x.fillStyle=surf; x.beginPath(); x.arc(cx0,cyInner,R,0,TAU); x.fill();
  x.strokeStyle=rgba(P.light?P.p:"#ffffff",P.light?.4:.2); x.lineWidth=2; x.beginPath(); x.arc(cx0,cyInner,R,Math.PI*1.16,Math.PI*1.84); x.stroke();
  return c;
}
function drawStars(w,h,P){
  const t=s.time,c=calm(),spd=1+Math.min(.8,(s.wave-1)*.06);
  for(const st of stars){
    const x=st.x*w+Math.sin(t*.4+st.ph)*3*st.z;
    const y=(((st.y+t*(.006+st.z*.03)*spd)%1)+1)%1*h;
    const tw=.65+.35*Math.sin(t*(1.5+st.z*2)+st.ph);
    const a=P.starA*(.18+st.z*.82)*tw;
    g.fillStyle=rgba(P.star,a);
    const sz=.8+st.z*2, trail=c?0:st.z*sz*(1.5+s.wave*.12);
    g.fillRect(x,y,sz,sz+trail);
  }
  if(!c){
    const cyc=7.5+(P.key.length%3),ph=(t+1.3)%cyc;
    if(ph<.7){
      const k=ph/.7,sx=w*(.78-.35*k),sy=h*(.12+.28*k),len=60+40*k;
      const gr=g.createLinearGradient(sx,sy,sx-len,sy-len*.55);
      gr.addColorStop(0,rgba(P.light?P.p:"#ffffff",.9*(1-k))); gr.addColorStop(1,rgba(P.light?P.p:"#ffffff",0));
      g.strokeStyle=gr; g.lineWidth=2; g.beginPath(); g.moveTo(sx,sy); g.lineTo(sx-len,sy-len*.55); g.stroke();
    }
  }
}

/* ---------- enemy art ---------- */
function bodyShade(e,P){ return P.light?shade(e.k.c,.72):e.k.c; }
function drawBody(e,P){
  const r=e.k.r,fl=e.flash>0;
  const c=fl?(P.light?P.p:"#ffffff"):bodyShade(e,P), dark=P.light?shade(e.k.c,.46):shade(e.k.c,.52), lite=mix(e.k.c,"#ffffff",P.light?.42:.3);
  if(e.type==="dart"){
    const gr=g.createLinearGradient(0,-r,0,r*1.3); gr.addColorStop(0,lite); gr.addColorStop(1,c);
    poly([[0,r*1.3],[-r*.85,-r*.2],[-r*.4,-r*.9],[0,-r*.45],[r*.4,-r*.9],[r*.85,-r*.2]],gr,rgba(P.bg,.35),1);
    poly([[-r*.3,-r*.28],[-r*.08,-r*.2],[-r*.04,r*.36]],dark);
    disc(0,r*.22,r*.24,rgba("#ffffff",.9)); disc(0,r*.22,r*.12,fl?"#fff":P.crit);
  }else if(e.type==="hauler"){
    const gr=g.createLinearGradient(-r,-r,r*1.1,r); gr.addColorStop(0,lite); gr.addColorStop(.5,c); gr.addColorStop(1,dark);
    rr(-r,-r*.62,r*2,r*1.24,r*.18); g.fillStyle=gr; g.fill(); g.strokeStyle=rgba(P.bg,.4); g.lineWidth=1.5; g.stroke();
    for(const i of [-.58,-.02,.54]){ rr(i*r,-r*.45,r*.24,r*.9,2); g.fillStyle=fl?"#fff":mix(P.card2,dark,.42); g.fill(); g.fillStyle=rgba(P.p,.8); g.fillRect(i*r+r*.05,-r*.34,r*.14,r*.16); }
    if(e.left<2)poly([[-r,-r*.62],[-r*.35,0],[-r*.8,r*.62]],P.light?shade(P.e,.7):"#120d24");
    for(let i=0;i<e.k.n;i++)disc(-r*.6+i*r*.38,-r*.86,r*.11,i<e.left?P.combo:rgba(P.muted,.45));
    disc(r*.68,-r*.08,r*.15,P.p);
  }else if(e.type==="mine"){
    const pulse=.5+.5*Math.sin(e.age*6*e.boost);
    if(e.boost>1.15){ g.save(); g.globalAlpha=.32*pulse; disc(0,0,r*1.3,rgba(P.e,.6)); g.restore(); }
    g.save(); g.rotate(e.age*.6*e.dir);
    for(let i=0;i<8;i++){ const a=i*.785,L=r*(1.15+.25*pulse); poly([[Math.cos(a)*L,Math.sin(a)*L],[Math.cos(a+.28)*r*.72,Math.sin(a+.28)*r*.72],[Math.cos(a-.28)*r*.72,Math.sin(a-.28)*r*.72]],i%2?dark:c); }
    g.restore();
    disc(0,0,r*.82,c); disc(-r*.25,-r*.24,r*.4,lite);
    disc(0,0,r*.34,pulse>.5?(fl?"#fff":P.e):"#5a1f1f"); disc(0,0,r*.14,pulse>.5?"#fff":rgba(P.e,.5));
  }else if(e.type==="warden"){
    g.save(); const ga=.16+.08*Math.sin(e.age*3); const gg=g.createRadialGradient(0,0,r*.2,0,0,r*1.9); gg.addColorStop(0,rgba(e.k.c,ga)); gg.addColorStop(1,rgba(e.k.c,0)); g.fillStyle=gg; g.beginPath(); g.arc(0,0,r*1.9,0,TAU); g.fill(); g.restore();
    const gr=g.createLinearGradient(0,-r,r*.4,r); gr.addColorStop(0,lite); gr.addColorStop(.55,c); gr.addColorStop(1,dark);
    poly([[-r*1.65,-r*.12],[-r*.5,-r*.66],[-r*.36,-r*.2],[-r*.9,r*.24]],dark,rgba(P.bg,.3),1.5);
    poly([[r*1.65,-r*.12],[r*.5,-r*.66],[r*.36,-r*.2],[r*.9,r*.24]],dark,rgba(P.bg,.3),1.5);
    poly([[-r*1.26,-r*.06],[-r*.5,-r*.5],[-r*.4,-r*.16],[-r*.8,r*.16]],c);
    poly([[r*1.26,-r*.06],[r*.5,-r*.5],[r*.4,-r*.16],[r*.8,r*.16]],c);
    poly([[-r*.5,-r*.55],[r*.5,-r*.55],[r*.66,r*.06],[r*.34,r*.66],[0,r*.86],[-r*.34,r*.66],[-r*.66,r*.06]],gr,rgba(P.bg,.4),1.5);
    const cp=.5+.5*Math.sin(e.age*4);
    disc(0,r*.06,r*.3,rgba(e.k.c,.55)); disc(0,r*.06,r*.18+cp*r*.04,P.combo); disc(0,r*.06,r*.08,"#fff");
    for(let i=0;i<e.k.n;i++)disc((i-(e.k.n-1)/2)*r*.3,-r*.8,r*.07,i<e.left?P.combo:rgba(P.muted,.4));
    g.save(); g.strokeStyle=rgba(P.p,.35); g.lineWidth=2; g.setLineDash([r*.3,r*.28]); g.rotate(e.age*.4); g.beginPath(); g.arc(0,0,r*1.42,0,TAU); g.stroke(); g.restore();
  }else if(e.type==="comet"){
    const gg=g.createRadialGradient(0,0,0,0,0,r*2.4); gg.addColorStop(0,rgba("#ffe27a",.5)); gg.addColorStop(.45,rgba(P.combo,.22)); gg.addColorStop(1,rgba(P.combo,0));
    g.fillStyle=gg; g.beginPath(); g.arc(0,0,r*2.4,0,TAU); g.fill();
    const gr=g.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r*1.1); gr.addColorStop(0,"#fffbe0"); gr.addColorStop(.5,"#ffe27a"); gr.addColorStop(1,P.crit);
    disc(0,0,r,gr);
    g.save(); g.strokeStyle="rgba(255,255,255,.72)"; g.lineWidth=1.5;
    for(let i=0;i<4;i++){ const a=i*Math.PI/4+e.age; g.beginPath(); g.moveTo(Math.cos(a)*r*1.3,Math.sin(a)*r*1.3); g.lineTo(Math.cos(a)*r*1.72,Math.sin(a)*r*1.72); g.stroke(); }
    g.restore();
  }else if(e.type==="splitter"){
    const gr=g.createRadialGradient(-r*.3,-r*.35,r*.1,0,0,r*1.1); gr.addColorStop(0,lite); gr.addColorStop(.65,c); gr.addColorStop(1,dark);
    g.save(); g.rotate(e.age*.35*e.dir);
    const pts=[]; for(let i=0;i<6;i++){ const a=i*TAU/6,rr2=r*(i%2?.88:1.06); pts.push([Math.cos(a)*rr2,Math.sin(a)*rr2]); }
    poly(pts,gr,rgba(P.bg,.4),1.5);
    g.strokeStyle="rgba(255,255,255,.78)"; g.lineWidth=2; g.beginPath(); g.moveTo(-r*.08,-r); g.lineTo(r*.16,-r*.2); g.lineTo(-r*.16,r*.3); g.lineTo(r*.06,r); g.stroke();
    g.restore(); disc(r*.3,-r*.3,r*.14,rgba("#fff",.7));
  }else if(e.type==="shard"){
    g.save(); g.rotate(e.age*2.2*e.dir); poly([[0,-r],[r*.75,0],[0,r],[-r*.75,0]],c,rgba(P.bg,.35),1); poly([[0,-r],[r*.75,0],[0,0]],lite); g.restore();
  }else{
    g.rotate(e.age*.4*e.dir);
    const pts=Array.from({length:9},(_,i)=>{const a=i*.698,m=r*(.82+((i*7)%4)*.09);return [Math.cos(a)*m,Math.sin(a)*m];});
    const gr=g.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r*1.15); gr.addColorStop(0,lite); gr.addColorStop(.55,c); gr.addColorStop(1,dark);
    poly(pts,gr,rgba(P.bg,.35),1.5);
    disc(-r*.3,-r*.22,r*.22,"rgba(0,0,0,.24)"); disc(r*.3,r*.28,r*.14,"rgba(0,0,0,.22)"); disc(r*.12,-r*.42,r*.09,"rgba(0,0,0,.18)");
  }
}
function drawTrail(e,P){
  const r=e.k.r,x=e.sx,y=e.sy;
  if(e.type==="comet"){
    const dx=e.dir*1.1,dy=.25,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,len=r*6.5;
    const gr=g.createLinearGradient(x,y,x-ux*len,y-uy*len);
    gr.addColorStop(0,rgba("#ffe27a",.55)); gr.addColorStop(.4,rgba(P.crit,.28)); gr.addColorStop(1,rgba(P.crit,0));
    g.strokeStyle=gr; g.lineWidth=r*.9; g.lineCap="round"; g.beginPath(); g.moveTo(x,y); g.lineTo(x-ux*len,y-uy*len); g.stroke(); g.lineCap="butt";
  }else if(e.type==="dart"||e.type==="shard"){
    const len=e.type==="dart"?r*2.1:r*1.5;
    g.strokeStyle=rgba(e.k.c,P.light?.32:.42); g.lineWidth=Math.max(1.5,r*.14); g.lineCap="round";
    g.beginPath(); g.moveTo(x,y-r*.5); g.lineTo(x+(e.dir||1)*2,y-r*.5-len); g.stroke(); g.lineCap="butt";
  }else if(e.type==="warden"){
    for(const sg of [-1,1]){ const gx=x+sg*r*.82,gy=y+r*.1; const gg=g.createRadialGradient(gx,gy,0,gx,gy,r*.5); gg.addColorStop(0,rgba(P.crit,.45)); gg.addColorStop(1,rgba(P.crit,0)); g.fillStyle=gg; g.beginPath(); g.arc(gx,gy,r*.5,0,TAU); g.fill(); }
  }
}
/* ---------- ship, reticle, words, HUD, frame draw ---------- */
function drawShip(sx,sy,sc,P){
  const c=calm(),t=s.time,bob=c?0:Math.sin(t*2.1)*2;
  g.save(); g.translate(sx,sy+bob+s.recoil*3);
  const flame=10+(c?0:Math.sin(t*44)*2.5+s.recoil*5)+(s.charge>=12?3:0);
  const eg=g.createRadialGradient(0,22,1,0,26,38);
  eg.addColorStop(0,rgba(P.crit,.55)); eg.addColorStop(.5,rgba(P.combo,.18)); eg.addColorStop(1,rgba(P.combo,0));
  g.fillStyle=eg; g.beginPath(); g.arc(0,26,38,0,TAU); g.fill();
  if(s.shieldT>0||s.hurtT>0){
    const a=s.shieldT>0?clamp(s.shieldT,0,1):clamp(s.hurtT/.6,0,1)*.85;
    g.save(); g.strokeStyle=rgba(s.shieldT>0?P.p:P.e,.8*Math.min(1,a)); g.lineWidth=2.5;
    g.beginPath(); g.arc(0,2,46+(c?0:Math.sin(t*14)*3),0,TAU); g.stroke(); g.restore();
  }
  g.rotate((s.aim||0)*.55);
  poly([[-7,17],[0,24+flame],[7,17]],rgba(P.crit,.9));
  poly([[-3.4,17],[0,20+flame*.55],[3.4,17]],rgba(P.combo,.95));
  poly([[-1.6,17],[0,18+flame*.3],[1.6,17]],"#ffffff");
  const hull=mix(P.ink,"#ffffff",.08);
  const wing=mix(P.p,P.card2,.22),glass=mix(P.p,"#0a1024",.45);
  const edge=P.light?rgba(P.ink,.55):rgba(P.bg,.65);
  poly([[-9,-8],[-35,18],[-10,14]],wing,edge,1.2);
  poly([[9,-8],[35,18],[10,14]],wing,edge,1.2);
  poly([[-27,15],[-12,4],[-11,12]],rgba(P.combo,.85));
  poly([[27,15],[12,4],[11,12]],rgba(P.combo,.85));
  const hg=g.createLinearGradient(-10,-30,12,24);
  hg.addColorStop(0,P.light?mix(hull,"#ffffff",.38):"#ffffff"); hg.addColorStop(.5,hull); hg.addColorStop(1,P.light?shade(hull,.82):mix(hull,P.card2,.5));
  poly([[0,-34],[10,-6],[8,15],[0,23],[-8,15],[-10,-6]],hg,edge,1.4);
  poly([[0,-19],[4.6,-6],[0,2],[-4.6,-6]],glass,rgba("#ffffff",.55),1);
  disc(0,-8,1.5,rgba("#ffffff",.7));
  poly([[0,-34],[3,-22],[0,-18],[-3,-22]],P.p);
  const bl=.55+.45*Math.sin(t*6);
  disc(-31,15,1.9,rgba(P.combo,.5+.5*bl)); disc(31,15,1.9,rgba(P.combo,.5+.5*bl));
  if(s.muzzle>0){ const m=clamp(s.muzzle/.09,0,1); disc(0,-36,7*m,rgba(P.p,.75)); disc(0,-36,3.5*m,rgba("#ffffff",.95)); }
  g.restore();
}
function drawReticle(w,h,P){
  const e=s.target; if(!e||!s.enemies.includes(e))return;
  const c=calm(),t=s.time,sc=Math.min(1,w/800+.25),r=(e.vis??1)*e.k.r*(.55+.45*clamp(e.p,0,1))*sc+17;
  g.save(); if(!P.light)g.globalCompositeOperation="lighter";
  g.strokeStyle=rgba(P.p,.24); g.lineWidth=1; g.setLineDash([3,9]); g.lineDashOffset=c?0:-t*40;
  g.beginPath(); g.moveTo(w/2,h-60-22); g.lineTo(e.sx,e.sy); g.stroke(); g.setLineDash([]);
  g.restore();
  g.save(); g.translate(e.sx,e.sy);
  g.save(); g.rotate(c?0:t*1.4); g.strokeStyle=rgba(P.p,.65); g.lineWidth=1.8; g.setLineDash([8,8]);
  g.beginPath(); g.arc(0,0,r+(c?0:Math.sin(t*5)*1.5),0,TAU); g.stroke(); g.restore();
  g.strokeStyle=rgba(P.p,.95); g.lineWidth=2.2;
  for(let i=0;i<4;i++){ g.save(); g.rotate(i*Math.PI/2); g.beginPath(); g.moveTo(r+1,5); g.lineTo(r+1,-5); g.lineTo(r+8,-5); g.stroke(); g.restore(); }
  g.restore();
}
function drawWords(w,h,P){
  const rad=P.key==="pixelated"?2:P.key==="midnight"?5:9;
  const list=[...s.enemies].sort((a,b)=>(b===s.target)-(a===s.target));
  g.font="700 19px ui-monospace,Menlo,Consolas,monospace"; g.textBaseline="middle";
  for(const e of list){
    if(!e.word)continue;
    const on=e===s.target,done=on?s.typed:"",rest=e.word.slice(done.length);
    const tw=g.measureText(e.word).width,dw=g.measureText(done).width,sc=Math.min(1,w/800+.25);
    const jitter=on&&s.err>0&&!calm()?Math.sin(s.time*90)*2.2*clamp(s.err/.22,0,1):0;
    const x=clamp(e.sx,tw/2+14,w-tw/2-14)+jitter, y=Math.min(h-38,e.sy+e.k.r*(.55+.45*clamp(e.p,0,1))*sc+17);
    const bx=x-tw/2-10,by=y-15,bw=tw+20,bh=30;
    g.save();
    if(on){ if(!P.light){ g.shadowColor=rgba(P.p,.75); g.shadowBlur=14; } else { g.shadowColor=rgba(P.ink,.22); g.shadowBlur=10; g.shadowOffsetY=6; } }
    g.fillStyle=P.chip; rr(bx,by,bw,bh,rad); g.fill();
    g.restore();
    g.strokeStyle=on?(s.err>0?P.e:P.p):P.chipLine; g.lineWidth=on?2:1; rr(bx,by,bw,bh,rad); g.stroke();
    g.textAlign="left"; g.textBaseline="middle";
    g.fillStyle=P.light?mix(P.p,P.ink,.08):mix(P.p,"#ffffff",.1); g.fillText(done,bx+10,y+.5);
    g.fillStyle=e.type==="comet"?mix(P.combo,P.ink,P.light?.05:.2):(P.light?P.ink:"#ffffff"); g.fillText(rest,bx+10+dw,y+.5);
    if(on&&!calm()&&Math.floor(s.time*2.6)%2===0){ g.fillStyle=P.p; g.fillRect(bx+10+dw+1.5,y-9,2,18); }
    if(e.k.n>1){ const total=e.k.n*9-3,start=x-total/2; for(let i=0;i<e.k.n;i++)disc(start+i*9,y+22,3,i<e.left?P.combo:rgba(P.muted,.4)); }
  }
}
function panelBox(x,y,w,h,P,r){ g.fillStyle=P.chip; rr(x,y,w,h,r); g.fill(); g.strokeStyle=P.chipLine; g.lineWidth=1; g.stroke(); }
function drawHud(w,h,P){
  const k=clamp(w/900,.78,1),r=P.key==="pixelated"?2:P.key==="midnight"?6:10,pad=10*k;
  const sw=Math.min(172*k,w*.31),sh=82*k;
  panelBox(12,12,sw,sh,P,r);
  g.textAlign="left"; g.textBaseline="alphabetic";
  g.fillStyle=P.muted; g.font="700 "+(9.5*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText("SCORE",12+pad,12+17*k);
  g.fillStyle=P.ink; g.font="800 "+(29*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText(String(Math.round(s.shownScore)),12+pad,12+46*k);
  g.fillStyle=P.muted; g.font="700 "+(10*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText("BEST "+Math.max(best(),s.score),12+pad,12+66*k);
  const m=mult();
  if(m>1||s.combo>0){
    g.textAlign="right";
    if(m>1){ g.fillStyle=P.combo; g.font="800 "+(20*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText("×"+m,12+sw-pad,12+43*k); }
    g.fillStyle=m>1?mix(P.combo,P.muted,.35):P.muted; g.font="700 "+(9.5*k)+"px ui-monospace,Menlo,Consolas,monospace";
    g.fillText(s.combo+" streak",12+sw-pad,12+64*k);
  }
  const ww=Math.min(168*k,w*.42),wh=54*k,wx=(w-ww)/2,wy=12;
  panelBox(wx,wy,ww,wh,P,r);
  const bossWave=s.wave>0&&s.wave%5===0;
  g.textAlign="center"; g.textBaseline="middle";
  g.fillStyle=P.ink; g.font="800 "+(14*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText("WAVE "+Math.max(1,s.wave),wx+ww/2,wy+18*k);
  g.fillStyle=P.muted; g.font="700 "+(10*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText(s.waveKills+" of "+Math.max(s.waveTotal||1,s.waveKills)+" destroyed",wx+ww/2,wy+34*k);
  const bw=ww-28*k,bx=wx+14*k,by=wy+wh-11*k,bh=4*k,frac=clamp((s.waveKills||0)/Math.max(1,s.waveTotal||1),0,1);
  g.fillStyle=rgba(P.line,.55); rr(bx,by,bw,bh,bh/2); g.fill();
  g.fillStyle=bossWave?P.e:P.p; rr(bx,by,Math.max(bh,bw*frac),bh,bh/2); g.fill();
  // shields bottom-left
  g.textAlign="left"; g.textBaseline="alphabetic"; g.fillStyle=P.muted; g.font="700 "+(9*k)+"px ui-monospace,Menlo,Consolas,monospace";
  g.fillText("SHIELDS",16,h-36*k);
  for(let i=0;i<3;i++){
    const px=16+i*30*k,live=i<s.lives;
    g.fillStyle=live?((s.hurtT>0&&!calm()&&Math.floor(s.time*12)%2===0)?P.e:P.p):rgba(P.line,.55);
    rr(px,h-26*k,24*k,8*k,3); g.fill();
    if(live){ g.fillStyle=rgba("#ffffff",.32); rr(px+2*k,h-24.5*k,20*k,2.2*k,1); g.fill(); }
  }
  // pulse bottom-right
  const pw=132*k,ph=9*k,px=w-16-pw,py=h-26*k,ready=s.charge>=12;
  panelBox(px-12*k,py-26*k,pw+24*k,ph+38*k,P,r);
  g.textAlign="left"; g.textBaseline="alphabetic"; g.fillStyle=ready&&(calm()||Math.floor(s.time*4)%2===0)?P.combo:P.muted;
  g.font="800 "+(10.5*k)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillText(ready?"PULSE READY · SPACE":"PULSE "+Math.round(clamp(s.charge/12,0,1)*100)+"%",px,py-10*k);
  g.fillStyle=rgba(P.line,.55); rr(px,py,pw,ph,ph/2); g.fill();
  const pf=clamp(s.charge/12,0,1);
  if(pf>0){
    const grd=g.createLinearGradient(px,0,px+pw,0); grd.addColorStop(0,P.crit); grd.addColorStop(1,P.combo);
    g.save(); if(ready&&!calm()){g.shadowColor=P.combo;g.shadowBlur=12;} g.fillStyle=ready?P.combo:grd; rr(px,py,Math.max(ph,pw*pf),ph,ph/2); g.fill(); g.restore();
  }
  g.fillStyle=rgba(P.bg,.45); for(let i=1;i<6;i++)g.fillRect(px+pw*i/6-1,py,2,ph);
  if(ready){ g.strokeStyle=rgba(P.combo,.55+.3*(calm()?0:Math.sin(s.time*5))); g.lineWidth=1.5; rr(px-3,py-3,pw+6,ph+6,ph/2+3); g.stroke(); }
}
function drawBanner(w,h,P){
  if(!s.banner||s.banner.t<=0)return;
  const total=2.4,p=1-clamp(s.banner.t/total,0,1),a=Math.min(clamp(p*7,0,1),clamp((1-p)*5,0,1));
  const y=h*.36-(1-easeOut(clamp(p*5,0,1)))*16;
  g.save(); g.globalAlpha=a; g.textAlign="center"; g.textBaseline="middle";
  g.font="800 "+Math.min(38,Math.max(24,w*.045))+"px ui-monospace,Menlo,Consolas,monospace";
  if(!P.light){ g.shadowColor=rgba(P.p,.8); g.shadowBlur=18; }
  g.fillStyle=P.light?P.ink:"#ffffff"; g.fillText(s.banner.a.toUpperCase(),w/2,y);
  g.shadowBlur=0;
  const lw=Math.min(160,w*.3)*easeOut(clamp(p*4,0,1));
  g.fillStyle=P.p; g.fillRect(w/2-lw/2,y+20,lw,2);
  if(s.banner.b){ g.font="700 "+clamp(w*.018,12,15)+"px ui-monospace,Menlo,Consolas,monospace"; g.fillStyle=P.light?P.muted:mix(P.ink,P.muted,.4); g.fillText(s.banner.b,w/2,y+42); }
  g.restore();
}
function draw(){
  if(!s||!cv||!g)return;
  const P=pal(),d=Math.min(2,devicePixelRatio||1);
  const w=Math.max(1,cv.clientWidth||1),h=Math.max(1,cv.clientHeight||1);
  if(cv.W!==w||cv.H!==h||cv.DPR!==d){ cv.width=Math.round(w*d); cv.height=Math.round(h*d); cv.W=w; cv.H=h; cv.DPR=d; bgCache=null; }
  g.setTransform(d,0,0,d,0,0); g.globalAlpha=1; g.globalCompositeOperation="source-over";
  const key=w+"x"+h+":"+P.key+":"+d;
  if(!bgCache||bgKey!==key){ bgCache=buildBg(w,h,P); bgKey=key; }
  g.drawImage(bgCache,0,0,w,h);
  drawStars(w,h,P);
  const c=calm(),sx=w/2,sy=h-60,sc=Math.min(1,w/800+.25);
  let shX=0,shY=0;
  if(s.shake>0&&!c){ const a=Math.min(15,s.shake*22); shX=(Math.random()-.5)*a; shY=(Math.random()-.5)*a; }
  g.save(); g.translate(shX,shY);
  for(const e of s.enemies){ e.sx=e.x*w; e.sy=e.y*h; }
  for(const e of s.enemies)drawTrail(e,P);
  for(const e of s.enemies){
    const es=(.55+.45*clamp(e.p,0,1))*sc*(e.vis??1);
    g.save(); g.translate(e.sx,e.sy);
    if(e.hitWobble>0&&!c)g.rotate(Math.sin(e.hitWobble*80)*.07*clamp(e.hitWobble/.16,0,1));
    g.scale(es,es); drawBody(e,P); g.restore();
  }
  drawReticle(w,h,P);
  drawShip(sx,sy,sc,P);
  for(const f of s.shots){
    const k=clamp(f.t/f.dur,0,1);
    g.save(); if(!P.light)g.globalCompositeOperation="lighter";
    g.strokeStyle=rgba(f.c,k*.28); g.lineWidth=7*k+2.5; g.lineCap="round"; g.beginPath(); g.moveTo(sx,sy-26); g.lineTo(f.x,f.y); g.stroke();
    g.strokeStyle=rgba(f.c,k*.92); g.lineWidth=2*k+1; g.beginPath(); g.moveTo(sx,sy-26); g.lineTo(f.x,f.y); g.stroke();
    g.strokeStyle="rgba(255,255,255,"+(k*.85)+")"; g.lineWidth=1; g.beginPath(); g.moveTo(sx,sy-26); g.lineTo(f.x,f.y); g.stroke();
    g.restore();
    g.save(); if(!P.light)g.globalCompositeOperation="lighter"; disc(f.x,f.y,3+7*(1-k),rgba(f.c,k*.85)); disc(f.x,f.y,1.6+3*(1-k),"rgba(255,255,255,"+(k*.9)+")"); g.restore();
  }
  if(s.pulseT>0&&!c){
    const a=clamp(s.pulseT/.7,0,1);
    g.save(); g.strokeStyle=rgba(P.p,a*.5); g.lineWidth=2;
    for(let i=0;i<22;i++){ const ang=(i/22)*TAU+s.time*.6,r0=80+((i*37)%50)+(1-a)*Math.min(w,h)*.9,r1=r0+90+i*4; g.beginPath(); g.moveTo(sx+Math.cos(ang)*r0,sy+Math.sin(ang)*r0); g.lineTo(sx+Math.cos(ang)*r1,sy+Math.sin(ang)*r1); g.stroke(); }
    g.restore();
  }
  for(const rg of s.rings){
    const k=1-clamp(rg.t/rg.dur,0,1),t=easeOut(k),rad=lerp(rg.r0,rg.r1,t),a=(1-k)*(rg.a??1);
    g.save(); g.globalAlpha=a; g.strokeStyle=rg.c; g.lineWidth=Math.max(.6,(rg.lw||3)*(1-k*.55)); if(!P.light)g.globalCompositeOperation="lighter";
    g.beginPath(); g.arc(rg.x,rg.y,Math.max(0,rad),0,TAU); g.stroke(); g.restore();
  }
  for(const f of s.fx){
    if(f.text){
      const k=clamp(f.t/f.max,0,1),a=clamp(k/.3,0,1),sz=(f.size||17)*(1+(1-clamp(k*3,0,1))*.5);
      g.save(); g.globalAlpha=a; if(!P.light){g.shadowColor=rgba(P.bg,.9);g.shadowBlur=6;}
      g.font="800 "+sz+"px ui-monospace,Menlo,Consolas,monospace"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle=f.c; g.fillText(f.text,f.x,f.y); g.restore();
    }else{
      const k=clamp(f.t/(f.max||.8),0,1);
      g.save(); g.globalAlpha=Math.min(1,k*1.7); g.fillStyle=f.c; if(f.glow&&!P.light){g.shadowColor=f.c;g.shadowBlur=7;}
      g.beginPath(); g.arc(f.x,f.y,(f.size||2.4)*(.35+k*.65),0,TAU); g.fill(); g.restore();
    }
  }
  drawWords(w,h,P);
  g.restore();
  if(s.hurtT>0){ const a=clamp(s.hurtT/.6,0,1),vg=g.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.72); vg.addColorStop(0,rgba(P.e,0)); vg.addColorStop(1,rgba(P.e,.42*a)); g.fillStyle=vg; g.fillRect(0,0,w,h); }
  if(s.flash>0){ g.fillStyle=rgba(P.light?P.p:"#ffffff",.22*s.flash); g.fillRect(0,0,w,h); g.fillStyle=rgba(P.p,.12*s.flash); g.fillRect(0,0,w,h); }
  drawBanner(w,h,P);
  drawHud(w,h,P);
}
/* ---------- lifecycle ---------- */
function loop(now){
  if(!s||!s.active||state.screen!=="endless"||!cv.isConnected){raf=0;return;}
  const dt=Math.min(.05,Math.max(0,(now-last)/1000)); last=now;
  step(dt);
  if(s.active){ draw(); raf=requestAnimationFrame(loop); } else raf=0;
}
function mount(){
  app.innerHTML=`<section class="lo"><canvas aria-label="Last Orbit play field"></canvas><input id="loIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type to fire"><button class="lo-p" type="button">Pause</button></section>`;
  cv=app.querySelector(".lo canvas"); g=cv.getContext("2d");
  cv.W=0; cv.H=0; bgCache=null; bgKey=""; PAL=null;
  const i=app.querySelector("#loIn");
  i.oninput=()=>{ for(const c of i.value)key(c); i.value=""; };
  i.onkeydown=e=>{ if(e.key==="Backspace"){ e.preventDefault(); key("Backspace"); } };
  cv.onclick=()=>i.focus();
  app.querySelector(".lo-p").onclick=()=>pauseEndless();
  draw();
}
function run(){ mount(); const i=app.querySelector("#loIn"); if(i)i.focus(); cancelAnimationFrame(raf); last=performance.now(); raf=requestAnimationFrame(loop); }

startEndlessMode=function(){
  cancelAnimationFrame(raf);
  s=endlessState={active:true,score:0,shownScore:0,wave:0,lives:3,combo:0,shownMult:1,bestCombo:0,kills:0,correct:0,mistakes:0,bosses:0,diamonds:0,charge:0,ready:false,readyT:0,time:0,spawn:0,enemies:[],fx:[],shots:[],rings:[],queue:[],waveTotal:0,waveKills:0,target:null,typed:"",shake:0,err:0,flash:0,hurtT:0,shieldT:0,pulseT:0,recoil:0,muzzle:0,aim:0,banner:{a:"",b:"",t:0},slip:false,wait:0,timerId:null};
  nextWave(); state.screen="endless"; render();
};
renderEndless=()=>run();
pauseEndless=function(){ if(state.screen!=="endless")return; state.screen="endlesspause"; render(); };
resumeEndless=function(){ state.screen="endless"; render(); };
restartEndless=()=>startEndlessMode();
leaveEndless=function(){ cancelAnimationFrame(raf); s=endlessState=null; state.screen="start"; render(); };
function panel(html,actions){
  const box=document.createElement("div"); box.className="lo-o"; box.innerHTML="<div role='dialog' aria-modal='true'>"+html+"<nav></nav></div>";
  for(const [label,fn] of actions){ const b=document.createElement("button"); b.type="button"; b.textContent=label; b.onclick=fn; box.querySelector("nav").appendChild(b); }
  app.querySelector(".lo").appendChild(box); const first=box.querySelector("button"); if(first)first.focus();
}
renderEndlessPause=function(){ mount(); panel("<h2>Paused</h2><p>Backspace drops a target lock. Type words to fire; fill Pulse then press Space.</p>",[["Resume",resumeEndless],["Restart",restartEndless],["Main menu",leaveEndless]]); };
function finish(){
  s.active=false;
  const st=profile.stats,acc=s.correct+s.mistakes?Math.round(s.correct/(s.correct+s.mistakes)*100):100;
  const wpm=Math.round(s.correct/5/Math.max(s.time/60,.05));
  s.wpm=wpm;s.acc=acc;s.record=s.score>best();
  s.coins=awardCoins(Math.max(4,Math.round(s.score/70+s.kills*.5+s.bosses*6)));
  st.endlessRuns=(st.endlessRuns||0)+1;
  for(const [k,v] of [["endlessHardBestScore",s.score],["endlessBestScore",s.score],["endlessHardBestWave",s.wave],["endlessBestWave",s.wave]])st[k]=Math.max(st[k]||0,v);
  st.endlessEnemiesDefeated=(st.endlessEnemiesDefeated||0)+s.kills;
  addProfileActivity({mode:"Last Orbit",label:"Score "+s.score+" · "+s.kills+" destroyed",wpm,accuracy:acc,correctChars:s.correct,mistakes:s.mistakes,durationMs:s.time*1000});
  awardXP(Math.round(Math.min(150,8+s.kills*2+s.wave*3+s.bosses*8)*1.25),"Last Orbit run");
  saveProfile(); sfx.over(); state.screen="endlessresult"; render();
}
renderEndlessResult=function(){
  mount();
  panel(`<h2>${s.record?"New best":"Ship lost"}</h2>${s.record?"<span class='lo-best'>New high score</span>":""}<big>${s.score}</big>`+
    `<div class="lo-stats">`+
      `<div class="lo-stat"><b>${s.wave}</b><span>Wave</span></div>`+
      `<div class="lo-stat"><b>${s.kills}</b><span>Destroyed</span></div>`+
      `<div class="lo-stat"><b>${s.wpm}</b><span>WPM</span></div>`+
      `<div class="lo-stat"><b>${s.acc}%</b><span>Accuracy</span></div>`+
      `<div class="lo-stat"><b>${s.bestCombo}</b><span>Best streak</span></div>`+
      `<div class="lo-stat"><b>+${s.coins}</b><span>Coins</span></div>`+
    `</div>`+xpAwardHTML()+achievementUnlockHTML(),
    [["Play again",restartEndless],["Main menu",leaveEndless]]);
};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&s&&state.screen==="endless")pauseEndless();});

/* ---------- styles (themed via the app's CSS variables) ---------- */
const css=document.createElement("style");
css.textContent=`
.lo{position:relative;width:100%;height:100%;min-height:460px;border-radius:var(--ov-r,16px);overflow:hidden;background:var(--bg,#0c0a1f);border:1px solid var(--line,#4a4a8c);box-shadow:var(--panel-shadow,none)}
.lo canvas{display:block;width:100%;height:100%}
#loIn{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none}
.lo button{font:700 13px var(--font,system-ui);color:var(--ink,#fff);background:var(--card2,#2b2554);border:1px solid var(--line,#625a9c);border-radius:var(--btn-r,8px);padding:9px 15px;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
.lo button:hover{border-color:var(--p,#7ee7ff);background:color-mix(in srgb,var(--p,#7ee7ff) 14%,var(--card2,#2b2554))}
.lo button:focus-visible{outline:2px solid var(--p,#7ee7ff);outline-offset:2px}
.lo-p{position:absolute;top:12px;right:12px;z-index:3}
.lo-o{position:absolute;inset:0;z-index:4;display:grid;place-items:center;overflow:auto;padding:18px;background:color-mix(in srgb,var(--bg,#08061a) 80%,transparent);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);color:var(--ink,#fff);text-align:center;animation:loFade .2s ease-out both}
.lo-o>div{width:100%;max-width:520px;animation:loPop .3s cubic-bezier(.22,1,.36,1) both}
.lo-o h2{margin:0;color:var(--ink,#fff);font-size:clamp(1.4rem,4vw,1.9rem);letter-spacing:-.02em}
.lo-o p{margin:8px 0 0;color:var(--muted,#b9b4e0);font-size:.86rem;line-height:1.5}
.lo-o big{display:block;margin-top:2px;font-size:clamp(2.5rem,9vw,3.4rem);font-weight:800;line-height:1.05;color:var(--p,#7ee7ff);letter-spacing:-.04em}
.lo-best{display:inline-block;margin-top:2px;padding:4px 10px;border-radius:999px;font:800 .6rem var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--button-text,#06121f);background:var(--combo,#ffe066)}
.lo-stats{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:14px}
.lo-stat{display:flex;flex-direction:column;gap:2px;min-width:88px;padding:7px 11px;border:1px solid var(--line,#3a356b);border-radius:var(--btn-r,8px);background:color-mix(in srgb,var(--card,#1b1238) 88%,transparent)}
.lo-stat b{font:800 1rem var(--mono,monospace);color:var(--ink,#fff)}
.lo-stat span{font:700 .56rem var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--muted,#b9b4e0)}
.lo-o nav{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px}
@keyframes loFade{from{opacity:0}to{opacity:1}}
@keyframes loPop{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
body.reduce-motion .lo-o,body.reduce-motion .lo-o>div{animation:none}
@media(prefers-reduced-motion:reduce){.lo-o,.lo-o>div{animation:none}}
`;
document.head.appendChild(css);
/* ---------- Play hub card: a tiny gunship strafing asteroids behind the Last Orbit button ---------- */
let cardRaf=0;
function mountLastOrbitCard(){
  const btn=document.getElementById("fhEndless");
  const cv2=btn&&btn.querySelector("canvas.lo-card-cv");
  if(!cv2)return;
  cancelAnimationFrame(cardRaf);
  const x=cv2.getContext("2d");
  const ST={t:0,last:performance.now(),w:0,h:0,dpr:0,stars:Array.from({length:56},()=>({x:Math.random(),y:Math.random(),z:Math.random(),ph:Math.random()*TAU})),rocks:[],bolts:[],parts:[],spawn:.4,fire:.5,flash:0,aim:0,recoil:0};
  let CP=null,cpKey="";
  function cardPal(){
    const key=(document.body&&document.body.dataset.theme)||"";
    if(CP&&cpKey===key)return CP;
    const P=readPalette(); cpKey=key;
    CP={accent:P.p,alt:P.violet,hot:P.combo,danger:P.e,bg1:mix(shade(P.bg,.35),"#05070f",.72),bg2:mix(shade(P.bg2,.4),"#060a18",.65)};
    return CP;
  }
  function spawnRock(initial){
    const r=(ST.w<560?11:15)*clamp(ST.h/200,.8,1.2)+Math.random()*(ST.w<560?6:10);
    ST.rocks.push({x:initial?ST.w*(.5+Math.random()*.45):ST.w+30+Math.random()*70,y:ST.h*(.16+Math.random()*.64),r,vx:-(20+Math.random()*26),vy:(Math.random()-.5)*14,rot:Math.random()*6,vr:(Math.random()-.5)*1.6,seed:Math.floor(Math.random()*997)});
  }
  function explode(r,P){
    ST.flash=Math.max(ST.flash,.32);
    const n=calm()?5:16;
    for(let i=0;i<n;i++){ const a=Math.random()*TAU,v=40+Math.random()*170; ST.parts.push({x:r.x,y:r.y,vx:Math.cos(a)*v-Math.abs(r.vx)*.4,vy:Math.sin(a)*v,t:.32+Math.random()*.44,max:.76,c:i%3?P.accent:"#ffffff",s:1.4+Math.random()*2.4}); }
    ST.parts.push({ring:true,x:r.x,y:r.y,r:r.r*.55,t:.3,max:.3,c:P.accent});
  }
  function cardSize(){
    const rect=cv2.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
    const w=Math.max(1,Math.round(rect.width)),h=Math.max(1,Math.round(rect.height));
    if(ST.w!==w||ST.h!==h||ST.dpr!==d){ ST.w=w; ST.h=h; ST.dpr=d; cv2.width=Math.round(w*d); cv2.height=Math.round(h*d); x.setTransform(d,0,0,d,0,0); }
  }
  function drawCard(){
    const P=cardPal(),w=ST.w,h=ST.h; if(w<12||h<12)return;
    x.fillStyle=P.bg1; x.fillRect(0,0,w,h);
    const sky=x.createLinearGradient(0,0,w,h); sky.addColorStop(0,rgba(P.alt,.2)); sky.addColorStop(.55,"rgba(7,10,24,0)"); sky.addColorStop(1,rgba(P.accent,.16));
    x.fillStyle=sky; x.fillRect(0,0,w,h);
    const gx=w*.72,gy=h*.5,gr2=x.createRadialGradient(gx,gy,0,gx,gy,w*.44);
    gr2.addColorStop(0,rgba(P.accent,.2)); gr2.addColorStop(.5,rgba(P.alt,.08)); gr2.addColorStop(1,rgba(P.accent,0));
    x.fillStyle=gr2; x.fillRect(0,0,w,h);
    // planet arc low right
    x.save(); x.globalAlpha=.55; const pr=w*.5;
    const pg=x.createRadialGradient(w*.9,h+pr*.55,pr*.1,w*.9,h+pr*.6,pr*.6);
    pg.addColorStop(0,rgba(P.alt,.32)); pg.addColorStop(.6,rgba(P.alt,.08)); pg.addColorStop(1,rgba(P.alt,0));
    x.fillStyle=pg; x.beginPath(); x.arc(w*.92,h+pr*.62,pr*.62,0,TAU); x.fill(); x.restore();
    for(const st of ST.stars){
      const sx=(((st.x-ST.t*(.008+st.z*.05))%1)+1)%1*w,sy=st.y*h,a=(.22+.78*st.z)*(.6+.4*Math.sin(ST.t*2+st.ph));
      x.fillStyle="rgba(225,232,255,"+a.toFixed(3)+")"; const sz=.7+st.z*1.8; x.fillRect(sx,sy,sz,sz*(1+st.z*2));
    }
    const big=w>=620,shipX=w*(big?.44:.55),shipY=h*(big?.72:.82)+Math.sin(ST.t*3.1)*1.2,sc=Math.min(1.05,h/205)*(big?1:.78);
    for(const r of ST.rocks){
      x.save(); x.translate(r.x,r.y); x.rotate(r.rot);
      const c1=mix(P.alt,P.accent,.35),c2=shade(c1,.5),pts=[];
      for(let i=0;i<9;i++){ const a=i/9*TAU,rr3=r.r*(.8+((i*7+r.seed)%4)*.075); pts.push([Math.cos(a)*rr3,Math.sin(a)*rr3]); }
      x.beginPath(); pts.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0],p[1])); x.closePath();
      const rg=x.createLinearGradient(-r.r,-r.r,r.r,r.r); rg.addColorStop(0,c1); rg.addColorStop(1,c2);
      x.fillStyle=rg; x.fill(); x.strokeStyle="rgba(255,255,255,.18)"; x.lineWidth=1; x.stroke();
      x.fillStyle="rgba(0,0,0,.24)"; x.beginPath(); x.arc(-r.r*.28,-r.r*.2,r.r*.2,0,TAU); x.fill(); x.beginPath(); x.arc(r.r*.3,r.r*.28,r.r*.14,0,TAU); x.fill();
      x.restore();
    }
    for(const b of ST.bolts){
      x.save(); x.globalCompositeOperation="lighter";
      x.strokeStyle=rgba(P.accent,.32); x.lineWidth=5; x.lineCap="round"; x.beginPath(); x.moveTo(b.px,b.py); x.lineTo(b.x,b.y); x.stroke();
      x.strokeStyle=rgba(P.accent,.95); x.lineWidth=1.8; x.beginPath(); x.moveTo(b.px,b.py); x.lineTo(b.x,b.y); x.stroke();
      x.fillStyle=rgba(P.accent,.9); x.shadowColor=P.accent; x.shadowBlur=10; x.beginPath(); x.arc(b.x,b.y,2.4,0,TAU); x.fill();
      x.restore();
    }
    // gunship
    x.save(); x.translate(shipX,shipY); x.scale(sc,sc); x.rotate(Math.PI/2+(ST.aim||0)*.32);
    const fg=x.createRadialGradient(0,20,1,0,24,26); fg.addColorStop(0,rgba(P.hot,.5)); fg.addColorStop(1,rgba(P.hot,0));
    x.fillStyle=fg; x.beginPath(); x.arc(0,24,26,0,TAU); x.fill();
    const fl=9+Math.sin(ST.t*38)*2.5+(ST.recoil||0)*4;
    x.fillStyle=rgba(P.hot,.95); x.beginPath(); x.moveTo(-5,15); x.lineTo(0,20+fl); x.lineTo(5,15); x.closePath(); x.fill();
    x.fillStyle="rgba(255,255,255,.9)"; x.beginPath(); x.moveTo(-2.5,15); x.lineTo(0,17+fl*.55); x.lineTo(2.5,15); x.closePath(); x.fill();
    const hull="#eef1ff",wing=mix(P.accent,"#ffffff",.25),glass=mix(P.accent,"#0a1024",.35);
    const pp=(pts,fill,stroke)=>{ x.beginPath(); pts.forEach((p,i)=>x[i?"lineTo":"moveTo"](p[0],p[1])); x.closePath(); x.fillStyle=fill; x.fill(); if(stroke){x.strokeStyle=stroke;x.lineWidth=1;x.stroke();} };
    pp([[-7,-7],[-27,15],[-7,12]],wing,"rgba(5,8,20,.55)"); pp([[7,-7],[27,15],[7,12]],wing,"rgba(5,8,20,.55)");
    pp([[0,-28],[8,-4],[6,14],[0,20],[-6,14],[-8,-4]],hull,"rgba(5,8,20,.6)");
    pp([[0,-17],[4,-5],[0,2],[-4,-5]],glass,"rgba(5,8,20,.5)");
    x.fillStyle=rgba(P.accent,.95); x.fillRect(-1,-25,2,10);
    x.fillStyle=rgba(P.hot,.95); x.beginPath(); x.arc(-25,14,1.7,0,TAU); x.fill(); x.beginPath(); x.arc(25,14,1.7,0,TAU); x.fill();
    x.restore();
    // debris + shock rings
    x.save(); x.globalCompositeOperation="lighter";
    for(const p of ST.parts){
      const k=clamp(p.t/p.max,0,1);
      if(p.ring){ x.globalAlpha=k; x.strokeStyle=p.c; x.lineWidth=2; x.beginPath(); x.arc(p.x,p.y,p.r+(1-k)*26,0,TAU); x.stroke(); }
      else { x.globalAlpha=Math.min(1,k*1.6); x.fillStyle=p.c; x.beginPath(); x.arc(p.x,p.y,p.s*(.4+k*.6),0,TAU); x.fill(); }
    }
    x.restore(); x.globalAlpha=1;
    if(ST.flash>0){ x.fillStyle=rgba(P.accent,ST.flash*.16); x.fillRect(0,0,w,h); }
  }
  function stepCard(dt){
    ST.t+=dt;
    for(let i=ST.rocks.length-1;i>=0;i--){
      const r=ST.rocks[i]; r.x+=r.vx*dt; r.y+=r.vy*dt; r.rot+=r.vr*dt;
      if(r.y<r.r*.9||r.y>ST.h-r.r*.9)r.vy*=-1;
      if(r.x<ST.w*(ST.w>=620?.37:.44)-r.r||r.x<-r.r-40){ ST.rocks.splice(i,1); ST.spawn=Math.min(ST.spawn,.5); }
    }
    const big=ST.w>=620,shipX=ST.w*(big?.44:.55),shipY=ST.h*(big?.72:.82);
    ST.spawn-=dt;
    if(ST.w>12&&ST.spawn<=0&&ST.rocks.length<(big?3:2)){ spawnRock(false); ST.spawn=.9+Math.random()*1.1; }
    let tgt=null,bestD=1e9;
    for(const r of ST.rocks){ if(r.x>shipX+34&&r.x<ST.w+24&&r.y>ST.h*.06&&r.y<ST.h*.94){ const d=r.x-shipX; if(d<bestD){bestD=d;tgt=r;} } }
    const wantAim=tgt?Math.atan2(tgt.y-shipY,tgt.x-shipX):0;
    ST.aim=lerp(ST.aim||0,wantAim,1-Math.pow(.0008,dt));
    ST.recoil=Math.max(0,(ST.recoil||0)-dt*6);
    ST.fire-=dt;
    if(ST.fire<=0&&tgt&&ST.w>12){
      ST.fire=.32+Math.random()*.26;
      const sc=Math.min(1.05,ST.h/205)*(big?1:.78),a=ST.aim+(Math.random()-.5)*.05;
      const sx2=shipX+Math.cos(a)*26*sc,sy2=shipY+Math.sin(a)*26*sc+Math.sin(ST.t*3.1)*1.2;
      ST.bolts.push({x:sx2,y:sy2,px:sx2,py:sy2,a,target:tgt,sp:640,life:.9});
      ST.recoil=1;
    }
    for(let i=ST.bolts.length-1;i>=0;i--){
      const b=ST.bolts[i]; b.px=b.x; b.py=b.y; b.life-=dt;
      if(b.target&&ST.rocks.includes(b.target)){
        const dx=b.target.x-b.x,dy=b.target.y-b.y,d=Math.hypot(dx,dy)||1;
        b.a=Math.atan2(dy,dx);
        if(d<Math.max(18,b.target.r*.9)){ const r=b.target; ST.rocks.splice(ST.rocks.indexOf(r),1); explode(r,cardPal()); ST.bolts.splice(i,1); ST.spawn=Math.min(ST.spawn,.18); ST.recoil=1; continue; }
      }
      b.x+=Math.cos(b.a)*b.sp*dt; b.y+=Math.sin(b.a)*b.sp*dt;
      if(b.life<=0||b.x>ST.w+50||b.y<-30||b.y>ST.h+30)ST.bolts.splice(i,1);
    }
    for(let i=ST.parts.length-1;i>=0;i--){ const p=ST.parts[i]; p.t-=dt; if(p.t<=0){ST.parts.splice(i,1);continue;} if(!p.ring){ const k=Math.pow(.22,dt); p.vx*=k; p.vy*=k; p.x+=p.vx*dt; p.y+=p.vy*dt; } }
    ST.flash=Math.max(0,ST.flash-dt*2.4);
  }
  function frame(now){
    if(!cv2.isConnected||document.body.dataset.screen!=="fighthome"){cardRaf=0;return;}
    cardSize();
    if(!calm()){
      const dt=Math.min(.05,Math.max(.001,(now-ST.last)/1000)); ST.last=now;
      stepCard(dt); drawCard();
      cardRaf=requestAnimationFrame(frame);
    }else{ drawCard(); cardRaf=0; }
  }
  cardSize();
  if(ST.w>12){ spawnRock(true); spawnRock(true); ST.rocks.forEach((r,i)=>{ r.x=ST.w*(i?.78:.6); }); }
  drawCard();
  if(!calm()){ ST.last=performance.now(); cardRaf=requestAnimationFrame(frame); }
}
window.mountLastOrbitCard=mountLastOrbitCard;

const cardCss=document.createElement("style");
cardCss.textContent=`
body[data-theme] .fight-mode-card.endless{grid-column:1/-1;min-height:198px;justify-content:flex-end;gap:6px;padding:24px 26px 20px;border-color:color-mix(in srgb,var(--violet) 55%,var(--line));background:#070a18;color:#fff;overflow:hidden;isolation:isolate}
body[data-theme] .fight-mode-card.endless::before{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(90deg,rgba(5,7,18,.94) 0%,rgba(5,7,18,.84) 27%,rgba(5,7,18,.36) 52%,rgba(5,7,18,0) 76%),linear-gradient(0deg,rgba(5,7,18,.55),transparent 55%)}
body[data-theme] .fight-mode-card.endless>.lo-card-cv{position:absolute;inset:0;z-index:0;width:100%;height:100%;display:block;pointer-events:none}
body[data-theme] .fight-mode-card.endless>*:not(.lo-card-cv){position:relative;z-index:2}
body[data-theme] .fight-mode-card.endless strong{color:#fff;font-size:clamp(2.1rem,4.2vw,3rem);letter-spacing:-.03em;text-shadow:0 4px 26px rgba(0,0,0,.6)}
body[data-theme] .fight-mode-card.endless .fm-meta{color:rgba(232,238,255,.82);width:auto;margin-top:4px;display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(6,10,24,.6)}
body[data-theme] .fight-mode-card.endless .fm-meta::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--p);box-shadow:0 0 10px var(--p)}
body[data-theme] .fight-mode-card.endless .fm-ico{color:#fff;background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.26)}
body[data-theme] .fight-mode-card.endless:hover{transform:translateY(-3px);border-color:var(--p);box-shadow:0 24px 48px -26px color-mix(in srgb,var(--p) 85%,transparent),0 0 0 1px color-mix(in srgb,var(--p) 40%,transparent)}
body[data-theme] .fight-mode-card.endless:hover .fm-ico{background:rgba(255,255,255,.18)}
@media(min-width:761px){
  body[data-theme] .fight-mode-card.survival{grid-column:1/-1;min-height:76px;flex-direction:row;align-items:center;justify-content:flex-start;gap:14px;padding:14px 24px}
  body[data-theme] .fight-mode-card.survival strong{font-size:1.42rem}
}
@media(max-width:760px){
  body[data-theme] .fight-mode-card.endless{min-height:210px;padding:18px 18px 16px}
  body[data-theme] .fight-mode-card.endless::before{background:linear-gradient(180deg,rgba(5,7,18,.9) 0%,rgba(5,7,18,.7) 46%,rgba(5,7,18,.2) 100%)}
}
`;
document.head.appendChild(cardCss);
})();
