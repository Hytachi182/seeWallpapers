/* Ink Mountains: original code-drawn ink wash landscape, no external assets or network requests. */
(() => {
  'use strict';
  const canvas=document.querySelector('canvas'), gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true});
  if(!gl){document.querySelector('#fallback').hidden=false;canvas.dataset.ready='true';return;}
  const api=window.seeWallpaper, reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const params=new URLSearchParams(location.search), preview=params.has('preview');
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
  let settings={speed:1,season:0,mist:1,paper:0,...api?.getSettings?.()};
  const num=(key,fallback,a,b)=>Number.isFinite(Number(settings[key]))&&settings[key]!==''&&settings[key]!==null?clamp(Number(settings[key]),a,b):fallback;
  const season=()=>Math.round(num('season',0,0,3)), paper=()=>Math.round(num('paper',0,0,3));

  // One painting: strokes until 46 s, a long rest, then the ink dissolves and the next landscape begins.
  const CYCLE=104, FADE=92, DETAIL=27, DETAIL_SPAN=20, BOAT=45, CRANES=48;
  const PAPERS=[
    {paper:[.925,.89,.815],ink:[.085,.085,.1],sun:[.77,.2,.13]},
    {paper:[.85,.755,.6],ink:[.13,.085,.06],sun:[.7,.17,.09]},
    {paper:[.79,.85,.805],ink:[.05,.12,.13],sun:[.8,.27,.17]},
    {paper:[.055,.075,.125],ink:[.74,.8,.88],sun:[.97,.94,.82]}
  ];
  let time=preview?clamp(Number(params.get('preview'))||0,0,86400):reduced.matches||num('speed',1,0,2)===0?62:3, paused=preview, fps=30;

  // Repeatable random values: hash(x, y) for noise, random(seed) for a sequence.
  const hash=(x,y)=>{let h=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
  const random=seed=>{let n=0;return (a=0,b=1)=>a+(b-a)*hash(++n,seed*7919+13);};
  const noise=(x,s)=>{const i=Math.floor(x);return lerp(hash(i,s),hash(i+1,s),smooth(0,1,x-i))*2-1;};
  const rough=(x,s)=>noise(x,s)+noise(x*2.1,s+1)*.5+noise(x*4.3,s+2)*.25;

  // ---- Shaders ----
  const QUAD=`#version 300 es
    in vec2 at; out vec2 uv; void main(){uv=vec2(at.x*.5+.5,.5-at.y*.5);gl_Position=vec4(at,0.,1.);}`;
  const NOISE=`
    float hash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}`;
  // Runs once per painting: ink density and coverage of the four ranges, plus the paper texture.
  const BAKE=`#version 300 es
    precision highp float; in vec2 uv; out vec4 result;
    uniform sampler2D ridges; uniform float aspect,seed,snow; uniform int mode; uniform vec4 bases;
    ${NOISE}
    float ridge(int k){float x=clamp(uv.x,0.,1.)*2047.;int i=int(x);
      return mix(texelFetch(ridges,ivec2(i,k),0).r,texelFetch(ridges,ivec2(min(i+1,2047),k),0).r,fract(x));}
    float rock(vec2 p){float a=fbm(p),b=1.-abs(2.*fbm(p*1.7+11.)-1.);return a*.6+b*.5;}
    void main(){
      vec2 p=vec2(uv.x*aspect,uv.y);
      if(mode==2){
        float fibre=vn(vec2(p.x*90.+fbm(p*9.)*16.,p.y*620.))*.5+vn(vec2(p.x*640.,p.y*110.+fbm(p*8.+3.)*16.))*.5;
        result=vec4(fibre*.6+hash(floor(p*1080.))*.4,fbm(p*vec2(1.7,3.6)+seed),fbm(p*24.+seed*2.),fbm(p*5.+seed*3.));return;}
      vec4 ink=vec4(0.),cover=vec4(0.);
      for(int k=0;k<4;k++){
        float f=float(k),top=ridge(k)+(fbm(p*70.+f*9.)-.5)*.007,rise=bases[k]-top,d=uv.y-top;
        float there=smoothstep(.012,.07,rise);
        cover[k]=smoothstep(-.0008,.0016,d)*there;
        if(mode==1||d<-.004)continue;
        // Relief: a noise height field stretched down the slope and lit from the open side of the picture.
        float zoom=mix(9.,5.,f/3.);
        vec2 q=vec2(p.x*zoom+(d*1.5)*sin(p.x*7.+f*2.+seed),(uv.y*.42-top*.12)*zoom)+seed*1.7+f*13.;
        float here=rock(q),lit=rock(q+vec2(.09,-.05)),shade=clamp((here-lit)*3.2+.32,0.,1.);
        float crease=pow(smoothstep(.35,.95,1.-abs(2.*fbm(q*vec2(1.5,.8)+5.)-1.)),5.);
        float dry=smoothstep(.42,.75,vn(vec2(p.x*230.+d*70.,uv.y*34.+f*7.)))*.55+.45;
        float wash=exp(-max(d,0.)/mix(.085,.17,f/3.));
        float edge=exp(-max(d,0.)/(.0022+.0028*vn(vec2(p.x*22.,f))))*(.45+.75*vn(vec2(p.x*13.+4.,f+3.)));
        float deep=d/max(rise,.02)+(fbm(p*vec2(3.,7.)+f*5.+seed)-.5)*.5;
        float fade=1.-smoothstep(k==3?.45:.16,k==3?1.15:.8,deep);
        float body=wash*.34+shade*.62*dry+crease*.38*dry;
        if(snow>.5){float cap=smoothstep(.0,.16,d+(here-.55)*.22);body=mix(shade*shade*.3,body*.95,cap);}
        float tone=k==0?.27:k==1?.46:k==2?.88:1.12;
        ink[k]=clamp((body*fade+edge*.85*(1.-smoothstep(.55,1.,deep)))*tone*cover[k],0.,1.);
      }
      result=mode==0?ink:cover;
    }`;
  const VIEW=`#version 300 es
    precision highp float; in vec2 uv; out vec4 colour;
    uniform sampler2D inks,covers,texturing,details,arrival;
    uniform float aspect,t,mist,side,snow,night,drift; uniform vec3 paperColour,inkColour,sunColour; uniform vec3 disc;
    // How far the ink has settled at a point the brush reaches at time a; wet ink is darker.
    vec2 settle(float a){float s=t-a;return vec2(smoothstep(0.,1.5,s),1.+.4*exp(-max(s,0.)*.45));}
    void main(){
      vec2 p=vec2(uv.x*aspect,uv.y); vec4 tex=texture(texturing,uv);
      float grain=tex.r,blot=tex.b,cloud=tex.a;
      vec3 c=paperColour*(.955+.085*grain)*(1.-.09*(cloud-.5));
      vec2 v=uv-.5; c*=1.-dot(v,v)*mix(.24,.5,night);
      float gone=smoothstep(0.,1.,(t-${FADE.toFixed(1)}-cloud*5.)/6.);
      float across=side>0.?1.-uv.x:uv.x, bleed=(blot-.5)*3.6+(cloud-.5)*2.6;
      float m=texture(texturing,vec2(uv.x*.8+drift*.004,uv.y)).g, n=texture(texturing,vec2(uv.x*.6-drift*.0027+.3,uv.y*.9+.05)).g;
      float haze=smoothstep(.3,.72,m*.55+n*.55);
      // Sky wash, heavier in winter so that the snow stays bright.
      float sky=(.05+.24*snow)*smoothstep(.8,.05,uv.y+(cloud-.5)*.5)*settle(1.+uv.y*3.+bleed).x;
      c=mix(c,inkColour,sky*(1.-gone)*(.6+.8*m));
      float r=distance(p,disc.xy)/disc.z+(blot-.5)*.05;
      if(night>.5)c+=sunColour*.2*exp(-max(r-1.,0.)*1.5)*settle(1.).x*(1.-gone);
      c=mix(c,sunColour,smoothstep(1.,.965,r)*settle(.6+r*2.2+bleed*.5).x*(.78+.16*grain)*(1.-.22*cloud*(1.-night))*(1.-gone));
      vec4 ink=texture(inks,uv),cover=texture(covers,uv); vec4 begin=vec4(2.,7.5,14.,21.5);
      for(int k=0;k<4;k++){
        float reach=k==3?1.-across:across;
        vec2 s=settle(begin[k]+reach*6.5+uv.y*3.+bleed);
        float amount=ink[k]*s.y*(.8+.4*grain);
        // Each nearer range leaves clean paper in front of the one behind it.
        vec3 ground=paperColour*(.955+.085*grain)*(1.-dot(v,v)*mix(.24,.5,night));
        vec3 painted=mix(ground,inkColour,1.-exp(-amount*1.95));
        float keep=cover[k]*s.x*(1.-gone);
        c=mix(c,painted,keep);
        float low=float(k)*.1+.42;
        float veil=k==3?0.:haze*mist*.75*smoothstep(low-.24,low+.08,uv.y)*smoothstep(low+.4,low+.16,uv.y);
        c=mix(c,ground,clamp(veil,0.,.96));
      }
      vec4 d=texture(details,uv); float a=texture(arrival,uv).r*${DETAIL_SPAN.toFixed(1)}+${DETAIL.toFixed(1)};
      vec2 s=settle(a+(blot-.5)*.7);
      float k=s.x*(1.-gone)*(.86+.24*grain);
      c=c*(1.-min(d.a*k,1.))+d.rgb*k;
      colour=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5)/255.,1.);
    }`;
  const SHAPE_V=`#version 300 es
    in vec2 at; in vec4 tint; out vec4 ink; uniform float aspect;
    void main(){ink=tint;gl_Position=vec4(at.x/aspect*2.-1.,1.-at.y*2.,0.,1.);}`;
  const SHAPE_F=`#version 300 es
    precision mediump float; in vec4 ink; out vec4 colour; void main(){colour=vec4(ink.rgb*ink.a,ink.a);}`;
  function program(vertex,fragment){
    const p=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost())throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
    }
    gl.bindAttribLocation(p,0,'at');gl.bindAttribLocation(p,1,'tint');gl.linkProgram(p);
    const cache={};
    return {p,u:name=>name in cache?cache[name]:cache[name]=gl.getUniformLocation(p,name)};
  }
  let bake,view,shape,quad,shapes,tex,frameBuffer;
  function setup(){
    bake=program(QUAD.replace('.5-at.y','.5+at.y'),BAKE);view=program(QUAD,VIEW);shape=program(SHAPE_V,SHAPE_F);
    quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    shapes=gl.createBuffer();frameBuffer=gl.createFramebuffer();tex={};
    ['inks','covers','texturing','details','arrival','ridges'].forEach((name,unit)=>{
      tex[name]={unit,id:gl.createTexture()};gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex[name].id);
      const filter=name==='ridges'?gl.NEAREST:gl.LINEAR, wrap=name==='texturing'?gl.MIRRORED_REPEAT:gl.CLAMP_TO_EDGE;
      for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,filter],[gl.TEXTURE_MAG_FILTER,filter],[gl.TEXTURE_WRAP_S,wrap],[gl.TEXTURE_WRAP_T,wrap]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    });
  }
  function fill(){gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);}

  // ---- Composition: x runs from 0 to aspect, y from 0 (top) to 1 ----
  const BASES=[.62,.69,.8,1.06];
  function compose(index,aspect){
    const r=random(index+1), side=hash(index,77)<.5?-1:1, X=f=>side>0?f:1-f, wide=clamp(aspect,.75,1.9);
    const peaks=[[],[],[],[]];
    const add=(k,f,w,h,p)=>peaks[k].push({c:X(f)*aspect,w:w*wide/1.78,h,p});
    for(let i=0;i<6;i++)add(0,.02+i*.19+r(-.05,.05),r(.1,.19),r(.1,.25),r(1.2,1.9));
    for(let i=0;i<4;i++)add(1,.5+i*.16+r(-.05,.05),r(.1,.17),r(.2,.4),r(1.3,2.2));
    add(2,r(.72,.82),r(.15,.2),r(.54,.63),r(1.5,2.3));add(2,r(.93,1),r(.17,.24),r(.38,.52),r(1.3,2));add(2,r(.56,.63),r(.1,.14),r(.24,.36),r(1.4,2.2));
    add(3,r(.02,.08),r(.42,.52),r(.33,.38),r(1.7,2.3));add(3,r(.87,.95),r(.26,.36),r(.23,.28),r(1.9,2.4));
    const height=(k,x)=>{
      let sum=0;for(const q of peaks[k]){const u=Math.abs(x-q.c+rough(x*5,index*31+k)*.018)/q.w;sum+=Math.pow(q.h*Math.exp(-Math.pow(u,q.p)*1.1),5);}
      const h=Math.pow(sum,.2);
      return BASES[k]-h-(rough(x*9,index*53+k*7)*.035+rough(x*34,index*59+k*7)*.009)*smooth(.02,.3,h);
    };
    return {index,aspect,side,X,height,r,disc:[X(r(.27,.36))*aspect,r(.2,.27),r(.066,.082)*Math.min(1,aspect/1.2)]};
  }

  // ---- Brushwork: every mark is painted on the ink canvas and, slightly wider, on the canvas of arrival times ----
  const inkCanvas=document.createElement('canvas'), timeCanvas=document.createElement('canvas');
  // Software canvases: GPU antialiasing is not repeatable from one load to the next.
  const ink=inkCanvas.getContext('2d',{willReadFrequently:true}), when=timeCanvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const css=(c,a)=>`rgba(${c.map(v=>Math.round(clamp(v,0,1)*255)).join()},${a})`;
  const stampTime=t=>{const v=Math.round(clamp(t,0,1)*255);return `rgb(${v},${v},${v})`;};
  function outline(points,widthAt){
    const left=[],right=[],n=points.length;
    for(let i=0;i<n;i++){
      const a=points[Math.max(0,i-1)],b=points[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,w=widthAt(i/(n-1))/2;
      left.push([points[i][0]-dy/l*w,points[i][1]+dx/l*w]);right.push([points[i][0]+dy/l*w,points[i][1]-dx/l*w]);
    }
    return left.concat(right.reverse());
  }
  const trace=(g,points)=>{g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));};
  function stroke(points,widthAt,colour,alpha,from,to){
    ink.fillStyle=css(colour,alpha);trace(ink,outline(points,widthAt));ink.closePath();ink.fill();
    when.lineCap='round';
    for(let i=1;i<points.length;i++){
      const f=i/(points.length-1);when.strokeStyle=stampTime(lerp(from,to,f));when.lineWidth=widthAt(f)+.007;
      trace(when,[points[i-1],points[i]]);when.stroke();
    }
  }
  function dab(x,y,rx,ry,turn,colour,alpha,at){
    ink.fillStyle=css(colour,alpha);ink.beginPath();ink.ellipse(x,y,rx,ry,turn,0,Math.PI*2);ink.fill();
    when.fillStyle=stampTime(at);when.beginPath();when.ellipse(x,y,rx+.004,ry+.004,turn,0,Math.PI*2);when.fill();
  }
  const curve=(a,b,c,n=10)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;return [u*u*a[0]+2*u*t*b[0]+t*t*c[0],u*u*a[1]+2*u*t*b[1]+t*t*c[1]];});

  function smallTree(x,y,size,tone,at,r,p){
    stroke([[x,y+size*.08],[x+r(-.05,.05)*size,y-size*.5],[x+r(-.08,.08)*size,y-size]],f=>size*lerp(.075,.02,f),p.ink,tone,at,at+.01);
    for(let i=0;i<7;i++){
      const f=i/6, span=size*lerp(.12,.4,f)*r(.7,1.15), yy=y-size*lerp(1.02,.28,f);
      stroke(curve([x-span,yy+size*.05],[x,yy-size*.09],[x+span,yy+size*.06],6),q=>size*.09*Math.sin(Math.PI*clamp(q,.06,.94)),p.ink,tone*r(.65,.95),at+.004*i,at+.004*i+.01);
    }
  }

  function heroTree(scene,p,kind){
    const {r,X,height,side,aspect}=scene, lean=side, scale=Math.min(1,aspect/1.25);
    const x=X(.135)*aspect, y=height(3,x)+.03, size=.43*scale, leaves=[], limbs=[];
    function branch(ax,ay,angle,length,width,level,from){
      const bend=r(-.55,.55)+(level?0:.35*lean), mx=ax+Math.cos(angle)*length*.5+Math.cos(angle+1.57)*length*bend*.35, my=ay+Math.sin(angle)*length*.5+Math.sin(angle+1.57)*length*bend*.35;
      const end=angle+bend*.5, bx=ax+Math.cos(end)*length, by=ay+Math.sin(end)*length, to=from+length*.32;
      const points=curve([ax,ay],[mx,my],[bx,by],14).map(([px,py],i)=>[px+noise(i*.9,level*17+Math.round(ax*999))*width*.16,py]);
      stroke(points,f=>lerp(width,width*.52,f)*(1+.22*noise(f*9,Math.round(ay*999)))*(level?1:1+1.1*Math.pow(1-f,7))*(level||f>0?1:.1),p.ink,.9,from,to);
      limbs.push([points,width,from,to]);
      // Dry bristle marks along the trunk.
      if(level<2)for(let j=0;j<5;j++){const o=r(-.3,.3);stroke(points.slice(j*2,j*2+5).map(([px,py])=>[px+width*o,py]),()=>width*.05,p.paper,.3,to,to+.01);}
      if(level>=2)leaves.push([bx,by,from+length*.32]);
      if(level>=3)return;
      const count=level===0?4:3;
      for(let i=0;i<count;i++){
        const f=lerp(level?.4:.42,1,(i+1)/count), q=points[Math.round(f*14)], turn=(i%2?1:-1)*r(.45,1.05)*(level?.85:1);
        branch(q[0],q[1],kind===0?lerp(end+turn,turn>0?0.02:-3.12,.38):end+turn*.85,length*r(.5,.68),width*lerp(.62,.42,f),level+1,from+(to-from)*f);
      }
    }
    branch(x,y,-Math.PI/2+lean*.2,size*.52,.036*scale,0,.12);
    // Roots, grass and moss settle the trunk into the ground.
    for(let i=0;i<7;i++){const o=(i-3)*.013*scale;stroke(curve([x+o*.25,y-.035*scale],[x+o*.9,y-.012*scale],[x+o*2.1,height(3,x+o*2.1)+.02],7),f=>lerp(.011,.002,f)*scale,p.ink,.85,.13,.15);}
    for(let i=0;i<26;i++){const gx=x+r(-.05,.05)*scale,gy=height(3,gx)+r(.004,.03),l=r(.012,.028)*scale;stroke(curve([gx,gy],[gx+r(-.004,.004),gy-l*.6],[gx+r(-.014,.014),gy-l],5),q=>lerp(.0026,.0005,q),p.ink,r(.5,.85),.2,.23);}
    leaves.sort((a,b)=>a[2]-b[2]);
    for(const [lx,ly,at0] of leaves){
      const at=clamp(at0+.2,0,.86);
      if(kind===0||kind===3){
        // Pine needles: a flat pad of fans, with snow resting on it in winter.
        for(let c=0;c<4;c++){
          const cx=lx+r(-.034,.034)*scale, cy=ly+r(-.012,.01)*scale, green=[lerp(p.ink[0],.16,.45),lerp(p.ink[1],p.night?.62:.27,.5),lerp(p.ink[2],p.night?.6:.24,.45)];
          dab(cx,cy-.006*scale,.026*scale,.009*scale,0,green,.24,at);
          for(let i=0;i<17;i++){
            const a=-Math.PI*(i+.5)/17+r(-.1,.1), l=r(.014,.023)*scale;
            stroke([[cx,cy],[cx+Math.cos(a)*l*1.25,cy+Math.sin(a)*l]],f=>lerp(.0017,.0005,f)*scale,i%3?p.ink:green,.78,at+c*.012,at+c*.012+.01);
          }
          if(kind===3)dab(cx,cy-.014*scale,.024*scale,.0062*scale,r(-.12,.12),p.snow,.93,at+.09);
        }
      }else{
        const tones=kind===1?[[.93,.62,.68],[.86,.42,.52],[.97,.8,.82]]:[[.74,.15,.08],[.86,.33,.1],[.56,.08,.07]];
        for(let i=0;i<30;i++){
          const a=r(0,6.283), d=Math.sqrt(r())*.05*scale, s=r(.0028,.0072)*scale;
          dab(lx+Math.cos(a)*d*1.25,ly+Math.sin(a)*d*.8,s*1.25,s*.9,a,tones[Math.floor(r(0,3))],r(.4,.85),at+r(0,.1));
        }
      }
    }
    // Foliage covers the limbs but must not delay them, or loose pieces of branch would appear first.
    for(const [points,width,from,to] of limbs)for(let i=1;i<points.length;i++){
      const f=i/(points.length-1);when.strokeStyle=stampTime(lerp(from,to,f));when.lineWidth=lerp(width,width*.52,f)*1.2+.002;trace(when,[points[i-1],points[i]]);when.stroke();
    }
  }

  function pavilion(x,y,s,p,at,storeys){
    for(let k=0;k<storeys;k++){
      const w=s*(1-k*.17), base=y-k*s*.62, eave=base-s*.42, from=at+k*.03;
      for(const o of [-.62,-.24,.24,.62])stroke([[x+o*w,base],[x+o*w,eave]],()=>s*.045,p.ink,.85,from,from+.01);
      stroke([[x-w*.8,base],[x+w*.8,base]],()=>s*.05,p.ink,.8,from,from+.01);
      stroke([[x-w*.64,base-s*.12],[x+w*.64,base-s*.12]],()=>s*.02,p.ink,.7,from,from+.01);
      // Upturned roof.
      const roof=[...curve([x-w*1.12,eave-s*.09],[x-w*.5,eave+s*.02],[x,eave-s*(k===storeys-1?.52:.3)],8),...curve([x,eave-s*(k===storeys-1?.52:.3)],[x+w*.5,eave+s*.02],[x+w*1.12,eave-s*.09],8)];
      ink.fillStyle=css(p.ink,.9);trace(ink,[...roof,[x+w*.7,eave+s*.05],[x-w*.7,eave+s*.05]]);ink.closePath();ink.fill();
      when.fillStyle=stampTime(from+.015);when.fillRect(x-w*1.2,eave-s*.6,w*2.4,s*.7);
    }
    const top=y-(storeys-1)*s*.62-s*.9;stroke([[x,top+s*.06],[x,top-s*.17]],f=>s*lerp(.08,.02,f),p.ink,.9,at+.08,at+.09);
  }

  function paintDetails(scene,w,h){
    const {r,X,height,aspect,side}=scene, look=PAPERS[paper()], kind=season(), p={ink:look.ink,paper:look.paper,night:paper()===3,snow:paper()===3?[.86,.91,.97]:[.985,.98,.965]};
    inkCanvas.width=w;inkCanvas.height=h;timeCanvas.width=Math.ceil(w/2);timeCanvas.height=Math.ceil(h/2);
    ink.setTransform(h,0,0,h,0,0);when.setTransform(h/2,0,0,h/2,0,0);
    when.fillStyle='#000';when.fillRect(0,0,aspect,1);
    const slope=(k,x)=>Math.abs(height(k,x+.01)-height(k,x-.01))/.02;
    // Distant trees and moss dots on the main mountain.
    for(let i=0;i<90;i++){
      const k=i<62?2:1, x=X(k===2?r(.5,1):r(.42,1))*aspect, y=height(k,x);
      if(BASES[k]-y<.12||slope(k,x)>2.2)continue;
      smallTree(x,y+.003,r(.017,.034)*(k===2?1:.6),k===2?.72:.34,r(0,.22),r,p);
    }
    for(let i=0;i<230;i++){
      const x=X(r(.5,1))*aspect, y=height(2,x), rise=BASES[2]-y;if(rise<.1)continue;
      dab(x,y+r(.001,.008)+Math.pow(r(),3)*rise*.4,r(.0013,.0036),r(.001,.0023),r(-.4,.4),p.ink,r(.2,.62),r(.05,.28));
    }
    // Water: a few long broken strokes in the open middle.
    for(let i=0;i<24;i++){
      const f=r(), y=lerp(.775,.96,Math.pow(f,.8)), x=X(lerp(.3,.72,r()))*aspect, l=lerp(.05,.17,f)*r(.6,1.4)*Math.min(1,aspect), o=r(-.003,.003);
      if(y>height(3,x-l)-.012||y>height(3,x+l)-.012)continue;
      stroke(curve([x-l,y],[x,y+o],[x+l,y+o*.4],12),q=>lerp(.0009,.0026,f)*Math.sin(Math.PI*clamp(q,.04,.96))*(1+.6*noise(q*14,i)),p.ink,lerp(.16,.4,f),.3+f*.2,.36+f*.2);
    }
    // A pavilion or pagoda on the far shoulder of the main mountain or on the low bank.
    let site=X(.86)*aspect;for(let f=.8;f<.93;f+=.01)if(height(3,X(f)*aspect)<height(3,site))site=X(f)*aspect;
    pavilion(site,height(3,site)+.006,.034*Math.min(1,aspect/1.2),p,.34,scene.index%2?1:3);
    for(let i=0;i<6;i++){const x=site+(i<3?-1:1)*r(.075,.17);smallTree(x,height(3,x)+.006,r(.055,.095)*Math.min(1,aspect/1.2),.85,.4+i*.015,r,p);}
    // Grass and stones on the near bank.
    for(let i=0;i<70;i++){
      const x=X(r(0,.36))*aspect, y=height(3,x)+.004+Math.pow(r(),2)*.1, l=r(.01,.03), a=-1.57+r(-.6,.6);
      stroke(curve([x,y],[x+Math.cos(a)*l*.5,y-l*.6],[x+Math.cos(a)*l*1.3,y-l*.9],5),q=>lerp(.0022,.0004,q),p.ink,r(.35,.75),.2+r(0,.35),.22+r(.35,.4));
    }
    heroTree(scene,p,kind);
    // Red seal with the character for mountain.
    const q=.036*Math.min(1,aspect), sx=X(.955)*aspect-q/2, sy=.075, red=[.74,.13,.1];
    ink.fillStyle=css(red,.9);ink.beginPath();ink.roundRect(sx,sy,q,q,q*.12);ink.fill();
    when.fillStyle=stampTime(.97);when.fillRect(sx-.004,sy-.004,q+.008,q+.008);
    ink.strokeStyle=css([.95,.91,.84],.95);ink.lineWidth=q*.09;ink.lineCap='round';
    trace(ink,[[sx+q*.22,sy+q*.44],[sx+q*.22,sy+q*.76],[sx+q*.78,sy+q*.76],[sx+q*.78,sy+q*.44]]);ink.stroke();
    trace(ink,[[sx+q*.5,sy+q*.2],[sx+q*.5,sy+q*.74]]);ink.stroke();
  }

  let scene=null, sceneKey='';
  function build(index,w,h){
    const key=[index,w,h,season(),paper()].join();if(key===sceneKey)return;sceneKey=key;
    scene=compose(index,w/h);
    const line=new Float32Array(2048*4);
    for(let k=0;k<4;k++)for(let i=0;i<2048;i++)line[k*2048+i]=scene.height(k,i/2047*scene.aspect);
    gl.disable(gl.BLEND);gl.useProgram(bake.p);
    gl.activeTexture(gl.TEXTURE0+tex.ridges.unit);gl.bindTexture(gl.TEXTURE_2D,tex.ridges.id);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,2048,4,0,gl.RED,gl.FLOAT,line);
    gl.uniform1i(bake.u('ridges'),tex.ridges.unit);gl.uniform1f(bake.u('aspect'),scene.aspect);
    gl.uniform1f(bake.u('seed'),index%97*3.17+1);gl.uniform1f(bake.u('snow'),season()===3?1:0);gl.uniform4fv(bake.u('bases'),BASES);
    gl.bindFramebuffer(gl.FRAMEBUFFER,frameBuffer);gl.viewport(0,0,w,h);
    ['inks','covers','texturing'].forEach((name,mode)=>{
      gl.activeTexture(gl.TEXTURE0+tex[name].unit);gl.bindTexture(gl.TEXTURE_2D,tex[name].id);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex[name].id,0);
      gl.uniform1i(bake.u('mode'),mode);fill();
    });
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    paintDetails(scene,w,h);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    for(const [name,source] of [['details',inkCanvas],['arrival',timeCanvas]]){
      gl.activeTexture(gl.TEXTURE0+tex[name].unit);gl.bindTexture(gl.TEXTURE_2D,tex[name].id);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    }
  }

  // ---- Moving marks: boat, cranes and whatever falls from the sky, as triangles ----
  let mesh=[];
  const corner=(q,c,a)=>mesh.push(q[0],q[1],c[0],c[1],c[2],a);
  function ribbon(points,widthAt,c,a){
    const o=outline(points,widthAt),n=points.length;
    for(let i=0;i<n-1;i++){const l=o[i],l2=o[i+1],r=o[2*n-1-i],r2=o[2*n-2-i];corner(l,c,a);corner(r,c,a);corner(l2,c,a);corner(l2,c,a);corner(r,c,a);corner(r2,c,a);}
  }
  function boat(t,look,alpha){
    const {side,aspect,X}=scene, s=.052*Math.min(1,aspect), way=(t-BOAT)*.0019;
    const cx=X(.42)*aspect+side*way*Math.min(1,aspect), cy=.835+Math.sin(t*.8)*.0014, tilt=Math.sin(t*.63)*.022;
    const at=(x,y)=>[cx+side*(x*Math.cos(tilt)-y*Math.sin(tilt))*s,cy+(x*Math.sin(tilt)+y*Math.cos(tilt))*s], c=look.ink;
    const line=(pts,w,a=.92)=>ribbon(pts.map(([x,y])=>at(x,y)),f=>w(f)*s,c,a*alpha);
    line(curve([-1.25,-.13],[0,.3],[1.3,-.2],14),f=>.03+.17*Math.sin(Math.PI*f));
    // Woven shelter.
    line(curve([-.5,-.02],[-.12,-.72],[.28,-.02],10),()=>.055);
    line(curve([-.42,-.12],[-.12,-.5],[.2,-.12],8),f=>.25*Math.sin(Math.PI*f),.45);
    // Fisherman with a straw hat and a pole.
    line([[.72,-.04],[.74,-.28],[.69,-.46]],f=>lerp(.24,.12,f));
    line([[.42,-.47],[.68,-.62],[.96,-.46]],f=>.02+.13*Math.sin(Math.PI*f));
    line([[.72,-.3],[.92,-.33]],()=>.05);
    line(curve([.86,-.3],[1.4,-.95],[1.95,-1],10),f=>lerp(.034,.012,f));
    line([[1.95,-1],[1.96,.12]],()=>.008,.55);
    for(let i=0;i<4;i++){const y=.17+i*.1,o=Math.sin(t*1.1+i*1.7)*.09;line([[-.95+i*.17+o,y],[o,y+.012],[1.05-i*.2+o,y]],f=>.034*Math.sin(Math.PI*clamp(f,.05,.95)),.3-i*.055);}
  }
  function cranes(t,look,alpha){
    const {side,aspect,index}=scene, s=.031*Math.min(1,aspect/1.1), c=look.ink, course=(t-CRANES)*.021;
    for(let i=0;i<6;i++){
      const rank=Math.ceil(i/2), wing=i%2?1:-1, size=s*(1-rank*.06);
      const along=-.1+course-rank*.062+(hash(i,index+5)-.5)*.02, x=side>0?along:aspect-along;
      const y=.33-course*.11+wing*rank*.026+Math.sin(t*.5+i)*.005;
      const at=(u,v)=>[x+side*u*size,y+v*size], line=(p,w,a=.88)=>ribbon(p.map(q=>at(q[0],q[1])),f=>w(f)*size,c,a*alpha);
      const beat=Math.sin(t*3.1-i*.7), lift=beat*.62+.12, tip=Math.sin(t*3.1-i*.7-.7)*.9;
      line(curve([-.55,.02],[0,.12],[.5,-.06],8),f=>.03+.15*Math.sin(Math.PI*f),.55);
      line(curve([.42,-.04],[.72,-.05],[1.05,-.16],8),f=>lerp(.07,.035,f));
      line([[1.02,-.16],[1.22,-.17]],f=>lerp(.06,.01,f));
      line([[-.5,.03],[-1.12,.1]],f=>lerp(.035,.015,f));
      for(const [reach,a] of [[-.28,.45],[.12,.88]])line(curve([.1,-.02],[reach-.02,-lift*.8],[reach-.5,-lift*.75-tip*.55],9),f=>lerp(.2,.04,f*f),a);
    }
  }
  function falling(t,look,alpha){
    const kind=season();if(!kind)return;
    const {aspect,index}=scene, count=kind===3?110:26;
    for(let i=0;i<count;i++){
      const a=hash(i,index*3+1),b=hash(i,index*3+2),d=hash(i,index*3+3), rate=(kind===3?.022:.03)*(1+d), y=(b+t*rate)%1.08-.04;
      const x=((a*aspect+Math.sin(t*(.4+d*.5)+i)*.022+t*.007)%aspect+aspect)%aspect;
      const s=(kind===3?lerp(.0014,.0036,d*d):lerp(.004,.0075,d)), turn=t*(.5+d)+i;
      if(kind===3){const n=[];for(let k=0;k<7;k++)n.push([Math.cos(k*Math.PI/3)*s+x,Math.sin(k*Math.PI/3)*s+y]);for(let k=0;k<6;k++){corner([x,y],[1,1,1],.92*alpha);corner(n[k],[1,1,1],.92*alpha);corner(n[k+1],[1,1,1],.92*alpha);}}
      else{const dx=Math.cos(turn)*s,dy=Math.sin(turn)*s*.6;ribbon([[x-dx,y-dy],[x,y],[x+dx,y+dy]],f=>s*Math.sin(Math.PI*f)*(.5+.5*Math.abs(Math.cos(turn*.7))),kind===1?[.9,.56,.64]:[.77,.2,.08],.8*alpha);}
    }
  }

  function draw(){
    if(gl.isContextLost())return;
    const w=canvas.width,h=canvas.height,index=Math.floor(time/CYCLE),t=time-index*CYCLE,look=PAPERS[paper()],night=paper()===3;
    build(index,w,h);
    gl.viewport(0,0,w,h);gl.disable(gl.BLEND);gl.useProgram(view.p);
    for(const name of ['inks','covers','texturing','details','arrival'])gl.uniform1i(view.u(name),tex[name].unit);
    for(const [name,value] of [['aspect',scene.aspect],['t',t],['mist',num('mist',1,0,2)],['side',scene.side],['snow',season()===3?1:0],['night',night?1:0],['drift',t]])gl.uniform1f(view.u(name),value);
    gl.uniform3fv(view.u('paperColour'),look.paper);gl.uniform3fv(view.u('inkColour'),look.ink);gl.uniform3fv(view.u('sunColour'),look.sun);gl.uniform3fv(view.u('disc'),scene.disc);
    fill();
    mesh=[];const left=1-smooth(FADE,FADE+6,t);
    cranes(t,look,left*smooth(CRANES,CRANES+3,t));boat(t,look,left*smooth(BOAT,BOAT+4,t));falling(t,look,left*smooth(38,46,t));
    if(left>0&&t>38&&mesh.length){
      gl.useProgram(shape.p);gl.uniform1f(shape.u('aspect'),scene.aspect);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER,shapes);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(mesh),gl.STREAM_DRAW);
      gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(0,2,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,4,gl.FLOAT,false,24,8);
      gl.drawArrays(gl.TRIANGLES,0,mesh.length/6);
    }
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
  canvas.addEventListener('webglcontextlost',event=>event.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>{sceneKey='';setup();draw();start();});
  api?.onSettingsChanged(value=>{settings={...settings,...value};draw();start();});
  api?.onPause(()=>{paused=true;stop();});
  api?.onResume(()=>{paused=false;start();});
  api?.onPerformanceChanged(value=>{fps=clamp(Number(value)||30,1,60);start();});
  setup();resize();start();
  canvas.dataset.ready='true';
})();
