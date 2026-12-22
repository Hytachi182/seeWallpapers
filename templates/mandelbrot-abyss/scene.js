/* Mandelbrot Abyss: original real-time deep zoom using perturbation theory, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), fallback=document.getElementById('fallback');
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v);};
  const DETAIL=.75, UNIFORMS=['orbit','resolution','shift','radius','spin','flow','glow','veil','orbitLength','maxIterations','palette'];
  // Points on the edge of the set whose surroundings stay intricate all the way down.
  const PLACES=[
    [-0.743643887037158704752,0.131825904205311970493],
    [-0.7756837680090538,0.13646736829469008],
    [0.2931778031530611,0.015096939469292543],
    [-0.1628078090906306,-1.0278367925072223]
  ];
  const HOME=[-.6,0], WIDE=1.45, DEEP=4e-12, DIVE=110, VEIL=3, LIMIT=2600;
  let settings={speed:1,destination:0,palette:0,spin:1,glow:1,detail:DETAIL,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):24, paused=preview, fps=30;
  let gl=null, uniforms={}, lost=false, relief=1, loaded=-1, orbitLength=2;

  function compile(type,source){
    const shader=gl.createShader(type);gl.shaderSource(shader,source.trim());gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(shader));
    return shader;
  }
  function initialize(){
    gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});
    if(!gl)return false;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,'#version 300 es\nvoid main(){gl_Position=vec4(vec2(gl_VertexID%2,gl_VertexID/2)*4.-1.,0.,1.);}'],[gl.FRAGMENT_SHADER,document.getElementById('fragment').textContent]]){
      const shader=compile(type,source);gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)&&!gl.isContextLost())throw new Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    uniforms=Object.fromEntries(UNIFORMS.map(name=>[name,gl.getUniformLocation(program,name)]));
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const [key,value] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,key,value);
    gl.uniform1i(uniforms.orbit,0);loaded=-1;
    return true;
  }

  // The reference orbit is iterated in double precision; the shader only needs single-precision offsets from it.
  function loadOrbit(place){
    if(place===loaded)return;
    loaded=place;
    const [a,b]=PLACES[place], data=new Float32Array((LIMIT+1)*2);
    let x=0,y=0,n=0;
    for(;n<=LIMIT;n++){
      data[n*2]=x;data[n*2+1]=y;
      if(x*x+y*y>16){n++;break;}
      [x,y]=[x*x-y*y+a,2*x*y+b];
    }
    orbitLength=Math.min(n,LIMIT+1);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RG32F,LIMIT+1,1,0,gl.RG,gl.FLOAT,data);
  }

  function draw(){
    if(!gl||lost)return;
    const dive=Math.floor(time/DIVE), local=time-dive*DIVE, chosen=Math.round(num('destination',0,0,4));
    const place=chosen?chosen-1:dive%PLACES.length;
    loadOrbit(place);
    // Constant zoom rate, easing in from the full figure.
    const f=local/DIVE, travel=(f+.06*Math.exp(-f/.06)-.06)/.94, depth=Math.log(WIDE/DEEP)*travel, radius=WIDE*Math.exp(-depth);
    const aim=Math.exp(-depth*1.6)*(1+.6*depth);
    const veil=1-smooth(local/VEIL)*smooth((DIVE-local)/VEIL);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
    gl.uniform2f(uniforms.shift,(HOME[0]-PLACES[place][0])*aim,(HOME[1]-PLACES[place][1])*aim);
    gl.uniform1f(uniforms.radius,radius);
    gl.uniform1f(uniforms.spin,(local*.045)*num('spin',1,0,2));
    gl.uniform1f(uniforms.flow,(time*.012)%1);
    gl.uniform1f(uniforms.glow,num('glow',1,0,2));
    gl.uniform1f(uniforms.veil,veil);
    gl.uniform1i(uniforms.orbitLength,orbitLength);
    gl.uniform1i(uniforms.maxIterations,Math.min(LIMIT,Math.round(700+72*depth)));
    gl.uniform1i(uniforms.palette,Math.round(num('palette',0,0,4)));
    gl.drawArrays(gl.TRIANGLES,0,3);
  }

  function resize(){
    // At most 1920 x 1080 pixels are shaded at full detail, whatever the screen size.
    const ratio=Math.min(devicePixelRatio||1,Math.sqrt(2073600/Math.max(1,innerWidth*innerHeight)))*num('detail',DETAIL,.4,1)*relief;
    const w=Math.max(1,Math.floor(innerWidth*ratio+1e-6)), h=Math.max(1,Math.floor(innerHeight*ratio+1e-6));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    draw();
  }

  const active=()=>gl&&!lost&&!paused&&!document.hidden&&!reduced.matches&&num('speed',1,0,2)>0;
  let frame=0,last=0,elapsed=0,count=0,spent=0;
  function tick(now){
    if(!active()){stop();return;}
    const gap=last?(now-last)/1000:0, dt=Math.min(.1,gap);last=now;elapsed+=dt;
    // If the graphics card cannot keep up for two seconds, shade fewer pixels from then on.
    if(gap){count++;spent+=Math.min(1,gap);}
    if(spent>=2){if(spent/count>1.4*Math.max(1/fps,1/30)&&relief>.4){relief=Math.max(.4,relief*.8);resize();}count=spent=0;}
    if(elapsed+1e-3>=1/fps){time+=elapsed*num('speed',1,0,2);elapsed=0;draw();}
    frame=requestAnimationFrame(tick);
  }
  function stop(){cancelAnimationFrame(frame);frame=0;last=0;elapsed=0;count=spent=0;}
  function start(){stop();if(active())frame=requestAnimationFrame(tick);}
  function boot(){
    let ok=false;
    try{ok=initialize();}catch(error){console.error('Unable to render wallpaper:',error);}
    if(!ok)gl=null;
    fallback.hidden=ok;
    if(ok){resize();start();}
    canvas.dataset.ready='true';
  }
  addEventListener('resize',resize);
  document.addEventListener('visibilitychange',start);
  reduced.addEventListener?.('change',start);
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;stop();fallback.hidden=false;});
  canvas.addEventListener('webglcontextrestored',()=>{lost=false;boot();});
  api?.onSettingsChanged(value=>{if(value&&'detail' in value)relief=1;settings={...settings,...value};resize();start();});
  api?.onPause(()=>{paused=true;stop();});
  api?.onResume(()=>{paused=false;start();});
  api?.onPerformanceChanged(value=>{fps=clamp(Number(value)||30,1,60);start();});
  boot();
})();
