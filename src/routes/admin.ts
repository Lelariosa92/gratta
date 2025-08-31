// 👑 Route Super Admin Dashboard per Piattaforma Gratta e Vinci
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import type { CloudflareBindings } from '../types';
import { AuthUtils } from '../utils/auth';
import { DatabaseUtils } from '../utils/database';

const admin = new Hono<{ Bindings: CloudflareBindings }>();

// ============================================
// MIDDLEWARE AUTENTICAZIONE SUPER ADMIN
// ============================================

admin.use('*', async (c, next) => {
  const authHeader = c.req.header('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json({ error: 'Authorization required' }, 401);
  }

  const token = authHeader.substring(7);
  const payload = await AuthUtils.verifyToken(token);
  
  if (!payload || payload.role !== 'super_admin') {
    return c.json({ error: 'Super admin access required' }, 403);
  }

  // Salva i dati del super admin nel contesto
  c.set('admin', payload);
  await next();
});

// ============================================
// DASHBOARD OVERVIEW
// ============================================

/**
 * GET /api/admin/dashboard
 * Overview generale della piattaforma
 */
admin.get('/dashboard', async (c) => {
  try {
    const { DB } = c.env;

    try {
      // Prova prima con il database reale
      const stats = await Promise.all([
        // Totale clienti attivi
        DB.prepare(`
          SELECT COUNT(*) as total FROM commercial_clients WHERE is_active = TRUE
        `).first(),
        
        // Campagne attive
        DB.prepare(`
          SELECT COUNT(*) as total FROM campaigns 
          WHERE is_active = TRUE 
          AND datetime('now') BETWEEN start_date AND end_date
        `).first(),
        
        // Giochi totali negli ultimi 30 giorni
        DB.prepare(`
          SELECT COUNT(*) as total FROM game_sessions 
          WHERE game_started_at >= datetime('now', '-30 days')
        `).first(),
        
        // Premi distribuiti negli ultimi 30 giorni
        DB.prepare(`
          SELECT COUNT(*) as total FROM game_sessions 
          WHERE has_won = TRUE 
          AND game_started_at >= datetime('now', '-30 days')
        `).first(),
        
        // Clienti per categoria
        DB.prepare(`
          SELECT business_category, COUNT(*) as count 
          FROM commercial_clients 
          WHERE is_active = TRUE 
          GROUP BY business_category 
          ORDER BY count DESC
        `).all(),
        
        // Andamento giochi ultimi 7 giorni
        DB.prepare(`
          SELECT DATE(game_started_at) as date, 
                 COUNT(*) as games,
                 SUM(CASE WHEN has_won THEN 1 ELSE 0 END) as wins
          FROM game_sessions 
          WHERE game_started_at >= datetime('now', '-7 days')
          GROUP BY DATE(game_started_at)
          ORDER BY date
        `).all(),
      ]);

      const [totalClients, activeCampaigns, totalGames, totalPrizes, categoriesResult, trendsResult] = stats;

      const dashboard = {
        overview: {
          total_clients: (totalClients as any)?.total || 0,
          active_campaigns: (activeCampaigns as any)?.total || 0,
          total_games_30d: (totalGames as any)?.total || 0,
          total_prizes_30d: (totalPrizes as any)?.total || 0,
          conversion_rate: (totalGames as any)?.total > 0 
            ? (((totalPrizes as any)?.total / (totalGames as any)?.total) * 100).toFixed(2)
            : '0.00'
        },
        categories: categoriesResult.results,
        trends: trendsResult.results
      };

      return c.json({ success: true, dashboard });
    } catch (dbError) {
      console.log('Database not available, using mock data for demo');
      
      // Fallback ai mock data
      const { mockGetDashboardData } = await import('../utils/mock-data');
      const dashboard = await mockGetDashboardData();
      
      return c.json({ success: true, dashboard });
    }

  } catch (error) {
    console.error('Admin dashboard error:', error);
    return c.json({ error: 'Failed to load dashboard' }, 500);
  }
});

// ============================================
// GESTIONE CLIENTI COMMERCIALI
// ============================================

/**
 * GET /api/admin/clients
 * Lista tutti i clienti commerciali
 */
