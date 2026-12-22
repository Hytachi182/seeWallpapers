/* Living Mandelbulb: original ray-marched 3D fractal, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), fallback=document.getElementById('fallback');
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const DETAIL=.7, UNIFORMS=['resolution','twist','eye','seed','view','blend','flow','glow','drift','palette'];
  let settings={speed:1,morph:1,distance:1,palette:0,glow:1,detail:DETAIL,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):24, paused=preview, fps=30;
  let gl=null, uniforms={}, lost=false, relief=1;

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
    return true;
  }

  function draw(){
    if(!gl||lost)return;
    const t=time, morph=num('morph',1,0,2), wide=canvas.width>=canvas.height;
    // Slow sines with unrelated periods: the shape and camera never visibly repeat.
    const blend=.34*morph*(.5-.5*Math.cos(t*.071));
    const turn=t*.052, lift=.15+.6*Math.sin(t*.037+.6), dist=(2.85+.45*Math.sin(t*.029+2))*num('distance',1,.7,1.6)*(wide?1:1.12);
    const eye=[Math.cos(turn)*Math.cos(lift)*dist,Math.sin(lift)*dist,Math.sin(turn)*Math.cos(lift)*dist];
    const f=eye.map(v=>-v/dist), roll=.12*Math.sin(t*.043);
    const flat=Math.hypot(f[0],f[2]), r=[f[2]/flat,0,-f[0]/flat], up=[f[1]*r[2]-f[2]*r[1],f[2]*r[0]-f[0]*r[2],f[0]*r[1]-f[1]*r[0]];
    const cs=Math.cos(roll), sn=Math.sin(roll), x=r.map((v,i)=>v*cs+up[i]*sn), y=up.map((v,i)=>v*cs-r[i]*sn);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
    gl.uniform2f(uniforms.twist,morph*.35*Math.sin(t*.047),morph*1.6*Math.sin(t*.033+.8));
    gl.uniform3fv(uniforms.eye,eye);
    gl.uniformMatrix3fv(uniforms.view,false,[...x,...y,...f]);
    gl.uniform3f(uniforms.seed,.55*Math.sin(t*.041),.62*Math.cos(t*.057),.5*Math.sin(t*.031+2));
    gl.uniform1f(uniforms.blend,blend);
    gl.uniform1f(uniforms.flow,(t*.008)%5);
    gl.uniform1f(uniforms.glow,num('glow',1,0,2));
    gl.uniform1f(uniforms.drift,t%7200);
    gl.uniform1i(uniforms.palette,Math.round(num('palette',0,0,3)));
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
