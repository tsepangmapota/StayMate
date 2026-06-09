const { db, admin } = require('../config/firebase');
const { POSTS } = require('../models/collections');

async function listPosts(req, res, next) {
  try {
    let query = db.collection(POSTS);
    if (req.query.district) query = query.where('district', '==', req.query.district);
    const snapshot = await query.orderBy('createdAt', 'desc').limit(Number(req.query.limit || 50)).get();
    res.json({ posts: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
  } catch (error) { next(error); }
}

async function createPost(req, res, next) {
  try {
    const payload = {
      type: req.body.type,
      body: req.body.body,
      district: req.body.district || req.user.district || '',
      area: req.body.area || req.user.area || '',
      authorId: req.user.id,
      authorName: req.user.name,
      likes: [],
      comments: [],
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    const doc = await db.collection(POSTS).add(payload);
    res.status(201).json({ post: { id: doc.id, ...payload } });
  } catch (error) { next(error); }
}

async function toggleLike(req, res, next) {
  try {
    const ref = db.collection(POSTS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ message: 'Post not found' });
    const likes = doc.data().likes || [];
    const nextLikes = likes.includes(req.user.id) ? likes.filter((id) => id !== req.user.id) : [...likes, req.user.id];
    await ref.update({ likes: nextLikes, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    res.json({ likes: nextLikes });
  } catch (error) { next(error); }
}

async function addComment(req, res, next) {
  try {
    const ref = db.collection(POSTS).doc(req.params.id);
    const doc = await ref.get();
    if (!doc.exists) return res.status(404).json({ message: 'Post not found' });
    const comment = {
      id: db.collection('_').doc().id,
      authorId: req.user.id,
      authorName: req.user.name,
      body: req.body.body,
      createdAt: Date.now()
    };
    await ref.update({ comments: admin.firestore.FieldValue.arrayUnion(comment), updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    res.status(201).json({ comment });
  } catch (error) { next(error); }
}

module.exports = { listPosts, createPost, toggleLike, addComment };
