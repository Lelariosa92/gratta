import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
import type { CloudflareBindings } from './types'
import { auth } from './routes/auth'
import { admin } from './routes/admin'

// Global storage for dynamically created campaigns (in-memory for demo)
const DYNAMIC_CAMPAIGNS: any[] = [];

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

// Debug test route
app.get('/debug', (c) => {
  return c.html(`<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Debug Test - Local</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gray-100 p-8">
    <div class="max-w-lg mx-auto bg-white p-6 rounded-lg shadow">
        <h1 class="text-xl font-bold mb-4">🔧 Debug Test</h1>
        
        <div class="space-y-4">
            <button id="test-login-btn" class="w-full bg-blue-500 text-white py-2 px-4 rounded">
                Test Login API
            </button>
            
            <button id="test-dashboard-btn" class="w-full bg-green-500 text-white py-2 px-4 rounded">
                Test Dashboard Navigation
            </button>
            
            <button id="test-wizard-btn" class="w-full bg-purple-500 text-white py-2 px-4 rounded">
                Test Campaign Wizard
            </button>
            
            <button id="clear-storage-btn" class="w-full bg-red-500 text-white py-2 px-4 rounded">
                Clear LocalStorage
            </button>
        </div>
        
        <div id="result" class="mt-4 p-3 bg-gray-50 rounded text-sm"></div>
    </div>

    <script>
        async function testLogin() {
            document.getElementById('result').innerHTML = 'Testing login...';
            
            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: 'mario@pizzeria.com',
                        password: 'demo123', 
                        role: 'commercial_client'
                    })
                });
                
                const result = await response.json();
                
                if (result.success) {
                    localStorage.setItem('user_data', JSON.stringify(result.user));
                    localStorage.setItem('auth_token', result.token);
                    document.getElementById('result').innerHTML = 
                        '✅ Login SUCCESS<br>' +
                        'User: ' + result.user.name + '<br>' +
                        'Business ID: ' + result.user.businessId;
                } else {
                    document.getElementById('result').innerHTML = '❌ Login FAILED: ' + result.error;
                }
            } catch (error) {
                document.getElementById('result').innerHTML = '❌ ERROR: ' + error.message;
            }
        }
        
        function testDashboard() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('result').innerHTML = '❌ No login data. Please test login first.';
                return;
            }
            
            document.getElementById('result').innerHTML = '🔄 Navigating to dashboard...';
            setTimeout(() => {
                window.location.href = '/dashboard';
            }, 1000);
        }
        
        function testWizard() {
            const userData = localStorage.getItem('user_data');
            if (!userData) {
                document.getElementById('result').innerHTML = '❌ No login data. Please test login first.';
                return;
            }
            
            document.getElementById('result').innerHTML = '🔄 Navigating to wizard...';
            setTimeout(() => {
                window.location.href = '/campaign/wizard';
            }, 1000);
        }
        
        function clearStorage() {
            localStorage.clear();
            document.getElementById('result').innerHTML = '🗑️ LocalStorage cleared';
        }
        
        // Show current state
        window.onload = function() {
            const userData = localStorage.getItem('user_data');
            if (userData) {
                const user = JSON.parse(userData);
                document.getElementById('result').innerHTML = 
                    '📋 Current user: ' + user.name + 
                    '<br>Business ID: ' + (user.businessId || user.id);
            } else {
                document.getElementById('result').innerHTML = '❌ No user logged in';
            }
        }
    </script>
</body>
</html>`)
})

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
                    <button id="login-mario-btn" data-email="mario@pizzeria.com" data-business="Pizzeria Mario" 
                            class="login-btn bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600">
                        Login Pizzeria Mario
                    </button>
                    <button id="login-laura-btn" data-email="laura@salone.com" data-business="Salone Laura" 
                            class="login-btn bg-pink-500 text-white py-2 px-4 rounded hover:bg-pink-600">
                        Login Salone Laura
                    </button>
                </div>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 2: Test API Profile</h3>
                <button id="test-profile-btn" 
                        class="bg-purple-500 text-white py-2 px-4 rounded hover:bg-purple-600 mr-4">
                    Test Profile API
                </button>
                <button id="goto-dashboard-btn" 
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
                <button id="wizard-mario-btn" data-email="mario@pizzeria.com" data-business="Pizzeria Mario" 
                        class="login-btn bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 mr-4">
                    Login Pizzeria Mario
                </button>
                <button id="wizard-laura-btn" data-email="laura@salone.com" data-business="Salone Laura" 
                        class="login-btn bg-pink-500 text-white py-2 px-4 rounded hover:bg-pink-600">
                    Login Salone Laura
                </button>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 2: Test API</h3>
                <button id="test-campaigns-btn" 
                        class="bg-purple-500 text-white py-2 px-4 rounded hover:bg-purple-600 mr-4">
                    Test Campaigns API
                </button>
                <button id="test-create-campaign-btn" 
                        class="bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
                    Test Create Campaign
                </button>
            </div>

            <div class="mb-8 p-4 border rounded-lg">
                <h3 class="font-semibold mb-4">Step 3: Campaign Wizard</h3>
                <button id="goto-wizard-btn" 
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
        
        <button id="simulate-login-btn" class="w-full bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600 mb-4">
            🍕 Simula Login Pizzeria Mario
        </button>
        
        <button id="goto-dashboard-logo-btn" class="w-full bg-green-500 text-white py-2 px-4 rounded hover:bg-green-600 mb-4">
            📊 Vai alla Dashboard
        </button>
        
        <button id="clear-data-btn" class="w-full bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 mb-4">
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
        
        // Mostra stato corrente e aggiungi event listener
        window.onload = function() {
            const userData = localStorage.getItem('user_data');
            if (userData) {
                const user = JSON.parse(userData);
                document.getElementById('status').innerHTML = '📋 <strong>Login esistente:</strong> ' + user.name + '<br><strong>Business ID:</strong> ' + (user.businessId || user.id);
            } else {
                document.getElementById('status').innerHTML = '❌ Nessun login presente<br>Clicca "Simula Login" per testare il logo';
            }
            
            // Event listeners
            document.getElementById('simulate-login-btn').addEventListener('click', simulateLogin);
            document.getElementById('goto-dashboard-logo-btn').addEventListener('click', goToDashboard);
            document.getElementById('clear-data-btn').addEventListener('click', clearData);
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
      const newCampaign = {
        id: mockCampaignId,
        client_id: clientId,
        campaign_name: body.name,
        campaign_description: body.description || '',
        is_active: true,
        start_date: body.startDate,
        end_date: body.endDate,
        timezone: 'Europe/Rome',
        video_url: null,
        qr_code_url: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${c.req.header('host') || 'localhost:3000'}/play/${slug}`,
        printable_pdf_url: null,
        landing_page_slug: slug,
        total_qr_scans: 0,
        total_games_played: 0,
        total_prizes_won: 0,
        conversion_rate: 0.0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        prize_count: body.prizes ? body.prizes.length : 0
      };
      
      // Add to global campaigns array
      DYNAMIC_CAMPAIGNS.push(newCampaign);
      
      return c.json({
        success: true,
        campaign: {
          id: mockCampaignId,
          name: body.name,
          slug: slug,
          qr_url: newCampaign.qr_code_url,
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
      
      // Fallback to mock data + dynamic campaigns
      const { MOCK_CAMPAIGNS } = await import('./utils/mock-data');
      const staticCampaigns = MOCK_CAMPAIGNS.filter(camp => camp.client_id == clientId);
      const dynamicCampaigns = DYNAMIC_CAMPAIGNS.filter(camp => camp.client_id == clientId);
      
      // Combine static and dynamic campaigns, with dynamic ones first
      const allCampaigns = [...dynamicCampaigns, ...staticCampaigns];
      
      return c.json({ success: true, campaigns: allCampaigns });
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
// QR CODE MANAGEMENT API
// ============================================

/**
 * GET /api/campaigns/:id/qr-codes - Lista QR codes per campagna
 */
app.get('/api/campaigns/:id/qr-codes', async (c) => {
  try {
    const campaignId = parseInt(c.req.param('id'));
    const { DB } = c.env;
    
    let qrCodes = [];
    
    try {
      // Try database first
      const result = await DB.prepare(`
        SELECT qc.*, c.campaign_name
        FROM qr_codes qc
        JOIN campaigns c ON qc.campaign_id = c.id
        WHERE qc.campaign_id = ? AND qc.is_active = TRUE
        ORDER BY qc.generated_at DESC
      `).bind(campaignId).all();
      
      qrCodes = result.results || [];
      console.log(`Found ${qrCodes.length} QR codes for campaign ${campaignId}`);
      
    } catch (dbError) {
      console.log('Database not available, using mock QR codes data');
      const { MOCK_QR_CODES } = await import('./utils/mock-data');
      qrCodes = MOCK_QR_CODES.filter(qr => qr.campaign_id === campaignId);
    }
    
    return c.json({
      success: true,
      campaign_id: campaignId,
      qr_codes: qrCodes,
      total_count: qrCodes.length
    });
    
  } catch (error) {
    console.error('Error fetching QR codes:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
})

/**
 * POST /api/campaigns/:id/qr-codes - Genera nuovo QR code
 */
app.post('/api/campaigns/:id/qr-codes', async (c) => {
  try {
    const campaignId = parseInt(c.req.param('id'));
    const body = await c.req.json();
    const { DB } = c.env;
    
    const {
      position_name,
      position_description = '',
      physical_location = '',
      max_scans_per_day = null,
      qr_size = 300,
      logo_embedded = false
    } = body;
    
    if (!position_name) {
      return c.json({ error: 'Position name is required' }, 400);
    }
    
    try {
      // Try database first
      const campaign = await DB.prepare(`
        SELECT c.*, cc.business_name 
        FROM campaigns c 
        JOIN commercial_clients cc ON c.client_id = cc.id 
        WHERE c.id = ?
      `).bind(campaignId).first();
      
      if (!campaign) {
        return c.json({ error: 'Campaign not found' }, 404);
      }
      
      // Generate unique codes
      const timestamp = Date.now();
      const businessCode = campaign.business_name.substring(0, 2).toUpperCase();
      const qrCodeId = `QR_${timestamp}_${businessCode}`;
      const shortCode = `${businessCode}${String(timestamp).slice(-3)}`;
      // Costruisci URL completo usando host header
      const protocol = c.req.header('x-forwarded-proto') || 'https';
      const host = c.req.header('host') || 'webapp.pages.dev';
      const targetUrl = `${protocol}://${host}/play/${campaign.landing_page_slug}`;
      
      // Insert new QR code
      const result = await DB.prepare(`
        INSERT INTO qr_codes (
          campaign_id, qr_code_id, short_code, target_url,
          position_name, position_description, physical_location,
          max_scans_per_day, qr_size, logo_embedded
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        campaignId, qrCodeId, shortCode, targetUrl,
        position_name, position_description, physical_location,
        max_scans_per_day, qr_size, logo_embedded ? 1 : 0
      ).run();
      
      const newQrCode = {
        id: result.meta.last_row_id,
        campaign_id: campaignId,
        qr_code_id: qrCodeId,
        short_code: shortCode,
        target_url: targetUrl,
        position_name,
        position_description,
        physical_location,
        is_active: true,
        max_scans_per_day,
        qr_size,
        logo_embedded,
        generated_at: new Date().toISOString(),
        total_scans: 0,
        total_unique_scans: 0
      };
      
      return c.json({
        success: true,
        message: 'QR code generated successfully',
        qr_code: newQrCode
      });
      
    } catch (dbError) {
      console.log('Database not available, returning mock QR code');
      
      // Mock response for development
      const timestamp = Date.now();
      const mockQrCode = {
        id: timestamp,
        campaign_id: campaignId,
        qr_code_id: `QR_${timestamp}_MOCK`,
        short_code: `MK${String(timestamp).slice(-3)}`,
        target_url: `${c.req.header('x-forwarded-proto') || 'https'}://${c.req.header('host') || 'webapp.pages.dev'}/play/promo-pizza-settembre-1`,
        position_name,
        position_description,
        physical_location,
        is_active: true,
        max_scans_per_day,
        qr_size,
        logo_embedded,
        generated_at: new Date().toISOString(),
        total_scans: 0,
        total_unique_scans: 0,
        png_file_path: `/static/qr/MK${String(timestamp).slice(-3)}.png`,
        svg_file_path: `/static/qr/MK${String(timestamp).slice(-3)}.svg`
      };
      
      return c.json({
        success: true,
        message: 'QR code generated successfully (mock mode)',
        qr_code: mockQrCode
      });
    }
    
  } catch (error) {
    console.error('Error generating QR code:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
})

