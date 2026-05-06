import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  RiCalendarLine, RiUser3Line, RiMoreLine, RiDeleteBinLine,
  RiEditLine, RiFlag2Line, RiAlertLine
} from 'react-icons/ri';
import { formatDate, isOverdue, getPriorityColor, getInitials } from '../../utils/helpers';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function TaskCard({ task, onEdit, onDelete }) {
  const { user } = useAuth();
  const { dark } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const overdue = isOverdue(task);

  const {
    attributes, listeners, setNodeRef, transform, transition, isDragging
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 50 : 'auto'
  };

  const canModify = user?.role === 'admin' ||
    task.createdBy?._id === user?._id ||
    task.assignedTo?._id === user?._id;

  const priorityColors = {
    high: { dot: '#f43f5e', label: 'High' },
    medium: { dot: '#f59e0b', label: 'Medium' },
    low: { dot: '#10b981', label: 'Low' }
  };
  const pc = priorityColors[task.priority] || priorityColors.medium;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      className={`group relative glass rounded-xl p-4 border cursor-grab active:cursor-grabbing select-none card-hover
        ${overdue ? 'overdue border-rose-500/30' : 'border-white/10'}
        ${isDragging ? 'shadow-glow rotate-1' : ''}
      `}
      {...attributes}
      {...listeners}
    >
      {/* Overdue badge */}
      {overdue && (
        <div className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center shadow-lg z-10">
          <RiAlertLine className="text-white text-xs" />
        </div>
      )}

      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className={`font-semibold text-sm leading-snug flex-1 ${dark ? 'text-white' : 'text-gray-800'} ${task.status === 'done' ? 'line-through opacity-60' : ''}`}>
          {task.title}
        </h3>

        {/* Actions menu */}
        {canModify && (
          <div className="relative flex-shrink-0" onClick={e => e.stopPropagation()}>
            <button
              onPointerDown={e => e.stopPropagation()}
              onClick={() => setMenuOpen(m => !m)}
              className={`w-6 h-6 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all ${dark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-black/10 text-gray-400 hover:text-gray-700'}`}
            >
              <RiMoreLine className="text-sm" />
            </button>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -5 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className={`absolute right-0 top-8 z-50 min-w-[130px] rounded-xl border shadow-xl overflow-hidden ${dark ? 'bg-slate-800 border-white/10' : 'bg-white border-gray-200'}`}
                onMouseLeave={() => setMenuOpen(false)}
              >
                <button
                  onPointerDown={e => e.stopPropagation()}
                  onClick={() => { onEdit(task); setMenuOpen(false); }}
                  className={`flex items-center gap-2 w-full px-4 py-2.5 text-xs font-medium transition-colors ${dark ? 'text-slate-300 hover:bg-white/5 hover:text-white' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'}`}
                >
                  <RiEditLine className="text-brand-400" /> Edit Task
                </button>
                <button
                  onPointerDown={e => e.stopPropagation()}
                  onClick={() => { onDelete(task._id); setMenuOpen(false); }}
                  className={`flex items-center gap-2 w-full px-4 py-2.5 text-xs font-medium transition-colors ${dark ? 'text-rose-400 hover:bg-rose-500/10' : 'text-rose-500 hover:bg-rose-50'}`}
                >
                  <RiDeleteBinLine /> Delete
                </button>
              </motion.div>
            )}
          </div>
        )}
      </div>

      {/* Description */}
      {task.description && (
        <p className={`text-xs mb-3 leading-relaxed line-clamp-2 ${dark ? 'text-slate-400' : 'text-gray-500'}`}>
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded-md text-xs bg-brand-500/15 text-brand-300 border border-brand-500/20">
              #{tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="px-2 py-0.5 rounded-md text-xs text-slate-500">+{task.tags.length - 3}</span>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between gap-2 mt-3 pt-3 border-t border-white/5">
        {/* Priority */}
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: pc.dot, boxShadow: `0 0 6px ${pc.dot}` }} />
          <span className="text-xs" style={{ color: pc.dot }}>{pc.label}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Due date */}
          {task.dueDate && (
            <div className={`flex items-center gap-1 text-xs ${overdue ? 'text-rose-400' : dark ? 'text-slate-500' : 'text-gray-400'}`}>
              <RiCalendarLine className="text-xs" />
              {formatDate(task.dueDate)}
            </div>
          )}

          {/* Assignee avatar */}
          {task.assignedTo ? (
            <div
              className="w-5 h-5 rounded-md bg-gradient-to-br from-brand-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold tooltip"
              data-tip={task.assignedTo.name}
            >
              {getInitials(task.assignedTo.name)}
            </div>
          ) : (
            <div className={`w-5 h-5 rounded-md flex items-center justify-center ${dark ? 'bg-white/10 text-slate-500' : 'bg-black/10 text-gray-400'}`}>
              <RiUser3Line className="text-xs" />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
