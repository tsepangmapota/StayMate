const { Router } = require('express');
const { body } = require('express-validator');
const { listFavorites, toggleFavorite } = require('../controllers/favoriteController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const router = Router();
router.get('/', requireAuth, listFavorites);
router.post('/toggle', requireAuth, [body('targetId').trim().notEmpty(), body('type').isIn(['accommodation', 'roommate'])], validate, toggleFavorite);
module.exports = router;
