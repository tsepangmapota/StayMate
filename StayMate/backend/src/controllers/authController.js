const bcrypt = require('bcryptjs');
const { db, admin } = require('../config/firebase');
const { USERS } = require('../models/collections');
const { signToken } = require('../utils/tokens');

const FIREBASE_API_KEY = process.env.FIREBASE_API_KEY; // add this to .env

async function createFirebaseUser(email, password, displayName) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, displayName, returnSecureToken: true })
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data; // { localId (uid), idToken, ... }
}

async function signInFirebaseUser(email, password) {
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, returnSecureToken: true })
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data; // { localId, idToken, ... }
}

async function register(req, res, next) {
  try {
    const { name, email, password, role = 'student', district = '', area = '' } = req.body;
    const existing = await db.collection(USERS).where('email', '==', email.toLowerCase()).limit(1).get();
    if (!existing.empty) return res.status(409).json({ message: 'Email is already registered' });
    const passwordHash = await bcrypt.hash(password, 12);
    const authUser = await createFirebaseUser(email, password, name);
    const uid = authUser.localId;
    const firebaseToken = authUser.idToken;
    const user = {
      name, email: email.toLowerCase(), role, district, area,
      photoURL: '', bio: '', university: '', course: '', budget: 0,
      preferences: {}, location: { district, area }, roommateSettings: {},
      passwordHash,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    await db.collection(USERS).doc(uid).set(user);
    res.status(201).json({
      token: signToken({ id: uid, ...user }),
      firebaseToken,
      user: { id: uid, name, email: user.email, role, district, area, photoURL: '', bio: '', university: '', course: '', budget: 0, preferences: {}, location: { district, area }, roommateSettings: {} }
    });
  } catch (error) { next(error); }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const snapshot = await db.collection(USERS).where('email', '==', email.toLowerCase()).limit(1).get();
    if (snapshot.empty) return res.status(401).json({ message: 'Invalid email or password' });
    const doc = snapshot.docs[0];
    const user = doc.data();
    if (!(await bcrypt.compare(password, user.passwordHash || ''))) return res.status(401).json({ message: 'Invalid email or password' });
    const authData = await signInFirebaseUser(email, password);
    const firebaseToken = authData.idToken;
    const { passwordHash, ...safeUser } = user;
    res.json({ token: signToken({ id: doc.id, ...user }), firebaseToken, user: { id: doc.id, ...safeUser } });
  } catch (error) { next(error); }
}

function me(req, res) { const { passwordHash, ...safeUser } = req.user; res.json({ user: safeUser }); }

async function firebaseToken(req, res, next) {
  try {
    const customToken = await admin.auth().createCustomToken(req.user.id);
    res.json({ firebaseToken: customToken });
  } catch (error) {
    next(error);
  }
}

module.exports = { register, login, me, firebaseToken };