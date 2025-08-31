import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import type { CloudflareBindings } from './types'
import { auth } from './routes/auth'
import { admin } from './routes/admin'

const app = new Hono<{ Bindings: CloudflareBindings }>()

// ============================================
// MIDDLEWARE GLOBALI
// ============================================

// CORS per API calls dal frontend
app.use('/api/*', cors({
  origin: '*', // In produzione: specificare domini autorizzati
  allowHeaders: ['Content-Type', 'Authorization'],
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}))

// Servire file statici (loghi, template, CSS, JS)
app.use('/static/*', serveStatic({ root: './public' }))

// ============================================
// ROUTE API
// ============================================

// Autenticazione
app.route('/api/auth', auth)

// Super Admin Dashboard
app.route('/api/admin', admin)

// ============================================
// DASHBOARD PAGES (SSR)
// ============================================

/**
 * GET / - Homepage/Login
 */
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>GrattaVinci Pro - Piattaforma SaaS B2B2C</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <link href="/static/styles.css" rel="stylesheet">
    </head>
    <body class="bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 min-h-screen">
        <!-- Login/Homepage Container -->
        <div class="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div class="max-w-md w-full space-y-8">
                
                <!-- Header -->
                <div class="text-center">
                    <div class="mx-auto h-20 w-20 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mb-4">
                        <i class="fas fa-ticket-alt text-3xl text-white"></i>
                    </div>
                    <h2 class="text-4xl font-extrabold text-white mb-2">
                        GrattaVinci Pro
                    </h2>
                    <p class="text-xl text-gray-300 mb-8">
                        Piattaforma SaaS per Campagne Gratta e Vinci B2B2C
                    </p>
                </div>

                <!-- Login Form -->
                <div class="bg-white/10 backdrop-blur-lg rounded-xl shadow-2xl p-8 border border-white/20">
                    <form id="loginForm" class="space-y-6">
                        
                        <!-- Role Selection -->
                        <div>
                            <label class="block text-sm font-medium text-gray-200 mb-2">
                                <i class="fas fa-user-tag mr-2"></i>Tipo di Accesso
                            </label>
                            <select id="role" name="role" class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/90 text-gray-900 focus:ring-2 focus:ring-yellow-500 focus:border-transparent" required>
                                <option value="">Seleziona il tuo ruolo</option>
                                <option value="super_admin">🔧 Super Admin</option>
                                <option value="commercial_client">🏪 Cliente Commerciale</option>
                            </select>
                        </div>

                        <!-- Email -->
                        <div>
                            <label for="email" class="block text-sm font-medium text-gray-200 mb-2">
                                <i class="fas fa-envelope mr-2"></i>Email
                            </label>
                            <input id="email" name="email" type="email" autocomplete="email" required 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/90 text-gray-900 focus:ring-2 focus:ring-yellow-500 focus:border-transparent" 
                                   placeholder="inserisci@email.com">
                        </div>

                        <!-- Password -->
                        <div>
                            <label for="password" class="block text-sm font-medium text-gray-200 mb-2">
                                <i class="fas fa-lock mr-2"></i>Password
                            </label>
                            <input id="password" name="password" type="password" autocomplete="current-password" required 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white/90 text-gray-900 focus:ring-2 focus:ring-yellow-500 focus:border-transparent" 
                                   placeholder="••••••••">
                        </div>

                        <!-- Submit Button -->
                        <button type="submit" id="loginBtn" 
                                class="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-bold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center">
                            <i class="fas fa-sign-in-alt mr-2"></i>
                            <span id="loginBtnText">Accedi alla Piattaforma</span>
                        </button>

                        <!-- Error/Success Messages -->
                        <div id="message" class="hidden text-center p-3 rounded-lg"></div>
                    </form>
                </div>

                <!-- Demo Accounts Info -->
                <div class="bg-white/5 backdrop-blur rounded-lg p-6 border border-white/10">
                    <h3 class="text-white font-semibold mb-4 text-center">
                        <i class="fas fa-info-circle mr-2"></i>Account Demo
                    </h3>
                    
                    <div class="space-y-3 text-sm text-gray-300">
                        <div class="flex justify-between items-center">
                            <span><i class="fas fa-crown mr-2 text-yellow-400"></i>Super Admin:</span>
                            <code class="bg-black/30 px-2 py-1 rounded">admin@grattavinci.pro / admin123</code>
                        </div>
                        
                        <div class="flex justify-between items-center">
                            <span><i class="fas fa-pizza-slice mr-2 text-red-400"></i>Pizzeria Mario:</span>
                            <code class="bg-black/30 px-2 py-1 rounded">mario@pizzeria.com / demo123</code>
                        </div>
                        
                        <div class="flex justify-between items-center">
                            <span><i class="fas fa-cut mr-2 text-pink-400"></i>Salone Laura:</span>
                            <code class="bg-black/30 px-2 py-1 rounded">laura@salone.com / demo123</code>
                        </div>
                        
                        <div class="flex justify-between items-center">
                            <span><i class="fas fa-dumbbell mr-2 text-orange-400"></i>FitZone Gym:</span>
                            <code class="bg-black/30 px-2 py-1 rounded">info@fitzone.com / demo123</code>
                        </div>
                    </div>
                </div>

                <!-- Footer -->
                <p class="text-center text-gray-400 text-sm">
                    Powered by <strong>Cloudflare Pages</strong> + <strong>Hono</strong> + <strong>D1 Database</strong>
                </p>

            </div>
        </div>

        <!-- JavaScript -->
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/auth.js"></script>
    </body>
    </html>
  `)
})

/**
 * GET /admin - Super Admin Dashboard
 */
app.get('/admin', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Super Admin Dashboard - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    </head>
    <body class="bg-gray-100">
        <div id="admin-dashboard" class="min-h-screen">
            <!-- Dashboard content will be loaded here -->
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/admin-dashboard.js"></script>
    </body>
    </html>
  `)
})

