'use client';

import { useState } from 'react';
import { Trade, Strategy } from '@/types';

interface TradeEntryProps {
  onAddTrade: (trade: Omit<Trade, 'id'>) => void;
  strategies: Strategy[];
}

export default function TradeEntry({ onAddTrade, strategies }: TradeEntryProps) {
  const [formData, setFormData] = useState({
    symbol: '',
    type: 'shares' as Trade['type'],
    action: 'buy' as Trade['action'],
    quantity: '',
    entryPrice: '',
    stopLoss: '',
    takeProfit: '',
    broker: 'IBKR' as Trade['broker'],
    strategy: strategies[0]?.name || '',
    emotionalState: 'neutral' as Trade['emotionalState'],
    preTradeNotes: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const trade: Omit<Trade, 'id'> = {
      timestamp: new Date().toISOString(),
      symbol: formData.symbol.toUpperCase(),
      type: formData.type,
      action: formData.action,
      quantity: parseFloat(formData.quantity),
      entryPrice: parseFloat(formData.entryPrice),
      stopLoss: formData.stopLoss ? parseFloat(formData.stopLoss) : undefined,
      takeProfit: formData.takeProfit ? parseFloat(formData.takeProfit) : undefined,
      broker: formData.broker,
      strategy: formData.strategy,
      status: 'open',
      emotionalState: formData.emotionalState,
      preTradeNotes: formData.preTradeNotes || undefined,
    };

    onAddTrade(trade);

    // Reset form
    setFormData({
      symbol: '',
      type: 'shares',
      action: 'buy',
      quantity: '',
      entryPrice: '',
      stopLoss: '',
      takeProfit: '',
      broker: 'IBKR',
      strategy: strategies[0]?.name || '',
      emotionalState: 'neutral',
      preTradeNotes: '',
    });

    alert('Trade entered successfully!');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-gray-900/50 rounded-lg border border-gray-800 p-8">
        <h2 className="text-2xl font-semibold mb-6">Enter New Trade</h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Trade Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Symbol *
              </label>
              <input
                type="text"
                name="symbol"
                value={formData.symbol}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="AAPL, SPY, etc."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Type *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              >
                <option value="shares">Shares</option>
                <option value="options">Options</option>
                <option value="cfds">CFDs</option>
                <option value="futures">Futures</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Action *
              </label>
              <select
                name="action"
                value={formData.action}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              >
                <option value="buy">Buy</option>
                <option value="sell">Sell</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Quantity *
              </label>
              <input
                type="number"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                required
                step="0.01"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="100"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Entry Price *
              </label>
              <input
                type="number"
                name="entryPrice"
                value={formData.entryPrice}
                onChange={handleChange}
                required
                step="0.01"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="150.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Stop Loss
              </label>
              <input
                type="number"
                name="stopLoss"
                value={formData.stopLoss}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="145.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Take Profit
              </label>
              <input
                type="number"
                name="takeProfit"
                value={formData.takeProfit}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
                placeholder="160.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Broker *
              </label>
              <select
                name="broker"
                value={formData.broker}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              >
                <option value="IBKR">IBKR</option>
                <option value="Netwealth">Netwealth</option>
                <option value="MetaTrader">MetaTrader</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Strategy *
              </label>
              <select
                name="strategy"
                value={formData.strategy}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              >
                {strategies.map(strategy => (
                  <option key={strategy.id} value={strategy.name}>
                    {strategy.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Emotional State
              </label>
              <select
                name="emotionalState"
                value={formData.emotionalState}
                onChange={handleChange}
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

          {/* Pre-Trade Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Pre-Trade Notes
            </label>
            <textarea
              name="preTradeNotes"
              value={formData.preTradeNotes}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-white"
              placeholder="Why am I taking this trade? What is my thesis? What are the key levels?"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Enter Trade
            </button>
            <button
              type="button"
              onClick={() => setFormData({
                symbol: '',
                type: 'shares',
                action: 'buy',
                quantity: '',
                entryPrice: '',
                stopLoss: '',
                takeProfit: '',
                broker: 'IBKR',
                strategy: strategies[0]?.name || '',
                emotionalState: 'neutral',
                preTradeNotes: '',
              })}
              className="px-6 py-3 bg-gray-700 hover:bg-gray-600 text-white font-semibold rounded-lg transition-colors"
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Risk Calculator */}
      <div className="mt-6 bg-gray-900/50 rounded-lg border border-gray-800 p-6">
        <h3 className="text-lg font-semibold mb-4">Risk Calculator</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div className="bg-gray-800/50 rounded-lg p-4">
            <span className="text-gray-400">Position Size</span>
            <p className="text-xl font-semibold mt-1">
              ${formData.quantity && formData.entryPrice
                ? (parseFloat(formData.quantity) * parseFloat(formData.entryPrice)).toFixed(2)
                : '0.00'}
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <span className="text-gray-400">Risk Amount</span>
            <p className="text-xl font-semibold mt-1 text-red-400">
              ${formData.quantity && formData.entryPrice && formData.stopLoss
                ? Math.abs((parseFloat(formData.entryPrice) - parseFloat(formData.stopLoss)) * parseFloat(formData.quantity)).toFixed(2)
                : '0.00'}
            </p>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4">
            <span className="text-gray-400">Potential Profit</span>
            <p className="text-xl font-semibold mt-1 text-green-400">
              ${formData.quantity && formData.entryPrice && formData.takeProfit
                ? Math.abs((parseFloat(formData.takeProfit) - parseFloat(formData.entryPrice)) * parseFloat(formData.quantity)).toFixed(2)
                : '0.00'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
