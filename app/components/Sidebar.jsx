'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';

export default function Sidebar({ onSelectHistory, onNewChat }) {
  const { isSignedIn } = useUser();
  const [conversationsList, setConversationsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  useEffect(() => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    const fetchConversations = async () => {
      try {
        const response = await fetch('/api/conversations');
        const data = await response.json();
        if (response.ok) {
          setConversationsList(data.conversations || []);
        } else {
          setError(data.error || 'Failed to load conversations');
        }
      } catch (err) {
        setError('Network error');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
  }, [isSignedIn]);

  const startRename = (item) => {
    setRenamingId(item.id);
    setRenameValue(item.title || '');
  };

  const cancelRename = () => {
    setRenamingId(null);
    setRenameValue('');
  };

  const saveRename = async (id) => {
    if (!renameValue.trim()) {
      cancelRename();
      return;
    }
    try {
      const response = await fetch('/api/conversations', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, title: renameValue.trim() }),
      });
      if (response.ok) {
        setConversationsList((prev) =>
          prev.map((c) => (c.id === id ? { ...c, title: renameValue.trim() } : c))
        );
      }
    } catch (err) {
      console.error('Rename failed:', err);
    } finally {
      cancelRename();
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm("Delete this conversation? This can't be undone.");
    if (!confirmed) return;

    try {
      const response = await fetch('/api/conversations', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (response.ok) {
        setConversationsList((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  if (!isSignedIn) {
    return (
      <div className="w-72 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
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

  if (loading) {
    return (
      <div className="w-72 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-800">📚 Task Compass</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-500">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-72 bg-gray-50 border-r border-gray-200 h-screen p-4 flex flex-col">
      <div className="mb-6">
        <Link href="/">
          <h2 className="text-lg font-bold text-gray-800 hover:text-blue-600 cursor-pointer">
            📚 Task Compass
          </h2>
        </Link>
      </div>

      <div className="mb-6 space-y-1">
        <Link href="/calendar">
          <div className="flex items-center gap-2 text-sm text-gray-700 hover:bg-blue-50 rounded-md px-3 py-2 cursor-pointer">
            🗓️ Calendar
          </div>
        </Link>
        <div className="flex items-center gap-2 text-sm text-gray-300 px-3 py-2 cursor-not-allowed" title="Coming soon">
          🎓 Lecture
          <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full ml-auto">soon</span>
        </div>
      </div>

      <p className="text-xs text-gray-400 mb-2 px-1">Your conversations</p>

      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 p-2 rounded-md mb-4">
            ⚠️ {error}
          </div>
        )}

        {conversationsList.length === 0 ? (
          <div className="text-sm text-gray-500 text-center mt-8">
            No conversations yet.
            <br />
            <span className="text-xs">Paste a syllabus to start one.</span>
          </div>
        ) : (
          <div className="space-y-2">
            {conversationsList.map((item) => {
              const isRenaming = renamingId === item.id;

              return (
                <div
                  key={item.id}
                  className="group relative w-full text-left p-3 rounded-lg hover:bg-blue-50 transition-colors border border-transparent hover:border-blue-200"
                >
                  {isRenaming ? (
                    <div className="flex gap-1">
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') saveRename(item.id);
                          if (e.key === 'Escape') cancelRename();
                        }}
                        autoFocus
                        className="flex-1 text-sm border border-blue-300 rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                      <button onClick={() => saveRename(item.id)} className="text-xs text-green-600 hover:text-green-700 px-1" title="Save">✓</button>
                      <button onClick={cancelRename} className="text-xs text-gray-400 hover:text-gray-600 px-1" title="Cancel">✕</button>
                    </div>
                  ) : (
                    <>
                      <button onClick={() => onSelectHistory(item)} className="w-full text-left">
                        <div className="text-sm font-medium text-gray-800 truncate pr-10">
                          {item.title || 'Untitled conversation'}
                        </div>
                        <div className="text-xs text-gray-400 mt-1 capitalize">{item.type}</div>
                        <div className="text-xs text-gray-400 mt-1">
                          {new Date(item.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                      </button>

                      <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                        <button onClick={() => startRename(item)} className="text-xs text-gray-400 hover:text-blue-600 p-1" title="Rename">✏️</button>
                        <button onClick={() => handleDelete(item.id)} className="text-xs text-gray-400 hover:text-red-600 p-1" title="Delete">🗑️</button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-200">
        <button
          onClick={onNewChat}
          className="w-full text-sm bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-md transition"
        >
          ➕ New Chat
        </button>
      </div>
    </div>
  );
}