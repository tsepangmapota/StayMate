const { db, admin } = require('../config/firebase');
const { MESSAGES } = require('../models/collections');

async function listMessages(req, res, next) {
  try {
    let query = db.collection(MESSAGES).where('participants', 'array-contains', req.user.id);
    if (req.query.threadId) query = query.where('threadId', '==', req.query.threadId);
    const snapshot = await query.orderBy('createdAt', 'desc').limit(Number(req.query.limit || 100)).get();
    res.json({ messages: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (error) { next(error); }
}

async function sendMessage(req, res, next) {
  try {
    const participants = Array.from(new Set([req.user.id, req.body.recipientId].filter(Boolean)));
    const payload = {
      threadId: req.body.threadId,
      senderId: req.user.id,
      senderName: req.user.name,
      recipientId: req.body.recipientId,
      participants,
      text: req.body.text || '',
      imageUrl: req.body.imageUrl || '',
      readBy: [req.user.id],
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const doc = await db.collection(MESSAGES).add(payload);
    res.status(201).json({ message: { id: doc.id, ...payload } });
  } catch (error) { next(error); }
}

async function markRead(req, res, next) {
  try {
    const ref = db.collection(MESSAGES).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ message: 'Message not found' });
    if (!(doc.data().participants || []).includes(req.user.id)) return res.status(403).json({ message: 'Not part of this conversation' });
    await ref.update({ readBy: admin.firestore.FieldValue.arrayUnion(req.user.id) });
    res.json({ ok: true });
  } catch (error) { next(error); }
}

module.exports = { listMessages, sendMessage, markRead };
