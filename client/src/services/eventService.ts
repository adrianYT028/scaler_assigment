import { apiClient } from './api';
import { CalendarEvent, CreateEventDTO, UpdateEventDTO } from '../types';

export const eventService = {
  async getEvents(startDate?: string, endDate?: string): Promise<CalendarEvent[]> {
    const params = new URLSearchParams();
    if (startDate) params.append('startDate', startDate);
    if (endDate) params.append('endDate', endDate);
    
    const response = await apiClient.get(`/events?${params.toString()}`);
    return response.data.map((event: any) => ({
      ...event,
      start_time: new Date(event.start_time),
      end_time: new Date(event.end_time),
      recurrence_end_date: event.recurrence_end_date ? new Date(event.recurrence_end_date) : undefined,
    }));
  },

  async getEventById(id: string): Promise<CalendarEvent> {
    const response = await apiClient.get(`/events/${id}`);
    return {
      ...response.data,
      start_time: new Date(response.data.start_time),
      end_time: new Date(response.data.end_time),
      recurrence_end_date: response.data.recurrence_end_date 
        ? new Date(response.data.recurrence_end_date) 
        : undefined,
    };
  },

  async createEvent(eventData: CreateEventDTO): Promise<CalendarEvent> {
    const response = await apiClient.post('/events', eventData);
    return {
      ...response.data,
      start_time: new Date(response.data.start_time),
      end_time: new Date(response.data.end_time),
    };
  },

  async updateEvent(id: string, eventData: UpdateEventDTO): Promise<CalendarEvent> {
    const response = await apiClient.put(`/events/${id}`, eventData);
    return {
      ...response.data,
      start_time: new Date(response.data.start_time),
      end_time: new Date(response.data.end_time),
    };
  },

  async deleteEvent(id: string): Promise<void> {
    await apiClient.delete(`/events/${id}`);
  },

  async checkConflict(
    startTime: string,
    endTime: string,
    excludeEventId?: string
  ): Promise<boolean> {
    const params = new URLSearchParams({
      startTime,
      endTime,
    });
    if (excludeEventId) {
      params.append('excludeEventId', excludeEventId);
    }
    
    const response = await apiClient.get(`/events/conflict?${params.toString()}`);
    return response.data.hasConflict;
  },
};
