// 🚀 TypeScript Types per Piattaforma Gratta e Vinci B2B2C

export interface CloudflareBindings {
  DB: D1Database;
  KV: KVNamespace;
}

// ============================================
// TIPI AUTENTICAZIONE
// ============================================

export interface SuperAdmin {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: 'super_admin';
  permissions: string;
  created_at: string;
  last_login?: string;
  is_active: boolean;
}

export interface CommercialClient {
  id: number;
  email: string;
  password_hash: string;
  
  // Business Info
  business_name: string;
  business_category: BusinessCategory;
  address?: string;
  phone?: string;
  website?: string;
  
  // Technical Settings
  display_resolution_width: number;
  display_resolution_height: number;
  display_aspect_ratio: string;
  
  // Branding
  logo_url?: string;
  logo_format: string;
  primary_color: string;
  secondary_color: string;
  
  // Subscription
  subscription_plan: SubscriptionPlan;
  subscription_start_date?: string;
  subscription_end_date?: string;
  max_campaigns: number;
  max_prizes_per_campaign: number;
  max_video_generations_per_month: number;
  
  // Metadata
  created_at: string;
  updated_at: string;
  last_login?: string;
  is_active: boolean;
  created_by_admin: number;
}

export type BusinessCategory = 
  | 'Ristorante' | 'Pizzeria' 
  | 'Parrucchiere' | 'Estetica' 
  | 'Palestra' | 'Fitness'
  | 'Negozio' | 'Retail'
  | 'Bar' | 'Pub'
  | 'Farmacia' | 'Ottica';

export type SubscriptionPlan = 'basic' | 'premium' | 'enterprise';

export type UserRole = 'super_admin' | 'commercial_client';

// ============================================
// TIPI CAMPAGNE E PREMI
// ============================================

export interface Campaign {
  id: number;
  client_id: number;
  
  // Campaign Info
  campaign_name: string;
  campaign_description?: string;
  is_active: boolean;
  
  // Validity
  start_date: string;
  end_date: string;
  timezone: string;
  
  // Generated Assets
  video_url?: string;
  video_resolution?: string;
  qr_code_url?: string;
  printable_pdf_url?: string;
  landing_page_slug: string;
  
  // Analytics
  total_qr_scans: number;
  total_games_played: number;
  total_prizes_won: number;
  conversion_rate: number;
  
  // Metadata
  created_at: string;
  updated_at: string;
}

export interface CampaignPrize {
  id: number;
  campaign_id: number;
  
  // Prize Configuration
  prize_name: string;
  prize_description: string;
  prize_value: number;
  
  // Probability & Limits
  probability_percentage: number;
  max_quantity: number;
  distributed_quantity: number;
  
  // Redemption
  redemption_code_prefix?: string;
  expiration_days: number;
  redemption_instructions?: string;
  
  // Metadata
  created_at: string;
  is_active: boolean;
}

// ============================================
// TIPI GAME ENGINE
// ============================================

export interface GameSession {
  id: number;
  campaign_id: number;
  client_id: number;
  
  // Player Identification
  session_id: string;
  player_ip: string;
  user_agent?: string;
  device_fingerprint?: string;
  
  // Geolocation
  geo_lat?: number;
  geo_lng?: number;
  geo_city?: string;
  geo_country: string;
  
  // Game Result
  has_won: boolean;
  prize_id?: number;
  prize_name?: string;
  redeem_code?: string;
  redeem_expires_at?: string;
  is_redeemed: boolean;
  redeemed_at?: string;
  
  // Anti-Fraud
  ip_daily_count: number;
  device_daily_count: number;
  is_suspicious: boolean;
  blocked_reason?: string;
  
  // Timing
  game_started_at: string;
  game_completed_at?: string;
}

export interface GameResult {
  success: boolean;
  hasWon: boolean;
  prize?: {
    id: number;
    name: string;
    description: string;
    value: number;
    redeemCode: string;
    expiresAt: string;
    instructions?: string;
  };
  message: string;
  sessionId: string;
}

export interface AntifraudCheck {
  isValid: boolean;
  reason?: string;
  ipCount: number;
  deviceCount: number;
  isSuspicious: boolean;
}

// ============================================
// TIPI TEMPLATE E CONFIGURAZIONI
// ============================================

export interface BusinessTemplate {
  id: number;
  category: BusinessCategory;
  
  // Design System
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  primary_font: string;
  secondary_font: string;
  
  // Assets
  background_video_url?: string;
  animation_style: string;
  icon_pack: string;
  soundtrack_url?: string;
  
  // Configuration
  default_duration_seconds: number;
  recommended_resolution: string;
  
  // Metadata
  created_at: string;
  is_active: boolean;
}

export interface SystemSetting {
  key: string;
  value: string;
  description?: string;
  updated_at: string;
  updated_by?: number;
}

// ============================================
// TIPI API REQUESTS/RESPONSES
// ============================================

export interface LoginRequest {
  email: string;
  password: string;
  role: UserRole;
}

export interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: number;
    email: string;
    name: string;
    role: UserRole;
  };
  error?: string;
}

export interface CreateCampaignRequest {
  campaign_name: string;
  campaign_description?: string;
  start_date: string;
  end_date: string;
  prizes: Array<{
    prize_name: string;
    prize_description: string;
    prize_value: number;
    probability_percentage: number;
    max_quantity: number;
    expiration_days: number;
    redemption_instructions?: string;
  }>;
}

export interface CreateClientRequest {
  email: string;
  business_name: string;
  business_category: BusinessCategory;
  address?: string;
  phone?: string;
  display_resolution_width: number;
  display_resolution_height: number;
  subscription_plan: SubscriptionPlan;
  subscription_end_date: string;
}

// ============================================
// TIPI ANALYTICS
// ============================================

export interface CampaignAnalytics {
  campaign_id: number;
  campaign_name: string;
  
  // Metrics
  total_scans: number;
  total_games: number;
  total_wins: number;
  conversion_rate: number;
  
  // Prize Breakdown
  prizes_breakdown: Array<{
    prize_name: string;
    distributed: number;
    max_quantity: number;
    percentage: number;
  }>;
  
  // Time Series
  daily_stats: Array<{
    date: string;
    scans: number;
    games: number;
    wins: number;
  }>;
  
  // Geographic
  geo_stats: Array<{
    city: string;
    games: number;
    wins: number;
  }>;
}

export interface PlatformAnalytics {
  // Global Metrics
  total_clients: number;
  active_campaigns: number;
  total_games_played: number;
  total_prizes_distributed: number;
  
  // Revenue
  monthly_revenue: number;
  active_subscriptions: number;
  
  // Performance
  top_categories: Array<{
    category: BusinessCategory;
    clients: number;
    games: number;
  }>;
  
  // Trends
  monthly_growth: number;
  churn_rate: number;
}