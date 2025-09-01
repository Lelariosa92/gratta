-- ============================================
-- QR CODE MANAGEMENT SYSTEM
-- Migration 0002 - Aggiunge tabelle per gestione QR codes
-- ============================================

-- Tabella QR Codes per Campagne
CREATE TABLE IF NOT EXISTS qr_codes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    campaign_id INTEGER NOT NULL,
    
    -- Identificazione QR
    qr_code_id TEXT UNIQUE NOT NULL,     -- Codice univoco QR (es: QR_001_PIZZA_MARIO)
    short_code TEXT UNIQUE NOT NULL,     -- Codice breve per URL (es: PM001)
    target_url TEXT NOT NULL,            -- URL completo destinazione
    
    -- Posizionamento Fisico
    position_name TEXT NOT NULL,         -- es. "Ingresso Principale", "Cassa", "Tavolo 5"
    position_description TEXT,           -- Descrizione dettagliata posizione
    physical_location TEXT,              -- Indirizzo fisico dove è posto il QR
    
    -- Configurazioni
    is_active BOOLEAN DEFAULT TRUE,
    max_scans INTEGER,                   -- Limite scansioni totali (NULL = illimitato)
    max_scans_per_day INTEGER,           -- Limite scansioni giornaliere
    
    -- Formato e Stile
    qr_size INTEGER DEFAULT 300,         -- Dimensione in pixel
    qr_format TEXT DEFAULT 'PNG',        -- PNG, SVG, PDF
    border_size INTEGER DEFAULT 20,      -- Margini intorno al QR
    logo_embedded BOOLEAN DEFAULT FALSE, -- Logo business integrato nel QR
    
    -- Metadata e Tracking
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    last_scan_at DATETIME,
    total_scans INTEGER DEFAULT 0,
    total_unique_scans INTEGER DEFAULT 0,
    
    -- Files generati
    png_file_path TEXT,                  -- Path file PNG generato
    svg_file_path TEXT,                  -- Path file SVG generato  
    pdf_file_path TEXT,                  -- Path file PDF stampabile
    
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- Tabella Tracking Scansioni QR
CREATE TABLE IF NOT EXISTS qr_scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    qr_code_id INTEGER NOT NULL,
    campaign_id INTEGER NOT NULL,
    
    -- Identificazione Scansione
    scan_session_id TEXT NOT NULL,       -- ID univoco scansione
    ip_address TEXT NOT NULL,
    user_agent TEXT,
    device_fingerprint TEXT,
    
    -- Timing
    scan_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    scan_date DATE GENERATED ALWAYS AS (DATE(scan_timestamp)) STORED,
    scan_hour INTEGER GENERATED ALWAYS AS (CAST(strftime('%H', scan_timestamp) AS INTEGER)) STORED,
    
    -- Geolocalizzazione (opzionale)
    geo_latitude REAL,
    geo_longitude REAL,
    geo_accuracy REAL,                   -- Accuratezza GPS in metri
    geo_city TEXT,
    geo_region TEXT,
    geo_country TEXT DEFAULT 'IT',
    
    -- Referrer e Contesto
    referrer_url TEXT,
    is_direct_scan BOOLEAN DEFAULT TRUE, -- true se scansione diretta, false se click link
    
    -- Anti-Frode e Validazione
    is_unique_visitor BOOLEAN DEFAULT TRUE,
    is_bot_suspected BOOLEAN DEFAULT FALSE,
    fraud_score REAL DEFAULT 0.0,       -- 0.0 = pulito, 1.0 = sospetto
    
    -- Outcome
    redirected_successfully BOOLEAN DEFAULT TRUE,
    error_code TEXT,                     -- Codice errore se redirect fallito
    
    FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id),
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- Tabella Statistiche Aggregate QR (per performance)
CREATE TABLE IF NOT EXISTS qr_daily_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    qr_code_id INTEGER NOT NULL,
    campaign_id INTEGER NOT NULL,
    stat_date DATE NOT NULL,
    
    -- Contatori Giornalieri
    total_scans INTEGER DEFAULT 0,
    unique_scans INTEGER DEFAULT 0,
    successful_redirects INTEGER DEFAULT 0,
    suspected_bot_scans INTEGER DEFAULT 0,
    
    -- Fasce Orarie (per heatmap)
    scans_morning INTEGER DEFAULT 0,     -- 06:00-12:00
    scans_afternoon INTEGER DEFAULT 0,   -- 12:00-18:00
    scans_evening INTEGER DEFAULT 0,     -- 18:00-22:00
    scans_night INTEGER DEFAULT 0,       -- 22:00-06:00
    
    -- Top Locations (JSON)
    top_cities_json TEXT DEFAULT '[]',
    
    -- Performance
    avg_redirect_time_ms REAL DEFAULT 0,
    
    UNIQUE(qr_code_id, stat_date),
    FOREIGN KEY (qr_code_id) REFERENCES qr_codes(id),
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id)
);

