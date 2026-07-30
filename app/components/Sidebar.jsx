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
      <div className="w-72 bg-white border-r border-gray-100 h-screen p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="font-display text-lg font-bold text-ink">📚 Task Compass</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400 text-center">
            Sign in to save and view your history.
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="w-72 bg-white border-r border-gray-100 h-screen p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="font-display text-lg font-bold text-ink">📚 Task Compass</h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-sm text-gray-400">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-72 bg-white border-r border-gray-100 h-screen p-4 flex flex-col">
      <div className="mb-6">
        <Link href="/">
          <h2 className="font-display text-lg font-bold text-ink hover:text-brand cursor-pointer">
            📚 Task Compass
          </h2>
        </Link>
      </div>

      <div className="mb-6 space-y-1">
        <Link href="/calendar">
          <div className="flex items-center gap-2 text-sm text-gray-700 hover:bg-brand/10 hover:text-brand rounded-full px-3 py-2 cursor-pointer transition-colors">
            🗓️ Calendar
          </div>
        </Link>
        <div className="flex items-center gap-2 text-sm text-gray-300 px-3 py-2 cursor-not-allowed rounded-full" title="Coming soon">
          🎓 Lecture
          <span className="text-[10px] font-mono-label bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full ml-auto">soon</span>
        </div>
      </div>

      <p className="font-mono-label text-[11px] tracking-wide uppercase text-gray-400 mb-2 px-1">Your conversations</p>

      <div className="flex-1 overflow-y-auto">
        {error && (
          <div className="text-sm text-priority-high bg-priority-high/10 p-2 rounded-md mb-4">
            ⚠️ {error}
          </div>
        )}

        {conversationsList.length === 0 ? (
          <div className="text-sm text-gray-400 text-center mt-8">
            No conversations yet.
            <br />
            <span className="text-xs">Paste a syllabus to start one.</span>
          </div>
        ) : (
          <div className="space-y-1">
            {conversationsList.map((item) => {
              const isRenaming = renamingId === item.id;

              return (
                <div
                  key={item.id}
                  className="group relative w-full text-left p-3 rounded-xl hover:bg-brand/5 transition-colors border border-transparent hover:border-brand/20"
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
                        className="flex-1 text-sm border border-brand/40 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-brand"
                      />
                      <button onClick={() => saveRename(item.id)} className="text-xs text-priority-low hover:opacity-70 px-1" title="Save">✓</button>
                      <button onClick={cancelRename} className="text-xs text-gray-400 hover:text-gray-600 px-1" title="Cancel">✕</button>
                    </div>
                  ) : (
                    <>
                      <button onClick={() => onSelectHistory(item)} className="w-full text-left">
                        <div className="text-sm font-medium text-ink truncate pr-10">
                          {item.title || 'Untitled conversation'}
                        </div>
                        <div className="font-mono-label text-[10px] uppercase tracking-wide text-brand/70 mt-1">{item.type}</div>
                        <div className="font-mono-label text-[10px] text-gray-400 mt-1">
                          {new Date(item.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </div>
                      </button>

                      <div className="absolute top-2 right-2 hidden group-hover:flex gap-1">
                        <button onClick={() => startRename(item)} className="text-xs text-gray-400 hover:text-brand p-1" title="Rename">✏️</button>
                        <button onClick={() => handleDelete(item.id)} className="text-xs text-gray-400 hover:text-priority-high p-1" title="Delete">🗑️</button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={onNewChat}
          className="w-full text-sm font-medium bg-brand hover:bg-brand-dark text-white py-2.5 rounded-full transition-colors"
        >
          ➕ New Chat
        </button>
      </div>
    </div>
  );
}