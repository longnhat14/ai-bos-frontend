import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      const message =
        err.response?.data?.message || 'Đăng nhập thất bại, kiểm tra lại email/mật khẩu.';
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2.5 justify-center mb-8">
          <div className="w-9 h-9 rounded-lg bg-ink-900 flex items-center justify-center">
            <Wrench size={18} className="text-teal-500" strokeWidth={2.2} />
          </div>
          <span className="text-lg font-semibold text-ink-900 tracking-tight">AI BOS</span>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-ink-700/10 overflow-hidden">
          <div className="h-1 bg-teal-500" />
          <form onSubmit={handleSubmit} className="p-7 space-y-4">
            <div>
              <h1 className="text-xl font-semibold text-ink-900">Đăng nhập</h1>
              <p className="text-sm text-ink-500 mt-1">Vào hệ thống quản trị AI BOS</p>
            </div>

            {error && (
              <div className="text-sm text-danger-500 bg-danger-500/10 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="ban@pctech.vn"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Mật khẩu</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-ink-700/20 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-ink-900 hover:bg-ink-800 text-white text-sm font-medium rounded-lg py-2.5 transition-colors disabled:opacity-60"
            >
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
