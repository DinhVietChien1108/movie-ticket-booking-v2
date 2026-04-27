import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDateTime, formatMoney } from '../api/client';
import type { Booking, User } from '../types';

type Props = {
  user: User | null;
};

export default function Bookings({ user }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [error, setError] = useState('');

  async function loadBookings() {
    try {
      setError('');
      const data = await api.myBookings();
      setBookings(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được vé');
    }
  }

  async function cancel(id: number) {
    try {
      await api.cancelBooking(id);
      await loadBookings();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hủy vé thất bại');
    }
  }

  useEffect(() => {
    if (user) loadBookings();
  }, [user]);

  if (!user) {
    return (
      <main className="container page-center">
        <div>
          <h1>Vui lòng đăng nhập</h1>
          <p className="muted">Bạn cần đăng nhập để xem vé đã đặt.</p>
          <Link className="btn" to="/login">Đăng nhập</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container">
      <section className="section-head">
        <p className="eyebrow">Lịch sử đặt vé</p>
        <h1>Vé của tôi</h1>
        <p>Quản lý vé, mã vé và ghế đã đặt.</p>
      </section>

      {error && <div className="alert error">{error}</div>}

      <div className="booking-list">
        {bookings.length === 0 && <div className="card empty-state">Bạn chưa đặt vé nào.</div>}
        {bookings.map((booking) => (
          <article className="card booking-card" key={booking.id}>
            <div>
              <p className="eyebrow">{booking.code}</p>
              <h3>{booking.movie_title}</h3>
              <p>{formatDateTime(booking.start_time)}</p>
              <p>{booking.cinema_name} · {booking.auditorium_name}</p>
              <p>Ghế: {booking.seats.map((seat) => `${seat.row_label}${seat.seat_number}`).join(', ')}</p>
            </div>
            <div className="booking-side">
              <span className={`status ${booking.status.toLowerCase()}`}>{booking.status}</span>
              <strong>{formatMoney(booking.total_amount)}</strong>
              {booking.status !== 'CANCELLED' && (
                <button className="btn ghost danger" onClick={() => cancel(booking.id)}>Hủy vé</button>
              )}
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
