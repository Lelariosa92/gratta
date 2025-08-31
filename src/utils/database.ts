// 🗄️ Utilità Database per Piattaforma Gratta e Vinci
import type { 
  CloudflareBindings, 
  Campaign, 
  CampaignPrize, 
  CommercialClient,
  GameSession,
  BusinessTemplate,
  AntifraudCheck,
  GameResult
} from '../types';
import { AuthUtils } from './auth';

export class DatabaseUtils {
  
  /**
   * Ottiene tutti i clienti commerciali (Super Admin)
   */
  static async getAllCommercialClients(db: D1Database): Promise<CommercialClient[]> {
    try {
      const result = await db.prepare(`
        SELECT * FROM commercial_clients 
        WHERE is_active = TRUE 
        ORDER BY created_at DESC
      `).all();
      
      return result.results as CommercialClient[];
    } catch (error) {
      console.error('Failed to get commercial clients, using mock data:', error);
      
      // Fallback to mock data for demo
      const { mockGetAllCommercialClients } = await import('./mock-data');
      return await mockGetAllCommercialClients();
    }
  }
  
  /**
   * Crea nuovo cliente commerciale
   */
  static async createCommercialClient(
    db: D1Database,
    clientData: {
      email: string;
      password: string;
      business_name: string;
      business_category: string;
      address?: string;
      phone?: string;
      display_resolution_width: number;
      display_resolution_height: number;
      subscription_plan: string;
      subscription_end_date: string;
    },
    createdByAdmin: number
  ): Promise<number> {
    try {
      const passwordHash = await AuthUtils.hashPassword(clientData.password);
      
      const aspectRatio = `${clientData.display_resolution_width}:${clientData.display_resolution_height}`;
      
      const result = await db.prepare(`
        INSERT INTO commercial_clients (
          email, password_hash, business_name, business_category,
          address, phone, display_resolution_width, display_resolution_height,
          display_aspect_ratio, subscription_plan, subscription_start_date,
          subscription_end_date, created_by_admin
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, date('now'), ?, ?)
      `).bind(
        clientData.email,
        passwordHash,
        clientData.business_name,
        clientData.business_category,
        clientData.address,
        clientData.phone,
        clientData.display_resolution_width,
        clientData.display_resolution_height,
        aspectRatio,
        clientData.subscription_plan,
        clientData.subscription_end_date,
        createdByAdmin
      ).run();
      
      if (!result.meta.last_row_id) {
        throw new Error('Failed to create client');
      }
      
      return result.meta.last_row_id as number;
    } catch (error) {
      console.error('Failed to create commercial client:', error);
      throw new Error('Failed to create client');
    }
  }
  
  /**
   * Ottiene campagne di un cliente
   */
  static async getClientCampaigns(db: D1Database, clientId: number): Promise<Campaign[]> {
    try {
      const result = await db.prepare(`
        SELECT * FROM campaigns 
        WHERE client_id = ? 
        ORDER BY created_at DESC
      `).bind(clientId).all();
      
      return result.results as Campaign[];
    } catch (error) {
      console.error('Failed to get client campaigns:', error);
      throw new Error('Database error');
    }
  }
  
