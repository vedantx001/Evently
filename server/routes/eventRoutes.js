import express from 'express';
import {
  createEvent,
  deleteEvent,
  getEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, adminOnly, createEvent);
router.get('/', protect, getEvents);
router.get('/search', protect, searchEvents);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);

export default router;
