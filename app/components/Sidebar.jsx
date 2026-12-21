'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Sidebar({ onSelectHistory, onNewChat, isOpen, onClose }) {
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

  const typeBadge = (type) => {
    if (type === 'assignment') return { letter: 'A', label: 'Assignment' };
    return { letter: 'S', label: 'Syllabus' };
  };

  const sidebarContent = (
    <div className="flex flex-col h-full p-4">
      {/* Sidebar Header with Toggle Icon on the Far Right */}
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="w-6 h-6 flex-shrink-0" />
          <span className="font-display text-lg font-bold text-ink hover:text-brand cursor-pointer">
            Task Compass
          </span>
        </Link>

        {/* Sidebar Toggle Button on the very right */}
        <button
          onClick={onClose}
          className="p-1.5 text-gray-500 hover:text-ink hover:bg-gray-100 rounded-lg focus:outline-none transition-colors"
          aria-label="Collapse Sidebar"
          title="Collapse Sidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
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
        {!isSignedIn ? (
          <p className="text-sm text-gray-400 text-center mt-8">Sign in to save and view your history.</p>
        ) : loading ? (
          <p className="text-sm text-gray-400 text-center mt-8">Loading...</p>
        ) : error ? (
          <div className="text-sm text-priority-high bg-priority-high/10 p-2 rounded-md mb-4">
            ⚠️ {error}
          </div>
        ) : conversationsList.length === 0 ? (
          <div className="text-sm text-gray-400 text-center mt-8">
            No conversations yet.
            <br />
            <span className="text-xs">Paste a syllabus to start one.</span>
          </div>
        ) : (
          <div className="space-y-0.5">
            {conversationsList.map((item) => {
              const isRenaming = renamingId === item.id;
              const badge = typeBadge(item.type);

              return (
                <div
                  key={item.id}
                  className="group relative w-full flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-brand/5 transition-colors"
                >
                  {isRenaming ? (
                    <div className="flex gap-1 w-full">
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
                      <span
                        title={badge.label}
                        className="flex-shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-brand/10 text-brand font-mono-label text-[10px] font-medium"
                      >
                        {badge.letter}
                      </span>
                      <button 
                        onClick={() => onSelectHistory(item)} 
                        className="flex-1 text-left truncate text-sm text-ink"
                      >
                        {item.title || 'Untitled conversation'}
                      </button>

                      <div className="hidden group-hover:flex gap-1 flex-shrink-0">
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

  return (
    <>
      {/* Mobile Dark Overlay Backdrop */}
      {isOpen && (
        <div 
          onClick={onClose} 
          className="fixed inset-0 bg-black/40 z-40 md:hidden transition-opacity" 
        />
      )}

      {/* Collapsible Sidebar Drawer */}
      <aside 
        className={`
          fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-gray-100 transition-all duration-300 ease-in-out h-screen
          ${isOpen ? 'translate-x-0 shadow-xl md:shadow-none md:relative' : '-translate-x-full md:-ml-72'}
        `}
      >
        {sidebarContent}
      </aside>
    </>
  );
}