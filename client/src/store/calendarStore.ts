import { create } from 'zustand';
import { CalendarEvent, ViewType } from '../types';
import { eventService } from '../services/eventService';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, startOfDay, endOfDay } from 'date-fns';

interface CalendarState {
  events: CalendarEvent[];
  selectedDate: Date;
  viewType: ViewType;
  isLoading: boolean;
  error: string | null;
  selectedEvent: CalendarEvent | null;
  isEventModalOpen: boolean;
  searchQuery: string;
  
  setSelectedDate: (date: Date) => void;
  setViewType: (view: ViewType) => void;
  setSelectedEvent: (event: CalendarEvent | null) => void;
  setEventModalOpen: (open: boolean) => void;
  setSearchQuery: (query: string) => void;
  getFilteredEvents: () => CalendarEvent[];
  
  fetchEvents: () => Promise<void>;
  createEvent: (eventData: any) => Promise<void>;
  updateEvent: (id: string, eventData: any) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: [],
  selectedDate: new Date(),
  viewType: 'month',
  isLoading: false,
  error: null,
  selectedEvent: null,
  isEventModalOpen: false,
  searchQuery: '',

  setSelectedDate: (date: Date) => set({ selectedDate: date }),
  
  setViewType: (view: ViewType) => {
    set({ viewType: view });
    get().fetchEvents();
  },
  
  setSelectedEvent: (event: CalendarEvent | null) => set({ selectedEvent: event }),
  
  setEventModalOpen: (open: boolean) => set({ isEventModalOpen: open }),

  setSearchQuery: (query: string) => set({ searchQuery: query }),

  getFilteredEvents: () => {
    const { events, searchQuery } = get();
    if (!searchQuery.trim()) {
      return events;
    }
    
    const query = searchQuery.toLowerCase();
    return events.filter(event => 
      event.title.toLowerCase().includes(query) ||
      event.description?.toLowerCase().includes(query) ||
      event.location?.toLowerCase().includes(query)
    );
  },

  fetchEvents: async () => {
    set({ isLoading: true, error: null });
    try {
      const { selectedDate, viewType } = get();
      let startDate: Date;
      let endDate: Date;

      switch (viewType) {
        case 'month':
          startDate = startOfWeek(startOfMonth(selectedDate));
          endDate = endOfWeek(endOfMonth(selectedDate));
          break;
        case 'week':
          startDate = startOfWeek(selectedDate);
          endDate = endOfWeek(selectedDate);
          break;
        case 'day':
          startDate = startOfDay(selectedDate);
          endDate = endOfDay(selectedDate);
          break;
      }

      const events = await eventService.getEvents(
        startDate.toISOString(),
        endDate.toISOString()
      );
      
      set({ events, isLoading: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
    }
  },

  createEvent: async (eventData: any) => {
    set({ isLoading: true, error: null });
    try {
      await eventService.createEvent(eventData);
      await get().fetchEvents();
      set({ isLoading: false, isEventModalOpen: false });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  updateEvent: async (id: string, eventData: any) => {
    set({ isLoading: true, error: null });
    try {
      await eventService.updateEvent(id, eventData);
      await get().fetchEvents();
      set({ isLoading: false, isEventModalOpen: false, selectedEvent: null });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },

  deleteEvent: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await eventService.deleteEvent(id);
      await get().fetchEvents();
      set({ isLoading: false, isEventModalOpen: false, selectedEvent: null });
    } catch (error: any) {
      set({ error: error.message, isLoading: false });
      throw error;
    }
  },
}));
