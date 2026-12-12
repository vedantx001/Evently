import express from 'express';
import { bookEvent } from '../controllers/bookingController.js';
import {
  addSeats,
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { adminOnly, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, adminOnly, createEvent);
router.get('/', protect, getEvents);
router.get('/search', protect, searchEvents);
router.get('/:id', protect, getEventById);
router.put('/:id', protect, adminOnly, updateEvent);
router.delete('/:id', protect, adminOnly, deleteEvent);
router.post('/:id/book', protect, bookEvent);
router.post('/:id/add-seats', protect, adminOnly, addSeats);

export default router;
