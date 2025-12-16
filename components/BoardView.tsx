// components/BoardView.tsx
'use client';

import { Todo, TaskStatus } from '@/types';
import TaskCard from './TaskCard';
import { useState } from 'react';

interface BoardViewProps {
  todos: Todo[];
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onEdit?: (todo: Todo) => void;
}

const columns: { status: TaskStatus; label: string; color: string }[] = [
  { status: 'pending', label: 'Not started', color: 'bg-gray-100 border-gray-300' },
  { status: 'in_progress', label: 'In progress', color: 'bg-blue-50 border-blue-300' },
  { status: 'done', label: 'Done', color: 'bg-green-50 border-green-300' },
];

export default function BoardView({ todos, onStatusChange, onDelete, onEdit }: BoardViewProps) {
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null);

  const handleDragStart = (e: React.DragEvent, todo: Todo) => {
    setDraggedTodo(todo);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetStatus: TaskStatus) => {
    e.preventDefault();
    
    if (draggedTodo && draggedTodo.status !== targetStatus) {
      onStatusChange(draggedTodo.id, targetStatus);
    }
    
    setDraggedTodo(null);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {columns.map((column) => {
        const columnTodos = todos.filter((todo) => todo.status === column.status);
        
        return (
          <div
            key={column.status}
            className="flex flex-col"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.status)}
          >
            {/* Column Header */}
            <div className={`rounded-t-lg border-2 ${column.color} px-4 py-3`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">{column.label}</h3>
                <span className="bg-white px-2 py-1 rounded-full text-xs font-medium text-gray-700">
                  {columnTodos.length}
                </span>
              </div>
            </div>

            {/* Column Content */}
            <div className="flex-1 border-2 border-t-0 border-gray-200 rounded-b-lg bg-gray-50/50 p-4 min-h-[500px]">
              <div className="space-y-3">
                {columnTodos.map((todo) => (
                  <TaskCard
                    key={todo.id}
                    todo={todo}
                    onStatusChange={onStatusChange}
                    onDelete={onDelete}
                    onEdit={onEdit}
                    draggable
                    onDragStart={handleDragStart}
                  />
                ))}
                
                {columnTodos.length === 0 && (
                  <div className="text-center py-12 text-gray-400 text-sm">
                    No tasks here
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}