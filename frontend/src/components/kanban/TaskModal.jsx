import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RiCloseLine, RiAddLine, RiCalendarLine } from 'react-icons/ri';
import { useTheme } from '../../context/ThemeContext';

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = [
  { value: 'todo', label: 'Todo' },
  { value: 'inprogress', label: 'In Progress' },
  { value: 'done', label: 'Done' }
];

export default function TaskModal({ isOpen, onClose, onSubmit, task, defaultStatus, teamMembers }) {
  const { dark } = useTheme();
  const [form, setForm] = useState({
    title: '', description: '', status: defaultStatus || 'todo',
    priority: 'medium', assignedTo: '', dueDate: '', tags: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title || '',
        description: task.description || '',
        status: task.status || 'todo',
        priority: task.priority || 'medium',
        assignedTo: task.assignedTo?._id || task.assignedTo || '',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        tags: task.tags?.join(', ') || ''
      });
    } else {
      setForm({
        title: '', description: '', status: defaultStatus || 'todo',
        priority: 'medium', assignedTo: '', dueDate: '', tags: ''
      });
    }
  }, [task, defaultStatus, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        assignedTo: form.assignedTo || undefined,
        dueDate: form.dueDate || undefined
      };
      await onSubmit(payload);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const inputBase = `w-full px-3.5 py-2.5 rounded-xl border text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 ${
    dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-800 placeholder-gray-400'
  }`;
  const labelBase = `block text-xs font-medium mb-1.5 ${dark ? 'text-slate-400' : 'text-gray-500'}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className={`relative w-full max-w-lg glass rounded-2xl border border-white/10 shadow-2xl overflow-hidden`}
            onClick={e => e.stopPropagation()}
          >
            {/* Header gradient strip */}
            <div className="h-1 bg-gradient-to-r from-brand-500 via-purple-500 to-cyan-500" />

            <div className="p-6">
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className={`font-bold text-lg ${dark ? 'text-white' : 'text-gray-800'}`} style={{ fontFamily: 'Clash Display, sans-serif' }}>
                  {task ? '✏️ Edit Task' : '✨ New Task'}
                </h2>
                <button onClick={onClose} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${dark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-black/10 text-gray-400 hover:text-gray-700'}`}>
                  <RiCloseLine />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Title */}
                <div>
                  <label className={labelBase}>Title *</label>
                  <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="What needs to be done?" className={inputBase} />
                </div>

                {/* Description */}
                <div>
                  <label className={labelBase}>Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Add details..." rows={3} className={`${inputBase} resize-none`} />
                </div>

                {/* Status + Priority */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                      className={`${inputBase} cursor-pointer`}>
                      {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className={labelBase}>Priority</label>
                    <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                      className={`${inputBase} cursor-pointer`}>
                      {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                  </div>
                </div>

                {/* Assign + Due Date */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelBase}>Assign To</label>
                    <select value={form.assignedTo} onChange={e => setForm(f => ({ ...f, assignedTo: e.target.value }))}
                      className={`${inputBase} cursor-pointer`}>
                      <option value="">Unassigned</option>
                      {teamMembers?.map(m => (
                        <option key={m._id} value={m._id}>{m.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelBase}>Due Date</label>
                    <input type="date" value={form.dueDate} onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))}
                      className={`${inputBase} cursor-pointer`} />
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className={labelBase}>Tags (comma-separated)</label>
                  <input value={form.tags} onChange={e => setForm(f => ({ ...f, tags: e.target.value }))}
                    placeholder="design, backend, urgent" className={inputBase} />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={onClose}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors ${dark ? 'border-white/10 text-slate-400 hover:text-white hover:bg-white/5' : 'border-gray-200 text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}>
                    Cancel
                  </button>
                  <motion.button type="submit" disabled={loading}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-glow-sm hover:shadow-glow transition-all disabled:opacity-70 flex items-center justify-center gap-2">
                    {loading
                      ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Saving...</>
                      : <><RiAddLine /> {task ? 'Update Task' : 'Create Task'}</>
                    }
                  </motion.button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
