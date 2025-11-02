import { format, isSameDay } from 'date-fns';
import { useCalendarStore } from '../../store/calendarStore';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const DayView = () => {
  const { selectedDate, getFilteredEvents, setSelectedEvent, setEventModalOpen } = useCalendarStore();

  const events = getFilteredEvents();

  const hours = Array.from({ length: 24 }, (_, i) => i);

  const getEventsForHour = (hour: number) => {
    return events.filter(event => {
      const eventStart = new Date(event.start_time);
      const eventHour = eventStart.getHours();
      return isSameDay(eventStart, selectedDate) && eventHour === hour;
    });
  };

  const currentHour = new Date().getHours();

  return (
    <div className="h-full flex flex-col bg-white">
      <div className="border-b border-gray-200 p-4 bg-white sticky top-0 z-10">
        <h2 className="text-2xl font-normal text-gray-900">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </h2>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="flex">
          <div className="w-24 flex-shrink-0">
            {hours.map((hour) => (
              <div key={hour} className="h-20 border-b border-gray-200 pr-3 pt-1 text-right">
                <span className="text-sm text-gray-500">
                  {format(new Date().setHours(hour, 0, 0, 0), 'h a')}
                </span>
              </div>
            ))}
          </div>

          <div className="flex-1 border-l border-gray-200">
            {hours.map((hour) => {
              const hourEvents = getEventsForHour(hour);
              const isCurrentHour = isSameDay(selectedDate, new Date()) && hour === currentHour;

              return (
                <div
                  key={hour}
                  className={clsx(
                    'h-20 border-b border-gray-200 p-2 relative hover:bg-gray-50 transition-colors cursor-pointer',
                    isCurrentHour && 'bg-blue-50/30'
                  )}
                  onClick={() => {
                    const clickedTime = new Date(selectedDate);
                    clickedTime.setHours(hour, 0, 0, 0);
                    setSelectedEvent(null);
                    setEventModalOpen(true);
                  }}
                >
                  {hourEvents.map((event) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEvent(event);
                        setEventModalOpen(true);
                      }}
                      className="absolute inset-2 px-3 py-2 rounded-lg text-white overflow-hidden hover:shadow-google transition-all cursor-pointer z-10"
                      style={{
                        backgroundColor: event.color || '#1a73e8',
                      }}
                    >
                      <div className="font-semibold text-sm mb-1">{event.title}</div>
                      <div className="text-xs opacity-90">
                        {format(new Date(event.start_time), 'h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
                      </div>
                      {event.location && (
                        <div className="text-xs opacity-80 mt-1 truncate">
                          📍 {event.location}
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DayView;

