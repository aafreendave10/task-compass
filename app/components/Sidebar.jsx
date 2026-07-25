'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

export default function Sidebar({ onSelectHistory }) {
  const { isSignedIn } = useUser();
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch history when user is signed in
  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const fetchHistory = async () => {
      try {
        const response = await fetch('/api/history');
        const data = await response.json();
        if (response.ok) {
          setHistories(data.histories || []);
        } else {
          setError(data.error || 'Failed to load history');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [isSignedIn]);

  // If not signed in, show a message
  if (!isSignedIn) {
    return (
      <div className="w-64 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">📚 Task Compass</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500 text-center">
            Sign in to save and view your history.
          </p>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="w-64 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">📚 Task Compass</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-64 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
      {/* Header */}
      <div className="mb-6">
        <Link href="/">
          <h2 className="text-lg font-bold text-gray-800 hover:text-blue-600 cursor-pointer">
            📚 Task Compass
          </h2>
        </Link>
        <p className="text-xs text-gray-400 mt-1">Your history</p>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded-md mb-4">
            ⚠️ {error}
          </div>
        )}

        {histories.length === 0 ? (
          <div className="text-sm text-gray-500 text-center mt-8">
            No saved syllabi yet.
            <br />
            <span className="text-xs">Decode a syllabus to save it here.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {histories.map((item) => {
              // Parse tasks to get a preview
              let taskPreview = '';
              try {
                const tasks = JSON.parse(item.tasks);
                if (tasks.length > 0) {
                  taskPreview = tasks.slice(0, 2).map(t => t.title).join(', ');
                  if (tasks.length > 2) taskPreview += ` +${tasks.length - 2} more`;
                }
              } catch (e) {
                taskPreview = 'View tasks';
              }

              return (
                <button
                  key={item.id}
                  onClick={() => onSelectHistory(item)}
                  className="w-full text-left p-3 rounded-lg hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-200"
                >
                  <div className="text-sm font-medium text-gray-800 truncate">
                    {item.syllabusText.substring(0, 40)}...
                  </div>
                  <div className="text-xs text-gray-500 mt-1 truncate">
                    {taskPreview || 'No tasks'}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <Link href="/">
          <button className="w-full text-sm bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md transition">
            ➕ New Chat
          </button>
        </Link>
      </div>
    </div>
  );
}