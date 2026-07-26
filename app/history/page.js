'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

// Turns a timestamp into "Just now", "5m ago", "Yesterday", or a date
function formatRelativeDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
  });
}

export default function HistoryPage() {
  const { isLoaded, isSignedIn } = useUser();
  const [histories, setHistories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoaded) return;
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
  }, [isLoaded, isSignedIn]);

  if (!isLoaded || loading) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-gray-600">Loading your history...</p>
        </div>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">🔒 Please Sign In</h1>
          <p className="text-gray-600">Sign in to view your saved syllabi and plans.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">📚 Your History</h1>
          <Link href="/">
            <button className="text-sm bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
              ← Back to Home
            </button>
          </Link>
        </div>

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md mb-6">
            ⚠️ {error}
          </div>
        )}

        {histories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600">No saved syllabi yet.</p>
            <p className="text-gray-400 text-sm mt-2">Go to the home page and decode a syllabus to save it here.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {histories.map((item) => (
              <div key={item.id} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                <p className="text-xs text-gray-400 mb-1">
                  {formatRelativeDate(item.createdAt)}
                </p>
                <p className="text-sm text-gray-600 font-medium">Syllabus excerpt:</p>
                <p className="text-gray-700 text-sm bg-gray-50 p-2 rounded border border-gray-100 mt-1">
                  {item.syllabusText.substring(0, 200)}...
                </p>
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-600 mb-2">Tasks found:</p>
                  <div className="flex flex-wrap gap-2">
                    {JSON.parse(item.tasks).map((task, idx) => (
                      <span key={idx} className="text-xs px-3 py-1 rounded-full bg-blue-100 text-blue-700">
                        {task.title} ({task.priority})
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}