/* Tidepool Dawn: original code-drawn cross-section of a rocky tide pool at sunrise, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), on=v=>v!==false&&v!=='false'&&v!==0;
  const hash=n=>{const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k);};
  const TAU=Math.PI*2, mod=(a,b)=>((a%b)+b)%b, mix=(a,b,t)=>a+(b-a)*t, mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), ease=t=>t*t*(3-2*t);
  let settings={speed:1,tide:1,life:1,tod:.45,caustics:true,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  const speed=()=>num('speed',1,0,2), tide=()=>num('tide',1,0,2), life=()=>num('life',1,0,2), tod=()=>num('tod',.45,0,1), caustics=()=>on(settings.caustics);
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):12, paused=preview, fps=30;
  let w=1,h=1,u=1,hor=1,ledge=1,surf0=1,floorY=1,amp=1,bg=null,fg=null,bgKey='',sky=null,glow=null;

  const css=(a,alpha=1)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${clamp(alpha,0,1).toFixed(3)})`;
  const WHITE=[255,255,255];
  // Sky keys for pre-dawn, sunrise and morning; the time-of-day setting blends between them.
  const KEYS=[
    {top:[30,36,88],mid:[118,82,138],hor:[255,148,118],sun:[255,136,88],sea:[40,58,108]},
    {top:[84,122,192],mid:[216,172,196],hor:[255,212,162],sun:[255,208,134],sea:[68,120,164]},
    {top:[104,174,230],mid:[192,224,240],hor:[255,242,214],sun:[255,250,228],sea:[56,158,192]}];
  const palette=v=>{const f=v*2, i=Math.min(1,Math.floor(f)), k=f-i, a=KEYS[i], b=KEYS[i+1], o={};for(const key in a)o[key]=mixc(a[key],b[key],k);return o;};

  // ---- fixed cast: the life setting shows the first N of each list so the pool stays stable ----
  const FISH=[
    {g:0,len:36,col:[168,200,218],stripe:[96,130,160],y:.4,s:.07,r:.22},{g:1,len:19,col:[255,172,70],stripe:[255,226,150],y:.3,s:.09,r:.16},
    {g:2,len:17,col:[122,214,204],stripe:[210,250,240],y:.55,s:.08,r:.2},{g:1,len:18,col:[255,172,70],stripe:[255,226,150],y:.3,s:.09,r:.16},
    {g:2,len:16,col:[122,214,204],stripe:[210,250,240],y:.55,s:.08,r:.2},{g:1,len:17,col:[255,172,70],stripe:[255,226,150],y:.3,s:.09,r:.16},
    {g:3,len:32,col:[236,196,120],stripe:[170,110,70],y:.62,s:.06,r:.26},{g:2,len:15,col:[122,214,204],stripe:[210,250,240],y:.55,s:.08,r:.2},
    {g:1,len:16,col:[255,172,70],stripe:[255,226,150],y:.3,s:.09,r:.16}].map((f,i)=>({...f,i,ph:hash(i*3.3+1)*TAU,ox:(i*7%5)*9+4,oy:((i*5)%7-3)*7}));
  const ANEMONES=[{x:.22,r:60,col:[240,100,150],tip:[255,200,220],h:62},{x:.37,r:0,col:[100,206,124],tip:[220,255,200],h:46},{x:.5,r:46,col:[255,152,64],tip:[255,230,170],h:56},
    {x:.64,r:0,col:[238,96,176],tip:[255,196,238],h:44},{x:.73,r:70,col:[96,206,206],tip:[210,255,250],h:64},{x:.84,r:0,col:[255,196,70],tip:[255,244,190],h:40}];
  const STARS=[{x:.3,c:[244,126,60],R:30},{x:.57,c:[214,70,92],R:26},{x:.79,c:[226,150,90],R:24},{x:.15,c:[170,90,170],R:22},{x:.44,c:[240,176,70],R:20},{x:.68,c:[220,90,70],R:18}];
  const URCHINS=[{x:.28,R:18},{x:.61,R:15},{x:.88,R:16}];
  const KELP=[{x:.16,len:300},{x:.19,len:220},{x:.46,len:180},{x:.55,len:260},{x:.77,len:240},{x:.81,len:300},{x:.9,len:200}];
  const SHRIMP=[0,1,2,3,4].map(i=>({i,seed:i*5.7+2,y:.78+.1*hash(i*2.1),per:3.2+hash(i*8.8)*2.4}));
  const BUBBLES=Array.from({length:28},(_,i)=>({x:.2+hash(i*3.1)*.62,sp:20+hash(i*5.2)*26,ph:hash(i*7.7),r:1.6+hash(i*9.1)*3.2,wob:hash(i*1.3)*TAU}));
  const GULLS=[0,1,2].map(i=>({y:.06+.1*hash(i*4.4),sp:16+hash(i*6.1)*10,ph:hash(i*2.2),sc:.8+hash(i*8.3)*.5}));

  function layout(){
    u=w/h<1?h/1350:Math.min(h/1080,w/1500);
    hor=h*.33;ledge=h*.455;surf0=h*.56;floorY=h*.885;amp=24*u;
  }
  const sunPos=()=>[w*(w/h<1?.64:.7),mix(hor+14*u,h*.15,Math.pow(tod(),.8))];
  const tideAt=t=>Math.sin(t*TAU/72+.6)*tide();
  const surfBase=t=>surf0-tideAt(t)*amp;
  const surfaceY=(x,t)=>surfBase(t)+(Math.sin(x/u*.011+t*1.2)*2.4+Math.sin(x/u*.027-t*1.9)*1.3)*u*(.6+.2*tide());
  const floorAt=x=>floorY+Math.sin(x/u*.0045+1)*10*u+Math.sin(x/u*.014)*4*u;
  const ledgeAt=x=>ledge-(Math.sin(x/u*.006+1)*14+Math.sin(x/u*.019+2)*6+Math.sin(x/u*.05)*2.5)*u;

  function sprite(col){
    const s=document.createElement('canvas');s.width=s.height=128;const g=s.getContext('2d'), rg=g.createRadialGradient(64,64,0,64,64,64);
    rg.addColorStop(0,css(col,1));rg.addColorStop(.5,css(col,.45));rg.addColorStop(1,css(col,0));g.fillStyle=rg;g.fillRect(0,0,128,128);return s;
  }
  function blob(g,x,y,rx,ry,rot,col,a){g.save();g.translate(x,y);g.rotate(rot);g.fillStyle=css(col,a);g.beginPath();g.ellipse(0,0,rx,ry,0,0,TAU);g.fill();g.restore();}
  // irregular rock outline used for mounds and foreground boulders
  function rock(g,x,y,rx,ry,seed,fill,lit){
    const pts=[];for(let i=0;i<14;i++){const a=i/14*TAU, k=.82+.22*hash(seed*3.1+i*1.7);pts.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}
    const path=()=>{g.beginPath();pts.forEach((p,i)=>{const n=pts[(i+1)%pts.length], mx=(p[0]+n[0])/2, my=(p[1]+n[1])/2;if(i===0)g.moveTo(mx,my);else g.quadraticCurveTo(p[0],p[1],mx,my);});g.quadraticCurveTo(pts[0][0],pts[0][1],(pts[0][0]+pts[1][0])/2,(pts[0][1]+pts[1][1])/2);g.closePath();};
    const lg=g.createLinearGradient(x-rx*.6,y-ry,x+rx*.5,y+ry);lg.addColorStop(0,css(mixc(fill,lit,.55)));lg.addColorStop(.5,css(fill));lg.addColorStop(1,css(mixc(fill,[10,12,24],.5)));
    g.fillStyle=lg;path();g.fill();
    g.strokeStyle=css(lit,.28);g.lineWidth=Math.max(1,2*u);g.save();g.clip();g.beginPath();g.ellipse(x-rx*.1,y-ry*.18,rx*.9,ry*.8,0,Math.PI*1.05,Math.PI*1.7);g.stroke();g.restore();
  }

  function background(){
    const k=`${w}x${h}|${tod().toFixed(3)}`;
    if(k===bgKey)return;bgKey=k;
    sky=palette(tod());
    bg=document.createElement('canvas');bg.width=w;bg.height=h;
    const g=bg.getContext('2d'), [sx,sy]=sunPos();
    // sky
    const lg=g.createLinearGradient(0,0,0,hor);lg.addColorStop(0,css(sky.top));lg.addColorStop(.6,css(sky.mid));lg.addColorStop(1,css(sky.hor));
    g.fillStyle=lg;g.fillRect(0,0,w,hor+2);
    const sa=clamp(1-tod()*2.6,0,1);
    for(let i=0;sa>0&&i<120;i++){const x=hash(i*1.9)*w, y=Math.pow(hash(i*3.1),1.6)*hor*.7;g.fillStyle=css([240,240,255],sa*(.3+.5*hash(i*5.3))*(1-y/hor));g.fillRect(x,y,Math.max(1,1.3*u),Math.max(1,1.3*u));}
    const sg=g.createRadialGradient(sx,sy,0,sx,sy,Math.max(w,h)*.6);sg.addColorStop(0,css(sky.sun,.6));sg.addColorStop(.25,css(sky.sun,.2));sg.addColorStop(1,css(sky.sun,0));
    g.fillStyle=sg;g.fillRect(0,0,w,hor+2);
    g.save();g.beginPath();g.rect(0,0,w,hor);g.clip();g.fillStyle=css(mixc(sky.sun,WHITE,.6));g.beginPath();g.arc(sx,sy,30*u,0,TAU);g.fill();g.restore();
    // distant sea
    const sg2=g.createLinearGradient(0,hor,0,ledge+20*u);sg2.addColorStop(0,css(mixc(sky.hor,sky.sea,.25)));sg2.addColorStop(.5,css(mixc(sky.sea,sky.hor,.18)));sg2.addColorStop(1,css(sky.sea));
    g.fillStyle=sg2;g.fillRect(0,hor,w,ledge-hor+30*u);
    // back rock wall with ledge silhouette
    const wall=mixc([74,64,78],sky.hor,.16), wallDeep=[26,32,48];
    const wg=g.createLinearGradient(0,ledge-20*u,0,h);wg.addColorStop(0,css(wall));wg.addColorStop(.45,css(mixc(wall,wallDeep,.5)));wg.addColorStop(1,css(wallDeep));
    g.fillStyle=wg;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+16;x+=12*u)g.lineTo(x,ledgeAt(x));g.lineTo(w,h);g.closePath();g.fill();
    g.save();g.clip();
    for(let i=0;i<150;i++){const x=hash(i*1.7)*w, y=ledge-30*u+hash(i*2.9)*(h-ledge+30*u), r=(18+hash(i*4.1)*60)*u, dark=hash(i*5.9)>.45;blob(g,x,y,r,r*.38,(hash(i*6.3)-.5)*.5,dark?[10,12,24]:mixc(wall,WHITE,.35),.07+.07*hash(i*7.1));}
    // tidal zone: slimy green band and barnacles
    const zy0=surf0-amp*2.1, zy1=surf0+amp*1.9, zg=g.createLinearGradient(0,zy0,0,zy1);zg.addColorStop(0,css([96,128,70],0));zg.addColorStop(.35,css([96,128,70],.3));zg.addColorStop(.75,css([70,120,88],.3));zg.addColorStop(1,css([70,120,88],0));
    g.fillStyle=zg;g.fillRect(0,zy0,w,zy1-zy0);
    for(let i=0;i<260;i++){const x=hash(i*3.7)*w, y=ledge-4*u+hash(i*5.1)*(surf0+amp*1.7-ledge), r=(1.4+hash(i*8.9)*2.6)*u;
      g.fillStyle=css([30,30,40],.35);g.beginPath();g.arc(x+u*.6,y+u*.8,r,0,TAU);g.fill();g.fillStyle=css([206,200,190],.55);g.beginPath();g.arc(x,y,r,0,TAU);g.fill();}
    g.restore();
    // sand floor
    const fg2=g.createLinearGradient(0,floorY-30*u,0,h);fg2.addColorStop(0,css([204,184,140]));fg2.addColorStop(1,css([112,98,84]));
    g.fillStyle=fg2;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w+16;x+=14*u)g.lineTo(x,floorAt(x));g.lineTo(w,h);g.closePath();g.fill();
    for(let i=0;i<70;i++){const x=hash(i*2.3)*w, y=floorAt(x)+(6+hash(i*4.7)*70)*u;blob(g,x,y,(3+hash(i*6.1)*6)*u,(2+hash(i*8.3)*3)*u,0,hash(i)>.5?[238,228,206]:[96,84,74],.45);}
    ANEMONES.forEach((a,i)=>{if(a.r){const x=a.x*w;rock(g,x,floorAt(x)-a.r*.12*u,a.r*u*1.1,a.r*u*.62,i+3,[84,76,88],[170,160,176]);}});
    URCHINS.forEach((r,i)=>{rock(g,r.x*w+10*u,floorAt(r.x*w)-6*u,22*u,12*u,i+11,[70,66,82],[150,144,160]);});
    glow=sprite(mixc(sky.hor,WHITE,.6));
    // foreground boulders framing the pool
    fg=document.createElement('canvas');fg.width=w;fg.height=h;
    const f=fg.getContext('2d'), dark=[24,26,40], lit=mixc([150,130,140],sky.hor,.45);
    const side=(dir)=>{const x0=dir<0?0:w, edge=w*(.085+.03*(w/h<1?1.4:0));
      f.fillStyle=css(dark);f.beginPath();f.moveTo(x0,h*.47);
      for(let i=0;i<=24;i++){const y=h*.47+i/24*(h*.53), wd=edge*(1+.9*i/24)+(Math.sin(i*1.7+dir)*.5+.5)*edge*.28;f.lineTo(x0+dir*-1*0+(dir<0?wd:-wd),y);}
      f.lineTo(x0,h);f.closePath();f.fill();
      for(let i=0;i<7;i++)rock(f,x0+(dir<0?1:-1)*edge*(.4+hash(i*2+dir)*.9),h*(.5+i*.075),edge*(.9+hash(i+dir)*.5),h*.06,i*2+(dir>0?9:0),[38,40,56],lit);};
    side(-1);side(1);
    for(let i=0;i<9;i++){const x=w*(i/8)+(hash(i*5.5)-.5)*w*.06, y=h*(.98+hash(i*2.7)*.03);rock(f,x,y,(60+hash(i*3.3)*80)*u,(26+hash(i*4.2)*24)*u,i+20,[30,32,46],lit);}
    f.save();f.globalCompositeOperation='source-atop';f.restore();
    for(let i=0;i<120;i++){const side2=hash(i*3.3)>.5, x=side2?w*(1-hash(i*4.4)*.12):w*hash(i*4.4)*.12, y=h*(.52+hash(i*5.6)*.46), r=(1.3+hash(i*7.7)*2.4)*u;f.fillStyle=css([210,204,192],.5);f.beginPath();f.arc(x,y,r,0,TAU);f.fill();}
  }

  // ---- hopping motion: rests, then glides to a new spot; deterministic in time ----
  function hop(seed,t,period,moveFrac,lo,hi){
    const k=Math.floor(t/period), f=t/period-k, pos=n=>mix(lo,hi,hash(seed+n*7.31)), a=pos(k), b=pos(k+1);
    const e=ease(clamp((f-(1-moveFrac))/moveFrac,0,1));return {x:mix(a,b,e),moving:f>1-moveFrac&&Math.abs(b-a)>.002,dir:b>=a?1:-1};
  }
  function surfPath(t){c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+16;x+=16)c.lineTo(Math.min(x,w),surfaceY(Math.min(x,w),t));c.lineTo(w,h);c.closePath();}

  function clouds(t){
    c.save();const cb=sprite(mixc(sky.hor,sky.mid,.35));
    for(let i=0;i<7;i++){
      const span=w+800*u, x=mod(hash(i*4.1)*span+t*(2.5+hash(i*2.2)*3)*u,span)-400*u, y=hor*(.18+hash(i*3.3)*.62), sc=(.6+hash(i*5.7)*.7)*u;
      c.globalAlpha=.3+.25*hash(i*6.6);
      for(let p=0;p<5;p++){const bw=(150+hash(i*9+p)*180)*sc, bh=bw*(.2+hash(i*7+p)*.1);c.drawImage(cb,x+(p-2)*80*sc-bw/2,y+(hash(i*11+p)-.5)*20*sc-bh/2,bw,bh);}
    }
    c.restore();
  }
  function gulls(t){
    c.save();c.lineCap='round';c.lineJoin='round';
    const col=mixc([40,42,70],sky.top,.4);
    GULLS.forEach((b,i)=>{
      const span=w+300*u, x=mod((b.ph*span)+t*b.sp*u,span)-150*u, y=hor*(.5+b.y*3)+Math.sin(t*.4+i*2)*12*u, sc=b.sc*u, flap=Math.sin(t*5.2+i*1.7);
      c.strokeStyle=css(col,.85);c.lineWidth=Math.max(1,2.2*u);
      c.beginPath();c.moveTo(x-22*sc,y+flap*7*sc);c.quadraticCurveTo(x-10*sc,y-9*sc+flap*5*sc,x,y);c.quadraticCurveTo(x+10*sc,y-9*sc+flap*5*sc,x+22*sc,y+flap*7*sc);c.stroke();
    });
    c.restore();
  }
  function sparkle(t){
    const [sx]=sunPos();c.save();c.globalCompositeOperation='lighter';
    for(let i=0;i<70;i++){
      const y=hor+(ledge-hor+10*u)*Math.pow(hash(i*2.9),.8), spread=(40+(y-hor)*1.4)*(hash(i*3.7)-.5)*2, x=sx+spread+Math.sin(t*.5+i)*5*u;
      const a=Math.max(0,Math.sin(t*(1.4+hash(i*5.1)*2)+i*3.1))*.55*(1-Math.abs(spread)/(120*u+(y-hor)*1.4));
      if(a>0){c.fillStyle=css(mixc(sky.sun,WHITE,.4),a);c.fillRect(x-6*u,y,12*u*(.6+hash(i*8.8)),Math.max(1,1.4*u));}
    }
    c.fillStyle=css(sky.sun,.0);c.restore();
    // swell lines rolling across the open sea
    c.save();c.strokeStyle=css(mixc(sky.sea,WHITE,.35),.18);c.lineWidth=Math.max(1,1.2*u);
    for(let l=0;l<5;l++){const y=hor+(ledge-hor)*(.2+l*.16);c.beginPath();for(let x=0;x<=w;x+=24*u){const yy=y+Math.sin(x/u*.02+t*.6+l*2)*1.8*u;if(x===0)c.moveTo(x,yy);else c.lineTo(x,yy);}c.stroke();}
    c.restore();
  }

  // ---- creatures ----
  function anemone(a,i,t){
    const x=a.x*w, y=floorAt(x)-(a.r?a.r*.5*u:-3*u), n=18, surge=Math.sin(t*.9+i)*.5+Math.sin(t*.37+i*2)*.5, tall=a.h*u*1.5*(.92+.1*Math.sin(t*.7+i*1.9));
    c.save();c.lineCap='round';
    const base=mixc(a.col,[30,20,40],.35);
    c.fillStyle=css(base);c.beginPath();c.ellipse(x,y,tall*.34,tall*.2,0,Math.PI,TAU);c.lineTo(x+tall*.26,y+tall*.14);c.lineTo(x-tall*.26,y+tall*.14);c.closePath();c.fill();
    for(let k=0;k<n;k++){
      const f=k/(n-1)*2-1, ang=-Math.PI/2+f*1.05, L=tall*(.78+.22*hash(k*3.1+i)), sw=Math.sin(t*1.5+k*.8+i*2)*.22+surge*.18, bx=x+f*tall*.3;
      const tx=bx+Math.cos(ang+sw)*L, ty=y-tall*.05+Math.sin(ang+sw)*L, cx=bx+Math.cos(ang)*L*.5+Math.sin(t*1.2+k+i)*5*u, cy=y+Math.sin(ang)*L*.5;
      c.strokeStyle=css(a.col,.92);c.lineWidth=Math.max(1.6,4.4*u*(1-Math.abs(f)*.2));c.beginPath();c.moveTo(bx,y);c.quadraticCurveTo(cx,cy,tx,ty);c.stroke();
      c.fillStyle=css(a.tip,.95);c.beginPath();c.arc(tx,ty,Math.max(1.4,2.8*u),0,TAU);c.fill();
    }
    c.restore();
  }
  function starfish(s,i,t){
    const x=s.x*w, y=floorAt(x)+(22+i*5)*u, R=s.R*u*2.1, rot=hash(i*4.4)*TAU+Math.sin(t*.2+i)*.06, pulse=1+Math.sin(t*.8+i*2)*.025;
    c.save();c.translate(x,y);c.scale(1,.42);c.rotate(rot);
    const pts=[];for(let k=0;k<10;k++){const a=k/10*TAU-Math.PI/2+Math.sin(t*.6+k+i)*.02, r=(k%2?R*.4:R)*pulse;pts.push([Math.cos(a)*r,Math.sin(a)*r]);}
    c.fillStyle='rgba(0,0,0,.25)';c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p[0]+3*u,p[1]+5*u):c.moveTo(p[0]+3*u,p[1]+5*u));c.closePath();c.fill();
    c.fillStyle=css(s.c);c.strokeStyle=css(mixc(s.c,[60,20,30],.4));c.lineWidth=Math.max(1,1.6*u);c.lineJoin='round';c.beginPath();pts.forEach((p,k)=>k?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.stroke();
    c.fillStyle=css(mixc(s.c,WHITE,.5),.8);for(let k=0;k<5;k++){const a=k/5*TAU-Math.PI/2;for(let d=.3;d<.9;d+=.2){c.beginPath();c.arc(Math.cos(a)*R*d,Math.sin(a)*R*d,Math.max(1,1.8*u),0,TAU);c.fill();}}
    c.restore();
  }
  function urchin(r,i,t){
    const x=r.x*w+10*u, y=floorAt(r.x*w)-16*u, R=r.R*u*1.5;c.save();c.lineCap='round';
    for(let k=0;k<30;k++){const a=Math.PI+k/29*Math.PI+Math.sin(t*1.1+k)*.03, L=R*(1.9+.4*hash(k*3.3+i));c.strokeStyle=css([86,50,126],.95);c.lineWidth=Math.max(1,1.8*u);c.beginPath();c.moveTo(x+Math.cos(a)*R*.7,y+Math.sin(a)*R*.7);c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);c.stroke();}
    c.fillStyle=css([120,70,164]);c.beginPath();c.arc(x,y,R,Math.PI,TAU);c.closePath();c.fill();c.restore();
  }
  function kelp(k,i,t){
    const x=k.x*w, y0=floorAt(x)+4*u, top=Math.max(surfaceY(x,t)+34*u,y0-k.len*u*(.9+.1*Math.sin(t*.3+i))), n=12, spine=[];
    for(let j=0;j<=n;j++){const f=j/n, y=mix(y0,top,f), sw=Math.sin(t*.9+f*3.2+i*1.7)*16*u*f*f+Math.sin(t*.4+i)*10*u*f;spine.push([x+sw,y,(1-f*.75)*(5+i%3)*u]);}
    c.fillStyle=css([70,128,70],.82);c.beginPath();spine.forEach(p=>{if(p===spine[0])c.moveTo(p[0]-p[2],p[1]);else c.lineTo(p[0]-p[2],p[1]);});
    for(let j=n;j>=0;j--)c.lineTo(spine[j][0]+spine[j][2],spine[j][1]);c.closePath();c.fill();
    c.strokeStyle=css([140,190,110],.35);c.lineWidth=Math.max(1,u);c.beginPath();spine.forEach((p,j)=>j?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();
  }
  function fishAt(f,t){
    // each school follows a shared lazy path; members trail behind the leader
    const g=f.g, sp=f.s+g*.013, ph=hash(g*9.1+3)*TAU, ang=t*sp+ph, dir=Math.cos(ang)>=0?1:-1;
    const lx=w*(.5+.3*Math.sin(ang)), top=surfaceY(lx,t)+44*u, bot=floorAt(lx)-90*u;
    const ly=mix(top,bot,clamp(f.y+Math.sin(t*.21*(g+1)+ph)*.22,0,1));
    const x=lx-dir*f.ox*u+Math.sin(t*.9+f.ph)*5*u, yRaw=ly+f.oy*u+Math.sin(t*1.3+f.ph)*5*u;
    return {x,y:clamp(yRaw,surfaceY(x,t)+30*u,floorAt(x)-60*u),dir};
  }
  function fish(f,t){
    const p=fishAt(f,t), q=fishAt(f,t+.12), tilt=clamp((q.y-p.y)/Math.max(1,Math.abs(q.x-p.x)+6*u),-.5,.5)*.6*p.dir, L=f.len*u*1.8, wag=Math.sin(t*(7+f.len*.05)+f.ph);
    c.save();c.translate(p.x,p.y);c.scale(p.dir,1);c.rotate(tilt);
    c.fillStyle=css(mixc(f.col,[20,40,70],.18),.96);c.beginPath();c.moveTo(-L*.42,0);c.lineTo(-L*.78,-L*.2+wag*L*.1);c.lineTo(-L*.74,L*.22+wag*L*.1);c.closePath();c.fill();
    const bg2=c.createLinearGradient(0,-L*.22,0,L*.22);bg2.addColorStop(0,css(mixc(f.col,[20,40,70],.25)));bg2.addColorStop(.55,css(f.col));bg2.addColorStop(1,css(mixc(f.col,WHITE,.65)));
    c.fillStyle=bg2;c.beginPath();c.ellipse(0,0,L*.5,L*.2,0,0,TAU);c.fill();
    c.strokeStyle=css(f.stripe,.75);c.lineWidth=Math.max(1,L*.07);c.beginPath();c.moveTo(-L*.05,-L*.17);c.quadraticCurveTo(L*.04,0,-L*.05,L*.17);c.stroke();
    c.fillStyle=css(mixc(f.col,[20,40,70],.4),.9);c.beginPath();c.moveTo(-L*.1,-L*.18);c.quadraticCurveTo(0,-L*.36,L*.12,-L*.17);c.closePath();c.fill();
    c.fillStyle='#10202c';c.beginPath();c.arc(L*.3,-L*.04,Math.max(1.2,L*.045),0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.arc(L*.31,-L*.055,Math.max(.6,L*.018),0,TAU);c.fill();
    c.restore();
  }
  function shrimp(s,t){
    const m=hop(s.seed,t,s.per,.12,w*.2,w*.8), x=m.x, y=floorAt(x)-(m.moving?18+10*Math.sin(t*12):4)*u, L=34*u;
    c.save();c.translate(x,y);c.scale(m.dir,1);c.rotate(m.moving?-.18:0);c.strokeStyle=css([250,196,170],.85);c.lineWidth=Math.max(1.4,3*u);c.lineCap='round';
    c.beginPath();c.moveTo(L*.4,-L*.1);c.quadraticCurveTo(L*.1,-L*.34,-L*.3,-L*.18);c.quadraticCurveTo(-L*.5,-L*.08,-L*.45,L*.12);c.stroke();
    c.lineWidth=Math.max(1,u);c.beginPath();c.moveTo(L*.4,-L*.12);c.quadraticCurveTo(L*.8,-L*.5,L*1.1,-L*.4+Math.sin(t*5+s.i)*3*u);c.stroke();
    c.fillStyle='#2a2030';c.beginPath();c.arc(L*.36,-L*.14,Math.max(1,1.4*u),0,TAU);c.fill();c.restore();
  }
  function hermit(t){
    const m=hop(4.4,t,10,.45,w*.22,w*.78), x=m.x, y=floorAt(x)-4*u, s=1.5*u, step=m.moving?Math.sin(t*13):0;
    c.save();c.translate(x,y);c.scale(m.dir,1);c.lineCap='round';
    c.strokeStyle=css([214,98,70]);c.lineWidth=Math.max(1.5,3*s);
    for(let k=0;k<3;k++){const o=k*9*s-2*s, sw=step*4*s*(k%2?1:-1);c.beginPath();c.moveTo(o+4*s,-8*s);c.lineTo(o+10*s+sw,0);c.lineTo(o+13*s+sw,2*s);c.stroke();}
    c.fillStyle=css([226,106,74]);c.beginPath();c.ellipse(28*s,-12*s,12*s,8*s,-.2,0,TAU);c.fill();
    c.strokeStyle=css([226,106,74]);c.lineWidth=Math.max(1,2*s);c.beginPath();c.moveTo(36*s,-18*s);c.lineTo(38*s,-27*s);c.moveTo(32*s,-19*s);c.lineTo(31*s,-27*s);c.stroke();
    c.fillStyle='#10161e';c.beginPath();c.arc(38*s,-28*s,1.8*s,0,TAU);c.arc(31*s,-28*s,1.8*s,0,TAU);c.fill();
    c.strokeStyle=css([240,150,100]);c.lineWidth=Math.max(1.4,3*s);c.beginPath();c.moveTo(38*s,-10*s);c.lineTo(46*s,-6*s+Math.sin(t*3)*s);c.stroke();
    const sg=c.createRadialGradient(-6*s,-30*s,2*s,0,-20*s,32*s);sg.addColorStop(0,css([250,226,200]));sg.addColorStop(1,css([196,130,104]));
    c.fillStyle=sg;c.beginPath();c.moveTo(18*s,-6*s);c.bezierCurveTo(18*s,-34*s,-6*s,-52*s,-18*s,-36*s);c.bezierCurveTo(-26*s,-20*s,-12*s,-4*s,6*s,-4*s);c.closePath();c.fill();
    c.strokeStyle=css([150,86,76],.7);c.lineWidth=Math.max(1,1.6*s);c.beginPath();c.moveTo(14*s,-8*s);c.bezierCurveTo(14*s,-28*s,-2*s,-38*s,-12*s,-30*s);c.moveTo(8*s,-8*s);c.bezierCurveTo(8*s,-20*s,0*s,-26*s,-6*s,-22*s);c.stroke();
    c.restore();
  }
  function crab(t){
    const m=hop(9.9,t,6.5,.3,w*.18,w*.85), x=m.x, y=floorAt(x)-2*u, s=1.7*u, step=m.moving?Math.sin(t*16):0, snap=Math.sin(t*2.3)>.9?.35:0;
    c.save();c.translate(x,y);c.lineCap='round';
    c.strokeStyle=css([186,60,48]);c.lineWidth=Math.max(1.4,2.6*s);
    for(const sd of [-1,1])for(let k=0;k<3;k++){const o=(k-1)*9*s, sw=step*3*s*(k%2?1:-1);c.beginPath();c.moveTo(sd*10*s,-8*s);c.lineTo(sd*(20+k*2)*s+sw*sd,-12*s);c.lineTo(sd*(26+k*2)*s+sw*sd+o*.1,0);c.stroke();}
    for(const sd of [-1,1]){c.beginPath();c.moveTo(sd*12*s,-14*s);c.lineTo(sd*(24)*s,-24*s);c.stroke();c.fillStyle=css([220,84,60]);c.beginPath();c.ellipse(sd*28*s,-30*s,8*s,6*s,sd*-.5,0,TAU);c.fill();
      c.fillStyle=css([150,44,40]);c.beginPath();c.moveTo(sd*30*s,-30*s);c.lineTo(sd*(38+snap*8)*s,-38*s);c.lineTo(sd*34*s,-28*s);c.closePath();c.fill();}
    const bg2=c.createLinearGradient(0,-24*s,0,0);bg2.addColorStop(0,css([238,112,78]));bg2.addColorStop(1,css([168,52,46]));
    c.fillStyle=bg2;c.beginPath();c.ellipse(0,-12*s,17*s,11*s,0,0,TAU);c.fill();
    c.strokeStyle=css([220,84,60]);c.lineWidth=Math.max(1,1.6*s);c.beginPath();c.moveTo(-4*s,-21*s);c.lineTo(-5*s,-29*s);c.moveTo(4*s,-21*s);c.lineTo(5*s,-29*s);c.stroke();
    c.fillStyle='#10161e';c.beginPath();c.arc(-5*s,-30*s,2*s,0,TAU);c.arc(5*s,-30*s,2*s,0,TAU);c.fill();c.restore();
  }
  function bubbles(t,n){
    c.save();c.lineWidth=Math.max(1,1.1*u);
    for(let i=0;i<n;i++){
      const b=BUBBLES[i], x0=b.x*w, fl=floorAt(x0)-8*u, travel=fl-(surf0-amp*2), rise=mod(t*b.sp*u+b.ph*travel,travel), y=fl-rise;
      if(y<surfaceY(x0,t)+2)continue;
      const x=x0+Math.sin(t*1.4+b.wob+rise*.02)*6*u, r=b.r*u*(.8+.5*rise/travel);
      c.strokeStyle=css([220,250,255],.55);c.fillStyle=css([220,250,255],.1);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();
      c.fillStyle=css(WHITE,.7);c.beginPath();c.arc(x-r*.3,y-r*.3,Math.max(.6,r*.22),0,TAU);c.fill();
    }
    c.restore();
  }
  function causticsLayer(t){
    c.save();c.globalCompositeOperation='lighter';
    const cols=Math.ceil(w/(70*u)), rows=7;
    for(let r=0;r<rows;r++)for(let k=0;k<=cols;k++){
      const bx=k*70*u+(r%2)*35*u, by=floorAt(bx)-r*38*u+10*u, x=bx+Math.sin(t*.8+r*1.7+k*.9)*18*u, y=by+Math.cos(t*.7+k*1.3+r)*8*u;
      const a=(.05+.05*Math.sin(t*1.5+k*2.1+r*3.3))*(1-r/rows*.8);
      if(y<surfaceY(x,t)+10*u)continue;
      c.drawImage(glow,x-34*u,y-10*u,68*u,20*u);c.globalAlpha=a*3.2;
    }
    c.globalAlpha=1;
    for(let i=0;i<7;i++){
      const x=w*(.08+i*.14)+Math.sin(t*.12+i*2)*60*u, top=surfaceY(x,t), len=floorAt(x)-top, sl=.25+.06*Math.sin(t*.2+i), wd=(26+hash(i*3.3)*40)*u;
      const g=c.createLinearGradient(x,top,x-len*sl,top+len);g.addColorStop(0,css(mixc(sky.sun,WHITE,.5),.16));g.addColorStop(1,css(mixc(sky.sun,WHITE,.5),0));
      c.fillStyle=g;c.beginPath();c.moveTo(x-wd*.4,top);c.lineTo(x+wd*.4,top);c.lineTo(x+wd-len*sl,top+len);c.lineTo(x-wd-len*sl,top+len);c.closePath();c.fill();
    }
    c.restore();
  }
  function surfaceLine(t){
    c.save();c.lineJoin='round';
    c.strokeStyle=css(mixc(sky.hor,WHITE,.65),.75);c.lineWidth=Math.max(1.5,2.4*u);c.beginPath();
    for(let x=0;x<=w+16;x+=16){const xx=Math.min(x,w), y=surfaceY(xx,t);if(x===0)c.moveTo(xx,y);else c.lineTo(xx,y);}c.stroke();
    c.strokeStyle=css(WHITE,.22);c.lineWidth=Math.max(1,1.2*u);c.beginPath();
    for(let x=0;x<=w+16;x+=16){const xx=Math.min(x,w), y=surfaceY(xx,t)+5*u+Math.sin(xx/u*.02+t*.9)*1.5*u;if(x===0)c.moveTo(xx,y);else c.lineTo(xx,y);}c.stroke();
    // foam flecks riding the surface, thicker when the tide is high
    const n=Math.round(14+16*clamp(tideAt(t)*.5+.5,0,1));
    c.fillStyle=css(WHITE,.55);
    for(let i=0;i<n;i++){const x=mod(hash(i*2.7)*w+t*(4+hash(i*3.9)*6)*u,w);c.beginPath();c.ellipse(x,surfaceY(x,t)-u,(5+hash(i*5.5)*9)*u,Math.max(1,1.4*u),0,0,TAU);c.fill();}
    c.restore();
  }

  function draw(){
    background();const t=time;
    c.drawImage(bg,0,0);
    clouds(t);gulls(t);sparkle(t);
    // water body
    const sy=surfBase(t);
    c.save();surfPath(t);
    const wg=c.createLinearGradient(0,sy,0,h);
    wg.addColorStop(0,css(mixc(sky.sea,[120,224,214],.55),.42));wg.addColorStop(.5,css(mixc(sky.sea,[24,110,128],.55),.42));wg.addColorStop(1,css([8,38,64],.7));
    c.fillStyle=wg;c.fill();c.clip();
    const lf=life();
    KELP.forEach((k,i)=>kelp(k,i,t));
    ANEMONES.forEach((a,i)=>anemone(a,i,t));
    URCHINS.forEach((r,i)=>urchin(r,i,t));
    STARS.slice(0,Math.min(STARS.length,Math.round(lf*4))).forEach((s,i)=>starfish(s,i,t));
    if(lf>=.3){crab(t);hermit(t);}
    SHRIMP.slice(0,Math.min(SHRIMP.length,Math.round(lf*3))).forEach(s=>shrimp(s,t));
    FISH.slice(0,Math.min(FISH.length,Math.round(lf*7))).forEach(f=>fish(f,t));
    bubbles(t,Math.min(BUBBLES.length,Math.round(lf*14)));
    // depth haze over everything below the surface
    c.fillStyle=css(mixc(sky.sea,[10,70,96],.6),.09);c.fillRect(0,0,w,h);
    if(caustics())causticsLayer(t);
    c.restore();
    surfaceLine(t);
    c.drawImage(fg,0,0);
  }

  const moving=()=>!reduced.matches&&speed()>0;
  let frame=0,last=0,elapsed=0;
  const active=()=>!paused&&!document.hidden&&moving();
  function tick(now){
    if(!active()){stop();return;}
    const dt=last?Math.min(.1,(now-last)/1000):0;last=now;elapsed+=dt;
    if(elapsed+1e-5>=1/clamp(fps,1,60)){time+=elapsed*speed();elapsed=0;draw();}
    frame=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=0;elapsed=0;}
  function start(){stop();if(active())frame=requestAnimationFrame(tick);}
  function resize(){
    const ratio=Math.min(devicePixelRatio||1,1920/Math.max(1,innerWidth),1080/Math.max(1,innerHeight));
    w=canvas.width=Math.max(1,Math.round(innerWidth*ratio));h=canvas.height=Math.max(1,Math.round(innerHeight*ratio));
    bgKey='';layout();draw();
  }
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener?.('change',()=>{draw();start();});
  api?.onSettingsChanged(value=>{settings={...settings,...value};draw();start();});
  api?.onPause(()=>{paused=true;stop();});
  api?.onResume(()=>{paused=false;start();});
  api?.onPerformanceChanged(value=>{fps=clamp(Number(value)||30,1,60);start();});
  resize();canvas.dataset.ready='true';start();
})();