/**
 * GET /dashboard - Cliente Commerciale Dashboard  
 */
app.get('/dashboard', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dashboard Cliente - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    </head>
    <body class="bg-gray-50">
        <div id="client-dashboard" class="min-h-screen">
            <!-- Dashboard content will be loaded here -->
        </div>
        
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/client-dashboard.js"></script>
    </body>
    </html>
  `)
})

// ============================================
// LANDING PAGE GIOCO (End Users)
// ============================================

/**
 * GET /play/:slug - Landing page gioco per End Users
 */
app.get('/play/:slug', async (c) => {
  try {
    const slug = c.req.param('slug')
    const { DB } = c.env

    // Ottieni campagna attiva
    const campaign = await DB.prepare(\`
      SELECT c.*, cc.business_name, cc.business_category, cc.logo_url,
             cc.primary_color, cc.secondary_color
      FROM campaigns c
      JOIN commercial_clients cc ON c.client_id = cc.id
      WHERE c.landing_page_slug = ? AND c.is_active = TRUE
      AND datetime('now') BETWEEN c.start_date AND c.end_date
    \`).bind(slug).first()

    if (!campaign) {
      return c.html(\`
        <html><body>
          <div style="text-align: center; margin-top: 100px;">
            <h1>Campagna non trovata o scaduta</h1>
            <p>La campagna che stai cercando non esiste o è terminata.</p>
          </div>
        </body></html>
      \`)
    }

    return c.html(\`
      <!DOCTYPE html>
      <html lang="it">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Gratta e Vinci - \${(campaign as any).business_name}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
          <style>
            :root {
              --primary-color: \${(campaign as any).primary_color || '#8B0000'};
              --secondary-color: \${(campaign as any).secondary_color || '#FFD700'};
            }
          </style>
      </head>
      <body class="bg-gradient-to-br from-gray-900 to-gray-800 min-h-screen">
          <div id="game-container" class="min-h-screen">
              <!-- Game content will be loaded here -->
          </div>
          
          <script>
            window.CAMPAIGN_DATA = \${JSON.stringify(campaign)};
          </script>
          <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
          <script src="/static/game-engine.js"></script>
      </body>
      </html>
    \`)
  } catch (error) {
    console.error('Landing page error:', error)
    return c.html(\`
      <html><body>
        <div style="text-align: center; margin-top: 100px;">
          <h1>Errore</h1>
          <p>Si è verificato un errore durante il caricamento della campagna.</p>
        </div>
      </body></html>
    \`)
  }
})

// ============================================
// ERROR HANDLING
// ============================================

app.notFound((c) => {
  return c.html(\`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>404 - Pagina non trovata</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 flex items-center justify-center min-h-screen">
        <div class="text-center">
            <h1 class="text-6xl font-bold text-gray-800 mb-4">404</h1>
            <p class="text-xl text-gray-600 mb-8">Pagina non trovata</p>
            <a href="/" class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded">
                Torna alla Home
            </a>
        </div>
    </body>
    </html>
  \`, 404)
})

app.onError((err, c) => {
  console.error('App error:', err)
  return c.json({ error: 'Internal server error' }, 500)
})

export default app
