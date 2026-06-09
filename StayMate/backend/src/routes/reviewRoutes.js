const { Router } = require('express');
const { body } = require('express-validator');
const { createReview, listReviews } = require('../controllers/reviewController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');

const router = Router();

router.get('/', listReviews);
router.post('/', requireAuth, requireRole('student'), [body('targetId').trim().notEmpty(), body('rating').isNumeric()], validate, createReview);

module.exports = router;