/**
 * GET /api/qr-codes/:code/stats - Statistiche specifiche QR code
 */
app.get('/api/qr-codes/:code/stats', async (c) => {
  try {
    const qrCode = c.req.param('code');
    const { DB } = c.env;
    
    try {
      // Try database first
      const qrData = await DB.prepare(`
        SELECT qc.*, c.campaign_name, cc.business_name
        FROM qr_codes qc
        JOIN campaigns c ON qc.campaign_id = c.id
        JOIN commercial_clients cc ON c.client_id = cc.id
        WHERE qc.short_code = ? OR qc.qr_code_id = ?
      `).bind(qrCode, qrCode).first();
      
      if (!qrData) {
        return c.json({ error: 'QR code not found' }, 404);
      }
      
      // Get recent scans
      const recentScans = await DB.prepare(`
        SELECT scan_timestamp, geo_city, ip_address, is_unique_visitor
        FROM qr_scans 
        WHERE qr_code_id = ? 
        ORDER BY scan_timestamp DESC 
        LIMIT 50
      `).bind(qrData.id).all();
      
      // Get daily stats
      const dailyStats = await DB.prepare(`
        SELECT stat_date, total_scans, unique_scans, 
               scans_morning, scans_afternoon, scans_evening, scans_night
        FROM qr_daily_stats
        WHERE qr_code_id = ?
        ORDER BY stat_date DESC
        LIMIT 30
      `).bind(qrData.id).all();
      
      return c.json({
        success: true,
        qr_code: qrData,
        recent_scans: recentScans.results || [],
        daily_stats: dailyStats.results || [],
        summary: {
          total_scans: qrData.total_scans,
          unique_scans: qrData.total_unique_scans,
          last_scan: qrData.last_scan_at,
          avg_scans_per_day: Math.round((qrData.total_scans || 0) / 30)
        }
      });
      
    } catch (dbError) {
      console.log('Database not available, using mock QR stats');
      const { MOCK_QR_CODES, MOCK_QR_SCANS } = await import('./utils/mock-data');
      
      const mockQr = MOCK_QR_CODES.find(qr => 
        qr.short_code === qrCode || qr.qr_code_id === qrCode
      );
      
      if (!mockQr) {
        return c.json({ error: 'QR code not found' }, 404);
      }
      
      const mockScans = MOCK_QR_SCANS.filter(scan => scan.qr_code_id === mockQr.id);
      
      return c.json({
        success: true,
        qr_code: mockQr,
        recent_scans: mockScans,
        daily_stats: [
          { stat_date: '2024-09-01', total_scans: 15, unique_scans: 12, scans_morning: 3, scans_afternoon: 8, scans_evening: 4, scans_night: 0 },
          { stat_date: '2024-08-31', total_scans: 22, unique_scans: 18, scans_morning: 5, scans_afternoon: 10, scans_evening: 6, scans_night: 1 }
        ],
        summary: {
          total_scans: mockQr.total_scans,
          unique_scans: mockQr.total_unique_scans,
          last_scan: mockQr.last_scan_at,
          avg_scans_per_day: Math.round(mockQr.total_scans / 30)
        }
      });
    }
    
  } catch (error) {
    console.error('Error fetching QR stats:', error);
    return c.json({ success: false, error: 'Internal server error' }, 500);
  }
})

/**
 * GET /scan/:code - Endpoint scansione QR (tracking + redirect)
 */
