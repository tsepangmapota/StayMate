const { Router } = require('express');
const { body } = require('express-validator');
const { addComment, createPost, listPosts, toggleLike } = require('../controllers/postController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');

const router = Router();

router.get('/', listPosts);
router.post('/', requireAuth, [body('type').trim().notEmpty(), body('body').trim().isLength({ min: 3 })], validate, createPost);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/comments', requireAuth, [body('body').trim().isLength({ min: 1 })], validate, addComment);

module.exports = router;
