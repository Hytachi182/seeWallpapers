/* Neon Horizon: original code-drawn synthwave landscape, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), g=canvas.getContext('2d',{alpha:false});
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const rgb=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  const PALETTES=[
    {sky:[[3,8,16],[8,34,48]],haze:[30,170,220],sun:[[255,250,0],[255,150,50],[255,30,130]],halo:[255,30,90],low:[92,10,72],high:[36,92,170],line:[255,45,170],peak:[110,195,255]},
    {sky:[[2,10,14],[6,40,40]],haze:[40,220,170],sun:[[240,255,190],[120,240,170],[20,170,190]],halo:[30,220,170],low:[8,54,66],high:[40,128,110],line:[50,240,200],peak:[200,255,190]},
    {sky:[[12,4,8],[42,10,22]],haze:[230,70,60],sun:[[255,230,130],[255,110,40],[200,10,50]],halo:[255,40,30],low:[70,6,20],high:[150,48,40],line:[255,60,70],peak:[255,180,100]},
    {sky:[[7,4,22],[28,14,62]],haze:[130,100,255],sun:[[255,215,255],[230,110,240],[90,60,230]],halo:[170,70,255],low:[40,12,92],high:[104,44,170],line:[180,90,255],peak:[255,150,235]}
  ];
  let settings={speed:1,palette:0,mountains:1,glow:1,stars:1,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):8, paused=preview, fps=30;

  // Repeatable pseudo-random value from 0 to 1 for a pair of integers.
  const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
  const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);
    return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v;};
  // Ground height: nearly flat along the road ahead, rising into jagged ranges on both sides.
  function height(col,row){
    const side=smooth(2.5,11,Math.abs(col)), ridge=noise(col*.23+31,row*.17), jag=hash(col+977,row);
    const spike=Math.pow(hash(col+511,row+89),14)*3.2*side;
    return (side*(Math.pow(ridge,2.2)*7.4+jag*.8*side+spike)+jag*.12*smooth(1,3,Math.abs(col)))*num('mountains',1,0,1.5);
  }

  function sky(w,h,horizon,p,t){
    const back=g.createLinearGradient(0,0,0,horizon);
    back.addColorStop(0,rgb(p.sky[0]));back.addColorStop(1,rgb(p.sky[1]));
    g.fillStyle=back;g.fillRect(0,0,w,h);
    const count=Math.round(260*num('stars',1,0,2)), unit=h/1080;
    for(let i=0;i<count;i++){
      const a=.25+.55*hash(i,3)+.2*Math.sin(t*(.6+hash(i,4)*1.8)+i);
      const size=(.8+Math.pow(hash(i,5),4)*2.4)*unit;
      g.fillStyle=rgb([210,235,255],clamp(a,0,1));
      g.fillRect(hash(i,1)*w,hash(i,2)*horizon*.96,size,size);
    }
    g.save();g.translate(w/2,horizon);g.scale(1.9,1);
    const haze=g.createRadialGradient(0,0,0,0,0,h*.34);
    haze.addColorStop(0,rgb(p.haze,.85));haze.addColorStop(.45,rgb(p.haze,.3));haze.addColorStop(1,rgb(p.haze,0));
    g.fillStyle=haze;g.fillRect(-w,-h*.4,w*2,h*.8);g.restore();
  }

  function sun(w,h,horizon,p,t){
    const radius=Math.min(h*.225,w*.3), cx=w/2, cy=horizon-radius*.9, glow=num('glow',1,0,2);
    const halo=g.createRadialGradient(cx,cy,radius*.9,cx,cy,radius*1.45);
    halo.addColorStop(0,rgb(p.halo,clamp(.7*glow*(.92+.08*Math.sin(t*.9)),0,1)));halo.addColorStop(1,rgb(p.halo,0));
    g.fillStyle=halo;g.beginPath();g.arc(cx,cy,radius*1.45,0,Math.PI*2);g.fill();
    const face=g.createLinearGradient(0,cy-radius,0,cy+radius);
    face.addColorStop(0,rgb(p.sun[0]));face.addColorStop(.3,rgb(p.sun[0]));face.addColorStop(.62,rgb(p.sun[1]));face.addColorStop(1,rgb(p.sun[2]));
    // The disc is painted in slices, leaving gaps that widen towards the bottom and drift downwards.
    g.save();g.beginPath();g.arc(cx,cy,radius,0,Math.PI*2);g.clip();
    const top=cy-radius*.2, pitch=radius*.14, shift=(t*.22%1)*pitch;
    g.fillStyle=face;g.fillRect(cx-radius,cy-radius,radius*2,top+shift-(cy-radius));
    for(let y=top+shift-pitch;y<cy+radius;y+=pitch){
      const gap=pitch*clamp((y-top)/(radius*1.25),0,.78);
      const from=Math.max(top,y+gap);
      if(y+pitch>from)g.fillRect(cx-radius,from,radius*2,y+pitch-from);
    }
    g.restore();
  }

  function land(w,h,horizon,p,t){
    const glow=num('glow',1,0,2), focal=h*.86, eye=1.45, near=1.6, depth=34;
    const floor=g.createLinearGradient(0,horizon,0,h);
    floor.addColorStop(0,rgb(mix(p.low,p.haze,.4)));floor.addColorStop(.3,rgb(mix(p.low,p.sky[0],.45)));floor.addColorStop(1,rgb(mix(p.low,p.sky[0],.3)));
    const travel=t*1.7, first=Math.floor(travel), offset=travel-first;
    const reach=z=>Math.ceil(z*w/2/focal)+2;
    const point=(col,i,row)=>{const z=near+i-offset, y=height(col,row);
      return {x:w/2+col*focal/Math.max(.35,z),y:horizon+(eye-y)*focal/Math.max(.35,z),h:y};};
    // Ground plane beneath the farthest row, so no sky shows between the cells.
    const edge=horizon+eye*focal/(near+depth-offset);
    g.fillStyle=floor;g.fillRect(0,edge,w,h-edge);
    g.lineJoin='round';
    for(let i=depth-1;i>=0;i--){
      const row=first+i, z=near+i-offset, cols=reach(z+1), fog=smooth(12,depth,z);
      let previous=[point(-cols,i,row),point(-cols,i+1,row+1)];
      const low=new Path2D(), high=new Path2D(), facets=new Map();
      for(let col=-cols;col<cols;col++){
        const a=previous[0], d=previous[1], b=point(col+1,i,row), c=point(col+1,i+1,row+1);
        previous=[b,c];
        if(Math.min(a.x,b.x,c.x,d.x)>w||Math.max(a.x,b.x,c.x,d.x)<0)continue;
        for(const [q,r,s,half] of [[a,b,c,0],[a,c,d,1]]){
          const lift=(q.h+r.h+s.h)/3, tall=smooth(.6,3.6,lift);
          // Facets turned away from the sun are darker.
          const slope=clamp((r.h-q.h+s.h-q.h)*(col<0?1:-1)*.22,-.28,.34);
          let colour=mix(p.low,p.high,tall).map(v=>v*(.82+slope+half*.1+hash(col+half*101,row)*.16));
          colour=mix(colour,p.haze,fog*.55);
          // Facets of nearly the same colour share one path, which is far cheaper than painting each alone.
          const key=rgb(colour.map(v=>clamp(Math.round(v/10)*10,0,255)));
          let patch=facets.get(key);
          if(!patch)facets.set(key,patch=new Path2D());
          patch.moveTo(q.x,q.y);patch.lineTo(r.x,r.y);patch.lineTo(s.x,s.y);patch.closePath();
        }
        // Each cell draws its far edge, its left edge and, up in the mountains, one diagonal.
        const path=(a.h+b.h+c.h+d.h)/4>1.3?high:low;
        path.moveTo(a.x,a.y);path.lineTo(d.x,d.y);path.lineTo(c.x,c.y);
        if(path===high){path.moveTo(a.x,a.y);path.lineTo(c.x,c.y);}
      }
      g.lineWidth=1;
      for(const [colour,patch] of facets){g.fillStyle=g.strokeStyle=colour;g.fill(patch);g.stroke(patch);}
      const unit=h/1080, thick=clamp(9/z,.8,3.2)*unit, fade=1-fog*.65;
      for(const [path,colour] of [[low,p.line],[high,p.peak]]){
        if(glow>0){g.strokeStyle=rgb(colour,clamp(.16*glow*fade,0,1));g.lineWidth=thick*(3+2.5*glow);g.stroke(path);}
        g.strokeStyle=rgb(mix(colour,p.haze,fog*.5),.95*fade);g.lineWidth=thick;g.stroke(path);
      }
    }
  }

  function draw(){
    const w=canvas.width, h=canvas.height, p=PALETTES[Math.round(num('palette',0,0,3))], horizon=h*.54;
    sky(w,h,horizon,p,time);
    sun(w,h,horizon,p,time);
    land(w,h,horizon,p,time);
  }

  function resize(){
    // At most 1920 x 1080 pixels are painted, whatever the screen size.
    const ratio=Math.min(devicePixelRatio||1,Math.sqrt(2073600/Math.max(1,innerWidth*innerHeight)));
    const w=Math.max(1,Math.floor(innerWidth*ratio+1e-6)), h=Math.max(1,Math.floor(innerHeight*ratio+1e-6));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    draw();
  }

  const active=()=>!paused&&!document.hidden&&!reduced.matches&&num('speed',1,0,2)>0;
  let frame=0,last=0,elapsed=0;
  function tick(now){
    if(!active()){stop();return;}
    elapsed+=last?Math.min(.1,(now-last)/1000):0;last=now;
    if(elapsed+1e-3>=1/fps){time+=elapsed*num('speed',1,0,2);elapsed=0;draw();}
    frame=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=0;elapsed=0;}
  function start(){stop();if(active())frame=requestAnimationFrame(tick);}
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener?.('change',start);
  api?.onSettingsChanged(value=>{settings={...settings,...value};draw();start();});
  api?.onPause(()=>{paused=true;stop();});
  api?.onResume(()=>{paused=false;start();});
  api?.onPerformanceChanged(value=>{fps=clamp(Number(value)||30,1,60);start();});
  resize();start();
  canvas.dataset.ready='true';
})();
