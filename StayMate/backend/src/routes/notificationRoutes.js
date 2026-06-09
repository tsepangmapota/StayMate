const { Router } = require('express');
const { body } = require('express-validator');
const { createNotification, listNotifications, markRead } = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');

const router = Router();

router.get('/', requireAuth, listNotifications);
router.post('/', requireAuth, [body('title').trim().notEmpty(), body('body').trim().notEmpty()], validate, createNotification);
router.post('/:id/read', requireAuth, markRead);

module.exports = router;
