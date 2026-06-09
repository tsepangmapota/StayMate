const { Router } = require('express');
const { body } = require('express-validator');
const { listRooms, getRoom, createRoom, updateRoom, deleteRoom } = require('../controllers/roomController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validate');
const router = Router();
const roomValidation = [body('title').trim().isLength({ min: 3 }), body('description').trim().isLength({ min: 10 }), body('price').isNumeric(), body('district').trim().notEmpty(), body('area').trim().notEmpty(), body('latitude').isNumeric(), body('longitude').isNumeric(), body('images').optional().isArray()];
router.get('/', listRooms); router.get('/:id', getRoom); router.post('/', requireAuth, requireRole('landlord'), roomValidation, validate, createRoom); router.put('/:id', requireAuth, requireRole('landlord'), updateRoom); router.delete('/:id', requireAuth, requireRole('landlord'), deleteRoom);
module.exports = router;
