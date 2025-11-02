import { useCalendarStore } from '../store/calendarStore';
import MonthView from './views/MonthView';
import WeekView from './views/WeekView';
import DayView from './views/DayView';

const CalendarGrid = () => {
  const { viewType } = useCalendarStore();

  return (
    <div className="h-full">
      {viewType === 'month' && <MonthView />}
      {viewType === 'week' && <WeekView />}
      {viewType === 'day' && <DayView />}
    </div>
  );
};

export default CalendarGrid;
