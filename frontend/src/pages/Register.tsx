import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import type { AuthContext } from '../App';

type Props = { auth: AuthContext };

export default function Register({ auth }: Props) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'ADMIN'>('CUSTOMER');
  const [adminCode, setAdminCode] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    try {
      setError('');
      await api.register({
        email,
        full_name: fullName,
        password,
        role,
        admin_code: role === 'ADMIN' ? adminCode : undefined
      });
      await api.login({ email, password });
      await auth.refreshUser();
      navigate(role === 'ADMIN' ? '/admin' : '/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
    }
  }

  return (
    <main className="container auth-page">
      <form className="card form auth-card" onSubmit={handleSubmit}>
        <p className="eyebrow">Tạo tài khoản</p>
        <h1>Đăng ký</h1>
        <p className="muted">Bạn có thể tự tạo tài khoản khách hàng. Với Admin, nhập mã quản trị trong README.</p>

        {error && <div className="alert error">{error}</div>}

        <label>Họ tên</label>
        <input value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder="Nguyễn Văn A" required />

        <label>Email</label>
        <input value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required />

        <label>Mật khẩu</label>
        <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Tối thiểu 6 ký tự" required />

        <label>Loại tài khoản</label>
        <select value={role} onChange={(event) => setRole(event.target.value as 'CUSTOMER' | 'ADMIN')}>
          <option value="CUSTOMER">Khách hàng</option>
          <option value="ADMIN">Admin quản trị</option>
        </select>

        {role === 'ADMIN' && (
          <>
            <label>Mã admin</label>
            <input value={adminCode} onChange={(event) => setAdminCode(event.target.value)} placeholder="CINEADMIN2026" required />
            <p className="hint">Mã admin mặc định: CINEADMIN2026</p>
          </>
        )}

        <button className="btn full" type="submit">Tạo tài khoản</button>
        <p className="muted">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
      </form>
    </main>
  );
}
