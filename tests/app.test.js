import test from 'node:test';
import assert from 'node:assert/strict';
import { ACTIONS } from '../dice.js';

test('complete app: all outcomes, animation, repeat-click guard and reduced motion',async()=>{
  const previous = new Map();
  const set=(name,value)=>{previous.set(name,Object.getOwnPropertyDescriptor(globalThis,name));Object.defineProperty(globalThis,name,{configurable:true,value});};
  const elements=new Map();
  const element=()=>({textContent:'',children:[],disabled:false,attributes:{},listeners:{},classes:new Set(),
    append(child){this.children.push(child);},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this.attributes[k];},
    addEventListener(k,fn){this.listeners[k]=fn;},
    get classList(){const classes=this.classes;return {add:c=>classes.add(c),remove:c=>classes.delete(c),toggle:(c,on)=>on?classes.add(c):classes.delete(c)};}
  });
  const get=id=>{if(!elements.has(id))elements.set(id,element());return elements.get(id);};
  let currentTransform,frontLabels=[];
  const context=new Proxy({
    createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
    measureText:text=>({width:text.length*6}),
    transform(...values){assert.ok(values.every(Number.isFinite));currentTransform=values;},
    fillText(text){if(currentTransform&&Math.abs(currentTransform[0]-1)<1e-8&&Math.abs(currentTransform[3]-1)<1e-8)frontLabels.push(text);}
  },{get:(target,key)=>target[key]??(()=>{})});
  get('canvas').getContext=()=>context;
  let pending=[],clock=0,nextOutcome=0,randomCalls=0;
  const motion={matches:false};
  set('document',{getElementById:get,createElement:element});
  set('window',{addEventListener(){}});set('devicePixelRatio',2);
  set('matchMedia',()=>motion);set('navigator',{});
  set('performance',{now:()=>clock});
  set('requestAnimationFrame',callback=>pending.push(callback));
  set('crypto',{getRandomValues:buffer=>{randomCalls++;buffer[0]=nextOutcome;return buffer;}});
  try {
    await import('../app.js');
    assert.equal(get('actions-list').children.length,12);
    for(let index=0;index<12;index++){
      nextOutcome=index;motion.matches=index%2===1;
      const before=randomCalls;
      get(index%2?'die':'roll').listeners.click();
      assert.equal(get('die').disabled,true);assert.equal(get('roll').disabled,true);
      get('roll').listeners.click();assert.equal(randomCalls,before+1,'rapid second click must not consume another result');
      for(let frame=0;pending.length&&frame<200;frame++){
        const queue=pending;pending=[];clock+=20;frontLabels=[];queue.forEach(callback=>callback(clock));
      }
      assert.equal(pending.length,0);assert.equal(get('result').textContent,ACTIONS[index]);
      assert.equal(get('die').disabled,false);assert.equal(get('roll').disabled,false);
      assert.equal(get('result-number').textContent,String(index+1).padStart(2,'0')+' / 12');
      assert.ok(frontLabels.includes(String(index+1).padStart(2,'0')),'front-facing die face matches result');
      assert.equal(get('actions-list').children.filter(li=>li.attributes['aria-current']==='true').length,1);
      assert.equal(get('actions-list').children[index].attributes['aria-current'],'true');
    }
    assert.equal(get('roll-label').textContent,'Roll again');
    assert.equal(get('roll-count').textContent,'12 rolls of holiday fate');
  }finally{for(const [name,descriptor] of previous){if(descriptor)Object.defineProperty(globalThis,name,descriptor);else delete globalThis[name];}}
});
