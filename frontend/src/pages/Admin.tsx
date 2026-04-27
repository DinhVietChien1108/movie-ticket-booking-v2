import { FormEvent, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDateTime, formatMoney } from '../api/client';
import type { Booking, Movie, User } from '../types';

type Props = {
  user: User | null;
};

type MovieForm = {
  title: string;
  description: string;
  duration_minutes: number;
  age_rating: string;
  poster_url: string;
  trailer_url: string;
  release_date: string;
  status: string;
};

const emptyForm: MovieForm = {
  title: '',
  description: '',
  duration_minutes: 100,
  age_rating: 'P',
  poster_url: '',
  trailer_url: '',
  release_date: '',
  status: 'NOW_SHOWING'
};

export default function Admin({ user }: Props) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [form, setForm] = useState<MovieForm>(emptyForm);
  const [editingMovieId, setEditingMovieId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  function updateField<K extends keyof MovieForm>(key: K, value: MovieForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function loadMovies() {
    const data = await api.movies();
    setMovies(data);
  }

  async function loadBookings() {
    const data = await api.adminBookings();
    setBookings(data);
  }

  async function loadDashboard() {
    try {
      setError('');
      await Promise.all([loadMovies(), loadBookings()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được dữ liệu admin');
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingMovieId(null);
  }

  function startEdit(movie: Movie) {
    setEditingMovieId(movie.id);
    setForm({
      title: movie.title,
      description: movie.description,
      duration_minutes: movie.duration_minutes,
      age_rating: movie.age_rating || 'P',
      poster_url: movie.poster_url || '',
      trailer_url: movie.trailer_url || '',
      release_date: movie.release_date || '',
      status: movie.status || 'NOW_SHOWING'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function saveMovie(event: FormEvent) {
    event.preventDefault();

    try {
      setError('');
      setMessage('');

      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        duration_minutes: Number(form.duration_minutes),
        age_rating: form.age_rating || 'P',
        poster_url: form.poster_url.trim() || null,
        trailer_url: form.trailer_url.trim() || null,
        release_date: form.release_date || null,
        status: form.status || 'NOW_SHOWING'
      };

      if (editingMovieId) {
        await api.adminUpdateMovie(editingMovieId, payload);
        setMessage('Cập nhật phim thành công.');
      } else {
        await api.adminCreateMovie(payload);
        setMessage('Thêm phim thành công. Hệ thống đã tự tạo suất chiếu mẫu cho phim mới.');
      }

      resetForm();
      await loadMovies();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được phim');
    }
  }

  async function deleteMovie(movie: Movie) {
    const ok = window.confirm(`Bạn chắc chắn muốn xóa phim "${movie.title}"?`);
    if (!ok) return;

    try {
      setError('');
      setMessage('');
      await api.adminDeleteMovie(movie.id);
      setMessage('Xóa phim thành công.');
      if (editingMovieId === movie.id) resetForm();
      await Promise.all([loadMovies(), loadBookings()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xóa được phim');
    }
  }

  useEffect(() => {
    if (user?.role === 'ADMIN') loadDashboard();
  }, [user]);

  if (!user) {
    return (
      <main className="container page-center">
        <div>
          <h1>Vui lòng đăng nhập admin</h1>
          <p>Chưa có admin? Vào đăng ký và chọn loại tài khoản Admin quản trị phim.</p>
          <Link className="btn" to="/register">Đăng ký admin</Link>
        </div>
      </main>
    );
  }

  if (user.role !== 'ADMIN') {
    return (
      <main className="container page-center">
        <div>
          <h1>Chỉ admin mới vào được</h1>
          <p>Tài khoản hiện tại là khách hàng. Hãy đăng ký tài khoản với role Admin để thêm, sửa, xóa phim.</p>
          <Link className="btn" to="/register">Tạo tài khoản admin</Link>
        </div>
      </main>
    );
  }

  return (
    <main className="container admin-layout">
      <section className="card form admin-form-card">
        <p className="eyebrow">Admin panel</p>
        <h1>{editingMovieId ? 'Sửa phim' : 'Thêm phim mới'}</h1>
        <p className="muted">Quản trị phim hiển thị trên trang chủ. Khi thêm phim mới, backend tự tạo suất chiếu mẫu để đặt vé được ngay.</p>

        {message && <div className="alert success">{message}</div>}
        {error && <div className="alert error">{error}</div>}

        <form onSubmit={saveMovie}>
          <label>Tên phim</label>
          <input value={form.title} onChange={(event) => updateField('title', event.target.value)} required />

          <label>Mô tả</label>
          <textarea value={form.description} onChange={(event) => updateField('description', event.target.value)} required />

          <div className="form-grid-2">
            <div>
              <label>Thời lượng phút</label>
              <input
                type="number"
                value={form.duration_minutes}
                onChange={(event) => updateField('duration_minutes', Number(event.target.value))}
                min={1}
                required
              />
            </div>
            <div>
              <label>Độ tuổi</label>
              <input value={form.age_rating} onChange={(event) => updateField('age_rating', event.target.value)} placeholder="P, T13, T16, T18" />
            </div>
          </div>

          <div className="form-grid-2">
            <div>
              <label>Ngày chiếu</label>
              <input type="date" value={form.release_date} onChange={(event) => updateField('release_date', event.target.value)} />
            </div>
            <div>
              <label>Trạng thái</label>
              <select value={form.status} onChange={(event) => updateField('status', event.target.value)}>
                <option value="NOW_SHOWING">Đang chiếu</option>
                <option value="COMING_SOON">Sắp chiếu</option>
                <option value="ENDED">Ngừng chiếu</option>
              </select>
            </div>
          </div>

          <label>Poster URL</label>
          <input value={form.poster_url} onChange={(event) => updateField('poster_url', event.target.value)} placeholder="https://..." />

          <label>Trailer URL</label>
          <input value={form.trailer_url} onChange={(event) => updateField('trailer_url', event.target.value)} placeholder="https://..." />

          <button className="btn full" type="submit">{editingMovieId ? 'Lưu thay đổi' : 'Thêm phim'}</button>
          {editingMovieId && (
            <button className="btn ghost full" type="button" onClick={resetForm}>Hủy sửa</button>
          )}
        </form>
      </section>

      <section className="admin-main">
        <div className="card">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">Movies</p>
              <h2>Danh sách phim</h2>
            </div>
            <span className="price-chip">{movies.length} phim</span>
          </div>

          <div className="admin-movie-list">
            {movies.length === 0 && <p className="muted">Chưa có phim nào.</p>}
            {movies.map((movie) => (
              <article className="admin-movie-item" key={movie.id}>
                <div className="admin-thumb">
                  {movie.poster_url ? <img src={movie.poster_url} alt={movie.title} /> : movie.title.slice(0, 2)}
                </div>
                <div>
                  <h3>{movie.title}</h3>
                  <p>{movie.description}</p>
                  <div className="movie-meta">
                    <span>{movie.duration_minutes} phút</span>
                    <span>{movie.age_rating}</span>
                    <span>{movie.status}</span>
                  </div>
                </div>
                <div className="row-actions">
                  <button className="btn ghost" type="button" onClick={() => startEdit(movie)}>Sửa</button>
                  <button className="btn ghost danger" type="button" onClick={() => deleteMovie(movie)}>Xóa</button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="card latest-bookings-card">
          <div className="section-title-row">
            <div>
              <p className="eyebrow">Bookings</p>
              <h2>Vé đã đặt</h2>
            </div>
            <span className="price-chip">{bookings.length} vé</span>
          </div>

          <div className="mini-table">
            {bookings.length === 0 && <p className="muted">Chưa có booking.</p>}
            {bookings.map((booking) => (
              <div className="mini-row" key={booking.id}>
                <span>{booking.code}</span>
                <strong>{booking.movie_title}</strong>
                <span>{formatDateTime(booking.start_time)}</span>
                <span>{formatMoney(booking.total_amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
