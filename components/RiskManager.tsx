'use client';

import { Trade } from '@/types';
import { useMemo } from 'react';
import { AlertTriangle, Shield, TrendingDown, TrendingUp } from 'lucide-react';

interface RiskManagerProps {
  trades: Trade[];
}

export default function RiskManager({ trades }: RiskManagerProps) {
  const openTrades = trades.filter(t => t.status === 'open');
  const closedTrades = trades.filter(t => t.status === 'closed');

  const riskMetrics = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    const todayTrades = closedTrades.filter(t => t.timestamp.split('T')[0] === today);
    const dailyPnL = todayTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekTrades = closedTrades.filter(t => new Date(t.timestamp) >= weekAgo);
    const weeklyPnL = weekTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    const monthAgo = new Date();
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    const monthTrades = closedTrades.filter(t => new Date(t.timestamp) >= monthAgo);
    const monthlyPnL = monthTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    const totalPnL = closedTrades.reduce((sum, t) => sum + (t.pnl || 0), 0);

    const wins = closedTrades.filter(t => (t.pnl || 0) > 0);
    const losses = closedTrades.filter(t => (t.pnl || 0) < 0);
    const winRate = closedTrades.length > 0 ? (wins.length / closedTrades.length) * 100 : 0;

    const totalWins = wins.reduce((sum, t) => sum + (t.pnl || 0), 0);
    const totalLosses = Math.abs(losses.reduce((sum, t) => sum + (t.pnl || 0), 0));
    const profitFactor = totalLosses > 0 ? totalWins / totalLosses : 0;

    const avgWin = wins.length > 0 ? totalWins / wins.length : 0;
    const avgLoss = losses.length > 0 ? totalLosses / losses.length : 0;

    // Calculate drawdown
    let peak = 0;
    let maxDrawdown = 0;
    let cumulative = 0;
    closedTrades.forEach(trade => {
      cumulative += trade.pnl || 0;
      if (cumulative > peak) peak = cumulative;
      const drawdown = peak - cumulative;
      if (drawdown > maxDrawdown) maxDrawdown = drawdown;
    });

    const totalExposure = openTrades.reduce((sum, t) => sum + (t.quantity * t.entryPrice), 0);

    return {
      dailyPnL,
      weeklyPnL,
      monthlyPnL,
      totalPnL,
      winRate,
      profitFactor,
      avgWin,
      avgLoss,
      maxDrawdown,
      openPositionsCount: openTrades.length,
      totalExposure,
    };
  }, [trades, openTrades, closedTrades]);

  const riskAlerts = useMemo(() => {
    const alerts: { type: 'warning' | 'danger' | 'info'; message: string }[] = [];

    if (riskMetrics.dailyPnL < -1000) {
      alerts.push({
        type: 'danger',
        message: `Daily loss of $${Math.abs(riskMetrics.dailyPnL).toFixed(2)} exceeds safe threshold. Consider stopping for today.`,
      });
    }

    if (riskMetrics.openPositionsCount > 5) {
      alerts.push({
        type: 'warning',
        message: `You have ${riskMetrics.openPositionsCount} open positions. This may increase your risk exposure.`,
      });
    }

    if (riskMetrics.totalExposure > 50000) {
      alerts.push({
        type: 'warning',
        message: `Total exposure is $${riskMetrics.totalExposure.toFixed(2)}. Monitor your risk carefully.`,
      });
    }

    if (riskMetrics.winRate < 40 && closedTrades.length > 10) {
      alerts.push({
        type: 'warning',
        message: `Win rate of ${riskMetrics.winRate.toFixed(1)}% is below recommended threshold. Review your strategy.`,
      });
    }

    if (riskMetrics.profitFactor < 1 && closedTrades.length > 10) {
      alerts.push({
        type: 'danger',
        message: `Profit factor of ${riskMetrics.profitFactor.toFixed(2)} indicates losses exceed wins. Immediate review needed.`,
      });
    }

    const recentLosses = closedTrades.slice(-5).filter(t => (t.pnl || 0) < 0);
    if (recentLosses.length >= 3) {
      alerts.push({
        type: 'warning',
        message: `You've had ${recentLosses.length} losses in your last 5 trades. Consider taking a break to reset.`,
      });
    }

    return alerts;
  }, [riskMetrics, closedTrades]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <h2 className="text-2xl font-semibold mb-6">Risk Management Dashboard</h2>

      {/* Risk Alerts */}
      {riskAlerts.length > 0 && (
        <div className="space-y-3">
          {riskAlerts.map((alert, idx) => (
            <div
              key={idx}
              className={`rounded-lg border p-4 flex items-start gap-3 ${
                alert.type === 'danger'
                  ? 'bg-red-900/20 border-red-500/50'
                  : alert.type === 'warning'
                  ? 'bg-yellow-900/20 border-yellow-500/50'
                  : 'bg-blue-900/20 border-blue-500/50'
              }`}
            >
              <AlertTriangle
                className={`w-5 h-5 mt-0.5 ${
                  alert.type === 'danger'
                    ? 'text-red-400'
                    : alert.type === 'warning'
                    ? 'text-yellow-400'
                    : 'text-blue-400'
                }`}
              />
              <p
                className={`text-sm ${
                  alert.type === 'danger'
                    ? 'text-red-300'
                    : alert.type === 'warning'
                    ? 'text-yellow-300'
                    : 'text-blue-300'
                }`}
              >
                {alert.message}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* P&L Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <RiskMetricCard
          title="Daily P&L"
          value={`$${riskMetrics.dailyPnL.toFixed(2)}`}
          color={riskMetrics.dailyPnL >= 0 ? 'green' : 'red'}
          icon={riskMetrics.dailyPnL >= 0 ? <TrendingUp /> : <TrendingDown />}
        />
        <RiskMetricCard
          title="Weekly P&L"
          value={`$${riskMetrics.weeklyPnL.toFixed(2)}`}
          color={riskMetrics.weeklyPnL >= 0 ? 'green' : 'red'}
          icon={riskMetrics.weeklyPnL >= 0 ? <TrendingUp /> : <TrendingDown />}
        />
        <RiskMetricCard
          title="Monthly P&L"
          value={`$${riskMetrics.monthlyPnL.toFixed(2)}`}
          color={riskMetrics.monthlyPnL >= 0 ? 'green' : 'red'}
          icon={riskMetrics.monthlyPnL >= 0 ? <TrendingUp /> : <TrendingDown />}
        />
        <RiskMetricCard
          title="Total P&L"
          value={`$${riskMetrics.totalPnL.toFixed(2)}`}
          color={riskMetrics.totalPnL >= 0 ? 'green' : 'red'}
          icon={riskMetrics.totalPnL >= 0 ? <TrendingUp /> : <TrendingDown />}
        />
      </div>

      {/* Risk Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <RiskMetricCard
          title="Win Rate"
          value={`${riskMetrics.winRate.toFixed(1)}%`}
          color="blue"
          icon={<Shield />}
          subtitle={`${closedTrades.length} trades`}
        />
        <RiskMetricCard
          title="Profit Factor"
          value={riskMetrics.profitFactor.toFixed(2)}
          color={riskMetrics.profitFactor >= 1.5 ? 'green' : riskMetrics.profitFactor >= 1 ? 'blue' : 'red'}
          icon={<Shield />}
        />
        <RiskMetricCard
          title="Max Drawdown"
          value={`$${riskMetrics.maxDrawdown.toFixed(2)}`}
          color="red"
          icon={<TrendingDown />}
        />
        <RiskMetricCard
          title="Avg Win"
          value={`$${riskMetrics.avgWin.toFixed(2)}`}
          color="green"
          icon={<TrendingUp />}
        />
        <RiskMetricCard
          title="Avg Loss"
          value={`$${riskMetrics.avgLoss.toFixed(2)}`}
          color="red"
          icon={<TrendingDown />}
        />
        <RiskMetricCard
          title="Open Positions"
          value={riskMetrics.openPositionsCount.toString()}
          color="purple"
          icon={<Shield />}
          subtitle={`$${riskMetrics.totalExposure.toFixed(2)} exposure`}
        />
      </div>

      {/* Open Positions Detail */}
      {openTrades.length > 0 && (
        <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
          <h3 className="text-lg font-semibold mb-4">Open Positions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Symbol</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Action</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Quantity</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Entry</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Stop Loss</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Take Profit</th>
                  <th className="text-right py-3 px-4 text-gray-400 font-medium">Risk</th>
                  <th className="text-left py-3 px-4 text-gray-400 font-medium">Strategy</th>
                </tr>
              </thead>
              <tbody>
                {openTrades.map(trade => {
                  const riskAmount = trade.stopLoss
                    ? Math.abs((trade.entryPrice - trade.stopLoss) * trade.quantity)
                    : 0;

                  return (
                    <tr key={trade.id} className="border-b border-gray-800">
                      <td className="py-3 px-4 font-semibold text-blue-400">{trade.symbol}</td>
                      <td className="py-3 px-4 text-gray-300">{trade.type}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-1 rounded text-xs ${
                            trade.action === 'buy' ? 'bg-green-900/50 text-green-300' : 'bg-red-900/50 text-red-300'
                          }`}
                        >
                          {trade.action}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right text-gray-300">{trade.quantity}</td>
                      <td className="py-3 px-4 text-right text-gray-300">${trade.entryPrice.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right text-gray-300">
                        {trade.stopLoss ? `$${trade.stopLoss.toFixed(2)}` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right text-gray-300">
                        {trade.takeProfit ? `$${trade.takeProfit.toFixed(2)}` : '-'}
                      </td>
                      <td className="py-3 px-4 text-right text-red-400">${riskAmount.toFixed(2)}</td>
                      <td className="py-3 px-4 text-gray-400 text-xs">{trade.strategy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Risk Management Guidelines */}
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Risk Management Guidelines</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-300 mb-3">Daily Limits</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Maximum daily loss: $1,000</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Maximum daily profit target: $2,000</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Maximum number of trades: 10</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>After 3 consecutive losses, take a 1-hour break</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-gray-300 mb-3">Position Sizing</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Risk no more than 1-2% per trade</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Maximum 5 open positions simultaneously</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Always use stop losses</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-blue-400">•</span>
                <span>Aim for 2:1 or better risk-reward ratio</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

interface RiskMetricCardProps {
  title: string;
  value: string;
  color: 'green' | 'red' | 'blue' | 'purple';
  icon: React.ReactNode;
  subtitle?: string;
}

function RiskMetricCard({ title, value, color, icon, subtitle }: RiskMetricCardProps) {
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
        <div className="w-5 h-5">{icon}</div>
      </div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );
}
