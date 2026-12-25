'use strict';
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { apply, Fail } = require('./core');

const db = getFirestore(initializeApp(), 'ai-studio-remixlogochinh-16427f78-3d2a-4787-a41d-e51a50de8249');
const SUPERS = ['chinhmanh29@gmail.com', 'baebechinh@gmail.com'];

exports.v3 = onCall(async ({ auth, data }) => {
  if (!auth?.token.email_verified) throw new HttpsError('unauthenticated', 'Cần đăng nhập');
  try {
    return await db.runTransaction(async (t) => {
      const ref = (c, id) => db.collection(c).doc(id);
      const tx = {
        get: async (c, id) => (await t.get(ref(c, id))).data() || null,
        rows: async (keys) => (await t.get(db.collection('v3_ledger').where('key', 'in', keys.slice(-30)))).docs.map((d) => ({ id: d.id, ...d.data() })),
        set: (c, id, o) => t.set(ref(c, id), o),
      };
      const me = await tx.get('admins', auth.uid);
      const isSuper = SUPERS.includes(auth.token.email) || me?.role === 'superadmin';
      const actor = isSuper ? { uid: auth.uid, super: true, disabled: me?.disabled } : me && { uid: auth.uid, perms: me.v3perms, disabled: me.disabled };
      return apply(tx, actor, data || {}, Date.now());
    });
  } catch (e) {
    if (e instanceof Fail) throw new HttpsError('failed-precondition', e.message);
    throw e;
  }
});
