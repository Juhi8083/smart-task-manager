import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { RiAddLine } from 'react-icons/ri';
import TaskCard from './TaskCard';
import { useTheme } from '../../context/ThemeContext';

export default function KanbanColumn({ column, tasks, onAddTask, onEditTask, onDeleteTask }) {
  const { dark } = useTheme();
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  const taskIds = tasks.map(t => t._id);

  return (
    <div className="flex flex-col min-w-[300px] max-w-[340px] flex-shrink-0">
      {/* Column header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div className="flex items-center gap-2.5">
          <div
            className="w-2.5 h-2.5 rounded-full"
            style={{ background: column.color, boxShadow: `0 0 10px ${column.glow}` }}
          />
          <span className={`font-semibold text-sm ${dark ? 'text-white' : 'text-gray-800'}`}>
            {column.label}
          </span>
          <span
            className="px-2 py-0.5 rounded-full text-xs font-mono font-medium"
            style={{ background: `${column.color}20`, color: column.color, border: `1px solid ${column.color}40` }}
          >
            {tasks.length}
          </span>
        </div>

        <motion.button
          whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
          onClick={() => onAddTask(column.id)}
          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${dark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-black/10 text-gray-400 hover:text-gray-700'}`}
        >
          <RiAddLine className="text-base" />
        </motion.button>
      </div>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={`flex-1 rounded-2xl p-3 min-h-[400px] transition-all duration-200 border ${
          isOver
            ? 'border-dashed border-2 bg-white/5'
            : 'border-white/5 bg-white/[0.02]'
        } kanban-col ${isOver ? 'drag-over' : ''}`}
        style={isOver ? { borderColor: column.color, background: `${column.color}08` } : {}}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {tasks.map(task => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={onEditTask}
                  onDelete={onDeleteTask}
                />
              ))}
            </AnimatePresence>

            {tasks.length === 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`flex flex-col items-center justify-center py-12 text-center ${dark ? 'text-slate-600' : 'text-gray-300'}`}
              >
                <div className="text-3xl mb-2 opacity-30">📋</div>
                <p className="text-xs">Drop tasks here</p>
              </motion.div>
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}
