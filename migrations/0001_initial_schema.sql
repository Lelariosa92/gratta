-- 🚀 Piattaforma SaaS "Gratta e Vinci Commerciale" B2B2C
-- Schema Database Multi-Tenant per Cloudflare D1

-- ============================================
-- TABELLE AUTENTICAZIONE E UTENTI
-- ============================================

-- Super Admin (gestione piattaforma)
CREATE TABLE IF NOT EXISTS super_admins (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  role TEXT DEFAULT 'super_admin',
  permissions TEXT DEFAULT 'manage_clients,view_analytics,billing',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME,
  is_active BOOLEAN DEFAULT TRUE
);

-- Clienti Commerciali (Business Users)
CREATE TABLE IF NOT EXISTS commercial_clients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  
  -- Informazioni Business
  business_name TEXT NOT NULL,
  business_category TEXT NOT NULL, -- ristorante, parrucchiere, palestra, etc.
  address TEXT,
  phone TEXT,
  website TEXT,
  
  -- Configurazioni Tecniche
  display_resolution_width INTEGER DEFAULT 1920,
  display_resolution_height INTEGER DEFAULT 1080,
  display_aspect_ratio TEXT DEFAULT '16:9',
  
  -- Logo e Branding
  logo_url TEXT,
  logo_format TEXT DEFAULT 'PNG',
  primary_color TEXT DEFAULT '#000000',
  secondary_color TEXT DEFAULT '#FFD700',
  
  -- Subscription e Limiti
  subscription_plan TEXT DEFAULT 'basic', -- basic, premium, enterprise
  subscription_start_date DATE,
  subscription_end_date DATE,
  max_campaigns INTEGER DEFAULT 5,
  max_prizes_per_campaign INTEGER DEFAULT 100,
  max_video_generations_per_month INTEGER DEFAULT 10,
  
  -- Metadata
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME,
  is_active BOOLEAN DEFAULT TRUE,
  created_by_admin INTEGER,
  
  FOREIGN KEY (created_by_admin) REFERENCES super_admins(id)
);

-- ============================================
-- TABELLE CAMPAGNE E PREMI
-- ============================================

-- Campagne Promozionali
CREATE TABLE IF NOT EXISTS campaigns (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_id INTEGER NOT NULL,
  
  -- Informazioni Campagna
  campaign_name TEXT NOT NULL,
  campaign_description TEXT,
  is_active BOOLEAN DEFAULT FALSE,
  
  -- Validità Temporale
  start_date DATETIME NOT NULL,
  end_date DATETIME NOT NULL,
  timezone TEXT DEFAULT 'Europe/Rome',
  
  -- Assets Generati
  video_url TEXT,
  video_resolution TEXT,
  qr_code_url TEXT,
  printable_pdf_url TEXT,
  landing_page_slug TEXT UNIQUE,
  
  -- Analytics
  total_qr_scans INTEGER DEFAULT 0,
  total_games_played INTEGER DEFAULT 0,
  total_prizes_won INTEGER DEFAULT 0,
  conversion_rate REAL DEFAULT 0.0,
  
  -- Metadata
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (client_id) REFERENCES commercial_clients(id)
);

-- Premi Configurabili per Campagna
CREATE TABLE IF NOT EXISTS campaign_prizes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  
  -- Configurazione Premio
  prize_name TEXT NOT NULL,
  prize_description TEXT NOT NULL,
  prize_value REAL DEFAULT 0.0, -- valore in euro
  
  -- Probabilità e Limiti
  probability_percentage REAL NOT NULL, -- 0.0 a 100.0
  max_quantity INTEGER NOT NULL,
  distributed_quantity INTEGER DEFAULT 0,
  
  -- Configurazioni Riscatto
  redemption_code_prefix TEXT,
  expiration_days INTEGER DEFAULT 30,
  redemption_instructions TEXT,
  
  -- Metadata
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE,
  
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- ============================================
-- TABELLE GAME ENGINE E SESSIONI
-- ============================================

-- Sessioni di Gioco
CREATE TABLE IF NOT EXISTS game_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  client_id INTEGER NOT NULL,
  
  -- Identificazione Giocatore
  session_id TEXT UNIQUE NOT NULL,
  player_ip TEXT NOT NULL,
  user_agent TEXT,
  device_fingerprint TEXT,
  
  -- Geolocalizzazione
  geo_lat REAL,
  geo_lng REAL,
  geo_city TEXT,
  geo_country TEXT DEFAULT 'IT',
  
  -- Risultato Gioco
  has_won BOOLEAN DEFAULT FALSE,
  prize_id INTEGER,
  prize_name TEXT,
  redeem_code TEXT UNIQUE,
  redeem_expires_at DATETIME,
  is_redeemed BOOLEAN DEFAULT FALSE,
  redeemed_at DATETIME,
  
  -- Anti-Frode
  ip_daily_count INTEGER DEFAULT 1,
  device_daily_count INTEGER DEFAULT 1,
  is_suspicious BOOLEAN DEFAULT FALSE,
  blocked_reason TEXT,
  
  -- Timing
  game_started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  game_completed_at DATETIME,
  
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
  FOREIGN KEY (client_id) REFERENCES commercial_clients(id),
  FOREIGN KEY (prize_id) REFERENCES campaign_prizes(id)
);

-- ============================================
-- TABELLE TEMPLATE E CONFIGURAZIONI
-- ============================================

