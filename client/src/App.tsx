import { useEffect } from 'react';
import Header from './components/Header';
import CalendarGrid from './components/CalendarGrid';
import EventModal from './components/EventModal';
import { useCalendarStore } from './store/calendarStore';

function App() {
  const { fetchEvents, isEventModalOpen } = useCalendarStore();

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  return (
    <div className="h-screen flex flex-col bg-white">
      <Header />
      <div className="flex-1 overflow-hidden">
        <CalendarGrid />
      </div>
      {isEventModalOpen && <EventModal />}
    </div>
  );
}

export default App;
