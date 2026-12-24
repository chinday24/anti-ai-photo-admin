// Local admin helpers. No Firebase permissions or schema changes.
export const DEFAULT_TEMPLATE = 'Key kích hoạt Anti AI Photo:\n{key}\nKhách hàng: {customer}\nThời hạn: {duration}\nSố máy dùng mỗi key: {devices}';
export const DAY = 86400000;
export const normalizeCustomer = v => String(v || '').trim().normalize('NFC').toLocaleLowerCase('vi');
export const maskKey = v => { const s = String(v || ''); return s.length > 8 ? s.slice(0, 4) + '••••' + s.slice(-3) : '••••••'; };
export function freshData() { return {customers: [], payments: [], logs: [], template: '', hideKeys: false}; }
export function applyTemplate(template, c) {
  const fields = {key: c.keys.join('\n'), customer: c.label || 'Quý khách', duration: c.duration, devices: c.maxDevices};
  return (template || DEFAULT_TEMPLATE).replace(/\{(key|customer|duration|devices)\}/g, (_, name) => String(fields[name] ?? ''));
}
export function filterKeys(records, options, health, now = Date.now()) {
  const q = String(options.search || '').trim().toLowerCase();
  const out = records.filter(r => {
    const h = health(r);
    if (options.status && options.status !== 'all' && !(options.status === 'active' ? ['active','expiring'].includes(h) : h === options.status)) return false;
    if (options.customer && normalizeCustomer(r.label) !== options.customer) return false;
    if (q && ![r.key, r.label, ...(r.boundDevices || [])].some(v => String(v || '').toLowerCase().includes(q))) return false;
    if (options.type === 'lifetime' && !r.isLifetime || options.type === 'timed' && r.isLifetime) return false;
    if (options.device === 'bound' && !(r.boundDevices || []).length || options.device === 'free' && (r.boundDevices || []).length) return false;
    if (Number(options.days) > 0 && (r.isLifetime || h === 'revoked' || !(r.expiresAtMs > now && r.expiresAtMs <= now + Number(options.days) * DAY))) return false;
    return true;
  });
  if (options.sort === 'new') out.sort((a,b) => (b.createdAtMs || 0)-(a.createdAtMs || 0));
  if (options.sort === 'expiry') out.sort((a,b) => (a.isLifetime ? Infinity : a.expiresAtMs || Infinity)-(b.isLifetime ? Infinity : b.expiresAtMs || Infinity));
  if (options.sort === 'name') out.sort((a,b) => String(a.label || '').localeCompare(String(b.label || ''), 'vi'));
  return out;
}
export function groupCustomers(licenses, metadata) {
  const map = new Map();
  for (const r of licenses) {
    const id = normalizeCustomer(r.label);
    if (!id) continue;
    if (!map.has(id)) map.set(id, {id, name: String(r.label).trim(), keys: []});
    map.get(id).keys.push(r);
  }
  for (const m of metadata) {
    if (!map.has(m.id)) map.set(m.id, {id: m.id, name: m.name || m.id, keys: []});
    Object.assign(map.get(m.id), {contact: m.contact || '', note: m.note || '', pinned: !!m.pinned});
  }
  return [...map.values()].sort((a,b) => Number(!!b.pinned)-Number(!!a.pinned) || a.name.localeCompare(b.name, 'vi'));
}
let dbPromise;
function openLocal() {
  if (!dbPromise) dbPromise = new Promise((resolve,reject) => {
    const req = indexedDB.open('anti-ai-admin-extras', 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('accounts')) req.result.createObjectStore('accounts'); };
    req.onsuccess = () => { const db = req.result; db.onversionchange = () => { db.close(); dbPromise = undefined; }; resolve(db); };
    req.onerror = () => reject(req.error);
    req.onblocked = () => reject(new Error('IndexedDB bị chặn'));
  }).catch(err => {dbPromise = undefined; throw err;});
  return dbPromise;
}
export async function readLocal(uid) {
  const db = await openLocal();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('accounts','readonly');
    const req = tx.objectStore('accounts').get(uid);
    req.onsuccess = () => resolve({...freshData(), ...req.result});
    req.onerror = () => reject(req.error);
  });
}
export async function changeLocal(uid, change) {
  const db = await openLocal();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('accounts','readwrite');
    const store = tx.objectStore('accounts');
    const req = store.get(uid);
    let next;
    req.onsuccess = () => {
      try { next = {...freshData(), ...req.result}; change(next); store.put(next, uid); }
      catch (e) { reject(e); tx.abort(); }
    };
    tx.oncomplete = () => resolve(next);
    tx.onabort = tx.onerror = () => reject(tx.error || new Error('Không lưu được dữ liệu'));
  });
}
// Minimal valid OOXML workbook with uncompressed ZIP records. Strings are inline
// strings, never formulas, including values beginning with =, +, -, or @.
const enc = new TextEncoder();
function xml(v) { return String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function col(n) { let s=''; for(n++;n;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s; }
function crc32(bytes) { let c=0xffffffff; for(const b of bytes){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);} return (c^0xffffffff)>>>0; }
function header(n, fields) { const a=new Uint8Array(n), d=new DataView(a.buffer); for (const [offset,value,width] of fields) width===2?d.setUint16(offset,value,true):d.setUint32(offset,value,true);return a; }
function zip(files) {
  const parts=[], central=[]; let offset=0, length=0;
  for(const [name,value] of Object.entries(files)){
    const n=enc.encode(name), b=enc.encode(value), crc=crc32(b);
    const local=header(30,[[0,0x04034b50],[4,20,2],[12,33,2],[14,crc],[18,b.length],[22,b.length],[26,n.length,2]]);
    const entry=header(46,[[0,0x02014b50],[4,20,2],[6,20,2],[14,33,2],[16,crc],[20,b.length],[24,b.length],[28,n.length,2],[42,offset]]);
    parts.push(local,n,b);central.push(entry,n);offset+=local.length+n.length+b.length;length+=entry.length+n.length;
  }
  const end=header(22,[[0,0x06054b50],[8,Object.keys(files).length,2],[10,Object.keys(files).length,2],[12,length],[16,offset]]);
  const result=new Uint8Array(offset+length+22);let p=0;for(const bytes of [...parts,...central,end]){result.set(bytes,p);p+=bytes.length;}return result;
}
export function workbook(rows) {
  const sheet=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{const ref=col(j)+(i+1);return typeof v==='number'&&Number.isFinite(v)?'<c r="'+ref+'"><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(v)+'</t></is></c>';}).join('')+'</row>').join('');
  return zip({
    '[Content_Types].xml':'<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    '_rels/.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    'xl/workbook.xml':'<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Dữ liệu" sheetId="1" r:id="rId1"/></sheets></workbook>',
    'xl/_rels/workbook.xml.rels':'<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    'xl/worksheets/sheet1.xml':'<?xml version="1.0" encoding="UTF-8"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>'+sheet+'</sheetData></worksheet>'
  });
}
export function downloadWorkbook(rows, filename) {
  const url=URL.createObjectURL(new Blob([workbook(rows)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  const a=document.createElement('a');a.href=url;a.download=filename+'.xlsx';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
