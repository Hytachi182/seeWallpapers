import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const require=createRequire(path.resolve(process.argv[2]||'.','package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const url=pathToFileURL(path.resolve('templates/ink-mountains/index.html')).href;
const PREVIEW='?preview=76', defaults={speed:1,season:0,mist:1,paper:0};
const errors=[],remote=[];
try {
  const page=await browser.newPage({viewport:{width:960,height:540}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
  await page.addInitScript(()=>{
    window.callbacks={};window.seeWallpaper={getSettings:()=>window.initial||{},
      onSettingsChanged:cb=>window.callbacks.settings=cb,onPause:cb=>window.callbacks.pause=cb,
      onResume:cb=>window.callbacks.resume=cb,onPerformanceChanged:cb=>window.callbacks.fps=cb};
  });
  const load=async suffix=>{await page.goto(url+suffix);await page.waitForSelector('canvas[data-ready="true"]');assert.equal(await page.locator('#fallback').isVisible(),false,'WebGL 2 renders');};
  const shot=()=>page.screenshot();
  const set=value=>page.evaluate(v=>window.callbacks.settings(v),value);

  await load(PREVIEW);const first=await shot();
  await load(PREVIEW);assert.ok(first.equals(await shot()),'Previews are deterministic');
  const stages=[];
  for(const second of [0,12,34,62,97,103,180]){await load(`?preview=${second}`);const image=await shot();assert.ok(stages.every(other=>!other.equals(image)),`The painting at ${second} s differs from the other stages`);stages.push(image);}
  await load(PREVIEW);
  for(const key of ['season','paper']){
    const seen=[first];
    for(const value of [1,2,3]){await set({[key]:value});const image=await shot();assert.ok(seen.every(other=>!other.equals(image)),`${key} ${value} has its own look`);seen.push(image);}
    await set(defaults);assert.ok(first.equals(await shot()),`${key} returns to its default`);
  }
  for(const mist of [0,2]){await set({mist});assert.ok(!first.equals(await shot()),`Mist ${mist} is visible`);}
  await set({season:'x',mist:'thick',paper:null,speed:'fast'});assert.ok(first.equals(await shot()),'Invalid settings fall back to defaults');
  await set({season:99,mist:-3,paper:50,speed:-4});await set(defaults);

  // Losing the graphics context rebuilds the same painting.
  await page.evaluate(async()=>{
    const canvas=document.querySelector('canvas'),loss=canvas.getContext('webgl2').getExtension('WEBGL_lose_context');
    const event=name=>new Promise(done=>canvas.addEventListener(name,done,{once:true}));
    let next=event('webglcontextlost');loss.loseContext();await next;await new Promise(done=>setTimeout(done,50));
    next=event('webglcontextrestored');loss.restoreContext();await next;
  });
  assert.ok(first.equals(await shot()),'The painting survives a lost graphics context');

  await page.emulateMedia({reducedMotion:'reduce'});await load('');
  const still=await shot();await page.waitForTimeout(250);assert.ok(still.equals(await shot()),'Reduced motion freezes the scene');
  await load('?preview=62');assert.ok(still.equals(await shot()),'Reduced motion shows the finished painting');
  await page.emulateMedia({reducedMotion:'no-preference'});await load('');
  await set({speed:0});const zero=await shot();
  await page.waitForTimeout(250);assert.ok(zero.equals(await shot()),'Zero speed freezes the scene');
  await set({speed:1});await page.waitForTimeout(400);
  assert.ok(!zero.equals(await shot()),'Restoring speed resumes the painting');
  await page.evaluate(()=>window.callbacks.pause());const held=await shot();
  await page.waitForTimeout(250);assert.ok(held.equals(await shot()),'Host pause stops animation');
  await page.evaluate(()=>window.callbacks.resume());await page.waitForTimeout(400);
  assert.ok(!held.equals(await shot()),'Host resume restarts animation');
  await page.setViewportSize({width:3840,height:2160});
  await page.waitForFunction(()=>document.querySelector('canvas').width===1920&&document.querySelector('canvas').height===1080);
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('canvas').width===390);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow on portrait');
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('Ink Mountains: deterministic previews, painting stages, seasons, papers, mist, invalid settings, context loss, reduced motion, zero speed, pause, bounded 4K, portrait layout and offline loading verified');
} finally {await browser.close();}
