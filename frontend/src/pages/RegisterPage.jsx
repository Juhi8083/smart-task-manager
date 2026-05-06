import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiEyeLine, RiEyeOffLine } from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const { register } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created! Welcome 🚀');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputClass = `w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-400'}`;

  return (
    <div className={`min-h-screen flex items-center justify-center p-8 ${dark ? 'bg-app' : 'bg-app-light'}`}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="w-full max-w-md">
        <div className="glass rounded-2xl p-8 border border-white/10">
          <div className="mb-8">
            <h1 className={`text-3xl font-bold mb-2 ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, sans-serif' }}>
              Create account
            </h1>
            <p className={dark ? 'text-slate-400' : 'text-gray-500'}>Join your team workspace</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { key: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
              { key: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com' }
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label className={`block text-sm font-medium mb-2 ${dark ? 'text-slate-300' : 'text-gray-700'}`}>{label}</label>
                <input type={type} required placeholder={placeholder} value={form[key]}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  className={inputClass} />
              </div>
            ))}

            <div>
              <label className={`block text-sm font-medium mb-2 ${dark ? 'text-slate-300' : 'text-gray-700'}`}>Password</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} required placeholder="Min. 6 characters"
                  value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className={`${inputClass} pr-12`} />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 ${dark ? 'text-slate-500 hover:text-white' : 'text-gray-400 hover:text-gray-700'}`}>
                  {showPw ? <RiEyeOffLine /> : <RiEyeLine />}
                </button>
              </div>
            </div>

            <motion.button type="submit" disabled={loading}
              whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
              className="w-full py-3 px-4 bg-gradient-to-r from-brand-600 to-purple-600 text-white font-semibold rounded-xl text-sm shadow-glow hover:shadow-glow transition-all duration-200 disabled:opacity-70 flex items-center justify-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Creating...</> : 'Create Account →'}
            </motion.button>
          </form>

          <p className={`mt-6 text-center text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
            Already have an account?{' '}
            <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
