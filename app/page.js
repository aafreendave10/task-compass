'use client';

import { useState } from 'react';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import Sidebar from './components/Sidebar';

export default function Home() {
  const { isSignedIn, user } = useUser();
  const [conversationId, setConversationId] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sidebarKey, setSidebarKey] = useState(0);
  const [mode, setMode] = useState('syllabus');

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;

    setError('');
    setLoading(true);

    setChatMessages((prev) => [...prev, { role: 'user', content: text }]);
    setInputText('');

    try {
      let response, data;

      if (!conversationId) {
        response = await fetch('/api/conversations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text, type: mode }),
        });
        data = await response.json();

        if (response.ok) {
          setConversationId(data.conversationId);
          setSidebarKey((prev) => prev + 1);
        }
      } else {
        response = await fetch(`/api/conversations/${conversationId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: text }),
        });
        data = await response.json();
      }

      if (response.ok) {
        setChatMessages((prev) => [...prev, { role: 'assistant', content: data.reply, tasks: data.tasks }]);
        setTasks(data.tasks || []);
      } else {
        setError(data.error || 'Something went wrong.');
      }
    } catch (err) {
      setError('Network error. Check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setConversationId(null);
    setChatMessages([]);
    setTasks([]);
    setInputText('');
    setError('');
    setMode('syllabus');
  };

  const handleSelectConversation = async (conversation) => {
    setError('');
    setLoading(true);
    try {
      const response = await fetch(`/api/conversations/${conversation.id}/messages`);
      const data = await response.json();
      if (response.ok) {
        setConversationId(conversation.id);
        setChatMessages(
          data.messages.map((m) => ({
            role: m.role,
            content: m.content,
            tasks: m.tasks ? JSON.parse(m.tasks) : undefined,
          }))
        );
        const lastAssistantMessage = [...data.messages].reverse().find((m) => m.role === 'assistant');
        setTasks(lastAssistantMessage?.tasks ? JSON.parse(lastAssistantMessage.tasks) : []);
      } else {
        setError(data.error || 'Failed to load conversation.');
      }
    } catch (err) {
      setError('Network error loading conversation.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen w-full">
      <Sidebar key={sidebarKey} onSelectHistory={handleSelectConversation} onNewChat={handleNewChat} />
      <main className="flex-1 flex flex-col overflow-hidden bg-paper">
        <div className="flex justify-end items-center px-6 py-3 border-b border-gray-100 bg-white">
          <div className="flex gap-3 items-center">
            {!isSignedIn ? (
              <>
                <SignInButton mode="modal">
                  <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-ink rounded-full">Login</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-4 py-2 text-sm font-medium bg-brand hover:bg-brand-dark text-white rounded-full transition-colors">Sign Up</button>
                </SignUpButton>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500">Welcome, {user?.firstName}!</span>
                <div className="relative inline-flex" style={{ width: 32, height: 32 }}>
                  <UserButton
                    afterSignOutUrl="/"
                    appearance={{
                      elements: {
                        userButtonAvatarBox: '!w-8 !h-8 !bg-white !border !border-gray-200',
                        userButtonAvatarImage: 'hidden',
                        userPreviewAvatarBox: '!w-8 !h-8 !bg-white !border !border-gray-200',
                        userPreviewAvatarImage: 'hidden',
                      },
                    }}
                  />
                  <span
                    className="absolute inset-0 flex items-center justify-center text-ink text-sm font-semibold pointer-events-none"
                  >
                    {user?.firstName?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-400 mt-20">
                <div className="inline-flex gap-1 bg-white border border-gray-200 rounded-full p-1 mb-6">
                  <button
                    onClick={() => setMode('syllabus')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${mode === 'syllabus' ? 'bg-brand text-white' : 'text-gray-500'}`}
                  >
                    📋 Syllabus
                  </button>
                  <button
                    onClick={() => setMode('assignment')}
                    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${mode === 'assignment' ? 'bg-brand text-white' : 'text-gray-500'}`}
                  >
                    ✍️ Assignment
                  </button>
                  <button
                    disabled
                    title="Coming soon"
                    className="px-4 py-1.5 rounded-full text-sm text-gray-300 cursor-not-allowed flex items-center gap-1"
                  >
                    🎓 Lecture <span className="font-mono-label text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full">soon</span>
                  </button>
                </div>
                <p className="font-display text-lg text-gray-500">
                  {mode === 'syllabus'
                    ? 'Paste your syllabus below to get started.'
                    : 'Describe one assignment below to break it into steps.'}
                </p>
              </div>
            )}

            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[80%] rounded-2xl px-4 py-3 bg-brand text-white'
                      : 'max-w-[80%] rounded-2xl px-4 py-3 bg-white border-l-4 border-l-highlight border-y border-r border-gray-100 text-ink shadow-sm'
                  }
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {msg.role === 'assistant' && msg.tasks && msg.tasks.length > 0 && (
                  <div className="mt-1.5 ml-1 font-mono-label text-[11px] text-gray-400 flex items-center gap-1">
                    🗓️ {msg.tasks.length} task{msg.tasks.length !== 1 ? 's' : ''} updated — check your Calendar
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border-l-4 border-l-highlight border-y border-r border-gray-100 rounded-2xl px-4 py-3 text-gray-400">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-priority-high/10 border border-priority-high/30 text-priority-high rounded-md">
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100 bg-white px-4 py-3">
          <div className="max-w-3xl mx-auto relative">
            <textarea
              rows="1"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={mode === 'syllabus' ? 'Paste your syllabus, or ask a follow-up...' : 'Describe the assignment, or ask a follow-up...'}
              className="w-full border border-brand/40 ring-2 ring-brand/20 rounded-2xl py-2.5 pl-4 pr-12 text-ink resize-none focus:ring-2 focus:ring-brand/40 focus:border-brand focus:outline-none"
            />
            <button
              onClick={handleSend}
              disabled={loading || !inputText.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-brand hover:bg-brand-dark text-white rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="19" x2="12" y2="5" />
                <polyline points="5 12 12 5 19 12" />
              </svg>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}