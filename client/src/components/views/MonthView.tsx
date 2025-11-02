import { 
  startOfMonth, 
  endOfMonth, 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday
} from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const MonthView = () => {
  const { selectedDate, getFilteredEvents, setSelectedDate, setEventModalOpen, setSelectedEvent } = useCalendarStore();

  const events = getFilteredEvents();

  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // 0 = Sunday
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const days = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getEventsForDay = (day: Date) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_time);
      return isSameDay(eventStart, day);
    });
  };

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
    setSelectedEvent(null);
    setEventModalOpen(true);
  };

  return (
    <div className="h-full flex flex-col bg-white overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-7 auto-rows-auto">
          {/* Day names header */}
          {weekDays.map((day, idx) => (
            <div
              key={day}
              className={clsx(
                "py-3 text-center text-sm font-medium text-gray-700 bg-white border-b border-gray-200 sticky top-0 z-10",
                idx < 6 && "border-r border-gray-200"
              )}
            >
              {day}
            </div>
          ))}

          {/* Calendar days */}
          {days.map((day, index) => {
            const dayEvents = getEventsForDay(day);
            const isCurrentMonth = isSameMonth(day, selectedDate);
            const isDayToday = isToday(day);

            return (
              <motion.div
                key={day.toString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2, delay: index * 0.01 }}
                onClick={() => handleDayClick(day)}
                className={clsx(
                  'min-h-[120px] p-2 cursor-pointer hover:bg-gray-50 transition-colors',
                  'border-b border-gray-200',
                  index % 7 < 6 && 'border-r border-gray-200',
                  !isCurrentMonth && 'bg-gray-50/50'
                )}
              >
              <div className="flex justify-between items-start mb-1">
                <span
                  className={clsx(
                    'text-sm font-medium flex items-center justify-center w-7 h-7 rounded-full',
                    isDayToday && 'bg-primary text-white',
                    !isDayToday && isCurrentMonth && 'text-gray-900',
                    !isDayToday && !isCurrentMonth && 'text-gray-400'
                  )}
                >
                  {format(day, 'd')}
                </span>
              </div>

              <div className="space-y-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedEvent(event);
                      setEventModalOpen(true);
                    }}
                    className="px-2 py-1 rounded text-xs font-medium truncate hover:shadow-sm transition-shadow cursor-pointer"
                    style={{
                      backgroundColor: event.color || '#1a73e8',
                      color: 'white',
                    }}
                  >
                    {event.is_all_day && <span className="mr-1">●</span>}
                    {format(new Date(event.start_time), 'h:mm a')} {event.title}
                  </motion.div>
                ))}
                {dayEvents.length > 3 && (
                  <div className="text-xs text-gray-500 pl-2">
                    +{dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
        </div>
      </div>
    </div>
  );
};

export default MonthView;

