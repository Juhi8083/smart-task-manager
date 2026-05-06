import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiEyeLine, RiEyeOffLine, RiLayoutColumnLine } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`min-h-screen flex ${dark ? 'bg-app' : 'bg-app-light'}`}>
      {/* Left visual panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/80 to-purple-900/80 flex flex-col items-center justify-center p-12">
          {/* Floating orbs */}
          <div className="absolute top-20 left-20 w-40 h-40 bg-brand-400/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-20 w-60 h-60 bg-purple-400/20 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-80 h-80 bg-cyan-400/10 rounded-full blur-3xl animate-pulse-slow" />

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-center relative z-10">
            <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center mx-auto mb-6 backdrop-blur">
              <RiLayoutColumnLine className="text-white text-4xl" />
            </div>
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Clash Display, sans-serif' }}>
              Smart Task<br />Manager
            </h2>
            <p className="text-white/70 text-lg max-w-sm mx-auto leading-relaxed">
              Collaborate, organize, and ship faster with your team.
            </p>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4">
              {[['∞', 'Tasks'], ['👥', 'Teams'], ['🚀', 'Projects']].map(([v, l]) => (
                <div key={l} className="glass rounded-xl p-4 text-center">
                  <div className="text-2xl mb-1">{v}</div>
                  <div className="text-white/60 text-xs">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
          <div className="glass rounded-2xl p-8 border border-white/10">
            <div className="mb-8">
              <h1 className={`text-3xl font-bold mb-2 ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, sans-serif' }}>
                Welcome back
              </h1>
              <p className={dark ? 'text-slate-400' : 'text-gray-500'}>Sign in to your workspace</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-slate-300' : 'text-gray-700'}`}>Email</label>
                <input
                  type="email" required placeholder="you@example.com"
                  value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-400'}`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-slate-300' : 'text-gray-700'}`}>Password</label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'} required placeholder="••••••••"
                    value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                    className={`w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 pr-12 ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-400'}`}
                  />
                  <button type="button" onClick={() => setShowPw(s => !s)}
                    className={`absolute right-3 top-1/2 -translate-y-1/2 ${dark ? 'text-slate-500 hover:text-white' : 'text-gray-400 hover:text-gray-700'}`}>
                    {showPw ? <RiEyeOffLine /> : <RiEyeLine />}
                  </button>
                </div>
              </div>

              <motion.button
                type="submit" disabled={loading}
                whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                className="w-full py-3 px-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl text-sm shadow-glow hover:shadow-glow transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in...</> : 'Sign In →'}
              </motion.button>
            </form>

            <p className={`mt-6 text-center text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
              Don't have an account?{' '}
              <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">Create one</Link>
            </p>

            {/* Demo credentials */}
            <div className={`mt-4 p-3 rounded-xl border text-xs ${dark ? 'bg-amber-500/10 border-amber-500/20 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-700'}`}>
              <strong>Demo:</strong> Register first — first user becomes Admin automatically.
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
