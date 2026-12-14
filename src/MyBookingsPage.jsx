import {useEffect, useState} from 'react';
import {CURRENT_USER, formatDateVN} from './date.js';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingCancel, setPendingCancel] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = () => {
    setLoading(true);
    setError('');
    fetch(`/api/bookings?owner=${encodeURIComponent(CURRENT_USER)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Không thể tải danh sách lịch đặt');
        }
        return data;
      })
      .then((data) => {
        setBookings(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        setError(err.message || 'Không thể tải danh sách lịch đặt');
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    loadBookings();
  }, []);

  useEffect(() => {
    if (!pendingCancel) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !cancelling) {
        setPendingCancel(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingCancel, cancelling]);

  const confirmCancel = async () => {
    if (!pendingCancel) return;
    setCancelling(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`/api/bookings/${pendingCancel.id}/cancel`, {
        method: 'PATCH',
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || 'Không thể hủy lịch đặt');
      }
      setBookings((prev) =>
        prev.map((item) => (item.id === result.id ? {...item, status: result.status} : item)),
      );
      setNotice('Đã hủy lịch họp thành công.');
      setPendingCancel(null);
    } catch (err) {
      setError(err.message || 'Không thể hủy lịch đặt');
      setPendingCancel(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <section className="page-section">
      <h1 className="page-title">Lịch của tôi</h1>

      {notice && (
        <p className="banner banner-success" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p className="banner banner-error" role="alert">
          {error}
        </p>
      )}

      {loading && <p className="state-text">Đang tải lịch đặt...</p>}

      {!loading && bookings.length === 0 && !error && (
        <p className="state-text">Bạn chưa có lịch đặt phòng nào.</p>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card-grid">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            return (
              <article key={booking.id} className="card booking-card">
                <div className="card-body">
                  <h2 className="card-title">{booking.title}</h2>
                  <p className="card-meta">{booking.roomName}</p>
                  <p className="card-datetime">
                    {formatDateVN(booking.date)} · {booking.startTime}–{booking.endTime}
                  </p>
                  <div className="status-row">
                    <span className={`status-badge ${isCancelled ? 'status-cancelled' : 'status-booked'}`}>
                      {isCancelled ? 'Đã hủy' : 'Đã đặt'}
                    </span>
                  </div>
                </div>
                {!isCancelled && (
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => {
                        setNotice('');
                        setError('');
                        setPendingCancel(booking);
                      }}
                    >
                      Hủy lịch
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {pendingCancel && (
        <div
          className="modal-backdrop"
          onClick={() => {
            if (!cancelling) setPendingCancel(null);
          }}
        >
          <div
            className="modal-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-dialog-title"
            onClick={(event) => event.stopPropagation()}
          >
            <h2 id="cancel-dialog-title" className="modal-title">
              Xác nhận hủy lịch
            </h2>
            <p className="modal-message">
              Bạn có chắc chắn muốn hủy lịch &ldquo;{pendingCancel.title}&rdquo; tại{' '}
              {pendingCancel.roomName} ({formatDateVN(pendingCancel.date)} · {pendingCancel.startTime}–
              {pendingCancel.endTime}) không?
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-secondary"
                disabled={cancelling}
                onClick={() => setPendingCancel(null)}
              >
                Không, giữ lại
              </button>
              <button
                type="button"
                className="btn-primary"
                disabled={cancelling}
                onClick={confirmCancel}
              >
                {cancelling ? 'Đang hủy...' : 'Xác nhận hủy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
