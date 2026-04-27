import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { AuthContext } from '../App';

type Props = { auth: AuthContext };

export default function Login({ auth }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      setError('');
      await api.login({ email, password });
      await auth.refreshUser();
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
    }
  }


  return (
    <main className="container auth-page">
      <form className="card form auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Tài khoản</p>
        <h1>Đăng nhập</h1>
        <p className="muted">Đăng nhập để đặt vé hoặc vào trang quản trị nếu tài khoản là Admin.</p>

        {error && <div className="alert error">{error}</div>}

        <label>Email</label>
        <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />

        <label>Mật khẩu</label>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Tối thiểu 6 ký tự" required />

        <button className="btn full" type="submit">Đăng nhập</button>

        <p className="muted">Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link></p>
      </form>
    </main>
  );
}
