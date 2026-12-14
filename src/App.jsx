import {useEffect, useState} from 'react';
import BookingForm from './BookingForm.jsx';
import RoomsPage from './RoomsPage.jsx';
import MyBookingsPage from './MyBookingsPage.jsx';
import {DEFAULT_BOOKING_DATE, DEFAULT_ROOMS_DATE} from './date.js';

const NAV_ITEMS = [
  {id: 'booking', hash: '#dat-phong', label: 'Đặt phòng'},
  {id: 'rooms', hash: '#phong-hop', label: 'Phòng họp'},
  {id: 'my-bookings', hash: '#lich-cua-toi', label: 'Lịch của tôi'},
];

function getTabFromHash(hash) {
  const found = NAV_ITEMS.find((item) => item.hash === hash);
  return found ? found.id : 'booking';
}

export default function App() {
  const [activeTab, setActiveTab] = useState(() => getTabFromHash(window.location.hash));
  const [roomsDate, setRoomsDate] = useState(DEFAULT_ROOMS_DATE);
  const [bookingPrefill, setBookingPrefill] = useState({
    roomId: '1',
    date: DEFAULT_BOOKING_DATE,
    version: 0,
  });

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(getTabFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = (tabId) => {
    const item = NAV_ITEMS.find((entry) => entry.id === tabId);
    setActiveTab(tabId);
    if (item && window.location.hash !== item.hash) {
      window.location.hash = item.hash;
    }
  };

  const handleBookRoom = (roomId, date) => {
    setBookingPrefill((prev) => ({
      roomId: String(roomId),
      date,
      version: prev.version + 1,
    }));
    navigate('booking');
  };

  return (
    <div className="app-shell">
      <header className="top-nav">
        <div className="nav-inner">
          <span className="brand">Đặt phòng họp</span>
          <nav className="nav-links" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <a
                  key={item.id}
                  href={item.hash}
                  className={`nav-link${isActive ? ' nav-link-active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigate(item.id);
                  }}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'booking' && (
          <BookingForm
            initialRoomId={bookingPrefill.roomId}
            initialDate={bookingPrefill.date}
            prefillVersion={bookingPrefill.version}
          />
        )}
        {activeTab === 'rooms' && (
          <RoomsPage date={roomsDate} onChangeDate={setRoomsDate} onBookRoom={handleBookRoom} />
        )}
        {activeTab === 'my-bookings' && <MyBookingsPage />}
      </main>
    </div>
  );
}
