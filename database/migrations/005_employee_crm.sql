-- ============================================
-- EMPLOYEE CRM SYSTEM MIGRATION
-- Run this in Supabase SQL Editor
-- ============================================

-- Drop existing tables if they exist
DROP TABLE IF EXISTS employee_activities CASCADE;
DROP TABLE IF EXISTS user_presence CASCADE;

-- Employee activity log
CREATE TABLE employee_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL,
    client_id UUID,
    action_type VARCHAR(50) NOT NULL, -- 'register_client', 'trade', 'adjust_funds', 'chat', 'call', 'email'
    action_details JSONB,
    ip_address VARCHAR(45),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User presence tracking (for online status)
CREATE TABLE user_presence (
    user_id UUID PRIMARY KEY,
    is_online BOOLEAN DEFAULT false,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    current_page VARCHAR(255),
    socket_id VARCHAR(255),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_employee_activities_employee ON employee_activities(employee_id);
CREATE INDEX idx_employee_activities_client ON employee_activities(client_id);
CREATE INDEX idx_employee_activities_type ON employee_activities(action_type);
CREATE INDEX idx_employee_activities_created ON employee_activities(created_at DESC);
CREATE INDEX idx_user_presence_online ON user_presence(is_online) WHERE is_online = true;

-- Add managed_by column to users if not exists
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'users' AND column_name = 'managed_by') THEN
        ALTER TABLE users ADD COLUMN managed_by UUID;
    END IF;
END $$;
