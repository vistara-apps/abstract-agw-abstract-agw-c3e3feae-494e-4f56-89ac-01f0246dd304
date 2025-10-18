-- Quick fix for websocket_subscriptions table
-- Run this in your Supabase SQL Editor NOW

-- 1. Drop the existing table if it has data issues
DROP TABLE IF EXISTS websocket_subscriptions CASCADE;

-- 2. Recreate with proper unique constraint
CREATE TABLE websocket_subscriptions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    account_index INTEGER NOT NULL,
    channel_type TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    last_update TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(account_index, channel_type)
);

-- 3. Recreate indexes
CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_account_index ON websocket_subscriptions(account_index);
CREATE INDEX IF NOT EXISTS idx_websocket_subscriptions_is_active ON websocket_subscriptions(is_active);

-- 4. Re-enable RLS
ALTER TABLE websocket_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on websocket_subscriptions" ON websocket_subscriptions FOR ALL USING (true);

