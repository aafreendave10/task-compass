'use client';

import { useState } from 'react';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import Link from 'next/link';
import Sidebar from './components/Sidebar';

export default function Home() {
  const { isSignedIn, user } = useUser();
  const [syllabusText, setSyllabusText] = useState('');
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');
  // ✅ NEW: Sidebar refresh key
  const [sidebarKey, setSidebarKey] = useState(0);

  // Handle selecting a history item
  const handleSelectHistory = (item) => {
    setSyllabusText(item.syllabusText);
    try {
      const parsedTasks = JSON.parse(item.tasks);
      setTasks(parsedTasks);
      setError('');
      setInfoMessage('');
    } catch (e) {
      setError('Failed to load this history item.');
    }
  };

  const handleDecode = async () => {
    if (!syllabusText || syllabusText.length < 10) {
      setError('Please paste a real syllabus (at least 10 characters).');
      return;
    }

    setLoading(true);
    setError('');
    setTasks([]);
    setInfoMessage('');

    try {
      const response = await fetch('/api/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ syllabusText }),
      });

      const data = await response.json();

      if (response.ok) {
        if (data.tasks && data.tasks.length > 0) {
          setTasks(data.tasks);

          // Save to history if user is signed in
          if (isSignedIn && data.tasks && data.tasks.length > 0) {
            try {
              await fetch('/api/history', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  syllabusText: syllabusText,
                  tasks: data.tasks,
                }),
              });
              console.log('✅ History saved!');
              // ✅ Refresh the sidebar
              setSidebarKey(prev => prev + 1);
            } catch (saveError) {
              console.log('⚠️ Auto-save failed, but user still sees their tasks');
            }
          }
        } else {
          setInfoMessage(data.message || 'No upcoming tasks found.');
        }
      } else {
        setError(data.error || 'Failed to decode.');
      }
    } catch (err) {
      setError('Network error. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    if (priority === 'High') return 'border-l-4 border-red-500 bg-red-50';
    if (priority === 'Medium') return 'border-l-4 border-yellow-500 bg-yellow-50';
    return 'border-l-4 border-green-500 bg-green-50';
  };

  const groupTasksByDeadline = (tasks) => {
    const grouped = {};
    tasks.forEach(task => {
      const day = task.deadline || 'TBD';
      if (!grouped[day]) grouped[day] = [];
      grouped[day].push(task);
    });
    
    const priorityOrder = { 'High': 0, 'Medium': 1, 'Low': 2 };
    Object.keys(grouped).forEach(day => {
      grouped[day].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    });
    
    return grouped;
  };

  return (
    <div className="flex h-screen w-full">
      {/* Sidebar with key for refresh */}
      <Sidebar key={sidebarKey} onSelectHistory={handleSelectHistory} />

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-gray-50 py-12 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header with Login/Signup */}
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-800">📚 Task Compass</h1>
              <p className="text-gray-600 mt-2">
                Paste your syllabus. Get your weekly game plan in 5 seconds.
              </p>
            </div>
            <div className="flex gap-4 items-center">
              {!isSignedIn ? (
                <>
                  <SignInButton mode="modal">
                    <button className="px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300">Login</button>
                  </SignInButton>
                  <SignUpButton mode="modal">
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Sign Up</button>
                  </SignUpButton>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-600">Welcome, {user?.firstName}!</span>
                  <UserButton afterSignOutUrl="/" />
                </div>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-200 mb-6">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-t-lg font-medium">
              📋 Syllabus
            </button>
            <button className="px-4 py-2 text-gray-400 cursor-not-allowed" disabled>
              ✍️ Assignment
            </button>
            <button className="px-4 py-2 text-gray-400 cursor-not-allowed" disabled>
              🎓 Lecture
            </button>
          </div>

          {/* Input Area */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Paste your Course Syllabus or Weekly Schedule:
            </label>
            <textarea
              rows="6"
              className="w-full border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
              placeholder="Example: Week 4: Read Chapter 5. Quiz on Friday. Final paper due next Monday..."
              value={syllabusText}
              onChange={(e) => setSyllabusText(e.target.value)}
            />

            <button
              onClick={handleDecode}
              disabled={loading}
              className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-4 rounded-md transition disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? 'Decoding your syllabus...' : 'Decode My Week'}
            </button>

            {error && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
                ⚠️ {error}
              </div>
            )}
            {infoMessage && (
              <div className="mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-md">
                ℹ️ {infoMessage}
              </div>
            )}
          </div>

          {/* Results */}
          {tasks.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                🗓️ Your Weekly Game Plan
              </h2>
              
              {Object.entries(groupTasksByDeadline(tasks)).map(([day, dayTasks]) => (
                <div key={day} className="mb-6">
                  <h3 className="text-lg font-medium text-gray-700 mb-3 border-b border-gray-200 pb-2">
                    {day === 'TBD' ? '📌 No Date Set' : `📅 ${day}`}
                  </h3>
                  <div className="space-y-3">
                    {dayTasks.map((task, index) => (
                      <div
                        key={index}
                        className={`p-4 rounded-md shadow-sm border border-gray-200 ${getPriorityColor(task.priority)}`}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <h3 className="font-medium text-gray-800">{task.title}</h3>
                            <div className="flex gap-4 mt-1 text-sm text-gray-600">
                              <span>⏱️ ~{task.estimated_minutes} min</span>
                              {task.deadline && task.deadline !== 'TBD' && (
                                <span>📅 Due: {task.deadline}</span>
                              )}
                            </div>
                          </div>
                          <span className={`text-xs font-bold px-2 py-1 rounded-full uppercase ${
                            task.priority === 'High' ? 'bg-red-100 text-red-700' :
                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {task.priority}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              
              <button
                onClick={() => {
                  const text = tasks.map(t => `📌 ${t.title} (Due: ${t.deadline || 'TBD'}, ~${t.estimated_minutes} min)`).join('\n');
                  navigator.clipboard.writeText(text);
                  alert('✅ Checklist copied to clipboard!');
                }}
                className="mt-4 text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md transition"
              >
                📋 Copy All Tasks
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}