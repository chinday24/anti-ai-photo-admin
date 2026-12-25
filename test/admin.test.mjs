import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as usage from '../usage.js';
import * as adapter from '../usage-store.js';

const src=readFileSync(new URL('../app.js',import.meta.url),'utf8').split('\nrender();\n')[0].replace(/^import .*$/gm,'');
const elements={'#app':{},'#modal':{},'#toast':{}};
const d={querySelector:s=>elements[s],addEventListener(){},querySelectorAll(){return []}};
const env={...usage,...adapter,document:d,crypto,location:{search:''},URLSearchParams,console,setInterval(){},setTimeout(){},clearTimeout(){},addEventListener(){}};
runInNewContext(src+'\nglobalThis.app={S,ACT,render,PAGES,sync,readTime,health,meterIndex,bind(api){store=api}}',env);
const {S,ACT,render,PAGES,readTime,health,meterIndex,sync,bind}=env.app;
S.user={uid:'admin',email:'admin@example.test'};
S.admin=S.ready=S.sup=true;
const id=adapter.PREFIX+'CHECK12345';
const key={id,key:id,label:'Test',maxDevices:1,boundDevices:['CPU-12345'],isLifetime:false,status:'active',expiresAt:0};
const plans=[{id:'h',hours:1,price:5000,name:'1 giờ'},{id:'d',hours:24,price:50000,name:'1 ngày'},{id:'l',hours:0,price:1200000,name:'Vĩnh viễn'}];
S.data.plans=plans;
S.data.licenses=[key];
meterIndex.set(id,usage.newMeter(1));
test('admin view renders key and customer pages, session states and dialog',()=>{
 for(const [p] of PAGES){S.page=p;render();assert(elements['#app'].innerHTML.length>80)}
 S.page='keys';render();assert.match(elements['#app'].innerHTML,/data-act="startUsage"/);
 assert.equal(health(key),'paused');assert.equal(health({...key,status:'revoked'}),'revoked');
 const live=usage.changeMeter(usage.newMeter(1),'start',Date.now());
 meterIndex.set(id,live);key.expiresAt=live.untilMs;
 render();assert.match(elements['#app'].innerHTML,/data-act="pauseUsage"/);
 assert.equal(health(key),'running');
 ACT.renew(id);assert.match(elements['#modal'].innerHTML,/Giờ|giờ/);
 ACT.close();
 assert.equal(health({...key,key:'OLD-KEY',expiresAt:1}),'expired');
 assert.equal(health({...key,key:'LIFE-KEY',isLifetime:true}),'active');
});
test('hourly input rejects odd money; mismatched renewal fails',()=>{
 const f={pack:{value:'h'},hours:{value:'24'},amount:{value:''},querySelectorAll:()=>[],querySelector:()=>({})};
 sync(f,'hours');assert.equal(f.amount.value,'120.000');
 f.pack.value='d';sync(f,'plan');assert.equal(f.amount.value,'50.000');assert(f.hours.readOnly);
 f.pack.value='l';sync(f,'plan');assert.equal(f.amount.value,'1.200.000');
 assert.throws(()=>readTime({pack:'h',hours:'1',amount:'7.000'}));
 assert.throws(()=>readTime({pack:'d',hours:'24',amount:'50.000',key:id}));
 assert.throws(()=>readTime({pack:'h',hours:'1',amount:'5.000',key:'LEGACY'}));
});
test('one-hour sale from admin submits correct charge and paused usage mode',async()=>{
 let saved;
 bind({get:async()=>null,createUsage:async(items,sale)=>{saved={items,sale}},list:async c=>c==='plans'?plans:[],set:async()=>{}});
 ACT.new('');
 await S.dlg.submit({machine:'CPU-12345678',custom:'',max:'1',qty:'1',pack:'h',hours:'1',amount:'5.000',label:'Test',phone:'',email:''});
 assert.equal(saved.sale.amount,5000);assert.equal(saved.items[0].payment[3].billing,'usage');
 assert.equal(saved.items[0].license.expiresAt.__ts,0);
 assert(adapter.isHourly(saved.items[0].license.key));
});
