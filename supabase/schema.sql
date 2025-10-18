-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Traders table - main trader data
CREATE TABLE IF NOT EXISTS traders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    account_index INTEGER UNIQUE NOT NULL,
    l1_address TEXT NOT NULL,
    name TEXT DEFAULT '',
    total_asset_value DECIMAL(20, 6) NOT NULL DEFAULT 0,
    collateral DECIMAL(20, 6) NOT NULL DEFAULT 0,
    available_balance DECIMAL(20, 6) NOT NULL DEFAULT 0,
    unrealized_pnl DECIMAL(20, 6) NOT NULL DEFAULT 0,
    total_order_count INTEGER NOT NULL DEFAULT 0,
    open_positions_count INTEGER NOT NULL DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE NOT NULL,
    main_position JSONB,
    direction_bias DECIMAL(5, 2) DEFAULT 0,
    long_position_value DECIMAL(20, 6) DEFAULT 0,
    short_position_value DECIMAL(20, 6) DEFAULT 0,
    rank INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Trader history table - for tracking changes over time
CREATE TABLE IF NOT EXISTS trader_history (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    trader_id UUID REFERENCES traders(id) ON DELETE CASCADE,
    account_index INTEGER NOT NULL,
    total_asset_value DECIMAL(20, 6) NOT NULL,
    unrealized_pnl DECIMAL(20, 6) NOT NULL,
    direction_bias DECIMAL(5, 2) NOT NULL,
    open_positions_count INTEGER NOT NULL,
    snapshot_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- API calls table - for monitoring API usage and performance
CREATE TABLE IF NOT EXISTS api_calls (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    endpoint TEXT NOT NULL,
    method TEXT NOT NULL DEFAULT 'GET',
    response_status INTEGER NOT NULL,
    response_time_ms INTEGER NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Copy trades table - for tracking copy trading activity
CREATE TABLE IF NOT EXISTS copy_trades (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    copier_address TEXT NOT NULL,
    target_trader_id UUID REFERENCES traders(id) ON DELETE CASCADE,
    target_account_index INTEGER NOT NULL,
    amount_usd DECIMAL(20, 6) NOT NULL,
    leverage DECIMAL(5, 2) NOT NULL,
    auto_mirror BOOLEAN DEFAULT true,
    position_size_method TEXT DEFAULT 'proportional' CHECK (position_size_method IN ('fixed', 'percentage', 'proportional')),
    stop_loss_percent DECIMAL(5, 2),
    take_profit_percent DECIMAL(5, 2),
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'paused', 'closed')),
    start_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    end_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Simulated trades table - for tracking copy trade executions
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

-- WebSocket subscriptions table - track active connections
CREATE TABLE IF NOT EXISTS websocket_subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    account_index INTEGER NOT NULL,
    channel_type TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(account_index, channel_type)
);

-- Market data table - for storing market information
CREATE TABLE IF NOT EXISTS markets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    market_id INTEGER UNIQUE NOT NULL,
    symbol TEXT NOT NULL,
    price DECIMAL(20, 8) NOT NULL,
    price_change_24h DECIMAL(10, 6) NOT NULL DEFAULT 0,
    price_change_percent_24h DECIMAL(8, 4) NOT NULL DEFAULT 0,
    high_24h DECIMAL(20, 8) NOT NULL DEFAULT 0,
    low_24h DECIMAL(20, 8) NOT NULL DEFAULT 0,
    volume_24h DECIMAL(20, 6) NOT NULL DEFAULT 0,
    quote_volume_24h DECIMAL(20, 6) NOT NULL DEFAULT 0,
    open_interest DECIMAL(20, 6) NOT NULL DEFAULT 0,
    funding_rate DECIMAL(10, 8) NOT NULL DEFAULT 0,
    next_funding_time BIGINT,
    index_price DECIMAL(20, 8) NOT NULL DEFAULT 0,
    mark_price DECIMAL(20, 8) NOT NULL DEFAULT 0,
    trades_24h INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'active',
    taker_fee DECIMAL(8, 6) NOT NULL DEFAULT 0,
    maker_fee DECIMAL(8, 6) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_traders_account_index ON traders(account_index);