app.get('/scan/:code', async (c) => {
  try {
    const shortCode = c.req.param('code');
    const { DB } = c.env;
    
    // Get client IP and user agent for tracking
    const clientIP = c.req.header('CF-Connecting-IP') || c.req.header('X-Forwarded-For') || '127.0.0.1';
    const userAgent = c.req.header('User-Agent') || '';
    const sessionId = `SCAN_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    
    try {
      // Try database first
      const qrData = await DB.prepare(`
        SELECT qc.*, c.landing_page_slug, c.campaign_name, cc.business_name
        FROM qr_codes qc
        JOIN campaigns c ON qc.campaign_id = c.id
        JOIN commercial_clients cc ON c.client_id = cc.id
        WHERE qc.short_code = ? AND qc.is_active = TRUE
      `).bind(shortCode).first();
      
      if (!qrData) {
        return c.html(`
          <h1>QR Code non trovato</h1>
          <p>Il QR code scansionato non è valido o è scaduto.</p>
        `);
      }
      
      // Check scan limits
      if (qrData.max_scans && qrData.total_scans >= qrData.max_scans) {
        return c.html(`
          <h1>Limite raggiunto</h1>
          <p>Questo QR code ha raggiunto il limite massimo di scansioni.</p>
        `);
      }
      
      // Record scan in database
      await DB.prepare(`
        INSERT INTO qr_scans (
          qr_code_id, campaign_id, scan_session_id, ip_address, user_agent,
          is_direct_scan, is_unique_visitor, redirected_successfully
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        qrData.id, qrData.campaign_id, sessionId, clientIP, userAgent,
        true, true, true
      ).run();
      
      // Redirect to game
      return c.redirect(`/play/${qrData.landing_page_slug}`);
      
    } catch (dbError) {
      console.log('Database not available, using mock QR scan');
      const { MOCK_QR_CODES } = await import('./utils/mock-data');
      
      const mockQr = MOCK_QR_CODES.find(qr => qr.short_code === shortCode);
      
      if (!mockQr) {
        return c.html(`
          <h1>QR Code non trovato</h1>
          <p>Il QR code scansionato non è valido o è scaduto.</p>
        `);
      }
      
      // Mock tracking (in production this would be stored)
      console.log('QR Scan tracked:', {
        qr_code: shortCode,
        ip: clientIP,
        user_agent: userAgent,
        timestamp: new Date().toISOString()
      });
      
      // Redirect based on mock data
      const targetSlug = mockQr.target_url.split('/play/')[1];
      return c.redirect(`/play/${targetSlug}`);
    }
    
  } catch (error) {
    console.error('Error processing QR scan:', error);
    return c.html(`
      <h1>Errore</h1>
      <p>Si è verificato un errore durante il processamento del QR code.</p>
    `);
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
                <button id="set-token-btn" class="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 px-4 rounded">
                    🔐 Step 1: Imposta Token di Test
                </button>
                
                <button id="open-dashboard-btn" class="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded">
                    🏪 Step 2: Apri Dashboard
                </button>
                
                <button id="clear-token-btn" class="w-full bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded">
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
 * GET /qr-manager - Interfaccia Gestione QR Code
 */
app.get('/qr-manager', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>QR Manager - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="/static/qrcode-real.js"></script>
        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Header -->
        <div class="bg-white shadow-sm border-b">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <div class="flex items-center space-x-4">
                        <h1 class="text-xl font-semibold text-gray-900">
                            <i class="fas fa-qrcode mr-2 text-blue-600"></i>QR Manager
                        </h1>
                    </div>
                    <div class="flex items-center space-x-4">
                        <a href="/" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-home mr-1"></i>Home
                        </a>
                        <a href="/dashboard" class="text-gray-500 hover:text-gray-700">
                            <i class="fas fa-tachometer-alt mr-1"></i>Dashboard
                        </a>
                    </div>
                </div>
            </div>
        </div>

        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                <!-- QR Generation Form -->
                <div class="bg-white rounded-lg shadow-md p-6">
                    <div class="flex items-center mb-6">
                        <i class="fas fa-plus-circle text-2xl text-green-500 mr-3"></i>
                        <h2 class="text-xl font-semibold text-gray-900">Genera Nuovo QR Code</h2>
                    </div>

                    <div class="space-y-4">
                        <!-- Campaign Selection -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Seleziona Campagna</label>
                            <select id="campaign-select" class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                                <option value="">-- Seleziona una campagna --</option>
                                <option value="promo-pizza-settembre">Promo Pizza Settembre</option>
                                <option value="dolci-estate">Dolci Estate</option>
                                <option value="aperitivo-happy">Aperitivo Happy Hour</option>
                            </select>
                        </div>

                        <!-- Location -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Nome Posizione</label>
                            <input type="text" id="location-input" placeholder="es. Ingresso Principale, Bancone, Tavolo 5" 
                                   class="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500">
                        </div>

                        <!-- QR Size -->
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Dimensione QR Code</label>
                            <select id="qr-size" class="w-full p-3 border border-gray-300 rounded-lg">
                                <option value="200">Piccolo (200x200px)</option>
                                <option value="300" selected>Medio (300x300px)</option>
                                <option value="400">Grande (400x400px)</option>
                                <option value="500">Molto Grande (500x500px)</option>
                            </select>
                        </div>

                        <!-- Preview Summary -->
                        <div id="qr-summary" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 class="font-medium text-blue-800 mb-2">
                                <i class="fas fa-info-circle mr-2"></i>Anteprima Configurazione
                            </h4>
                            <div class="text-sm text-blue-700 space-y-1">
                                <div><strong>Campagna:</strong> <span id="summary-campaign">Non selezionata</span></div>
                                <div><strong>Posizione:</strong> <span id="summary-location">Non specificata</span></div>
                                <div><strong>Dimensione:</strong> <span id="summary-size">300x300px</span></div>
                                <div><strong>URL di gioco:</strong> <span id="summary-url" class="font-mono text-xs">-</span></div>
                            </div>
                        </div>

                        <!-- Generate Button -->
                        <button id="generate-qr-btn" 
                                class="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                            <i class="fas fa-magic mr-2"></i>Genera Codice QR
                        </button>
                    </div>
                </div>

                <!-- QR Preview and Download -->
                <div class="bg-white rounded-lg shadow-md p-6">
                    <div class="flex items-center mb-6">
                        <i class="fas fa-eye text-2xl text-blue-500 mr-3"></i>
                        <h2 class="text-xl font-semibold text-gray-900">Anteprima e Download</h2>
                    </div>

                    <!-- QR Preview -->
                    <div class="text-center mb-6">
                        <div id="qr-preview" class="inline-block bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 mb-4">
                            <i class="fas fa-qrcode text-6xl text-gray-400"></i>
                            <p class="text-gray-500 mt-2">Il QR code apparirà qui</p>
                        </div>
                        
                        <div id="qr-details" class="text-sm text-gray-600 space-y-1">
                            <div><strong>URL:</strong> <span id="qr-url" class="font-mono">-</span></div>
                            <div><strong>Codice:</strong> <span id="qr-code">-</span></div>
                        </div>
                    </div>

                    <!-- Download Actions -->
                    <div class="space-y-3">
                        <button id="download-btn" disabled
                                class="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                            <i class="fas fa-download mr-2"></i>Scarica PNG
                        </button>
                        
                        <button id="print-btn" disabled
                                class="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors">
                            <i class="fas fa-print mr-2"></i>Stampa QR Code
                        </button>

                        <div class="text-xs text-gray-500 mt-2">
                            <i class="fas fa-info-circle mr-1"></i>
                            Il QR code generato contiene l'URL diretto al gioco e può essere stampato o condiviso.
                        </div>
                    </div>
                </div>
            </div>

            <!-- QR History/Stats -->
            <div class="mt-8 bg-white rounded-lg shadow-md p-6">
                <div class="flex items-center justify-between mb-6">
                    <div class="flex items-center">
                        <i class="fas fa-history text-2xl text-gray-500 mr-3"></i>
                        <h2 class="text-xl font-semibold text-gray-900">QR Code Generati Recentemente</h2>
                    </div>
                    <button id="refresh-qr-btn" class="text-blue-600 hover:text-blue-700">
                        <i class="fas fa-refresh mr-1"></i>Aggiorna
                    </button>
                </div>

                <div id="qr-history" class="space-y-3">
                    <div class="text-center text-gray-500 py-8">
                        <i class="fas fa-hourglass-half text-3xl mb-2"></i>
                        <p>Caricamento cronologia QR...</p>
                    </div>
                </div>
            </div>
        </div>

        <!-- Notification Toast -->
        <div id="notification" class="hidden fixed top-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
            <div id="notification-content" class="flex items-center">
                <div id="notification-icon" class="mr-3"></div>
                <div id="notification-text"></div>
            </div>
        </div>

        <script>
            // Global variables
            let currentQRData = {
                campaign: '',
                location: '',
                size: 300
            };

            // Initialize page
            document.addEventListener('DOMContentLoaded', function() {
                updateQRPreview();
                loadQRHistory();
                
                // Event listeners for form elements
                document.getElementById('campaign-select').onchange = updateQRPreview;
                document.getElementById('location-input').oninput = updateQRPreview;
                document.getElementById('qr-size').onchange = updateQRPreview;
                
                // Event listeners for buttons
                document.getElementById('generate-qr-btn').addEventListener('click', generateQR);
                document.getElementById('download-btn').addEventListener('click', downloadQR);
                document.getElementById('print-btn').addEventListener('click', printQR);
                document.getElementById('refresh-qr-btn').addEventListener('click', loadQRHistory);
                
                // Event listeners for QR history buttons (event delegation)
                document.getElementById('qr-history').addEventListener('click', function(e) {
                    if (e.target.classList.contains('view-qr-stats-btn')) {
                        const qrCode = e.target.dataset.shortCode;
                        viewQRStats(qrCode);
                    }
                });
            });

            function updateQRPreview() {
                const campaign = document.getElementById('campaign-select').value;
                const location = document.getElementById('location-input').value || 'Non specificata';
                const size = document.getElementById('qr-size').value;
                
                currentQRData = { campaign, location, size: parseInt(size) };
                
                // Update summary
                document.getElementById('summary-campaign').textContent = campaign || 'Non selezionata';
                document.getElementById('summary-location').textContent = location;
                document.getElementById('summary-size').textContent = size + 'x' + size + 'px';
                
                if (campaign) {
                    const baseUrl = window.location.origin;
                    const gameUrl = baseUrl + '/play/' + campaign;
                    document.getElementById('summary-url').textContent = gameUrl;
                } else {
                    document.getElementById('summary-url').textContent = '-';
                }
            }

            async function generateQR() {
                console.log('🎯 generateQR() chiamata');
                
                if (!currentQRData) {
                    console.log('📝 currentQRData non presente, aggiorno preview');
                    updateQRPreview();
                }
                
                console.log('📊 currentQRData:', currentQRData);
                
                const qrPreview = document.getElementById('qr-preview');
                qrPreview.innerHTML = '<i class="fas fa-spinner fa-spin text-4xl text-blue-500"></i>';
                
                try {
                    // Get campaign slug from select and map to ID
                    const campaignSelect = document.getElementById('campaign-select');
                    const campaignSlug = campaignSelect.value;
                    
                    if (!campaignSlug) {
                        showNotification('❌ Seleziona una campagna', 'error');
                        return;
                    }
                    
                    // Map campaign slug to ID (hardcoded for mock data)
                    const campaignMapping = {
                        'promo-pizza-settembre': 1,
                        'dolci-estate': 2,
                        'aperitivo-happy': 1  // Default to 1 for demo
                    };
                    
                    const campaignId = campaignMapping[campaignSlug] || 1;
                    
                    console.log('🎯 Campaign slug:', campaignSlug, 'mapped to ID:', campaignId);
                    
                    // Prepare QR data
                    const qrData = {
                        position_name: currentQRData.location,
                        position_description: 'QR Code per ' + currentQRData.location,
                        physical_location: 'Posizione fisica: ' + currentQRData.location,
                        qr_size: currentQRData.size,
                        logo_embedded: false
                    };
                    
                    console.log('📦 QR data da inviare:', qrData);
                    
                    // Call API to create QR code
                    console.log('🚀 Chiamata API:', '/api/campaigns/' + campaignId + '/qr-codes');
                    
                    const response = await fetch('/api/campaigns/' + campaignId + '/qr-codes', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(qrData)
                    });
                    
                    console.log('📡 Response status:', response.status);
                    const result = await response.json();
                    console.log('📄 API result:', result);
                    
                    if (result.success) {
                        console.log('✅ API call successful, generating visual QR...');
                        
                        // Try to generate visual QR code using QRCode.js
                        try {
                            const canvas = document.createElement('canvas');
                            
                            // Check if QRCode library is available
                            if (typeof QRCode === 'undefined') {
                                console.error('❌ QRCode library not loaded');
                                qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                                showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Preview not available)', 'success');
                                return;
                            }
                            
                            QRCode.toCanvas(canvas, result.qr_code.target_url, {
                                width: currentQRData.size,
                                margin: 2,
                                color: {
                                    dark: '#000000',
                                    light: '#FFFFFF'
                                }
                            }, function (error) {
                                if (error) {
                                    console.error('QRCode generation error:', error);
                                    qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                                    showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Visual preview failed)', 'success');
                                } else {
                                    console.log('✅ Visual QR generated successfully');
                                    qrPreview.innerHTML = '';
                                    qrPreview.appendChild(canvas);
                                    
                                    // Update QR details
                                    document.getElementById('qr-url').textContent = result.qr_code.target_url;
                                    document.getElementById('qr-code').textContent = result.qr_code.short_code;
                                    
                                    // Enable download buttons
                                    document.getElementById('download-btn').disabled = false;
                                    document.getElementById('print-btn').disabled = false;
                                    
                                    // Store QR info for download
                                    currentQRData.qr_code_data = result.qr_code;
                                    
                                    // Show success message
                                    showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato con successo!', 'success');
                                }
                            });
                        } catch (qrError) {
                            console.error('Exception in QR generation:', qrError);
                            qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                            showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Exception in preview)', 'success');
                        }
                    } else {
                        console.error('❌ API call failed:', result);
                        qrPreview.innerHTML = '<div class="text-center text-red-500"><i class="fas fa-exclamation-triangle text-4xl mb-2"></i><br>Errore nella generazione</div>';
                        showNotification('❌ Errore: ' + (result.error || 'Generazione fallita'), 'error');
                    }
                    
                } catch (error) {
                    console.error('❌ Exception in generateQR:', error);
                    qrPreview.innerHTML = '<div class="text-center text-red-500"><i class="fas fa-exclamation-triangle text-4xl mb-2"></i><br>Errore di connessione</div>';
                    showNotification('❌ Errore di connessione: ' + error.message, 'error');
                }
            }

            function downloadQR() {
                const canvas = document.querySelector('#qr-preview canvas');
                if (!canvas) {
                    showNotification('❌ Nessun QR code da scaricare', 'error');
                    return;
                }
                
                // Create download link
                const link = document.createElement('a');
                link.download = 'qr-code-' + (currentQRData.qr_code_data?.short_code || Date.now()) + '.png';
                link.href = canvas.toDataURL();
                link.click();
                
                showNotification('✅ QR Code scaricato!', 'success');
            }

            function printQR() {
                const canvas = document.querySelector('#qr-preview canvas');
                if (!canvas) {
                    showNotification('❌ Nessun QR code da stampare', 'error');
                    return;
                }
                
                const printWindow = window.open('', '_blank');
                printWindow.document.write('<html><head><title>Stampa QR Code</title></head><body style="text-align:center; padding:20px;">');
                printWindow.document.write('<h2>QR Code - ' + (currentQRData.location || 'Senza nome') + '</h2>');
                printWindow.document.write('<img src="' + canvas.toDataURL() + '" style="max-width:100%;">');
                printWindow.document.write('<p style="font-family:monospace; font-size:12px;">' + (currentQRData.qr_code_data?.target_url || '') + '</p>');
                printWindow.document.write('</body></html>');
                printWindow.document.close();
                printWindow.print();
                
                showNotification('✅ Finestra di stampa aperta!', 'success');
            }

            async function loadQRHistory() {
                const historyContainer = document.getElementById('qr-history');
                historyContainer.innerHTML = '<div class="text-center text-gray-500 py-4"><i class="fas fa-spinner fa-spin mr-2"></i>Caricamento...</div>';
                
                try {
                    // Mock history for now
                    setTimeout(() => {
                        const mockHistory = [
                            { short_code: 'QR_001', location: 'Ingresso Principale', campaign: 'Pizza Settembre', created_at: '2024-09-01 10:30:00', scans: 15 },
                            { short_code: 'QR_002', location: 'Bancone Bar', campaign: 'Pizza Settembre', created_at: '2024-09-01 11:15:00', scans: 8 },
                            { short_code: 'QR_003', location: 'Tavolo 5', campaign: 'Dolci Estate', created_at: '2024-08-30 16:20:00', scans: 23 }
                        ];
                        
                        historyContainer.innerHTML = mockHistory.map(qr => 
                            '<div class="flex items-center justify-between p-4 border border-gray-200 rounded-lg">' +
                            '<div class="flex-1">' +
                            '<div class="font-medium text-gray-900">' + qr.short_code + '</div>' +
                            '<div class="text-sm text-gray-600">' + qr.location + ' • ' + qr.campaign + '</div>' +
                            '<div class="text-xs text-gray-500">' + qr.created_at + '</div>' +
                            '</div>' +
                            '<div class="text-right">' +
                            '<div class="text-sm font-medium text-blue-600">' + qr.scans + ' scan</div>' +
                            '<button class="view-qr-stats-btn text-xs text-gray-500 hover:text-gray-700" data-short-code="' + qr.short_code + '">Dettagli</button>' +
                            '</div>' +
                            '</div>'
                        ).join('');
                    }, 1000);
                    
                } catch (error) {
                    console.error('Error loading QR history:', error);
                    historyContainer.innerHTML = '<div class="text-center text-red-500 py-4"><i class="fas fa-exclamation-triangle mr-2"></i>Errore nel caricamento</div>';
                }
            }

            function viewQRStats(qrCode) {
                showNotification('📊 Statistiche per ' + qrCode + ' (in sviluppo)', 'info');
            }

            function showNotification(message, type = 'info') {
                const notification = document.getElementById('notification');
                const icon = document.getElementById('notification-icon');
                const text = document.getElementById('notification-text');
                
                // Set icon and color based on type
                const config = {
                    success: { icon: 'fas fa-check-circle text-green-500', class: 'border-green-200 bg-green-50' },
                    error: { icon: 'fas fa-exclamation-circle text-red-500', class: 'border-red-200 bg-red-50' },
                    warning: { icon: 'fas fa-exclamation-triangle text-yellow-500', class: 'border-yellow-200 bg-yellow-50' },
                    info: { icon: 'fas fa-info-circle text-blue-500', class: 'border-blue-200 bg-blue-50' }
                };
                
                const cfg = config[type] || config.info;
                
                icon.className = cfg.icon;
                text.textContent = message;
                notification.className = 'fixed top-4 right-4 rounded-lg shadow-lg p-4 z-50 ' + cfg.class;
                
                notification.classList.remove('hidden');
                
                // Auto hide after 4 seconds
                setTimeout(() => {
                    notification.classList.add('hidden');
                }, 4000);
            }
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
 * GET /dashboard - Dashboard Amministrativo Completo
 */
