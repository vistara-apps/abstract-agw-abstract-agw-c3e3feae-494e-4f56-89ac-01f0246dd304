-- Copy Trading Feature Migration
-- Run this in your Supabase SQL Editor to add copy trading functionality

-- 1. Update copy_trades table with new columns
ALTER TABLE copy_trades 
  ADD COLUMN IF NOT EXISTS auto_mirror BOOLEAN DEFAULT true,
  ADD COLUMN IF NOT EXISTS position_size_method TEXT DEFAULT 'proportional' CHECK (position_size_method IN ('fixed', 'percentage', 'proportional')),
  ADD COLUMN IF NOT EXISTS stop_loss_percent DECIMAL(5, 2),
  ADD COLUMN IF NOT EXISTS take_profit_percent DECIMAL(5, 2);

-- 2. Create simulated_trades table
CREATE TABLE IF NOT EXISTS simulated_trades (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    copy_trade_id UUID REFERENCES copy_trades(id) ON DELETE CASCADE,
    trade_type TEXT NOT NULL CHECK (trade_type IN ('open', 'close', 'modify')),
    market_symbol TEXT NOT NULL,
    side TEXT NOT NULL CHECK (side IN ('LONG', 'SHORT')),
    size DECIMAL(20, 8) NOT NULL,
    entry_price DECIMAL(20, 8),
    exit_price DECIMAL(20, 8),
    pnl DECIMAL(20, 6),
    status TEXT DEFAULT 'simulated' CHECK (status IN ('simulated', 'executed', 'failed')),
    original_trader_account INTEGER NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create websocket_subscriptions table
CREATE TABLE IF NOT EXISTS websocket_subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    account_index INTEGER NOT NULL,
    channel_type TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(account_index, channel_type)
);

-- 4. Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_simulated_trades_copy_trade_id ON simulated_trades(copy_trade_id);
CREATE INDEX IF NOT EXISTS idx_simulated_trades_timestamp ON simulated_trades(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_account_index ON websocket_subscriptions(account_index);
CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_is_active ON websocket_subscriptions(is_active);

-- 5. Enable RLS on new tables
ALTER TABLE simulated_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE websocket_subscriptions ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies (adjust based on your auth requirements)
CREATE POLICY "Allow all on simulated_trades" ON simulated_trades FOR ALL USING (true);
CREATE POLICY "Allow all on websocket_subscriptions" ON websocket_subscriptions FOR ALL USING (true);

-- 7. Remove NOT NULL constraints from optional trader fields (if they exist)
ALTER TABLE traders 
  ALTER COLUMN direction_bias DROP NOT NULL,
  ALTER COLUMN long_position_value DROP NOT NULL,
  ALTER COLUMN short_position_value DROP NOT NULL;

-- 8. Update any existing NULL values to 0
UPDATE traders 
SET 
  direction_bias = COALESCE(direction_bias, 0),
  long_position_value = COALESCE(long_position_value, 0),
  short_position_value = COALESCE(short_position_value, 0)
WHERE 
  direction_bias IS NULL 
  OR long_position_value IS NULL 
  OR short_position_value IS NULL;

-- Migration complete!
-- You can now use the copy trading features

