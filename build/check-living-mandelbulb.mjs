import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const require=createRequire(path.resolve(process.argv[2]||'.','package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const url=pathToFileURL(path.resolve('templates/living-mandelbulb/index.html')).href;
const PREVIEW='?preview=100', DEFAULTS={speed:1,morph:1,distance:1,palette:0,glow:1,detail:.7};
const errors=[],remote=[];
try {
  const page=await browser.newPage({viewport:{width:960,height:540}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
  await page.addInitScript(()=>{
    window.callbacks={};window.seeWallpaper={getSettings:()=>({}),
      onSettingsChanged:cb=>window.callbacks.settings=cb,onPause:cb=>window.callbacks.pause=cb,
      onResume:cb=>window.callbacks.resume=cb,onPerformanceChanged:cb=>window.callbacks.fps=cb};
  });
  const load=async suffix=>{await page.goto(url+suffix);await page.waitForSelector('canvas[data-ready="true"]');assert.equal(await page.locator('#fallback').isVisible(),false,'WebGL 2 renders');};
  const shot=()=>page.screenshot();
  const set=value=>page.evaluate(v=>window.callbacks.settings(v),value);
  // Mean brightness and mean neighbour contrast of the rendered pixels, from 0 to 255.
  const measure=()=>page.evaluate(()=>{const c=document.querySelector('canvas'),g=c.getContext('webgl2'),w=c.width,h=c.height,d=new Uint8Array(w*h*4);g.readPixels(0,0,w,h,g.RGBA,g.UNSIGNED_BYTE,d);let sum=0,edge=0;for(let i=0;i<d.length-4;i+=4){sum+=d[i]+d[i+1]+d[i+2];edge+=Math.abs(d[i]-d[i+4])+Math.abs(d[i+1]-d[i+5])+Math.abs(d[i+2]-d[i+6]);}return {light:sum/(w*h*3),contrast:edge/(w*h*3)};});

  await load(PREVIEW);const first=await shot();
  await load(PREVIEW);assert.ok(first.equals(await shot()),'Previews are deterministic');
  await load('?preview=40');assert.ok(!first.equals(await shot()),'Time moves the scene');
  await load(PREVIEW);
  for(const [value,message] of [
    [{morph:0},'Morphing can be stopped'],[{morph:2},'Morphing can be raised'],[{distance:.7},'The camera can move closer'],[{distance:1.6},'The camera can move away'],
    [{palette:1},'Ember palette'],[{palette:2},'Jade palette'],[{palette:3},'Amethyst palette'],
    [{glow:0},'Glow can be removed'],[{glow:2},'Glow can be raised'],[{detail:.4},'Render detail changes the resolution']
  ]){
    await set(value);assert.ok(!first.equals(await shot()),message);
    await set(DEFAULTS);assert.ok(first.equals(await shot()),`Defaults restore the frame after: ${message}`);
  }

  for(const value of [{speed:'fast',morph:'x',distance:'far',palette:'red',glow:'',detail:null},{speed:-4,morph:99,distance:-3,palette:900,glow:-1,detail:50}]){
    await set(value);assert.ok((await measure()).light>4,'Invalid settings still render a picture');
  }
  await set(DEFAULTS);assert.ok(first.equals(await shot()),'Defaults restore the frame after invalid settings');

  await page.setViewportSize({width:3840,height:2160});await set({detail:1});
  assert.deepEqual(await page.evaluate(()=>[document.querySelector('canvas').width,document.querySelector('canvas').height]),[1920,1080],'4K is bounded');
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('canvas').width===390);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow on portrait');
  assert.ok((await measure()).light>4,'Portrait renders a picture');
  await page.setViewportSize({width:960,height:540});

  await page.emulateMedia({reducedMotion:'reduce'});await load('');
  const reducedFrame=await shot();await page.waitForTimeout(250);assert.ok(reducedFrame.equals(await shot()),'Reduced motion freezes the scene');
  await page.emulateMedia({reducedMotion:'no-preference'});await load('');
  await set({speed:0});const zero=await shot();
  await page.waitForTimeout(250);assert.ok(zero.equals(await shot()),'Zero speed freezes the scene');
  await set({speed:1});await page.waitForTimeout(400);
  assert.ok(!zero.equals(await shot()),'Restoring speed resumes the animation');
  await page.evaluate(()=>window.callbacks.pause());const held=await shot();
  await page.waitForTimeout(250);assert.ok(held.equals(await shot()),'Host pause stops animation');
  await page.evaluate(()=>window.callbacks.resume());await page.waitForTimeout(400);
  assert.ok(!held.equals(await shot()),'Host resume restarts animation');
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('Living Mandelbulb: deterministic previews, time, morphing, camera distance, palettes, glow, render detail, invalid settings, reduced motion, zero speed, pause, bounded 4K, portrait layout and offline loading verified');
} finally {await browser.close();}
