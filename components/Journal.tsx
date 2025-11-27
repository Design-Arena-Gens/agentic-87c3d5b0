'use client';

import { useState } from 'react';
import { JournalEntry } from '@/types';
import { BookOpen, Calendar, Tag } from 'lucide-react';

interface JournalProps {
  entries: JournalEntry[];
  onAddEntry: (entry: Omit<JournalEntry, 'id'>) => void;
}

export default function Journal({ entries, onAddEntry }: JournalProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    type: 'daily_reflection' as JournalEntry['type'],
    title: '',
    content: '',
    emotionalState: 'neutral' as JournalEntry['emotionalState'],
    marketConditions: '',
    lessonsLearned: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const entry: Omit<JournalEntry, 'id'> = {
      timestamp: new Date().toISOString(),
      type: formData.type,
      title: formData.title,
      content: formData.content,
      emotionalState: formData.emotionalState,
      marketConditions: formData.marketConditions || undefined,
      lessonsLearned: formData.lessonsLearned
        ? formData.lessonsLearned.split('\n').filter(l => l.trim())
        : undefined,
    };

    onAddEntry(entry);
    setIsAdding(false);
    setFormData({
      type: 'daily_reflection',
      title: '',
      content: '',
      emotionalState: 'neutral',
      marketConditions: '',
      lessonsLearned: '',
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold">Trading Journal</h2>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
        >
          {isAdding ? 'Cancel' : 'New Entry'}
        </button>
      </div>

      {isAdding && (
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6 mb-6">
          <h3 className="text-xl font-semibold mb-4">New Journal Entry</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Entry Type *
                </label>
                <select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                >
                  <option value="trade_review">Trade Review</option>
                  <option value="daily_reflection">Daily Reflection</option>
                  <option value="strategy_note">Strategy Note</option>
                  <option value="emotional_check">Emotional Check-in</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Emotional State *
                </label>
                <select
                  name="emotionalState"
                  value={formData.emotionalState}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                >
                  <option value="confident">Confident</option>
                  <option value="anxious">Anxious</option>
                  <option value="neutral">Neutral</option>
                  <option value="euphoric">Euphoric</option>
                  <option value="fearful">Fearful</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="e.g., 'Overtrading on FOMO', 'Great discipline today'"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Content *
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="What happened? How did I feel? What did I learn?"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Market Conditions
              </label>
              <input
                type="text"
                name="marketConditions"
                value={formData.marketConditions}
                onChange={handleChange}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="e.g., 'High volatility', 'Sideways', 'Strong uptrend'"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Lessons Learned (one per line)
              </label>
              <textarea
                name="lessonsLearned"
                value={formData.lessonsLearned}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="Stay patient during low volatility&#10;Don't chase breakouts without confirmation&#10;Trust my stop losses"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Save Entry
            </button>
          </form>
        </div>
      )}

      {/* Journal Entries List */}
      <div className="space-y-4">
        {entries.length === 0 ? (
          <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-12 text-center">
            <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">No journal entries yet</h3>
            <p className="text-gray-500">
              Start documenting your trading journey to build self-awareness and improve your performance.
            </p>
          </div>
        ) : (
          entries.slice().reverse().map(entry => (
            <div key={entry.id} className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-200">{entry.title}</h3>
                  <div className="flex gap-3 mt-2 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(entry.timestamp).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Tag className="w-4 h-4" />
                      {entry.type.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    entry.emotionalState === 'confident' ? 'bg-green-900/50 text-green-300' :
                    entry.emotionalState === 'anxious' ? 'bg-yellow-900/50 text-yellow-300' :
                    entry.emotionalState === 'neutral' ? 'bg-gray-700 text-gray-300' :
                    entry.emotionalState === 'euphoric' ? 'bg-purple-900/50 text-purple-300' :
                    'bg-red-900/50 text-red-300'
                  }`}>
                    {entry.emotionalState}
                  </span>
                </div>
              </div>

              <div className="prose prose-invert max-w-none">
                <p className="text-gray-300 whitespace-pre-wrap">{entry.content}</p>
              </div>

              {entry.marketConditions && (
                <div className="mt-4 p-3 bg-gray-800/50 rounded-lg">
                  <span className="text-sm font-medium text-gray-400">Market Conditions: </span>
                  <span className="text-sm text-gray-300">{entry.marketConditions}</span>
                </div>
              )}

              {entry.lessonsLearned && entry.lessonsLearned.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-400 mb-2">Lessons Learned:</h4>
                  <ul className="space-y-1">
                    {entry.lessonsLearned.map((lesson, idx) => (
                      <li key={idx} className="text-sm text-gray-300 flex items-start gap-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span>{lesson}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
