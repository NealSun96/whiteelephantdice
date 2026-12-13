import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ACTIONS } from '../dice.js';
import { SUNNIE_PHOTOS } from '../photos.js';

test('complete app: all outcomes, animation, repeat-click guard and reduced motion',async()=>{
  const previous = new Map();
  const set=(name,value)=>{previous.set(name,Object.getOwnPropertyDescriptor(globalThis,name));Object.defineProperty(globalThis,name,{configurable:true,value});};
  const elements=new Map();
  const element=()=>({textContent:'',children:[],disabled:false,attributes:{},listeners:{},classes:new Set(),style:{},hidden:true,complete:true,naturalWidth:1080,
    append(child){this.children.push(child);},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},
    addEventListener(k,fn){this.listeners[k]=fn;},
    get classList(){const classes=this.classes;return {add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)};}
  });
  const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
  for(const match of html.matchAll(/id="([^"]+)"/g))elements.set(match[1],element());
  const get=id=>{assert.ok(elements.has(id),`Element ${id} must exist in index.html`);return elements.get(id);};
  let currentTransform,frontLabels=[];
  let textMeasurements=0,gradientCreations=0,photoPreloads=0;
  const context=new Proxy({
    createRadialGradient:()=>{gradientCreations++;return {addColorStop(){}};},
    createLinearGradient:()=>{gradientCreations++;return {addColorStop(){}};},
    measureText:text=>{textMeasurements++;return {width:text.length*6};},
    transform(...values){assert.ok(values.every(Number.isFinite));currentTransform=values;},
    fillText(text){if(currentTransform&&Math.abs(currentTransform[0]-1)<1e-8&&Math.abs(currentTransform[3]-1)<1e-8)frontLabels.push(text);}
  },{get:(target,key)=>target[key]??(()=>{})});
  get('canvas').getContext=()=>context;
  get('canvas').clientWidth=320;
  let pending=[],clock=0,nextOutcome=0,randomCalls=0;
  const motion={matches:false};
  set('document',{getElementById:get,createElement:element});
  set('window',{addEventListener(){}});set('devicePixelRatio',3);
  set('matchMedia',()=>motion);set('navigator',{});
  set('Image',class { constructor(){photoPreloads++;} });
  set('performance',{now:()=>clock});
  set('requestAnimationFrame',callback=>pending.push(callback));
  set('crypto',{getRandomValues:buffer=>{randomCalls++;buffer[0]=nextOutcome;return buffer;}});
  const originalRandom=Math.random;
  let photoIndex=0,photoCalls=0;
  Math.random=()=>{photoCalls++;return (photoIndex+.5)/6;};
  try {
    await import('../app.js');
    assert.equal(photoPreloads,0,'original photos must not be preloaded on startup');
    assert.equal(get('canvas').width,640);
    assert.equal(get('canvas').height,518);
    const initialMeasurements=textMeasurements,initialGradients=gradientCreations;
    for(let index=0;index<12;index++){
      nextOutcome=index;motion.matches=index%2===1;
      photoIndex=(index+3)%6;
      const before=randomCalls;
      const beforePhotos=photoCalls;
      get('die').listeners.click();
      assert.equal(get('sunnie-photo').hidden,true);
      assert.equal(get('die').disabled,true);
      get('die').listeners.click();assert.equal(randomCalls,before+1,'rapid second click must not consume another result');
      assert.equal(photoCalls,beforePhotos+1,'one independent photo choice per roll');
      for(let frame=0;pending.length&&frame<200;frame++){
        const queue=pending;pending=[];clock+=20;frontLabels=[];queue.forEach(callback=>callback(clock));
      }
      assert.equal(pending.length,0);assert.equal(get('result').textContent,ACTIONS[index]);
      assert.equal(get('die').disabled,false);
      assert.equal(get('sunnie-photo').src,SUNNIE_PHOTOS[photoIndex].src);
      assert.equal(get('sunnie-photo').hidden,false);
      assert.equal(get('sunnie-photo').style.objectPosition,SUNNIE_PHOTOS[photoIndex].position);
      assert.ok(get('result-card').classes.has('has-photo'));
      assert.ok(frontLabels.includes(String(index+1).padStart(2,'0')),'front-facing die face matches result');
      assert.equal(textMeasurements,initialMeasurements,'rolls reuse measured face labels');
      assert.equal(gradientCreations,initialGradients,'rolls reuse lighting gradients');
    }
  }finally{Math.random=originalRandom;for(const [name,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}}
});
