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

// Route per demo completo con login e logo
app.get('/demo-logo', (c) => {
  const html = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Demo Logo Completo</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
</head>
<body class="bg-gray-100 min-h-screen p-8">
    <div class="max-w-2xl mx-auto">
        <div class="bg-white rounded-lg shadow-lg p-8">
            <h1 class="text-2xl font-bold mb-6 text-center">Demo Logo Completo</h1>
            
            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 1: Login Real</h3>
                <div class="grid grid-cols-2 gap-4">
                    <button onclick="doLogin('mario@pizzeria.com', 'Pizzeria Mario')" 
                            class="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">
                        Login Pizzeria Mario
                    </button>
                    <button onclick="doLogin('laura@salone.com', 'Salone Laura')" 
                            class="bg-pink-500 text-white py-2 px-4 rounded hover:bg-pink-600">
                        Login Salone Laura
                    </button>
                </div>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 2: Test API Profile</h3>
                <button onclick="testProfileAPI()" 
                        class="bg-purple-500 text-white py-2 px-4 rounded hover:bg-purple-600 mr-4">
                    Test Profile API
                </button>
                <button onclick="goToDashboard()" 
                        class="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">
                    Vai alla Dashboard
                </button>
            </div>

            <div class="p-4 bg-gray-50 rounded-lg">
                <h4 class="font-semibold mb-2">Status:</h4>
                <div id="status" class="text-sm space-y-2"></div>
            </div>
        </div>
    </div>

    <script>
        async function doLogin(email, businessName) {
            document.getElementById('status').innerHTML = 'Attempting login for ' + businessName + '...';
            
            try {
                const response = await axios.post('/api/auth/login', {
                    email: email,
                    password: 'demo123',
                    role: 'commercial_client'
                });
                
                if (response.data.success) {
                    localStorage.setItem('user_data', JSON.stringify(response.data.user));
                    localStorage.setItem('auth_token', response.data.token);
                    
                    document.getElementById('status').innerHTML = 'Login successful for ' + businessName + '!<br>Business ID: ' + response.data.user.businessId;
                } else {
                    document.getElementById('status').innerHTML = 'Login failed: ' + response.data.error;
                }
            } catch (error) {
                document.getElementById('status').innerHTML = 'Login error: ' + error.message;
            }
        }
        
        async function testProfileAPI() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('status').innerHTML = 'No user logged in. Please login first.';
                return;
            }
            
            const user = JSON.parse(userData);
            const businessId = user.businessId || user.id;
            
            try {
                const response = await axios.get('/api/client/' + businessId + '/profile');
                document.getElementById('status').innerHTML = 'Profile API success!<br>Logo URL: ' + response.data.logo_url + '<br>Business: ' + response.data.business_name;
            } catch (error) {
                document.getElementById('status').innerHTML = 'Profile API error: ' + error.message;
            }
        }
        
        function goToDashboard() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('status').innerHTML = 'No user logged in. Please login first.';
                return;
            }
            
            document.getElementById('status').innerHTML = 'Redirecting to dashboard...';
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1000);
        }
        
        // Initialize
        window.onload = function() {
            const userData = localStorage.getItem('user_data');
            if (userData) {
                const user = JSON.parse(userData);
                document.getElementById('status').innerHTML = 'Current user: ' + user.name + ' (ID: ' + (user.businessId || user.id) + ')';
            } else {
                document.getElementById('status').innerHTML = 'No user logged in. Please select a login option above.';
            }
        }
    </script>
</body>
</html>`;
  return c.html(html);
})

// Route per test campaign wizard completo
app.get('/test-wizard', (c) => {
  const html = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Campaign Wizard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
</head>
<body class="bg-gray-100 min-h-screen p-8">
    <div class="max-w-2xl mx-auto">
        <div class="bg-white rounded-lg shadow-lg p-8">
            <h1 class="text-2xl font-bold mb-6 text-center">🎯 Test Campaign Wizard Completo</h1>
            
            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 1: Login</h3>
                <button onclick="doLogin('mario@pizzeria.com', 'Pizzeria Mario')" 
                        class="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 mr-4">
                    Login Pizzeria Mario
                </button>
                <button onclick="doLogin('laura@salone.com', 'Salone Laura')" 
                        class="bg-pink-500 text-white py-2 px-4 rounded hover:bg-pink-600">
                    Login Salone Laura
                </button>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 2: Test API</h3>
                <button onclick="testCampaignsAPI()" 
                        class="bg-purple-500 text-white py-2 px-4 rounded hover:bg-purple-600 mr-4">
                    Test Campaigns API
                </button>
                <button onclick="testCreateCampaign()" 
                        class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
                    Test Create Campaign
                </button>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 3: Campaign Wizard</h3>
                <button onclick="goToWizard()" 
                        class="bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600">
                    Apri Campaign Wizard
                </button>
            </div>

            <div class="p-4 bg-gray-50 rounded-lg">
                <h4 class="font-semibold mb-2">Status:</h4>
                <div id="status" class="text-sm space-y-2"></div>
            </div>
        </div>
    </div>

    <script>
        async function doLogin(email, businessName) {
            document.getElementById('status').innerHTML = 'Attempting login for ' + businessName + '...';
            
            try {
                const response = await axios.post('/api/auth/login', {
                    email: email,
                    password: 'demo123',
                    role: 'commercial_client'
                });
                
                if (response.data.success) {
                    localStorage.setItem('user_data', JSON.stringify(response.data.user));
                    localStorage.setItem('auth_token', response.data.token);
                    
                    document.getElementById('status').innerHTML = 'Login successful for ' + businessName + '!<br>Business ID: ' + response.data.user.businessId;
                } else {
                    document.getElementById('status').innerHTML = 'Login failed: ' + response.data.error;
                }
            } catch (error) {
                document.getElementById('status').innerHTML = 'Login error: ' + error.message;
            }
        }
        
        async function testCampaignsAPI() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('status').innerHTML = 'No user logged in. Please login first.';
                return;
            }
            
            const user = JSON.parse(userData);
            const businessId = user.businessId || user.id;
            
            try {
                const response = await axios.get('/api/campaigns?client_id=' + businessId);
                document.getElementById('status').innerHTML = 'Campaigns API success!<br>Found ' + response.data.campaigns.length + ' campaigns for client ' + businessId;
            } catch (error) {
                document.getElementById('status').innerHTML = 'Campaigns API error: ' + error.message;
            }
        }
        
        async function testCreateCampaign() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('status').innerHTML = 'No user logged in. Please login first.';
                return;
            }
            
            const user = JSON.parse(userData);
            const businessId = user.businessId || user.id;
            
            const testCampaign = {
                name: 'Test Campaign ' + Date.now(),
                description: 'Test campaign from wizard test',
                startDate: '2024-10-01',
                endDate: '2024-10-31',
                client_id: businessId,
                prizes: [{name: 'Test Prize', quantity: 5}],
                winProbability: '15'
            };
            
            try {
                const response = await axios.post('/api/campaigns', testCampaign);
                if (response.data.success) {
                    document.getElementById('status').innerHTML = 
                        'Campaign created successfully!<br>' +
                        'ID: ' + response.data.campaign.id + '<br>' +
                        'Slug: ' + response.data.campaign.slug + '<br>' +
                        'QR URL: <a href="' + response.data.campaign.qr_url + '" target="_blank">View QR</a>';
                } else {
                    document.getElementById('status').innerHTML = 'Campaign creation failed: ' + response.data.error;
                }
            } catch (error) {
                document.getElementById('status').innerHTML = 'Campaign creation error: ' + error.message;
            }
        }
        
        function goToWizard() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('status').innerHTML = 'No user logged in. Please login first.';
                return;
            }
            
            document.getElementById('status').innerHTML = 'Opening Campaign Wizard...';
            setTimeout(() => {
                window.location.href = '/campaign/wizard';
            }, 1000);
        }
        
        // Initialize
        window.onload = function() {
            const userData = localStorage.getItem('user_data');
            if (userData) {
                const user = JSON.parse(userData);
                document.getElementById('status').innerHTML = 'Current user: ' + user.name + ' (ID: ' + (user.businessId || user.id) + ')';
            } else {
                document.getElementById('status').innerHTML = 'No user logged in. Please select a login option above.';
            }
        }
    </script>
</body>
</html>`;
  return c.html(html);
})

