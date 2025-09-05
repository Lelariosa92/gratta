-- Player Registration System
-- Aggiunge tabelle per gestire la registrazione opzionale dei giocatori

-- Aggiungere colonne alla tabella campaigns per la registrazione
ALTER TABLE campaigns ADD COLUMN requires_registration BOOLEAN DEFAULT FALSE;
ALTER TABLE campaigns ADD COLUMN registration_fields TEXT DEFAULT 'email,phone,name'; -- JSON array dei campi richiesti
ALTER TABLE campaigns ADD COLUMN privacy_policy_url TEXT;
ALTER TABLE campaigns ADD COLUMN data_processing_consent TEXT; -- Testo per consenso trattamento dati

-- Tabella per i dati dei giocatori registrati
CREATE TABLE IF NOT EXISTS registered_players (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  campaign_id INTEGER NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  date_of_birth DATE,
  city TEXT,
  postal_code TEXT,
  marketing_consent BOOLEAN DEFAULT FALSE,
  privacy_consent BOOLEAN DEFAULT TRUE,
  registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_game_date DATETIME,
  total_games_played INTEGER DEFAULT 0,
  total_prizes_won INTEGER DEFAULT 0,
  ip_address TEXT,
  user_agent TEXT,
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id),
  UNIQUE(campaign_id, email) -- Un email per campagna
);

-- Indici per performance
CREATE INDEX IF NOT EXISTS idx_registered_players_campaign ON registered_players(campaign_id);
CREATE INDEX IF NOT EXISTS idx_registered_players_email ON registered_players(email);
CREATE INDEX IF NOT EXISTS idx_registered_players_registration_date ON registered_players(registration_date);

-- Aggiornare la tabella game_sessions per collegare ai giocatori registrati
ALTER TABLE game_sessions ADD COLUMN player_id INTEGER;
ALTER TABLE game_sessions ADD COLUMN is_registered_player BOOLEAN DEFAULT FALSE;

-- Indice per game_sessions
CREATE INDEX IF NOT EXISTS idx_game_sessions_player ON game_sessions(player_id);

-- Tabella per tracking consensi privacy (GDPR compliance)
CREATE TABLE IF NOT EXISTS privacy_consents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  campaign_id INTEGER NOT NULL,
  consent_type TEXT NOT NULL, -- 'data_processing', 'marketing', 'cookies'
  consent_given BOOLEAN NOT NULL,
  consent_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  ip_address TEXT,
  user_agent TEXT,
  FOREIGN KEY (player_id) REFERENCES registered_players(id),
  FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- Indici per privacy_consents
CREATE INDEX IF NOT EXISTS idx_privacy_consents_player ON privacy_consents(player_id);
CREATE INDEX IF NOT EXISTS idx_privacy_consents_campaign ON privacy_consents(campaign_id);