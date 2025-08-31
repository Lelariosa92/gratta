-- 🎯 SEED DATA per Testing Piattaforma Gratta e Vinci
-- Dati di test per sviluppo e demo

-- ============================================
-- SUPER ADMIN DI TEST
-- ============================================

-- Password: admin123 (hash bcrypt)
INSERT OR IGNORE INTO super_admins (email, password_hash, name, role) VALUES 
('admin@grattavinci.pro', '$2b$10$rQJ8vQc7QgWg.5H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4H4', 'Super Admin', 'super_admin');

-- ============================================
-- CLIENTI COMMERCIALI DI TEST
-- ============================================

-- Password per tutti: demo123
INSERT OR IGNORE INTO commercial_clients (
  email, password_hash, business_name, business_category, 
  address, phone, display_resolution_width, display_resolution_height,
  logo_url, primary_color, secondary_color, subscription_plan,
  subscription_start_date, subscription_end_date, created_by_admin
) VALUES 

-- Pizzeria Mario (Ristorante)
('mario@pizzeria.com', '$2b$10$demo123hash', 'Pizzeria Mario', 'Pizzeria',
 'Via Roma 123, Milano', '+39 02 1234567', 1920, 1080,
 '/static/logos/pizzeria_mario.png', '#8B0000', '#FFD700', 'premium',
 '2024-01-01', '2024-12-31', 1),

-- Salone Bellezza Laura (Parrucchiere)  
('laura@salone.com', '$2b$10$demo123hash', 'Salone Bellezza Laura', 'Parrucchiere',
 'Corso Buenos Aires 45, Milano', '+39 02 9876543', 1920, 1080,
 '/static/logos/salone_laura.png', '#000000', '#FFD700', 'premium',
 '2024-01-01', '2024-12-31', 1),

-- FitZone Gym (Palestra)
('info@fitzone.com', '$2b$10$demo123hash', 'FitZone Gym', 'Palestra',
 'Via Garibaldi 78, Milano', '+39 02 5555555', 1920, 1080,
 '/static/logos/fitzone.png', '#FF4500', '#000000', 'premium',
 '2024-01-01', '2024-12-31', 1),

-- Fashion Store (Negozio)
('shop@fashion.com', '$2b$10$demo123hash', 'Fashion Store Milano', 'Negozio',
 'Galleria Vittorio Emanuele II, Milano', '+39 02 7777777', 1280, 720,
 '/static/logos/fashion_store.png', '#4169E1', '#FFD700', 'basic',
 '2024-01-01', '2024-12-31', 1),

-- Caffè Central (Bar)
('info@caffecentral.com', '$2b$10$demo123hash', 'Caffè Central', 'Bar',
 'Piazza Duomo 12, Milano', '+39 02 8888888', 1920, 1080,
 '/static/logos/caffe_central.png', '#8B4513', '#FFD700', 'basic',
 '2024-01-01', '2024-12-31', 1);

-- ============================================
-- CAMPAGNE PROMOZIONALI DI TEST
-- ============================================

-- Campagna Pizzeria Mario
INSERT OR IGNORE INTO campaigns (
  client_id, campaign_name, campaign_description, is_active,
  start_date, end_date, landing_page_slug,
  total_qr_scans, total_games_played, total_prizes_won
) VALUES 
(1, 'Promo Pizza Settembre', 'Gratta e vinci per pizza gratis!', TRUE,
 '2024-09-01 00:00:00', '2024-09-30 23:59:59', 'pizzeria-mario-settembre',
 1247, 892, 134),

-- Campagna Salone Laura  
(2, 'Trattamenti Bellezza Ottobre', 'Vinci servizi di bellezza gratuiti!', TRUE,
 '2024-10-01 00:00:00', '2024-10-31 23:59:59', 'salone-laura-ottobre',
 856, 634, 89),

-- Campagna FitZone
(3, 'Fitness Challenge Novembre', 'Gratta e vinci ingressi palestra!', TRUE,
 '2024-11-01 00:00:00', '2024-11-30 23:59:59', 'fitzone-novembre',
 2134, 1567, 234);

-- ============================================
-- PREMI PER CAMPAGNE
-- ============================================

-- Premi Pizzeria Mario
INSERT OR IGNORE INTO campaign_prizes (campaign_id, prize_name, prize_description, prize_value, probability_percentage, max_quantity, distributed_quantity, redemption_code_prefix, expiration_days) VALUES 
(1, 'Pizza Margherita Gratis', 'Pizza Margherita omaggio valida fino al 30/09', 8.50, 15.0, 50, 23, 'PIZZA_FREE', 30),
(1, 'Sconto 20% su Ordine', 'Sconto del 20% su qualsiasi ordine', 0.0, 25.0, 100, 67, 'DISCOUNT_20', 30),
(1, 'Dolce Omaggio', 'Tiramisù o panna cotta gratis', 4.00, 30.0, 80, 44, 'DESSERT_FREE', 15),
(1, 'Riprovaci', 'Nessun premio, ritenta la fortuna!', 0.0, 30.0, 9999, 758, 'TRY_AGAIN', 0);

