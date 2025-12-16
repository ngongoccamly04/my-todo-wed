// app/dashboard/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTodos } from '@/hooks/useTodos';
import { ViewMode, Todo, TaskStatus } from '@/types';
import { calculateCompletionStats, timestampToDate } from '@/lib/utils';
import { isToday, isThisWeek, isThisYear } from 'date-fns';

import BoardView from '@/components/BoardView';
import ListView from '@/components/ListView';
import CalendarView from '@/components/CalendarView';
import CompletionWidget from '@/components/CompletionWidget';
import AddTaskDialog from '@/components/AddTaskDialog';

import { Plus, Search, LogOut, User, LayoutGrid, List, Calendar, Clock } from 'lucide-react';

export default function Dashboard() {
  const { user, loading: authLoading, logOut } = useAuth();
  const router = useRouter();
  const { todos, loading: todosLoading, addTodo, updateTodo, deleteTodo } = useTodos(user?.uid);
  
  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg text-gray-600">Loading...</div>
      </div>
    );
  }

  const handleStatusChange = async (id: string, status: TaskStatus) => {
    await updateTodo(id, { status });
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTodo(id);
    }
  };

  const handleLogout = async () => {
    await logOut();
    router.push('/login');
  };

  // Filter todos based on search and view mode
  const filteredTodos = todos.filter((todo) => {
    const matchesSearch = todo.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         todo.description?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    const todoDate = timestampToDate(todo.deadline);
    
    switch (viewMode) {
      case 'today':
        return isToday(todoDate);
      case 'week':
        return isThisWeek(todoDate);
      case 'year':
        return isThisYear(todoDate);
      default:
        return true;
    }
  });

  const completionStats = calculateCompletionStats(todos);

  const viewTabs = [
    { id: 'board' as ViewMode, label: 'Status', icon: LayoutGrid },
    { id: 'list' as ViewMode, label: 'Tasks to come', icon: List },
    { id: 'today' as ViewMode, label: 'Today', icon: Clock },
    { id: 'week' as ViewMode, label: 'This week', icon: Calendar },
    { id: 'year' as ViewMode, label: 'This year', icon: Calendar },
    { id: 'calendar' as ViewMode, label: 'Calendar view', icon: Calendar },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <LayoutGrid className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">My Tasks</h1>
            </div>

            {/* Search */}
            <div className="flex-1 max-w-md mx-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* User Menu */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsAddDialogOpen(true)}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                <span className="hidden sm:inline">New Task</span>
              </button>
              
              <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                <User className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                  {user.displayName || 'User'}
                </span>
              </div>
              
              <button
                onClick={handleLogout}
                className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-8">
          {/* Left/Center Content */}
          <div className="flex-1 min-w-0">
            {/* View Tabs */}
            <div className="bg-white rounded-lg border border-gray-200 p-2 mb-6">
              <div className="flex gap-2 overflow-x-auto">
                {viewTabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setViewMode(tab.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                        viewMode === tab.id
                          ? 'bg-blue-600 text-white'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-sm font-medium">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* View Content */}
            {todosLoading ? (
              <div className="text-center py-20">
                <div className="text-gray-400">Loading tasks...</div>
              </div>
            ) : (
              <>
                {viewMode === 'board' && (
                  <BoardView
                    todos={filteredTodos}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                  />
                )}
                
                {(viewMode === 'list' || viewMode === 'today' || viewMode === 'week' || viewMode === 'year') && (
                  <ListView
                    todos={filteredTodos}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                  />
                )}
                
                {viewMode === 'calendar' && (
                  <CalendarView todos={filteredTodos} />
                )}
              </>
            )}
          </div>

          {/* Right Sidebar */}
          <div className="hidden lg:block w-80 flex-shrink-0">
            <div className="sticky top-24">
              <CompletionWidget stats={completionStats} />
            </div>
          </div>
        </div>
      </div>

      {/* Add Task Dialog */}
      <AddTaskDialog
        isOpen={isAddDialogOpen}
        onClose={() => setIsAddDialogOpen(false)}
        onAdd={addTodo}
      />
    </div>
  );
}