# How Zaara Trade Copy Trading Works

## 🎯 Overview

Zaara Trade connects to Lighter DEX via WebSocket to track 200+ traders in real-time and allows users to automatically copy their trades with simulated execution.

---

## 📊 How It Works

### 1. **Initial Setup (Happens Once on App Load)**

```
User Opens App
    ↓
WebSocketProvider Initializes
    ↓
Connects to wss://mainnet.zklighter.elliot.ai/stream
    ↓
Loads 200 Traders from Supabase Database
    ↓
Subscribes in Batches (10 traders/second over 20 seconds)
    ↓
WebSocket Now Listening for Real-Time Updates ✅
```

**Console Output:**
```
[WebSocketProvider] Loading 200 traders for real-time tracking
[WebSocketProvider] Subscribed to batch 1/20
[WebSocketProvider] Subscribed to batch 2/20
...
[WebSocketProvider] Subscribed to batch 20/20
[WebSocketProvider] Subscribed to 200 traders
```

### 2. **Real-Time Data Flow**

```
Lighter DEX → WebSocket Message → lighterWebSocket.ts → Updates Database → UI Updates
```

**What Updates Automatically:**
- ✅ Trader positions (when they open/close/modify trades)
- ✅ Trader PnL changes
- ✅ Direction bias (long/short preference)
- ✅ Total asset values

**What Does NOT Auto-Refresh:**
- ❌ Entire page (bad UX - we fixed this!)
- ❌ Only updates when WebSocket sends new data

### 3. **Copy Trading Flow**

#### Step 1: User Clicks [COPY] on a Trader
```
Click [COPY] Button
    ↓
TerminalCopyModal Opens
    ↓
User Configures:
  - Amount: $1,000
  - Leverage: 2x
  - Auto Mirror: ON
  - Position Size: Proportional
  - Stop Loss: 10%
  - Take Profit: 50%
    ↓
Click ./execute --confirm --simulate
```

#### Step 2: Copy Trade Created
```
copyTradeService.createCopyTrade()
    ↓
Saves to Database (copy_trades table)
    ↓
Subscribes to Trader's WebSocket Channel (if not already)
    ↓
Starts Monitoring Trader Positions
```

#### Step 3: Trader Opens Position
```
Trader Opens: LONG 0.5 BTC @ $40,000
    ↓
WebSocket Receives: Position Update
    ↓
copyTradeService.syncPositions()
    ↓
Calculates Your Position Size:
  - Trader has $10,000 capital
  - You allocated $1,000 (10%)
  - Your position: 0.05 BTC (10% of trader's)
    ↓
Simulates Trade:
  - Type: OPEN
  - Side: LONG
  - Symbol: BTC
  - Size: 0.05
  - Entry Price: $40,000
    ↓
Saves to simulated_trades table
    ↓
Shows Notification: "Trade Mirrored: LONG BTC"
```

#### Step 4: Trader Closes Position
```
Trader Closes: LONG 0.5 BTC @ $42,000
    ↓
WebSocket Receives: Position Update (size = 0)
    ↓
copyTradeService.syncPositions()
    ↓
Calculates PnL:
  - Entry: $40,000
  - Exit: $42,000
  - Profit: $2,000 per BTC
  - Your position: 0.05 BTC
  - Your PnL: +$100 (0.05 * $2,000)
    ↓
Simulates Trade:
  - Type: CLOSE
  - PnL: +$100
    ↓
Updates Database
    ↓
Shows Notification: "Position Closed: +$100"
```

---

## 🧪 How to Test

### Test 1: WebSocket Connection
1. Open app in browser
2. Open Console (F12)
3. Look for:
   ```
   [LighterWS] Connected
   [WebSocketProvider] Loading 200 traders...
   [WebSocketProvider] Subscribed to batch 1/20
   ```
4. Check UI for "LIVE WS" green badge (top right)

### Test 2: View WebSocket Messages
1. Open Chrome DevTools → Network Tab
2. Filter by "WS" (WebSocket)
3. Click on the WebSocket connection
4. Go to "Messages" tab
5. You'll see real-time messages like:
   ```json
   {
     "channel": "account_all_positions:7684",
     "positions": {
       "2": {
         "market_id": 2,
         "symbol": "SOL",
         "position": "1.5",
         "unrealized_pnl": "45.23"
       }
     },
     "type": "update/account_all_positions"
   }
   ```

