import assert from 'node:assert/strict';
import fs from 'node:fs';

const requests=[],pendingDetails=[],idle=[],errors=[],paint=[];
const failedPreviews=new Set();
const tick=()=>new Promise(resolve=>setTimeout(resolve,2));
async function until(predicate){for(let n=0;n<200;n++){if(predicate())return;await tick()}throw new Error('Panorama did not settle')}
const colors={exterior:10,lobby:20,classroom:30,corridor:40,office:50,lesson:60,garden:70,staff:80};
class Element{
  style={};attributes={};children=[];classList={add(){}};
  setAttribute(name,value){this.attributes[name]=value}
  append(child){this.children.push(child)}
  replaceChildren(){this.children=[]}
  addEventListener(){}
  getContext(){
    let color=0;
    return {
      drawImage(img){color=img.color},
      getImageData(x,y,w,h){return {data:new Uint8ClampedArray(w*h*4).fill(color)}},
      createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},
      putImageData(frame){paint.push(frame.data[0])}
    };
  }
}
const host=new Element(),spots=new Element();
globalThis.document={
  querySelector(selector){return selector==='#world'?host:selector==='#hotspots'?spots:null},
  createElement(){return new Element()},createElementNS(){return new Element()}
};
globalThis.window={addEventListener(){},requestIdleCallback(cb){idle.push(cb)}};
globalThis.innerWidth=32;globalThis.innerHeight=24;globalThis.devicePixelRatio=1;
globalThis.requestAnimationFrame=cb=>setTimeout(cb,0);
globalThis.fetch=async()=>({ok:true,json:async()=>({})});
globalThis.Image=class{
  set src(url){
    this.url=url;this.preview=url.includes('/previews/');
    this.scene=Object.keys(colors).find(scene=>url.includes('/'+scene));this.color=colors[this.scene];
    this.naturalHeight=this.preview?8:16;this.naturalWidth=this.preview?48:16;
    requests.push(url);
  }
  decode(){
    if(this.preview)return failedPreviews.has(this.scene)?Promise.reject(new Error('Preview unavailable')):Promise.resolve();
    return new Promise((resolve,reject)=>pendingDetails.push({scene:this.scene,resolve,reject}));
  }
};
const {createPanorama}=await import('../dist/panorama.js');
const world=await createPanorama(error=>errors.push(error));
assert.equal(requests.length,1,'initial readiness waits for one atlas, not six full faces');
world.setScene('exterior');await until(()=>host.attributes['aria-busy']==='false');
await until(()=>pendingDetails.length===6);
assert.equal(paint.at(-1),colors.exterior,'preview paints while every detail image is still pending');
idle.shift()();await tick();
assert.ok(requests.some(url=>url.includes('/previews/lobby.')),'next room is prefetched');
for(const scene of ['lobby','classroom','corridor','office','exterior']){
  world.setScene(scene);await until(()=>host.attributes['aria-busy']==='false');
  assert.equal(paint.at(-1),colors[scene]);
}
assert.equal(requests.filter(url=>url.includes('/previews/exterior.')).length,1,'previews survive visiting more than two rooms');
const before=paint.length;
world.setScene('classroom');world.setScene('lesson');await until(()=>host.attributes['aria-busy']==='false');
assert.equal(world.current,'lesson');assert.deepEqual(paint.slice(before),[colors.lesson],'a stale room never paints over the current room');

failedPreviews.add('garden');world.setScene('garden');
await until(()=>pendingDetails.filter(p=>p.scene==='garden').length===6);
assert.equal(host.attributes['aria-busy'],'true');
pendingDetails.filter(p=>p.scene==='exterior').forEach(p=>p.reject(new Error('Old request failed')));
await tick();
assert.equal(host.attributes['aria-busy'],'true','an old request cannot end the current room loading state');
assert.deepEqual(errors,[],'errors from a room already left stay silent');
pendingDetails.filter(p=>p.scene==='garden').forEach(p=>p.resolve());
await until(()=>host.attributes['aria-busy']==='false');
assert.equal(paint.at(-1),colors.garden,'full images remain a fallback if the preview fails');
assert.deepEqual(errors,[]);

failedPreviews.add('staff');world.setScene('staff');
await until(()=>pendingDetails.filter(p=>p.scene==='staff').length===6);
pendingDetails.filter(p=>p.scene==='staff').forEach(p=>p.reject(new Error('Offline')));
await until(()=>host.attributes['aria-busy']==='false');
assert.deepEqual(errors,['imageerror'],'failure of both image tiers is reported');
failedPreviews.delete('staff');world.setScene('staff');
await until(()=>host.attributes['aria-busy']==='false');
assert.equal(paint.at(-1),colors.staff,'a failed preview can be retried');

for(const scene of Object.keys(colors)){
  const preview=fs.statSync(`dist/panoramas/previews/${scene}.webp`).size;
  const full=['front','back','left','right','up','down'].reduce((sum,face)=>sum+fs.statSync(`dist/panoramas/${scene}-${face}.webp`).size,0);
  assert.ok(preview<full/20,`${scene} preview must stay small`);
}
assert.ok(fs.statSync('dist/vendor/three-math.js').size<250000,'runtime math stays substantially smaller than the full library');
console.log('PASS: one-file previews, deferred details, next-room prefetch, persistent preview cache, rapid navigation, failure recovery and asset budgets.');
