const test = require('node:test');
const assert = require('node:assert');
const { apply } = require('../functions/core');

function world() {
  const db = new Map(); let n = 0;
  const all = (p) => [...db].filter(([k]) => k.startsWith(p)).map(([k, v]) => ({ id: k.slice(p.length), ...v }));
  const tx = { get: async (c, id) => structuredClone(db.get(`${c}/${id}`) || null), rows: async (keys) => all('v3_ledger/').filter((r) => keys.includes(r.key)), set: (c, id, o) => db.set(`${c}/${id}`, structuredClone(o)) };
  const boss = { uid: 'boss', super: true }, staff = { uid: 'nv', perms: { sell: true } };
  const run = (req, actor = staff) => apply(tx, actor, { id: 'KEY-0001', method: 'cash', requestId: 'request-' + ++n, ...req }, n);
  return { run, boss, ledger: () => all('v3_ledger/'), key: (id = 'KEY-0001') => db.get('v3_keys/' + id) };
}
const mk = (w, hours, extra) => w.run({ op: 'create', cpu: 'CPU-00000001', hours, ...extra });
const sum = (rows) => rows.reduce((t, r) => t + r.amount, 0);

test('1: bán 24 giờ', async () => { const w = world(); assert.equal((await mk(w, 24)).amount, 120000); assert.equal(w.key().balanceMin, 1440); assert.equal(w.ledger()[0].credit, 'nv'); });
test('2: 720 giờ rồi nâng Vĩnh viễn', async () => { const w = world(); await mk(w, 720); assert.equal((await w.run({ op: 'upgrade' })).amount, 400000); });
test('tự thành Vĩnh viễn, chỉ thu đến đủ', async () => { const w = world(); const r = await mk(w, 900); assert.equal(r.amount, 4000000); assert.equal(r.lifetime, true); });
test('3: hoàn 10 giờ, trừ người bán, giữ dòng gốc', async () => {
  const w = world(); await mk(w, 24); await w.run({ op: 'refund', hours: 10, reason: 'x' }, w.boss);
  const [a, b] = w.ledger(); assert.equal(a.amount, 120000); assert.equal(b.amount, -50000); assert.equal(b.credit, 'nv'); assert.equal(w.key().balanceMin, 840); assert.equal(sum(w.ledger()), 70000);
});
test('giờ tặng không hoàn', async () => { const w = world(); await mk(w, 1); await w.run({ op: 'gift', hours: 5 }, w.boss); await assert.rejects(w.run({ op: 'refund', hours: 2, reason: 'x' }, w.boss)); });
test('4: bấm hai lần chỉ một dòng', async () => { const w = world(); await mk(w, 1); const q = { op: 'sell', hours: 2, requestId: 'same-request' }; await w.run(q); await w.run(q); assert.equal(w.ledger().length, 2); });
test('5: nhân viên không xoá, hoàn, tặng', async () => { const w = world(); await mk(w, 1); for (const op of ['remove', 'refund', 'gift']) await assert.rejects(w.run({ op, hours: 1, reason: 'x' }), /quyền/); });
test('8: hai key mỗi key 24 giờ', async () => { const w = world(); await mk(w, 24); await mk(w, 24, { id: 'KEY-0002' }); assert.equal(sum(w.ledger()), 240000); });
test('key khoá không cộng được', async () => { const w = world(); await mk(w, 1); await w.run({ op: 'lock', reason: 'x' }, w.boss); await assert.rejects(w.run({ op: 'sell', hours: 1 }), /khoá/); });
test('tiền lẻ bị từ chối', async () => { const w = world(); await assert.rejects(mk(w, undefined, { money: 7000 }), /bội số/); });
test('chuyển máy giữ số đã trả', async () => {
  const w = world(); await mk(w, 720); await w.run({ op: 'transfer', newId: 'KEY-0002', cpu: 'CPU-00000002', reason: 'hỏng' }, w.boss);
  assert.equal((await w.run({ op: 'upgrade', id: 'KEY-0002' })).amount, 400000);
  assert.equal(w.key().status, 'locked'); await assert.rejects(w.run({ op: 'unlock' }, w.boss));
});
