'use client';

import { useState, useEffect } from 'react';
import Dashboard from '@/components/Dashboard';
import TradeEntry from '@/components/TradeEntry';
import Journal from '@/components/Journal';
import Analytics from '@/components/Analytics';
import RiskManager from '@/components/RiskManager';
import { Trade, JournalEntry, Strategy } from '@/types';

export default function Home() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [trades, setTrades] = useState<Trade[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([
    { id: '1', name: 'Momentum Scalping', timeframe: '5min', active: true },
    { id: '2', name: 'Swing Trading', timeframe: '4h', active: true },
    { id: '3', name: 'Options Flow', timeframe: '1h', active: true },
  ]);

  useEffect(() => {
    const savedTrades = localStorage.getItem('tms_trades');
    const savedJournals = localStorage.getItem('tms_journals');
    const savedStrategies = localStorage.getItem('tms_strategies');

    if (savedTrades) setTrades(JSON.parse(savedTrades));
    if (savedJournals) setJournalEntries(JSON.parse(savedJournals));
    if (savedStrategies) setStrategies(JSON.parse(savedStrategies));
  }, []);

  useEffect(() => {
    localStorage.setItem('tms_trades', JSON.stringify(trades));
  }, [trades]);

  useEffect(() => {
    localStorage.setItem('tms_journals', JSON.stringify(journalEntries));
  }, [journalEntries]);

  useEffect(() => {
    localStorage.setItem('tms_strategies', JSON.stringify(strategies));
  }, [strategies]);

  const addTrade = (trade: Omit<Trade, 'id'>) => {
    const newTrade = {
      ...trade,
      id: Date.now().toString(),
    };
    setTrades([...trades, newTrade]);
  };

  const addJournalEntry = (entry: Omit<JournalEntry, 'id'>) => {
    const newEntry = {
      ...entry,
      id: Date.now().toString(),
    };
    setJournalEntries([...journalEntries, newEntry]);
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <header className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              Trading Management System
            </h1>
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('trade')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'trade'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Enter Trade
              </button>
              <button
                onClick={() => setActiveTab('journal')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'journal'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Journal
              </button>
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'analytics'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Analytics
              </button>
              <button
                onClick={() => setActiveTab('risk')}
                className={`px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'risk'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                }`}
              >
                Risk Manager
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {activeTab === 'dashboard' && <Dashboard trades={trades} journalEntries={journalEntries} strategies={strategies} />}
        {activeTab === 'trade' && <TradeEntry onAddTrade={addTrade} strategies={strategies} />}
        {activeTab === 'journal' && <Journal entries={journalEntries} onAddEntry={addJournalEntry} />}
        {activeTab === 'analytics' && <Analytics trades={trades} strategies={strategies} />}
        {activeTab === 'risk' && <RiskManager trades={trades} />}
      </main>
    </div>
  );
}
