'use client';

import { useState, useRef } from 'react';
import { SignInButton, SignUpButton, UserButton, useUser } from '@clerk/nextjs';
import Sidebar from './components/Sidebar';
import Logo from '@/components/Logo';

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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const fileInputRef = useRef(null);

  const modeOptions = [
    { id: 'syllabus', label: 'Syllabus', emoji: '📋' },
    { id: 'assignment', label: 'Assignment', emoji: '✍️' },
    { id: 'lecture', label: 'Lecture', emoji: '🎓', disabled: true, tag: 'coming soon' },
  ];

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setLoading(true);
    setUploadMenuOpen(false);

    try {
      const text = await file.text();
      setInputText((prev) => (prev ? prev + '\n\n' + text : text));
    } catch (err) {
      setError('Failed to read file. Please try a text or PDF file.');
    } finally {
      setLoading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || text.length < 3) {
      setError('Message must be at least 3 characters.');
      return;
    }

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
          body: JSON.stringify({ message: text, type: mode }),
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

  const currentModeOption = modeOptions.find((opt) => opt.id === mode);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-paper">
      {/* Sidebar Component */}
      <Sidebar
        key={sidebarKey}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onSelectHistory={handleSelectConversation}
        onNewChat={handleNewChat}
      />

      <main className="flex-1 flex flex-col overflow-hidden relative transition-all duration-300">
        {/* Top Header Navigation */}
        <div className="flex justify-between items-center px-4 md:px-6 py-3 border-b border-gray-100 bg-white z-20">
          <div className="flex items-center gap-3">
            {/* Show re-open toggle button ONLY when sidebar is closed */}
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 text-gray-700 hover:text-black hover:bg-gray-100 rounded-lg focus:outline-none transition-colors"
                aria-label="Open Sidebar"
                title="Expand Sidebar"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>
            )}

            {/* Header Brand Title (Shown when sidebar is collapsed) */}
            {!isSidebarOpen && (
              <div className="flex items-center gap-2">
                <Logo className="w-5 h-5" />
                <span className="font-bold text-sm text-ink">Task Compass</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 items-center ml-auto">
            {!isSignedIn ? (
              <>
                <SignInButton mode="modal">
                  <button className="px-3 md:px-4 py-1.5 text-sm font-medium text-gray-600 hover:text-ink rounded-full">Login</button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-3 md:px-4 py-1.5 text-sm font-medium bg-brand hover:bg-brand-dark text-white rounded-full transition-colors">Sign Up</button>
                </SignUpButton>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-500 hidden sm:inline">Welcome, {user?.firstName}!</span>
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
                  <span className="absolute inset-0 flex items-center justify-center text-ink text-sm font-semibold pointer-events-none">
                    {user?.firstName?.[0]?.toUpperCase() || '?'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chat Stream View */}
        <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col items-center">
          <div className="max-w-3xl w-full space-y-4">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-400 mt-12 md:mt-20">
                <p className="font-display text-base md:text-lg text-gray-500 px-4">
                  {mode === 'syllabus'
                    ? 'Paste your syllabus below to get started.'
                    : mode === 'assignment'
                    ? 'Describe one assignment below to break it into steps.'
                    : 'Share your lecture notes to get started.'}
                </p>
              </div>
            )}

            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} w-full`}>
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] md:max-w-[80%] rounded-2xl px-4 py-3 bg-brand text-white'
                      : 'max-w-[85%] md:max-w-[80%] rounded-2xl px-4 py-3 bg-white border-l-4 border-l-brand-soft border-y border-r border-gray-100 text-ink shadow-sm'
                  }
                >
                  <p className="whitespace-pre-wrap text-sm md:text-base">{msg.content}</p>
                </div>

                {msg.role === 'assistant' && msg.tasks && msg.tasks.length > 0 && (
                  <div className="mt-1.5 ml-1 font-mono-label text-[11px] text-gray-400 flex items-center gap-1">
                    🗓️ {msg.tasks.length} task{msg.tasks.length !== 1 ? 's' : ''} updated — check your Calendar
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start w-full">
                <div className="bg-white border-l-4 border-l-brand-soft border-y border-r border-gray-100 rounded-2xl px-4 py-3 text-gray-400 text-sm">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-priority-high/10 border border-priority-high/30 text-priority-high text-sm rounded-md w-full">
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>

        {/* Floating Input Area */}
        <div 
          className={`fixed bottom-0 right-0 left-0 transition-all duration-300 bg-gradient-to-t from-paper via-paper to-transparent pt-8 pb-6 px-4 flex justify-center z-10 ${
            isSidebarOpen ? 'md:left-72' : 'md:left-0'
          }`}
        >
          <div className="max-w-3xl w-full">
            <div className="bg-white border border-gray-200 rounded-2xl p-3 md:p-4 shadow-sm">
              <div className="flex items-end gap-2">
                {/* File Upload Button & Menu */}
                <div className="relative">
                  <button
                    onClick={() => setUploadMenuOpen(!uploadMenuOpen)}
                    disabled={loading}
                    className="w-6 h-6 flex items-center justify-center text-gray-500 hover:text-brand transition-colors disabled:opacity-40 flex-shrink-0"
                    title="Upload file"
                    aria-label="Upload file"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="12" y1="5" x2="12" y2="19" />
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </button>

                  {uploadMenuOpen && (
                    <div className="absolute bottom-full mb-2 left-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-max">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full text-left px-3 py-2 flex items-center gap-2 hover:bg-brand/5 transition-colors text-xs text-ink"
                      >
                        📁 Upload from Computer
                      </button>
                    </div>
                  )}

                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileUpload}
                    accept=".txt,.pdf,.docx,.doc"
                    className="hidden"
                    aria-label="File input"
                  />
                </div>

                {/* Textarea Input */}
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={mode === 'syllabus' ? 'Paste syllabus or ask follow-up...' : mode === 'assignment' ? 'Describe assignment or ask follow-up...' : 'Share notes or ask follow-up...'}
                  className="flex-1 bg-transparent text-sm text-ink resize-none focus:outline-none placeholder-gray-400 max-h-[120px] overflow-y-auto"
                  style={{ minHeight: '28px', lineHeight: '1.4' }}
                />

                {/* Mode Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-1 px-2 py-1.5 text-xs text-ink transition-opacity hover:opacity-70"
                  >
                    {currentModeOption?.emoji}
                    <span className="hidden sm:inline">{currentModeOption?.label}</span>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>

                  {dropdownOpen && (
                    <div className="absolute bottom-full mb-2 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 min-w-max">
                      {modeOptions.map((option) => (
                        <button
                          key={option.id}
                          onClick={() => {
                            if (!option.disabled) {
                              setMode(option.id);
                              setDropdownOpen(false);
                            }
                          }}
                          disabled={option.disabled}
                          className={`w-full text-left px-3 py-2 flex items-center gap-1.5 hover:bg-brand/5 transition-colors border-b last:border-b-0 text-xs ${
                            option.disabled ? 'opacity-50 cursor-not-allowed' : ''
                          } ${mode === option.id ? 'bg-brand/10 text-brand font-medium' : 'text-ink'}`}
                        >
                          <span>{option.emoji}</span>
                          <span>{option.label}</span>
                          {option.tag && <span className="ml-auto font-mono-label text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">{option.tag}</span>}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Send Button */}
                <button
                  onClick={handleSend}
                  disabled={loading || !inputText.trim()}
                  className="w-6 h-6 flex items-center justify-center bg-brand hover:bg-brand-dark text-white rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0"
                  aria-label="Send"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="19" x2="12" y2="5" />
                    <polyline points="5 12 12 5 19 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* AI Disclaimer */}
            <p className="text-[11px] text-gray-400 text-center mt-2.5 font-mono-label">
              Task Compass is AI and can make mistakes. Please double-check responses.
            </p>
          </div>
        </div>

        {/* Scroll Padding */}
        <div className="h-40" />
      </main>
    </div>
  );
}