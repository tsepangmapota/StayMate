const { Router } = require('express');
const { body } = require('express-validator');
const { listMessages, markRead, sendMessage } = require('../controllers/messageController');
const { requireAuth } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');

const router = Router();

router.get('/', requireAuth, listMessages);
router.post('/', requireAuth, [body('threadId').trim().notEmpty(), body('recipientId').trim().notEmpty()], validate, sendMessage);
router.post('/:id/read', requireAuth, markRead);

module.exports = router;