-- Premi Salone Laura
INSERT OR IGNORE INTO campaign_prizes (campaign_id, prize_name, prize_description, prize_value, probability_percentage, max_quantity, distributed_quantity, redemption_code_prefix, expiration_days) VALUES 
(2, 'Taglio + Piega Gratis', 'Servizio completo taglio e piega omaggio', 45.00, 5.0, 20, 8, 'HAIR_FREE', 60),
(2, 'Manicure Omaggio', 'Manicure completa gratuita', 25.00, 15.0, 40, 18, 'MANI_FREE', 45),
(2, 'Sconto 30%', 'Sconto del 30% su tutti i trattamenti', 0.0, 20.0, 60, 34, 'BEAUTY_30', 30),
(2, 'Shampoo + Piega €15', 'Shampoo e piega a prezzo speciale', 15.00, 25.0, 80, 29, 'WASH_15', 30),
(2, 'Riprovaci', 'Nessun premio questa volta', 0.0, 35.0, 9999, 545, 'TRY_AGAIN', 0);

-- Premi FitZone  
INSERT OR IGNORE INTO campaign_prizes (campaign_id, prize_name, prize_description, prize_value, probability_percentage, max_quantity, distributed_quantity, redemption_code_prefix, expiration_days) VALUES 
(3, 'Abbonamento 1 Mese Gratis', 'Un mese di palestra completamente gratis', 60.00, 3.0, 15, 7, 'GYM_MONTH', 90),
(3, '10 Ingressi Omaggio', 'Dieci ingressi singoli gratuiti', 100.00, 8.0, 30, 19, 'ENTRY_10', 60),
(3, 'Personal Training Gratis', 'Una sessione di personal training omaggio', 35.00, 12.0, 25, 12, 'PT_FREE', 45),
(3, 'Sconto 40% Abbonamento', 'Sconto del 40% su abbonamento trimestrale', 0.0, 20.0, 50, 31, 'GYM_40', 30),
(3, 'Integratori Omaggio', 'Confezione di proteine o creatina gratis', 25.00, 25.0, 100, 78, 'SUPPL_FREE', 30),
(3, 'Riprovaci', 'Non hai vinto, ma puoi riprovare!', 0.0, 32.0, 9999, 1287, 'TRY_AGAIN', 0);

-- ============================================
-- SESSIONI DI GIOCO DI TEST
-- ============================================

INSERT OR IGNORE INTO game_sessions (
  campaign_id, client_id, session_id, player_ip, user_agent,
  geo_lat, geo_lng, geo_city, geo_country,
  has_won, prize_id, prize_name, redeem_code,
  redeem_expires_at, game_started_at, game_completed_at
) VALUES 

-- Sessioni vincenti Pizzeria Mario
(1, 1, 'sess_001_win', '192.168.1.100', 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)', 
 45.4642, 9.1900, 'Milano', 'IT',
 TRUE, 1, 'Pizza Margherita Gratis', 'PIZZA_FREE_ABC123',
 '2024-09-30 23:59:59', '2024-09-15 14:30:00', '2024-09-15 14:31:15'),

(1, 1, 'sess_002_discount', '192.168.1.101', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
 45.4642, 9.1900, 'Milano', 'IT', 
 TRUE, 2, 'Sconto 20% su Ordine', 'DISCOUNT_20_XYZ789',
 '2024-09-30 23:59:59', '2024-09-16 19:45:00', '2024-09-16 19:46:30'),

-- Sessioni perdenti
(1, 1, 'sess_003_lose', '192.168.1.102', 'Mozilla/5.0 (Android 11; Mobile)',
 45.4642, 9.1900, 'Milano', 'IT',
 FALSE, 4, 'Riprovaci', NULL,
 NULL, '2024-09-17 12:15:00', '2024-09-17 12:16:45'),

-- Sessioni Salone Laura
(2, 2, 'sess_004_mani', '192.168.2.100', 'Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X)',
 45.4642, 9.1900, 'Milano', 'IT',
 TRUE, 6, 'Manicure Omaggio', 'MANI_FREE_DEF456',
 '2024-11-15 23:59:59', '2024-10-05 16:20:00', '2024-10-05 16:21:20'),

-- Sessioni FitZone
(3, 3, 'sess_005_pt', '192.168.3.100', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
 45.4642, 9.1900, 'Milano', 'IT',
 TRUE, 11, 'Personal Training Gratis', 'PT_FREE_GHI789',
 '2024-12-15 23:59:59', '2024-11-02 10:30:00', '2024-11-02 10:31:45');

-- ============================================
-- AGGIORNAMENTO CONTATORI
-- ============================================

-- Aggiorna contatori premi distribuiti (già inseriti nei dati sopra)
-- Aggiorna statistiche campagne (già inserite nei dati sopra)