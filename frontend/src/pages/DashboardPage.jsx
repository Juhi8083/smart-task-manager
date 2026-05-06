import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  RiTaskLine, RiTimeLine, RiCheckboxCircleLine, RiAlertLine,
  RiTeamLine, RiFireLine
} from 'react-icons/ri';
import api from '../utils/api';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const PRIORITY_COLORS = { high: '#f43f5e', medium: '#f59e0b', low: '#10b981' };

function StatCard({ icon: Icon, label, value, color, delay = 0, dark }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className="glass rounded-2xl p-5 border border-white/10 card-hover cursor-default">
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center`} style={{ background: `${color}22`, border: `1px solid ${color}44` }}>
          <Icon style={{ color }} className="text-lg" />
        </div>
      </div>
      <div className={`text-3xl font-bold mb-1 ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, sans-serif' }}>
        {value}
      </div>
      <div className={`text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>{label}</div>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label, dark }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className={`glass rounded-xl p-3 border border-white/10 text-xs ${dark ? 'text-white' : 'text-gray-800'}`}>
      <p className="font-semibold mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

export default function DashboardPage() {
  const { dark } = useTheme();
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats').then(res => {
      setStats(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const textColor = dark ? '#94a3b8' : '#64748b';
  const gridColor = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

  if (loading) {
    return (
      <div className="p-6 grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="glass rounded-2xl h-28 skeleton" />
        ))}
      </div>
    );
  }

  const s = stats?.summary || {};
  const statCards = [
    { icon: RiTaskLine, label: 'Total Tasks', value: s.totalTasks || 0, color: '#6366f1', delay: 0 },
    { icon: RiTimeLine, label: 'In Progress', value: s.inProgressCount || 0, color: '#818cf8', delay: 0.05 },
    { icon: RiCheckboxCircleLine, label: 'Completed', value: s.doneCount || 0, color: '#10b981', delay: 0.1 },
    { icon: RiAlertLine, label: 'Overdue', value: s.overdueCount || 0, color: '#f43f5e', delay: 0.15 },
    { icon: RiFireLine, label: 'Todo', value: s.todoCount || 0, color: '#f59e0b', delay: 0.2 },
    { icon: RiTeamLine, label: 'Team Members', value: s.totalUsers || 0, color: '#06b6d4', delay: 0.25 }
  ];

  // Prepare daily chart data
  const dailyData = (() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const found = stats?.dailyActivity?.find(a => a._id === key);
      days.push({ date: d.toLocaleDateString('en', { weekday: 'short' }), created: found?.created || 0 });
    }
    return days;
  })();

  const priorityData = stats?.priorityBreakdown?.map(p => ({
    name: p._id?.charAt(0).toUpperCase() + p._id?.slice(1),
    value: p.count,
    color: PRIORITY_COLORS[p._id] || '#6366f1'
  })) || [];

  const memberData = stats?.tasksByMember || [];

  return (
    <div className={`p-6 max-w-7xl mx-auto ${dark ? 'text-white' : 'text-gray-800'}`}>
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-8">
        <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'Clash Display, sans-serif' }}>
          Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className={dark ? 'text-slate-400' : 'text-gray-500'}>Here's what's happening with your team today.</p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {statCards.map((c) => <StatCard key={c.label} {...c} dark={dark} />)}
      </div>

      {/* Charts row 1 */}
      <div className="grid lg:grid-cols-3 gap-6 mb-6">
        {/* Area chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass rounded-2xl p-5 border border-white/10">
          <h2 className="font-semibold text-sm mb-4 opacity-70">Task Activity (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={dailyData}>
              <defs>
                <linearGradient id="colorCreated" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="date" tick={{ fill: textColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: textColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Area type="monotone" dataKey="created" name="Created" stroke="#6366f1" strokeWidth={2} fill="url(#colorCreated)" dot={{ fill: '#6366f1', r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Pie chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="glass rounded-2xl p-5 border border-white/10">
          <h2 className="font-semibold text-sm mb-4 opacity-70">Priority Breakdown</h2>
          {priorityData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={priorityData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={4} dataKey="value">
                  {priorityData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: 'rgba(15,15,30,0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12, color: textColor }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No tasks yet</div>
          )}
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Status bar chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-5 border border-white/10">
          <h2 className="font-semibold text-sm mb-4 opacity-70">Tasks by Status</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={[
              { name: 'Todo', count: s.todoCount || 0, fill: '#94a3b8' },
              { name: 'In Progress', count: s.inProgressCount || 0, fill: '#6366f1' },
              { name: 'Done', count: s.doneCount || 0, fill: '#10b981' }
            ]} barSize={40}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="name" tick={{ fill: textColor, fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: textColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip dark={dark} />} />
              <Bar dataKey="count" name="Tasks" radius={[6, 6, 0, 0]}>
                {[{ fill: '#94a3b8' }, { fill: '#6366f1' }, { fill: '#10b981' }].map((c, i) => (
                  <Cell key={i} fill={c.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Top members */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="glass rounded-2xl p-5 border border-white/10">
          <h2 className="font-semibold text-sm mb-4 opacity-70">Top Assignees</h2>
          {memberData.length > 0 ? (
            <div className="space-y-3">
              {memberData.map((m, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                    {m.name?.[0]?.toUpperCase() || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between text-xs mb-1">
                      <span className={`font-medium truncate ${dark ? 'text-white' : 'text-gray-800'}`}>{m.name}</span>
                      <span className="text-brand-400 font-mono">{m.count}</span>
                    </div>
                    <div className={`h-1.5 rounded-full ${dark ? 'bg-white/10' : 'bg-black/10'} overflow-hidden`}>
                      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-purple-500" style={{ width: `${Math.min(100, (m.count / (memberData[0]?.count || 1)) * 100)}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No assignments yet</div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