  /**
   * Crea nuova campagna
   */
  static async createCampaign(
    db: D1Database,
    campaignData: {
      client_id: number;
      campaign_name: string;
      campaign_description?: string;
      start_date: string;
      end_date: string;
    }
  ): Promise<number> {
    try {
      // Genera slug univoco
      const slug = campaignData.campaign_name
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 50) + '-' + Date.now().toString(36);
      
      const result = await db.prepare(`
        INSERT INTO campaigns (
          client_id, campaign_name, campaign_description,
          start_date, end_date, landing_page_slug
        ) VALUES (?, ?, ?, ?, ?, ?)
      `).bind(
        campaignData.client_id,
        campaignData.campaign_name,
        campaignData.campaign_description,
        campaignData.start_date,
        campaignData.end_date,
        slug
      ).run();
      
      if (!result.meta.last_row_id) {
        throw new Error('Failed to create campaign');
      }
      
      return result.meta.last_row_id as number;
    } catch (error) {
      console.error('Failed to create campaign:', error);
      throw new Error('Failed to create campaign');
    }
  }
  
  /**
   * Aggiunge premi a una campagna
   */
  static async addCampaignPrizes(
    db: D1Database,
    campaignId: number,
    prizes: Array<{
      prize_name: string;
      prize_description: string;
      prize_value: number;
      probability_percentage: number;
      max_quantity: number;
      expiration_days: number;
      redemption_instructions?: string;
    }>
  ): Promise<void> {
    try {
      // Verifica che le probabilità totali non superino 100%
      const totalProbability = prizes.reduce((sum, prize) => sum + prize.probability_percentage, 0);
      if (totalProbability > 100) {
        throw new Error('Total probability cannot exceed 100%');
      }
      
      for (const prize of prizes) {
        const prefix = prize.prize_name
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '_')
          .substring(0, 8);
        
        await db.prepare(`
          INSERT INTO campaign_prizes (
            campaign_id, prize_name, prize_description, prize_value,
            probability_percentage, max_quantity, redemption_code_prefix,
            expiration_days, redemption_instructions
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).bind(
          campaignId,
          prize.prize_name,
          prize.prize_description,
          prize.prize_value,
          prize.probability_percentage,
          prize.max_quantity,
          prefix,
          prize.expiration_days,
          prize.redemption_instructions
        ).run();
      }
    } catch (error) {
      console.error('Failed to add campaign prizes:', error);
      throw new Error('Failed to add prizes');
    }
  }
  
  /**
   * Ottiene premi di una campagna
   */
  static async getCampaignPrizes(db: D1Database, campaignId: number): Promise<CampaignPrize[]> {
    try {
      const result = await db.prepare(`
        SELECT * FROM campaign_prizes 
        WHERE campaign_id = ? AND is_active = TRUE
        ORDER BY probability_percentage DESC
      `).bind(campaignId).all();
      
      return result.results as CampaignPrize[];
    } catch (error) {
      console.error('Failed to get campaign prizes:', error);
      throw new Error('Database error');
    }
  }
  
  /**
   * Ottiene campagna per slug (landing page)
   */
  static async getCampaignBySlug(db: D1Database, slug: string): Promise<Campaign | null> {
    try {
      const result = await db.prepare(`
        SELECT c.*, cc.business_name, cc.business_category, cc.logo_url,
               cc.primary_color, cc.secondary_color
        FROM campaigns c
        JOIN commercial_clients cc ON c.client_id = cc.id
        WHERE c.landing_page_slug = ? AND c.is_active = TRUE
        AND datetime('now') BETWEEN c.start_date AND c.end_date
      `).bind(slug).first();
      
      return result as Campaign | null;
    } catch (error) {
      console.error('Failed to get campaign by slug:', error);
      return null;
    }
  }
  
  /**
   * Verifica anti-frode per giocatore
   */
  static async checkAntifraud(
    db: D1Database,
    campaignId: number,
    playerIP: string,
    deviceFingerprint: string
  ): Promise<AntifraudCheck> {
    try {
      // Conta giochi oggi per IP
      const ipResult = await db.prepare(`
        SELECT COUNT(*) as count FROM game_sessions
        WHERE campaign_id = ? AND player_ip = ?
        AND date(game_started_at) = date('now')
      `).bind(campaignId, playerIP).first();
      
      const ipCount = (ipResult as any)?.count || 0;
      
      // Conta giochi oggi per device
      const deviceResult = await db.prepare(`
        SELECT COUNT(*) as count FROM game_sessions
        WHERE campaign_id = ? AND device_fingerprint = ?
        AND date(game_started_at) = date('now')
      `).bind(campaignId, deviceFingerprint).first();
      
      const deviceCount = (deviceResult as any)?.count || 0;
      
      // Verifica vincite per IP in questa campagna
      const winsResult = await db.prepare(`
        SELECT COUNT(*) as count FROM game_sessions
        WHERE campaign_id = ? AND player_ip = ? AND has_won = TRUE
      `).bind(campaignId, playerIP).first();
      
      const winsCount = (winsResult as any)?.count || 0;
      
      // Regole anti-frode
      const maxGamesPerIP = 3;
      const maxWinsPerIP = 1;
      const maxGamesPerDevice = 5;
      
      let isValid = true;
      let reason = '';
      
      if (ipCount >= maxGamesPerIP) {
        isValid = false;
        reason = 'IP daily limit exceeded';
      } else if (deviceCount >= maxGamesPerDevice) {
        isValid = false;
        reason = 'Device daily limit exceeded';
      } else if (winsCount >= maxWinsPerIP) {
        isValid = false;
        reason = 'IP win limit exceeded';
      }
      
      return {
        isValid,
        reason,
        ipCount,
        deviceCount,
        isSuspicious: ipCount > 2 || deviceCount > 3
      };
    } catch (error) {
      console.error('Antifraud check failed:', error);
      return {
        isValid: false,
        reason: 'Security check failed',
        ipCount: 0,
        deviceCount: 0,
        isSuspicious: true
      };
    }
  }
  
  /**
   * Esegue il gioco e determina il risultato
   */
  static async playGame(
    db: D1Database,
    campaignId: number,
    sessionId: string,
    playerIP: string,
    deviceFingerprint: string,
    userAgent: string,
    clientId: number
  ): Promise<GameResult> {
    try {
      // Ottieni premi attivi della campagna
      const prizes = await this.getCampaignPrizes(db, campaignId);
      
      if (prizes.length === 0) {
        throw new Error('No active prizes for this campaign');
      }
      
      // Calcola risultato basato su probabilità
      const random = Math.random() * 100;
      let cumulativeProbability = 0;
      let selectedPrize: CampaignPrize | null = null;
      
      for (const prize of prizes) {
        cumulativeProbability += prize.probability_percentage;
        if (random <= cumulativeProbability && prize.distributed_quantity < prize.max_quantity) {
          selectedPrize = prize;
          break;
        }
      }
      
      const hasWon = selectedPrize !== null;
      let redeemCode = null;
      let expiresAt = null;
      
      if (hasWon && selectedPrize) {
        // Genera codice riscatto
        redeemCode = AuthUtils.generateRedeemCode(selectedPrize.redemption_code_prefix);
        
        // Calcola scadenza
        const expiry = new Date();
        expiry.setDate(expiry.getDate() + selectedPrize.expiration_days);
        expiresAt = expiry.toISOString();
        
        // Aggiorna contatori
        await db.prepare(`
          UPDATE campaign_prizes 
          SET distributed_quantity = distributed_quantity + 1
          WHERE id = ?
        `).bind(selectedPrize.id).run();
      } else {
        // Trova il premio "Riprovaci" o crea uno generico
        selectedPrize = prizes.find(p => p.prize_name.toLowerCase().includes('riprovaci')) || {
          id: 0,
          prize_name: 'Riprovaci',
          prize_description: 'Non hai vinto questa volta, ma puoi riprovare!',
          prize_value: 0
        } as CampaignPrize;
      }
      
      // Salva sessione di gioco
      await db.prepare(`
        INSERT INTO game_sessions (
          campaign_id, client_id, session_id, player_ip, user_agent, device_fingerprint,
          has_won, prize_id, prize_name, redeem_code, redeem_expires_at,
          game_completed_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      `).bind(
        campaignId,
        clientId,
        sessionId,
        playerIP,
        userAgent,
        deviceFingerprint,
        hasWon,
        selectedPrize.id || null,
        selectedPrize.prize_name,
        redeemCode,
        expiresAt
      ).run();
      
      // Aggiorna statistiche campagna
      await db.prepare(`
        UPDATE campaigns 
        SET total_games_played = total_games_played + 1,
            total_prizes_won = total_prizes_won + ?,
            conversion_rate = (total_prizes_won * 100.0) / total_games_played
        WHERE id = ?
      `).bind(hasWon ? 1 : 0, campaignId).run();
      
      return {
        success: true,
        hasWon,
        prize: hasWon && selectedPrize ? {
          id: selectedPrize.id,
          name: selectedPrize.prize_name,
          description: selectedPrize.prize_description,
          value: selectedPrize.prize_value,
          redeemCode: redeemCode!,
          expiresAt: expiresAt!,
          instructions: selectedPrize.redemption_instructions
        } : undefined,
        message: hasWon ? `Congratulazioni! Hai vinto: ${selectedPrize?.prize_name}` : 'Non hai vinto questa volta, riprova!',
        sessionId
      };
    } catch (error) {
      console.error('Game execution failed:', error);
      throw new Error('Game execution failed');
    }
  }
  
  /**
   * Ottiene template per categoria business
   */
  static async getBusinessTemplate(db: D1Database, category: string): Promise<BusinessTemplate | null> {
    try {
      const result = await db.prepare(`
        SELECT * FROM business_templates 
        WHERE category = ? AND is_active = TRUE
      `).bind(category).first();
      
      return result as BusinessTemplate | null;
    } catch (error) {
      console.error('Failed to get business template:', error);
      return null;
    }
  }
}