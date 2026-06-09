const { db, admin } = require('../config/firebase');
const { NOTIFICATIONS } = require('../models/collections');

async function listNotifications(req, res, next) {
  try {
    const snapshot = await db.collection(NOTIFICATIONS).where('userId', '==', req.user.id).orderBy('createdAt', 'desc').limit(100).get();
    res.json({ notifications: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (error) { next(error); }
}

async function createNotification(req, res, next) {
  try {
    const payload = {
      userId: req.body.userId || req.user.id,
      title: req.body.title,
      body: req.body.body,
      type: req.body.type || 'system',
      read: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const doc = await db.collection(NOTIFICATIONS).add(payload);
    res.status(201).json({ notification: { id: doc.id, ...payload } });
  } catch (error) { next(error); }
}

async function markRead(req, res, next) {
  try {
    const ref = db.collection(NOTIFICATIONS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ message: 'Notification not found' });
    if (doc.data().userId !== req.user.id) return res.status(403).json({ message: 'Not your notification' });
    await ref.update({ read: true });
    res.json({ ok: true });
  } catch (error) { next(error); }
}

module.exports = { listNotifications, createNotification, markRead };
