import { Link, NavLink } from 'react-router-dom';
import type { User } from '../types';

type Props = {
  user: User | null;
  logout: () => void;
};

export default function Navbar({ user, logout }: Props) {
  return (
    <header className="navbar">
      <Link className="brand" to="/">
        <span className="brand-mark">🎬</span>
        <span>Đặt Vé Xem Film</span>
      </Link>

      <nav>
        <NavLink to="/">Phim</NavLink>
        {user && <NavLink to="/bookings">Vé của tôi</NavLink>}
        {user?.role === 'ADMIN' && <NavLink to="/admin">Quản trị</NavLink>}
      </nav>

      <div className="nav-actions">
        {user ? (
          <>
            <span className="user-pill">{user.full_name}</span>
            <button className="btn ghost" onClick={logout}>Đăng xuất</button>
          </>
        ) : (
          <>
            <Link className="btn ghost" to="/login">Đăng nhập</Link>
            <Link className="btn" to="/register">Đăng ký</Link>
          </>
        )}
      </div>
    </header>
  );
}
