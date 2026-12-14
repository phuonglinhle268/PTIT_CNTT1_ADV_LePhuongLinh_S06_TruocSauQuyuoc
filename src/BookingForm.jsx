import {useEffect, useRef, useState} from 'react';
import {CURRENT_USER, DEFAULT_BOOKING_DATE, formatDateVN} from './date.js';

const createInitialForm = (roomId = '1', date = DEFAULT_BOOKING_DATE) => ({
  roomId: String(roomId || '1'),
  owner: CURRENT_USER,
  title: '',
  date: date || DEFAULT_BOOKING_DATE,
  startTime: '09:00',
  endTime: '10:00',
});

export default function BookingForm({initialRoomId = '1', initialDate = DEFAULT_BOOKING_DATE, prefillVersion = 0}) {
  const [rooms, setRooms] = useState([]);
  const [form, setForm] = useState(() => createInitialForm(initialRoomId, initialDate));
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const dateInputRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data)) {
          setRooms(data);
        }
      })
      .catch(() => {
        if (active) {
          setIsError(true);
          setMessage('Không thể tải danh sách phòng họp');
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (prefillVersion > 0) {
      setForm((prev) => ({
        ...prev,
        roomId: String(initialRoomId || '1'),
        date: initialDate || DEFAULT_BOOKING_DATE,
      }));
      setMessage('');
      setIsError(false);
    }
  }, [initialRoomId, initialDate, prefillVersion]);

  const field = (name) => ({
    value: form[name],
    onChange: (event) => setForm((prev) => ({...prev, [name]: event.target.value})),
  });

  const openDatePicker = () => {
    try {
      dateInputRef.current?.showPicker?.();
    } catch {
      dateInputRef.current?.focus();
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setMessage('');
    setIsError(false);

    if (!form.title.trim()) {
      setIsError(true);
      setMessage('Vui lòng nhập nội dung cuộc họp');
      return;
    }
    if (!form.date || !form.startTime || !form.endTime) {
      setIsError(true);
      setMessage('Thông tin chưa hợp lệ');
      return;
    }
    if (form.endTime <= form.startTime) {
      setIsError(true);
      setMessage('Giờ kết thúc phải sau giờ bắt đầu');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({...form, owner: CURRENT_USER, title: form.title.trim()}),
      });
      const result = await response.json();
      if (response.ok) {
        setIsError(false);
        setMessage('Đã đặt phòng');
        setForm((prev) => ({...prev, title: ''}));
      } else {
        setIsError(true);
        setMessage(result.error || 'Không thể đặt phòng');
      }
    } catch {
      setIsError(true);
      setMessage('Không thể kết nối máy chủ, vui lòng thử lại');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Đặt phòng</h1>
      <div className="card booking-form-card">
        <form onSubmit={submit} className="booking-form" noValidate>
          <div className="form-field">
            <label htmlFor="booking-room">Phòng</label>
            <select id="booking-room" className="form-control" {...field('roomId')}>
              {rooms.map((room) => (
                <option key={room.id} value={String(room.id)}>
                  {room.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="booking-title">Nội dung</label>
            <input
              id="booking-title"
              type="text"
              className="form-control"
              placeholder="Ví dụ: Họp nhóm tuần"
              {...field('title')}
            />
          </div>

          <div className="form-field">
            <label htmlFor="booking-date">Ngày</label>
            <div className="date-input-wrap" onClick={openDatePicker}>
              <span className="date-display-text">{formatDateVN(form.date)}</span>
              <svg className="calendar-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <rect x="2.5" y="4" width="15" height="13.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M2.5 8.5H17.5M6.5 2.5V5.5M13.5 2.5V5.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              <input
                id="booking-date"
                ref={dateInputRef}
                type="date"
                className="date-native-input"
                value={form.date}
                onChange={(event) => {
                  if (event.target.value) {
                    setForm((prev) => ({...prev, date: event.target.value}));
                  }
                }}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="booking-start">Từ</label>
              <input id="booking-start" type="time" className="form-control" {...field('startTime')} />
            </div>
            <div className="form-field">
              <label htmlFor="booking-end">Đến</label>
              <input id="booking-end" type="time" className="form-control" {...field('endTime')} />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Đang xử lý...' : 'Đặt phòng'}
            </button>
          </div>

          {message && (
            <p className={`form-message ${isError ? 'form-message-error' : 'form-message-success'}`} role={isError ? 'alert' : 'status'}>
              {message}
            </p>
          )}
        </form>
      </div>
    </section>
  );
}
