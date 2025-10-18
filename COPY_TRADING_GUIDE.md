# Copy Trading Feature Guide

## Overview

This guide covers the newly implemented copy trading functionality with real-time WebSocket integration for the Lighter DEX trading platform.

## Features Implemented

### ✅ Real-Time WebSocket Connection
- Connected to Lighter's WebSocket API at `wss://mainnet.zklighter.elliot.ai/stream`
- Automatic subscription to all 200 tracked traders
- Real-time position and trade updates
- Automatic reconnection with exponential backoff
- Connection status indicator in the UI

### ✅ Automated Copy Trading
- **Auto-Mirror Trades**: Automatically mirror trader positions in real-time
- **Position Size Methods**:
  - **Proportional**: Scale positions based on your capital vs trader's capital
  - **Fixed**: Fixed USD amount per position
  - **Percentage**: Percentage of your capital per position
- **Risk Management**:
  - Optional stop-loss percentage
  - Optional take-profit percentage
  - Leverage multiplier (1x - 10x)
- **Status Control**: Pause, resume, or close copy trades

### ✅ Simulated Trading Mode
- All trades are currently simulated (no real execution)
- Trades tracked in database for analysis
- PnL calculation and performance metrics
- Full trade history with timestamps
- Ready infrastructure for real trade execution (coming soon)

### ✅ Real-Time Dashboard
- Live WebSocket connection status indicator
- Auto-refreshing leaderboard (every 5 seconds)
- Active copy trades overview
- Trade history and performance analytics
- Real-time notifications for executed trades

## Database Setup

### Run Migration

Execute the migration SQL in your Supabase SQL Editor:

```bash
# The migration file is located at:
supabase/migration_copy_trading.sql
```

This creates:
- `simulated_trades` table for tracking copy trade executions
- `websocket_subscriptions` table for managing WebSocket connections
- Updates to `copy_trades` table with new configuration options
- Indexes for optimal query performance

## How to Use

### 1. Start Copy Trading

1. Navigate to the leaderboard (main page)
2. Click `[COPY]` button on any trader
3. Configure your copy trade:
   - **Amount**: Capital to allocate ($100 - $100,000)
   - **Leverage**: Multiplier (1x - 10x)
   - **Auto Mirror**: Enable/disable automatic trade mirroring
   - **Position Size Method**: Choose proportional, fixed, or percentage
   - **Stop Loss/Take Profit**: Optional risk management (%)
4. Click `./execute --confirm --simulate`

### 2. Monitor Copy Trades

Go to **Portfolio** page → **COPY_TRADES** tab to view:
- All active copy trades
- Real-time PnL
- Open positions
- Trade history
- Status (active, paused, closed)

### 3. Manage Copy Trades

From the Active Copy Trades dashboard:
- **Pause**: Temporarily stop mirroring new trades
- **Resume**: Resume mirroring after pause
- **Close**: Close all positions and stop copy trading

### 4. Trade Notifications

Real-time toast notifications appear when:
- A trader opens a new position
- A position is closed
- A position is modified

Toggle notifications on/off using `[NOTIFICATIONS: ON/OFF]` button.

## Architecture

### WebSocket Service (`lib/lighterWebSocket.ts`)
- Manages WebSocket connection to Lighter API
- Handles subscriptions to trader positions and trades
- Automatically updates trader data in Supabase
- Emits events for position and trade updates

### Copy Trade Service (`lib/copyTradeService.ts`)
- Manages active copy trade configurations
- Monitors trader positions via WebSocket
- Calculates proportional position sizes
- Executes simulated trades
- Stores all trades in database
- Calculates running PnL

### Supabase Service Extensions (`lib/supabase.ts`)
New methods added:
- `createCopyTrade()` - Create new copy trade
- `getCopyTrades()` - Get user's copy trades
- `updateCopyTradeStatus()` - Pause/resume/close
- `addSimulatedTrade()` - Record trade execution
- `getSimulatedTrades()` - Get trade history
- `getCopyTradePnL()` - Calculate total PnL
- `upsertSubscription()` - Manage WebSocket subscriptions

### Components

#### `ActiveCopyTrades.tsx`
- Displays all active copy trades
- Shows real-time PnL
- Lists recent trades
- Provides control buttons (pause/resume/close)

#### `TradeNotifications.tsx`
- Toast-style notifications for trade execution
- Configurable notification sound
- Auto-dismiss after 5 seconds

#### `TerminalCopyModal.tsx`
- Enhanced modal with auto-mirror configuration
- Position sizing options
- Risk management settings
- Simulated vs real mode toggle

#### `WebSocketProvider`
- React context for WebSocket instance
- Manages connection lifecycle
- Provides WebSocket to all components
- Auto-subscribes to tracked traders

## WebSocket Channels

The system subscribes to:
- `account_all_positions/{ACCOUNT_ID}` - Position updates
- `account_all_trades/{ACCOUNT_ID}` - Trade updates

## Data Flow

```
Lighter WebSocket → WebSocket Service → Copy Trade Service → Simulated Trades → Database
                                    ↓
                            Update UI Components
                                    ↓
                            Show Notifications
```

## Real Trade Execution (Coming Soon)

Infrastructure prepared in `lib/lighterTradeExecutor.ts` for:
- Wallet connection integration
- Transaction signing
- Using WebSocket `sendtx` to execute trades
- Transaction confirmation handling
- Error handling and retry logic
- Toggle between simulated and real mode

## Current Limitations

1. **Simulated Only**: All trades are currently simulated (no real execution)
2. **User Address**: Currently using placeholder `'user_wallet_address'` - needs wallet connection
3. **Price Data**: Unrealized PnL calculation needs current market prices
4. **Position Sizing**: Simplified calculations - may need refinement based on actual trader capital

## Next Steps

To enable real trading:
1. Integrate wallet connection (Abstract Global Wallet or similar)
2. Implement transaction signing in `lighterTradeExecutor.ts`
3. Add user approval flow for each trade
4. Implement proper error handling for failed trades
5. Add capital management and safety checks
6. Update UI to toggle between simulated and real modes

## Troubleshooting

### WebSocket Not Connecting
- Check browser console for connection errors
- Verify network access to `wss://mainnet.zklighter.elliot.ai/stream`
- Check if firewall is blocking WebSocket connections

### Copy Trades Not Executing
- Ensure WebSocket is connected (look for "LIVE WS" badge)
- Check that auto_mirror is enabled for the copy trade
- Verify trader has active positions
- Check browser console for errors

### Database Errors
- Run the migration SQL if you haven't already
- Check Supabase connection settings in `.env`
- Verify RLS policies allow your operations

## Support

For issues or questions:
1. Check browser console for detailed error messages
2. Review Supabase logs for database issues
3. Check WebSocket connection status in UI
4. Review trade history in Active Copy Trades dashboard

## Documentation References

- [Lighter WebSocket API](https://apidocs.lighter.xyz/docs/websocket-reference)
- [Lighter Python SDK Examples](https://github.com/elliottech/lighter-python)
- Project Plan: `/lighter-websocket-copy-trading.plan.md`

