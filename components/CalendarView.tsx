// components/CalendarView.tsx
'use client';

import { Todo, TaskStatus } from '@/types';
import { timestampToDate, cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  format,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';

interface CalendarViewProps {
  todos: Todo[];
  onTodoClick?: (todo: Todo) => void;
}

export default function CalendarView({ todos, onTodoClick }: CalendarViewProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const dateFormat = 'MMMM yyyy';
  const dayFormat = 'd';
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

  const getTodosForDate = (date: Date) => {
    return todos.filter((todo) => {
      const todoDate = timestampToDate(todo.deadline);
      return isSameDay(todoDate, date);
    });
  };

  // Generate calendar days
  const days = [];
  let day = startDate;
  
  while (day <= endDate) {
    days.push(day);
    day = addDays(day, 1);
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      {/* Calendar Header */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {format(currentMonth, dateFormat)}
        </h2>
        <div className="flex gap-2">
          <button
            onClick={prevMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextMonth}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Week Days */}
      <div className="grid grid-cols-7 gap-2 mb-2">
        {weekDays.map((day) => (
          <div
            key={day}
            className="text-center text-sm font-medium text-gray-600 py-2"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, idx) => {
          const dayTodos = getTodosForDate(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isTodayDate = isToday(day);

          return (
            <div
              key={idx}
              className={cn(
                'min-h-[100px] border border-gray-200 rounded-lg p-2',
                !isCurrentMonth && 'bg-gray-50 opacity-50',
                isTodayDate && 'ring-2 ring-blue-500'
              )}
            >
              <div className={cn(
                'text-sm font-medium mb-2',
                isTodayDate ? 'text-blue-600 font-bold' : 'text-gray-700',
                !isCurrentMonth && 'text-gray-400'
              )}>
                {format(day, dayFormat)}
              </div>

              <div className="space-y-1">
                {dayTodos.slice(0, 3).map((todo) => (
                  <button
                    key={todo.id}
                    onClick={() => onTodoClick?.(todo)}
                    className={cn(
                      'w-full text-left text-xs px-2 py-1 rounded truncate',
                      todo.status === 'done'
                        ? 'bg-green-100 text-green-800'
                        : todo.status === 'in_progress'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                    )}
                  >
                    {todo.text}
                  </button>
                ))}
                {dayTodos.length > 3 && (
                  <div className="text-xs text-gray-500 px-2">
                    +{dayTodos.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}