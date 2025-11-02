import { motion, AnimatePresence } from 'framer-motion';
import { MdClose, MdCalendarToday, MdAdd, MdVisibility, MdVisibilityOff } from 'react-icons/md';
import { useState } from 'react';
import { useCalendarStore } from '../store/calendarStore';
import { format, isAfter, startOfDay } from 'date-fns';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const { events, setEventModalOpen, setSelectedEvent, setSelectedDate } = useCalendarStore();
  const [showEventDetails, setShowEventDetails] = useState(true);

  // Get upcoming events (from today onwards)
  const upcomingEvents = events
    .filter(event => isAfter(new Date(event.start_time), startOfDay(new Date())))
    .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
    .slice(0, 10);

  const handleCreateNewEvent = () => {
    setSelectedEvent(null);
    setSelectedDate(new Date());
    setEventModalOpen(true);
    onClose();
  };

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    setSelectedDate(new Date(event.start_time));
    setEventModalOpen(true);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          {/* Sidebar */}
          <motion.div
            className="fixed left-0 top-0 h-full w-80 bg-white shadow-2xl z-50 overflow-y-auto"
            initial={{ x: -320 }}
            animate={{ x: 0 }}
            exit={{ x: -320 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-800">Menu</h2>
              <motion.button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
              >
                <MdClose className="w-6 h-6 text-gray-600" />
              </motion.button>
            </div>

            {/* Content */}
            <div className="p-4 space-y-6">
              {/* Create New Calendar Event */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Quick Actions</h3>
                <motion.button
                  onClick={handleCreateNewEvent}
                  className="w-full flex items-center space-x-3 p-4 bg-primary text-white rounded-2xl hover:bg-primary-hover transition-all shadow-md hover:shadow-lg"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <MdAdd className="w-6 h-6" />
                  <span className="font-medium">Create New Event</span>
                </motion.button>
              </motion.div>

              {/* Show/Hide Event Details Toggle */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Display Options</h3>
                <motion.button
                  onClick={() => setShowEventDetails(!showEventDetails)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-2xl transition-all"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    {showEventDetails ? (
                      <MdVisibility className="w-6 h-6 text-gray-600" />
                    ) : (
                      <MdVisibilityOff className="w-6 h-6 text-gray-600" />
                    )}
                    <span className="font-medium text-gray-700">Event Details</span>
                  </div>
                  <div
                    className={`w-12 h-6 rounded-full transition-all ${
                      showEventDetails ? 'bg-primary' : 'bg-gray-300'
                    } relative`}
                  >
                    <motion.div
                      className="w-5 h-5 bg-white rounded-full absolute top-0.5"
                      animate={{ x: showEventDetails ? 25 : 2 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  </div>
                </motion.button>
              </motion.div>

              {/* Upcoming Events */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase">Upcoming Events</h3>
                  <span className="text-xs bg-primary text-white px-2 py-1 rounded-full">
                    {upcomingEvents.length}
                  </span>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {upcomingEvents.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                      <MdCalendarToday className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">No upcoming events</p>
                    </div>
                  ) : (
                    upcomingEvents.map((event, index) => (
                      <motion.div
                        key={event.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                        onClick={() => handleEventClick(event)}
                        className="p-3 bg-gray-50 hover:bg-gray-100 rounded-xl cursor-pointer transition-all group"
                        whileHover={{ scale: 1.02, x: 5 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="flex items-start space-x-3">
                          <div
                            className="w-1 h-full rounded-full min-h-[50px]"
                            style={{ backgroundColor: event.color || '#1a73e8' }}
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="font-medium text-gray-800 truncate group-hover:text-primary transition-colors">
                              {event.title}
                            </h4>
                            <p className="text-sm text-gray-500 mt-1">
                              {format(new Date(event.start_time), 'MMM d, yyyy')}
                            </p>
                            <p className="text-xs text-gray-400">
                              {format(new Date(event.start_time), 'h:mm a')} -{' '}
                              {format(new Date(event.end_time), 'h:mm a')}
                            </p>
                            {showEventDetails && event.location && (
                              <p className="text-xs text-gray-500 mt-1 truncate">
                                📍 {event.location}
                              </p>
                            )}
                            {showEventDetails && event.description && (
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                                {event.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
