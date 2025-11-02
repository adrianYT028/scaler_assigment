import { Router } from 'express';
import { EventController } from '../controllers/eventController';
import { body } from 'express-validator';

const router = Router();
const eventController = new EventController();

const eventValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('start_time').isISO8601().withMessage('Valid start time is required'),
  body('end_time').isISO8601().withMessage('Valid end time is required'),
  body('color').optional().isString(),
  body('description').optional().isString(),
  body('location').optional().isString(),
  body('is_all_day').optional().isBoolean(),
  body('recurrence_rule').optional().isString(),
];

router.get('/events', eventController.getAllEvents.bind(eventController));
router.get('/events/conflict', eventController.checkConflict.bind(eventController));
router.get('/events/:id', eventController.getEventById.bind(eventController));
router.post('/events', eventValidation, eventController.createEvent.bind(eventController));
router.put('/events/:id', eventValidation, eventController.updateEvent.bind(eventController));
router.delete('/events/:id', eventController.deleteEvent.bind(eventController));

export default router;
