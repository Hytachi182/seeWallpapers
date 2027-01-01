import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const require=createRequire(path.resolve(process.argv[2]||'.','package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const url=pathToFileURL(path.resolve('templates/neon-horizon/index.html')).href;
const PREVIEW='?preview=12', defaults={speed:1,palette:0,mountains:1,glow:1,stars:1};
const errors=[],remote=[];
try {
  const page=await browser.newPage({viewport:{width:960,height:540}});
  page.on('pageerror',error=>errors.push(error.message));
  page.on('request',request=>{if(/^https?:/.test(request.url()))remote.push(request.url());});
  await page.addInitScript(()=>{
    window.callbacks={};window.seeWallpaper={getSettings:()=>({}),
      onSettingsChanged:cb=>window.callbacks.settings=cb,onPause:cb=>window.callbacks.pause=cb,
      onResume:cb=>window.callbacks.resume=cb,onPerformanceChanged:cb=>window.callbacks.fps=cb};
  });
  const load=async suffix=>{await page.goto(url+suffix);await page.waitForSelector('canvas[data-ready="true"]');};
  const shot=()=>page.screenshot();
  const set=value=>page.evaluate(v=>window.callbacks.settings(v),value);
  // Read a copy: reading the scene's own canvas repeatedly makes Chromium switch it to software antialiasing.
  const pixels=()=>page.evaluate(()=>{const c=document.querySelector('canvas'),copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height;const g=copy.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s);}).then(s=>Buffer.from(s,'base64'));
  // GPU antialiasing may move a few edge pixels between loads; a real change affects far more of the picture.
  const changedShare=(a,b)=>{assert.equal(a.length,b.length);let n=0;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>2)n++;return n/a.length;};
  const same=(a,b)=>changedShare(a,b)<.0005, differs=(a,b)=>changedShare(a,b)>.002;

  await load(PREVIEW);const first=await pixels();
  await load(PREVIEW);const again=changedShare(first,await pixels());assert.ok(again<.0005,`Previews are deterministic (${again})`);
  await load('?preview=12.4');assert.ok(differs(first,await pixels()),'Time moves the grid');
  await load(PREVIEW);
  const seen=[first];
  for(const palette of [1,2,3]){await set({palette});const image=await pixels();assert.ok(seen.every(other=>differs(other,image)),`Palette ${palette} has its own look`);seen.push(image);}
  await set(defaults);
  for(const value of [{mountains:0},{mountains:1.5},{glow:0},{glow:2},{stars:0},{stars:2}]){
    await set(value);const share=changedShare(first,await pixels());assert.ok(share>.0005,`${JSON.stringify(value)} is visible (${share})`);await set(defaults);
  }
  await set({palette:'x',mountains:'tall',glow:null,stars:'',speed:'fast'});const invalid=changedShare(first,await pixels());assert.ok(invalid<.0005,`Invalid settings fall back to defaults (${invalid})`);
  await set({palette:99,mountains:-3,glow:50,stars:-1,speed:-4});await set(defaults);
  assert.ok(same(first,await pixels()),'Defaults restore the scene');

  await page.emulateMedia({reducedMotion:'reduce'});await load('');
  const still=await shot();await page.waitForTimeout(250);assert.ok(still.equals(await shot()),'Reduced motion freezes the scene');
  await page.emulateMedia({reducedMotion:'no-preference'});await load('');
  await set({speed:0});const zero=await shot();
  await page.waitForTimeout(250);assert.ok(zero.equals(await shot()),'Zero speed freezes the scene');
  await set({speed:1});await page.waitForTimeout(400);
  assert.ok(!zero.equals(await shot()),'Restoring speed resumes the animation');
  await page.evaluate(()=>window.callbacks.pause());const held=await shot();
  await page.waitForTimeout(250);assert.ok(held.equals(await shot()),'Host pause stops animation');
  await page.evaluate(()=>window.callbacks.resume());await page.waitForTimeout(400);
  assert.ok(!held.equals(await shot()),'Host resume restarts animation');
  await page.setViewportSize({width:3840,height:2160});
  await page.waitForFunction(()=>document.querySelector('canvas').width===1920&&document.querySelector('canvas').height===1080);
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('canvas').width===390);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow on portrait');
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('Neon Horizon: deterministic previews, motion, palettes, mountains, glow, stars, invalid settings, reduced motion, zero speed, pause, bounded 4K, portrait layout and offline loading verified');
} finally {await browser.close();}
