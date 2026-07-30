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

function groupByConversation(tasks) {
  const groups = {};
  tasks.forEach((t) => {
    const key = t.conversationId;
    if (!groups[key]) {
      groups[key] = { conversationTitle: t.conversationTitle, tasks: [] };
    }
    groups[key].tasks.push(t);
  });
  return Object.values(groups);
}

function priorityBorder(priority) {
  if (priority === 'High') return 'border-l-priority-high';
  if (priority === 'Medium') return 'border-l-priority-medium';
  return 'border-l-priority-low';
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
  const [dayListDate, setDayListDate] = useState(null);
  const [showConfirmList, setShowConfirmList] = useState(false);
  const [showNoDateList, setShowNoDateList] = useState(false);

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
    setShowConfirmList(false);
    setShowNoDateList(false);
    setDayListDate(null);
  };

  const openDayList = (dateKey) => setDayListDate(dateKey);
  const closeDayList = () => setDayListDate(null);

  const selectTaskFromDayList = (task) => {
    setDayListDate(null);
    openTaskEditor(task);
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
      <main className="min-h-screen bg-paper py-12 px-4">
        <p className="text-center text-gray-400">Loading your calendar...</p>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen bg-paper py-12 px-4 text-center">
        <h1 className="font-display text-2xl font-bold text-ink mb-4">🔒 Please Sign In</h1>
        <p className="text-gray-500">Sign in to view your calendar.</p>
      </main>
    );
  }

  const confirmGroups = groupByConversation(needsConfirmation);

  return (
    <main className="min-h-screen bg-paper py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-4">
          <h1 className="font-display text-2xl font-bold text-ink">🗓️ Your Calendar</h1>
          <Link href="/">
            <button className="text-sm font-medium bg-brand hover:bg-brand-dark text-white px-4 py-2 rounded-full transition-colors">
              ← Back to Chat
            </button>
          </Link>
        </div>

        <div className="bg-white border border-gray-100 rounded-2xl p-3 mb-4 shadow-sm">
          <div className="flex gap-2">
            <input
              type="text"
              value={quickAddText}
              onChange={(e) => setQuickAddText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleQuickAdd();
              }}
              placeholder="Quick add — e.g. 'chemistry lab report due next Wednesday'"
              className="flex-1 border border-gray-200 rounded-full px-4 py-2 text-sm focus:ring-2 focus:ring-brand/40 focus:border-brand"
            />
            <button
              onClick={handleQuickAdd}
              disabled={quickAddLoading || !quickAddText.trim()}
              className="bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 rounded-full disabled:opacity-40 transition-colors"
            >
              {quickAddLoading ? '...' : 'Add'}
            </button>
          </div>
          {quickAddReply && (
            <p className="text-sm text-gray-500 mt-2">{quickAddReply}</p>
          )}
        </div>

        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <button onClick={goToPrevious} className="px-3 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-50">←</button>
          <button onClick={goToToday} className="px-3 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-50 text-sm">Today</button>
          <button onClick={goToNext} className="px-3 py-1 bg-white border border-gray-200 rounded-full hover:bg-gray-50">→</button>

          <span className="font-mono-label text-sm text-gray-600 ml-2">
            {viewMode === 'month' && currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            {viewMode === 'week' && `Week of ${getWeekDates(currentDate)[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`}
            {viewMode === 'day' && currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            {viewMode === 'year' && currentDate.getFullYear()}
          </span>

          {needsConfirmation.length > 0 && (
            <button
              onClick={() => setShowConfirmList(true)}
              className="text-xs font-medium bg-priority-medium/15 text-priority-medium border border-priority-medium/40 px-2.5 py-1 rounded-full hover:bg-priority-medium/25"
            >
              ⏳ {needsConfirmation.length} need confirmation
            </button>
          )}

          {noDate.length > 0 && (
            <button
              onClick={() => setShowNoDateList(true)}
              className="text-xs font-medium bg-gray-100 text-gray-500 border border-gray-200 px-2.5 py-1 rounded-full hover:bg-gray-200"
            >
              📌 {noDate.length} no date set
            </button>
          )}

          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value)}
            className="ml-auto border border-gray-200 rounded-full px-3 py-1 text-sm bg-white"
          >
            <option value="day">Day</option>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>

        {error && (
          <div className="p-3 bg-priority-high/10 border border-priority-high/30 text-priority-high rounded-md mb-4">
            ⚠️ {error}
          </div>
        )}

        {viewMode === 'month' && (
          <div className="mb-8">
            <div className="grid grid-cols-7 gap-1 mb-1">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                <div key={d} className="font-mono-label text-[11px] text-gray-400 text-center py-1">{d}</div>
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
                    className={`bg-white border rounded-xl p-1.5 min-h-[90px] ${
                      isToday ? 'border-brand ring-1 ring-brand/20' : 'border-gray-100'
                    } ${!isCurrentMonth ? 'opacity-40' : ''}`}
                  >
                    <div className={`font-mono-label text-xs mb-1 ${isToday ? 'text-brand font-semibold' : 'text-gray-500'}`}>
                      {date.getDate()}
                    </div>
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 3).map((task, i) => (
                        <button
                          key={i}
                          onClick={() => openTaskEditor(task)}
                          className={`w-full text-[10px] pl-1.5 pr-1 py-0.5 rounded bg-gray-50 hover:bg-brand/5 border-l-2 ${priorityBorder(task.priority)} truncate text-left block`}
                        >
                          {task.title}
                        </button>
                      ))}
                      {dayTasks.length > 3 && (
                        <button
                          onClick={() => openDayList(dateKey)}
                          className="text-[10px] text-brand hover:underline"
                        >
                          +{dayTasks.length - 3} more
                        </button>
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
                <div key={dateKey} className={`bg-white rounded-xl border p-3 min-h-[160px] ${isToday ? 'border-brand ring-1 ring-brand/20' : 'border-gray-100'}`}>
                  <div className="font-mono-label text-[11px] text-gray-400 mb-1">{date.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                  <div className={`font-mono-label text-sm font-semibold mb-2 ${isToday ? 'text-brand' : 'text-ink'}`}>
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="space-y-1">
                    {dayTasks.map((task, i) => (
                      <button
                        key={i}
                        onClick={() => openTaskEditor(task)}
                        className={`w-full text-xs pl-2 pr-1.5 py-1.5 rounded bg-gray-50 hover:bg-brand/5 border-l-2 ${priorityBorder(task.priority)} text-left block text-gray-700`}
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'day' && (
          <div className="bg-white rounded-xl border border-gray-100 p-4 mb-8">
            {tasksForDate(formatDateKey(currentDate)).length === 0 ? (
              <p className="text-sm text-gray-400">No tasks on this day.</p>
            ) : (
              <div className="space-y-2">
                {tasksForDate(formatDateKey(currentDate)).map((task, i) => (
                  <button
                    key={i}
                    onClick={() => openTaskEditor(task)}
                    className={`w-full p-3 rounded-lg border-l-4 ${priorityBorder(task.priority)} bg-gray-50 hover:bg-brand/5 flex items-center gap-2 text-left`}
                  >
                    <span className="text-sm text-ink">{task.title}</span>
                    <span className="font-mono-label text-xs text-gray-400 ml-auto">~{task.estimated_minutes} min</span>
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
                <div key={monthIndex} className="bg-white rounded-xl border border-gray-100 p-3">
                  <div className="font-display text-sm font-semibold text-ink mb-1">
                    {new Date(currentDate.getFullYear(), monthIndex).toLocaleDateString('en-US', { month: 'long' })}
                  </div>
                  <div className="font-mono-label text-xs text-gray-400">{monthTasks.length} task{monthTasks.length !== 1 ? 's' : ''}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {dayListDate && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-display font-semibold text-ink">
                {new Date(dayListDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h3>
              <button onClick={closeDayList} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>
            <div className="space-y-2">
              {tasksForDate(dayListDate).map((task, i) => (
                <button
                  key={i}
                  onClick={() => selectTaskFromDayList(task)}
                  className={`w-full text-left p-3 rounded-lg border-l-4 ${priorityBorder(task.priority)} bg-gray-50 hover:bg-brand/5 flex items-center gap-2`}
                >
                  <span className="text-sm text-ink">{task.title}</span>
                  <span className="font-mono-label text-xs text-gray-400 ml-auto">~{task.estimated_minutes} min</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showConfirmList && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-display font-semibold text-ink">⏳ Needs your confirmation</h3>
              <button onClick={() => setShowConfirmList(false)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>
            <div className="space-y-4">
              {confirmGroups.map((group, gi) => (
                <div key={gi}>
                  <p className="font-mono-label text-[11px] text-gray-400 mb-1 truncate">{group.conversationTitle}</p>
                  <div className="space-y-1.5">
                    {group.tasks.map((task, i) => (
                      <button
                        key={i}
                        onClick={() => openTaskEditor(task)}
                        className="w-full text-left p-2.5 rounded-lg bg-priority-medium/10 border-l-4 border-l-priority-medium hover:bg-priority-medium/20 text-sm text-ink"
                      >
                        {task.title}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {showNoDateList && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-5 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-display font-semibold text-ink">📌 No date set</h3>
              <button onClick={() => setShowNoDateList(false)} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>
            <div className="space-y-1.5">
              {noDate.map((task, i) => (
                <button
                  key={i}
                  onClick={() => openTaskEditor(task)}
                  className="w-full text-left p-2.5 rounded-lg bg-gray-50 border-l-4 border-l-gray-300 hover:bg-gray-100 text-sm text-ink"
                >
                  {task.title}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {selectedTask && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl shadow-lg max-w-md w-full p-5">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-display font-semibold text-ink">{selectedTask.title}</h3>
                <p className="font-mono-label text-xs text-gray-400 mt-1">
                  Due {selectedTask.deadline_label || selectedTask.deadline}
                </p>
              </div>
              <button onClick={closeTaskEditor} className="text-gray-400 hover:text-gray-600 text-sm">✕</button>
            </div>

            {editReply && (
              <div className="text-sm bg-brand/5 border border-brand/20 rounded-lg p-2 mb-3 text-ink">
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
                placeholder="e.g. yes, that's correct — or move this to Friday"
                className="flex-1 border border-gray-200 rounded-full px-3 py-2 text-sm focus:ring-2 focus:ring-brand/40 focus:border-brand"
              />
              <button
                onClick={handleEditSend}
                disabled={editLoading || !editText.trim()}
                className="bg-brand hover:bg-brand-dark text-white text-sm font-medium px-4 rounded-full disabled:opacity-40 transition-colors"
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