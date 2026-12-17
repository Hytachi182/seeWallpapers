/* Origami Meadow: original code-drawn papercraft landscape of folded paper hills, cranes and butterflies, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false});
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), on=v=>v!==false&&v!=='false'&&v!==0;
  const hash=n=>{const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k);};
  const TAU=Math.PI*2, mod=(a,b)=>((a%b)+b)%b, mix=(a,b,t)=>a+(b-a)*t, mixc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  let settings={speed:1,season:0,birds:5,depth:1,petals:true,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  const speed=()=>num('speed',1,0,2), season=()=>Math.round(num('season',0,0,3)), birds=()=>Math.round(num('birds',5,0,10)), depth=()=>num('depth',1,0,2), petals=()=>on(settings.petals);
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):10, paused=preview, fps=30;
  let w=1,h=1,u=1,layers=[],layerKey='',sky=null,skyKey='';

  const css=(a,alpha=1)=>`rgba(${a[0]|0},${a[1]|0},${a[2]|0},${clamp(alpha,0,1).toFixed(3)})`;
  const WHITE=[255,255,255], INK=[40,36,56];
  // One paper palette per season: sky, five hill layers far to near, accent paper and falling paper colours.
  const SEASONS=[
    {name:'spring',skyTop:[250,222,226],skyBot:[255,246,226],sun:[255,196,120],hills:[[202,214,236],[168,208,200],[132,196,156],[100,178,124],[72,152,98]],acc:[[246,150,176],[255,214,226],[255,236,150]],fall:[[255,190,208],[255,226,236]],bird:[255,255,255]},
    {name:'summer',skyTop:[150,214,246],skyBot:[236,250,252],sun:[255,214,110],hills:[[170,206,236],[120,196,196],[84,184,130],[52,160,100],[34,128,76]],acc:[[255,196,60],[244,96,84],[255,255,255]],fall:[[255,240,150],[255,255,220]],bird:[255,255,255]},
    {name:'autumn',skyTop:[246,196,150],skyBot:[255,236,200],sun:[255,170,90],hills:[[226,194,184],[226,168,122],[214,132,76],[184,98,56],[140,70,48]],acc:[[240,120,50],[200,60,50],[250,190,70]],fall:[[240,130,60],[205,70,50],[250,190,70]],bird:[255,248,236]},
    {name:'winter',skyTop:[170,196,230],skyBot:[240,246,255],sun:[240,246,255],hills:[[214,226,244],[196,214,238],[176,200,228],[154,184,216],[130,164,200]],acc:[[236,244,255],[190,220,250],[255,255,255]],fall:[[255,255,255],[226,238,255]],bird:[255,255,255]}];

  function layout(){u=w/h<1?h/1350:Math.min(h/1080,w/1500);}
  // Hill ridge: a folded-paper silhouette made of straight facets so each layer reads as cut and creased paper.
  const HILLS=[{y:.5,amp:120,fac:7,seed:1.3,par:.1},{y:.58,amp:110,fac:8,seed:2.9,par:.2},{y:.67,amp:96,fac:9,seed:4.1,par:.4},{y:.78,amp:82,fac:10,seed:5.7,par:.7},{y:.9,amp:70,fac:11,seed:7.2,par:1.1}];
  function hillPoints(hl,span){
    const pts=[], n=Math.ceil(span/(hl.fac*14*u))+2, step=span/n;
    for(let i=0;i<=n;i++){const x=i*step, k=i+hl.seed*13;pts.push([x,h*hl.y-hl.amp*u*(.35+.45*Math.sin(i*.55+hl.seed*3)+.35*Math.sin(i*1.3+hl.seed)+.3*(hash(k)-.5))]);}
    return pts;
  }
  const ridgeAt=(pts,x)=>{for(let i=1;i<pts.length;i++)if(x<=pts[i][0]){const a=pts[i-1], b=pts[i], f=(x-a[0])/Math.max(1e-6,b[0]-a[0]);return mix(a[1],b[1],f);}return pts[pts.length-1][1];};

  function buildLayers(){
    const key=`${w}x${h}|${season()}`;if(key===layerKey)return;layerKey=key;
    const sp=SEASONS[season()];sky=sp;
    layers=HILLS.map((hl,li)=>{
      const span=w*1.5, cv=document.createElement('canvas');cv.width=Math.ceil(span);cv.height=h;
      const g=cv.getContext('2d'), pts=hillPoints(hl,span), base=sp.hills[li], light=mixc(base,WHITE,.28), dark=mixc(base,INK,.3);
      // soft drop shadow on the layer behind, as paper casts
      g.save();g.shadowColor='rgba(40,30,60,.38)';g.shadowBlur=22*u;g.shadowOffsetY=-6*u;g.fillStyle=css(base);
      g.beginPath();g.moveTo(0,h);pts.forEach(p=>g.lineTo(p[0],p[1]));g.lineTo(span,h);g.closePath();g.fill();g.restore();
      // facets: alternate lit and shaded triangles between the crest and a lower fold line
      g.save();g.beginPath();g.moveTo(0,h);pts.forEach(p=>g.lineTo(p[0],p[1]));g.lineTo(span,h);g.closePath();g.clip();
      for(let i=0;i<pts.length-1;i++){
        const a=pts[i], b=pts[i+1], mx=(a[0]+b[0])/2, fy=Math.min(h,Math.max(a[1],b[1])+(60+hash(i+li*9)*90)*u), bx=mx+(hash(i*3+li)-.5)*70*u;
        g.fillStyle=css(i%2?light:dark,.55);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.lineTo(bx,fy);g.closePath();g.fill();
        g.fillStyle=css(i%2?dark:light,.32);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(bx,fy);g.lineTo(a[0]-(b[0]-a[0])*.5,fy+30*u);g.closePath();g.fill();
        g.strokeStyle=css(WHITE,.2);g.lineWidth=Math.max(1,1.2*u);g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(bx,fy);g.stroke();
      }
      // a long crease and a paper-fibre grain
      g.strokeStyle=css(dark,.25);g.lineWidth=Math.max(1,1.6*u);g.beginPath();g.moveTo(0,h*(hl.y+.07));g.lineTo(span*.5,h*(hl.y+.04));g.lineTo(span,h*(hl.y+.09));g.stroke();
      for(let i=0;i<260;i++){g.fillStyle=css(hash(i)>.5?WHITE:INK,.05);g.fillRect(hash(i*2.1+li)*span,hl.y*h-hl.amp*u+hash(i*3.7+li)*(h-hl.y*h+hl.amp*u),(6+hash(i*4.9)*18)*u,Math.max(1,u));}
      g.restore();
      // pale rim light along the cut edge
      g.strokeStyle=css(light,.85);g.lineWidth=Math.max(1.4,2.4*u);g.lineJoin='miter';g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();
      return {cv,pts,hl,span,base};
    });
  }

  // ---- small paper helpers ----
  function tri(a,b,d,fill,edge){c.fillStyle=css(fill);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(d[0],d[1]);c.closePath();c.fill();if(edge){c.strokeStyle=css(edge,.45);c.lineWidth=Math.max(1,u);c.stroke();}}
  function shade(col,k){return k>=0?mixc(col,WHITE,k):mixc(col,INK,-k);}
  const layerShift=(li,t)=>{const l=layers[li];return -w*.22+(Math.sin(t*.07)*w*.06+Math.sin(t*.031+1)*w*.03)*depth()*(.3+.7*l.hl.par);};

  function drawSky(t){
    const sp=SEASONS[season()], g=c.createLinearGradient(0,0,0,h*.75);g.addColorStop(0,css(sp.skyTop));g.addColorStop(1,css(sp.skyBot));c.fillStyle=g;c.fillRect(0,0,w,h);
    // paper sun: a disc with a ring of folded rays that slowly turns
    const sx=w*(w/h<1?.7:.74), sy=h*.2, R=52*u, rot=t*.08;
    c.save();c.translate(sx,sy);
    for(let k=0;k<16;k++){const a=rot+k/16*TAU, wd=.11, r0=R*1.25, r1=R*(k%2?1.9:2.3);
      tri([Math.cos(a-wd)*r0,Math.sin(a-wd)*r0],[Math.cos(a+wd)*r0,Math.sin(a+wd)*r0],[Math.cos(a)*r1,Math.sin(a)*r1],mixc(sp.sun,WHITE,k%2?.55:.35));}
    c.fillStyle='rgba(60,40,70,.15)';c.beginPath();c.arc(3*u,6*u,R,0,TAU);c.fill();
    c.fillStyle=css(sp.sun);c.beginPath();c.arc(0,0,R,0,TAU);c.fill();
    c.fillStyle=css(mixc(sp.sun,WHITE,.4));c.beginPath();c.arc(0,0,R,Math.PI*.9,Math.PI*1.9);c.lineTo(0,0);c.fill();
    c.restore();
    // scalloped paper clouds on slow belts
    for(let i=0;i<5;i++){
      const span=w+500*u, x=mod(hash(i*4.1)*span+t*(5+hash(i*2.2)*6)*u,span)-250*u, y=h*(.08+hash(i*3.3)*.26), s=(.7+hash(i*5.7)*.6)*u;
      c.fillStyle='rgba(70,50,90,.12)';cloud(x+4*u,y+8*u,s);c.fillStyle=css(mixc(WHITE,sp.skyBot,.15));cloud(x,y,s);
    }
  }
  function cloud(x,y,s){c.beginPath();c.moveTo(x-80*s,y);c.arc(x-52*s,y,28*s,Math.PI,TAU);c.arc(x-8*s,y-10*s,38*s,Math.PI,TAU);c.arc(x+44*s,y,30*s,Math.PI,TAU);c.lineTo(x+74*s,y+20*s);c.lineTo(x-80*s,y+20*s);c.closePath();c.fill();}

  // ---- origami crane: folded wings flap by squashing the wing facets ----
  function crane(x,y,s,t,ph,dir,col){
    const flap=Math.sin(t*3.4+ph), up=flap*.9, body=mixc(col,WHITE,.2);
    c.save();c.translate(x,y+Math.sin(t*1.7+ph)*4*s);c.scale(dir*s,s);c.rotate(Math.sin(t*1.1+ph)*.06);
    // far wing, behind the body
    tri([-4,0],[28,-6],[10,-34*(.4+up*.6)-6],shade(col,-.22),INK);
    tri([-4,0],[-34,-10],[8,-30*(.4+up*.6)-4],shade(col,-.34),INK);
    // body, neck and head, tail
    tri([-44,-18],[-6,-8],[-6,10],shade(col,.1),INK);          // tail
    tri([-6,-8],[34,-4],[12,12],body,INK);                       // belly fold
    tri([-6,-8],[8,-12],[34,-4],shade(col,.22),INK);
    tri([24,-5],[40,-30],[30,-30],shade(col,.05),INK);           // neck
    tri([36,-32],[56,-28],[34,-22],shade(col,.3),INK);           // head and beak
    // near wing
    tri([-8,-6],[30,-2],[6,-48*(.35+(-up)*.65)-2],col,INK);
    tri([-8,-6],[-40,-12],[2,-44*(.35+(-up)*.65)],shade(col,.12),INK);
    c.restore();
  }
  function butterfly(x,y,s,t,ph,col){
    const fl=.25+.75*Math.abs(Math.sin(t*5+ph)), p=[[0,0],[34,-26],[40,6]], q=[[0,0],[28,12],[18,34]];
    c.save();c.translate(x,y+Math.sin(t*2+ph)*6*s);c.rotate(Math.sin(t*.9+ph)*.35);c.scale(s,s);
    for(const sd of [-1,1]){
      c.save();c.scale(sd*fl,1);tri(p[0],p[1],p[2],col,INK);tri(q[0],q[1],q[2],shade(col,.3),INK);c.restore();
    }
    c.fillStyle=css(INK);c.fillRect(-2,-12,4,28);c.restore();
  }
  // a paper fox that walks along a hill, with a swishing tail and ears
  function fox(x,y,s,t,dir){
    const step=Math.sin(t*5), orange=[236,128,52], cream=[255,240,222];
    c.save();c.translate(x,y);c.scale(dir*s,s);c.lineJoin='miter';
    const leg=(lx,ph)=>{const a=Math.sin(t*5+ph)*7;tri([lx,-16],[lx+7,-16],[lx+3+a,0],shade(orange,-.3),INK);};
    leg(-26,0);leg(14,0);
    tri([-50,-24+Math.sin(t*2.3)*6],[-30,-34],[-30,-14],cream,INK);        // tail tip
    tri([-52,-18+Math.sin(t*2.3)*6],[-14,-40],[-14,-14],orange,INK);       // tail
    tri([-30,-18],[24,-18],[-8,-48-step*.8],orange,INK);                    // back
    tri([-30,-18],[24,-18],[0,-8],shade(orange,.2),INK);                   // belly
    tri([8,-40],[34,-26],[18,-14],shade(orange,.12),INK);                  // neck
    tri([22,-46],[50,-30],[24,-22],orange,INK);                            // head
    tri([50,-30],[24,-22],[36,-20],cream,INK);                             // muzzle
    tri([24,-46],[28,-60],[34,-44],shade(orange,-.15),INK);tri([34,-42],[42,-58],[42,-36],orange,INK); // ears
    c.fillStyle=css(INK);c.beginPath();c.arc(36,-34,2,0,TAU);c.fill();c.beginPath();c.arc(51,-30,2.2,0,TAU);c.fill();
    leg(-16,Math.PI);leg(22,Math.PI);
    c.restore();
  }
  function tulip(x,y,s,t,ph,col){
    const sway=Math.sin(t*1.2+ph)*.12, open=.55+.45*Math.sin(t*.45+ph);
    c.save();c.translate(x,y);c.rotate(sway);c.scale(s,s);
    c.strokeStyle=css([60,140,84]);c.lineWidth=3.2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-54);c.stroke();
    tri([0,-18],[-24,-34],[-4,-8],[70,160,92],INK);
    tri([0,-52],[-18*open-4,-84],[0,-62],shade(col,-.1),INK);
    tri([0,-52],[18*open+4,-84],[0,-62],shade(col,-.18),INK);
    tri([-14,-54],[0,-92],[14,-54],col,INK);
    c.restore();
  }
  function deer(x,y,s,t,dir){
    const wk=Math.sin(t*3.2), body=[198,150,100], dk=shade(body,-.3);
    c.save();c.translate(x,y);c.scale(dir*s,s);
    const leg=(lx,ph)=>{const a=Math.sin(t*3.2+ph)*10;tri([lx,-34],[lx+6,-34],[lx+2+a,0],dk,INK);};
    leg(-30,0);leg(18,0);
    tri([-44,-58],[30,-58],[-6,-36+wk*1.2],body,INK);tri([-44,-58],[30,-58],[-34,-30],shade(body,.15),INK);
    tri([-44,-58],[-36,-44],[-50,-46],[250,240,224],INK);
    tri([22,-62],[48,-92+wk*2],[36,-56],shade(body,.05),INK);
    tri([40,-96+wk*2],[66,-84+wk*2],[42,-80+wk*2],shade(body,.2),INK);
    tri([48,-98+wk*2],[52,-126+wk*2],[56,-96+wk*2],[120,84,60],INK);tri([54,-112+wk*2],[72,-124+wk*2],[58,-102+wk*2],[120,84,60],INK);
    c.fillStyle=css(INK);c.beginPath();c.arc(55,-88+wk*2,2,0,TAU);c.fill();
    leg(-20,Math.PI);leg(26,Math.PI);
    c.restore();
  }
  // a paper boat bobbing on a river of scrolling paper waves
  function river(t){
    const sp=SEASONS[season()], top=h*.7, bandH=h*.05, col=mixc(sp.skyTop,[70,150,210],.45);
    c.save();
    for(let b=0;b<3;b++){
      const y=top+b*bandH*.7, wave=(x)=>Math.sin(x/u*.014+t*(.8+b*.3)+b*2)*7*u;
      c.fillStyle=css(shade(col,b*.12-.1));c.beginPath();c.moveTo(0,h);for(let x=0;x<=w+16;x+=16)c.lineTo(Math.min(x,w),y+wave(Math.min(x,w)));c.lineTo(w,h);c.closePath();c.fill();
      c.strokeStyle=css(WHITE,.35);c.lineWidth=Math.max(1,1.6*u);c.beginPath();for(let x=0;x<=w+16;x+=16)c.lineTo(Math.min(x,w),y+wave(Math.min(x,w)));c.stroke();
    }
    const bx=mod(t*14*u+w*.2,w+300*u)-150*u, by=top+bandH*.3+Math.sin(bx/u*.014+t*1.1)*7*u, s=1.5*u;
    c.save();c.translate(bx,by);c.rotate(Math.cos(bx/u*.014+t*1.1)*.07);c.scale(s,s);
    tri([-34,-4],[34,-4],[24,14],[250,246,238],INK);tri([-34,-4],[-22,14],[24,14],shade([250,246,238],-.15),INK);
    tri([-2,-6],[-2,-44],[24,-6],[236,86,86],INK);tri([-4,-6],[-4,-34],[-26,-6],shade([236,86,86],-.2),INK);
    c.restore();c.restore();
  }
  function petalsFall(t){
    const sp=SEASONS[season()], n=season()===3?46:34;c.save();
    for(let i=0;i<n;i++){
      const fall=14+hash(i*3.1)*22, span=h+120*u, y=mod(hash(i*5.3)*span+t*fall*u,span)-60*u, x=mod(hash(i*7.9)*w+Math.sin(t*.6+i)*60*u+t*10*u,w+100*u)-50*u, s=(5+hash(i*9.1)*6)*u, rot=t*(1+hash(i*4.4)*2)+i, sq=.35+.65*Math.abs(Math.sin(t*1.8+i*1.9));
      c.save();c.translate(x,y);c.rotate(rot);c.scale(1,sq);
      const col=sp.fall[i%sp.fall.length];tri([-s,0],[s,0],[0,-s*1.8],col,INK);tri([-s,0],[s,0],[0,s*1.3],shade(col,-.12),INK);c.restore();
    }
    c.restore();
  }

  function draw(){
    buildLayers();const t=time, sp=SEASONS[season()];
    drawSky(t);
    // distant cranes in the sky, before the hills
    const nb=birds();
    for(let i=0;i<nb;i++){
      const span=w+400*u, sp2=(16+hash(i*2.2)*18)*u, dir=i%3===0?-1:1, x=dir>0?mod(hash(i*4.1)*span+t*sp2,span)-200*u:span-mod(hash(i*4.1)*span+t*sp2,span)-200*u;
      const y=h*(.13+hash(i*3.3)*.3)+Math.sin(t*.35+i*2)*22*u, s=(.5+hash(i*6.6)*.55)*u, col=i%2?sp.acc[0]:sp.bird;
      crane(x,y,s,t,i*1.3,dir,mixc(col,WHITE,.1));
    }
    layers.forEach((L,li)=>{
      const sh=layerShift(li,t);
      c.drawImage(L.cv,sh,0);
      if(li===2){river(t);}
      if(li===1){const x=mod(t*12*u,w*1.4)-w*.2, wx=x-sh;if(wx>0&&wx<L.span)deer(x,ridgeAt(L.pts,wx)+3*u,.85*u,t,1);}
      if(li===3){const f=mod(t*20*u,w+400*u)-200*u, fx=f-sh;if(fx>0&&fx<L.span)fox(f,ridgeAt(L.pts,fx)+4*u,1.3*u,t,1);}
      // paper flowers planted along each near hill
      if(li>=2){
        const n=li===2?5:li===3?7:9;
        for(let k=0;k<n;k++){const fx=(.04+k/n*.92+hash(k*3.3+li)*.05)*w, wx=fx-sh, col=sp.acc[(k+li)%sp.acc.length];
          if(wx>0&&wx<L.span)tulip(fx,ridgeAt(L.pts,wx)+10*u,(.55+li*.2)*u*(.9+.3*hash(k*2.2)),t,k*1.7+li,col);}
      }
    });
    // butterflies flutter over the foreground
    const nBut=Math.min(5,Math.round(birds()*.6)+1);
    for(let i=0;i<nBut;i++){
      const x=w*(.15+.7*hash(i*2.1))+Math.sin(t*.4+i*2.3)*w*.12, y=h*(.62+.22*hash(i*4.3))+Math.cos(t*.5+i*1.7)*40*u;
      butterfly(x,y,(.9+hash(i*5.1)*.4)*u,t,i*2.9,sp.acc[i%sp.acc.length]);
    }
    if(petals())petalsFall(t);
    // paper vignette for depth
    const vg=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.45,w/2,h/2,Math.max(w,h)*.8);vg.addColorStop(0,'rgba(60,40,80,0)');vg.addColorStop(1,'rgba(60,40,80,.2)');c.fillStyle=vg;c.fillRect(0,0,w,h);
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
    layerKey='';layout();draw();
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
