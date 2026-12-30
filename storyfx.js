/* Story Mode art pass: animated pixel map, hero on the trail, versus intro. */
(()=>{
const calm=()=> (typeof appSettings!=="undefined"&&appSettings.reducedMotion)||(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const R=[
 {sky:["#5fb4ea","#82c6ee","#a9daf3","#d6f0f8"],sun:"#ffe9a0",far:"#9cc9dd",mid:"#63b08f",ground:"#3f8f6a",top:"#a6de7c"},
 {sky:["#3a1d33","#6e2d35","#a94b36","#e08a45"],sun:"#ffc37a",far:"#6a2f36",mid:"#44202a",ground:"#2c151c",top:"#d0673a"},
 {sky:["#121436","#22245a","#3c3584","#6e55ad"],sun:"#eef0ff",far:"#4a3d8c",mid:"#2e2763",ground:"#1c1842",top:"#9f8cf0"},
 {sky:["#0f0716","#23102b","#46183a","#7d2645"],sun:"#ff5a6e",far:"#3a1531",mid:"#220d22",ground:"#140815",top:"#c23c5c"}];
const hash=n=>{const v=Math.sin(n*91.7)*4375.5;return v-Math.floor(v);};
function paint(X,H,t){
  const q=(x,y,w,h,c)=>{X.fillStyle=c;X.fillRect(x|0,y|0,Math.ceil(w),Math.ceil(h));};
  const disc=(x,y,r,c)=>{for(let j=-r;j<=r;j++){const w=Math.sqrt(r*r-j*j)|0;q(x-w,y+j,w*2+1,1,c);}};
  const gy=H*.64|0;
  R.forEach((r,i)=>{
    const o=i*150;X.save();X.beginPath();X.rect(o,0,150,H);X.clip();
    r.sky.forEach((c,k)=>{const y=k*gy/4|0;q(o,y,150,gy/4+1,c);if(k)for(let x=0;x<150;x+=2)q(o+x,y-1,1,1,c);});
    if(i>1)for(let k=0;k<24;k++)if(Math.sin(t*2+k*3)>-.6)q(o+hash(k+i)*150,hash(k*7+i)*gy*.6,1,1,"#fff");
    disc(o+112,H*.2|0,9,r.sun);if(i>1)disc(o+108,H*.19|0,7,r.sky[0]);
    if(i<2)for(let k=0;k<3;k++){const x=o+((k*61+t*(i?2:3+k))%190)-30,y=H*(.1+k*.08),c=i?"#8a4a48":"#fff";q(x,y,26,4,c);q(x+5,y-3,13,3,c);}
    for(let x=0;x<150;x+=2){const a=Math.abs(((x+i*23)%56)-28);q(o+x,gy-34+a,2,34,r.far);if(i===0&&a<5)q(o+x,gy-34+a,2,4,"#fff");
      q(o+x,gy-12+Math.sin((x+i*40)/13)*5,2,18,r.mid);}
    if(i===0){
      for(const x of [14,34,126,140]){const s=Math.sin(t*1.5+x)>.3?1:0;q(o+x,gy-14,3,16,"#6b4128");disc(o+x+1+s,gy-18,7,"#27784f");disc(o+x-1+s,gy-20,4,"#4bbd75");}
      for(let y=0;y<22;y++)q(o+78-(y/6|0),gy-22+y,8+(y/3|0),1,"#f1e6cf");q(o+80,gy-8,4,8,"#80522f");
      for(let k=0;k<4;k++){const a=t*.9+k*1.571;for(let d=2;d<15;d++)q(o+82+Math.cos(a)*d,gy-22+Math.sin(a)*d,2,2,d>5?"#fff":"#8a5a3c");}
    }else if(i===1){
      for(const [x,h] of [[30,40],[46,30],[118,46]]){q(o+x,gy-h,9,h,"#5b2b2c");q(o+x-1,gy-h,11,3,"#2c151c");
        for(let k=0;k<4;k++){const p=(t*.35+k/4+x)%1;disc(o+x+4+p*14|0,gy-h-4-p*26|0,2+p*3|0,`rgba(200,170,170,${.5-p*.5})`);}}
      q(o+62,gy-15,40,17,"#3a1a22");for(let k=0;k<4;k++)q(o+66+k*9,gy-9,4,5,Math.sin(t*5+k)>0?"#ffd27a":"#ff9b45");
    }else if(i===2){
      for(const [x,h] of [[24,34],[74,54],[132,28]]){q(o+x,gy-h,8,h,"#5a4aa8");for(let k=0;k<8;k++)q(o+x+k/2,gy-h-8+k,8-k,1,"#b9a8ff");q(o+x+3,gy-h+8,2,5,"#8ff0ff");}
      for(let k=0;k<3;k++){const x=o+48+k*36,y=gy-40+Math.sin(t*1.6+k*2)*4;for(let d=-5;d<6;d++)q(x-(5-Math.abs(d))/2,y+d,6-Math.abs(d),1,"#8ff0ff");}
    }else{
      q(o+54,gy-34,44,36,"#190a1c");for(const x of [46,70,94]){q(o+x,gy-48,12,50,"#190a1c");for(let k=0;k<3;k++)q(o+x+k*5,gy-52,2,4,"#190a1c");q(o+x+5,gy-40,2,5,"#ff8a5c");}
    }
    q(o,gy,150,H-gy,r.ground);q(o,gy,150,2,r.top);
    for(let y=gy+6;y<H;y+=7)for(let x=(y%14?0:6);x<150;x+=12)q(o+x,y,6,1,"rgba(255,255,255,.09)");
    for(let k=0;k<22;k++){const x=o+hash(k+i*40)*146,y=gy+10+hash(k*3+i)*(H-gy-14);
      q(x,y,5,2,"rgba(0,0,0,.3)");q(x+1,y-2,1,2,r.top);q(x+3,y-3,1,3,r.top);if(k%4===0)q(x+1,y-3,1,1,["#ffd1e0","#ffb05c","#8ff0ff","#ff5a6e"][i]);}
    if(i)for(let k=0;k<14;k++){const p=(t*(.07+hash(k)*.08)+hash(k+30))%1;q(o+hash(k+i)*150+Math.sin(t+k)*3,H-p*H*.8,1,1,i===2?"#bfefff":"#ffb05c");}
    if(i)for(let y=0;y<H;y+=2)q(o+(y%4?0:1),y,1,1,R[i-1].ground);
    X.restore();
  });
}
let from=null;
const map=renderStoryMap;
renderStoryMap=function(){
  map();
  const w=document.getElementById("storyWorld");if(!w)return;
  const cv=document.createElement("canvas");cv.className="sfx-map";w.prepend(cv);
  const X=cv.getContext("2d");
  const hero=document.createElement("canvas");hero.width=hero.height=130;hero.className="sfx-hero";w.appendChild(hero);
  const to=storyNodeXY(state.storySelected),a=from||to;
  const put=p=>{hero.style.left=p[0]/24+"%";hero.style.top=p[1]/6+"%";};
  put(a);from=to;
  requestAnimationFrame(()=>requestAnimationFrame(()=>put(to)));
  let last=0;
  const tick=now=>{
    if(!cv.isConnected||state.screen!=="storymap")return;
    if(now-last>60){last=now;
      const H=Math.max(90,cv.clientHeight/4|0);if(cv.height!==H){cv.width=600;cv.height=H;}
      const still=calm();paint(X,H,still?0:now/1000);fxPreview(hero,null,still?0:now);}
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
const start=startStoryLevel;
let busy=false;
startStoryLevel=function(id){
  const lv=storyLevelById(id);
  if(busy||!lv||lv.id>storyProgress.unlocked)return;
  if(calm())return start(id);
  busy=true;
  const o=document.createElement("div");o.className="sfx-vs";o.style.setProperty("--acc",lv.regionInfo.accent);
  o.innerHTML=`<p>${esc(lv.regionInfo.name)}: ${esc(lv.name)}</p><figure><canvas width="300" height="300"></canvas><figcaption>You</figcaption></figure><b>VS</b><figure><canvas width="300" height="300"></canvas><figcaption>${esc(lv.fighter.name)}</figcaption></figure>`;
  document.body.appendChild(o);
  const [me,foe]=o.querySelectorAll("canvas"),screen=state.screen;
  const tick=now=>{if(!o.isConnected)return;fxPreview(me,null,now);fxPreviewPalette(foe,FXL[CAMP_LOOKS[lv.idx]||0]||FXL[0],now);requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
  const go=()=>{if(!busy)return;busy=false;clearTimeout(timer);removeEventListener("keydown",key,true);o.remove();if(state.screen===screen)start(id);};
  const key=e=>{e.preventDefault();e.stopPropagation();if(!e.repeat&&(e.key==="Enter"||e.key===" "||e.key==="Escape"))go();};
  addEventListener("keydown",key,true);o.onclick=go;sndSwing(true);
  const timer=setTimeout(go,1900);
};
const css=document.createElement("style");
css.textContent=`.story-band{background:none!important}.story-band .band-sky,.story-band .band-mid,.story-band .band-air,.story-band-shade{display:none}
.sfx-map{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.story-band-label{background:#14122bdd;border:2px solid #fff3;padding:8px 12px;box-shadow:4px 4px 0 #0006}
.story-node .node-core,.story-node.boss .node-core,.story-node .node-ring{border-radius:0!important}.story-node .node-core{border-width:3px;box-shadow:0 5px 0 #0008}
.story-node .node-label{background:#14122bdd;padding:3px 7px}
.story-trail path{stroke-linecap:butt!important}.story-trail .trail-base{stroke:#fff9;stroke-dasharray:8 10}
.story-trail .trail-open{stroke-dasharray:14 6;animation:sfxm 1s linear infinite}@keyframes sfxm{to{stroke-dashoffset:-20}}
.sfx-hero{position:absolute;z-index:6;width:110px;height:110px;transform:translate(-50%,-112%);pointer-events:none;transition:left .7s ease-in-out,top .7s ease-in-out}
.story-detail{border-radius:6px}.story-viewport{border-radius:6px}
.sfx-vs{position:fixed;inset:0;z-index:999;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;align-items:center;gap:4vw;background:#0c0a1f;color:#fff;font-family:var(--mono);cursor:pointer}
.sfx-vs p{width:100%;text-align:center;font-size:1.1rem;color:#b9b4e0}.sfx-vs figure{margin:0;text-align:center;border-bottom:6px solid var(--acc);animation:sfxl .35s steps(6) both}
.sfx-vs figure:last-child{animation-name:sfxr}.sfx-vs canvas{width:min(300px,36vw)}.sfx-vs figcaption{font-size:1.5rem;font-weight:700;padding:8px}
.sfx-vs b{font-size:4rem;color:#ffe27a;text-shadow:5px 5px 0 #c23c5c;animation:sfxp .3s .35s steps(4) both}
@keyframes sfxl{from{transform:translateX(-60vw)}}@keyframes sfxr{from{transform:translateX(60vw)}}@keyframes sfxp{from{transform:scale(3);opacity:0}}
body.reduce-motion .sfx-hero{transition:none!important}body.reduce-motion .story-trail .trail-open{animation:none!important}
@media(prefers-reduced-motion:reduce){.sfx-hero{transition:none!important}.story-trail .trail-open{animation:none!important}}`;
document.head.appendChild(css);
})();
