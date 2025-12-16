// components/ListView.tsx
'use client';

import { Todo, TaskStatus } from '@/types';
import TaskCard from './TaskCard';

interface ListViewProps {
  todos: Todo[];
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
  onEdit?: (todo: Todo) => void;
}

export default function ListView({ todos, onStatusChange, onDelete, onEdit }: ListViewProps) {
  if (todos.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-400 text-lg">No tasks found</p>
        <p className="text-gray-400 text-sm mt-2">Create a new task to get started</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {todos.map((todo) => (
        <TaskCard
          key={todo.id}
          todo={todo}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
          onEdit={onEdit}
        />
      ))}
    </div>
  );
}