import {test} from 'node:test';
import assert from 'node:assert/strict';
import {usageStore,readServerClock,PREFIX} from '../usage-store.js';
import {quote,HOUR_MS as H,remaining} from '../usage.js';
const id=PREFIX+'CHECK1234', start=1760000000000;
const plan={id:'h',price:5000,hours:1,name:'Gói giờ'}, sale=quote(plan,1);
const license={key:id,status:'active',isLifetime:false,boundDevices:['CPU-CHECK'],maxDevices:1};
const pay=(k,operation)=>['set','payments',k,{key:id,...sale,operation}];
function setup(){
 const db=new Map([['plans/h',plan]]);
 let now=start;
 const F={doc:(_,c,k)=>c+'/'+k,Timestamp:{fromMillis:n=>n},serverTimestamp:()=>now,
   async runTransaction(db,run){
     const copy=structuredClone(db);
     let writing=false;
     const result=await run({
       get:async k=>{assert.equal(writing,false);return {exists:()=>copy.has(k),data:()=>copy.get(k)}},
       set:(k,x)=>{writing=true;copy.set(k,x)},
       update:(k,x)=>{writing=true;assert(copy.has(k));copy.set(k,{...copy.get(k),...x})},
       delete:k=>{writing=true;copy.delete(k)}
     });
     db.clear();copy.forEach((v,k)=>db.set(k,v));return result;
   }};
 const store=usageStore({F,db,enc:x=>x,dec:x=>x,serverTime:async()=>now});
 const create=()=>store.createUsage([{license,payment:pay('a','create')}],sale);
 const meter=()=>db.get('licenseUsage/'+id),key=()=>db.get('licenses/'+id);
 const move=(op,t,opts={})=>{now=t;return store.usageAction(id,op,{revision:meter().revision,...opts})};
 return {db,store,create,meter,key,move};
}
test('sale creates a paused V2 license; no payment for resuming',async()=>{
 const {db,create,meter,key,move}=setup();await create();
 assert.equal(key().expiresAt,0);
 await move('start',start);
 assert.equal(key().expiresAt,start+H);
 await move('stop',start+1200000);
 assert.equal(key().expiresAt,0);
 assert.equal(meter().balanceMs,2400000);
 await move('start',start+3*H);
 assert.equal(key().expiresAt,start+3*H+2400000);
 assert.equal([...db.keys()].filter(k=>k.startsWith('payments/')).length,1);
 await assert.rejects(move('stop',start+3*H+1000,{revision:1}));
});
test('no double sale or partial writes if price changes',async()=>{
 const {db,create}=setup();db.set('plans/h',{...plan,price:6000});
 await assert.rejects(create());assert.equal(db.size,1);
 db.set('plans/h',plan);await create();await assert.rejects(create());
 assert.equal(db.size,4);
});
test('lock, unlock, expiry, fresh credit and undo',async()=>{
 const {db,create,meter,key,move}=setup();await create();
 await move('start',start);await move('lock',start+77);
 assert.equal(key().status,'revoked');assert.equal(meter().balanceMs,H-77);
 await assert.rejects(move('start',start+2000));await move('unlock',start+H);
 assert.equal(key().expiresAt,0);
 await move('start',start+2*H);
 await move('credit',start+4*H,{sale,payment:pay('b','renew')});
 assert.equal(key().expiresAt,0);assert.equal(meter().balanceMs,H);
 await move('undo',start+5*H,{undoId:'b'});
 assert.equal(db.get('payments/b').refunded,true);assert.equal(meter().balanceMs,0);
 await assert.rejects(move('undo',start+5*H,{undoId:'b'}));
});
test('test key no revenue; server clock is authoritative; mismatch fails closed',async()=>{
 const {db,store,key,move,meter}=setup();
 await store.createUsage([{license}],{test:true,hours:1,billing:'usage'});
 assert.equal(db.size,3);
 await move('start',start);await move('unbind',start+100);
 assert.equal(key().boundDevices.length,0);assert.equal(remaining(meter(),start+H),H-100);
 key().expiresAt=1000;await assert.rejects(move('start',start+H));
 const auth={currentUser:{uid:'admin',getIdToken:async()=>''}};
 const t=await readServerClock(auth,'demo','db',id,async()=>Response.json([{readTime:new Date(start).toISOString()}]));
 assert.equal(t,start);
 await assert.rejects(readServerClock(auth,'demo','db',id,async()=>new Response(null,{status:403})));
});