-- Template Video per Categoria Business
CREATE TABLE IF NOT EXISTS business_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT UNIQUE NOT NULL, -- ristorante, parrucchiere, palestra, etc.
  
  -- Design System
  primary_color TEXT NOT NULL,
  secondary_color TEXT NOT NULL,
  accent_color TEXT DEFAULT '#FFFFFF',
  primary_font TEXT NOT NULL,
  secondary_font TEXT DEFAULT 'Inter',
  
  -- Assets e Animazioni
  background_video_url TEXT,
  animation_style TEXT, -- food_sparkle, scissors_golden, energy_burst, etc.
  icon_pack TEXT, -- elementi grafici specifici categoria
  soundtrack_url TEXT,
  
  -- Configurazioni
  default_duration_seconds INTEGER DEFAULT 20,
  recommended_resolution TEXT DEFAULT '1920x1080',
  
  -- Metadata
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  is_active BOOLEAN DEFAULT TRUE
);

-- Configurazioni Sistema
CREATE TABLE IF NOT EXISTS system_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  description TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_by INTEGER
);

-- ============================================
-- INDICI PER PERFORMANCE
-- ============================================

-- Indici Clienti e Campagne
CREATE INDEX IF NOT EXISTS idx_commercial_clients_email ON commercial_clients(email);
CREATE INDEX IF NOT EXISTS idx_commercial_clients_active ON commercial_clients(is_active);
CREATE INDEX IF NOT EXISTS idx_commercial_clients_category ON commercial_clients(business_category);

CREATE INDEX IF NOT EXISTS idx_campaigns_client ON campaigns(client_id);
CREATE INDEX IF NOT EXISTS idx_campaigns_active ON campaigns(is_active);
CREATE INDEX IF NOT EXISTS idx_campaigns_dates ON campaigns(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_campaigns_slug ON campaigns(landing_page_slug);

-- Indici Game Sessions (critici per performance)
CREATE INDEX IF NOT EXISTS idx_game_sessions_campaign ON game_sessions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_ip ON game_sessions(player_ip);
CREATE INDEX IF NOT EXISTS idx_game_sessions_device ON game_sessions(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_game_sessions_date ON game_sessions(game_started_at);
CREATE INDEX IF NOT EXISTS idx_game_sessions_redeem ON game_sessions(redeem_code);

-- Indici Premi
CREATE INDEX IF NOT EXISTS idx_campaign_prizes_campaign ON campaign_prizes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_campaign_prizes_active ON campaign_prizes(is_active);

-- ============================================
-- DATI DI SEED INIZIALI
-- ============================================

-- Template Business Categories
INSERT OR IGNORE INTO business_templates (category, primary_color, secondary_color, primary_font, secondary_font, animation_style, icon_pack) VALUES
('Ristorante', '#8B0000', '#FFD700', 'Playfair Display', 'Inter', 'food_sparkle_entrance', 'fork_knife_icons'),
('Pizzeria', '#8B0000', '#FFD700', 'Playfair Display', 'Inter', 'pizza_slice_rotate', 'pizza_chef_icons'),
('Parrucchiere', '#000000', '#FFD700', 'Cormorant Garamond', 'Inter', 'scissors_golden_sparkle', 'scissors_mirror_icons'),
('Estetica', '#FFB6C1', '#FFD700', 'Cormorant Garamond', 'Inter', 'luxury_shine_effect', 'sparkles_beauty_icons'),
('Palestra', '#FF4500', '#000000', 'Oswald', 'Inter', 'energy_burst_entrance', 'dumbbell_lightning_icons'),
('Fitness', '#FF4500', '#000000', 'Oswald', 'Inter', 'muscle_flex_animation', 'fitness_equipment_icons'),
('Negozio', '#4169E1', '#FFD700', 'Montserrat', 'Inter', 'shopping_bag_bounce', 'shopping_retail_icons'),
('Retail', '#4169E1', '#FFD700', 'Montserrat', 'Inter', 'gift_box_unwrap', 'price_tag_icons'),
('Bar', '#8B4513', '#FFD700', 'Bebas Neue', 'Inter', 'beer_mug_foam_rise', 'drinks_bar_icons'),
('Pub', '#8B4513', '#FFD700', 'Bebas Neue', 'Inter', 'bottle_cap_pop', 'cocktail_pub_icons'),
('Farmacia', '#00CED1', '#FFFFFF', 'Source Sans Pro', 'Inter', 'cross_medical_pulse', 'medical_pharmacy_icons'),
('Ottica', '#000080', '#FFD700', 'Roboto', 'Inter', 'glasses_reflection', 'eyeglasses_vision_icons');

-- Configurazioni Sistema Default
INSERT OR IGNORE INTO system_settings (key, value, description) VALUES
('platform_name', 'GrattaVinci Pro', 'Nome della piattaforma SaaS'),
('default_campaign_duration_days', '30', 'Durata default campagne in giorni'),
('max_games_per_ip_daily', '3', 'Massimo giochi per IP al giorno'),
('max_wins_per_ip_campaign', '1', 'Massimo vincite per IP per campagna'),
('qr_code_size', '300', 'Dimensione QR code in pixel'),
('video_max_duration', '30', 'Durata massima video in secondi'),
('pdf_a4_margin', '20', 'Margini PDF A4 in mm'),
('session_timeout_minutes', '30', 'Timeout sessione in minuti');