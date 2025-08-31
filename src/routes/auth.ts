// 🔐 Route Autenticazione per Piattaforma Gratta e Vinci
import { Hono } from 'hono';
import { zValidator } from '@hono/zod-validator';
import { z } from 'zod';
import type { CloudflareBindings, LoginRequest, LoginResponse } from '../types';
import { AuthUtils } from '../utils/auth';

const auth = new Hono<{ Bindings: CloudflareBindings }>();

// ============================================
// SCHEMI VALIDAZIONE ZOOD
// ============================================

const LoginSchema = z.object({
  email: z.string().email('Email format not valid'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['super_admin', 'commercial_client'], {
    errorMap: () => ({ message: 'Role must be super_admin or commercial_client' })
  })
});

const RegisterClientSchema = z.object({
  email: z.string().email('Email format not valid'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  business_name: z.string().min(2, 'Business name required'),
  business_category: z.enum([
    'Ristorante', 'Pizzeria', 'Parrucchiere', 'Estetica', 
    'Palestra', 'Fitness', 'Negozio', 'Retail',
    'Bar', 'Pub', 'Farmacia', 'Ottica'
  ], {
    errorMap: () => ({ message: 'Invalid business category' })
  }),
  address: z.string().optional(),
  phone: z.string().optional(),
  display_resolution_width: z.number().min(800).max(4000).default(1920),
  display_resolution_height: z.number().min(600).max(4000).default(1080),
  subscription_plan: z.enum(['basic', 'premium', 'enterprise']).default('basic'),
  subscription_end_date: z.string()
});

// ============================================
// ROUTE LOGIN
// ============================================

/**
 * POST /api/auth/login
 * Login per Super Admin o Cliente Commerciale
 */
auth.post('/login', 
  zValidator('json', LoginSchema),
  async (c) => {
    try {
      const { email, password, role } = c.req.valid('json');
      const { DB } = c.env;

      let authResult = null;
      let userData = null;

      if (role === 'super_admin') {
        authResult = await AuthUtils.authenticateSuperAdmin(email, password, DB);
        if (authResult) {
          userData = {
            id: authResult.id,
            email: authResult.email,
            name: authResult.name,
            role: 'super_admin' as const
          };
        }
      } else if (role === 'commercial_client') {
        authResult = await AuthUtils.authenticateCommercialClient(email, password, DB);
        if (authResult) {
          userData = {
            id: authResult.id,
            email: authResult.email,
            name: authResult.business_name,
            role: 'commercial_client' as const,
            businessId: authResult.id
          };
        }
      }

      if (!authResult || !userData) {
        return c.json<LoginResponse>({
          success: false,
          error: 'Invalid credentials'
        }, 401);
      }

      // Crea JWT token
      const token = await AuthUtils.createToken({
        userId: userData.id,
        email: userData.email,
        role: userData.role,
        businessId: userData.businessId
      });

      return c.json<LoginResponse>({
        success: true,
        token,
        user: userData
      });

    } catch (error) {
      console.error('Login error:', error);
      return c.json<LoginResponse>({
        success: false,
        error: 'Internal server error'
      }, 500);
    }
  }
);

// ============================================
// ROUTE REGISTRAZIONE CLIENTE (Solo Super Admin)
// ============================================

/**
 * POST /api/auth/register-client
 * Registrazione nuovo cliente commerciale (solo Super Admin)
 */
auth.post('/register-client',
  zValidator('json', RegisterClientSchema),
  async (c) => {
    try {
      const authHeader = c.req.header('Authorization');
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return c.json({ error: 'Authorization required' }, 401);
      }

      const token = authHeader.substring(7);
      const authPayload = await AuthUtils.verifyToken(token);
      
      if (!authPayload || authPayload.role !== 'super_admin') {
        return c.json({ error: 'Super admin access required' }, 403);
      }

      const clientData = c.req.valid('json');
      const { DB } = c.env;

      // Verifica email univoca
      const existingClient = await DB.prepare(`
        SELECT id FROM commercial_clients WHERE email = ?
      `).bind(clientData.email).first();

      if (existingClient) {
        return c.json({ 
          success: false, 
          error: 'Email already exists' 
        }, 400);
      }

      // Crea nuovo cliente
      const { createCommercialClient } = await import('../utils/database');
      
      const clientId = await createCommercialClient.createCommercialClient(
        DB,
        {
          email: clientData.email,
          password: clientData.password,
          business_name: clientData.business_name,
          business_category: clientData.business_category,
          address: clientData.address,
          phone: clientData.phone,
          display_resolution_width: clientData.display_resolution_width,
          display_resolution_height: clientData.display_resolution_height,
          subscription_plan: clientData.subscription_plan,
          subscription_end_date: clientData.subscription_end_date
        },
        authPayload.userId
      );

      return c.json({
        success: true,
        client_id: clientId,
        message: 'Commercial client created successfully'
      });

    } catch (error) {
      console.error('Client registration error:', error);
      return c.json({
        success: false,
        error: 'Failed to create client'
      }, 500);
    }
  }
);

