-- Demo seed data for portfolio / local development
-- Passwords (bcrypt cost 12):
--   Admin123!  → super admin
--   Demo123!   → demo client, employee, agent

-- Fixed UUIDs for stable references
-- Admin:    11111111-1111-1111-1111-111111111111
-- Client:   22222222-2222-2222-2222-222222222222
-- Employee: 33333333-3333-3333-3333-333333333333
-- Agent:    44444444-4444-4444-4444-444444444444

INSERT INTO users (
    id, email, password_hash, role, first_name, last_name,
    referral_code, is_verified, managed_by, assigned_employee_id
) VALUES
(
    '11111111-1111-1111-1111-111111111111',
    'admin@cryptoplatform.com',
    '$2b$12$B4nCk3zpq0Lvwlx3cjRivOVcw3eLBeembWz13mMbOtedo.jZipjWy',
    'super_admin',
    'Super',
    'Admin',
    'REFSUPERADMIN',
    true,
    NULL,
    NULL
),
(
    '33333333-3333-3333-3333-333333333333',
    'employee@cryptotrade.demo',
    '$2b$12$BPwRoXeylSyJw9rVC5ylDejjp0PQEaS229ywLP3Bu4TAxk9tf0PT.',
    'employee',
    'Emma',
    'Broker',
    'REFEMPLOYEE01',
    true,
    NULL,
    NULL
),
(
    '44444444-4444-4444-4444-444444444444',
    'agent@cryptotrade.demo',
    '$2b$12$BPwRoXeylSyJw9rVC5ylDejjp0PQEaS229ywLP3Bu4TAxk9tf0PT.',
    'agent',
    'Alex',
    'Agent',
    'REFAGENT00001',
    true,
    NULL,
    NULL
),
(
    '22222222-2222-2222-2222-222222222222',
    'demo@cryptotrade.demo',
    '$2b$12$BPwRoXeylSyJw9rVC5ylDejjp0PQEaS229ywLP3Bu4TAxk9tf0PT.',
    'client',
    'Demo',
    'Trader',
    'REFDEMOTRADER',
    true,
    '33333333-3333-3333-3333-333333333333',
    '33333333-3333-3333-3333-333333333333'
)
ON CONFLICT (email) DO UPDATE SET
    password_hash = EXCLUDED.password_hash,
    is_verified = EXCLUDED.is_verified,
    managed_by = EXCLUDED.managed_by,
    assigned_employee_id = EXCLUDED.assigned_employee_id;

-- Wallets: demo client funded for trading; others minimal balances
INSERT INTO wallets (id, user_id, currency, balance, locked_balance) VALUES
('a1111111-1111-1111-1111-111111111101', '22222222-2222-2222-2222-222222222222', 'USD', 2500, 0),
('a1111111-1111-1111-1111-111111111102', '22222222-2222-2222-2222-222222222222', 'USDT', 15000, 500),
('a1111111-1111-1111-1111-111111111103', '22222222-2222-2222-2222-222222222222', 'BTC', 0.05, 0),
('a1111111-1111-1111-1111-111111111201', '11111111-1111-1111-1111-111111111111', 'USD', 0, 0),
('a1111111-1111-1111-1111-111111111202', '33333333-3333-3333-3333-333333333333', 'USDT', 0, 0),
('a1111111-1111-1111-1111-111111111203', '44444444-4444-4444-4444-444444444444', 'USD', 120, 0)
ON CONFLICT (user_id, currency) DO UPDATE SET
    balance = EXCLUDED.balance,
    locked_balance = EXCLUDED.locked_balance;

-- Sample completed deposit + pending withdrawal for admin CRM
INSERT INTO transactions (
    id, user_id, type, amount, currency, status, method, notes, created_at, updated_at
) VALUES
(
    'b1111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222222',
    'deposit',
    5000,
    'USD',
    'completed',
    'bank',
    'Initial demo deposit',
    NOW() - INTERVAL '14 days',
    NOW() - INTERVAL '14 days'
),
(
    'b1111111-1111-1111-1111-111111111102',
    '22222222-2222-2222-2222-222222222222',
    'withdrawal',
    750,
    'USD',
    'pending',
    'bank',
    'Demo pending withdrawal',
    NOW() - INTERVAL '1 day',
    NOW() - INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;

-- Open spot trade (margin locked in USDT wallet seed above)
INSERT INTO trades (
    id, user_id, opened_by, type, symbol, side, entry_price, quantity,
    leverage, status, margin_used, created_at
) VALUES
(
    'c1111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222222',
    '22222222-2222-2222-2222-222222222222',
    'spot',
    'BTC/USDT',
    'buy',
    95000,
    0.01,
    1,
    'open',
    500,
    NOW() - INTERVAL '2 hours'
)
ON CONFLICT (id) DO NOTHING;

-- Active investment
INSERT INTO investments (
    id, user_id, type, plan_name, amount, currency, duration,
    interest_rate, expected_return, status, start_date, end_date, auto_renew
) VALUES
(
    'd1111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222222',
    'investment',
    'Growth Plan',
    2000,
    'USD',
    '6_months',
    15,
    2300,
    'active',
    NOW() - INTERVAL '30 days',
    NOW() + INTERVAL '150 days',
    false
)
ON CONFLICT (id) DO NOTHING;

-- Chat thread with starter message
INSERT INTO chat_conversations (id, client_id, assigned_to, status, subject, last_message_at) VALUES
(
    'e1111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222222',
    '33333333-3333-3333-3333-333333333333',
    'open',
    'Help with my first trade',
    NOW() - INTERVAL '1 hour'
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO chat_messages (id, conversation_id, sender_id, sender_role, content, is_read) VALUES
(
    'f1111111-1111-1111-1111-111111111101',
    'e1111111-1111-1111-1111-111111111101',
    '22222222-2222-2222-2222-222222222222',
    'client',
    'Hi, can you help me place a BTC spot order?',
    true
),
(
    'f1111111-1111-1111-1111-111111111102',
    'e1111111-1111-1111-1111-111111111101',
    '33333333-3333-3333-3333-333333333333',
    'employee',
    'Absolutely — open Trade, pick BTC/USDT, enter size, and tap Buy.',
    false
)
ON CONFLICT (id) DO NOTHING;

-- Referral + commission for agent dashboard
INSERT INTO referrals (id, referrer_id, referee_id, status) VALUES
(
    'g1111111-1111-1111-1111-111111111101',
    '44444444-4444-4444-4444-444444444444',
    '22222222-2222-2222-2222-222222222222',
    'active'
)
ON CONFLICT (referee_id) DO NOTHING;

INSERT INTO commissions (id, agent_id, referral_id, source_type, amount, currency, status, notes) VALUES
(
    'h1111111-1111-1111-1111-111111111101',
    '44444444-4444-4444-4444-444444444444',
    'g1111111-1111-1111-1111-111111111101',
    'deposit',
    50,
    'USD',
    'approved',
    'Demo commission on client deposit'
)
ON CONFLICT (id) DO NOTHING;