admin.get('/clients', async (c) => {
  try {
    const { DB } = c.env;
    
    try {
      // Prova prima con il database reale
      const clients = await DatabaseUtils.getAllCommercialClients(DB);
      
      // Aggiunge statistiche per ogni cliente
      const clientsWithStats = await Promise.all(
        clients.map(async (client) => {
          const [campaignsResult, gamesResult] = await Promise.all([
            DB.prepare(`
              SELECT COUNT(*) as total FROM campaigns WHERE client_id = ?
            `).bind(client.id).first(),
            
            DB.prepare(`
              SELECT COUNT(*) as games, 
                     SUM(CASE WHEN has_won THEN 1 ELSE 0 END) as wins
              FROM game_sessions 
              WHERE client_id = ? 
              AND game_started_at >= datetime('now', '-30 days')
            `).bind(client.id).first()
          ]);

          return {
            ...client,
            stats: {
              total_campaigns: (campaignsResult as any)?.total || 0,
              games_30d: (gamesResult as any)?.games || 0,
              wins_30d: (gamesResult as any)?.wins || 0
            }
          };
        })
      );

      return c.json({ success: true, clients: clientsWithStats });
    } catch (dbError) {
      console.log('Database not available for clients, using mock data');
      
      // Fallback ai mock data (già con stats)
      const { mockGetAllCommercialClients } = await import('../utils/mock-data');
      const clients = await mockGetAllCommercialClients();
      
      return c.json({ success: true, clients });
    }

  } catch (error) {
    console.error('Get clients error:', error);
    return c.json({ error: 'Failed to load clients' }, 500);
  }
});

/**
 * POST /api/admin/clients
 * Crea nuovo cliente commerciale
 */
admin.post('/clients',
  zValidator('json', z.object({
    email: z.string().email(),
    password: z.string().min(8),
    business_name: z.string().min(2),
    business_category: z.string(),
    address: z.string().optional(),
    phone: z.string().optional(),
    display_resolution_width: z.number().min(800).default(1920),
    display_resolution_height: z.number().min(600).default(1080),
    subscription_plan: z.enum(['basic', 'premium', 'enterprise']).default('basic'),
    subscription_end_date: z.string()
  })),
  async (c) => {
    try {
      const clientData = c.req.valid('json');
      const { DB } = c.env;
      const admin = c.get('admin');

      // Verifica email univoca
      const existing = await DB.prepare(`
        SELECT id FROM commercial_clients WHERE email = ?
      `).bind(clientData.email).first();

      if (existing) {
        return c.json({ 
          success: false, 
          error: 'Email already exists' 
        }, 400);
      }

      const clientId = await DatabaseUtils.createCommercialClient(
        DB, 
        clientData, 
        admin.userId
      );

      return c.json({
        success: true,
        client_id: clientId,
        message: 'Client created successfully'
      });

    } catch (error) {
      console.error('Create client error:', error);
      return c.json({ error: 'Failed to create client' }, 500);
    }
  }
);

/**
 * PUT /api/admin/clients/:id
 * Aggiorna cliente commerciale
 */
admin.put('/clients/:id',
  zValidator('json', z.object({
    business_name: z.string().min(2).optional(),
    business_category: z.string().optional(),
    address: z.string().optional(),
    phone: z.string().optional(),
    display_resolution_width: z.number().min(800).optional(),
    display_resolution_height: z.number().min(600).optional(),
    subscription_plan: z.enum(['basic', 'premium', 'enterprise']).optional(),
    subscription_end_date: z.string().optional(),
    is_active: z.boolean().optional()
  })),
  async (c) => {
    try {
      const clientId = parseInt(c.req.param('id'));
      const updates = c.req.valid('json');
      const { DB } = c.env;

      // Costruisce query dinamica per aggiornamenti
      const updateFields: string[] = [];
      const values: any[] = [];

      Object.entries(updates).forEach(([key, value]) => {
        if (value !== undefined) {
          updateFields.push(`${key} = ?`);
          values.push(value);
        }
      });

      if (updateFields.length === 0) {
        return c.json({ error: 'No fields to update' }, 400);
      }

      updateFields.push('updated_at = datetime(\'now\')');
      values.push(clientId);

      await DB.prepare(`
        UPDATE commercial_clients 
        SET ${updateFields.join(', ')}
        WHERE id = ?
      `).bind(...values).run();

      return c.json({
        success: true,
        message: 'Client updated successfully'
      });

    } catch (error) {
      console.error('Update client error:', error);
      return c.json({ error: 'Failed to update client' }, 500);
    }
  }
);

/**
 * DELETE /api/admin/clients/:id
 * Disattiva cliente commerciale
 */
admin.delete('/clients/:id', async (c) => {
  try {
    const clientId = parseInt(c.req.param('id'));
    const { DB } = c.env;

    await DB.prepare(`
      UPDATE commercial_clients 
      SET is_active = FALSE, updated_at = datetime('now')
      WHERE id = ?
    `).bind(clientId).run();

    // Disattiva anche tutte le campagne del cliente
    await DB.prepare(`
      UPDATE campaigns 
      SET is_active = FALSE, updated_at = datetime('now')
      WHERE client_id = ?
    `).bind(clientId).run();

    return c.json({
      success: true,
      message: 'Client deactivated successfully'
    });

  } catch (error) {
    console.error('Delete client error:', error);
    return c.json({ error: 'Failed to deactivate client' }, 500);
  }
});

