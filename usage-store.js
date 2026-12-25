import {newMeter, remaining, changeMeter, quote} from './usage.js';

export const USAGE_COLLECTION = 'licenseUsage';
export const PREFIX = 'AAP-HR-V3-';
export const isHourly = key => typeof key === 'string' && key.startsWith(PREFIX);
const requireThat = (value, message) => { if (!value) throw Error(message); };

// Query a server read timestamp. Local browser time is never used for settling a session.
export async function readServerClock(auth, project, database, key, fetcher = fetch) {
  const user = auth.currentUser;
  requireThat(user && /^[A-Z0-9_-]{6,40}$/.test(key), 'Cần đăng nhập và chọn KEY hợp lệ.');
  const base = 'projects/' + project + '/databases/' + database + '/documents';
  const token = await user.getIdToken();
  const response = await fetcher('https://firestore.googleapis.com/v1/' + base + ':batchGet', {
    method:'POST', cache:'no-store', signal: AbortSignal.timeout(10000),
    headers:{Authorization: 'Bearer ' + token,'Content-Type':'application/json'},
    body: JSON.stringify({documents:[base + '/licenses/' + key], mask:{fieldPaths:['key']}})
  });
  requireThat(response.ok && auth.currentUser?.uid === user.uid, 'Chưa xác nhận được giờ máy chủ.');
  const rows = await response.json();
  const at = Date.parse(rows[0]?.readTime);
  requireThat(Number.isSafeInteger(at) && at>0, 'Máy chủ không trả về mốc thời gian hợp lệ.');
  return at;
}

// A single transaction covers all license, meter and payment writes.
// Read every dependency before queuing writes, including during SDK retries.
export function usageStore({F, db, enc, dec, serverTime}) {
  const ref = (c,id) => F.doc(db,c,id);
  const read = async (tx,c,id) => {
    const snap=await tx.get(ref(c,id));
    return snap.exists() ? {...dec(snap.data()),id} : null;
  };
  const checkPlan = async (tx, sale) => {
    if (sale.test) return;
    const fresh = quote(await read(tx,'plans',sale.packageId),sale.hours);
    requireThat(fresh.amount===sale.amount && fresh.billing===sale.billing && fresh.hours===sale.hours &&
      fresh.packageName===sale.packageName,'Bảng giá đã đổi. Hãy làm mới và kiểm tra lại.');
  };
  const writePayment = (tx, op) => tx.set(ref('payments',op[2]),enc(op[3]));
  const saveMeter = (tx,id,m) => tx.set(ref(USAGE_COLLECTION,id),m);
  return {
    createUsage: (items,sale) => F.runTransaction(db,async tx=>{
      requireThat(sale.billing==='usage' && items.length && new Set(items.map(x=>x.license.key)).size===items.length,
        'Danh sách KEY tính giờ không hợp lệ.');
      await checkPlan(tx,sale);
      for (const {license} of items) {
        const id=license.key;
        requireThat(isHourly(id) && !license.isLifetime && !await read(tx,'licenses',id) && !await read(tx,USAGE_COLLECTION,id),
          'KEY đã tồn tại hoặc không hợp lệ.');
      }
      for(const {license,payment} of items) {
        const id=license.key;
        tx.set(ref('licenses',id),enc({...license,expiresAt:F.Timestamp.fromMillis(0),durationDays:0}));
        saveMeter(tx,id,newMeter(sale.hours));
        if(!sale.test) writePayment(tx,payment);
      }
    }),
    usageAction: (id,op,{sale,payment,revision,undoId}={}) => F.runTransaction(db,async tx=>{
      requireThat(isHourly(id),'KEY không tính theo giờ sử dụng.');
      const k=await read(tx,'licenses',id), m=await read(tx,USAGE_COLLECTION,id);
      requireThat(k && m && !k.isLifetime && k.expiresAt===m.untilMs,
        'Trạng thái KEY và số giờ không khớp. Kiểm tra dữ liệu trước khi tiếp tục.');
      requireThat(m.revision===revision,'Phiên đã thay đổi. Hãy làm mới.');
      const patch={updatedAt:F.serverTimestamp()};
      if(op==='delete'){
        requireThat(!k.boundDevices.length && !m.balanceMs,'Chỉ xóa KEY đã hết giờ và đã gỡ máy.');
        tx.delete(ref(USAGE_COLLECTION,id)); tx.delete(ref('licenses',id)); return;
      }
      if(op==='start'||op==='credit') requireThat(k.status==='active','KEY đang bị khoá.');
      let hours;
      if(op==='credit'){
        requireThat(sale.billing==='usage' && !sale.test,'Vui lòng nạp giờ lẻ cho KEY giờ sử dụng.');
        await checkPlan(tx,sale);
        hours=sale.hours;
      }
      if(op==='undo'){
        const p=await read(tx,'payments',undoId);
        requireThat(p && p.key===id && p.billing==='usage' && !p.refunded && p.operation==='renew',
          'Không thể hoàn tác khoản này.');
        hours=p.hours;
      }
      if(op==='unbind')patch.boundDevices=[];
      if(op==='lock')patch.status='revoked';
      if(op==='unlock') {
        requireThat(k.status==='revoked' && !m.untilMs,'KEY không ở trạng thái đã khoá.');
        patch.status='active';
      }
      const now=await serverTime(id);
      const next=changeMeter(m,op==='unlock'?'lock':op,now,{hours,revision});
      patch.expiresAt=F.Timestamp.fromMillis(next.untilMs);
      if(op==='credit')writePayment(tx,payment);
      if(op==='undo')tx.update(ref('payments',undoId),{refunded:true});
      saveMeter(tx,id,next);
      tx.update(ref('licenses',id),patch);
      return remaining(next,now);
    })
  };
}
