import { useState, useEffect, useCallback } from 'react';
import {
  DndContext, DragOverlay, closestCorners, PointerSensor, useSensor, useSensors
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { motion } from 'framer-motion';
import { RiAddLine, RiSearchLine, RiFilterLine, RiAlertLine } from 'react-icons/ri';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { COLUMNS } from '../utils/helpers';
import { useTheme } from '../context/ThemeContext';
import KanbanColumn from '../components/kanban/KanbanColumn';
import TaskCard from '../components/kanban/TaskCard';
import TaskModal from '../components/kanban/TaskModal';

export default function KanbanPage() {
  const { dark } = useTheme();
  const [tasks, setTasks] = useState([]);
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [defaultStatus, setDefaultStatus] = useState('todo');
  const [search, setSearch] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [showOverdueOnly, setShowOverdueOnly] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const fetchTasks = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (filterPriority) params.set('priority', filterPriority);
      const res = await api.get(`/tasks?${params}`);
      setTasks(res.data.tasks);
    } catch {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, [search, filterPriority]);

  useEffect(() => {
    fetchTasks();
    api.get('/users/team').then(r => setTeam(r.data.users));
  }, [fetchTasks]);

  const getColumnTasks = (status) => {
    let filtered = tasks.filter(t => t.status === status);
    if (showOverdueOnly) {
      filtered = filtered.filter(t => {
        if (!t.dueDate || t.status === 'done') return false;
        return new Date() > new Date(t.dueDate);
      });
    }
    return filtered.sort((a, b) => a.order - b.order);
  };

  const handleDragStart = ({ active }) => {
    setActiveTask(tasks.find(t => t._id === active.id) || null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveTask(null);
    if (!over) return;

    const activeTask = tasks.find(t => t._id === active.id);
    if (!activeTask) return;

    // Determine target column
    const overId = over.id;
    const overTask = tasks.find(t => t._id === overId);
    const targetStatus = overTask ? overTask.status : overId;

    if (!COLUMNS.find(c => c.id === targetStatus)) return;

    // Update local state optimistically
    setTasks(prev => {
      const updated = prev.map(t =>
        t._id === active.id ? { ...t, status: targetStatus } : t
      );

      const colTasks = updated.filter(t => t.status === targetStatus);
      const oldIdx = colTasks.findIndex(t => t._id === active.id);
      const newIdx = overTask ? colTasks.findIndex(t => t._id === overId) : colTasks.length - 1;

      const reordered = arrayMove(colTasks, oldIdx, newIdx);
      const withOrder = reordered.map((t, i) => ({ ...t, order: i }));
      const others = updated.filter(t => t.status !== targetStatus);
      return [...others, ...withOrder];
    });

    // Persist to backend
    try {
      await api.put(`/tasks/${active.id}`, { status: targetStatus });
    } catch {
      toast.error('Failed to update task');
      fetchTasks();
    }
  };

  const handleCreateTask = async (data) => {
    try {
      const res = await api.post('/tasks', data);
      setTasks(prev => [res.data.task, ...prev]);
      toast.success('Task created ✨');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create task');
      throw err;
    }
  };

  const handleUpdateTask = async (data) => {
    try {
      const res = await api.put(`/tasks/${editingTask._id}`, data);
      setTasks(prev => prev.map(t => t._id === editingTask._id ? res.data.task : t));
      toast.success('Task updated ✅');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update task');
      throw err;
    }
  };

  const handleDeleteTask = async (id) => {
    if (!confirm('Delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(t => t._id !== id));
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  const openNewTask = (status) => {
    setEditingTask(null);
    setDefaultStatus(status);
    setModalOpen(true);
  };

  const openEditTask = (task) => {
    setEditingTask(task);
    setModalOpen(true);
  };

  const overdueCount = tasks.filter(t => {
    if (!t.dueDate || t.status === 'done') return false;
    return new Date() > new Date(t.dueDate);
  }).length;

  return (
    <div className={`h-full flex flex-col ${dark ? 'text-white' : 'text-gray-800'}`}>
      {/* Header */}
      <div className="px-6 pt-6 pb-4 flex-shrink-0">
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ fontFamily: 'Clash Display, sans-serif' }}>Kanban Board</h1>
            <p className={`text-sm ${dark ? 'text-slate-400' : 'text-gray-500'}`}>{tasks.length} tasks total</p>
          </div>

          <div className="sm:ml-auto flex items-center gap-2 flex-wrap">
            {/* Overdue filter */}
            {overdueCount > 0 && (
              <button
                onClick={() => setShowOverdueOnly(s => !s)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-all ${
                  showOverdueOnly
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                    : dark ? 'border-white/10 text-slate-400 hover:text-white hover:bg-white/5' : 'border-gray-200 text-gray-500 hover:bg-gray-50'
                }`}
              >
                <RiAlertLine className="text-rose-400" />
                Overdue ({overdueCount})
              </button>
            )}

            {/* Priority filter */}
            <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs outline-none cursor-pointer transition-all ${dark ? 'bg-white/5 border-white/10 text-white' : 'bg-white/70 border-gray-200 text-gray-700'}`}>
              <option value="">All Priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            {/* Search */}
            <div className="relative">
              <RiSearchLine className={`absolute left-3 top-1/2 -translate-y-1/2 text-sm ${dark ? 'text-slate-500' : 'text-gray-400'}`} />
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search tasks..."
                className={`pl-9 pr-4 py-2 rounded-xl border text-xs outline-none w-44 transition-all focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500 ${dark ? 'bg-white/5 border-white/10 text-white placeholder-slate-500' : 'bg-white/70 border-gray-200 text-gray-700 placeholder-gray-400'}`}
              />
            </div>

            {/* New task button */}
            <motion.button
              whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => openNewTask('todo')}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-brand-600 to-purple-600 text-white shadow-glow-sm hover:shadow-glow transition-all"
            >
              <RiAddLine /> New Task
            </motion.button>
          </div>
        </motion.div>
      </div>

      {/* Board */}
      {loading ? (
        <div className="flex-1 px-6 flex gap-5 overflow-x-auto pb-6">
          {COLUMNS.map(col => (
            <div key={col.id} className="min-w-[300px]">
              <div className="glass rounded-2xl h-12 mb-4 skeleton" />
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="glass rounded-xl h-28 skeleton" />)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 px-6 pb-6 overflow-x-auto">
            <div className="flex gap-5 h-full min-w-max pb-2">
              {COLUMNS.map((col, i) => (
                <motion.div key={col.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <KanbanColumn
                    column={col}
                    tasks={getColumnTasks(col.id)}
                    onAddTask={openNewTask}
                    onEditTask={openEditTask}
                    onDeleteTask={handleDeleteTask}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          <DragOverlay>
            {activeTask && (
              <div className="rotate-2 opacity-90 shadow-2xl">
                <TaskCard task={activeTask} onEdit={() => {}} onDelete={() => {}} />
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}

      {/* Task Modal */}
      <TaskModal
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setEditingTask(null); }}
        onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
        task={editingTask}
        defaultStatus={defaultStatus}
        teamMembers={team}
      />
    </div>
  );
}
