-- ============================================
-- INVESTMENTS SYSTEM MIGRATION
-- Run this in Supabase SQL Editor
-- ============================================

-- Update investments table with additional columns
-- (The base table was created in schema.sql, this adds missing fields)

-- First, check if the new columns exist, if not add them
DO $$ 
BEGIN
    -- Add plan_name if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'plan_name') THEN
        ALTER TABLE investments ADD COLUMN plan_name VARCHAR(100);
    END IF;

    -- Add currency if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'currency') THEN
        ALTER TABLE investments ADD COLUMN currency VARCHAR(10) DEFAULT 'USD';
    END IF;

    -- Add interest_rate if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'interest_rate') THEN
        ALTER TABLE investments ADD COLUMN interest_rate DECIMAL(5, 2);
    END IF;

    -- Add payout_date if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'payout_date') THEN
        ALTER TABLE investments ADD COLUMN payout_date TIMESTAMP WITH TIME ZONE;
    END IF;

    -- Add auto_renew if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'auto_renew') THEN
        ALTER TABLE investments ADD COLUMN auto_renew BOOLEAN DEFAULT FALSE;
    END IF;

    -- Add updated_at if not exists
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'investments' AND column_name = 'updated_at') THEN
        ALTER TABLE investments ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();
    END IF;
END $$;

-- Create indexes for investments
CREATE INDEX IF NOT EXISTS idx_investments_user_id ON investments(user_id);
CREATE INDEX IF NOT EXISTS idx_investments_status ON investments(status);
CREATE INDEX IF NOT EXISTS idx_investments_type ON investments(type);
CREATE INDEX IF NOT EXISTS idx_investments_end_date ON investments(end_date);
