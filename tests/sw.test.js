import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

test('offline worker caches complete small asset set and serves repeats without network',async()=>{
  const scope='https://example.test/whiteelephantdice/';
  const listeners={},entries=new Map(),deleted=[];
  let networkCalls=0,claimed=false,activated=false,installed=[];
  const cache={
    async addAll(requests){
      installed=requests;
      for(const request of requests){
        const relative=new URL(request.url).pathname.slice('/whiteelephantdice/'.length)||'index.html';
        const bytes=await readFile(new URL('../'+relative,import.meta.url));
        entries.set(request.url,new Response(bytes));
      }
    },
    async match(key){return entries.get(key)?.clone();},
    async put(key,response){entries.set(key,response);}
  };
  const context={URL,Request,Response,Set,
    self:{registration:{scope},addEventListener:(name,handler)=>listeners[name]=handler,
      skipWaiting:async()=>{activated=true;},clients:{claim:async()=>{claimed=true;}}},
    caches:{open:async()=>cache,keys:async()=>['gift-shuffle-christmas-v6','gift-shuffle-christmas-v7','unrelated-app'],delete:async key=>deleted.push(key)},
    fetch:async()=>{networkCalls++;return new Response('network');}
  };
  vm.runInNewContext(await readFile(new URL('../sw.js',import.meta.url),'utf8'),context);
  let completion;
  listeners.install({waitUntil:promise=>completion=promise});await completion;
  assert.ok(activated);
  assert.ok(installed.every(request=>request.cache==='reload'),'a new cache version gets fresh files');
  assert.equal(installed.filter(request=>request.url.endsWith('.webp')).length,6);
  assert.ok(installed.every(request=>!request.url.includes('/SunniePhoto/')));
  let responsePromise;
  const request=path=>listeners.fetch({request:new Request(new URL(path,scope)),respondWith:p=>responsePromise=p});
  request('./?v=6');assert.match(await (await responsePromise).text(),/Sunnie's Christmas/);
  request('assets/sunnie/img_4712.webp');assert.ok((await (await responsePromise).arrayBuffer()).byteLength<50000);
  assert.equal(networkCalls,0,'cached navigation and photos do not wait on the network');
  entries.delete(scope+'styles.css');
  request('styles.css');assert.equal(await (await responsePromise).text(),'network');
  request('styles.css');assert.equal(await (await responsePromise).text(),'network');
  assert.equal(networkCalls,1,'a cache miss is saved for the next request');
  responsePromise=null;request('unrelated.json');assert.equal(responsePromise,null);
  listeners.activate({waitUntil:promise=>completion=promise});await completion;
  assert.deepEqual(deleted,['gift-shuffle-christmas-v6']);assert.ok(claimed);
});
