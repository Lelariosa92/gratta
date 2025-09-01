// 🔧 Mock Data per Testing Locale (quando D1 non è disponibile)
import type { SuperAdmin, CommercialClient } from '../types';

export const MOCK_SUPER_ADMINS: SuperAdmin[] = [
  {
    id: 1,
    email: 'admin@grattavinci.pro',
    password_hash: '$2b$10$demo123hash', // Password: admin123
    name: 'Super Admin',
    role: 'super_admin',
    permissions: 'manage_clients,view_analytics,billing',
    created_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true
  }
];

export const MOCK_COMMERCIAL_CLIENTS: CommercialClient[] = [
  {
    id: 1,
    email: 'mario@pizzeria.com',
    password_hash: '$2b$10$demo123hash', // Password: demo123
    business_name: 'Pizzeria Mario',
    business_category: 'Pizzeria',
    address: 'Via Roma 123, Milano',
    phone: '+39 02 1234567',
    website: null,
    display_resolution_width: 1920,
    display_resolution_height: 1080,
    display_aspect_ratio: '16:9',
    logo_url: '/static/logos/pizzeria_mario.svg',
    logo_format: 'PNG',
    primary_color: '#8B0000',
    secondary_color: '#FFD700',
    subscription_plan: 'premium',
    subscription_start_date: '2024-01-01',
    subscription_end_date: '2024-12-31',
    max_campaigns: 10,
    max_prizes_per_campaign: 100,
    max_video_generations_per_month: 50,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true,
    created_by_admin: 1
  },
  {
    id: 2,
    email: 'laura@salone.com',
    password_hash: '$2b$10$demo123hash', // Password: demo123
    business_name: 'Salone Bellezza Laura',
    business_category: 'Parrucchiere',
    address: 'Corso Buenos Aires 45, Milano',
    phone: '+39 02 9876543',
    website: null,
    display_resolution_width: 1920,
    display_resolution_height: 1080,
    display_aspect_ratio: '16:9',
    logo_url: '/static/logos/salone_laura.svg',
    logo_format: 'PNG',
    primary_color: '#000000',
    secondary_color: '#FFD700',
    subscription_plan: 'premium',
    subscription_start_date: '2024-01-01',
    subscription_end_date: '2024-12-31',
    max_campaigns: 10,
    max_prizes_per_campaign: 100,
    max_video_generations_per_month: 50,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true,
    created_by_admin: 1
  },
  {
    id: 3,
    email: 'info@fitzone.com',
    password_hash: '$2b$10$demo123hash', // Password: demo123
    business_name: 'FitZone Gym',
    business_category: 'Palestra',
    address: 'Via Garibaldi 78, Milano',
    phone: '+39 02 5555555',
    website: null,
    display_resolution_width: 1920,
    display_resolution_height: 1080,
    display_aspect_ratio: '16:9',
    logo_url: '/static/logos/fitzone_gym.svg',
    logo_format: 'PNG',
    primary_color: '#FF4500',
    secondary_color: '#000000',
    subscription_plan: 'premium',
    subscription_start_date: '2024-01-01',
    subscription_end_date: '2024-12-31',
    max_campaigns: 10,
    max_prizes_per_campaign: 100,
    max_video_generations_per_month: 50,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true,
    created_by_admin: 1
  },
  {
    id: 4,
    email: 'shop@fashion.com',
    password_hash: '$2b$10$demo123hash', // Password: demo123
    business_name: 'Fashion Store Milano',
    business_category: 'Negozio',
    address: 'Galleria Vittorio Emanuele II, Milano',
    phone: '+39 02 7777777',
    website: null,
    display_resolution_width: 1280,
    display_resolution_height: 720,
    display_aspect_ratio: '16:9',
    logo_url: '/static/logos/fashion_store.svg',
    logo_format: 'PNG',
    primary_color: '#4169E1',
    secondary_color: '#FFD700',
    subscription_plan: 'basic',
    subscription_start_date: '2024-01-01',
    subscription_end_date: '2024-12-31',
    max_campaigns: 5,
    max_prizes_per_campaign: 50,
    max_video_generations_per_month: 10,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true,
    created_by_admin: 1
  },
  {
    id: 5,
    email: 'info@caffecentral.com',
    password_hash: '$2b$10$demo123hash', // Password: demo123
    business_name: 'Caffè Central',
    business_category: 'Bar',
    address: 'Piazza Duomo 12, Milano',
    phone: '+39 02 8888888',
    website: null,
    display_resolution_width: 1920,
    display_resolution_height: 1080,
    display_aspect_ratio: '16:9',
    logo_url: '/static/logos/caffe_central.svg',
    logo_format: 'PNG',
    primary_color: '#8B4513',
    secondary_color: '#FFD700',
    subscription_plan: 'basic',
    subscription_start_date: '2024-01-01',
    subscription_end_date: '2024-12-31',
    max_campaigns: 5,
    max_prizes_per_campaign: 50,
    max_video_generations_per_month: 10,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
    last_login: null,
    is_active: true,
    created_by_admin: 1
  }
];

export const MOCK_DASHBOARD_DATA = {
  overview: {
    total_clients: 5,
    active_campaigns: 3,
    total_games_30d: 2893,
    total_prizes_30d: 457,
    conversion_rate: '15.8'
  },
  categories: [
    { business_category: 'Pizzeria', count: 1 },
    { business_category: 'Parrucchiere', count: 1 },
    { business_category: 'Palestra', count: 1 },
    { business_category: 'Negozio', count: 1 },
    { business_category: 'Bar', count: 1 }
  ],
  trends: [
    { date: '2024-08-25', games: 156, wins: 23 },
    { date: '2024-08-26', games: 189, wins: 31 },
    { date: '2024-08-27', games: 234, wins: 42 },
    { date: '2024-08-28', games: 198, wins: 29 },
    { date: '2024-08-29', games: 267, wins: 48 },
    { date: '2024-08-30', games: 312, wins: 67 },
    { date: '2024-08-31', games: 289, wins: 51 }
  ]
};

// Utility per simulare delay database
export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Verifica credenziali mock
export async function mockAuthenticateSuperAdmin(email: string, password: string): Promise<SuperAdmin | null> {
  await delay(200); // Simula latency database
  
  const admin = MOCK_SUPER_ADMINS.find(a => a.email === email);
  if (!admin) return null;
  
  // Per demo, accettiamo sempre admin123
  if (password === 'admin123') {
    return admin;
  }
  
  return null;
}

export async function mockAuthenticateCommercialClient(email: string, password: string): Promise<CommercialClient | null> {
  await delay(200); // Simula latency database
  
  const client = MOCK_COMMERCIAL_CLIENTS.find(c => c.email === email);
  if (!client) return null;
  
  // Per demo, accettiamo sempre demo123
  if (password === 'demo123') {
    return client;
  }
  
  return null;
}

export async function mockGetAllCommercialClients(): Promise<any[]> {
  await delay(100);
  
  return MOCK_COMMERCIAL_CLIENTS.map(client => ({
    ...client,
    stats: {
      total_campaigns: Math.floor(Math.random() * 5) + 1,
      games_30d: Math.floor(Math.random() * 1000) + 100,
      wins_30d: Math.floor(Math.random() * 150) + 20
    }
  }));
}

export async function mockGetDashboardData(): Promise<any> {
  await delay(150);
  return MOCK_DASHBOARD_DATA;
}