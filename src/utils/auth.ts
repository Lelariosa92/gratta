// 🔐 Utilità Autenticazione JWT per Piattaforma Gratta e Vinci
import type { CloudflareBindings, UserRole, SuperAdmin, CommercialClient } from '../types';

// ⚠️ IMPORTANTE: In produzione, questo deve essere una variabile d'ambiente sicura
const JWT_SECRET = 'your-super-secure-jwt-secret-change-in-production';

// Simulazione semplice di JWT senza dipendenze esterne
export class AuthUtils {
  
  /**
   * Crea un token JWT semplificato
   */
  static async createToken(payload: { 
    userId: number; 
    email: string; 
    role: UserRole;
    businessId?: number;
  }): Promise<string> {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = btoa(JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 ore
    }));
    
    // Signature usando Web Crypto API
    const encoder = new TextEncoder();
    const data = encoder.encode(`${header}.${body}`);
    const key = encoder.encode(JWT_SECRET);
    
    // Simple HMAC (per demo - in produzione usare crypto.subtle.importKey)
    const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(`${header}.${body}.${JWT_SECRET}`));
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const signature = btoa(String.fromCharCode(...hashArray)).replace(/[^A-Za-z0-9]/g, '');
    
    return `${header}.${body}.${signature}`;
  }
  
  /**
   * Verifica e decodifica un token JWT
   */
  static async verifyToken(token: string): Promise<{
    userId: number;
    email: string;
    role: UserRole;
    businessId?: number;
  } | null> {
    try {
      const [header, body, signature] = token.split('.');
      
      if (!header || !body || !signature) {
        return null;
      }
      
      // Verifica signature
      const encoder = new TextEncoder();
      const hashBuffer = await crypto.subtle.digest('SHA-256', encoder.encode(`${header}.${body}.${JWT_SECRET}`));
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const expectedSignature = btoa(String.fromCharCode(...hashArray)).replace(/[^A-Za-z0-9]/g, '');
      
      if (signature !== expectedSignature) {
        return null;
      }
      
      const payload = JSON.parse(atob(body));
      
      // Verifica scadenza
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }
      
      return {
        userId: payload.userId,
        email: payload.email,
        role: payload.role,
        businessId: payload.businessId
      };
    } catch (error) {
      console.error('Token verification failed:', error);
      return null;
    }
  }
  
  /**
   * Hash password con bcrypt simulato (semplificato per demo)
   */
  static async hashPassword(password: string): Promise<string> {
    // ⚠️ DEMO ONLY: In produzione usare bcryptjs o Web Crypto API
    const encoder = new TextEncoder();
    const data = encoder.encode(password + 'salt');
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return '$demo$' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }
  
  /**
   * Verifica password
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    // ⚠️ DEMO ONLY: In produzione usare bcryptjs
    if (hash.startsWith('$2b$')) {
      // Hash bcrypt reale dai seed data - per demo accettiamo sempre
      return password === 'demo123' || password === 'admin123';
    }
    
    const expectedHash = await this.hashPassword(password);
    return expectedHash === hash;
  }
  
  /**
   * Autentica Super Admin
   */
  static async authenticateSuperAdmin(
    email: string, 
    password: string, 
    db: D1Database
  ): Promise<SuperAdmin | null> {
    try {
      const result = await db.prepare(`
        SELECT * FROM super_admins 
        WHERE email = ? AND is_active = TRUE
      `).bind(email).first();
      
      if (!result) {
        return null;
      }
      
      const admin = result as SuperAdmin;
      const isValid = await this.verifyPassword(password, admin.password_hash);
      
      if (!isValid) {
        return null;
      }
      
      // Aggiorna ultimo login
      await db.prepare(`
        UPDATE super_admins 
        SET last_login = datetime('now') 
        WHERE id = ?
      `).bind(admin.id).run();
      
      return admin;
    } catch (error) {
      console.error('Super admin authentication failed, trying mock data:', error);
      
      // Fallback to mock data for demo
      const { mockAuthenticateSuperAdmin } = await import('./mock-data');
      return await mockAuthenticateSuperAdmin(email, password);
    }
  }
  
  /**
   * Autentica Cliente Commerciale
   */
  static async authenticateCommercialClient(
    email: string, 
    password: string, 
    db: D1Database
  ): Promise<CommercialClient | null> {
    try {
      const result = await db.prepare(`
        SELECT * FROM commercial_clients 
        WHERE email = ? AND is_active = TRUE
      `).bind(email).first();
      
      if (!result) {
        return null;
      }
      
      const client = result as CommercialClient;
      const isValid = await this.verifyPassword(password, client.password_hash);
      
      if (!isValid) {
        return null;
      }
      
      // Verifica subscription attiva
      const now = new Date();
      const endDate = new Date(client.subscription_end_date || '');
      
      if (endDate < now) {
        throw new Error('Subscription expired');
      }
      
      // Aggiorna ultimo login
      await db.prepare(`
        UPDATE commercial_clients 
        SET last_login = datetime('now') 
        WHERE id = ?
      `).bind(client.id).run();
      
      return client;
    } catch (error) {
      console.error('Commercial client authentication failed, trying mock data:', error);
      
      // Fallback to mock data for demo
      const { mockAuthenticateCommercialClient } = await import('./mock-data');
      return await mockAuthenticateCommercialClient(email, password);
    }
  }
  
  /**
   * Genera session ID univoco per game sessions
   */
  static generateSessionId(): string {
    return 'sess_' + Date.now().toString(36) + '_' + Math.random().toString(36).substring(2);
  }
  
  /**
   * Genera codice riscatto premio
   */
  static generateRedeemCode(prefix: string = 'WIN'): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}_${timestamp}_${random}`;
  }
  
  /**
   * Estrae IP del client dalle headers Cloudflare
   */
  static getClientIP(request: Request): string {
    // Cloudflare headers per IP reale
    return request.headers.get('CF-Connecting-IP') ||
           request.headers.get('X-Forwarded-For')?.split(',')[0] ||
           request.headers.get('X-Real-IP') ||
           '127.0.0.1';
  }
  
  /**
   * Estrae User Agent
   */
  static getUserAgent(request: Request): string {
    return request.headers.get('User-Agent') || 'Unknown';
  }
  
  /**
   * Genera device fingerprint semplificato
   */
  static async generateDeviceFingerprint(request: Request): Promise<string> {
    const userAgent = this.getUserAgent(request);
    const acceptLanguage = request.headers.get('Accept-Language') || '';
    const acceptEncoding = request.headers.get('Accept-Encoding') || '';
    
    const fingerprint = `${userAgent}|${acceptLanguage}|${acceptEncoding}`;
    
    // Hash per privacy
    const encoder = new TextEncoder();
    const data = encoder.encode(fingerprint);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').substring(0, 16);
  }
}

/**
 * Middleware per autenticazione richieste
 */
export async function requireAuth(
  request: Request, 
  env: CloudflareBindings,
  requiredRole?: UserRole
) {
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return Response.json({ error: 'Missing or invalid authorization header' }, { status: 401 });
  }
  
  const token = authHeader.substring(7);
  const payload = await AuthUtils.verifyToken(token);
  
  if (!payload) {
    return Response.json({ error: 'Invalid or expired token' }, { status: 401 });
  }
  
  if (requiredRole && payload.role !== requiredRole) {
    return Response.json({ error: 'Insufficient permissions' }, { status: 403 });
  }
  
  return payload;
}