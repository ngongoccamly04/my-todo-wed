// types/index.ts
import { Timestamp } from 'firebase/firestore';

export type TaskStatus = 'pending' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskTag = 'Work' | 'Family' | 'Sport' | 'Leisure' | 'Personal' | 'Other';

export interface Todo {
  id: string;
  userId: string;
  text: string;
  description?: string;
  deadline: Timestamp;
  status: TaskStatus;
  tags: TaskTag[];
  priority: TaskPriority;
  finishedTime?: Timestamp | null;
  createdAt: Timestamp;
}

export interface UserData {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  createdAt: Timestamp;
}

export interface CompletionStats {
  today: number;
  week: number;
  month: number;
  year: number;
}

export type ViewMode = 'board' | 'list' | 'today' | 'week' | 'year' | 'calendar';