import { useEffect, useState } from 'react';
import { Link, Route, Routes, useNavigate } from 'react-router-dom';
import { api, clearToken, getToken } from './api/client';
import Navbar from './components/Navbar';
import Admin from './pages/Admin';
import Bookings from './pages/Bookings';
import Home from './pages/Home';
import Login from './pages/Login';
import MovieDetail from './pages/MovieDetail';
import Register from './pages/Register';
import type { User } from './types';

export type AuthContext = {
  user: User | null;
  refreshUser: () => Promise<void>;
  logout: () => void;
};

function NotFound() {
  return (
    <main className="container page-center">
      <div>
        <h1>404</h1>
        <p className="muted">Không tìm thấy trang.</p>
        <Link className="btn" to="/">Về trang chủ</Link>
      </div>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function refreshUser() {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await api.me();
      setUser(data);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    clearToken();
    setUser(null);
    navigate('/');
  }

  useEffect(() => {
    refreshUser();
  }, []);

  const auth = { user, refreshUser, logout };

  return (
    <>
      <Navbar user={user} logout={logout} />
      {loading ? (
        <main className="container page-center">Đang tải...</main>
      ) : (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/movies/:slug" element={<MovieDetail user={user} />} />
          <Route path="/login" element={<Login auth={auth} />} />
          <Route path="/register" element={<Register auth={auth} />} />
          <Route path="/bookings" element={<Bookings user={user} />} />
          <Route path="/admin" element={<Admin user={user} />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
    </>
  );
}