CREATE INDEX IF NOT EXISTS idx_traders_l1_address ON traders(l1_address);
CREATE INDEX IF NOT EXISTS idx_traders_total_asset_value ON traders(total_asset_value DESC);
CREATE INDEX IF NOT EXISTS idx_traders_unrealized_pnl ON traders(unrealized_pnl DESC);
CREATE INDEX IF NOT EXISTS idx_traders_updated_at ON traders(updated_at DESC);

CREATE INDEX IF NOT EXISTS idx_trader_history_account_index ON trader_history(account_index);
CREATE INDEX IF NOT EXISTS idx_trader_history_snapshot_time ON trader_history(snapshot_time DESC);

CREATE INDEX IF NOT EXISTS idx_api_calls_endpoint ON api_calls(endpoint);
CREATE INDEX IF NOT EXISTS idx_api_calls_created_at ON api_calls(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_api_calls_response_status ON api_calls(response_status);

CREATE INDEX IF NOT EXISTS idx_copy_trades_copier_address ON copy_trades(copier_address);
CREATE INDEX IF NOT EXISTS idx_copy_trades_target_account_index ON copy_trades(target_account_index);
CREATE INDEX IF NOT EXISTS idx_copy_trades_status ON copy_trades(status);

CREATE INDEX IF NOT EXISTS idx_simulated_trades_copy_trade_id ON simulated_trades(copy_trade_id);
CREATE INDEX IF NOT EXISTS idx_simulated_trades_timestamp ON simulated_trades(timestamp DESC);

CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_account_index ON websocket_subscriptions(account_index);
CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_is_active ON websocket_subscriptions(is_active);

CREATE INDEX IF NOT EXISTS idx_markets_symbol ON markets(symbol);
CREATE INDEX IF NOT EXISTS idx_markets_market_id ON markets(market_id);

-- RLS (Row Level Security) policies
ALTER TABLE traders ENABLE ROW LEVEL SECURITY;
ALTER TABLE trader_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE copy_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE simulated_trades ENABLE ROW LEVEL SECURITY;
ALTER TABLE websocket_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE markets ENABLE ROW LEVEL SECURITY;

-- Allow all operations for now (adjust based on your auth requirements)
CREATE POLICY "Allow all on traders" ON traders FOR ALL USING (true);
CREATE POLICY "Allow all on trader_history" ON trader_history FOR ALL USING (true);
CREATE POLICY "Allow all on api_calls" ON api_calls FOR ALL USING (true);
CREATE POLICY "Allow all on copy_trades" ON copy_trades FOR ALL USING (true);
CREATE POLICY "Allow all on simulated_trades" ON simulated_trades FOR ALL USING (true);
CREATE POLICY "Allow all on websocket_subscriptions" ON websocket_subscriptions FOR ALL USING (true);
CREATE POLICY "Allow all on markets" ON markets FOR ALL USING (true);

-- Functions for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at columns
CREATE TRIGGER update_traders_updated_at BEFORE UPDATE ON traders
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_copy_trades_updated_at BEFORE UPDATE ON copy_trades
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_markets_updated_at BEFORE UPDATE ON markets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Views for analytics
CREATE OR REPLACE VIEW trader_stats AS
SELECT 
    COUNT(*) as total_traders,
    COUNT(*) FILTER (WHERE unrealized_pnl > 0) as profitable_traders,
    AVG(total_asset_value) as avg_balance,
    AVG(unrealized_pnl) as avg_pnl,
    AVG(direction_bias) as avg_direction_bias,
    SUM(open_positions_count) as total_open_positions
FROM traders;

CREATE OR REPLACE VIEW api_performance AS
SELECT 
    endpoint,
    COUNT(*) as total_calls,
    AVG(response_time_ms) as avg_response_time,
    COUNT(*) FILTER (WHERE response_status >= 200 AND response_status < 300) as successful_calls,
    COUNT(*) FILTER (WHERE response_status >= 400) as failed_calls,
    (COUNT(*) FILTER (WHERE response_status >= 200 AND response_status < 300) * 100.0 / COUNT(*)) as success_rate
FROM api_calls
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY endpoint
ORDER BY total_calls DESC;