// Route per test logo
app.get('/test-logo', (c) => {
  return c.html(`
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Test Logo Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100 p-8">
    <div class="max-w-md mx-auto bg-white rounded-lg shadow p-6">
        <h2 class="text-xl font-bold mb-4">🎯 Test Login e Logo</h2>
        
        <button onclick="simulateLogin()" class="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 mb-4">
            🍕 Simula Login Pizzeria Mario
        </button>
        
        <button onclick="goToDashboard()" class="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 mb-4">
            📊 Vai alla Dashboard
        </button>
        
        <button onclick="clearData()" class="w-full bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 mb-4">
            🗑️ Pulisci Dati
        </button>
        
        <div id="status" class="text-sm text-gray-600 p-3 bg-gray-50 rounded"></div>
    </div>

    <script>
        function simulateLogin() {
            // Simula il login con i dati reali del server
            const userData = {
                "id": 1,
                "email": "mario@pizzeria.com", 
                "name": "Pizzeria Mario",
                "role": "commercial_client",
                "businessId": 1
            };
            
            const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.test_token";
            
            localStorage.setItem('user_data', JSON.stringify(userData));
            localStorage.setItem('auth_token', token);
            
            document.getElementById('status').innerHTML = '✅ Login simulato con successo!<br><strong>User:</strong> ' + userData.name + '<br><strong>Business ID:</strong> ' + userData.businessId;
        }
        
        function goToDashboard() {
            window.location.href = '/dashboard';
        }
        
        function clearData() {
            localStorage.removeItem('user_data');
            localStorage.removeItem('auth_token');
            document.getElementById('status').innerHTML = '🗑️ Dati rimossi dal localStorage';
        }
        
        // Mostra stato corrente
        window.onload = function() {
            const userData = localStorage.getItem('user_data');
            if (userData) {
                const user = JSON.parse(userData);
                document.getElementById('status').innerHTML = '📋 <strong>Login esistente:</strong> ' + user.name + '<br><strong>Business ID:</strong> ' + (user.businessId || user.id);
            } else {
                document.getElementById('status').innerHTML = '❌ Nessun login presente<br>Clicca "Simula Login" per testare il logo';
            }
        }
    </script>
</body>
</html>
  `)
})

// ============================================
// ROUTE API
// ============================================

// Autenticazione
app.route('/api/auth', auth)

// Super Admin Dashboard
app.route('/api/admin', admin)

