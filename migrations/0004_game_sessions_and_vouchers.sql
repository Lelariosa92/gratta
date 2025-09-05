-- Game Sessions & Vouchers System
-- Aggiunge controllo partecipazioni uniche e sistema buoni premio

-- Aggiornare la tabella game_sessions per tracking completo
ALTER TABLE game_sessions ADD COLUMN session_id TEXT UNIQUE;
ALTER TABLE game_sessions ADD COLUMN player_fingerprint TEXT; -- Browser fingerprint per controllo duplicati
ALTER TABLE game_sessions ADD COLUMN can_play_again BOOLEAN DEFAULT FALSE;
ALTER TABLE game_sessions ADD COLUMN blocked_reason TEXT; -- Motivo blocco se applicabile

-- Tabella per i buoni premio generati
CREATE TABLE IF NOT EXISTS prize_vouchers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  voucher_code TEXT UNIQUE NOT NULL,
  campaign_id INTEGER NOT NULL,
  player_id INTEGER,
  game_session_id INTEGER,
  prize_name TEXT NOT NULL,
  prize_description TEXT,
  prize_value DECIMAL(10,2),
  
  -- Status voucher
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'redeemed', 'expired', 'cancelled')),
  generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,
  redeemed_at DATETIME,
  redeemed_by TEXT, -- Staff member who validated the voucher
  
  -- PDF generation
  pdf_url TEXT,
  pdf_generated_at DATETIME,
  download_count INTEGER DEFAULT 0,
  
  -- Metadata
  ip_address TEXT,
  user_agent TEXT,
  
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
  FOREIGN KEY (player_id) REFERENCES registered_players(id),
  FOREIGN KEY (game_session_id) REFERENCES game_sessions(id)
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_vouchers_code ON prize_vouchers(voucher_code);
CREATE INDEX IF NOT EXISTS idx_vouchers_campaign ON prize_vouchers(campaign_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_player ON prize_vouchers(player_id);
CREATE INDEX IF NOT EXISTS idx_vouchers_status ON prize_vouchers(status);
CREATE INDEX IF NOT EXISTS idx_vouchers_expires ON prize_vouchers(expires_at);

-- Tabella per tracking download PDF
CREATE TABLE IF NOT EXISTS voucher_downloads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  voucher_id INTEGER NOT NULL,
  downloaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT,
  user_agent TEXT,
  
  FOREIGN KEY (voucher_id) REFERENCES prize_vouchers(id)
);

-- Aggiornare campaigns per gestione inventario premi
ALTER TABLE campaigns ADD COLUMN max_total_winners INTEGER; -- Limite vincitori totali
ALTER TABLE campaigns ADD COLUMN current_winners_count INTEGER DEFAULT 0;
ALTER TABLE campaigns ADD COLUMN prize_budget DECIMAL(12,2); -- Budget totale premi
ALTER TABLE campaigns ADD COLUMN prize_budget_used DECIMAL(12,2) DEFAULT 0.00;

-- Aggiornare campaign_prizes per inventario
ALTER TABLE campaign_prizes ADD COLUMN quantity_remaining INTEGER;
ALTER TABLE campaign_prizes ADD COLUMN prize_value DECIMAL(10,2); -- Valore monetario del premio
ALTER TABLE campaign_prizes ADD COLUMN auto_generate_voucher BOOLEAN DEFAULT TRUE;

-- Vincoli di business logic
-- Un giocatore può giocare solo una volta per campagna
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_player_campaign 
ON game_sessions(player_id, campaign_id) 
WHERE player_id IS NOT NULL;

-- Per giocatori non registrati, usiamo fingerprint + campaign
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_fingerprint_campaign 
ON game_sessions(player_fingerprint, campaign_id) 
WHERE player_id IS NULL AND player_fingerprint IS NOT NULL;