import {useEffect, useRef, useState} from 'react';
import {DEFAULT_ROOMS_DATE, formatDateVN} from './date.js';

export default function RoomsPage({onBookRoom}) {
  const [date, setDate] = useState(DEFAULT_ROOMS_DATE);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dateInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    fetch(`/api/rooms?date=${encodeURIComponent(date)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Không thể tải danh sách phòng họp');
        }
        return data;
      })
      .then((data) => {
        if (active) {
          setRooms(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message || 'Không thể tải danh sách phòng họp');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [date]);

  const openDatePicker = () => {
    try {
      dateInputRef.current?.showPicker?.();
    } catch {
      dateInputRef.current?.focus();
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="toolbar">
        <label className="date-pill" onClick={openDatePicker}>
          <span>Ngày: {formatDateVN(date)}</span>
          <input
            ref={dateInputRef}
            type="date"
            className="date-native-input"
            aria-label="Chọn ngày xem phòng họp"
            value={date}
            onChange={(event) => {
              if (event.target.value) setDate(event.target.value);
            }}
          />
        </label>
      </div>

      {loading && <p className="state-text">Đang tải danh sách phòng họp...</p>}
      {error && (
        <p className="state-text state-error" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookings ?? [];
            return (
              <article key={room.id} className="card room-card">
                <div className="card-body">
                  <h2 className="card-title">{room.name}</h2>
                  <p className="card-meta">Sức chứa: {room.capacity} người</p>
                  <div className="slot-list">
                    {slots.length > 0 ? (
                      slots.map((slot) => (
                        <p key={slot.id} className="slot-item">
                          {slot.startTime}–{slot.endTime} đã đặt
                        </p>
                      ))
                    ) : (
                      <p className="slot-empty">Còn trống cả ngày</p>
                    )}
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(room.id, date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
