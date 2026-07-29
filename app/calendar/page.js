'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

function formatDateKey(date) {
  return date.toISOString().split('T')[0];
}

function getWeekDates(startDate) {
  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startDate);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

function getMonthGridDates(currentDate) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const startOffset = firstOfMonth.getDay();
  const gridStart = new Date(firstOfMonth);
  gridStart.setDate(gridStart.getDate() - startOffset);

  const dates = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates;
}

export default function CalendarPage() {
  const { isLoaded, isSignedIn } = useUser();
  const [confirmed, setConfirmed] = useState([]);
  const [needsConfirmation, setNeedsConfirmation] = useState([]);
  const [noDate, setNoDate] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewMode, setViewMode] = useState('month');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState(null);
  const [editText, setEditText] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editReply, setEditReply] = useState('');
  const [quickAddText, setQuickAddText] = useState('');
  const [quickAddLoading, setQuickAddLoading] = useState(false);
  const [quickAddReply, setQuickAddReply] = useState('');

  const fetchCalendar = async () => {
    try {
      const response = await fetch('/api/calendar');
      const data = await response.json();
      if (response.ok) {
        setConfirmed(data.confirmed || []);
        setNeedsConfirmation(data.needsConfirmation || []);
        setNoDate(data.noDate || []);
      } else {
        setError(data.error || 'Failed to load calendar');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      setLoading(false);
      return;
    }
    fetchCalendar();
  }, [isLoaded, isSignedIn]);

  const priorityDot = (priority) => {
    if (priority === 'High') return 'bg-red-500';
    if (priority === 'Medium') return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const goToPrevious = () => {
    const d = new Date(currentDate);
    if (viewMode === 'day') d.setDate(d.getDate() - 1);
    else if (viewMode === 'week') d.setDate(d.getDate() - 7);
    else if (viewMode === 'month') d.setMonth(d.getMonth() - 1);
    else if (viewMode === 'year') d.setFullYear(d.getFullYear() - 1);
    setCurrentDate(d);
  };

  const goToNext = () => {
    const d = new Date(currentDate);
    if (viewMode === 'day') d.setDate(d.getDate() + 1);
    else if (viewMode === 'week') d.setDate(d.getDate() + 7);
    else if (viewMode === 'month') d.setMonth(d.getMonth() + 1);
    else if (viewMode === 'year') d.setFullYear(d.getFullYear() + 1);
    setCurrentDate(d);
  };

  const goToToday = () => setCurrentDate(new Date());

  const tasksForDate = (dateKey) => confirmed.filter((t) => t.deadline === dateKey);

  const openTaskEditor = (task) => {
    setSelectedTask(task);
    setEditText('');
    setEditReply('');
  };

  const closeTaskEditor = () => {
    setSelectedTask(null);
    setEditText('');
    setEditReply('');
  };

  const handleEditSend = async () => {
    const text = editText.trim();
    if (!text || !selectedTask) return;

    setEditLoading(true);
    setEditReply('');

    try {
      const response = await fetch(`/api/conversations/${selectedTask.conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();

      if (response.ok) {
        setEditReply(data.reply || 'Updated.');
        setEditText('');
        await fetchCalendar();
      } else {
        setEditReply(data.error || 'Something went wrong.');
      }
    } catch (err) {
      setEditReply('Network error.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleQuickAdd = async () => {
    const text = quickAddText.trim();
    if (!text) return;

    setQuickAddLoading(true);
    setQuickAddReply('');

    try {
      const response = await fetch('/api/calendar/quick-add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text }),
      });
      const data = await response.json();

      if (response.ok) {
        setQuickAddReply(data.reply || 'Added.');
        setQuickAddText('');
        await fetchCalendar();
      } else {
        setQuickAddReply(data.error || 'Something went wrong.');
      }
    } catch (err) {
      setQuickAddReply('Network error.');
    } finally {
      setQuickAddLoading(false);
    }
  };

  if (!isLoaded || loading) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <p className="text-center text-gray-600">Loading your calendar...</p>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-4 text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">🔒 Please Sign In</h1>
        <p className="text-gray-600">Sign in to view your calendar.</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">🗓️ Your Calendar</h1>
          <Link href="/">
            <button className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
              ← Back to Chat
            </button>
          </Link>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-3 mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={quickAddText}
              onChange={(e) => setQuickAddText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleQuickAdd();
              }}
              placeholder="Quick add — e.g. 'chemistry lab report due next Wednesday'"
              className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <button
              onClick={handleQuickAdd}
              disabled={quickAddLoading || !quickAddText.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 rounded-md disabled:opacity-50"
            >
              {quickAddLoading ? '...' : 'Add'}
            </button>
          </div>
          {quickAddReply && (
            <p className="text-sm text-gray-600 mt-2">{quickAddReply}</p>
          )}
        </div>

        <div className="flex items-center gap-3 mb-4">
          <button onClick={goToPrevious} className="px-3 py-1 bg-white border border-gray-300 rounded-md hover:bg-gray-100">←</button>
          <button onClick={goToToday} className="px-3 py-1 bg-white border border-gray-300 rounded-md hover:bg-gray-100 text-sm">Today</button>
          <button onClick={goToNext} className="px-3 py-1 bg-white border border-gray-300 rounded-md hover:bg-gray-100">→</button>

          <span className="text-sm font-medium text-gray-700 ml-2">
            {viewMode === 'month' && currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            {viewMode === 'week' && `Week of ${getWeekDates(currentDate)[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {viewMode === 'day' && currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {viewMode === 'year' && currentDate.getFullYear()}
          </span>

          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            className="ml-auto border border-gray-300 rounded-md px-3 py-1 text-sm bg-white"
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md mb-4">
            ⚠️ {error}
          </div>
        )}

        {viewMode === 'month' && (
          <div className="mb-8">
            <div className="grid grid-cols-7 gap-1 mb-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="text-xs font-medium text-gray-500 text-center py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {getMonthGridDates(currentDate).map((date) => {
                const dateKey = formatDateKey(date);
                const dayTasks = tasksForDate(dateKey);
                const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                const isToday = dateKey === formatDateKey(new Date());

                return (
                  <div
                    key={dateKey}
                    className={`bg-white border rounded-md p-1.5 min-h-[90px] ${
                      isToday ? 'border-blue-400 ring-1 ring-blue-200' : 'border-gray-200'
                    } ${!isCurrentMonth ? 'opacity-40' : ''}`}
                  >
                    <div className={`text-xs mb-1 ${isToday ? 'text-blue-600 font-semibold' : 'text-gray-600'}`}>
                      {date.getDate()}
                    </div>
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 3).map((task, i) => (
                        <button
                          key={i}
                          onClick={() => openTaskEditor(task)}
                          className="w-full text-[10px] px-1 py-0.5 rounded bg-gray-50 hover:bg-blue-50 flex items-center gap-1 truncate text-left"
                        >
                          <span className={`w-1 h-1 rounded-full flex-shrink-0 ${priorityDot(task.priority)}`} />
                          <span className="truncate">{task.title}</span>
                        </button>
                      ))}
                      {dayTasks.length > 3 && (
                        <div className="text-[10px] text-gray-400">+{dayTasks.length - 3} more</div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'week' && (
          <div className="grid grid-cols-7 gap-2 mb-8">
            {getWeekDates(currentDate).map((date) => {
              const dateKey = formatDateKey(date);
              const dayTasks = tasksForDate(dateKey);
              const isToday = dateKey === formatDateKey(new Date());

              return (
                <div key={dateKey} className={`bg-white rounded-lg border p-3 min-h-[160px] ${isToday ? 'border-blue-400 ring-1 ring-blue-200' : 'border-gray-200'}`}>
                  <div className="text-xs text-gray-400 mb-1">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div className={`text-sm font-semibold mb-2 ${isToday ? 'text-blue-600' : 'text-gray-800'}`}>
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="space-y-1">
                    {dayTasks.map((task, i) => (
                      <button
                        key={i}
                        onClick={() => openTaskEditor(task)}
                        className="w-full text-xs p-1.5 rounded bg-gray-50 hover:bg-blue-50 border border-gray-100 flex items-start gap-1 text-left"
                      >
                        <span className={`w-1.5 h-1.5 rounded-full mt-1 flex-shrink-0 ${priorityDot(task.priority)}`} />
                        <span className="text-gray-700">{task.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'day' && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-8">
            {tasksForDate(formatDateKey(currentDate)).length === 0 ? (
              <p className="text-sm text-gray-400">No tasks on this day.</p>
            ) : (
              <div className="space-y-2">
                {tasksForDate(formatDateKey(currentDate)).map((task, i) => (
                  <button
                    key={i}
                    onClick={() => openTaskEditor(task)}
                    className="w-full p-3 rounded-md border border-gray-200 hover:bg-blue-50 flex items-center gap-2 text-left"
                  >
                    <span className={`w-2 h-2 rounded-full flex-shrink-0 ${priorityDot(task.priority)}`} />
                    <span className="text-sm text-gray-800">{task.title}</span>
                    <span className="text-xs text-gray-400 ml-auto">~{task.estimated_minutes} min</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {viewMode === 'year' && (
          <div className="grid grid-cols-3 md:grid-cols-4 gap-3 mb-8">
            {Array.from({ length: 12 }).map((_, monthIndex) => {
              const monthTasks = confirmed.filter((t) => {
                const d = new Date(t.deadline);
                return d.getFullYear() === currentDate.getFullYear() && d.getMonth() === monthIndex;
              });
              return (
                <div key={monthIndex} className="bg-white rounded-lg border border-gray-200 p-3">
                  <div className="text-sm font-semibold text-gray-800 mb-1">
                    {new Date(currentDate.getFullYear(), monthIndex).toLocaleDateString('en-US', { month: 'long' })}
                  </div>
                  <div className="text-xs text-gray-500">{monthTasks.length} task{monthTasks.length !== 1 ? 's' : ''}</div>
                </div>
              );
            })}
          </div>
        )}

        {needsConfirmation.length > 0 && (
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">⏳ Needs your confirmation ({needsConfirmation.length})</h2>
            <div className="space-y-2">
              {needsConfirmation.map((task, i) => (
                <div key={i} className="bg-yellow-50 border border-yellow-200 rounded-md p-3 text-sm">
                  <span className="font-medium text-gray-800">{task.title}</span>
                  <span className="text-gray-500 ml-2">— go to "{task.conversationTitle}" to confirm</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {noDate.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-2">📌 No date set ({noDate.length})</h2>
            <div className="space-y-2">
              {noDate.map((task, i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-md p-3 text-sm">
                  <span className="font-medium text-gray-800">{task.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {selectedTask && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-semibold text-gray-800">{selectedTask.title}</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Due {selectedTask.deadline_label || selectedTask.deadline}
                </p>
              </div>
              <button onClick={closeTaskEditor} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>

            {editReply && (
              <div className="text-sm bg-blue-50 border border-blue-100 rounded-md p-2 mb-3 text-gray-700">
                {editReply}
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEditSend();
                }}
                placeholder="e.g. move this to Friday"
                className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <button
                onClick={handleEditSend}
                disabled={editLoading || !editText.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 rounded-md disabled:opacity-50"
              >
                {editLoading ? '...' : 'Send'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}