// components/TaskCard.tsx
'use client';

import { Todo, TaskStatus } from '@/types';
import { cn, getRelativeTimeString, getDeadlineColor, getTagColor, timestampToDate } from '@/lib/utils';
import { CheckCircle2, Circle, Trash2, Edit } from 'lucide-react';
import { useState } from 'react';

interface TaskCardProps {
  todo: Todo;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onEdit?: (todo: Todo) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, todo: Todo) => void;
}

export default function TaskCard({
  todo,
  onStatusChange,
  onDelete,
  onEdit,
  draggable = false,
  onDragStart,
}: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const deadlineDate = timestampToDate(todo.deadline);
  
  const handleCheckboxClick = () => {
    const newStatus: TaskStatus = todo.status === 'done' ? 'pending' : 'done';
    onStatusChange(todo.id, newStatus);
  };

  return (
    <div
      className={cn(
        'bg-white rounded-lg border border-gray-200 p-4 shadow-sm hover:shadow-md transition-shadow',
        draggable && 'cursor-move'
      )}
      draggable={draggable}
      onDragStart={onDragStart ? (e) => onDragStart(e, todo) : undefined}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Header with checkbox and actions */}
      <div className="flex items-start justify-between mb-3">
        <button
          onClick={handleCheckboxClick}
          className="flex-shrink-0 mr-3 mt-0.5 hover:opacity-70 transition-opacity"
        >
          {todo.status === 'done' ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <Circle className="w-5 h-5 text-gray-400" />
          )}
        </button>
        
        <div className="flex-1 min-w-0">
          <h3 className={cn(
            'font-semibold text-gray-900 mb-2',
            todo.status === 'done' && 'line-through text-gray-500'
          )}>
            {todo.text}
          </h3>
        </div>
        
        {isHovered && (
          <div className="flex gap-1 ml-2">
            {onEdit && (
              <button
                onClick={() => onEdit(todo)}
                className="p-1 hover:bg-gray-100 rounded"
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
            )}
            <button
              onClick={() => onDelete(todo.id)}
              className="p-1 hover:bg-red-50 rounded"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        )}
      </div>

      {/* Description */}
      {todo.description && (
        <p className="text-sm text-gray-600 mb-3 ml-8">{todo.description}</p>
      )}

      {/* Deadline Badge */}
      <div className="flex items-center gap-2 mb-3 ml-8">
        <span className={cn(
          'inline-block px-2.5 py-1 rounded-md text-xs font-medium border',
          getDeadlineColor(deadlineDate)
        )}>
          {getRelativeTimeString(deadlineDate)}
        </span>
      </div>

      {/* Tags */}
      {todo.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 ml-8">
          {todo.tags.map((tag) => (
            <span
              key={tag}
              className={cn(
                'inline-block px-2.5 py-1 rounded-md text-xs font-medium border',
                getTagColor(tag)
              )}
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}