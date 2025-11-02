import { Request, Response } from 'express';
import { EventService } from '../services/eventService';
import { validationResult } from 'express-validator';

const eventService = new EventService();

export class EventController {
  async getAllEvents(req: Request, res: Response): Promise<void> {
    try {
      const { startDate, endDate } = req.query;
      const events = await eventService.getAllEvents(
        startDate as string,
        endDate as string
      );
      res.json(events);
    } catch (error) {
      console.error('Error fetching events:', error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }

  async getEventById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const event = await eventService.getEventById(id);
      
      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }
      
      res.json(event);
    } catch (error) {
      console.error('Error fetching event:', error);
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  }

  async createEvent(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const startTime = new Date(req.body.start_time);
      const endTime = new Date(req.body.end_time);
      
      if (startTime >= endTime) {
        res.status(400).json({ error: 'End time must be after start time' });
        return;
      }

      const event = await eventService.createEvent(req.body);
      res.status(201).json(event);
    } catch (error) {
      console.error('Error creating event:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  }

  async updateEvent(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { id } = req.params;
      
      if (req.body.start_time && req.body.end_time) {
        const startTime = new Date(req.body.start_time);
        const endTime = new Date(req.body.end_time);
        
        if (startTime >= endTime) {
          res.status(400).json({ error: 'End time must be after start time' });
          return;
        }
      }

      const event = await eventService.updateEvent(id, req.body);
      
      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }
      
      res.json(event);
    } catch (error) {
      console.error('Error updating event:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  }

  async deleteEvent(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const deleted = await eventService.deleteEvent(id);
      
      if (!deleted) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }
      
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting event:', error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  }

  async checkConflict(req: Request, res: Response): Promise<void> {
    try {
      const { startTime, endTime, excludeEventId } = req.query;
      
      if (!startTime || !endTime) {
        res.status(400).json({ error: 'Start time and end time are required' });
        return;
      }

      const hasConflict = await eventService.checkEventConflict(
        new Date(startTime as string),
        new Date(endTime as string),
        excludeEventId as string
      );
      
      res.json({ hasConflict });
    } catch (error) {
      console.error('Error checking conflict:', error);
      res.status(500).json({ error: 'Failed to check conflict' });
    }
  }
}
