'use client';

import { useState, useEffect } from 'react';
import { getLighterWebSocket, type TradeUpdate } from '@/lib/lighterWebSocket';
import { getCopyTradeService } from '@/lib/copyTradeService';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

interface Notification {
  id: string;
  type: 'success' | 'error';
  title: string;
  message: string;
  timestamp: Date;
}

export function TradeNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    if (!enabled) return;

    const ws = getLighterWebSocket();

    // Listen for trade updates
    const unsubscribe = ws.onTradeUpdate((update: TradeUpdate) => {
      handleTradeUpdate(update);
    });

    return () => {
      unsubscribe();
    };
  }, [enabled]);

  const handleTradeUpdate = (update: TradeUpdate) => {
    const copyTradeService = getCopyTradeService();
    const activeTrades = copyTradeService.getActiveCopyTrades();

    // Check if any active copy trades are tracking this trader
    const channel = update.channel;
    const accountMatch = channel.match(/account_all_trades:(\d+)/);
    if (!accountMatch) return;

    const accountIndex = parseInt(accountMatch[1]);
    const relevantTrades = activeTrades.filter(
      ct => ct.target_account_index === accountIndex && ct.status === 'active'
    );

    if (relevantTrades.length === 0) return;

    // Process trades
    Object.entries(update.trades).forEach(([marketIndex, trades]) => {
      trades.forEach(trade => {
        const notification: Notification = {
          id: `${trade.trade_id}-${Date.now()}`,
          type: 'success',
          title: `Trade Mirrored: ${trade.type.toUpperCase()}`,
          message: `${trade.size} @ $${parseFloat(trade.price).toFixed(2)} | Trader #${accountIndex}`,
          timestamp: new Date(trade.timestamp * 1000)
        };

        addNotification(notification);
      });
    });
  };

  const addNotification = (notification: Notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 5)); // Keep only last 5

    // Auto-remove after 5 seconds
    setTimeout(() => {
      removeNotification(notification.id);
    }, 5000);

    // Play notification sound (optional)
    if (enabled) {
      playNotificationSound();
    }
  };

  const removeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const playNotificationSound = () => {
    // Simple notification sound using Web Audio API
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.value = 800;
      oscillator.type = 'sine';

      gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);
    } catch (error) {
      // Silently fail if audio doesn't work
    }
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 w-96">
      {/* Notification Toggle */}
      <div className="flex justify-end mb-2">
        <button
          onClick={() => setEnabled(!enabled)}
          className="text-xs text-[var(--text-secondary)] hover:text-[var(--green-primary)] transition-colors"
        >
          {enabled ? '[NOTIFICATIONS: ON]' : '[NOTIFICATIONS: OFF]'}
        </button>
      </div>

      {/* Notifications */}
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className="terminal-card animate-slide-in-right"
          style={{
            animation: 'slideInRight 0.3s ease-out'
          }}
        >
          <div className="terminal-body">
            <div className="flex items-start space-x-3">
              {notification.type === 'success' ? (
                <CheckCircleIcon className="w-5 h-5 text-[var(--green-primary)] flex-shrink-0 mt-0.5" />
              ) : (
                <XCircleIcon className="w-5 h-5 text-[var(--red-primary)] flex-shrink-0 mt-0.5" />
              )}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold text-[var(--text-primary)] mb-1">
                  {notification.title}
                </div>
                <div className="text-xs text-[var(--text-secondary)]">
                  {notification.message}
                </div>
                <div className="text-xs text-[var(--text-tertiary)] mt-1">
                  {notification.timestamp.toLocaleTimeString()}
                </div>
              </div>
              <button
                onClick={() => removeNotification(notification.id)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              >
                <XCircleIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      ))}

      <style jsx>{`
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        .animate-slide-in-right {
          animation: slideInRight 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}

