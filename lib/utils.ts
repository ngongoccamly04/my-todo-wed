// lib/utils.ts
import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Timestamp } from 'firebase/firestore';
import { formatDistanceToNow, isToday, isThisWeek, isThisMonth, isThisYear, isPast, differenceInDays } from 'date-fns';
import { Todo, CompletionStats } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRelativeTimeString(date: Date): string {
  const now = new Date();
  const daysDiff = differenceInDays(date, now);
  
  if (isPast(date) && !isToday(date)) {
    return `Due ${formatDistanceToNow(date, { addSuffix: true })}`;
  }
  
  if (isToday(date)) {
    return 'Due today';
  }
  
  if (daysDiff === 1) {
    return 'Due tomorrow';
  }
  
  if (daysDiff > 0) {
    return `${daysDiff} days remaining`;
  }
  
  return formatDistanceToNow(date, { addSuffix: true });
}

export function getDeadlineColor(date: Date): string {
  const now = new Date();
  const daysDiff = differenceInDays(date, now);
  
  if (isPast(date) && !isToday(date)) {
    return 'bg-red-100 text-red-700 border-red-200';
  }
  
  if (isToday(date)) {
    return 'bg-orange-100 text-orange-700 border-orange-200';
  }
  
  if (daysDiff <= 3) {
    return 'bg-yellow-100 text-yellow-700 border-yellow-200';
  }
  
  return 'bg-green-100 text-green-700 border-green-200';
}

export function getTagColor(tag: string): string {
  const colors: Record<string, string> = {
    Work: 'bg-blue-100 text-blue-700 border-blue-200',
    Family: 'bg-purple-100 text-purple-700 border-purple-200',
    Sport: 'bg-green-100 text-green-700 border-green-200',
    Leisure: 'bg-pink-100 text-pink-700 border-pink-200',
    Personal: 'bg-indigo-100 text-indigo-700 border-indigo-200',
    Other: 'bg-gray-100 text-gray-700 border-gray-200',
  };
  
  return colors[tag] || colors.Other;
}

export function calculateCompletionStats(todos: Todo[]): CompletionStats {
  const now = new Date();
  
  const filterByTimeAndStatus = (todo: Todo, timeFn: (date: Date) => boolean) => {
    const todoDate = todo.deadline.toDate();
    return timeFn(todoDate);
  };
  
  const todayTodos = todos.filter(t => filterByTimeAndStatus(t, isToday));
  const weekTodos = todos.filter(t => filterByTimeAndStatus(t, isThisWeek));
  const monthTodos = todos.filter(t => filterByTimeAndStatus(t, isThisMonth));
  const yearTodos = todos.filter(t => filterByTimeAndStatus(t, isThisYear));
  
  const calculatePercentage = (filtered: Todo[]) => {
    if (filtered.length === 0) return 0;
    const done = filtered.filter(t => t.status === 'done').length;
    return Math.round((done / filtered.length) * 100);
  };
  
  return {
    today: calculatePercentage(todayTodos),
    week: calculatePercentage(weekTodos),
    month: calculatePercentage(monthTodos),
    year: calculatePercentage(yearTodos),
  };
}

export function timestampToDate(timestamp: Timestamp): Date {
  return timestamp.toDate();
}