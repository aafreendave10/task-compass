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
  const [mode, setMode] = useState('syllabus'); // 'syllabus' | 'assignment'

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
      <main className="flex-1 flex flex-col overflow-hidden bg-gray-50">
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 bg-white">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">📚 Task Compass</h1>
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

        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-4">
            {chatMessages.length === 0 && (
              <div className="text-center text-gray-400 mt-20">
                <div className="inline-flex gap-1 bg-white border border-gray-200 rounded-full p-1 mb-6">
                  <button
                    onClick={() => setMode('syllabus')}
                    className={`px-4 py-1.5 rounded-full text-sm ${mode === 'syllabus' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                  >
                    📋 Syllabus
                  </button>
                  <button
                    onClick={() => setMode('assignment')}
                    className={`px-4 py-1.5 rounded-full text-sm ${mode === 'assignment' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                  >
                    ✍️ Assignment
                  </button>
                  <button
                    disabled
                    title="Coming soon"
                    className="px-4 py-1.5 rounded-full text-sm text-gray-300 cursor-not-allowed flex items-center gap-1"
                  >
                    🎓 Lecture <span className="text-[10px] bg-gray-100 text-gray-400 px-1.5 py-0.5 rounded-full">soon</span>
                  </button>
                </div>
                <p className="text-lg">
                  {mode === 'syllabus'
                    ? 'Paste your syllabus below to get started.'
                    : 'Describe one assignment below to break it into steps.'}
                </p>
              </div>
            )}

            {chatMessages.map((msg, i) => (
              <div key={i} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200 text-gray-800'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>

                {msg.role === 'assistant' && msg.tasks && msg.tasks.length > 0 && (
                  <div className="mt-1 text-xs text-gray-500 flex items-center gap-1">
                    🗓️ {msg.tasks.length} task{msg.tasks.length !== 1 ? 's' : ''} updated — check your Calendar
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 rounded-2xl px-4 py-3 text-gray-400">
                  Thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
                ⚠️ {error}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-gray-200 bg-white px-4 py-4">
          <div className="max-w-3xl mx-auto flex gap-2">
            <textarea
              rows="2"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder={mode === 'syllabus' ? 'Paste your syllabus, or ask a follow-up...' : 'Describe the assignment, or ask a follow-up...'}
              className="flex-1 border border-gray-300 rounded-md p-3 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 resize-none"
            />
            <button
              onClick={handleSend}
              disabled={loading || !inputText.trim()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 rounded-md transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}