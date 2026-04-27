import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client';
import MovieCard from '../components/MovieCard';
import type { Movie } from '../types';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'NOW_SHOWING' | 'COMING_SOON'>('ALL');
  const [error, setError] = useState('');

  async function loadMovies(keyword = '') {
    try {
      setError('');
      const data = await api.movies(keyword);
      setMovies(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được danh sách phim');
    }
  }

  useEffect(() => {
    loadMovies();
  }, []);

  const filteredMovies = useMemo(() => {
    if (filter === 'ALL') return movies;
    return movies.filter((movie) => movie.status === filter);
  }, [filter, movies]);

  const nowShowing = movies.filter((movie) => movie.status === 'NOW_SHOWING').length;

  return (
    <main className="container">
      <section className="hero hero-cinema">
        <div className="hero-copy">
          <p className="eyebrow">Đặt vé nhanh</p>
          <h1>Đặt Vé Xem Film</h1>
          <p>
            Chọn phim, chọn suất chiếu, chọn ghế và thanh toán chuyển khoản với mã QR thanh toán ảo.
            Giao diện có đủ luồng người dùng và trang quản trị để thêm, sửa, xóa phim.
          </p>
          <div className="hero-stats">
            <span><strong>{movies.length}</strong> phim</span>
            <span><strong>{nowShowing}</strong> đang chiếu</span>
            <span><strong>24/7</strong> đặt vé</span>
          </div>
        </div>

        <form
          className="search-box hero-search"
          onSubmit={(event) => {
            event.preventDefault();
            loadMovies(search);
          }}
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Tìm phim bạn muốn xem..."
          />
          <button className="btn" type="submit">Tìm kiếm</button>
        </form>
      </section>

      <section className="filter-tabs">
        <button className={filter === 'ALL' ? 'active' : ''} onClick={() => setFilter('ALL')}>Tất cả</button>
        <button className={filter === 'NOW_SHOWING' ? 'active' : ''} onClick={() => setFilter('NOW_SHOWING')}>Đang chiếu</button>
        <button className={filter === 'COMING_SOON' ? 'active' : ''} onClick={() => setFilter('COMING_SOON')}>Sắp chiếu</button>
      </section>

      {error && <div className="alert error">{error}</div>}

      <section className="grid movie-grid">
        {filteredMovies.map((movie) => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </section>
    </main>
  );
}
