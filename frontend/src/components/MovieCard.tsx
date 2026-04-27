import { Link } from 'react-router-dom';
import type { Movie } from '../types';

type Props = {
  movie: Movie;
};

const statusLabel: Record<string, string> = {
  NOW_SHOWING: 'Đang chiếu',
  COMING_SOON: 'Sắp chiếu',
  ENDED: 'Ngừng chiếu'
};

export default function MovieCard({ movie }: Props) {
  return (
    <article className="movie-card">
      <div className="poster-wrap">
        {movie.poster_url ? (
          <img src={movie.poster_url} alt={movie.title} />
        ) : (
          <div className="poster-placeholder">{movie.title.slice(0, 2).toUpperCase()}</div>
        )}
        <span className="rating">{movie.age_rating}</span>
        <span className="status-badge">{statusLabel[movie.status] || movie.status}</span>
      </div>
      <div className="movie-body">
        <h3>{movie.title}</h3>
        <p>{movie.description}</p>
        <div className="movie-meta">
          <span>{movie.duration_minutes} phút</span>
          <span>{movie.release_date || 'Chưa có ngày'}</span>
        </div>
        <Link className="btn full" to={`/movies/${movie.slug}`}>Đặt vé</Link>
      </div>
    </article>
  );
}
