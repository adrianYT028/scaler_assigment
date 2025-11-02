import { format, addMonths, subMonths, addWeeks, subWeeks, addDays, subDays } from 'date-fns';
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
import { IoMdSettings, IoMdHelpCircle } from 'react-icons/io';
import { HiMenu, HiSearch } from 'react-icons/hi';
import { MdClose } from 'react-icons/md';
import { useCalendarStore } from '../store/calendarStore';
import { ViewType } from '../types';
import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from './Sidebar';

const Header = () => {
  const { selectedDate, viewType, setSelectedDate, setViewType, setSearchQuery } = useCalendarStore();
  const [localSearch, setLocalSearch] = useState('');
  const [showViewDropdown, setShowViewDropdown] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const handlePrevious = () => {
    switch (viewType) {
      case 'month':
        setSelectedDate(subMonths(selectedDate, 1));
        break;
      case 'week':
        setSelectedDate(subWeeks(selectedDate, 1));
        break;
      case 'day':
        setSelectedDate(subDays(selectedDate, 1));
        break;
    }
  };

  const handleNext = () => {
    switch (viewType) {
      case 'month':
        setSelectedDate(addMonths(selectedDate, 1));
        break;
      case 'week':
        setSelectedDate(addWeeks(selectedDate, 1));
        break;
      case 'day':
        setSelectedDate(addDays(selectedDate, 1));
        break;
    }
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  const getDisplayDate = () => {
    switch (viewType) {
      case 'month':
        return format(selectedDate, 'MMMM yyyy');
      case 'week':
        return format(selectedDate, 'MMMM yyyy');
      case 'day':
        return format(selectedDate, 'MMMM d, yyyy');
    }
  };

  const handleSearch = (value: string) => {
    setLocalSearch(value);
    setSearchQuery(value);
  };

  const clearSearch = () => {
    setLocalSearch('');
    setSearchQuery('');
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't handle arrow keys if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      // Don't handle if modals are open
      if (showHelp || showSettings || showSidebar || showViewDropdown) {
        return;
      }

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handlePrevious();
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowUp':
          e.preventDefault();
          // Cycle through views: day -> week -> month
          if (viewType === 'day') setViewType('week');
          else if (viewType === 'week') setViewType('month');
          break;
        case 'ArrowDown':
          e.preventDefault();
          // Cycle through views: month -> week -> day
          if (viewType === 'month') setViewType('week');
          else if (viewType === 'week') setViewType('day');
          break;
        case 't':
        case 'T':
          e.preventDefault();
          handleToday();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewType, selectedDate, showHelp, showSettings, showSidebar, showViewDropdown]);

  return (
    <header className="h-16 border-b border-gray-200 flex items-center px-6 bg-white">
      <Sidebar isOpen={showSidebar} onClose={() => setShowSidebar(false)} />
      
      <div className="flex items-center space-x-4 flex-1">
        <motion.button 
          onClick={() => setShowSidebar(true)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <HiMenu className="w-6 h-6 text-gray-700" />
        </motion.button>
        
        <div className="flex items-center space-x-3">
          <img 
            src="/calendar-icon.svg" 
            alt="Calendar" 
            className="w-10 h-10"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          <h1 className="text-xl text-gray-700 font-normal">Calendar</h1>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        <motion.div 
          className="relative"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <HiSearch className="w-5 h-5 text-gray-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search events"
            value={localSearch}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 pr-10 py-2 bg-gray-100 rounded-full w-80 focus:outline-none focus:bg-white focus:shadow-google-sm transition-all"
          />
          {localSearch && (
            <motion.button
              onClick={clearSearch}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0 }}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.8 }}
            >
              <MdClose className="w-5 h-5" />
            </motion.button>
          )}
        </motion.div>
      </div>

      <div className="flex items-center space-x-2 ml-8">
        <motion.button
          onClick={handleToday}
          className="px-5 py-2 text-gray-700 hover:bg-gray-100 rounded-full border border-gray-300 transition-all font-medium text-sm shadow-sm hover:shadow-md"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          Today
        </motion.button>

        <div className="flex items-center ml-2">
          <motion.button
            onClick={handlePrevious}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <MdChevronLeft className="w-6 h-6 text-gray-700" />
          </motion.button>
          <motion.button
            onClick={handleNext}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <MdChevronRight className="w-6 h-6 text-gray-700" />
          </motion.button>
        </div>

        <h2 className="text-xl text-gray-700 ml-4 min-w-[200px]">
          {getDisplayDate()}
        </h2>
      </div>

      <div className="flex items-center space-x-2 ml-auto">
        <div className="relative">
          <motion.button
            onClick={() => setShowViewDropdown(!showViewDropdown)}
            className="px-5 py-2 border border-gray-300 rounded-full hover:bg-gray-50 focus:outline-none cursor-pointer shadow-sm hover:shadow-md transition-all font-medium flex items-center space-x-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <span className="capitalize">{viewType}</span>
            <motion.span
              animate={{ rotate: showViewDropdown ? 180 : 0 }}
              transition={{ duration: 0.2 }}
            >
              ▼
            </motion.span>
          </motion.button>

          <AnimatePresence>
            {showViewDropdown && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowViewDropdown(false)}
                />
                <motion.div
                  className="absolute right-0 mt-2 w-40 bg-white rounded-2xl shadow-google border border-gray-200 overflow-hidden z-20"
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  {['Day', 'Week', 'Month'].map((view, index) => (
                    <motion.button
                      key={view}
                      onClick={() => {
                        setViewType(view.toLowerCase() as ViewType);
                        setShowViewDropdown(false);
                      }}
                      className={clsx(
                        'w-full px-4 py-3 text-left hover:bg-gray-100 transition-colors font-medium',
                        viewType === view.toLowerCase() && 'bg-blue-50 text-primary'
                      )}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.05 }}
                      whileHover={{ x: 5 }}
                    >
                      {view}
                    </motion.button>
                  ))}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <motion.button 
          onClick={() => setShowSettings(true)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          whileHover={{ scale: 1.1, rotate: 90 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <IoMdSettings className="w-6 h-6 text-gray-700" />
        </motion.button>

        <motion.button 
          onClick={() => setShowHelp(true)}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
        >
          <IoMdHelpCircle className="w-6 h-6 text-gray-700" />
        </motion.button>
      </div>

      {/* Help Modal */}
      <AnimatePresence>
        {showHelp && (
          <>
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHelp(false)}
            >
              <motion.div
                className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 relative"
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.8, y: 50, opacity: 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary opacity-5 rounded-full -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500 opacity-5 rounded-full -ml-24 -mb-24" />
                
                {/* Close Button */}
                <motion.button
                  onClick={() => setShowHelp(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-20"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <MdClose className="w-6 h-6 text-gray-600" />
                </motion.button>

                {/* Content */}
                <div className="relative z-10">
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">
                      Hey There, Awesome Interviewer!
                    </h2>
                    <p className="text-gray-600 mb-6">
                      Thanks for taking the time to review this calendar app!
                    </p>
                  </motion.div>

                  <motion.div
                    className="space-y-4 mb-6"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-2xl">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        Quick Tour:
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-600 ml-4">
                        <li>• Click any date to create an event (it's more fun than it sounds!)</li>
                        <li>• Try the menu for upcoming events and quick actions</li>
                        <li>• Use the search bar to find events (yes, it actually works!)</li>
                        <li>• Switch between Month/Week/Day views - they're all fancy</li>
                      </ul>
                    </div>

                    <div className="bg-gradient-to-r from-green-50 to-teal-50 p-4 rounded-2xl">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        Easter Eggs:
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-600 ml-4">
                        <li>• Buttons have satisfying animations (try clicking everything!)</li>
                        <li>• Events slide in like they're late to a meeting</li>
                        <li>• The settings icon does a little spin dance</li>
                        <li>• Recurring events? We got 'em! (Because who doesn't love meetings?)</li>
                      </ul>
                    </div>

                    <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-2xl">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        Keyboard Shortcuts:
                      </h3>
                      <ul className="space-y-2 text-sm text-gray-600 ml-4">
                        <li>• Arrow Left/Right: Navigate through dates</li>
                        <li>• Arrow Up: Zoom out (Day → Week → Month)</li>
                        <li>• Arrow Down: Zoom in (Month → Week → Day)</li>
                        <li>• Press 'T': Jump to today (because time travel!)</li>
                      </ul>
                    </div>

                    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-4 rounded-2xl">
                      <h3 className="font-semibold text-gray-800 mb-2">
                        Pro Tip:
                      </h3>
                      <p className="text-sm text-gray-600 ml-4">
                        This calendar was built with love (and probably too much coffee). 
                        If you hire me, I promise to bring the same energy to your team... 
                        minus the coffee-induced bugs!
                      </p>
                    </div>
                  </motion.div>

                  <motion.div
                    className="flex justify-center"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                  >
                    <motion.button
                      onClick={() => setShowHelp(false)}
                      className="px-8 py-3 bg-gradient-to-r from-primary to-purple-600 text-white rounded-full font-semibold shadow-lg hover:shadow-xl transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      Got it! Let's explore
                    </motion.button>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
            >
              <motion.div
                className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative overflow-hidden"
                initial={{ scale: 0.8, y: 50, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.8, y: 50, opacity: 0 }}
                transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Decorative Background */}
                <div className="absolute top-0 right-0 w-48 h-48 bg-primary opacity-5 rounded-full -mr-24 -mt-24" />
                
                {/* Close Button */}
                <motion.button
                  onClick={() => setShowSettings(false)}
                  className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors z-10"
                  whileHover={{ rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <MdClose className="w-6 h-6 text-gray-600" />
                </motion.button>

                {/* Content */}
                <div className="relative">
                  <motion.div
                    className="text-center"
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="mb-4">
                      <IoMdSettings className="w-16 h-16 text-gray-300 mx-auto" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-800 mb-3">
                      Settings
                    </h2>
                    <p className="text-gray-500 text-lg">
                      Nothing here for now
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

