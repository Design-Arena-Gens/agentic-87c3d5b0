'use client';

import { Trade, JournalEntry, Strategy } from '@/types';
import { TrendingUp, TrendingDown, AlertTriangle, Activity, DollarSign, Percent } from 'lucide-react';
import { useMemo } from 'react';

interface DashboardProps {
  trades: Trade[];
  journalEntries: JournalEntry[];
  strategies: Strategy[];
}

export default function Dashboard({ trades, journalEntries, strategies }: DashboardProps) {
  const metrics = useMemo(() => {
    const closedTrades = trades.filter(t => t.status === 'closed');
    const openTrades = trades.filter(t => t.status === 'open');

    const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);
    const wins = closedTrades.filter(t => (t.pnl || 0) > 0).length;
    const losses = closedTrades.filter(t => (t.pnl || 0) < 0).length;
    const winRate = closedTrades.length > 0 ? (wins / closedTrades.length) * 100 : 0;

    const avgWin = wins > 0
      ? closedTrades.filter(t => (t.pnl || 0) > 0).reduce((sum, t) => sum + (t.pnl || 0), 0) / wins
      : 0;
    const avgLoss = losses > 0
      ? Math.abs(closedTrades.filter(t => (t.pnl || 0) < 0).reduce((sum, t) => sum + (t.pnl || 0), 0) / losses)
      : 0;

    const profitFactor = avgLoss > 0 ? avgWin / avgLoss : 0;

    const today = new Date().toISOString().split('T')[0];
    const todayTrades = closedTrades.filter(t => t.timestamp.split('T')[0] === today);
    const dailyPnL = todayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    return {
      totalPnL,
      dailyPnL,
      winRate,
      totalTrades: closedTrades.length,
      openPositions: openTrades.length,
      profitFactor,
      avgWin,
      avgLoss,
    };
  }, [trades]);

  const recentTrades = trades.slice(-5).reverse();
  const recentJournals = journalEntries.slice(-3).reverse();

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total P&L"
          value={`$${metrics.totalPnL.toFixed(2)}`}
          icon={<DollarSign className="w-5 h-5" />}
          trend={metrics.totalPnL >= 0 ? 'up' : 'down'}
          color={metrics.totalPnL >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          title="Daily P&L"
          value={`$${metrics.dailyPnL.toFixed(2)}`}
          icon={<TrendingUp className="w-5 h-5" />}
          trend={metrics.dailyPnL >= 0 ? 'up' : 'down'}
          color={metrics.dailyPnL >= 0 ? 'green' : 'red'}
        />
        <MetricCard
          title="Win Rate"
          value={`${metrics.winRate.toFixed(1)}%`}
          icon={<Percent className="w-5 h-5" />}
          subtitle={`${metrics.totalTrades} trades`}
          color="blue"
        />
        <MetricCard
          title="Open Positions"
          value={metrics.openPositions.toString()}
          icon={<Activity className="w-5 h-5" />}
          subtitle={`${metrics.totalTrades} closed`}
          color="purple"
        />
      </div>

      {/* Warnings & Alerts */}
      {metrics.dailyPnL < -1000 && (
        <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-300">Daily Loss Threshold</h3>
            <p className="text-sm text-red-400/80">
              You've exceeded your daily loss limit. Consider taking a break and reviewing your trades.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Trades */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Trades</h2>
          <div className="space-y-3">
            {recentTrades.length === 0 ? (
              <p className="text-gray-500 text-sm">No trades yet. Start by entering your first trade.</p>
            ) : (
              recentTrades.map(trade => (
                <div key={trade.id} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-semibold text-blue-400">{trade.symbol}</span>
                      <span className="text-xs text-gray-500 ml-2">{trade.strategy}</span>
                    </div>
                    <span className={`text-sm font-semibold ${
                      (trade.pnl || 0) >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {trade.pnl !== undefined ? `$${trade.pnl.toFixed(2)}` : 'Open'}
                    </span>
                  </div>
                  <div className="flex gap-4 text-xs text-gray-400">
                    <span>{trade.type}</span>
                    <span>{trade.action}</span>
                    <span>{trade.quantity} units</span>
                    <span className={`px-2 py-0.5 rounded ${
                      trade.status === 'open' ? 'bg-blue-900/50 text-blue-300' :
                      trade.status === 'closed' ? 'bg-gray-700 text-gray-300' :
                      'bg-red-900/50 text-red-300'
                    }`}>
                      {trade.status}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Journal Entries */}
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
          <h2 className="text-xl font-semibold mb-4">Recent Journal Entries</h2>
          <div className="space-y-3">
            {recentJournals.length === 0 ? (
              <p className="text-gray-500 text-sm">No journal entries yet. Start documenting your trading journey.</p>
            ) : (
              recentJournals.map(entry => (
                <div key={entry.id} className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-200">{entry.title}</h3>
                    <span className="text-xs text-gray-500">
                      {new Date(entry.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-400 line-clamp-2">{entry.content}</p>
                  <div className="mt-2 flex gap-2">
                    <span className="text-xs px-2 py-1 rounded bg-purple-900/50 text-purple-300">
                      {entry.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300">
                      {entry.emotionalState}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Active Strategies */}
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h2 className="text-xl font-semibold mb-4">Active Strategies</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {strategies.filter(s => s.active).map(strategy => (
            <div key={strategy.id} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <h3 className="font-semibold text-gray-200 mb-2">{strategy.name}</h3>
              <p className="text-sm text-gray-400">Timeframe: {strategy.timeframe}</p>
              {strategy.winRate && (
                <p className="text-sm text-gray-400">Win Rate: {strategy.winRate.toFixed(1)}%</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend?: 'up' | 'down';
  subtitle?: string;
  color: 'green' | 'red' | 'blue' | 'purple';
}

function MetricCard({ title, value, icon, trend, subtitle, color }: MetricCardProps) {
  const colorClasses = {
    green: 'bg-green-900/20 border-green-500/50 text-green-400',
    red: 'bg-red-900/20 border-red-500/50 text-red-400',
    blue: 'bg-blue-900/20 border-blue-500/50 text-blue-400',
    purple: 'bg-purple-900/20 border-purple-500/50 text-purple-400',
  };

  return (
    <div className={`rounded-lg border p-6 ${colorClasses[color]}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-gray-400">{title}</span>
        {icon}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-2xl font-bold">{value}</span>
        {trend && (
          trend === 'up' ?
            <TrendingUp className="w-4 h-4" /> :
            <TrendingDown className="w-4 h-4" />
        )}
      </div>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}
