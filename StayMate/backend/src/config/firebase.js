const admin = require('firebase-admin');
const path = require('path');

function clearBrokenLocalProxy() {
  for (const key of ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY', 'http_proxy', 'https_proxy', 'all_proxy']) {
    delete process.env[key];
  }
}

clearBrokenLocalProxy();

function loadCredential() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) return admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON));
  try { return admin.credential.cert(require(path.join(__dirname, '..', '..', 'serviceAccountKey.json'))); }
  catch (_error) { return admin.credential.applicationDefault(); }
}

if (!admin.apps.length) admin.initializeApp({ credential: loadCredential(), storageBucket: process.env.FIREBASE_STORAGE_BUCKET });

const db = admin.firestore();
db.settings({ preferRest: true, ignoreUndefinedProperties: true });

module.exports = { admin, db, bucket: process.env.FIREBASE_STORAGE_BUCKET ? admin.storage().bucket() : null };