/* Last Orbit: replaces the old Endless mode. Stat keys stay "endless*" so saves carry over. */
(()=>{
const W={2:"ax ox up go",
3:"arc bay cog dim elf fog gas hex ion jet key low max net orb pod ray sun tug urn vex wax yaw zap",
5:"amber blaze comet drift ember flare ghost haven ivory joker karma lunar metal nerve orbit pulse quark raven solar titan ultra vapor watch xenon yield zenith",
8:"asteroid backbone corridor daybreak eclipse fragment gravity horizon infinite junction keystone lanterns meteoric nebulous overload particle quantum redshift skylight telemetry umbrella velocity wormhole yearning zeppelin"};
/* r: size, t: seconds to reach the ship at wave 1, len: word length, n: words to destroy */
const K={rock:{r:30,t:13,len:5,n:1,pts:10,c:"#8d7f9e"},
 dart:{r:19,t:7.5,len:3,n:1,pts:15,c:"#ff6b6b"},
 hauler:{r:42,t:18,len:5,n:2,pts:30,c:"#6fa8a0"},
 splitter:{r:34,t:14,len:5,n:1,pts:20,c:"#b57be0"},
 shard:{r:15,t:7,len:2,n:1,pts:8,c:"#b57be0"},
 mine:{r:27,t:17,len:8,n:1,pts:35,c:"#e0a84a"},
 comet:{r:21,t:9,len:8,n:1,pts:100,c:"#ffe27a"},
 warden:{r:78,t:42,len:8,n:4,pts:250,c:"#d9536f"}};
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const stars=Array.from({length:150},()=>({x:Math.random(),y:Math.random(),z:Math.random()}));
let s,cv,g,raf=0,last=0;
const rnd=a=>a[Math.random()*a.length|0];
const mult=()=>Math.min(5,1+(s.combo/5|0));
const best=()=>profile.stats.endlessHardBestScore||0;

/* No two threats share a first letter, so the first key always picks one target. */
function word(len){
  const used=new Set(s.enemies.map(e=>e.word[0]));
  const free=l=>W[l].split(" ").filter(w=>!used.has(w[0]));
  for(const l of [len,5,3,8,2]){const f=free(l);if(f.length)return rnd(f);}
  return null;
}
function add(type,x,y=type==="warden"?.2:.09){
  const k=K[type],w=word(k.len);if(!w)return false;
  const e={type,k,word:w,left:k.n,x:x??.1+Math.random()*.8,y,p:0,age:Math.random()*6,dir:Math.random()<.5?1:-1,boost:1,clean:true,flash:0};
  e.x0=e.x;e.y0=y;
  if(type==="comet"){e.x0=e.dir>0?-.05:1.05;e.y0=.2;}
  s.enemies.push(e);return true;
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
  s.queue=q;s.wait=2.4;s.slip=false;
  const intro={1:"Type a word’s first letter to lock on",2:"Darts are fast",3:"Haulers carry two words",4:"Splitters break in two",6:"Mines lunge if you mistype them"};
  banner(n%5===0?"Warden inbound":"Wave "+n,intro[n]||"");
}
function banner(a,b){s.banner={a,b,t:2.4};}
function burst(x,y,c,n){for(let i=0;i<(calm?n/4:n);i++){const a=Math.random()*7,v=40+Math.random()*220;s.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c,t:.3+Math.random()*.4});}}

