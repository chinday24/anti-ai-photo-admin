import {test} from 'node:test';
import assert from 'node:assert/strict';
import {quote, newMeter, changeMeter, remaining, clock, HOUR_MS as H} from '../usage.js';
const now=1760000000000, min=60000, start=newMeter(1);
const live=changeMeter(start,'start',now);
test('no debit before activation, pause after 20 min and use last 40 min next week',()=>{
  assert.equal(remaining(start,now+24*H),H);
  const stopped=changeMeter(live,'stop',now+20*min);
  assert.equal(clock(remaining(stopped,now+168*H)),'00:40:00');
  const resume=changeMeter(stopped,'start',now+168*H);
  assert.equal(remaining(resume,now+168*H+40*min),0);
  assert.throws(()=>changeMeter(resume,'start',now+200*H));
});
test('no rounding loss during short sessions, no negative time',()=>{
  let m=start;
  for(let i=0;i<100;i++){
    m=changeMeter(m,'start',now+i*5000);
    m=changeMeter(m,'stop',now+i*5000+1357);
  }
  assert.equal(m.balanceMs,H-135700);
  assert.equal(remaining(live,now+365*24*H),0);
});
test('lock freezes credit, unlock does not start a session, credit never auto-starts',()=>{
  const held=changeMeter(live,'lock',now+12345);
  assert.equal(remaining(held,now+24*H),H-12345);
  const added=changeMeter(held,'credit',now+24*H,{hours:2});
  assert.equal(added.balanceMs,3*H-12345);
  assert.equal(added.untilMs,0);
  assert.equal(changeMeter(live,'credit',now+2*min,{hours:1}).untilMs,now+2*H);
  assert.equal(changeMeter(live,'credit',now+3*H,{hours:1}).untilMs,0);
});
test('reject duplicate, stale and invalid commands',()=>{
  assert.throws(()=>changeMeter(live,'start',now+1));
  assert.throws(()=>changeMeter(live,'stop',now-1));
  assert.throws(()=>changeMeter(live,'stop',now+1,{revision:1}));
  assert.throws(()=>changeMeter(live,'undo',now+1,{hours:1}));
  for(const h of [0,-1,NaN,1.1,1e12]) assert.throws(()=>newMeter(h));
});
test('hourly selection and calendar selection remain distinct even at 24 hours',()=>{
 const plan=(hours,price)=>({id:'p'+hours,name:'g',hours,price});
 const hourly=quote(plan(1,5000),24), day=quote(plan(24,50000),1);
 assert.equal(hourly.amount,120000);assert.equal(hourly.billing,'usage');
 assert.equal(day.amount,50000);assert.equal(day.billing,'calendar');
 assert.equal(quote(plan(0,1200000)).billing,'lifetime');
 assert.throws(()=>quote(plan(1,5000),0));
});
