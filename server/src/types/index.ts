export interface Event {
  id: string;
  title: string;
  description?: string;
  start_time: Date;
  end_time: Date;
  location?: string;
  color?: string;
  is_all_day?: boolean;
  recurrence_rule?: string;
  recurrence_end_date?: Date;
  parent_event_id?: string;
  created_at?: Date;
  updated_at?: Date;
}

export interface CreateEventDTO {
  title: string;
  description?: string;
  start_time: Date | string;
  end_time: Date | string;
  location?: string;
  color?: string;
  is_all_day?: boolean;
  recurrence_rule?: string;
  recurrence_end_date?: Date | string;
}

export interface UpdateEventDTO {
  title?: string;
  description?: string;
  start_time?: Date | string;
  end_time?: Date | string;
  location?: string;
  color?: string;
  is_all_day?: boolean;
  recurrence_rule?: string;
  recurrence_end_date?: Date | string;
}

export interface RecurrenceRule {
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval: number;
  daysOfWeek?: number[];
  endDate?: Date;
}