### Test 3: Copy Trading (Simulated)
1. Go to main page (leaderboard)
2. Click [COPY] on any trader
3. Configure settings:
   - Amount: $1,000
   - Leverage: 2x
   - Auto Mirror: ON
4. Click Execute
5. Go to Portfolio → COPY_TRADES tab
6. You should see your active copy trade
7. Wait for trader to make a trade (or manually trigger via DB update)

### Test 4: Simulate a Trade Manually
Run this in Supabase SQL Editor to trigger a position update:
```sql
-- Update a trader's position to simulate a trade
UPDATE traders 
SET 
  unrealized_pnl = unrealized_pnl + 100,
  open_positions_count = open_positions_count + 1,
  last_updated = NOW()
WHERE account_index = 7684;
```

---

## 🚀 Deploy to 100 Users

### Option 1: Vercel (Recommended)
```bash
# 1. Push to GitHub
git add .
git commit -m "Add copy trading feature"
git push origin main

# 2. Deploy to Vercel
npm install -g vercel
vercel

# 3. Add environment variables in Vercel dashboard:
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# 4. Share the URL
https://zaara-trade.vercel.app
```

### Option 2: Self-Hosted
```bash
# 1. Build the app
npm run build

# 2. Start production server
npm run start

# 3. Use ngrok to expose to internet
npx ngrok http 3000

# 4. Share the ngrok URL
https://abc123.ngrok.io
```

### For 100 Users:
- Vercel Free Plan: Up to 100 GB bandwidth/month (should be enough)
- WebSocket connections: Lighter handles this (no cost to you)
- Supabase Free Plan: 500 MB database (should be fine)

---

## 📈 Data Visualization

### Current UI:
1. **Leaderboard** (Main Page)
   - Shows 200 traders
   - Real-time updates via WebSocket
   - Sort by: Balance, PnL, Open Positions
   - **Click on any row** to see full trader details
   - Click [COPY] to start copying

2. **Trader Detail Modal** (Click any trader)
   - ✅ Full trader profile (balance, PnL, direction bias)
   - ✅ Real-time positions from WebSocket
   - ✅ All open positions with full details:
     - Position size
     - Entry price
     - Current value
     - Unrealized PnL
     - Liquidation price
     - Margin mode (cross/isolated)
     - Open orders count
   - ✅ Copy button to start copying this trader
   - ✅ Updates in real-time as trader trades

3. **Copy Trades Dashboard** (Portfolio Page)
   - Active copy trades
   - Real-time PnL
   - Trade history (last 10 trades)
   - Pause/Resume/Close controls

4. **Notifications** (Top Right)
   - Toast alerts when trades execute
   - Shows trader, symbol, side, price
   - Sound notification (optional)

---

## 🐛 Common Issues

### WebSocket Not Connecting
- Check Console for errors
- Verify Supabase credentials in `.env`
- Try refreshing the page

### Copy Trade Not Executing
- Ensure "Auto Mirror" is ON
- Check that trader has positions
- Look for trade notifications
- Check Portfolio → Copy Trades for status

### Database Errors
- Run migration: `supabase/migration_copy_trading.sql`
- Check Supabase dashboard for errors

---

## 📊 What Data We Get from WebSocket

### Position Updates:
```typescript
{
  channel: "account_all_positions:7684",
  account: 7684,
  positions: {
    "2": {  // Market ID
      market_id: 2,
      symbol: "SOL",
      position: "1.5",  // Size
      avg_entry_price: "95.50",
      position_value: "143.25",
      unrealized_pnl: "12.50",
      liquidation_price: "85.20",
      side: 1  // 1 = LONG, -1 = SHORT
    }
  },
  type: "update/account_all_positions"
}
```

### Trade Updates:
```typescript
{
  channel: "account_all_trades:7684",
  trades: {
    "2": [{  // Market ID
      trade_id: 12345,
      market_id: 2,
      size: "0.5",
      price: "95.50",
      side: "buy",
      timestamp: 1703001234
    }]
  },
  type: "update/account_all_trades"
}
```

---

## 🎮 Next Steps

1. **Test WebSocket** - Open app, check console
2. **Create Copy Trade** - Try copying a trader
3. **Monitor Dashboard** - Watch Portfolio page
4. **Deploy** - Share with users

Need me to create the **Trader Detail Page** to show all this data beautifully? 🚀