function hitShip(e){
  s.lives--;s.combo=0;s.slip=true;s.shake=.4;
  burst(cv.W/2,cv.H-60,"#ff6b6b",40);noiseBurst(.3,.25,"lowpass",380);
  if(s.target===e){s.target=null;s.typed="";}
  if(s.lives<=0)finish();
}
function kill(e,byPulse){
  s.enemies.splice(s.enemies.indexOf(e),1);
  if(s.target===e){s.target=null;s.typed="";}
  const big=e.k.r>32;
  burst(e.sx,e.sy,e.k.c,big?60:24);s.rings.push({x:e.sx,y:e.sy,r:e.k.r,c:e.k.c,t:.35});
  const pts=Math.round(e.k.pts*mult()*(e.type==="comet"&&!e.clean?.25:1));
  s.score+=pts;s.kills++;s.fx.push({x:e.sx,y:e.sy,vx:0,vy:-40,t:.8,text:"+"+pts,c:"#ffe27a"});
  if(!byPulse)s.charge=Math.min(12,s.charge+(e.clean?1:0));
  if(big)s.shake=.2;sndHit(big);
  if(e.type==="splitter")for(const d of [-.08,.08]){add("shard",Math.min(.94,Math.max(.06,e.x+d)),Math.min(.55,e.y));}
  if(e.type==="warden"){
    s.bosses++;profile.stats.bossesDefeated=(profile.stats.bossesDefeated||0)+1;
    s.diamonds+=awardDiamonds(1);s.lives=Math.min(3,s.lives+1);banner("Warden destroyed","Shield restored");
  }
}
function key(ch){
  if(!s||state.screen!=="endless")return;
  if(ch==="Backspace"){s.target=null;s.typed="";return;}
  if(ch===" "){
    if(s.charge<12)return;
    s.charge=0;s.rings.push({x:cv.W/2,y:cv.H-60,r:40,c:"#7ee7ff",t:.7,grow:cv.H*2});sndSpecial();
    for(const e of [...s.enemies]){if(e.type==="warden"){e.p=Math.max(0,e.p-.25);}else kill(e,true);}
    return;
  }
  ch=ch.toLowerCase();if(!/[a-z]/.test(ch))return;
  let t=s.target;
  if(!t)t=s.enemies.find(e=>e.word[0]===ch&&e.sy>0);
  if(t&&t.word[s.typed.length]===ch){
    s.target=t;s.typed+=ch;s.correct++;s.combo++;s.bestCombo=Math.max(s.bestCombo,s.combo);t.flash=.09;
    s.shots.push({x:t.sx,y:t.sy,t:.09});sndKey();
    if(s.typed===t.word){
      if(--t.left>0){
        s.typed="";s.target=null;t.p=Math.max(0,t.p-.07);burst(t.sx,t.sy,"#cfe",20);sndBlock();
        const old=t.word;t.word="";t.word=word(t.k.len)||old;
        if(t.type==="warden")add("dart",t.x+(t.x>.5?-.2:.2),.12);
      }else kill(t);
    }
  }else{
    s.mistakes++;s.combo=0;s.slip=true;s.err=.2;sndBad();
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
    if(!s.slip){const b=s.wave*50;s.score+=b;nextWave();s.banner.b="Flawless wave, +"+b;}else nextWave();
  }
  const speed=1+Math.min(.9,(s.wave-1)*.055);
  for(const e of [...s.enemies]){
    e.age+=dt;e.flash-=dt;e.p+=dt*speed*e.boost/e.k.t;
    if(e.type==="comet"){e.x=e.x0+e.dir*e.p*1.1;e.y=e.y0+e.p*.25;
      if(e.p>=1){s.enemies.splice(s.enemies.indexOf(e),1);if(s.target===e){s.target=null;s.typed="";}}}
    else{
      const q=e.p*e.p*.45+e.p*.55;
      e.x=e.x0+(.5-e.x0)*q*q+(e.type==="dart"?Math.sin(e.age*3)*.04*(1-e.p):0);
      e.y=e.y0+(.86-e.y0)*e.p;
      if(e.p>=1){s.enemies.splice(s.enemies.indexOf(e),1);hitShip(e);if(!s.active)return;}
    }
  }
  for(const f of s.fx){f.t-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;}
  for(const a of [s.shots,s.rings])for(const f of a)f.t-=dt;
  s.fx=s.fx.filter(f=>f.t>0);s.shots=s.shots.filter(f=>f.t>0);s.rings=s.rings.filter(f=>f.t>0);
  s.shake-=dt;s.err-=dt;s.banner.t-=dt;
}
function poly(pts,fill){g.beginPath();pts.forEach((p,i)=>g[i?"lineTo":"moveTo"](p[0],p[1]));g.closePath();g.fillStyle=fill;g.fill();}
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();};
function body(e,r){
  const c=e.flash>0?"#fff":e.k.c;
  if(e.type==="dart")poly([[0,r*1.3],[-r,-r],[0,-r*.4],[r,-r]],c);
  else if(e.type==="hauler"){poly([[-r,-r*.6],[r,-r*.6],[r*.8,r*.6],[-r*.8,r*.6]],c);g.fillStyle="#29434a";for(const i of [-.6,-.05,.5])g.fillRect(i*r,-r*.45,r*.25,r*.9);if(e.left<2)poly([[-r,-r*.6],[-r*.2,0],[-r*.8,r*.6]],"#120d24");}
  else if(e.type==="mine"){for(let i=0;i<8;i++){const a=i*.785+e.age;poly([[Math.cos(a)*r*1.4,Math.sin(a)*r*1.4],[Math.cos(a+.3)*r*.8,Math.sin(a+.3)*r*.8],[Math.cos(a-.3)*r*.8,Math.sin(a-.3)*r*.8]],c);}disc(0,0,r*.85,c);disc(0,0,r*.3,Math.sin(e.age*6*e.boost)>0?"#ff3b3b":"#531");}
  else if(e.type==="warden"){poly([[-r*1.4,-r*.3],[-r*.4,-r*.6],[r*.4,-r*.6],[r*1.4,-r*.3],[r*.5,r*.2],[0,r*.8],[-r*.5,r*.2]],c);disc(0,-r*.1,r*.24,"#ffd1a1");for(let i=0;i<4;i++)disc((i-1.5)*r*.25,-r*.75,4,i<e.left?"#ffd1a1":"#4a2433");}
  else if(e.type==="comet"){poly([[-e.dir*r*5,-r],[0,-r*.8],[0,r*.8]],"rgba(255,226,122,.28)");disc(0,0,r,c);}
  else{
    g.rotate(e.age*.4*e.dir);
    poly(Array.from({length:9},(_,i)=>{const a=i*.698,m=r*(.82+((i*7)%4)*.09);return[Math.cos(a)*m,Math.sin(a)*m];}),c);
    disc(-r*.3,-r*.2,r*.22,"rgba(0,0,0,.28)");disc(r*.3,r*.3,r*.14,"rgba(0,0,0,.28)");
    if(e.type==="splitter"){g.strokeStyle="#f3d6ff";g.lineWidth=2;g.beginPath();g.moveTo(-r*.1,-r);g.lineTo(r*.15,-r*.2);g.lineTo(-r*.15,r*.3);g.lineTo(r*.05,r);g.stroke();}
  }
}
function text(t,x,y,size,c,align="center"){g.font=`700 ${size}px ui-monospace,Menlo,Consolas,monospace`;g.textAlign=align;g.textBaseline="middle";g.fillStyle=c;g.fillText(t,x,y);}
function draw(){
  const d=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  if(cv.W!==w||cv.H!==h){cv.width=w*d;cv.height=h*d;cv.W=w;cv.H=h;}
  g.setTransform(d,0,0,d,0,0);g.fillStyle="#0c0a1f";g.fillRect(0,0,w,h);
  for(const t of stars){g.fillStyle=`rgba(220,225,255,${.2+t.z*.6})`;g.fillRect(t.x*w,((t.y+(calm?0:s.time*.004*(1+t.z*4)))%1)*h,1+t.z,1+t.z);}
  disc(w*.82,h*.2,Math.min(w,h)*.09,"#34285c");disc(w*.82-8,h*.2-8,Math.min(w,h)*.075,"#46357a");
  disc(w*.5,h+w*1.42,w*1.5,"#3e78b5");disc(w*.5,h+w*1.44,w*1.5,"#12213f");
  g.save();
  if(s.shake>0&&!calm)g.translate((Math.random()-.5)*14*s.shake*2,(Math.random()-.5)*14*s.shake*2);
  const sx=w/2,sy=h-60,scale=Math.min(1,w/800+.25);
  for(const e of s.enemies){
    e.sx=e.x*w;e.sy=e.y*h;
    g.save();g.translate(e.sx,e.sy);const z=(.55+.45*Math.min(1,Math.max(0,e.p)))*scale;g.scale(z,z);body(e,e.k.r);g.restore();
  }
  for(const f of s.shots){g.strokeStyle="#7ee7ff";g.lineWidth=3;g.beginPath();g.moveTo(sx,sy-30);g.lineTo(f.x,f.y);g.stroke();}
  g.save();g.translate(sx,sy);
  if(s.target)g.rotate(Math.atan2(s.target.sx-sx,sy-s.target.sy)*.6);
  poly([[-7,18],[0,30+Math.random()*(calm?0:12)],[7,18]],"#ffb45c");
  poly([[0,-34],[9,-6],[34,18],[9,14],[0,22],[-9,14],[-34,18],[-9,-6]],"#d7dcf2");
  poly([[0,-18],[5,0],[-5,0]],"#2c6f95");poly([[9,-6],[34,18],[9,14]],"#9aa3c7");g.restore();
  for(const r of s.rings){g.strokeStyle=r.c;g.globalAlpha=Math.min(1,r.t*3);g.lineWidth=3;g.beginPath();g.arc(r.x,r.y,r.r+(1-r.t/(r.grow?.7:.35))*(r.grow||60),0,7);g.stroke();}
  g.globalAlpha=1;
  for(const f of s.fx){g.globalAlpha=Math.min(1,f.t*3);if(f.text)text(f.text,f.x,f.y,18,f.c);else{g.fillStyle=f.c;g.fillRect(f.x,f.y,3,3);}}
  g.globalAlpha=1;
  /* Words go on top of everything; the locked one is drawn last. */
  for(const e of [...s.enemies].sort((a,b)=>(a===s.target)-(b===s.target))){
    const on=e===s.target,done=on?s.typed:"",rest=e.word.slice(done.length);
    g.font="700 19px ui-monospace,Menlo,Consolas,monospace";
    const tw=g.measureText(e.word).width,x=Math.min(w-tw/2-10,Math.max(tw/2+10,e.sx)),y=e.sy+e.k.r*scale+16;
    g.fillStyle="rgba(8,6,20,.9)";g.fillRect(x-tw/2-7,y-13,tw+14,26);
    if(on){g.strokeStyle=s.err>0?"#ff6b6b":"#7ee7ff";g.lineWidth=2;g.strokeRect(x-tw/2-7,y-13,tw+14,26);}
    text(done,x-tw/2,y,19,"#7ee7ff","left");text(rest,x-tw/2+g.measureText(done).width,y,19,e.type==="comet"?"#ffe27a":"#fff","left");
  }
  g.restore();
  text(String(s.score),16,24,24,"#fff","left");text("Best "+Math.max(best(),s.score),16,48,12,"#9d98c4","left");
  text("Wave "+s.wave,w/2,22,15,"#fff");text(s.kills+" destroyed",w/2,42,12,"#9d98c4");
  if(mult()>1)text("×"+mult()+"  "+s.combo+" streak",16,70,14,"#ffe27a","left");
  for(let i=0;i<3;i++){g.fillStyle=i<s.lives?"#7ee7ff":"#332e55";g.fillRect(16+i*30,h-24,24,8);}
  g.fillStyle="#332e55";g.fillRect(w-136,h-24,120,8);g.fillStyle="#ffb45c";g.fillRect(w-136,h-24,s.charge*10,8);
  text(s.charge<12?"Pulse charging":"Press space",w-16,h-38,12,s.charge<12?"#9d98c4":"#ffb45c","right");
  if(s.banner.t>0){text(s.banner.a,w/2,h*.4,30,"#fff");text(s.banner.b,w/2,h*.4+32,14,"#b9b4e0");}
}
function loop(now){
  if(!s||!s.active||state.screen!=="endless"||!cv.isConnected){raf=0;return;}
  step(Math.min(.05,(now-last)/1000));last=now;
  if(s.active){draw();raf=requestAnimationFrame(loop);}else raf=0;
}
function mount(){
  app.innerHTML=`<section class="lo"><canvas aria-label="Last Orbit play field"></canvas><input id="loIn" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type to fire"><button class="lo-p">Pause</button></section>`;
  cv=app.querySelector(".lo canvas");g=cv.getContext("2d");
  const i=app.querySelector("#loIn");
  i.oninput=()=>{for(const c of i.value)key(c);i.value="";};
  i.onkeydown=e=>{if(e.key==="Backspace"){e.preventDefault();key("Backspace");}};
  cv.onclick=()=>i.focus();
  app.querySelector(".lo-p").onclick=()=>pauseEndless();
  draw();
}
function run(){mount();app.querySelector("#loIn").focus();cancelAnimationFrame(raf);last=performance.now();raf=requestAnimationFrame(loop);}