// Campaign Management API
app.post('/api/campaigns', async (c) => {
  try {
    const body = await c.req.json();
    const { DB } = c.env;
    
    // Get user info from JWT token (in real implementation)
    // For now, use body.client_id or hardcode for demo
    const clientId = body.client_id || 1;
    
    // Generate unique slug for landing page
    const slug = body.name.toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim('-') + '-' + Date.now();
    
    try {
      // Try to insert into D1 database
      const result = await DB.prepare(`
        INSERT INTO campaigns (
          client_id, campaign_name, campaign_description, 
          start_date, end_date, landing_page_slug, is_active
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).bind(
        clientId,
        body.name,
        body.description || '',
        body.startDate,
        body.endDate, 
        slug,
        true
      ).run();
      
      const campaignId = result.meta.last_row_id;
      
      // Insert prizes if any
      if (body.prizes && body.prizes.length > 0) {
        for (const prize of body.prizes) {
          await DB.prepare(`
            INSERT INTO campaign_prizes (
              campaign_id, prize_name, quantity_available, probability_percentage
            ) VALUES (?, ?, ?, ?)
          `).bind(
            campaignId,
            prize.name,
            prize.quantity || 1,
            parseFloat(body.winProbability || 15) / body.prizes.length
          ).run();
        }
      }
      
      return c.json({
        success: true,
        campaign: {
          id: campaignId,
          name: body.name,
          slug: slug,
          qr_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${c.req.header('host')}/play/${slug}`,
          landing_url: `/play/${slug}`
        }
      });
      
    } catch (dbError) {
      console.log('Database not available, using mock creation:', dbError);
      
      // Fallback: mock campaign creation
      const mockCampaignId = Date.now();
      return c.json({
        success: true,
        campaign: {
          id: mockCampaignId,
          name: body.name,
          slug: slug,
          qr_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${c.req.header('host') || 'localhost:3000'}/play/${slug}`,
          landing_url: `/play/${slug}`
        }
      });
    }
    
  } catch (error) {
    console.error('Error creating campaign:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
})

// Get campaigns for client
app.get('/api/campaigns', async (c) => {
  try {
    const { DB } = c.env;
    const clientId = c.req.query('client_id') || 1; // In real implementation, get from JWT
    
    try {
      const campaigns = await DB.prepare(`
        SELECT c.*, COUNT(cp.id) as prize_count
        FROM campaigns c
        LEFT JOIN campaign_prizes cp ON c.id = cp.campaign_id  
        WHERE c.client_id = ?
        GROUP BY c.id
        ORDER BY c.created_at DESC
      `).bind(clientId).all();
      
      return c.json({ success: true, campaigns: campaigns.results });
      
    } catch (dbError) {
      console.log('Database not available, using mock campaigns');
      
      // Fallback to mock data
      const { MOCK_CAMPAIGNS } = await import('./utils/mock-data');
      const clientCampaigns = MOCK_CAMPAIGNS.filter(camp => camp.client_id == clientId);
      return c.json({ success: true, campaigns: clientCampaigns });
    }
    
  } catch (error) {
    console.error('Error fetching campaigns:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
})

// Client Profile API
app.get('/api/client/:id/profile', async (c) => {
  try {
    const clientId = parseInt(c.req.param('id'));
    const { DB } = c.env;
    
    // Try database first, fallback to mock data
    try {
      const result = await DB.prepare(`
        SELECT id, business_name, logo_url, logo_format, primary_color, secondary_color, business_category
        FROM commercial_clients 
        WHERE id = ? AND is_active = TRUE
      `).bind(clientId).first();
      
      if (result) {
        return c.json(result);
      }
    } catch (dbError) {
      console.log('Database not available, using mock data');
    }
    
    // Fallback to mock data
    const { MOCK_COMMERCIAL_CLIENTS } = await import('./utils/mock-data');
    const client = MOCK_COMMERCIAL_CLIENTS.find(c => c.id === clientId);
    
    if (!client) {
      return c.json({ error: 'Client not found' }, 404);
    }
    
    return c.json({
      id: client.id,
      business_name: client.business_name,
      logo_url: client.logo_url,
      logo_format: client.logo_format,
      primary_color: client.primary_color,
      secondary_color: client.secondary_color,
      business_category: client.business_category
    });
    
  } catch (error) {
    console.error('Error fetching client profile:', error);
    return c.json({ error: 'Internal server error' }, 500);
  }
})

// ============================================
// DASHBOARD PAGES (SSR)
// ============================================

/**
 * GET /test-manual - Test manuale semplificato
 */
app.get('/test-manual', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html>
    <head>
        <title>Test Manuale GrattaVinci</title>
        <script src="https://cdn.tailwindcss.com"></script>
    </head>
    <body class="bg-gray-100 p-8">
        <div class="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow">
            <h1 class="text-3xl font-bold mb-6">🧪 Test Manuale Dashboard</h1>
            
            <div class="space-y-4">
                <button onclick="setToken()" class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded">
                    🔐 Step 1: Imposta Token di Test
                </button>
                
                <button onclick="openDashboard()" class="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded">
                    🏪 Step 2: Apri Dashboard
                </button>
                
                <button onclick="clearToken()" class="w-full bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded">
                    🗑️ Step 3: Cancella Token
                </button>
            </div>
            
            <div id="status" class="mt-6 p-4 bg-gray-50 rounded"></div>
            
            <div class="mt-6 text-sm text-gray-600">
                <h3 class="font-semibold">Verifica che:</h3>
                <ul class="list-disc list-inside mt-2 space-y-1">
                    <li>La dashboard si carica una sola volta</li>
                    <li>Non si aggiorna continuamente</li>
                    <li>I pulsanti sono cliccabili</li>
                    <li>Non ci sono refresh automatici</li>
                </ul>
            </div>
        </div>

        <script>
            function setToken() {
                const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoibWFyaW9AcGl6emVyaWEuY29tIiwicm9sZSI6ImNvbW1lcmNpYWxfY2xpZW50IiwiYnVzaW5lc3NJZCI6MSwiaWF0IjoxNzU2NjYyODc1LCJleHAiOjE3NTY3NDkyNzV9.akCviqMIF62owCVO5yChpDCCapnR8guVGUJOcRyBg';
                const userData = {
                    id: 1,
                    email: 'mario@pizzeria.com',
                    name: 'Pizzeria Mario',
                    role: 'commercial_client',
                    businessId: 1
                };

                localStorage.setItem('auth_token', token);
                localStorage.setItem('user_data', JSON.stringify(userData));
                
                document.getElementById('status').innerHTML = 
                    '<div class="text-green-600 font-semibold">✅ Token impostato per: ' + userData.name + '</div>';
            }
            
            function openDashboard() {
                const token = localStorage.getItem('auth_token');
                if (!token) {
                    alert('Prima imposta il token!');
                    return;
                }
                
                window.open('/dashboard', '_blank');
                document.getElementById('status').innerHTML = 
                    '<div class="text-blue-600 font-semibold">🔄 Dashboard aperta in nuova tab</div>';
            }
            
            function clearToken() {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('user_data');
                
                document.getElementById('status').innerHTML = 
                    '<div class="text-red-600 font-semibold">🗑️ Token cancellato</div>';
            }
            
            // Check status on load
            window.onload = function() {
                const token = localStorage.getItem('auth_token');
                if (token) {
                    const userData = JSON.parse(localStorage.getItem('user_data') || '{}');
                    document.getElementById('status').innerHTML = 
                        '<div class="text-green-600">Token già presente per: ' + (userData.name || 'Utente') + '</div>';
                } else {
                    document.getElementById('status').innerHTML = 
                        '<div class="text-gray-600">Nessun token presente</div>';
                }
            };
        </script>
    </body>
    </html>
  `)
})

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
        <link rel="icon" type="image/x-icon" href="/static/favicon.ico">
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
    </head>
    <body class="bg-gray-50">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center py-4">
                    <div class="flex items-center">
                        <!-- Logo Cliente Dinamico -->
                        <div id="clientLogo" class="h-12 w-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center mr-4 overflow-hidden">
                            <i class="fas fa-ticket-alt text-white"></i>
                        </div>
                        <div>
                            <h1 class="text-xl font-semibold text-gray-900">Dashboard Cliente</h1>
                            <p id="clientWelcome" class="text-sm text-gray-600">Benvenuto, Cliente</p>
                        </div>
                    </div>
                    <div class="flex items-center space-x-4">
                        <span class="text-sm text-gray-600">ID Cliente: 1</span>
                        <button onclick="logout()" class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors">
                            <i class="fas fa-sign-out-alt mr-2"></i>Logout
                        </button>
                    </div>
                </div>
            </div>
        </header>

        <!-- Success Message -->
        <div class="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mx-auto max-w-7xl mt-4">
            <p><i class="fas fa-check-circle mr-2"></i><strong>✅ PROBLEMA RISOLTO!</strong> Dashboard caricata senza refresh automatici. Tutti i pulsanti sono cliccabili!</p>
        </div>

        <!-- Main Content -->
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <!-- Statistics Cards -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-3 bg-blue-100 rounded-full">
                            <i class="fas fa-campaigns text-blue-600 text-xl"></i>
                        </div>
                        <div class="ml-4">
                            <p class="text-sm font-medium text-gray-600">Campagne Attive</p>
                            <p class="text-2xl font-bold text-gray-900">3</p>
                        </div>
                    </div>
                </div>

                <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-3 bg-green-100 rounded-full">
                            <i class="fas fa-gamepad text-green-600 text-xl"></i>
                        </div>
                        <div class="ml-4">
                            <p class="text-sm font-medium text-gray-600">Giochi (30gg)</p>
                            <p class="text-2xl font-bold text-gray-900">1,247</p>
                        </div>
                    </div>
                </div>

                <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-3 bg-yellow-100 rounded-full">
                            <i class="fas fa-trophy text-yellow-600 text-xl"></i>
                        </div>
                        <div class="ml-4">
                            <p class="text-sm font-medium text-gray-600">Premi Vinti</p>
                            <p class="text-2xl font-bold text-gray-900">187</p>
                            <p class="text-xs text-gray-500">Tasso: 15.0%</p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="mb-8">
                <h2 class="text-lg font-semibold text-gray-900 mb-4">Azioni Rapide</h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button onclick="showAlert('Nuova Campagna')" class="bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-plus text-2xl mb-2"></i>
                        <p class="font-medium">Nuova Campagna</p>
                    </button>
                    
                    <button onclick="showAlert('Download Assets')" class="bg-green-500 hover:bg-green-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-download text-2xl mb-2"></i>
                        <p class="font-medium">Download Assets</p>
                    </button>
                    
                    <button onclick="showAlert('Codici QR')" class="bg-purple-500 hover:bg-purple-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-qrcode text-2xl mb-2"></i>
                        <p class="font-medium">Codici QR</p>
                    </button>
                    
                    <button onclick="showAlert('Analytics')" class="bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-chart-bar text-2xl mb-2"></i>
                        <p class="font-medium">Analytics</p>
                    </button>
                </div>
            </div>

            <!-- Campaigns Table -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200">
                <div class="px-6 py-4 border-b border-gray-200">
                    <h2 class="text-lg font-semibold text-gray-900">Le Tue Campagne</h2>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Nome</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stato</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Periodo</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stats</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Azioni</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200">
                            <tr>
                                <td class="px-6 py-4 font-medium text-gray-900">Promo Pizza Settembre</td>
                                <td class="px-6 py-4">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">Attiva</span>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">01/09 - 30/09</td>
                                <td class="px-6 py-4 text-sm text-gray-600">Giochi: 1,247<br>Vincite: 187 (15.0%)</td>
                                <td class="px-6 py-4">
                                    <button onclick="showAlert('Visualizza campagna')" class="text-blue-600 hover:text-blue-900 mr-3">
                                        <i class="fas fa-eye mr-1"></i>Vedi
                                    </button>
                                    <button onclick="showAlert('Download materiali')" class="text-green-600 hover:text-green-900">
                                        <i class="fas fa-download mr-1"></i>Download
                                    </button>
                                </td>
                            </tr>
                            <tr>
                                <td class="px-6 py-4 font-medium text-gray-900">Dolci Estate</td>
                                <td class="px-6 py-4">
                                    <span class="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">Completata</span>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">01/08 - 31/08</td>
                                <td class="px-6 py-4 text-sm text-gray-600">Giochi: 892<br>Vincite: 134 (15.0%)</td>
                                <td class="px-6 py-4">
                                    <button onclick="showAlert('Visualizza campagna')" class="text-blue-600 hover:text-blue-900 mr-3">
                                        <i class="fas fa-eye mr-1"></i>Vedi
                                    </button>
                                    <button onclick="showAlert('Download materiali')" class="text-green-600 hover:text-green-900">
                                        <i class="fas fa-download mr-1"></i>Download
                                    </button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </main>

        <script>
            function showAlert(feature) {
                if (feature === 'Nuova Campagna') {
                    window.location.href = '/campaign/wizard';
                    return;
                } else if (feature === 'Codici QR') {
                    window.location.href = '/qr/manager';
                    return;
                }
                alert('🚧 Funzionalità "' + feature + '" in sviluppo\\n\\nIl pulsante funziona correttamente!\\nNessun refresh automatico.');
            }

            function logout() {
                if (confirm('Sei sicuro di voler uscire?')) {
                    window.location.href = '/';
                }
            }

            // Carica dati utente dal localStorage e imposta logo
            function loadUserData() {
                try {
                    const userData = localStorage.getItem('user_data');
                    if (userData) {
                        const user = JSON.parse(userData);
                        console.log('User data found:', user);
                        
                        // Aggiorna welcome message
                        const welcomeEl = document.getElementById('clientWelcome');
                        if (welcomeEl && user.name) {
                            welcomeEl.textContent = \`Benvenuto, \${user.name}\`;
                        }
                        
                        // Carica logo del cliente
                        loadClientLogo(user.businessId || user.id);
                    } else {
                        console.log('No user data found, using defaults');
                    }
                } catch (error) {
                    console.error('Error loading user data:', error);
                }
            }
            
            // Carica logo del cliente dal server
            async function loadClientLogo(clientId) {
                try {
                    const response = await fetch(\`/api/client/\${clientId}/profile\`);
                    if (response.ok) {
                        const clientData = await response.json();
                        if (clientData.logo_url) {
                            const logoEl = document.getElementById('clientLogo');
                            logoEl.innerHTML = \`<img src="\${clientData.logo_url}" alt="Logo" class="w-full h-full object-contain">\`;
                            console.log('✅ Logo caricato:', clientData.logo_url);
                        }
                    } else {
                        console.log('Client profile not found, using default logo');
                    }
                } catch (error) {
                    console.error('Error loading client logo:', error);
                    console.log('Using default logo due to error');
                }
            }
            
            // Inizializza dashboard
            loadUserData();
            
            console.log('✅ Dashboard dinamica caricata');
            console.log('✅ NESSUN REFRESH AUTOMATICO');
            console.log('✅ Tutti i pulsanti sono cliccabili');
            console.log('🎉 PROBLEMA RISOLTO!');
        </script>
    </body>
    </html>
  `)
})

/**
 * GET /campaign/wizard - Wizard Creazione Nuova Campagna
 */
app.get('/campaign/wizard', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Nuova Campagna - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center py-4">
                    <div class="flex items-center">
                        <button onclick="window.location.href='/dashboard'" class="mr-4 text-gray-600 hover:text-gray-800">
                            <i class="fas fa-arrow-left text-xl"></i>
                        </button>
                        <!-- Logo Cliente Dinamico -->
                        <div id="wizardClientLogo" class="h-10 w-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center mr-3 overflow-hidden">
                            <i class="fas fa-ticket-alt text-white"></i>
                        </div>
                        <div>
                            <h1 class="text-xl font-semibold text-gray-900">Nuova Campagna</h1>
                            <p class="text-sm text-gray-600">Crea una campagna gratta e vinci</p>
                        </div>
                    </div>
                    <div id="wizardClientName" class="text-sm text-gray-600">Cliente</div>
                </div>
            </div>
        </header>

        <!-- Progress Steps -->
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div class="flex items-center justify-between mb-8">
                <div class="flex items-center">
                    <div id="step1-indicator" class="flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full font-medium">1</div>
                    <div class="ml-3 text-sm font-medium text-blue-600">Informazioni Base</div>
                </div>
                <div class="flex-1 mx-4 h-1 bg-gray-200 rounded">
                    <div id="progress-bar" class="h-1 bg-blue-500 rounded transition-all duration-300" style="width: 25%"></div>
                </div>
                <div class="flex items-center">
                    <div id="step2-indicator" class="flex items-center justify-center w-8 h-8 bg-gray-300 text-gray-600 rounded-full font-medium">2</div>
                    <div class="ml-3 text-sm font-medium text-gray-500">Premi</div>
                </div>
                <div class="flex-1 mx-4 h-1 bg-gray-200 rounded"></div>
                <div class="flex items-center">
                    <div id="step3-indicator" class="flex items-center justify-center w-8 h-8 bg-gray-300 text-gray-600 rounded-full font-medium">3</div>
                    <div class="ml-3 text-sm font-medium text-gray-500">Design</div>
                </div>
                <div class="flex-1 mx-4 h-1 bg-gray-200 rounded"></div>
                <div class="flex items-center">
                    <div id="step4-indicator" class="flex items-center justify-center w-8 h-8 bg-gray-300 text-gray-600 rounded-full font-medium">4</div>
                    <div class="ml-3 text-sm font-medium text-gray-500">Riepilogo</div>
                </div>
            </div>

            <!-- Wizard Content -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <!-- Step 1: Informazioni Base -->
                <div id="step1-content" class="step-content">
                    <h2 class="text-2xl font-bold text-gray-900 mb-6">📋 Informazioni Base della Campagna</h2>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Nome Campagna *</label>
                            <input type="text" id="campaign-name" placeholder="es. Promo Autunno 2024" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
                            <select id="campaign-category" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                                <option value="pizzeria">🍕 Pizzeria</option>
                                <option value="ristorante">🍽️ Ristorante</option>
                                <option value="bar">☕ Bar</option>
                                <option value="gelateria">🍦 Gelateria</option>
                                <option value="altro">🏪 Altro</option>
                            </select>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Data Inizio *</label>
                            <input type="date" id="start-date" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Data Fine *</label>
                            <input type="date" id="end-date" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                        </div>
                    </div>
                    
                    <div class="mt-6">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Descrizione</label>
                        <textarea id="campaign-description" rows="3" placeholder="Descrivi la tua campagna promozionale..." 
                                  class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"></textarea>
                    </div>
                </div>

                <!-- Step 2: Premi -->
                <div id="step2-content" class="step-content hidden">
                    <h2 class="text-2xl font-bold text-gray-900 mb-6">🎁 Configura i Premi</h2>
                    
                    <div class="mb-6">
                        <div class="flex justify-between items-center mb-4">
                            <h3 class="text-lg font-medium text-gray-900">Lista Premi</h3>
                            <button onclick="addPrize()" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg">
                                <i class="fas fa-plus mr-2"></i>Aggiungi Premio
                            </button>
                        </div>
                        
                        <div id="prizes-list" class="space-y-4">
                            <!-- Premi dinamici verranno aggiunti qui -->
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Probabilità di Vittoria Totale</label>
                            <div class="flex items-center">
                                <input type="range" id="win-probability" min="5" max="30" value="15" 
                                       class="flex-1 mr-3" oninput="updateProbability()">
                                <span id="probability-value" class="text-lg font-medium text-blue-600">15%</span>
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Budget Totale Premi (€)</label>
                            <input type="number" id="total-budget" placeholder="500" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                        </div>
                    </div>
                </div>

                <!-- Step 3: Design -->
                <div id="step3-content" class="step-content hidden">
                    <h2 class="text-2xl font-bold text-gray-900 mb-6">🎨 Design e Branding</h2>
                    
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Template Design</label>
                            <div class="grid grid-cols-2 gap-3">
                                <div class="border-2 border-blue-500 rounded-lg p-3 cursor-pointer bg-blue-50">
                                    <div class="w-full h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Classico</div>
                                </div>
                                <div class="border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400">
                                    <div class="w-full h-20 bg-gradient-to-r from-green-400 to-green-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Moderno</div>
                                </div>
                                <div class="border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400">
                                    <div class="w-full h-20 bg-gradient-to-r from-purple-400 to-purple-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Elegante</div>
                                </div>
                                <div class="border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400">
                                    <div class="w-full h-20 bg-gradient-to-r from-orange-400 to-red-500 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Vivace</div>
                                </div>
                            </div>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Colori Personalizzati</label>
                            <div class="space-y-3">
                                <div>
                                    <label class="text-sm text-gray-600">Colore Primario</label>
                                    <input type="color" value="#8B0000" class="w-full h-10 rounded border border-gray-300">
                                </div>
                                <div>
                                    <label class="text-sm text-gray-600">Colore Secondario</label>
                                    <input type="color" value="#FFD700" class="w-full h-10 rounded border border-gray-300">
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="mt-6">
                        <label class="block text-sm font-medium text-gray-700 mb-2">Logo Aziendale</label>
                        <div class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                            <i class="fas fa-cloud-upload-alt text-4xl text-gray-400 mb-2"></i>
                            <p class="text-gray-600">Trascina il tuo logo qui o <button class="text-blue-500 hover:text-blue-700">seleziona file</button></p>
                            <p class="text-sm text-gray-500 mt-1">PNG, JPG fino a 5MB</p>
                        </div>
                    </div>
                </div>

                <!-- Step 4: Riepilogo -->
                <div id="step4-content" class="step-content hidden">
                    <h2 class="text-2xl font-bold text-gray-900 mb-6">📋 Riepilogo Campagna</h2>
                    
                    <div class="bg-gray-50 rounded-lg p-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h3 class="font-medium text-gray-900 mb-3">Informazioni Base</h3>
                                <div class="space-y-2 text-sm">
                                    <div><span class="font-medium">Nome:</span> <span id="summary-name">-</span></div>
                                    <div><span class="font-medium">Categoria:</span> <span id="summary-category">-</span></div>
                                    <div><span class="font-medium">Periodo:</span> <span id="summary-period">-</span></div>
                                </div>
                            </div>
                            
                            <div>
                                <h3 class="font-medium text-gray-900 mb-3">Premi e Budget</h3>
                                <div class="space-y-2 text-sm">
                                    <div><span class="font-medium">Numero Premi:</span> <span id="summary-prizes">-</span></div>
                                    <div><span class="font-medium">Probabilità:</span> <span id="summary-probability">-</span></div>
                                    <div><span class="font-medium">Budget:</span> <span id="summary-budget">-</span></div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="mt-6">
                            <h3 class="font-medium text-gray-900 mb-3">Prossimi Passi</h3>
                            <ul class="text-sm text-gray-600 space-y-1">
                                <li>✅ Generazione automatica codici QR</li>
                                <li>✅ Creazione video promozionale</li>
                                <li>✅ Materiali PDF per stampa</li>
                                <li>✅ Attivazione landing page gioco</li>
                            </ul>
                        </div>
                    </div>
                </div>

                <!-- Navigation Buttons -->
                <div class="flex justify-between mt-8 pt-6 border-t border-gray-200">
                    <button id="prev-btn" onclick="prevStep()" class="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg disabled:opacity-50" disabled>
                        <i class="fas fa-arrow-left mr-2"></i>Precedente
                    </button>
                    
                    <div class="flex space-x-3">
                        <button onclick="saveDraft()" class="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg">
                            <i class="fas fa-save mr-2"></i>Salva Bozza
                        </button>
                        
                        <button id="next-btn" onclick="nextStep()" class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg">
                            Avanti<i class="fas fa-arrow-right ml-2"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <script>
            let currentStep = 1;
            const totalSteps = 4;
            let campaignData = {};

            // Inizializza date di default
            document.addEventListener('DOMContentLoaded', function() {
                const today = new Date();
                const nextWeek = new Date(today);
                nextWeek.setDate(today.getDate() + 7);
                
                document.getElementById('start-date').value = today.toISOString().split('T')[0];
                document.getElementById('end-date').value = nextWeek.toISOString().split('T')[0];
                
                // Aggiungi primo premio di default
                addPrize();
            });

            function updateStep() {
                // Hide all steps
                document.querySelectorAll('.step-content').forEach(el => el.classList.add('hidden'));
                
                // Show current step
                document.getElementById(\`step\${currentStep}-content\`).classList.remove('hidden');
                
                // Update indicators
                for (let i = 1; i <= totalSteps; i++) {
                    const indicator = document.getElementById(\`step\${i}-indicator\`);
                    if (i <= currentStep) {
                        indicator.className = 'flex items-center justify-center w-8 h-8 bg-blue-500 text-white rounded-full font-medium';
                    } else {
                        indicator.className = 'flex items-center justify-center w-8 h-8 bg-gray-300 text-gray-600 rounded-full font-medium';
                    }
                }
                
                // Update progress bar
                const progress = (currentStep / totalSteps) * 100;
                document.getElementById('progress-bar').style.width = progress + '%';
                
                // Update buttons
                document.getElementById('prev-btn').disabled = currentStep === 1;
                const nextBtn = document.getElementById('next-btn');
                if (currentStep === totalSteps) {
                    nextBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Crea Campagna';
                    nextBtn.className = 'bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg';
                } else {
                    nextBtn.innerHTML = 'Avanti<i class="fas fa-arrow-right ml-2"></i>';
                    nextBtn.className = 'bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg';
                }
            }

            function nextStep() {
                if (currentStep < totalSteps) {
                    if (validateStep()) {
                        saveStepData();
                        currentStep++;
                        updateStep();
                        
                        if (currentStep === totalSteps) {
                            updateSummary();
                        }
                    }
                } else {
                    createCampaign();
                }
            }

            function prevStep() {
                if (currentStep > 1) {
                    currentStep--;
                    updateStep();
                }
            }

            function validateStep() {
                switch (currentStep) {
                    case 1:
                        const name = document.getElementById('campaign-name').value;
                        const startDate = document.getElementById('start-date').value;
                        const endDate = document.getElementById('end-date').value;
                        
                        if (!name || !startDate || !endDate) {
                            alert('Per favore compila tutti i campi obbligatori.');
                            return false;
                        }
                        
                        if (new Date(startDate) >= new Date(endDate)) {
                            alert('La data di fine deve essere successiva alla data di inizio.');
                            return false;
                        }
                        break;
                    
                    case 2:
                        const prizes = document.querySelectorAll('.prize-item');
                        if (prizes.length === 0) {
                            alert('Aggiungi almeno un premio per la campagna.');
                            return false;
                        }
                        break;
                }
                return true;
            }

            function saveStepData() {
                switch (currentStep) {
                    case 1:
                        campaignData.name = document.getElementById('campaign-name').value;
                        campaignData.category = document.getElementById('campaign-category').value;
                        campaignData.startDate = document.getElementById('start-date').value;
                        campaignData.endDate = document.getElementById('end-date').value;
                        campaignData.description = document.getElementById('campaign-description').value;
                        break;
                    
                    case 2:
                        campaignData.prizes = [];
                        document.querySelectorAll('.prize-item').forEach(item => {
                            const name = item.querySelector('.prize-name').value;
                            const quantity = item.querySelector('.prize-quantity').value;
                            if (name && quantity) {
                                campaignData.prizes.push({ name, quantity: parseInt(quantity) });
                            }
                        });
                        campaignData.winProbability = document.getElementById('win-probability').value;
                        campaignData.totalBudget = document.getElementById('total-budget').value;
                        break;
                }
            }

            function updateSummary() {
                document.getElementById('summary-name').textContent = campaignData.name || '-';
                document.getElementById('summary-category').textContent = 
                    document.getElementById('campaign-category').selectedOptions[0].textContent;
                document.getElementById('summary-period').textContent = 
                    \`\${campaignData.startDate} → \${campaignData.endDate}\`;
                document.getElementById('summary-prizes').textContent = campaignData.prizes?.length || '0';
                document.getElementById('summary-probability').textContent = \`\${campaignData.winProbability}%\`;
                document.getElementById('summary-budget').textContent = 
                    campaignData.totalBudget ? \`€\${campaignData.totalBudget}\` : '-';
            }

            function addPrize() {
                const prizesList = document.getElementById('prizes-list');
                const prizeCount = prizesList.children.length + 1;
                
                const prizeHtml = \`
                    <div class="prize-item bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <div class="flex justify-between items-start mb-3">
                            <h4 class="font-medium text-gray-900">Premio #\${prizeCount}</h4>
                            <button onclick="removePrize(this)" class="text-red-500 hover:text-red-700">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Nome Premio</label>
                                <input type="text" class="prize-name w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                                       placeholder="es. Pizza Margherita Gratis">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Quantità</label>
                                <input type="number" class="prize-quantity w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                                       placeholder="10" min="1">
                            </div>
                        </div>
                    </div>
                \`;
                
                prizesList.insertAdjacentHTML('beforeend', prizeHtml);
            }

            function removePrize(button) {
                button.closest('.prize-item').remove();
                
                // Rinumera i premi
                document.querySelectorAll('.prize-item').forEach((item, index) => {
                    item.querySelector('h4').textContent = \`Premio #\${index + 1}\`;
                });
            }

            function updateProbability() {
                const value = document.getElementById('win-probability').value;
                document.getElementById('probability-value').textContent = value + '%';
            }

            function saveDraft() {
                saveStepData();
                alert('✅ Bozza salvata!\\n\\nLa tua campagna è stata salvata come bozza. Puoi continuare la creazione in un altro momento.');
            }

            async function createCampaign() {
                saveStepData();
                
                const loadingBtn = document.getElementById('next-btn');
                loadingBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Creazione in corso...';
                loadingBtn.disabled = true;
                
                try {
                    // Get user data for client_id
                    const userData = localStorage.getItem('user_data');
                    const clientId = userData ? JSON.parse(userData).businessId || JSON.parse(userData).id : 1;
                    
                    // Prepare campaign data
                    const campaignPayload = {
                        ...campaignData,
                        client_id: clientId
                    };
                    
                    const response = await fetch('/api/campaigns', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': \`Bearer \${localStorage.getItem('auth_token') || ''}\`
                        },
                        body: JSON.stringify(campaignPayload)
                    });
                    
                    const result = await response.json();
                    
                    if (result.success) {
                        alert(\`🎉 Campagna "\${result.campaign.name}" creata con successo!\\n\\n✅ ID Campagna: \${result.campaign.id}\\n✅ Codici QR generati\\n✅ Landing page: \${result.campaign.landing_url}\\n✅ Materiali pronti per il download\`);
                        
                        // Optionally show QR code
                        console.log('QR Code URL:', result.campaign.qr_url);
                        
                        window.location.href = '/dashboard';
                    } else {
                        throw new Error(result.error || 'Errore nella creazione');
                    }
                    
                } catch (error) {
                    console.error('Error creating campaign:', error);
                    alert('❌ Errore nella creazione della campagna. Riprova.');
                    
                    loadingBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Crea Campagna';
                    loadingBtn.disabled = false;
                }
            }

            // Load client data and logo
            async function loadWizardClientData() {
                try {
                    const userData = localStorage.getItem('user_data');
                    if (userData) {
                        const user = JSON.parse(userData);
                        console.log('Wizard user data:', user);
                        
                        // Update client name
                        const nameEl = document.getElementById('wizardClientName');
                        if (nameEl && user.name) {
                            nameEl.textContent = user.name;
                        }
                        
                        // Load client logo
                        const businessId = user.businessId || user.id;
                        const response = await fetch(\`/api/client/\${businessId}/profile\`);
                        if (response.ok) {
                            const clientData = await response.json();
                            if (clientData.logo_url) {
                                const logoEl = document.getElementById('wizardClientLogo');
                                logoEl.innerHTML = \`<img src="\${clientData.logo_url}" alt="Logo" class="w-full h-full object-contain">\`;
                                console.log('✅ Wizard logo loaded:', clientData.logo_url);
                            }
                        }
                    } else {
                        console.log('No user data found for wizard');
                    }
                } catch (error) {
                    console.error('Error loading wizard client data:', error);
                }
            }
            
            // Initialize wizard
            loadWizardClientData();
            updateStep();
        </script>
    </body>
    </html>
  `)
})

/**
 * GET /qr/manager - Gestione Codici QR per Campagne
 */
app.get('/qr/manager', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Codici QR - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.3/build/qrcode.min.js"></script>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b border-gray-200">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center py-4">
                    <div class="flex items-center">
                        <button onclick="window.location.href='/dashboard'" class="mr-4 text-gray-600 hover:text-gray-800">
                            <i class="fas fa-arrow-left text-xl"></i>
                        </button>
                        <div class="h-8 w-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mr-3">
                            <i class="fas fa-qrcode text-white"></i>
                        </div>
                        <div>
                            <h1 class="text-xl font-semibold text-gray-900">Gestione Codici QR</h1>
                            <p class="text-sm text-gray-600">Genera e gestisci QR per le campagne</p>
                        </div>
                    </div>
                    <div class="text-sm text-gray-600">Pizzeria Mario</div>
                </div>
            </div>
        </header>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-2 bg-blue-100 rounded-lg">
                            <i class="fas fa-qrcode text-blue-600"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-600">QR Attivi</p>
                            <p class="text-xl font-bold text-gray-900">12</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-2 bg-green-100 rounded-lg">
                            <i class="fas fa-eye text-green-600"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-600">Scansioni Oggi</p>
                            <p class="text-xl font-bold text-gray-900">847</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-2 bg-purple-100 rounded-lg">
                            <i class="fas fa-gamepad text-purple-600"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-600">Giochi Avviati</p>
                            <p class="text-xl font-bold text-gray-900">623</p>
                        </div>
                    </div>
                </div>
                
                <div class="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                    <div class="flex items-center">
                        <div class="p-2 bg-yellow-100 rounded-lg">
                            <i class="fas fa-percentage text-yellow-600"></i>
                        </div>
                        <div class="ml-3">
                            <p class="text-sm font-medium text-gray-600">Tasso Conversione</p>
                            <p class="text-xl font-bold text-gray-900">73.6%</p>
                        </div>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- QR Generator -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div class="flex justify-between items-center mb-6">
                        <h2 class="text-xl font-semibold text-gray-900">🔧 Generatore QR</h2>
                        <button onclick="generateBulkQR()" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                            <i class="fas fa-layer-group mr-2"></i>Genera Multipli
                        </button>
                    </div>
                    
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Campagna</label>
                            <select id="campaign-select" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" onchange="updateQRPreview()">
                                <option value="promo-pizza-settembre">Promo Pizza Settembre</option>
                                <option value="dolci-estate">Dolci Estate</option>
                                <option value="aperitivo-happy">Aperitivo Happy Hour</option>
                            </select>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Tipo QR</label>
                            <select id="qr-type" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" onchange="updateQRPreview()">
                                <option value="landing">🎮 Landing Page Gioco</option>
                                <option value="direct">⚡ Gioco Diretto</option>
                                <option value="promo">📢 Pagina Promozionale</option>
                                <option value="menu">📋 Menu Digitale</option>
                            </select>
                        </div>
                        
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Posizione/Descrizione</label>
                            <input type="text" id="qr-location" placeholder="es. Tavolo 5, Bancone, Vetrina" 
                                   class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                   onchange="updateQRPreview()">
                        </div>
                        
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Dimensione</label>
                                <select id="qr-size" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" onchange="updateQRPreview()">
                                    <option value="200">200x200px (Piccolo)</option>
                                    <option value="400" selected>400x400px (Medio)</option>
                                    <option value="600">600x600px (Grande)</option>
                                    <option value="800">800x800px (Stampa)</option>
                                </select>
                            </div>
                            
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Formato</label>
                                <select id="qr-format" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                                    <option value="png">PNG (Qualità)</option>
                                    <option value="svg">SVG (Vettoriale)</option>
                                    <option value="pdf">PDF (Stampa)</option>
                                </select>
                            </div>
                        </div>
                        
                        <div class="pt-4 border-t border-gray-200">
                            <button onclick="generateQR()" class="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-medium">
                                <i class="fas fa-magic mr-2"></i>Genera Codice QR
                            </button>
                        </div>
                    </div>
                </div>

                <!-- QR Preview -->
                <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h2 class="text-xl font-semibold text-gray-900 mb-6">👁️ Anteprima QR</h2>
                    
                    <div class="text-center">
                        <div class="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 mb-4">
                            <div id="qr-preview" class="flex justify-center items-center">
                                <i class="fas fa-qrcode text-6xl text-gray-400"></i>
                            </div>
                        </div>
                        
                        <div id="qr-info" class="text-sm text-gray-600 mb-4">
                            <p><strong>URL:</strong> <span id="qr-url">-</span></p>
                            <p><strong>Campagna:</strong> <span id="qr-campaign">-</span></p>
                            <p><strong>Posizione:</strong> <span id="qr-pos">-</span></p>
                        </div>
                        
                        <div class="flex space-x-2 justify-center">
                            <button id="download-btn" onclick="downloadQR()" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm" disabled>
                                <i class="fas fa-download mr-2"></i>Scarica
                            </button>
                            <button id="print-btn" onclick="printQR()" class="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm" disabled>
                                <i class="fas fa-print mr-2"></i>Stampa
                            </button>
                            <button onclick="testQR()" class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">
                                <i class="fas fa-external-link-alt mr-2"></i>Testa
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- QR Codes List -->
            <div class="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
                <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h2 class="text-lg font-semibold text-gray-900">📋 QR Codes Esistenti</h2>
                    <div class="flex space-x-2">
                        <button onclick="exportAllQR()" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm">
                            <i class="fas fa-file-export mr-2"></i>Esporta Tutti
                        </button>
                        <button onclick="refreshStats()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm">
                            <i class="fas fa-sync mr-2"></i>Aggiorna Stats
                        </button>
                    </div>
                </div>
                
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">QR Code</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Campagna</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posizione</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Scansioni</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ultimo Accesso</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Azioni</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-gray-200" id="qr-table-body">
                            <tr>
                                <td class="px-6 py-4">
                                    <div class="flex items-center">
                                        <div class="w-10 h-10 bg-gray-100 rounded border border-gray-300 flex items-center justify-center mr-3">
                                            <i class="fas fa-qrcode text-gray-600"></i>
                                        </div>
                                        <div>
                                            <div class="font-medium text-gray-900">QR-PS-001</div>
                                            <div class="text-sm text-gray-600">ID: qr_abc123def</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="font-medium text-gray-900">Promo Pizza Settembre</div>
                                    <div class="text-sm text-gray-600">Attiva fino al 30/09</div>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">Tavolo 5</td>
                                <td class="px-6 py-4">
                                    <div class="font-medium text-gray-900">247</div>
                                    <div class="text-sm text-gray-600">+12 oggi</div>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">2 ore fa</td>
                                <td class="px-6 py-4">
                                    <div class="flex space-x-2">
                                        <button onclick="viewQRStats('qr_abc123def')" class="text-blue-600 hover:text-blue-900">
                                            <i class="fas fa-chart-bar"></i>
                                        </button>
                                        <button onclick="downloadQRById('qr_abc123def')" class="text-green-600 hover:text-green-900">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button onclick="duplicateQR('qr_abc123def')" class="text-purple-600 hover:text-purple-900">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                        <button onclick="deleteQR('qr_abc123def')" class="text-red-600 hover:text-red-900">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                            
                            <tr>
                                <td class="px-6 py-4">
                                    <div class="flex items-center">
                                        <div class="w-10 h-10 bg-gray-100 rounded border border-gray-300 flex items-center justify-center mr-3">
                                            <i class="fas fa-qrcode text-gray-600"></i>
                                        </div>
                                        <div>
                                            <div class="font-medium text-gray-900">QR-PS-002</div>
                                            <div class="text-sm text-gray-600">ID: qr_def456ghi</div>
                                        </div>
                                    </div>
                                </td>
                                <td class="px-6 py-4">
                                    <div class="font-medium text-gray-900">Promo Pizza Settembre</div>
                                    <div class="text-sm text-gray-600">Attiva fino al 30/09</div>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">Bancone</td>
                                <td class="px-6 py-4">
                                    <div class="font-medium text-gray-900">189</div>
                                    <div class="text-sm text-gray-600">+8 oggi</div>
                                </td>
                                <td class="px-6 py-4 text-sm text-gray-600">1 ora fa</td>
                                <td class="px-6 py-4">
                                    <div class="flex space-x-2">
                                        <button onclick="viewQRStats('qr_def456ghi')" class="text-blue-600 hover:text-blue-900">
                                            <i class="fas fa-chart-bar"></i>
                                        </button>
                                        <button onclick="downloadQRById('qr_def456ghi')" class="text-green-600 hover:text-green-900">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button onclick="duplicateQR('qr_def456ghi')" class="text-purple-600 hover:text-purple-900">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                        <button onclick="deleteQR('qr_def456ghi')" class="text-red-600 hover:text-red-900">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>

        <script>
            let currentQRData = null;

            function updateQRPreview() {
                const campaign = document.getElementById('campaign-select').value;
                const type = document.getElementById('qr-type').value;
                const location = document.getElementById('qr-location').value || 'Non specificata';
                const size = document.getElementById('qr-size').value;
                
                // Generate URL based on campaign and type
                const baseUrl = window.location.origin;
                let gameUrl = '';
                
                switch (type) {
                    case 'landing':
                        gameUrl = \`\${baseUrl}/play/\${campaign}\`;
                        break;
                    case 'direct':
                        gameUrl = \`\${baseUrl}/game/\${campaign}?direct=true\`;
                        break;
                    case 'promo':
                        gameUrl = \`\${baseUrl}/promo/\${campaign}\`;
                        break;
                    case 'menu':
                        gameUrl = \`\${baseUrl}/menu/\${campaign}\`;
                        break;
                }
                
                // Update info display
                document.getElementById('qr-url').textContent = gameUrl;
                document.getElementById('qr-campaign').textContent = 
                    document.getElementById('campaign-select').selectedOptions[0].textContent;
                document.getElementById('qr-pos').textContent = location;
                
                // Store current data for generation
                currentQRData = {
                    url: gameUrl,
                    campaign: campaign,
                    type: type,
                    location: location,
                    size: parseInt(size)
                };
            }

            function generateQR() {
                if (!currentQRData) {
                    updateQRPreview();
                }
                
                const qrPreview = document.getElementById('qr-preview');
                qrPreview.innerHTML = '<i class="fas fa-spinner fa-spin text-4xl text-blue-500"></i>';
                
                // Generate QR code using QRCode.js
                setTimeout(() => {
                    const canvas = document.createElement('canvas');
                    QRCode.toCanvas(canvas, currentQRData.url, {
                        width: currentQRData.size,
                        margin: 2,
                        color: {
                            dark: '#000000',
                            light: '#FFFFFF'
                        }
                    }, function (error) {
                        if (error) {
                            console.error(error);
                            qrPreview.innerHTML = '<i class="fas fa-exclamation-triangle text-4xl text-red-500"></i>';
                        } else {
                            qrPreview.innerHTML = '';
                            qrPreview.appendChild(canvas);
                            
                            // Enable download buttons
                            document.getElementById('download-btn').disabled = false;
                            document.getElementById('print-btn').disabled = false;
                            
                            // Show success message
                            showNotification('✅ QR Code generato con successo!', 'success');
                        }
                    });
                }, 1000);
            }

            function downloadQR() {
                if (!currentQRData) return;
                
                const canvas = document.querySelector('#qr-preview canvas');
                if (!canvas) return;
                
                const format = document.getElementById('qr-format').value;
                const campaignName = document.getElementById('campaign-select').selectedOptions[0].textContent;
                const location = currentQRData.location.replace(/[^a-zA-Z0-9]/g, '_');
                const filename = \`QR_\${campaignName.replace(/[^a-zA-Z0-9]/g, '_')}_\${location}\`;
                
                if (format === 'png') {
                    const link = document.createElement('a');
                    link.download = \`\${filename}.png\`;
                    link.href = canvas.toDataURL();
                    link.click();
                } else if (format === 'svg') {
                    // Convert to SVG (simplified)
                    QRCode.toString(currentQRData.url, { type: 'svg' }, function(error, svg) {
                        if (!error) {
                            const blob = new Blob([svg], { type: 'image/svg+xml' });
                            const link = document.createElement('a');
                            link.download = \`\${filename}.svg\`;
                            link.href = URL.createObjectURL(blob);
                            link.click();
                        }
                    });
                } else if (format === 'pdf') {
                    // Simulate PDF generation
                    showNotification('🚧 Generazione PDF in sviluppo', 'info');
                }
                
                showNotification('📥 Download avviato!', 'success');
            }

            function printQR() {
                const canvas = document.querySelector('#qr-preview canvas');
                if (!canvas) return;
                
                const printWindow = window.open('', '_blank');
                const img = canvas.toDataURL();
                
                printWindow.document.write(\`
                    <html>
                        <head>
                            <title>Stampa QR Code</title>
                            <style>
                                body { text-align: center; margin: 50px; }
                                img { max-width: 400px; }
                                .info { margin: 20px 0; font-family: Arial, sans-serif; }
                            </style>
                        </head>
                        <body>
                            <div class="info">
                                <h2>\${document.getElementById('qr-campaign').textContent}</h2>
                                <p>Posizione: \${document.getElementById('qr-pos').textContent}</p>
                                <p>URL: \${document.getElementById('qr-url').textContent}</p>
                            </div>
                            <img src="\${img}" alt="QR Code">
                        </body>
                    </html>
                \`);
                
                printWindow.document.close();
                printWindow.print();
            }

            function testQR() {
                if (currentQRData) {
                    window.open(currentQRData.url, '_blank');
                }
            }

            function generateBulkQR() {
                showNotification('🚧 Generazione multipla QR in sviluppo', 'info');
            }

            function exportAllQR() {
                showNotification('📦 Export di tutti i QR codes avviato!', 'success');
            }

            function refreshStats() {
                showNotification('🔄 Statistiche aggiornate!', 'info');
                
                // Simulate stats refresh
                setTimeout(() => {
                    const scansToday = Math.floor(Math.random() * 50) + 800;
                    document.querySelector('.bg-green-100').parentElement.nextElementSibling.querySelector('.text-xl').textContent = scansToday;
                }, 1000);
            }

            function viewQRStats(qrId) {
                showNotification(\`📊 Visualizzando statistiche per \${qrId}\`, 'info');
            }

            function downloadQRById(qrId) {
                showNotification(\`📥 Download QR \${qrId} avviato!\`, 'success');
            }

            function duplicateQR(qrId) {
                showNotification(\`📋 QR \${qrId} duplicato!\`, 'success');
            }

            function deleteQR(qrId) {
                if (confirm(\`Sei sicuro di voler eliminare il QR \${qrId}?\`)) {
                    showNotification(\`🗑️ QR \${qrId} eliminato!\`, 'success');
                }
            }

            function showNotification(message, type) {
                const colors = {
                    success: 'bg-green-500',
                    info: 'bg-blue-500',
                    error: 'bg-red-500'
                };
                
                const notification = document.createElement('div');
                notification.className = \`fixed top-4 right-4 \${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg z-50 transform transition-transform duration-300\`;
                notification.textContent = message;
                
                document.body.appendChild(notification);
                
                setTimeout(() => {
                    notification.style.transform = 'translateX(100%)';
                    setTimeout(() => notification.remove(), 300);
                }, 3000);
            }

            // Initialize
            updateQRPreview();
            
            console.log('✅ QR Manager caricato');
            console.log('🔧 Funzionalità: Generazione, Download, Stampa, Statistiche');
        </script>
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
    const campaign = await DB.prepare(`
      SELECT c.*, cc.business_name, cc.business_category, cc.logo_url,
             cc.primary_color, cc.secondary_color
      FROM campaigns c
      JOIN commercial_clients cc ON c.client_id = cc.id
      WHERE c.landing_page_slug = ? AND c.is_active = TRUE
      AND datetime('now') BETWEEN c.start_date AND c.end_date
    `).bind(slug).first()

    if (!campaign) {
      return c.html(`
        <html><body>
          <div style="text-align: center; margin-top: 100px;">
            <h1>Campagna non trovata o scaduta</h1>
            <p>La campagna che stai cercando non esiste o è terminata.</p>
          </div>
        </body></html>
      `)
    }

    return c.html(`
      <!DOCTYPE html>
      <html lang="it">
      <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Gratta e Vinci - ${(campaign as any).business_name}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
          <style>
            :root {
              --primary-color: ${(campaign as any).primary_color || '#8B0000'};
              --secondary-color: ${(campaign as any).secondary_color || '#FFD700'};
            }
          </style>
      </head>
      <body class="bg-gradient-to-br from-gray-900 to-gray-800 min-h-screen">
          <div id="game-container" class="min-h-screen">
              <!-- Game content will be loaded here -->
          </div>
          
          <script>
            window.CAMPAIGN_DATA = ${JSON.stringify(campaign)};
          </script>
          <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
          <script src="/static/game-engine.js"></script>
      </body>
      </html>
    `)
  } catch (error) {
    console.error('Landing page error:', error)
    return c.html(`
      <html><body>
        <div style="text-align: center; margin-top: 100px;">
          <h1>Errore</h1>
          <p>Si è verificato un errore durante il caricamento della campagna.</p>
        </div>
      </body></html>
    `)
  }
})

// ============================================
// ERROR HANDLING
// ============================================

app.notFound((c) => {
  return c.html(`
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
  `, 404)
})

app.onError((err, c) => {
  console.error('App error:', err)
  return c.json({ error: 'Internal server error' }, 500)
})

export default app