// ============================================
// ROUTE VERIFICA TOKEN
// ============================================

/**
 * GET /api/auth/verify
 * Verifica validità token JWT
 */
auth.get('/verify', async (c) => {
  try {
    const authHeader = c.req.header('Authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return c.json({ valid: false, error: 'No token provided' }, 401);
    }

    const token = authHeader.substring(7);
    const payload = await AuthUtils.verifyToken(token);
    
    if (!payload) {
      return c.json({ valid: false, error: 'Invalid token' }, 401);
    }

    return c.json({ 
      valid: true, 
      user: {
        id: payload.userId,
        email: payload.email,
        role: payload.role,
        businessId: payload.businessId
      }
    });

  } catch (error) {
    console.error('Token verification error:', error);
    return c.json({ valid: false, error: 'Verification failed' }, 500);
  }
});

// ============================================
// ROUTE LOGOUT (Invalidazione token lato client)
// ============================================

/**
 * POST /api/auth/logout
 * Logout (principalmente lato client, token viene rimosso)
 */
auth.post('/logout', async (c) => {
  // In un sistema JWT stateless, il logout avviene principalmente lato client
  // rimuovendo il token. In futuro si può implementare una blacklist dei token.
  
  return c.json({ 
    success: true, 
    message: 'Logged out successfully' 
  });
});

// ============================================
// ROUTE CAMBIO PASSWORD
// ============================================

/**
 * POST /api/auth/change-password
 * Cambio password per utente autenticato
 */
auth.post('/change-password',
  zValidator('json', z.object({
    current_password: z.string().min(6),
    new_password: z.string().min(8)
  })),
  async (c) => {
    try {
      const authHeader = c.req.header('Authorization');
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return c.json({ error: 'Authorization required' }, 401);
      }

      const token = authHeader.substring(7);
      const authPayload = await AuthUtils.verifyToken(token);
      
      if (!authPayload) {
        return c.json({ error: 'Invalid token' }, 401);
      }

      const { current_password, new_password } = c.req.valid('json');
      const { DB } = c.env;

      // Verifica password corrente
      let currentUser = null;
      
      if (authPayload.role === 'super_admin') {
        currentUser = await DB.prepare(`
          SELECT password_hash FROM super_admins WHERE id = ?
        `).bind(authPayload.userId).first();
      } else {
        currentUser = await DB.prepare(`
          SELECT password_hash FROM commercial_clients WHERE id = ?
        `).bind(authPayload.userId).first();
      }

      if (!currentUser) {
        return c.json({ error: 'User not found' }, 404);
      }

      const isCurrentValid = await AuthUtils.verifyPassword(current_password, currentUser.password_hash as string);
      
      if (!isCurrentValid) {
        return c.json({ error: 'Current password incorrect' }, 400);
      }

      // Aggiorna con nuova password
      const newPasswordHash = await AuthUtils.hashPassword(new_password);
      
      if (authPayload.role === 'super_admin') {
        await DB.prepare(`
          UPDATE super_admins SET password_hash = ? WHERE id = ?
        `).bind(newPasswordHash, authPayload.userId).run();
      } else {
        await DB.prepare(`
          UPDATE commercial_clients SET password_hash = ? WHERE id = ?
        `).bind(newPasswordHash, authPayload.userId).run();
      }

      return c.json({
        success: true,
        message: 'Password updated successfully'
      });

    } catch (error) {
      console.error('Change password error:', error);
      return c.json({ error: 'Failed to update password' }, 500);
    }
  }
);

export { auth };