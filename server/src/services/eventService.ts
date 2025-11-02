import { query } from '../database/connection';
import { Event, CreateEventDTO, UpdateEventDTO } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { addDays, addWeeks, addMonths, addYears, parseISO, isBefore } from 'date-fns';

export class EventService {
  async getAllEvents(startDate?: string, endDate?: string): Promise<Event[]> {
    let queryText = 'SELECT * FROM events WHERE parent_event_id IS NULL';
    const params: any[] = [];
    
    if (startDate && endDate) {
      queryText += ' AND start_time <= $1 AND end_time >= $2';
      params.push(endDate, startDate);
    }
    
    queryText += ' ORDER BY start_time ASC';
    
    const result = await query(queryText, params.length > 0 ? params : undefined);
    const events = result.rows;
    
    const expandedEvents: Event[] = [];
    for (const event of events) {
      if (event.recurrence_rule && startDate && endDate) {
        const instances = this.generateRecurringInstances(
          event,
          new Date(startDate),
          new Date(endDate)
        );
        expandedEvents.push(...instances);
      } else {
        expandedEvents.push(event);
      }
    }
    
    return expandedEvents;
  }

  async getEventById(id: string): Promise<Event | null> {
    const result = await query(
      'SELECT * FROM events WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async createEvent(eventData: CreateEventDTO): Promise<Event> {
    const id = uuidv4();
    const {
      title,
      description,
      start_time,
      end_time,
      location,
      color = '#1a73e8',
      is_all_day = false,
      recurrence_rule,
      recurrence_end_date
    } = eventData;
    
    const result = await query(
      `INSERT INTO events (
        id, title, description, start_time, end_time, location, 
        color, is_all_day, recurrence_rule, recurrence_end_date
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        id, title, description, start_time, end_time, location,
        color, is_all_day, recurrence_rule, recurrence_end_date
      ]
    );
    
    return result.rows[0];
  }

  async updateEvent(id: string, eventData: UpdateEventDTO): Promise<Event | null> {
    const existingEvent = await this.getEventById(id);
    if (!existingEvent) {
      return null;
    }
    
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    Object.entries(eventData).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    });
    
    if (updates.length === 0) {
      return existingEvent;
    }
    
    values.push(id);
    const result = await query(
      `UPDATE events SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    
    return result.rows[0] || null;
  }

  async deleteEvent(id: string): Promise<boolean> {
    const result = await query(
      'DELETE FROM events WHERE id = $1 OR parent_event_id = $1',
      [id]
    );
    return (result.rowCount ?? 0) > 0;
  }

  async checkEventConflict(
    startTime: Date,
    endTime: Date,
    excludeEventId?: string
  ): Promise<boolean> {
    let queryText = `
      SELECT COUNT(*) as count FROM events 
      WHERE (start_time < $2 AND end_time > $1)
    `;
    const params: any[] = [startTime, endTime];
    
    if (excludeEventId) {
      queryText += ' AND id != $3';
      params.push(excludeEventId);
    }
    
    const result = await query(queryText, params);
    return parseInt(result.rows[0].count) > 0;
  }

  private generateRecurringInstances(
    baseEvent: Event,
    rangeStart: Date,
    rangeEnd: Date
  ): Event[] {
    if (!baseEvent.recurrence_rule) {
      return [baseEvent];
    }
    
    const instances: Event[] = [];
    const recurrence = this.parseRecurrenceRule(baseEvent.recurrence_rule);
    
    let currentDate = new Date(baseEvent.start_time);
    const eventDuration = new Date(baseEvent.end_time).getTime() - new Date(baseEvent.start_time).getTime();
    const maxEndDate = baseEvent.recurrence_end_date 
      ? new Date(baseEvent.recurrence_end_date)
      : addYears(rangeEnd, 1);
    
    while (isBefore(currentDate, rangeEnd) && isBefore(currentDate, maxEndDate)) {
      if (currentDate >= rangeStart) {
        const instanceStart = new Date(currentDate);
        const instanceEnd = new Date(currentDate.getTime() + eventDuration);
        
        instances.push({
          ...baseEvent,
          id: `${baseEvent.id}_${instanceStart.toISOString()}`,
          start_time: instanceStart,
          end_time: instanceEnd,
          parent_event_id: baseEvent.id
        });
      }
      
      currentDate = this.getNextOccurrence(currentDate, recurrence);
    }
    
    return instances.length > 0 ? instances : [baseEvent];
  }

  private parseRecurrenceRule(rule: string): any {
    try {
      return JSON.parse(rule);
    } catch {
      return { frequency: 'DAILY', interval: 1 };
    }
  }

  private getNextOccurrence(date: Date, recurrence: any): Date {
    const { frequency, interval = 1 } = recurrence;
    
    switch (frequency) {
      case 'DAILY':
        return addDays(date, interval);
      case 'WEEKLY':
        return addWeeks(date, interval);
      case 'MONTHLY':
        return addMonths(date, interval);
      case 'YEARLY':
        return addYears(date, interval);
      default:
        return addDays(date, 1);
    }
  }
}
