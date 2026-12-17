import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const require=createRequire(path.resolve(process.argv[2]||'.','package.json'));
const {chromium}=require('playwright');
const browser=await chromium.launch({channel:'msedge',headless:true});
const url=pathToFileURL(path.resolve('templates/origami-meadow/index.html')).href;
const PREVIEW='?preview=40';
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
  // The GPU canvas rasteriser can shift a few pixels by one level between page loads, so separate loads are compared with a small tolerance.
  const pixels=()=>page.evaluate(()=>{const c=document.querySelector('canvas'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let s='';for(let i=0;i<d.length;i+=32768)s+=String.fromCharCode.apply(null,d.subarray(i,i+32768));return btoa(s);}).then(s=>Buffer.from(s,'base64'));
  const nearlySame=(a,b)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(Math.abs(a[i]-b[i])>2)return false;return true;};

  await load(PREVIEW);const first=await shot();const firstPixels=await pixels();
  await load(PREVIEW);assert.ok(nearlySame(firstPixels,await pixels()),'Previews are deterministic');
  await load('?preview=90');assert.ok(!first.equals(await shot()),'Time moves the meadow: cranes, fox, boat and parallax change');
  await load(PREVIEW);
  const changed=async(value,message)=>{await page.evaluate(v=>window.callbacks.settings(v),value);assert.ok(!first.equals(await shot()),message);await page.evaluate(()=>window.callbacks.settings({season:0,birds:5,depth:1,petals:true}));};
  const seasons=[];
  for(const season of [1,2,3]){await page.evaluate(v=>window.callbacks.settings(v),{season});seasons.push(await shot());assert.ok(!first.equals(seasons.at(-1)),`Season ${season} has its own paper palette`);}
  assert.ok(!seasons[0].equals(seasons[1])&&!seasons[1].equals(seasons[2]),'Every season looks different');
  await page.evaluate(()=>window.callbacks.settings({season:0}));
  await changed({birds:0},'Cranes can be removed');
  await changed({birds:10},'More cranes can fly');
  await changed({depth:0},'Parallax depth can be switched off');
  await changed({depth:2},'Deeper parallax shifts the hills');
  await changed({petals:false},'Falling petals can be turned off');
  for(const value of [{season:'x',birds:'many',depth:'deep',speed:'fast',petals:'maybe'},{season:99,birds:900,depth:-3,speed:-4}])
    await page.evaluate(v=>window.callbacks.settings(v),value);
  await page.evaluate(()=>window.callbacks.settings({speed:1,season:0,birds:5,depth:1,petals:true}));

  await page.emulateMedia({reducedMotion:'reduce'});await load('');
  const reducedFrame=await shot();await page.waitForTimeout(250);assert.ok(reducedFrame.equals(await shot()),'Reduced motion freezes the scene');
  await page.emulateMedia({reducedMotion:'no-preference'});await load('');
  await page.evaluate(()=>window.callbacks.settings({speed:0}));const zero=await shot();
  await page.waitForTimeout(250);assert.ok(zero.equals(await shot()),'Zero speed freezes the scene');
  await page.evaluate(()=>window.callbacks.settings({speed:1}));await page.waitForTimeout(400);
  assert.ok(!zero.equals(await shot()),'Restoring speed resumes the animation');
  await page.evaluate(()=>window.callbacks.pause());const held=await shot();
  await page.waitForTimeout(250);assert.ok(held.equals(await shot()),'Host pause stops animation');
  await page.evaluate(()=>window.callbacks.resume());
  await page.setViewportSize({width:3840,height:2160});
  await page.waitForFunction(()=>document.querySelector('canvas').width===1920&&document.querySelector('canvas').height===1080);
  await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>document.querySelector('canvas').width===390);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,'No horizontal overflow on portrait');
  assert.deepEqual(errors,[]);assert.deepEqual(remote,[]);
  console.log('Origami Meadow: deterministic previews, time, seasons, cranes, parallax, petals, invalid settings, reduced motion, zero speed, pause, bounded 4K, portrait layout and offline loading verified');
} finally {await browser.close();}
