import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiShieldUserLine, RiUserLine, RiMailLine, RiCalendarLine,
  RiMoreLine, RiRefreshLine, RiTeamLine
} from 'react-icons/ri';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { getInitials, formatDate } from '../utils/helpers';

function MemberCard({ member, onRoleChange, currentUserId, dark }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const isCurrentUser = member._id === currentUserId;

  const avatarGradients = [
    'from-brand-400 to-purple-500',
    'from-cyan-400 to-blue-500',
    'from-emerald-400 to-teal-500',
    'from-amber-400 to-orange-500',
    'from-rose-400 to-pink-500'
  ];
  const gradient = avatarGradients[member.name.charCodeAt(0) % avatarGradients.length];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      layout
      className="glass rounded-2xl p-5 border border-white/10 card-hover relative group"
    >
      {/* Avatar */}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
          {getInitials(member.name)}
        </div>

        {/* Actions - admin only */}
        {!isCurrentUser && (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(m => !m)}
              className={`w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all ${dark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-black/10 text-gray-400 hover:text-gray-700'}`}
            >
              <RiMoreLine />
            </button>
            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: -5 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className={`absolute right-0 top-9 z-50 min-w-[150px] rounded-xl border shadow-xl overflow-hidden ${dark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}
                  onMouseLeave={() => setMenuOpen(false)}
                >
                  <button
                    onClick={() => { onRoleChange(member._id, member.role === 'admin' ? 'member' : 'admin'); setMenuOpen(false); }}
                    className={`flex items-center gap-2 w-full px-4 py-2.5 text-xs font-medium transition-colors ${dark ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    <RiRefreshLine className="text-brand-400" />
                    Make {member.role === 'admin' ? 'Member' : 'Admin'}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Info */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h3 className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-800'}`}>{member.name}</h3>
          {isCurrentUser && (
            <span className="px-1.5 py-0.5 rounded text-xs bg-brand-500/20 text-brand-300 border border-brand-500/30">You</span>
          )}
        </div>

        <div className={`flex items-center gap-1.5 text-xs mb-3 ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
          <RiMailLine className="text-xs flex-shrink-0" />
          <span className="truncate">{member.email}</span>
        </div>

        {/* Role badge */}
        <div className="flex items-center justify-between">
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium ${
            member.role === 'admin'
              ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25'
              : dark ? 'bg-white/5 text-slate-400 border border-white/10' : 'bg-black/5 text-gray-500 border border-gray-200'
          }`}>
            {member.role === 'admin' ? <RiShieldUserLine /> : <RiUserLine />}
            {member.role === 'admin' ? 'Admin' : 'Member'}
          </div>

          <div className={`flex items-center gap-1 text-xs ${dark ? 'text-slate-500' : 'text-gray-400'}`}>
            <RiCalendarLine className="text-xs" />
            {formatDate(member.createdAt)}
          </div>
        </div>

        {/* Active indicator */}
        <div className="mt-3 flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${member.isActive ? 'bg-emerald-400' : 'bg-slate-600'}`} />
          <span className={`text-xs ${member.isActive ? 'text-emerald-400' : dark ? 'text-slate-500' : 'text-gray-400'}`}>
            {member.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

export default function TeamPage() {
  const { user } = useAuth();
  const { dark } = useTheme();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const endpoint = user?.role === 'admin' ? '/users' : '/users/team';
    api.get(endpoint)
      .then(res => setMembers(res.data.users))
      .catch(() => toast.error('Failed to load team'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleRoleChange = async (memberId, newRole) => {
    if (user?.role !== 'admin') return;
    try {
      await api.put(`/users/${memberId}/role`, { role: newRole });
      setMembers(prev => prev.map(m => m._id === memberId ? { ...m, role: newRole } : m));
      toast.success(`Role updated to ${newRole}`);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const filtered = members.filter(m =>
    m.name?.toLowerCase().includes(search.toLowerCase()) ||
    m.email?.toLowerCase().includes(search.toLowerCase())
  );

  const admins = filtered.filter(m => m.role === 'admin');
  const regularMembers = filtered.filter(m => m.role === 'member');

  return (
    <div className={`p-6 max-w-6xl mx-auto ${dark ? 'text-white' : 'text-gray-800'}`}>
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'Clash Display, sans-serif' }}>Team Members</h1>
          <p className={`text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
            {members.length} member{members.length !== 1 ? 's' : ''} in your workspace
          </p>
        </div>

        <div className="sm:ml-auto relative">
          <RiTeamLine className={`absolute left-3 top-1/2 -translate-y-1/2 ${dark ? 'text-slate-500' : 'text-gray-400'}`} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search members..."
            className={`pl-9 pr-4 py-2 rounded-xl border text-sm outline-none w-52 transition-all focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-700 placeholder-gray-400'}`}
          />
        </div>
      </motion.div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="glass rounded-2xl h-40 skeleton" />)}
        </div>
      ) : (
        <>
          {/* Admins section */}
          {admins.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <RiShieldUserLine className="text-amber-400" />
                <h2 className={`text-sm font-semibold ${dark ? 'text-slate-300' : 'text-gray-700'}`}>Admins</h2>
                <div className="flex-1 h-px bg-amber-500/20 ml-2" />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {admins.map(m => (
                  <MemberCard key={m._id} member={m} onRoleChange={handleRoleChange} currentUserId={user?._id} dark={dark} />
                ))}
              </div>
            </div>
          )}

          {/* Members section */}
          {regularMembers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <RiUserLine className={dark ? 'text-slate-400' : 'text-gray-400'} />
                <h2 className={`text-sm font-semibold ${dark ? 'text-slate-300' : 'text-gray-700'}`}>Members</h2>
                <div className={`flex-1 h-px ${dark ? 'bg-white/10' : 'bg-gray-200'} ml-2`} />
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {regularMembers.map(m => (
                  <MemberCard key={m._id} member={m} onRoleChange={handleRoleChange} currentUserId={user?._id} dark={dark} />
                ))}
              </div>
            </div>
          )}

          {filtered.length === 0 && (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">🔍</div>
              <p className={dark ? 'text-slate-400' : 'text-gray-500'}>No members found</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