-- ============================================
-- INDICI PER PERFORMANCE QR SYSTEM
-- ============================================

-- Indici QR Codes
CREATE INDEX IF NOT EXISTS idx_qr_codes_campaign ON qr_codes(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qr_codes_active ON qr_codes(is_active);
CREATE INDEX IF NOT EXISTS idx_qr_codes_short_code ON qr_codes(short_code);
CREATE INDEX IF NOT EXISTS idx_qr_codes_qr_id ON qr_codes(qr_code_id);

-- Indici QR Scans (critici per analytics)
CREATE INDEX IF NOT EXISTS idx_qr_scans_qr_code ON qr_scans(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_campaign ON qr_scans(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_timestamp ON qr_scans(scan_timestamp);
CREATE INDEX IF NOT EXISTS idx_qr_scans_date ON qr_scans(scan_date);
CREATE INDEX IF NOT EXISTS idx_qr_scans_ip ON qr_scans(ip_address);
CREATE INDEX IF NOT EXISTS idx_qr_scans_session ON qr_scans(scan_session_id);
CREATE INDEX IF NOT EXISTS idx_qr_scans_unique ON qr_scans(is_unique_visitor);

-- Indici QR Daily Stats
CREATE INDEX IF NOT EXISTS idx_qr_daily_stats_qr_code ON qr_daily_stats(qr_code_id);
CREATE INDEX IF NOT EXISTS idx_qr_daily_stats_campaign ON qr_daily_stats(campaign_id);
CREATE INDEX IF NOT EXISTS idx_qr_daily_stats_date ON qr_daily_stats(stat_date);

-- ============================================
-- TRIGGER PER AUTO-AGGIORNAMENTO STATISTICHE
-- ============================================

-- Trigger per aggiornare contatori quando si scansiona QR
CREATE TRIGGER IF NOT EXISTS update_qr_scan_counters
AFTER INSERT ON qr_scans
BEGIN
    -- Aggiorna contatori nella tabella qr_codes
    UPDATE qr_codes 
    SET 
        total_scans = total_scans + 1,
        total_unique_scans = total_unique_scans + (CASE WHEN NEW.is_unique_visitor = 1 THEN 1 ELSE 0 END),
        last_scan_at = NEW.scan_timestamp
    WHERE id = NEW.qr_code_id;
    
    -- Aggiorna contatori nella campagna
    UPDATE campaigns
    SET 
        total_qr_scans = total_qr_scans + 1
    WHERE id = NEW.campaign_id;
    
    -- Inserisci o aggiorna statistiche giornaliere
    INSERT OR IGNORE INTO qr_daily_stats (qr_code_id, campaign_id, stat_date)
    VALUES (NEW.qr_code_id, NEW.campaign_id, NEW.scan_date);
    
    UPDATE qr_daily_stats 
    SET 
        total_scans = total_scans + 1,
        unique_scans = unique_scans + (CASE WHEN NEW.is_unique_visitor = 1 THEN 1 ELSE 0 END),
        successful_redirects = successful_redirects + (CASE WHEN NEW.redirected_successfully = 1 THEN 1 ELSE 0 END),
        suspected_bot_scans = suspected_bot_scans + (CASE WHEN NEW.is_bot_suspected = 1 THEN 1 ELSE 0 END),
        -- Aggiorna fasce orarie
        scans_morning = scans_morning + (CASE WHEN NEW.scan_hour >= 6 AND NEW.scan_hour < 12 THEN 1 ELSE 0 END),
        scans_afternoon = scans_afternoon + (CASE WHEN NEW.scan_hour >= 12 AND NEW.scan_hour < 18 THEN 1 ELSE 0 END),
        scans_evening = scans_evening + (CASE WHEN NEW.scan_hour >= 18 AND NEW.scan_hour < 22 THEN 1 ELSE 0 END),
        scans_night = scans_night + (CASE WHEN NEW.scan_hour >= 22 OR NEW.scan_hour < 6 THEN 1 ELSE 0 END)
    WHERE qr_code_id = NEW.qr_code_id AND stat_date = NEW.scan_date;
END;