startEndlessMode=function(){
  cancelAnimationFrame(raf);
  s=endlessState={active:true,score:0,wave:0,lives:3,combo:0,bestCombo:0,kills:0,correct:0,mistakes:0,bosses:0,diamonds:0,charge:0,time:0,spawn:0,enemies:[],fx:[],shots:[],rings:[],target:null,typed:"",shake:0,err:0,timerId:null};
  nextWave();state.screen="endless";render();
};
renderEndless=()=>run();
pauseEndless=function(){if(state.screen!=="endless")return;state.screen="endlesspause";render();};
resumeEndless=function(){state.screen="endless";render();};
restartEndless=()=>startEndlessMode();
leaveEndless=function(){cancelAnimationFrame(raf);s=endlessState=null;state.screen="start";render();};
function panel(html,actions){
  const box=document.createElement("div");box.className="lo-o";box.innerHTML="<div>"+html+"<nav></nav></div>";
  for(const [label,fn] of actions){const b=document.createElement("button");b.textContent=label;b.onclick=fn;box.querySelector("nav").appendChild(b);}
  app.querySelector(".lo").appendChild(box);box.querySelector("button").focus();
}
renderEndlessPause=function(){mount();panel("<h2>Paused</h2><p>Backspace drops a target lock.</p>",[["Resume",resumeEndless],["Restart",restartEndless],["Main menu",leaveEndless]]);};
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
  saveProfile();sndLose();state.screen="endlessresult";render();
}
renderEndlessResult=function(){
  mount();
  panel(`<h2>${s.record?"New best":"Ship lost"}</h2><big>${s.score}</big><p>Wave ${s.wave}, ${s.kills} destroyed<br>${s.wpm} WPM, ${s.acc}% accuracy<br>Best streak ${s.bestCombo}, +${s.coins} coins</p>`+xpAwardHTML()+achievementUnlockHTML(),[["Play again",restartEndless],["Main menu",leaveEndless]]);
};
document.addEventListener("visibilitychange",()=>{if(document.hidden&&s&&state.screen==="endless")pauseEndless();});
const css=document.createElement("style");
css.textContent=`.lo{position:relative;width:100%;height:100%;min-height:460px;border-radius:18px;overflow:hidden;background:#0c0a1f}
.lo canvas{display:block;width:100%;height:100%}#loIn{position:absolute;left:0;top:0;width:1px;height:1px;opacity:0}
.lo button{font:600 14px inherit;font-family:inherit;color:#fff;background:#2b2554;border:1px solid #625a9c;border-radius:8px;padding:8px 14px;cursor:pointer}
.lo button:focus-visible{outline:2px solid #7ee7ff}.lo-p{position:absolute;top:12px;right:12px}
.lo-o{position:absolute;inset:0;display:grid;place-items:center;overflow:auto;background:rgba(8,6,20,.82);color:#fff;text-align:center}
.lo-o h2{margin:0;color:#fff}.lo-o big{font-size:48px;font-weight:800}.lo-o nav{display:flex;gap:8px;justify-content:center;margin-top:16px}`;
document.head.appendChild(css);
})();
