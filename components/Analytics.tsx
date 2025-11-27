'use client';

import { Trade, Strategy } from '@/types';
import { useMemo } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AnalyticsProps {
  trades: Trade[];
  strategies: Strategy[];
}

export default function Analytics({ trades, strategies }: AnalyticsProps) {
  const closedTrades = trades.filter(t => t.status === 'closed');

  const performanceByStrategy = useMemo(() => {
    const strategyStats: Record<string, { trades: number; totalPnL: number; wins: number; losses: number }> = {};

    closedTrades.forEach(trade => {
      if (!strategyStats[trade.strategy]) {
        strategyStats[trade.strategy] = { trades: 0, totalPnL: 0, wins: 0, losses: 0 };
      }
      strategyStats[trade.strategy].trades++;
      strategyStats[trade.strategy].totalPnL += trade.pnl || 0;
      if ((trade.pnl || 0) > 0) {
        strategyStats[trade.strategy].wins++;
      } else if ((trade.pnl || 0) < 0) {
        strategyStats[trade.strategy].losses++;
      }
    });

    return Object.entries(strategyStats).map(([name, stats]) => ({
      name,
      pnl: parseFloat(stats.totalPnL.toFixed(2)),
      trades: stats.trades,
      winRate: stats.trades > 0 ? ((stats.wins / stats.trades) * 100).toFixed(1) : 0,
    }));
  }, [closedTrades]);

  const performanceOverTime = useMemo(() => {
    const sortedTrades = [...closedTrades].sort((a, b) =>
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );

    let cumulative = 0;
    return sortedTrades.map(trade => {
      cumulative += trade.pnl || 0;
      return {
        date: new Date(trade.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        pnl: parseFloat(cumulative.toFixed(2)),
        trade: trade.symbol,
      };
    });
  }, [closedTrades]);

  const assetTypeDistribution = useMemo(() => {
    const distribution: Record<string, number> = {};
    closedTrades.forEach(trade => {
      distribution[trade.type] = (distribution[trade.type] || 0) + 1;
    });

    return Object.entries(distribution).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      value: count,
    }));
  }, [closedTrades]);

  const emotionalStateAnalysis = useMemo(() => {
    const stateStats: Record<string, { trades: number; totalPnL: number }> = {};

    closedTrades.forEach(trade => {
      const state = trade.emotionalState || 'unknown';
      if (!stateStats[state]) {
        stateStats[state] = { trades: 0, totalPnL: 0 };
      }
      stateStats[state].trades++;
      stateStats[state].totalPnL += trade.pnl || 0;
    });

    return Object.entries(stateStats).map(([state, stats]) => ({
      state: state.charAt(0).toUpperCase() + state.slice(1),
      avgPnL: parseFloat((stats.totalPnL / stats.trades).toFixed(2)),
      trades: stats.trades,
    }));
  }, [closedTrades]);

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#6366f1'];

  if (closedTrades.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-12 text-center">
          <h3 className="text-xl font-semibold text-gray-400 mb-2">No closed trades yet</h3>
          <p className="text-gray-500">
            Analytics will appear once you have closed trades to analyze.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h2 className="text-2xl font-semibold mb-6">Performance Analytics</h2>

      {/* Cumulative P&L */}
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Cumulative P&L Over Time</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={performanceOverTime}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="date" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#f3f4f6' }}
            />
            <Line type="monotone" dataKey="pnl" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Strategy Performance */}
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Performance by Strategy</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={performanceByStrategy}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9ca3af" />
            <YAxis stroke="#9ca3af" />
            <Tooltip
              contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
              labelStyle={{ color: '#f3f4f6' }}
            />
            <Legend />
            <Bar dataKey="pnl" fill="#3b82f6" name="Total P&L" />
          </BarChart>
        </ResponsiveContainer>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {performanceByStrategy.map(strategy => (
            <div key={strategy.name} className="bg-gray-800/50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-200">{strategy.name}</h4>
              <p className="text-sm text-gray-400">Trades: {strategy.trades}</p>
              <p className="text-sm text-gray-400">Win Rate: {strategy.winRate}%</p>
              <p className={`text-lg font-semibold ${strategy.pnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                ${strategy.pnl}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Asset Type Distribution */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4">Trading by Asset Type</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={assetTypeDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {assetTypeDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Emotional State Analysis */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4">Performance by Emotional State</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={emotionalStateAnalysis}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="state" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{ backgroundColor: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }}
                labelStyle={{ color: '#f3f4f6' }}
              />
              <Bar dataKey="avgPnL" fill="#8b5cf6" name="Avg P&L" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Key Insights */}
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
        <div className="space-y-3 text-sm">
          {performanceByStrategy.length > 0 && (
            <>
              <div className="flex items-start gap-3 p-3 bg-blue-900/20 rounded-lg border border-blue-500/30">
                <span className="text-blue-400 font-semibold">💡</span>
                <p className="text-gray-300">
                  Your best performing strategy is <strong>{performanceByStrategy.sort((a, b) => b.pnl - a.pnl)[0].name}</strong> with a total P&L of ${performanceByStrategy.sort((a, b) => b.pnl - a.pnl)[0].pnl}.
                </p>
              </div>
              {emotionalStateAnalysis.length > 0 && (
                <div className="flex items-start gap-3 p-3 bg-purple-900/20 rounded-lg border border-purple-500/30">
                  <span className="text-purple-400 font-semibold">🧠</span>
                  <p className="text-gray-300">
                    You perform best when feeling <strong>{emotionalStateAnalysis.sort((a, b) => b.avgPnL - a.avgPnL)[0].state.toLowerCase()}</strong> (avg P&L: ${emotionalStateAnalysis.sort((a, b) => b.avgPnL - a.avgPnL)[0].avgPnL}).
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
