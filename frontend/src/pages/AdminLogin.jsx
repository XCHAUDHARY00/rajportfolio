import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, User, ArrowLeft, Shield } from 'lucide-react';
import { loginAdmin } from '../api/portfolio';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const u = username.trim().toLowerCase();

    if (!u || !password) {
      toast.error('Please enter username/email and password.');
      return;
    }

    setLoading(true);
    try {
      const { data } = await loginAdmin(u, password);
      if (!data?.access_token) throw new Error('Missing session');
      sessionStorage.setItem('admin_token', data.access_token);
      navigate('/admin', { replace: true });
    } catch (error) {
      setPassword('');
      toast.error(error.response?.status === 401
        ? 'Incorrect username or password.'
        : 'Can’t sign in right now. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1A18] flex items-center justify-center px-4 py-10 relative">
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#EFEAE2] border border-[#EDE7DD] mb-4 shadow-sm">
            <span className="text-xl font-bold text-[#1C1A18]">RC</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1C1A18]">Portfolio CMS</h1>
          <p className="text-[#635D56] text-xs uppercase tracking-widest mt-1.5 flex items-center justify-center gap-1.5 font-semibold">
            <Shield size={12} className="text-[#1C1A18]" /> Admin Authentication
          </p>
        </div>

        <div className="bg-white p-6 sm:p-10 rounded-3xl shadow-sm border border-[#EDE7DD]">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-xs font-semibold text-[#1C1A18] uppercase tracking-wider mb-2">
                Admin Username or Email
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C877D]" size={16} />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#EDE7DD] text-[#1C1A18] text-base pl-10 pr-4 py-3 rounded-xl outline-none focus:border-[#1C1A18] transition-colors placeholder-[#8C877D]"
                  id="username" name="username" autoComplete="username"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-[#1C1A18] uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C877D]" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#EDE7DD] text-[#1C1A18] text-base pl-10 pr-4 py-3 rounded-xl outline-none focus:border-[#1C1A18] transition-colors placeholder-[#8C877D]"
                  id="password" name="password" autoComplete="current-password"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#1C1A18] hover:bg-black text-[#FAF7F2] py-3.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition shadow-sm active:scale-95 disabled:opacity-50 mt-2"
            >
              {loading ? 'Authenticating…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#EDE7DD] text-center">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#8C877D] hover:text-[#1C1A18] transition-colors font-medium"
            >
              <ArrowLeft size={13} />
              <span>Back to Portfolio</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
