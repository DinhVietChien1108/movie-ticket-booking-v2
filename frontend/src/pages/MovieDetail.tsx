import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, formatDateTime, formatMoney } from '../api/client';
import SeatPicker from '../components/SeatPicker';
import type { Booking, Movie, Seat, Showtime, User } from '../types';

type Props = {
  user: User | null;
};

const BANK = {
  name: 'MB Bank',
  account: '0123456789',
  owner: 'DAT VE XEM FILM'
};

function FakeQr({ content }: { content: string }) {
  const blocks = Array.from({ length: 121 }, (_, index) => {
    const row = Math.floor(index / 11);
    const col = index % 11;
    const finder =
      (row < 3 && col < 3) ||
      (row < 3 && col > 7) ||
      (row > 7 && col < 3);
    const filled = finder || ((index + content.length * 3 + row * 7 + col * 11) % 5 < 2);
    return <span key={index} className={filled ? 'on' : ''} />;
  });

  return <div className="fake-qr" aria-label="Mã QR thanh toán mô phỏng">{blocks}</div>;
}

export default function MovieDetail({ user }: Props) {
  const { slug } = useParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [showtimes, setShowtimes] = useState<Showtime[]>([]);
  const [selectedShowtime, setSelectedShowtime] = useState<Showtime | null>(null);
  const [seats, setSeats] = useState<Seat[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [showPayment, setShowPayment] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const total = useMemo(() => {
    if (!selectedShowtime) return 0;
    return Number(selectedShowtime.price) * selectedIds.length;
  }, [selectedIds, selectedShowtime]);

  const paymentContent = useMemo(() => {
    if (!selectedShowtime) return 'DAT VE XEM FILM';
    const seatsLabel = seats
      .filter((seat) => selectedIds.includes(seat.id))
      .map((seat) => `${seat.row_label}${seat.seat_number}`)
      .join('-');
    return `DVF ${selectedShowtime.id} ${seatsLabel || 'GHE'}`;
  }, [selectedShowtime, selectedIds, seats]);

  async function load() {
    if (!slug) return;
    try {
      setLoading(true);
      setError('');
      const movieData = await api.movie(slug);
      setMovie(movieData);
      const showtimeData = await api.movieShowtimes(movieData.id);
      setShowtimes(showtimeData);
      if (showtimeData.length > 0) {
        await selectShowtime(showtimeData[0]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được phim');
    } finally {
      setLoading(false);
    }
  }

  async function selectShowtime(showtime: Showtime) {
    try {
      setSelectedShowtime(showtime);
      setSelectedIds([]);
      setBooking(null);
      setShowPayment(false);
      const data = await api.showtimeSeats(showtime.id);
      setSeats(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được ghế');
    }
  }

  function toggleSeat(seat: Seat) {
    if (seat.booked) return;
    setBooking(null);
    setShowPayment(false);
    setSelectedIds((current) =>
      current.includes(seat.id) ? current.filter((id) => id !== seat.id) : [...current, seat.id]
    );
  }

  async function confirmPaymentAndBook() {
    if (!selectedShowtime) return;
    try {
      setError('');
      const data = await api.createBooking({ showtime_id: selectedShowtime.id, seat_ids: selectedIds });
      setBooking(data);
      const refreshedSeats = await api.showtimeSeats(selectedShowtime.id);
      setSeats(refreshedSeats);
      setSelectedIds([]);
      setShowPayment(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đặt vé thất bại');
    }
  }

  useEffect(() => {
    load();
  }, [slug]);

  if (loading) return <main className="container page-center">Đang tải phim...</main>;
  if (!movie) return <main className="container page-center">Không tìm thấy phim.</main>;

  return (
    <main className="container detail-layout">
      <section className="movie-detail card">
        <div className="detail-poster">
          {movie.poster_url ? <img src={movie.poster_url} alt={movie.title} /> : <div className="poster-placeholder">{movie.title}</div>}
        </div>
        <div className="detail-content">
          <p className="eyebrow">{movie.status === 'NOW_SHOWING' ? 'Đang chiếu' : 'Sắp chiếu'}</p>
          <h1>{movie.title}</h1>
          <p>{movie.description}</p>
          <div className="movie-meta large">
            <span>{movie.duration_minutes} phút</span>
            <span>{movie.age_rating}</span>
            <span>{movie.release_date || 'Chưa có ngày'}</span>
          </div>
        </div>
      </section>

      <section className="booking-panel card">
        <div className="section-title-row">
          <div>
            <p className="eyebrow">Booking</p>
            <h2>Chọn suất chiếu và ghế</h2>
          </div>
          {selectedShowtime && <span className="price-chip">{formatMoney(selectedShowtime.price)} / ghế</span>}
        </div>

        {error && <div className="alert error">{error}</div>}

        {showtimes.length === 0 ? (
          <div className="empty-state">
            <h3>Phim này chưa có suất chiếu</h3>
            <p>Admin có thể thêm suất chiếu qua API hoặc thêm lại phim để hệ thống tạo suất chiếu mẫu.</p>
          </div>
        ) : (
          <div className="showtime-list">
            {showtimes.map((showtime) => (
              <button
                key={showtime.id}
                className={`showtime ${selectedShowtime?.id === showtime.id ? 'active' : ''}`}
                onClick={() => selectShowtime(showtime)}
              >
                <strong>{formatDateTime(showtime.start_time)}</strong>
                <span>{showtime.cinema_name} - {showtime.auditorium_name}</span>
                <small>{formatMoney(showtime.price)}</small>
              </button>
            ))}
          </div>
        )}

        {selectedShowtime && (
          <>
            <SeatPicker seats={seats} selectedIds={selectedIds} toggleSeat={toggleSeat} />
            <div className="checkout-box">
              <div>
                <strong>{selectedIds.length}</strong> ghế đã chọn
                <p>Tổng tiền: {formatMoney(total)}</p>
              </div>
              {user ? (
                <button className="btn" disabled={selectedIds.length === 0} onClick={() => setShowPayment(true)}>
                  Tiếp tục thanh toán
                </button>
              ) : (
                <Link className="btn" to="/login">Đăng nhập để đặt vé</Link>
              )}
            </div>
          </>
        )}

        {showPayment && selectedShowtime && (
          <section className="payment-card">
            <div>
              <p className="eyebrow">Thanh toán chuyển khoản</p>
              <h2>Quét QR hoặc chuyển khoản</h2>
              <p className="muted">Đây là mã QR thanh toán ảo cho luồng chuyển khoản.</p>
              <div className="bank-info">
                <p><span>Ngân hàng</span><strong>{BANK.name}</strong></p>
                <p><span>Số tài khoản</span><strong>{BANK.account}</strong></p>
                <p><span>Chủ tài khoản</span><strong>{BANK.owner}</strong></p>
                <p><span>Nội dung</span><strong>{paymentContent}</strong></p>
                <p><span>Số tiền</span><strong>{formatMoney(total)}</strong></p>
              </div>
              <button className="btn full" onClick={confirmPaymentAndBook}>Tôi đã thanh toán - Xác nhận đặt vé</button>
            </div>
            <FakeQr content={`${BANK.name}${BANK.account}${paymentContent}${total}`} />
          </section>
        )}

        {booking && (
          <div className="alert success booking-success">
            <strong>Đặt vé thành công!</strong> Mã vé của bạn: <strong>{booking.code}</strong>
          </div>
        )}
      </section>
    </main>
  );
}