// ============================================
// ANALYTICS GLOBALI
// ============================================

/**
 * GET /api/admin/analytics
 * Analytics dettagliate della piattaforma
 */
admin.get('/analytics', async (c) => {
  try {
    const { DB } = c.env;
    const days = parseInt(c.req.query('days') || '30');

    const analytics = await Promise.all([
      // Performance per categoria
      DB.prepare(`
        SELECT cc.business_category,
               COUNT(DISTINCT cc.id) as clients,
               COUNT(DISTINCT c.id) as campaigns,
               COUNT(gs.id) as total_games,
               SUM(CASE WHEN gs.has_won THEN 1 ELSE 0 END) as total_wins
        FROM commercial_clients cc
        LEFT JOIN campaigns c ON cc.id = c.client_id
        LEFT JOIN game_sessions gs ON c.id = gs.campaign_id 
          AND gs.game_started_at >= datetime('now', '-${days} days')
        WHERE cc.is_active = TRUE
        GROUP BY cc.business_category
        ORDER BY total_games DESC
      `).all(),

      // Andamento temporale
      DB.prepare(`
        SELECT DATE(gs.game_started_at) as date,
               COUNT(*) as games,
               SUM(CASE WHEN gs.has_won THEN 1 ELSE 0 END) as wins,
               COUNT(DISTINCT gs.player_ip) as unique_players
        FROM game_sessions gs
        WHERE gs.game_started_at >= datetime('now', '-${days} days')
        GROUP BY DATE(gs.game_started_at)
        ORDER BY date
      `).all(),

      // Top clienti per performance
      DB.prepare(`
        SELECT cc.business_name, cc.business_category,
               COUNT(gs.id) as total_games,
               SUM(CASE WHEN gs.has_won THEN 1 ELSE 0 END) as total_wins,
               ROUND((SUM(CASE WHEN gs.has_won THEN 1 ELSE 0 END) * 100.0 / COUNT(gs.id)), 2) as win_rate
        FROM commercial_clients cc
        JOIN campaigns c ON cc.id = c.client_id
        JOIN game_sessions gs ON c.id = gs.campaign_id
        WHERE gs.game_started_at >= datetime('now', '-${days} days')
          AND cc.is_active = TRUE
        GROUP BY cc.id
        ORDER BY total_games DESC
        LIMIT 10
      `).all(),

      // Distribuzione geografica
      DB.prepare(`
        SELECT geo_city, geo_country,
               COUNT(*) as games,
               SUM(CASE WHEN has_won THEN 1 ELSE 0 END) as wins
        FROM game_sessions
        WHERE game_started_at >= datetime('now', '-${days} days')
          AND geo_city IS NOT NULL
        GROUP BY geo_city, geo_country
        ORDER BY games DESC
        LIMIT 20
      `).all()
    ]);

    return c.json({
      success: true,
      analytics: {
        categories: analytics[0].results,
        trends: analytics[1].results,
        top_clients: analytics[2].results,
        geo_distribution: analytics[3].results
      }
    });

  } catch (error) {
    console.error('Analytics error:', error);
    return c.json({ error: 'Failed to load analytics' }, 500);
  }
});

/**
 * GET /api/admin/system-settings
 * Configurazioni sistema
 */
admin.get('/system-settings', async (c) => {
  try {
    const { DB } = c.env;
    
    const settings = await DB.prepare(`
      SELECT * FROM system_settings ORDER BY key
    `).all();

    return c.json({ success: true, settings: settings.results });

  } catch (error) {
    console.error('System settings error:', error);
    return c.json({ error: 'Failed to load settings' }, 500);
  }
});

/**
 * PUT /api/admin/system-settings/:key
 * Aggiorna configurazione sistema
 */
admin.put('/system-settings/:key',
  zValidator('json', z.object({
    value: z.string(),
    description: z.string().optional()
  })),
  async (c) => {
    try {
      const key = c.req.param('key');
      const { value, description } = c.req.valid('json');
      const { DB } = c.env;
      const admin = c.get('admin');

      await DB.prepare(`
        INSERT OR REPLACE INTO system_settings (key, value, description, updated_at, updated_by)
        VALUES (?, ?, ?, datetime('now'), ?)
      `).bind(key, value, description, admin.userId).run();

      return c.json({
        success: true,
        message: 'Setting updated successfully'
      });

    } catch (error) {
      console.error('Update setting error:', error);
      return c.json({ error: 'Failed to update setting' }, 500);
    }
  }
);

export { admin };