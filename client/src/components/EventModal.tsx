import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MdClose, MdDelete, MdEvent, MdLocationOn, MdDescription, MdAccessTime } from 'react-icons/md';
import { useCalendarStore } from '../store/calendarStore';
import { format } from 'date-fns';

const EventModal = () => {
  const { selectedEvent, selectedDate, setEventModalOpen, createEvent, updateEvent, deleteEvent } = useCalendarStore();
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    start_time: '',
    end_time: '',
    color: '#1a73e8',
    is_all_day: false,
    recurrence_rule: '',
  });

  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState('DAILY');
  const [recurrenceInterval, setRecurrenceInterval] = useState(1);

  useEffect(() => {
    if (selectedEvent) {
      setFormData({
        title: selectedEvent.title,
        description: selectedEvent.description || '',
        location: selectedEvent.location || '',
        start_time: format(new Date(selectedEvent.start_time), "yyyy-MM-dd'T'HH:mm"),
        end_time: format(new Date(selectedEvent.end_time), "yyyy-MM-dd'T'HH:mm"),
        color: selectedEvent.color || '#1a73e8',
        is_all_day: selectedEvent.is_all_day || false,
        recurrence_rule: selectedEvent.recurrence_rule || '',
      });
      if (selectedEvent.recurrence_rule) {
        setIsRecurring(true);
        try {
          const rule = JSON.parse(selectedEvent.recurrence_rule);
          setRecurrenceFrequency(rule.frequency);
          setRecurrenceInterval(rule.interval);
        } catch (e) {
          console.error('Failed to parse recurrence rule');
        }
      }
    } else {
      const now = new Date(selectedDate);
      const start = new Date(now);
      start.setMinutes(0, 0, 0);
      const end = new Date(start);
      end.setHours(start.getHours() + 1);

      setFormData({
        ...formData,
        start_time: format(start, "yyyy-MM-dd'T'HH:mm"),
        end_time: format(end, "yyyy-MM-dd'T'HH:mm"),
      });
    }
  }, [selectedEvent, selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const eventData = {
      ...formData,
      recurrence_rule: isRecurring 
        ? JSON.stringify({ frequency: recurrenceFrequency, interval: recurrenceInterval })
        : undefined,
    };

    try {
      if (selectedEvent) {
        await updateEvent(selectedEvent.id, eventData);
      } else {
        await createEvent(eventData);
      }
    } catch (error) {
      console.error('Failed to save event:', error);
    }
  };

  const handleDelete = async () => {
    if (selectedEvent && confirm('Are you sure you want to delete this event?')) {
      await deleteEvent(selectedEvent.id);
    }
  };

  const colors = [
    { name: 'Blue', value: '#1a73e8' },
    { name: 'Red', value: '#d50000' },
    { name: 'Green', value: '#0f9d58' },
    { name: 'Yellow', value: '#f9ab00' },
    { name: 'Purple', value: '#9c27b0' },
    { name: 'Orange', value: '#ff6f00' },
  ];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black bg-opacity-50"
          onClick={() => setEventModalOpen(false)}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white rounded-lg shadow-google w-full max-w-2xl max-h-[90vh] overflow-auto z-10"
        >
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
            <motion.h2 
              className="text-xl font-medium text-gray-900"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              {selectedEvent ? 'Edit Event' : 'Create Event'}
            </motion.h2>
            <div className="flex items-center space-x-2">
              {selectedEvent && (
                <motion.button
                  onClick={handleDelete}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete event"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                  <MdDelete className="w-5 h-5" />
                </motion.button>
              )}
              <motion.button
                onClick={() => setEventModalOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: selectedEvent ? 0.2 : 0.1 }}
              >
                <MdClose className="w-5 h-5" />
              </motion.button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div className="flex items-start space-x-3">
              <MdEvent className="w-6 h-6 text-gray-400 mt-2" />
              <div className="flex-1">
                <input
                  type="text"
                  placeholder="Add title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full text-2xl font-normal border-0 border-b-2 border-transparent focus:border-primary focus:outline-none pb-2"
                  required
                />
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MdAccessTime className="w-6 h-6 text-gray-400 mt-2" />
              <div className="flex-1 space-y-3">
                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    id="all-day"
                    checked={formData.is_all_day}
                    onChange={(e) => setFormData({ ...formData, is_all_day: e.target.checked })}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <label htmlFor="all-day" className="text-sm text-gray-700">All day</label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Start</label>
                    <input
                      type="datetime-local"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">End</label>
                    <input
                      type="datetime-local"
                      value={formData.end_time}
                      onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <input
                    type="checkbox"
                    id="recurring"
                    checked={isRecurring}
                    onChange={(e) => setIsRecurring(e.target.checked)}
                    className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
                  />
                  <label htmlFor="recurring" className="text-sm text-gray-700">Repeat</label>
                </div>

                {isRecurring && (
                  <div className="grid grid-cols-2 gap-4 pl-8">
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Frequency</label>
                      <select
                        value={recurrenceFrequency}
                        onChange={(e) => setRecurrenceFrequency(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <option value="DAILY">Daily</option>
                        <option value="WEEKLY">Weekly</option>
                        <option value="MONTHLY">Monthly</option>
                        <option value="YEARLY">Yearly</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-gray-600 mb-1">Every</label>
                      <input
                        type="number"
                        min="1"
                        value={recurrenceInterval}
                        onChange={(e) => setRecurrenceInterval(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <MdLocationOn className="w-6 h-6 text-gray-400 mt-2" />
              <input
                type="text"
                placeholder="Add location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-start space-x-3">
              <MdDescription className="w-6 h-6 text-gray-400 mt-2" />
              <textarea
                placeholder="Add description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
                className="flex-1 px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 mt-2" />
              <div className="flex-1">
                <label className="block text-sm text-gray-600 mb-2">Color</label>
                <div className="flex space-x-2">
                  {colors.map((color) => (
                    <button
                      key={color.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, color: color.value })}
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        formData.color === color.value ? 'border-gray-900 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color.value }}
                      title={color.name}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
              <motion.button
                type="button"
                onClick={() => setEventModalOpen(false)}
                className="px-6 py-2.5 text-gray-700 hover:bg-gray-100 rounded-full transition-all font-medium shadow-sm hover:shadow-md"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                Cancel
              </motion.button>
              <motion.button
                type="submit"
                className="px-6 py-2.5 bg-primary text-white rounded-full hover:bg-primary-hover transition-all font-medium shadow-md hover:shadow-lg"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.25 }}
              >
                {selectedEvent ? 'Save' : 'Create'}
              </motion.button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EventModal;

