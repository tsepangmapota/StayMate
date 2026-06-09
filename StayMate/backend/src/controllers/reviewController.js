const { db, admin } = require('../config/firebase');
const { REVIEWS } = require('../models/collections');

async function listReviews(req, res, next) {
  try {
    let query = db.collection(REVIEWS);
    if (req.query.targetId) query = query.where('targetId', '==', req.query.targetId);
    const snapshot = await query.orderBy('createdAt', 'desc').get();
    res.json({ reviews: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (error) { next(error); }
}

async function createReview(req, res, next) {
  try {
    const rating = Math.min(5, Math.max(1, Number(req.body.rating)));
    const payload = {
      targetId: req.body.targetId,
      landlordId: req.body.landlordId || '',
      authorId: req.user.id,
      authorName: req.user.name,
      rating,
      body: req.body.body || '',
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const doc = await db.collection(REVIEWS).add(payload);
    res.status(201).json({ review: { id: doc.id, ...payload } });
  } catch (error) { next(error); }
}

module.exports = { listReviews, createReview };
