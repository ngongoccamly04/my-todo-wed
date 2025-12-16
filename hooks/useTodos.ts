// hooks/useTodos.ts
'use client';

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Todo, TaskStatus, TaskTag, TaskPriority } from '@/types';

export function useTodos(userId: string | undefined) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const q = query(
      collection(db, 'todos'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const todosData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as Todo[];
        setTodos(todosData);
        setLoading(false);
      },
      (err) => {
        console.error('Error fetching todos:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, [userId]);

  const addTodo = async (
    text: string,
    deadline: Date,
    tags: TaskTag[],
    priority: TaskPriority,
    description?: string
  ) => {
    if (!userId) return;

    try {
      await addDoc(collection(db, 'todos'), {
        userId,
        text,
        description: description || '',
        deadline: Timestamp.fromDate(deadline),
        status: 'pending' as TaskStatus,
        tags,
        priority,
        finishedTime: null,
        createdAt: serverTimestamp(),
      });
    } catch (err: any) {
      console.error('Error adding todo:', err);
      throw err;
    }
  };

  const updateTodo = async (
    todoId: string,
    updates: Partial<Omit<Todo, 'id' | 'userId' | 'createdAt'>>
  ) => {
    try {
      const todoRef = doc(db, 'todos', todoId);
      
      // If status is being updated to 'done', set finishedTime
      if (updates.status === 'done' && !updates.finishedTime) {
        updates.finishedTime = Timestamp.now();
      }
      
      // If status is changed from 'done' to something else, clear finishedTime
      if (updates.status && updates.status !== 'done') {
        updates.finishedTime = null;
      }
      
      await updateDoc(todoRef, updates);
    } catch (err: any) {
      console.error('Error updating todo:', err);
      throw err;
    }
  };

  const deleteTodo = async (todoId: string) => {
    try {
      await deleteDoc(doc(db, 'todos', todoId));
    } catch (err: any) {
      console.error('Error deleting todo:', err);
      throw err;
    }
  };

  return {
    todos,
    loading,
    error,
    addTodo,
    updateTodo,
    deleteTodo,
  };
}