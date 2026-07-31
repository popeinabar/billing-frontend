import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { setToken } from '../auth';

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const data = await api.login(form.username, form.password);
      setToken(data.token);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Invalid username or password');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9ff] p-4">
      <div className="bg-white border border-[#c4c5d5] rounded-2xl p-8 w-full max-w-sm shadow-sm">
        <div className="mb-8 text-center">
          <div className="w-12 h-12 bg-[#1e40af] rounded-xl flex items-center justify-center mx-auto mb-4">
            <svg width="24" height="18" viewBox="0 0 24 18" fill="none">
              <path d="M12 13a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z" fill="white"/>
              <path d="M7.5 9a6.5 6.5 0 0 1 9 0" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <path d="M3.5 5.5a11 11 0 0 1 17 0" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              <path d="M0 2A15.5 15.5 0 0 1 24 2" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5"/>
            </svg>
          </div>
          <h1 className="text-[#1a1b22] font-extrabold text-2xl">Billing Manager</h1>
          <p className="text-[#444653] text-sm mt-1">Sign in to your account</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
              Username
            </label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              required
              autoComplete="username"
              className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#444653] tracking-[0.6px] uppercase mb-1">
              Password
            </label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              autoComplete="current-password"
              className="w-full px-4 py-3 border border-[#c4c5d5] rounded-xl bg-white text-[#1a1b22] focus:outline-none focus:border-[#1e40af] text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="mt-2 bg-[#1e40af] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#1d3a9e] transition-colors disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