app.get('/dashboard', async (c) => {
  // Carica statistiche dal database o mock data
  let stats = {
    activeCampaigns: 0,
    totalQRCodes: 0,
    totalScans: 0,
    totalGames: 0,
    totalPrizes: 0,
    recentCampaigns: [],
    recentQRCodes: []
  };

  try {
    const { DB } = c.env;
    
    // Prova a caricare statistiche reali dal database
    const campaignsResult = await DB.prepare('SELECT COUNT(*) as count FROM campaigns WHERE is_active = TRUE').first();
    const qrCodesResult = await DB.prepare('SELECT COUNT(*) as count FROM qr_codes').first();
    const scansResult = await DB.prepare('SELECT SUM(total_scans) as total FROM qr_codes').first();
    
    stats.activeCampaigns = campaignsResult.count || 0;
    stats.totalQRCodes = qrCodesResult.count || 0;
    stats.totalScans = scansResult.total || 0;
    
  } catch (dbError) {
    console.log('Database not available, using mock stats');
    
    // Mock statistics per development
    stats = {
      activeCampaigns: 3,
      totalQRCodes: 15,
      totalScans: 1247,
      totalGames: 1198,
      totalPrizes: 187,
      recentCampaigns: [
        { id: 1, name: 'Promo Pizza Settembre', status: 'active', qr_count: 8, scans: 456 },
        { id: 2, name: 'Dolci Estate', status: 'inactive', qr_count: 5, scans: 321 },
        { id: 3, name: 'Aperitivo Happy Hour', status: 'active', qr_count: 2, scans: 89 }
      ],
      recentQRCodes: [
        { code: 'QR_001', location: 'Ingresso Principale', campaign: 'Pizza Settembre', scans: 45, created: '2024-09-01' },
        { code: 'QR_002', location: 'Bancone Bar', campaign: 'Pizza Settembre', scans: 32, created: '2024-09-01' },
        { code: 'QR_003', location: 'Tavolo 5', campaign: 'Dolci Estate', scans: 28, created: '2024-08-30' }
      ]
    };
  }

  return c.html(`
    <!DOCTYPE html>
    <html lang="it">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dashboard Amministrativo - GrattaVinci Pro</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    </head>
    <body class="bg-gray-50 min-h-screen">
        <!-- Header Navigation -->
        <header class="bg-white shadow-sm border-b">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <div class="flex items-center space-x-8">
                        <div class="flex items-center">
                            <div class="h-10 w-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                                <i class="fas fa-crown text-white"></i>
                            </div>
                            <div>
                                <h1 class="text-xl font-bold text-gray-900">GrattaVinci Pro</h1>
                                <p class="text-xs text-gray-500">Dashboard Amministrativo</p>
                            </div>
                        </div>
                        
                        <!-- Navigation Menu -->
                        <nav class="hidden md:flex space-x-6">
                            <a href="#overview" data-section="overview" class="nav-link section-link text-blue-600 border-b-2 border-blue-600 px-3 py-2 text-sm font-medium">
                                <i class="fas fa-tachometer-alt mr-1"></i>Panoramica
                            </a>
                            <a href="#campaigns" data-section="campaigns" class="nav-link section-link text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">
                                <i class="fas fa-bullhorn mr-1"></i>Campagne
                            </a>
                            <a href="#qr-codes" data-section="qr-codes" class="nav-link section-link text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">
                                <i class="fas fa-qrcode mr-1"></i>QR Codes
                            </a>
                            <a href="#analytics" data-section="analytics" class="nav-link section-link text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium">
                                <i class="fas fa-chart-line mr-1"></i>Analytics
                            </a>
                        </nav>
                    </div>
                    
                    <div class="flex items-center space-x-4">
                        <div class="relative">
                            <button id="notifications-btn" class="p-2 text-gray-400 hover:text-gray-500">
                                <i class="fas fa-bell"></i>
                                <span class="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
                            </button>
                        </div>
                        <a href="/qr-manager" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                            <i class="fas fa-plus mr-2"></i>Nuovo QR
                        </a>
                        <button id="logout-btn" class="text-gray-500 hover:text-gray-700 p-2">
                            <i class="fas fa-sign-out-alt"></i>
                        </button>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
            <!-- Overview Section -->
            <div id="section-overview" class="dashboard-section">
                <!-- Quick Stats -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div class="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-gray-600 mb-1">Campagne Attive</p>
                                <p class="text-3xl font-bold text-gray-900">${stats.activeCampaigns}</p>
                                <p class="text-xs text-green-600 mt-1">
                                    <i class="fas fa-arrow-up mr-1"></i>+2 questo mese
                                </p>
                            </div>
                            <div class="p-3 bg-blue-100 rounded-full">
                                <i class="fas fa-bullhorn text-blue-600 text-xl"></i>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-gray-600 mb-1">QR Codes</p>
                                <p class="text-3xl font-bold text-gray-900">${stats.totalQRCodes}</p>
                                <p class="text-xs text-green-600 mt-1">
                                    <i class="fas fa-arrow-up mr-1"></i>+5 questa settimana
                                </p>
                            </div>
                            <div class="p-3 bg-green-100 rounded-full">
                                <i class="fas fa-qrcode text-green-600 text-xl"></i>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-gray-600 mb-1">Scansioni</p>
                                <p class="text-3xl font-bold text-gray-900">${stats.totalScans}</p>
                                <p class="text-xs text-blue-600 mt-1">
                                    <i class="fas fa-eye mr-1"></i>Oggi: 89
                                </p>
                            </div>
                            <div class="p-3 bg-purple-100 rounded-full">
                                <i class="fas fa-mobile-alt text-purple-600 text-xl"></i>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white p-6 rounded-xl shadow-sm border hover:shadow-md transition-shadow">
                        <div class="flex items-center justify-between">
                            <div>
                                <p class="text-sm font-medium text-gray-600 mb-1">Premi Vinti</p>
                                <p class="text-3xl font-bold text-gray-900">${stats.totalPrizes}</p>
                                <p class="text-xs text-yellow-600 mt-1">
                                    <i class="fas fa-trophy mr-1"></i>15.6% tasso
                                </p>
                            </div>
                            <div class="p-3 bg-yellow-100 rounded-full">
                                <i class="fas fa-gift text-yellow-600 text-xl"></i>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Recent Activity & Quick Actions -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                    <!-- Recent Campaigns -->
                    <div class="bg-white rounded-xl shadow-sm border">
                        <div class="p-6 border-b border-gray-200">
                            <div class="flex items-center justify-between">
                                <h3 class="text-lg font-semibold text-gray-900">
                                    <i class="fas fa-bullhorn mr-2 text-blue-600"></i>Campagne Recenti
                                </h3>
                                <button data-section="campaigns" class="view-all-btn text-blue-600 hover:text-blue-700 text-sm font-medium">
                                    Vedi tutte <i class="fas fa-arrow-right ml-1"></i>
                                </button>
                            </div>
                        </div>
                        <div class="p-6">
                            <div class="space-y-4">
                                ${stats.recentCampaigns.map(campaign => `
                                    <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                        <div class="flex items-center">
                                            <div class="w-10 h-10 ${campaign.status === 'active' ? 'bg-green-100' : 'bg-gray-100'} rounded-full flex items-center justify-center mr-3">
                                                <i class="fas ${campaign.status === 'active' ? 'fa-play text-green-600' : 'fa-pause text-gray-600'}"></i>
                                            </div>
                                            <div>
                                                <p class="font-medium text-gray-900">${campaign.name}</p>
                                                <p class="text-sm text-gray-500">${campaign.qr_count} QR • ${campaign.scans} scansioni</p>
                                            </div>
                                        </div>
                                        <span class="px-2 py-1 text-xs font-medium rounded-full ${campaign.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}">
                                            ${campaign.status === 'active' ? 'Attiva' : 'Inattiva'}
                                        </span>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    </div>

                    <!-- Quick Actions -->
                    <div class="bg-white rounded-xl shadow-sm border">
                        <div class="p-6 border-b border-gray-200">
                            <h3 class="text-lg font-semibold text-gray-900">
                                <i class="fas fa-zap mr-2 text-purple-600"></i>Azioni Rapide
                            </h3>
                        </div>
                        <div class="p-6">
                            <div class="space-y-4">
                                <button id="goto-qr-manager" class="w-full flex items-center justify-between p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                                    <div class="flex items-center">
                                        <i class="fas fa-qrcode text-green-600 text-xl mr-3"></i>
                                        <div class="text-left">
                                            <p class="font-medium text-gray-900">Genera Nuovo QR</p>
                                            <p class="text-sm text-gray-600">Crea QR code per le tue campagne</p>
                                        </div>
                                    </div>
                                    <i class="fas fa-arrow-right text-gray-400"></i>
                                </button>
                                
                                <button id="create-campaign-quick-btn" class="w-full flex items-center justify-between p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                                    <div class="flex items-center">
                                        <i class="fas fa-plus text-blue-600 text-xl mr-3"></i>
                                        <div class="text-left">
                                            <p class="font-medium text-gray-900">Nuova Campagna</p>
                                            <p class="text-sm text-gray-600">Avvia una campagna promozionale</p>
                                        </div>
                                    </div>
                                    <i class="fas fa-arrow-right text-gray-400"></i>
                                </button>
                                
                                <button id="analytics-btn" class="w-full flex items-center justify-between p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors">
                                    <div class="flex items-center">
                                        <i class="fas fa-chart-line text-purple-600 text-xl mr-3"></i>
                                        <div class="text-left">
                                            <p class="font-medium text-gray-900">Vedi Analytics</p>
                                            <p class="text-sm text-gray-600">Statistiche dettagliate</p>
                                        </div>
                                    </div>
                                    <i class="fas fa-arrow-right text-gray-400"></i>
                                </button>
                                
                                <button id="export-btn" class="w-full flex items-center justify-between p-4 bg-yellow-50 hover:bg-yellow-100 rounded-lg transition-colors">
                                    <div class="flex items-center">
                                        <i class="fas fa-download text-yellow-600 text-xl mr-3"></i>
                                        <div class="text-left">
                                            <p class="font-medium text-gray-900">Esporta Dati</p>
                                            <p class="text-sm text-gray-600">Scarica report in CSV</p>
                                        </div>
                                    </div>
                                    <i class="fas fa-arrow-right text-gray-400"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Chart Section -->
                <div class="bg-white rounded-xl shadow-sm border">
                    <div class="p-6 border-b border-gray-200">
                        <h3 class="text-lg font-semibold text-gray-900">
                            <i class="fas fa-chart-area mr-2 text-indigo-600"></i>Andamento Scansioni (Ultimi 7 giorni)
                        </h3>
                    </div>
                    <div class="p-6">
                        <canvas id="scansChart" width="400" height="100"></canvas>
                    </div>
                </div>
            </div>

            <!-- Campaigns Section -->
            <div id="section-campaigns" class="dashboard-section hidden">
                <div class="bg-white rounded-xl shadow-sm border">
                    <div class="p-6 border-b border-gray-200">
                        <div class="flex items-center justify-between">
                            <h2 class="text-xl font-semibold text-gray-900">
                                <i class="fas fa-bullhorn mr-2 text-blue-600"></i>Gestione Campagne
                            </h2>
                            <button id="create-campaign-btn" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                                <i class="fas fa-plus mr-2"></i>Nuova Campagna
                            </button>
                        </div>
                    </div>
                    <div class="p-6">
                        <div id="campaigns-list" class="space-y-4">
                            <div class="text-center py-8 text-gray-500">
                                <i class="fas fa-spinner fa-spin text-2xl mb-2"></i>
                                <p>Caricamento campagne...</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- QR Codes Section -->
            <div id="section-qr-codes" class="dashboard-section hidden">
                <div class="bg-white rounded-xl shadow-sm border">
                    <div class="p-6 border-b border-gray-200">
                        <div class="flex items-center justify-between">
                            <h2 class="text-xl font-semibold text-gray-900">
                                <i class="fas fa-qrcode mr-2 text-green-600"></i>QR Codes Generati
                            </h2>
                            <a href="/qr-manager" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                                <i class="fas fa-plus mr-2"></i>Genera QR
                            </a>
                        </div>
                    </div>
                    <div class="p-6">
                        <div class="space-y-4">
                            ${stats.recentQRCodes.map(qr => `
                                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                                    <div class="flex items-center">
                                        <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mr-4">
                                            <i class="fas fa-qrcode text-green-600"></i>
                                        </div>
                                        <div>
                                            <p class="font-medium text-gray-900">${qr.code}</p>
                                            <p class="text-sm text-gray-600">${qr.location} • ${qr.campaign}</p>
                                            <p class="text-xs text-gray-500">Creato: ${qr.created}</p>
                                        </div>
                                    </div>
                                    <div class="text-right">
                                        <p class="text-sm font-medium text-gray-900">${qr.scans} scansioni</p>
                                        <div class="flex space-x-2 mt-2">
                                            <button data-qr-code="${qr.code}" class="view-qr-stats-btn text-blue-600 hover:text-blue-700 text-xs">
                                                <i class="fas fa-chart-line mr-1"></i>Statistiche
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Analytics Section -->
            <div id="section-analytics" class="dashboard-section hidden">
                <div class="bg-white rounded-xl shadow-sm border">
                    <div class="p-6 border-b border-gray-200">
                        <h2 class="text-xl font-semibold text-gray-900">
                            <i class="fas fa-chart-line mr-2 text-purple-600"></i>Analytics e Report
                        </h2>
                    </div>
                    <div class="p-6">
                        <div class="text-center py-12">
                            <i class="fas fa-chart-pie text-4xl text-gray-300 mb-4"></i>
                            <p class="text-gray-500 mb-4">Sezione Analytics in sviluppo</p>
                            <p class="text-sm text-gray-400">Statistiche dettagliate e grafici saranno disponibili a breve</p>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <!-- Create Campaign Modal -->
        <div id="createCampaignModal" class="hidden fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-medium text-gray-900">Nuova Campagna</h3>
                        <button id="close-modal-btn" class="text-gray-400 hover:text-gray-600">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="createCampaignForm" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Nome Campagna</label>
                            <input type="text" id="campaignName" required class="w-full p-3 border border-gray-300 rounded-lg">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-1">Descrizione</label>
                            <textarea id="campaignDescription" rows="3" class="w-full p-3 border border-gray-300 rounded-lg"></textarea>
                        </div>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Data Inizio</label>
                                <input type="date" id="campaignStartDate" required class="w-full p-3 border border-gray-300 rounded-lg">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-1">Data Fine</label>
                                <input type="date" id="campaignEndDate" required class="w-full p-3 border border-gray-300 rounded-lg">
                            </div>
                        </div>
                        <div class="flex space-x-3 mt-6">
                            <button type="submit" class="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors">
                                Crea Campagna
                            </button>
                            <button type="button" id="cancel-modal-btn" class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 py-2 px-4 rounded-lg transition-colors">
                                Annulla
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <!-- Notification Toast -->
        <div id="notification" class="hidden fixed top-4 right-4 bg-white border border-gray-200 rounded-lg shadow-lg p-4 z-50">
            <div class="flex items-center">
                <div id="notification-icon" class="mr-3"></div>
                <div id="notification-text"></div>
            </div>
        </div>

        <script>
            // Global variables
            let currentSection = 'overview';

            // Initialize dashboard
            document.addEventListener('DOMContentLoaded', function() {
                console.log('✅ Dashboard Amministrativo Avanzato Caricato');
                initializeCharts();
                loadCampaigns();
                
                // Set default dates for campaign creation
                const today = new Date();
                const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, today.getDate());
                document.getElementById('campaignStartDate').value = today.toISOString().split('T')[0];
                document.getElementById('campaignEndDate').value = nextMonth.toISOString().split('T')[0];
            });

            // Section Navigation
            function showSection(sectionName) {
                // Hide all sections
                const sections = document.querySelectorAll('.dashboard-section');
                sections.forEach(section => section.classList.add('hidden'));
                
                // Show selected section
                document.getElementById('section-' + sectionName).classList.remove('hidden');
                
                // Update navigation
                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    link.className = 'nav-link text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium';
                });
                
                // Highlight active nav
                const activeLink = document.querySelector(\`[data-section="\${sectionName}"]\`);
                if (activeLink) {
                    activeLink.className = 'nav-link text-blue-600 border-b-2 border-blue-600 px-3 py-2 text-sm font-medium';
                }
                
                currentSection = sectionName;
                
                // Load section-specific data
                if (sectionName === 'campaigns') {
                    loadCampaigns();
                }
            }

            // Charts initialization
            function initializeCharts() {
                // Scans Chart
                const scansCtx = document.getElementById('scansChart');
                if (scansCtx) {
                    new Chart(scansCtx.getContext('2d'), {
                        type: 'line',
                        data: {
                            labels: ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'],
                            datasets: [{
                                label: 'Scansioni',
                                data: [120, 190, 300, 250, 200, 180, 220],
                                borderColor: 'rgb(59, 130, 246)',
                                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                                tension: 0.4,
                                fill: true
                            }]
                        },
                        options: {
                            responsive: true,
                            maintainAspectRatio: false,
                            plugins: {
                                legend: { display: false }
                            },
                            scales: {
                                y: { beginAtZero: true, grid: { display: false } },
                                x: { grid: { display: false } }
                            }
                        }
                    });
                }
            }

            // Load campaigns
            async function loadCampaigns() {
                const container = document.getElementById('campaigns-list');
                if (!container) return;
                
                try {
                    const response = await fetch('/api/campaigns');
                    if (response.ok) {
                        const data = await response.json();
                        displayCampaigns(data.campaigns || []);
                    } else {
                        console.error('Failed to load campaigns');
                        displayCampaigns([]);
                    }
                } catch (error) {
                    console.error('Error loading campaigns:', error);
                    displayCampaigns([]);
                }
            }

            function displayCampaigns(campaigns) {
                const container = document.getElementById('campaigns-list');
                if (!container) return;
                
                if (campaigns.length === 0) {
                    container.innerHTML = 
                        '<div class="text-center py-12">' +
                        '<i class="fas fa-bullhorn text-4xl text-gray-300 mb-4"></i>' +
                        '<p class="text-gray-500 mb-4">Nessuna campagna creata</p>' +
                        '<button id="create-first-campaign-btn" class="bg-blue-600 text-white px-4 py-2 rounded-lg">' +
                        '<i class="fas fa-plus mr-2"></i>Crea la tua prima campagna' +
                        '</button>' +
                        '</div>';
                    return;
                }

                let campaignHtml = '';
                campaigns.forEach(function(campaign) {
                    const statusClass = campaign.is_active ? 'bg-green-100' : 'bg-gray-100';
                    const iconClass = campaign.is_active ? 'fa-play text-green-600' : 'fa-pause text-gray-600';
                    const statusBadgeClass = campaign.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
                    const statusText = campaign.is_active ? 'Attiva' : 'Inattiva';
                    
                    campaignHtml += 
                        '<div class="flex items-center justify-between p-6 border border-gray-200 rounded-lg hover:bg-gray-50">' +
                        '<div class="flex items-center">' +
                        '<div class="w-12 h-12 ' + statusClass + ' rounded-lg flex items-center justify-center mr-4">' +
                        '<i class="fas ' + iconClass + '"></i>' +
                        '</div>' +
                        '<div>' +
                        '<h3 class="font-semibold text-gray-900">' + campaign.campaign_name + '</h3>' +
                        '<p class="text-sm text-gray-600">' + (campaign.campaign_description || 'Nessuna descrizione') + '</p>' +
                        '<p class="text-xs text-gray-500">Dal ' + campaign.start_date + ' al ' + campaign.end_date + '</p>' +
                        '</div>' +
                        '</div>' +
                        '<div class="text-right">' +
                        '<div class="flex space-x-2 mb-2">' +
                        '<span class="px-2 py-1 text-xs font-medium rounded-full ' + statusBadgeClass + '">' +
                        statusText +
                        '</span>' +
                        '</div>' +
                        '<div class="text-sm text-gray-600">' +
                        '<span class="mr-3"><i class="fas fa-eye mr-1"></i>' + (campaign.total_qr_scans || 0) + '</span>' +
                        '<span><i class="fas fa-gamepad mr-1"></i>' + (campaign.total_games_played || 0) + '</span>' +
                        '</div>' +
                        '</div>' +
                        '</div>';
                });
                container.innerHTML = campaignHtml;
            }

            // Campaign Modal functions
            function openCreateCampaignModal() {
                console.log('🎯 Apertura modal creazione campagna');
                document.getElementById('createCampaignModal').classList.remove('hidden');
            }

            function closeCreateCampaignModal() {
                console.log('✖️ Chiusura modal creazione campagna');
                document.getElementById('createCampaignModal').classList.add('hidden');
                document.getElementById('createCampaignForm').reset();
            }
            
            // Dashboard navigation functions
            function showSection(sectionName) {
                console.log('📍 Switching to section:', sectionName);
                
                // Hide all sections
                const sections = ['overview', 'campaigns', 'qr-codes', 'analytics'];
                sections.forEach(section => {
                    const element = document.getElementById(section + '-section');
                    if (element) {
                        element.style.display = section === sectionName ? 'block' : 'none';
                    }
                });
                
                // Update navigation highlighting
                const navLinks = document.querySelectorAll('.nav-link');
                navLinks.forEach(link => {
                    if (link.dataset.section === sectionName) {
                        link.className = 'nav-link text-blue-600 border-b-2 border-blue-600 px-3 py-2 text-sm font-medium';
                    } else {
                        link.className = 'nav-link text-gray-500 hover:text-gray-700 px-3 py-2 text-sm font-medium';
                    }
                });
            }
            
            function showAlert(message) {
                console.log('💬 Alert:', message);
                alert('Funzionalità "' + message + '" in sviluppo!');
            }
            
            function toggleNotifications() {
                console.log('🔔 Toggle notifications');
                showAlert('Sistema Notifiche');
            }
            
            function logout() {
                console.log('🚪 Logout utente');
                if (confirm('Sei sicuro di voler uscire?')) {
                    localStorage.removeItem('user_data');
                    localStorage.removeItem('auth_token');
                    window.location.href = '/';
                }
            }

            // Handle campaign creation
            document.getElementById('createCampaignForm').addEventListener('submit', async function(e) {
                e.preventDefault();
                
                const formData = {
                    name: document.getElementById('campaignName').value,
                    description: document.getElementById('campaignDescription').value,
                    start_date: document.getElementById('campaignStartDate').value,
                    end_date: document.getElementById('campaignEndDate').value
                };

                try {
                    const response = await fetch('/api/campaigns', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(formData)
                    });

                    if (response.ok) {
                        showNotification('✅ Campagna creata con successo!', 'success');
                        closeCreateCampaignModal();
                        
                        // Aggiorna sempre le campagne indipendentemente dalla sezione corrente
                        loadCampaigns();
                        
                        // Aggiorna anche le statistiche overview
                        if (typeof refreshStats === 'function') {
                            refreshStats();
                        }
                        
                        // Se non siamo nella sezione campagne, offri di andarci
                        if (currentSection !== 'campaigns') {
                            setTimeout(() => {
                                if (confirm('✨ Campagna creata con successo!\n\nVuoi andare alla sezione Campagne per vederla?')) {
                                    showSection('campaigns');
                                }
                            }, 1000);
                        }
                    } else {
                        showNotification('❌ Errore nella creazione della campagna', 'error');
                    }
                } catch (error) {
                    console.error('Error creating campaign:', error);
                    showNotification('❌ Errore di connessione', 'error');
                }
            });

            // Utility functions
            function logout() {
                if (confirm('Sei sicuro di voler uscire?')) {
                    localStorage.removeItem('auth_token');
                    localStorage.removeItem('user_data');
                    window.location.href = '/';
                }
            }

            function viewQRStats(qrCode) {
                showNotification('📈 Statistiche QR per ' + qrCode + ' in sviluppo', 'info');
            }

            function showNotification(message, type = 'info') {
                const notification = document.getElementById('notification');
                const icon = document.getElementById('notification-icon');
                const text = document.getElementById('notification-text');
                
                const config = {
                    success: { icon: 'fas fa-check-circle text-green-500', class: 'border-green-200 bg-green-50' },
                    error: { icon: 'fas fa-exclamation-circle text-red-500', class: 'border-red-200 bg-red-50' },
                    warning: { icon: 'fas fa-exclamation-triangle text-yellow-500', class: 'border-yellow-200 bg-yellow-50' },
                    info: { icon: 'fas fa-info-circle text-blue-500', class: 'border-blue-200 bg-blue-50' }
                };
                
                const cfg = config[type] || config.info;
                
                icon.className = cfg.icon;
                text.textContent = message;
                notification.className = 'fixed top-4 right-4 rounded-lg shadow-lg p-4 z-50 ' + cfg.class;
                
                notification.classList.remove('hidden');
                
                setTimeout(() => {
                    notification.classList.add('hidden');
                }, 4000);
            }
        </script>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="mb-8">
                <h2 class="text-lg font-semibold text-gray-900 mb-4">Azioni Rapide</h2>
                <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <button data-action="Nuova Campagna" class="quick-action-btn bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-plus text-2xl mb-2"></i>
                        <p class="font-medium">Nuova Campagna</p>
                    </button>
                    
                    <button data-action="Download Assets" class="quick-action-btn bg-green-500 hover:bg-green-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-download text-2xl mb-2"></i>
                        <p class="font-medium">Download Assets</p>
                    </button>
                    
                    <button data-action="Codici QR" class="quick-action-btn bg-purple-500 hover:bg-purple-600 text-white p-4 rounded-lg transition-colors text-center">
                        <i class="fas fa-qrcode text-2xl mb-2"></i>
                        <p class="font-medium">Codici QR</p>
                    </button>
                    
                    <button data-action="Analytics" class="quick-action-btn bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-lg transition-colors text-center">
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
                                    <button data-onclick="showAlert('Visualizza campagna')" class="text-blue-600 hover:text-blue-900 mr-3">
                                        <i class="fas fa-eye mr-1"></i>Vedi
                                    </button>
                                    <button data-onclick="showAlert('Download materiali')" class="text-green-600 hover:text-green-900">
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
                                    <button data-onclick="showAlert('Visualizza campagna')" class="text-blue-600 hover:text-blue-900 mr-3">
                                        <i class="fas fa-eye mr-1"></i>Vedi
                                    </button>
                                    <button data-onclick="showAlert('Download materiali')" class="text-green-600 hover:text-green-900">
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
                        console.log('No user data found, showing login suggestion');
                        
                        // Mostra suggerimento login invece di errore
                        const welcomeEl = document.getElementById('clientWelcome');
                        if (welcomeEl) {
                            welcomeEl.innerHTML = '<a href="/" class="text-blue-600 hover:underline">← Effettua il login per vedere i tuoi dati</a>';
                        }
                        
                        // Usa logo di default
                        loadDefaultLogo();
                    }
                } catch (error) {
                    console.error('Error loading user data:', error);
                    loadDefaultLogo();
                }
            }
            
            function loadDefaultLogo() {
                const logoEl = document.getElementById('clientLogo');
                if (logoEl) {
                    logoEl.innerHTML = '<i class="fas fa-ticket-alt text-white"></i>';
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
                            logoEl.innerHTML = '<img src="' + clientData.logo_url + '" alt="Logo" class="w-full h-full object-contain">';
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
            
            // Event listeners per pulsanti dashboard (con logging debug)
            console.log('🔧 Inizializzazione event listeners dashboard...');
            
            try {
                const createCampaignBtns = document.querySelectorAll('#create-campaign-btn, #create-campaign-quick-btn, .create-campaign-btn, [data-action="Nuova Campagna"]');
                const createFirstCampaignBtn = document.getElementById('create-first-campaign-btn');
                const closeModalBtn = document.getElementById('close-modal-btn');
                const cancelModalBtn = document.getElementById('cancel-modal-btn');
                
                console.log('🔧 Found', createCampaignBtns.length, 'create campaign buttons');
                
                // Event listeners per aprire modal
                createCampaignBtns.forEach((btn, index) => {
                    if (btn) {
                        btn.addEventListener('click', function() {
                            console.log('🎯 Create campaign button', index, 'clicked');
                            openCreateCampaignModal();
                        });
                        console.log('🔧 Button', index, 'listener attached');
                    }
                });
                
                if (createFirstCampaignBtn) {
                    createFirstCampaignBtn.addEventListener('click', function() {
                        console.log('🎯 Create first campaign button clicked');
                        openCreateCampaignModal();
                    });
                    console.log('🔧 First campaign button listener attached');
                }
            
                // Event listeners per chiudere modal
                if (closeModalBtn) {
                    closeModalBtn.addEventListener('click', function() {
                        console.log('🎯 Close modal button clicked');
                        closeCreateCampaignModal();
                    });
                    console.log('🔧 Close modal listener attached');
                }
                if (cancelModalBtn) {
                    cancelModalBtn.addEventListener('click', function() {
                        console.log('🎯 Cancel modal button clicked');
                        closeCreateCampaignModal();
                    });
                    console.log('🔧 Cancel modal listener attached');
                }
                
                // Event listeners per navigation (section switching)
                const sectionLinks = document.querySelectorAll('.section-link');
                console.log('🔧 Found', sectionLinks.length, 'section links');
                sectionLinks.forEach((link, index) => {
                    link.addEventListener('click', function(e) {
                        e.preventDefault();
                        const section = this.dataset.section;
                        console.log('🎯 Section link', index, 'clicked:', section);
                        showSection(section);
                    });
                });
                
                // Event listeners per view all buttons  
                const viewAllBtns = document.querySelectorAll('.view-all-btn');
                console.log('🔧 Found', viewAllBtns.length, 'view all buttons');
                viewAllBtns.forEach((btn, index) => {
                    btn.addEventListener('click', function() {
                        const section = this.dataset.section;
                        console.log('🎯 View all button', index, 'clicked:', section);
                        showSection(section);
                    });
                });
                
                // Event listeners per quick actions
                const quickActionBtns = document.querySelectorAll('.quick-action-btn');
                console.log('🔧 Found', quickActionBtns.length, 'quick action buttons');
                quickActionBtns.forEach((btn, index) => {
                    btn.addEventListener('click', function() {
                        const action = this.dataset.action;
                        console.log('🎯 Quick action button', index, 'clicked:', action);
                        if (action === 'Nuova Campagna') {
                            openCreateCampaignModal();
                        } else {
                            showAlert(action);
                        }
                    });
                });
                
                // Event listeners per other buttons
                const notificationsBtn = document.getElementById('notifications-btn');
                const logoutBtn = document.getElementById('logout-btn');
                
                if (notificationsBtn) {
                    notificationsBtn.addEventListener('click', function() {
                        console.log('🎯 Notifications button clicked');
                        toggleNotifications();
                    });
                    console.log('🔧 Notifications listener attached');
                }
                if (logoutBtn) {
                    logoutBtn.addEventListener('click', function() {
                        console.log('🎯 Logout button clicked');
                        logout();
                    });
                    console.log('🔧 Logout listener attached');
                }
                
                console.log('✅ Tutti gli event listeners configurati con successo!');
                
            } catch (error) {
                console.error('❌ ERRORE negli event listeners:', error);
                console.log('❌ Stack trace:', error.stack);
            }
            
            // Inizializza dashboard
            loadUserData();
            
            console.log('✅ Dashboard dinamica caricata');
            console.log('✅ Event listeners collegati a tutti i pulsanti');
            console.log('✅ Modal create campaign funzionante');
            console.log('🎉 CREAZIONE CAMPAGNE ABILITATA!');
        </script>
    </body>
    </html>
  `)
})

/**
 * GET /play/:slug - Game Engine Landing Page
 * Consumatori finali giocano al gratta e vinci
 */
app.get('/play/:slug', async (c) => {
  try {
    const slug = c.req.param('slug');
    const { DB } = c.env;
    
    let campaign = null;
    let client = null;
    let prizes = [];
    
    // Try to get campaign from database
    try {
      const campaignResult = await DB.prepare(`
        SELECT c.*, cc.business_name, cc.business_category, cc.logo_url, cc.primary_color, cc.secondary_color
        FROM campaigns c
        JOIN commercial_clients cc ON c.client_id = cc.id
        WHERE c.landing_page_slug = ? AND c.is_active = TRUE
      `).bind(slug).first();
      
      if (campaignResult) {
        campaign = campaignResult;
        
        // Get prizes for this campaign
        const prizesResult = await DB.prepare(`
          SELECT * FROM campaign_prizes WHERE campaign_id = ?
        `).bind(campaign.id).all();
        
        prizes = prizesResult.results || [];
      }
    } catch (dbError) {
      console.log('Database not available, using mock data for game');
    }
    
    // Fallback to mock data if database fails
    if (!campaign) {
      const { MOCK_CAMPAIGNS, MOCK_COMMERCIAL_CLIENTS } = await import('./utils/mock-data');
      
      campaign = MOCK_CAMPAIGNS.find(c => c.landing_page_slug === slug);
      if (campaign) {
        client = MOCK_COMMERCIAL_CLIENTS.find(cl => cl.id === campaign.client_id);
        if (client) {
          campaign.business_name = client.business_name;
          campaign.business_category = client.business_category;
          campaign.logo_url = client.logo_url;
          campaign.primary_color = client.primary_color;
          campaign.secondary_color = client.secondary_color;
        }
        
        // Mock prizes for demo
        prizes = [
          { id: 1, prize_name: 'Pizza Gratis', probability_percentage: 5, quantity_available: 10 },
          { id: 2, prize_name: '20% Sconto', probability_percentage: 15, quantity_available: 50 },
          { id: 3, prize_name: 'Bibita Omaggio', probability_percentage: 25, quantity_available: 30 }
        ];
      }
    }
    
    if (!campaign) {
      return c.html(`
        <!DOCTYPE html>
        <html lang="it">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Campagna non trovata</title>
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-100 min-h-screen flex items-center justify-center">
            <div class="text-center">
                <h1 class="text-2xl font-bold text-gray-800 mb-4">❌ Campagna non trovata</h1>
                <p class="text-gray-600">La campagna richiesta non esiste o è scaduta.</p>
                <p class="text-sm text-gray-500 mt-2">Slug: ${slug}</p>
            </div>
        </body>
        </html>
      `);
    }
    
    return c.html(`
<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${campaign.campaign_name} - Gratta e Vinci</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
    <style>
        body { 
            background: linear-gradient(135deg, ${campaign.primary_color || '#1E40AF'}, ${campaign.secondary_color || '#FBD38D'});
        }
        .scratch-card {
            width: 300px;
            height: 200px;
            position: relative;
            border-radius: 16px;
            background: linear-gradient(45deg, #FFD700, #FFA500);
            cursor: crosshair;
        }
        .scratch-surface {
            width: 100%;
            height: 100%;
            background: #C0C0C0;
            border-radius: 16px;
            display: flex;
            align-items: center;
            justify-content: center;
            user-select: none;
        }
        .prize-content {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border-radius: 16px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            font-size: 18px;
            font-weight: bold;
            color: #1F2937;
            z-index: 1;
        }
        .scratch-overlay {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: #C0C0C0;
            border-radius: 16px;
            z-index: 2;
            transition: opacity 0.3s ease;
        }
    </style>
</head>
<body class="min-h-screen flex flex-col">
    <!-- Header -->
    <header class="bg-white/10 backdrop-blur-lg shadow-lg">
        <div class="max-w-4xl mx-auto px-4 py-4 flex items-center">
            <div class="h-12 w-12 bg-white rounded-lg flex items-center justify-center mr-4 overflow-hidden">
                ${campaign.logo_url ? `<img src="${campaign.logo_url}" alt="Logo" class="w-full h-full object-contain">` : '<i class="fas fa-ticket-alt text-blue-600"></i>'}
            </div>
            <div>
                <h1 class="text-white text-xl font-bold">${campaign.business_name}</h1>
                <p class="text-white/80 text-sm">${campaign.campaign_name}</p>
            </div>
        </div>
    </header>

    <!-- Main Game Area -->
    <main class="flex-1 flex items-center justify-center p-4">
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 text-center max-w-md w-full">
            <!-- Game Title -->
            <div class="mb-6">
                <div class="text-4xl mb-2">🎫</div>
                <h2 class="text-2xl font-bold text-white mb-2">Gratta e Vinci!</h2>
                <p class="text-white/80">${campaign.campaign_description || 'Gratta la superficie per scoprire se hai vinto un premio!'}</p>
            </div>

            <!-- Scratch Card -->
            <div class="flex justify-center mb-6">
                <div class="scratch-card" id="scratchCard">
                    <div class="prize-content" id="prizeContent">
                        <div id="resultIcon" class="text-4xl mb-2">🎁</div>
                        <div id="resultText" class="text-center">
                            <div class="text-lg font-bold">PREMIO</div>
                            <div class="text-sm">Gratta per scoprire!</div>
                        </div>
                    </div>
                    <div class="scratch-overlay" id="scratchOverlay">
                        <canvas id="scratchCanvas" width="300" height="200" style="width: 100%; height: 100%; border-radius: 16px; cursor: crosshair; background: #C0C0C0;"></canvas>
                    </div>
                </div>
            </div>

            <!-- Game Controls -->
            <div class="space-y-4">
                <button id="playBtn" data-onclick="startGame()" 
                        class="w-full bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-3 px-6 rounded-lg transition-colors">
                    <i class="fas fa-play mr-2"></i>Inizia a Grattare!
                </button>
                
                <div id="gameResult" class="hidden bg-white/20 rounded-lg p-4">
                    <div id="winMessage" class="text-white font-semibold"></div>
                    <div id="prizeCode" class="text-yellow-300 font-mono text-sm mt-2"></div>
                </div>
                
                <button id="newGameBtn" data-onclick="newGame()" 
                        class="hidden w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">
                    Gioca di Nuovo
                </button>
            </div>
        </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white/10 backdrop-blur-lg py-4">
        <div class="max-w-4xl mx-auto px-4 text-center text-white/60 text-sm">
            <p>🏪 ${campaign.business_name} • 🎯 ${campaign.business_category}</p>
            <p class="mt-1">Powered by <strong>GrattaVinci Pro</strong></p>
        </div>
    </footer>

    <script>
        // Game data
        const campaignData = {
            id: ${campaign.id},
            name: '${campaign.campaign_name}',
            business: '${campaign.business_name}',
            slug: '${slug}'
        };
        
        const prizes = ${JSON.stringify(prizes)};
        
        let gameActive = false;
        let gameResult = null;
        
        function startGame() {
            if (gameActive) return;
            
            gameActive = true;
            document.getElementById('playBtn').disabled = true;
            document.getElementById('playBtn').innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Preparazione...';
            
            // Initialize scratch canvas
            setTimeout(() => {
                initScratchCanvas();
                document.getElementById('playBtn').innerHTML = '<i class="fas fa-check mr-2"></i>Gratta la superficie!';
            }, 500);
        }
        
        function playGame() {
            // Calculate win/lose based on probability
            const totalProbability = prizes.reduce((sum, prize) => sum + prize.probability_percentage, 0);
            const random = Math.random() * 100;
            
            let currentProbability = 0;
            let wonPrize = null;
            
            for (const prize of prizes) {
                currentProbability += prize.probability_percentage;
                if (random <= currentProbability) {
                    wonPrize = prize;
                    break;
                }
            }
            
            gameResult = {
                won: wonPrize !== null,
                prize: wonPrize,
                code: wonPrize ? 'WIN-' + Date.now().toString().slice(-6).toUpperCase() : null
            };
            
            // Animate scratch effect
            animateScratch();
        }
        
        function animateScratch() {
            const resultIcon = document.getElementById('resultIcon');
            const resultText = document.getElementById('resultText');
            const gameResultDiv = document.getElementById('gameResult');
            const winMessage = document.getElementById('winMessage');
            const prizeCode = document.getElementById('prizeCode');
            
            // Canvas is already hidden by initScratchCanvas when 30% scratched
            
            setTimeout(() => {
                if (gameResult.won) {
                    // Winner
                    resultIcon.textContent = '🎉';
                    resultText.innerHTML = '<div class="text-lg font-bold text-green-600">HAI VINTO!</div><div class="text-sm text-gray-700">' + gameResult.prize.prize_name + '</div>';
                    
                    winMessage.innerHTML = '🎉 <strong>Congratulazioni!</strong><br>Hai vinto: <strong>' + gameResult.prize.prize_name + '</strong>';
                    prizeCode.innerHTML = 'Codice Premio: <strong>' + gameResult.code + '</strong><br><small>Presenta questo codice in negozio per ritirare il premio</small>';
                    
                } else {
                    // Loser
                    resultIcon.textContent = '😔';
                    resultText.innerHTML = '<div class="text-lg font-bold text-gray-600">Riprova!</div><div class="text-sm text-gray-500">Non hai vinto questa volta</div>';
                    
                    winMessage.innerHTML = '😔 <strong>Non hai vinto questa volta</strong><br>Riprova la prossima volta!';
                    prizeCode.innerHTML = '';
                }
                
                gameResultDiv.classList.remove('hidden');
                document.getElementById('newGameBtn').classList.remove('hidden');
                
                // Send analytics (mock for now)
                recordGameSession();
                
            }, 500);
        }
        
        function initScratchCanvas() {
            const canvas = document.getElementById('scratchCanvas');
            const ctx = canvas.getContext('2d');
            
            // Fill canvas with scratch surface
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(0, 0, 300, 200);
            
            // Add "Gratta qui!" text
            ctx.fillStyle = '#666';
            ctx.font = 'bold 16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('Gratta qui!', 150, 90);
            ctx.font = '24px Arial';
            ctx.fillText('👆', 150, 120);
            
            let isScratching = false;
            let scratchedArea = 0;
            const totalArea = 300 * 200;
            
            function getMousePos(e) {
                const rect = canvas.getBoundingClientRect();
                return {
                    x: (e.clientX - rect.left) * (300 / rect.width),
                    y: (e.clientY - rect.top) * (200 / rect.height)
                };
            }
            
            function getTouchPos(e) {
                const rect = canvas.getBoundingClientRect();
                return {
                    x: (e.touches[0].clientX - rect.left) * (300 / rect.width),
                    y: (e.touches[0].clientY - rect.top) * (200 / rect.height)
                };
            }
            
            function scratch(x, y) {
                ctx.globalCompositeOperation = 'destination-out';
                ctx.beginPath();
                ctx.arc(x, y, 15, 0, 2 * Math.PI);
                ctx.fill();
                
                // Calculate scratched area
                const imageData = ctx.getImageData(0, 0, 300, 200);
                const pixels = imageData.data;
                let transparent = 0;
                
                for (let i = 3; i < pixels.length; i += 4) {
                    if (pixels[i] === 0) transparent++;
                }
                
                scratchedArea = transparent / (totalArea / 4) * 100;
                
                // If 30% is scratched, reveal the prize
                if (scratchedArea > 30) {
                    canvas.style.display = 'none';
                    playGame();
                }
            }
            
            // Mouse events
            canvas.addEventListener('mousedown', (e) => {
                isScratching = true;
                const pos = getMousePos(e);
                scratch(pos.x, pos.y);
            });
            
            canvas.addEventListener('mousemove', (e) => {
                if (isScratching) {
                    const pos = getMousePos(e);
                    scratch(pos.x, pos.y);
                }
            });
            
            canvas.addEventListener('mouseup', () => {
                isScratching = false;
            });
            
            // Touch events
            canvas.addEventListener('touchstart', (e) => {
                e.preventDefault();
                isScratching = true;
                const pos = getTouchPos(e);
                scratch(pos.x, pos.y);
            });
            
            canvas.addEventListener('touchmove', (e) => {
                e.preventDefault();
                if (isScratching) {
                    const pos = getTouchPos(e);
                    scratch(pos.x, pos.y);
                }
            });
            
            canvas.addEventListener('touchend', (e) => {
                e.preventDefault();
                isScratching = false;
            });
        }
        
        function newGame() {
            gameActive = false;
            gameResult = null;
            
            // Reset UI
            document.getElementById('scratchOverlay').style.opacity = '1';
            document.getElementById('resultIcon').textContent = '🎁';
            document.getElementById('resultText').innerHTML = '<div class="text-lg font-bold">PREMIO</div><div class="text-sm">Gratta per scoprire!</div>';
            document.getElementById('gameResult').classList.add('hidden');
            document.getElementById('newGameBtn').classList.add('hidden');
            
            // Reset canvas
            const canvas = document.getElementById('scratchCanvas');
            canvas.style.display = 'block';
            
            // Reset button
            const playBtn = document.getElementById('playBtn');
            playBtn.disabled = false;
            playBtn.innerHTML = '<i class="fas fa-play mr-2"></i>Inizia a Grattare!';
        }
        
        async function recordGameSession() {
            try {
                // This will be implemented with real API
                const sessionData = {
                    campaign_id: campaignData.id,
                    campaign_slug: campaignData.slug,
                    won: gameResult.won,
                    prize_id: gameResult.prize ? gameResult.prize.id : null,
                    prize_code: gameResult.code,
                    played_at: new Date().toISOString(),
                    user_agent: navigator.userAgent,
                    ip_address: 'masked' // Will be handled server-side
                };
                
                console.log('Game session recorded:', sessionData);
                
                // TODO: Send to analytics API
                // await fetch('/api/game-sessions', { 
                //     method: 'POST',
                //     headers: { 'Content-Type': 'application/json' },
                //     body: JSON.stringify(sessionData)
                // });
                
            } catch (error) {
                console.error('Error recording game session:', error);
            }
        }
        
        // Initialize and setup event listeners
        document.addEventListener('DOMContentLoaded', function() {
            // Event listeners for game buttons
            document.getElementById('playBtn').addEventListener('click', startGame);
            document.getElementById('newGameBtn').addEventListener('click', newGame);
            
            console.log('🎮 Game Engine initialized for:', campaignData.name);
            console.log('🏆 Available prizes:', prizes.length);
            console.log('🎯 Event listeners attached to game buttons');
        });
    </script>
</body>
</html>
    `);
    
  } catch (error) {
    console.error('Error loading game:', error);
    return c.html(`
      <h1>Errore di caricamento</h1>
      <p>Si è verificato un errore nel caricamento del gioco.</p>
    `);
  }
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
                        <button data-onclick="window.location.href='/dashboard'" class="mr-4 text-gray-600 hover:text-gray-800">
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
                            <button data-onclick="addPrize()" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg">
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
                                <div class="template-card border-2 border-blue-500 rounded-lg p-3 cursor-pointer bg-blue-50 transition-colors">
                                    <div class="w-full h-20 bg-gradient-to-r from-blue-400 to-blue-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Classico</div>
                                </div>
                                <div class="template-card border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400 transition-colors">
                                    <div class="w-full h-20 bg-gradient-to-r from-green-400 to-green-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Moderno</div>
                                </div>
                                <div class="template-card border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400 transition-colors">
                                    <div class="w-full h-20 bg-gradient-to-r from-purple-400 to-purple-600 rounded mb-2"></div>
                                    <div class="text-sm font-medium text-center">Elegante</div>
                                </div>
                                <div class="template-card border-2 border-gray-300 rounded-lg p-3 cursor-pointer hover:border-gray-400 transition-colors">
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
                    <button id="prev-btn" data-onclick="prevStep()" class="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg disabled:opacity-50" disabled>
                        <i class="fas fa-arrow-left mr-2"></i>Precedente
                    </button>
                    
                    <div class="flex space-x-3">
                        <button data-onclick="saveDraft()" class="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg">
                            <i class="fas fa-save mr-2"></i>Salva Bozza
                        </button>
                        
                        <button id="next-btn" data-onclick="nextStep()" class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg">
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
                            <button data-onclick="removePrize(this)" class="text-red-500 hover:text-red-700">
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
                                logoEl.innerHTML = '<img src="' + clientData.logo_url + '" alt="Logo" class="w-full h-full object-contain">';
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
            
            // Template selection functionality
            function initTemplateSelection() {
                // Get all template cards
                const templateCards = document.querySelectorAll('.template-card');
                
                templateCards.forEach((card, index) => {
                    card.addEventListener('click', () => {
                        // Remove active class from all cards
                        templateCards.forEach(c => {
                            c.classList.remove('border-blue-500', 'bg-blue-50');
                            c.classList.add('border-gray-300');
                        });
                        
                        // Add active class to clicked card
                        card.classList.remove('border-gray-300');
                        card.classList.add('border-blue-500', 'bg-blue-50');
                        
                        // Store selected template
                        const templates = ['classico', 'moderno', 'elegante', 'vivace'];
                        campaignData.selectedTemplate = templates[index];
                        
                        console.log('Template selezionato:', campaignData.selectedTemplate);
                    });
                });
            }
            
            // Initialize wizard
            loadWizardClientData();
            updateStep();
            
            // Initialize template selection after DOM is ready
            setTimeout(() => {
                initTemplateSelection();
            }, 100);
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
                        <button data-onclick="window.location.href='/dashboard'" class="mr-4 text-gray-600 hover:text-gray-800">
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
                        <button data-onclick="generateBulkQR()" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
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
                            <button data-onclick="generateQR()" class="w-full bg-green-500 hover:bg-green-600 text-white py-3 px-4 rounded-lg font-medium">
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
                            <button id="download-btn" data-onclick="downloadQR()" class="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm" disabled>
                                <i class="fas fa-download mr-2"></i>Scarica
                            </button>
                            <button id="print-btn" data-onclick="printQR()" class="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg text-sm" disabled>
                                <i class="fas fa-print mr-2"></i>Stampa
                            </button>
                            <button data-onclick="testQR()" class="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg text-sm">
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
                        <button data-onclick="exportAllQR()" class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg text-sm">
                            <i class="fas fa-file-export mr-2"></i>Esporta Tutti
                        </button>
                        <button data-onclick="refreshStats()" class="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm">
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
                                        <button data-onclick="viewQRStats('qr_abc123def')" class="text-blue-600 hover:text-blue-900">
                                            <i class="fas fa-chart-bar"></i>
                                        </button>
                                        <button data-onclick="downloadQRById('qr_abc123def')" class="text-green-600 hover:text-green-900">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button data-onclick="duplicateQR('qr_abc123def')" class="text-purple-600 hover:text-purple-900">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                        <button data-onclick="deleteQR('qr_abc123def')" class="text-red-600 hover:text-red-900">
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
                                        <button data-onclick="viewQRStats('qr_def456ghi')" class="text-blue-600 hover:text-blue-900">
                                            <i class="fas fa-chart-bar"></i>
                                        </button>
                                        <button data-onclick="downloadQRById('qr_def456ghi')" class="text-green-600 hover:text-green-900">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button data-onclick="duplicateQR('qr_def456ghi')" class="text-purple-600 hover:text-purple-900">
                                            <i class="fas fa-copy"></i>
                                        </button>
                                        <button data-onclick="deleteQR('qr_def456ghi')" class="text-red-600 hover:text-red-900">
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
                        gameUrl = baseUrl + '/play/' + campaign;
                        break;
                    case 'direct':
                        gameUrl = baseUrl + '/game/' + campaign + '?direct=true';
                        break;
                    case 'promo':
                        gameUrl = baseUrl + '/promo/' + campaign;
                        break;
                    case 'menu':
                        gameUrl = baseUrl + '/menu/' + campaign;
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

            async function generateQR() {
                console.log('🎯 generateQR() chiamata');
                
                if (!currentQRData) {
                    console.log('📝 currentQRData non presente, aggiorno preview');
                    updateQRPreview();
                }
                
                console.log('📊 currentQRData:', currentQRData);
                
                const qrPreview = document.getElementById('qr-preview');
                qrPreview.innerHTML = '<i class="fas fa-spinner fa-spin text-4xl text-blue-500"></i>';
                
                try {
                    // Get campaign slug from select and map to ID
                    const campaignSelect = document.getElementById('campaign-select');
                    const campaignSlug = campaignSelect.value;
                    
                    if (!campaignSlug) {
                        showNotification('❌ Seleziona una campagna', 'error');
                        return;
                    }
                    
                    // Map campaign slug to ID (hardcoded for mock data)
                    const campaignMapping = {
                        'promo-pizza-settembre': 1,
                        'dolci-estate': 2,
                        'aperitivo-happy': 1  // Default to 1 for demo
                    };
                    
                    const campaignId = campaignMapping[campaignSlug] || 1;
                    
                    console.log('🎯 Campaign slug:', campaignSlug, 'mapped to ID:', campaignId);
                    
                    // Prepare QR data
                    const qrData = {
                        position_name: currentQRData.location,
                        position_description: 'QR Code per ' + currentQRData.location,
                        physical_location: 'Posizione fisica: ' + currentQRData.location,
                        qr_size: currentQRData.size,
                        logo_embedded: false
                    };
                    
                    console.log('📦 QR data da inviare:', qrData);
                    
                    // Call API to create QR code
                    console.log('🚀 Chiamata API:', '/api/campaigns/' + campaignId + '/qr-codes');
                    
                    const response = await fetch('/api/campaigns/' + campaignId + '/qr-codes', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(qrData)
                    });
                    
                    console.log('📡 Response status:', response.status);
                    const result = await response.json();
                    console.log('📄 API result:', result);
                    
                    if (result.success) {
                        console.log('✅ API call successful, generating visual QR...');
                        
                        // Try to generate visual QR code using QRCode.js
                        try {
                            const canvas = document.createElement('canvas');
                            
                            // Check if QRCode library is available
                            if (typeof QRCode === 'undefined') {
                                console.error('❌ QRCode library not loaded');
                                qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                                showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Preview not available)', 'success');
                                return;
                            }
                            
                            QRCode.toCanvas(canvas, result.qr_code.target_url, {
                                width: currentQRData.size,
                                margin: 2,
                                color: {
                                    dark: '#000000',
                                    light: '#FFFFFF'
                                }
                            }, function (error) {
                                if (error) {
                                    console.error('QRCode generation error:', error);
                                    qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                                    showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Visual preview failed)', 'success');
                                } else {
                                    console.log('✅ Visual QR generated successfully');
                                    qrPreview.innerHTML = '';
                                    qrPreview.appendChild(canvas);
                                    
                                    // Update QR details
                                    document.getElementById('qr-url').textContent = result.qr_code.target_url;
                                    
                                    // Enable download buttons
                                    document.getElementById('download-btn').disabled = false;
                                    document.getElementById('print-btn').disabled = false;
                                    
                                    // Store QR info for download
                                    currentQRData.qr_code_data = result.qr_code;
                                    
                                    // Show success message
                                    showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato con successo!', 'success');
                                }
                            });
                        } catch (qrError) {
                            console.error('Exception in QR generation:', qrError);
                            qrPreview.innerHTML = '<div class="text-center"><i class="fas fa-qrcode text-6xl text-green-500 mb-2"></i><br><strong>QR Code ' + result.qr_code.short_code + '</strong><br><small>' + result.qr_code.target_url + '</small></div>';
                            showNotification('✅ QR Code ' + result.qr_code.short_code + ' generato! (Exception in preview)', 'success');
                        }
                    } else {
                        qrPreview.innerHTML = '<i class="fas fa-exclamation-triangle text-4xl text-red-500"></i>';
                        showNotification('❌ Errore: ' + result.error, 'error');
                    }
                } catch (error) {
                    console.error('Error generating QR:', error);
                    qrPreview.innerHTML = '<i class="fas fa-exclamation-triangle text-4xl text-red-500"></i>';
                    showNotification('❌ Errore di connessione', 'error');
                }
            }

            function downloadQR() {
                if (!currentQRData) return;
                
                const canvas = document.querySelector('#qr-preview canvas');
                if (!canvas) return;
                
                const format = document.getElementById('qr-format').value;
                const campaignName = document.getElementById('campaign-select').selectedOptions[0].textContent;
                const location = currentQRData.location.replace(/[^a-zA-Z0-9]/g, '_');
                const filename = 'QR_' + campaignName.replace(/[^a-zA-Z0-9]/g, '_') + '_' + location;
                
                if (format === 'png') {
                    const link = document.createElement('a');
                    link.download = filename + '.png';
                    link.href = canvas.toDataURL();
                    link.click();
                } else if (format === 'svg') {
                    // Convert to SVG (simplified)
                    QRCode.toString(currentQRData.url, { type: 'svg' }, function(error, svg) {
                        if (!error) {
                            const blob = new Blob([svg], { type: 'image/svg+xml' });
                            const link = document.createElement('a');
                            link.download = filename + '.svg';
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

            async function viewQRStats(qrId) {
                try {
                    const response = await fetch('/api/qr-codes/' + qrId + '/stats');
                    const result = await response.json();
                    
                    if (result.success) {
                        const stats = result.summary;
                        const qrData = result.qr_code;
                        
                        alert('📊 Statistiche ' + qrData.short_code + ':\\n\\n' +
                              '🔢 Scansioni Totali: ' + stats.total_scans + '\\n' +
                              '👥 Visitatori Unici: ' + stats.unique_scans + '\\n' +
                              '📅 Media giornaliera: ' + stats.avg_scans_per_day + '\\n' +
                              '🕐 Ultima scansione: ' + (stats.last_scan || 'Mai') + '\\n\\n' +
                              '📍 Posizione: ' + qrData.position_name + '\\n' +
                              '🔗 URL: ' + qrData.target_url);
                    } else {
                        showNotification('❌ Errore nel caricamento statistiche', 'error');
                    }
                } catch (error) {
                    console.error('Error loading stats:', error);
                    showNotification('❌ Errore di connessione', 'error');
                }
            }

            function downloadQRById(qrId) {
                showNotification('📥 Download QR ' + qrId + ' avviato!', 'success');
                
                // Simulate download
                setTimeout(() => {
                    const link = document.createElement('a');
                    link.download = 'QR_' + qrId + '.png';
                    link.href = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';
                    link.click();
                }, 500);
            }

            function duplicateQR(qrId) {
                if (confirm('Vuoi duplicare il QR ' + qrId + '?')) {
                    showNotification('📋 QR ' + qrId + ' duplicato con successo!', 'success');
                    // In real implementation, this would call the API to duplicate
                }
            }

            function deleteQR(qrId) {
                if (confirm('Sei sicuro di voler eliminare il QR ' + qrId + '?\\n\\nQuesta azione non può essere annullata.')) {
                    showNotification('🗑️ QR ' + qrId + ' eliminato con successo!', 'success');
                    // In real implementation, this would call DELETE API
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
