import { 
  startOfWeek, 
  endOfWeek, 
  eachDayOfInterval,
  eachHourOfInterval,
  format,
  isSameDay,
  isToday,
  startOfDay,
  isSameHour
} from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const WeekView = () => {
  const { selectedDate, getFilteredEvents, setSelectedEvent, setEventModalOpen } = useCalendarStore();

  const events = getFilteredEvents();

  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 0 }); // 0 = Sunday
  const weekEnd = endOfWeek(selectedDate, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getEventsForDayAndHour = (day: Date, hour: number) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_time);
      const eventHour = eventStart.getHours();
      return isSameDay(eventStart, day) && eventHour === hour;
    });
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="grid grid-cols-8 border-b border-gray-200 sticky top-0 bg-white z-10">
        <div className="w-20 border-r border-gray-200"></div>
        {days.map((day) => (
          <div
            key={day.toString()}
            className={clsx(
              'py-3 text-center border-r border-gray-200 last:border-r-0',
              isToday(day) && 'bg-primary-light'
            )}
          >
            <div className="text-xs text-gray-600 uppercase">{format(day, 'EEE')}</div>
            <div
              className={clsx(
                'text-2xl font-medium mt-1 inline-flex items-center justify-center w-10 h-10 rounded-full',
                isToday(day) && 'bg-primary text-white'
              )}
            >
              {format(day, 'd')}
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-auto">
        <div className="grid grid-cols-8">
          <div className="w-20">
            {hours.map((hour) => (
              <div key={hour} className="h-16 border-b border-gray-200 pr-2 pt-1 text-right">
                <span className="text-xs text-gray-500">
                  {format(new Date().setHours(hour, 0, 0, 0), 'ha')}
                </span>
              </div>
            ))}
          </div>

          {days.map((day) => (
            <div key={day.toString()} className="border-l border-gray-200">
              {hours.map((hour) => {
                const hourEvents = getEventsForDayAndHour(day, hour);
                return (
                  <div
                    key={hour}
                    className="h-16 border-b border-gray-200 p-1 relative hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => {
                      const clickedTime = new Date(day);
                      clickedTime.setHours(hour, 0, 0, 0);
                      setSelectedEvent(null);
                      setEventModalOpen(true);
                    }}
                  >
                    {hourEvents.map((event) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedEvent(event);
                          setEventModalOpen(true);
                        }}
                        className="absolute inset-1 px-1 py-0.5 rounded text-xs font-medium text-white overflow-hidden hover:shadow-md transition-shadow cursor-pointer z-10"
                        style={{
                          backgroundColor: event.color || '#1a73e8',
                        }}
                      >
                        <div className="font-semibold truncate">{event.title}</div>
                        <div className="text-xs opacity-90">
                          {format(new Date(event.start_time), 'h:mm a')}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default WeekView;

