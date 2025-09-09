import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'
// @ts-ignore
import QRCode from 'qrcode'

const app = new Hono()

// In-memory storage (in production would use Cloudflare D1)
const vouchers = new Map()
const sessions = new Map()
const campaigns = new Map()

// Initialize with sample campaigns
campaigns.set(1, {
    id: 1,
    name: "Promo Pizza Settembre",
    description: "Campagna promozionale per il mese di settembre",
    startDate: "2024-09-01",
    endDate: "2024-09-30", 
    active: true,
    totalPlays: 156,
    totalWins: 89,
    slug: "mario-pizza-promo",
    qrCode: null,
    createdAt: new Date("2024-09-01"),
    playerDataFields: {
        requireName: true,
        requireEmail: true,
        requirePhone: true,
        requireAge: false,
        requireConsent: true
    }
});

campaigns.set(2, {
    id: 2,
    name: "Offerta Weekend",
    description: "Promozione speciale per i weekend",
    startDate: "2024-09-07",
    endDate: "2024-09-29",
    active: true, 
    totalPlays: 67,
    totalWins: 23,
    slug: "weekend-special",
    qrCode: null,
    createdAt: new Date("2024-09-07"),
    playerDataFields: {
        requireName: true,
        requireEmail: true,
        requirePhone: false,
        requireAge: true,
        requireConsent: true
    }
});

campaigns.set(3, {
    id: 3,
    name: "Promo Studenti",
    description: "Sconti dedicati agli studenti",
    startDate: "2024-08-15",
    endDate: "2024-08-31",
    active: false,
    totalPlays: 234,
    totalWins: 128,
    slug: "student-discount",
    qrCode: null,
    createdAt: new Date("2024-08-15"),
    playerDataFields: {
        requireName: false,
        requireEmail: true,
        requirePhone: false,
        requireAge: false,
        requireConsent: true
    }
});

// Prize definitions
const PRIZES = [
    {
        id: 1,
        name: "Pizza Margherita Gratis",
        icon: "🍕",
        details: "Una pizza Margherita gratuita",
        probability: 15
    },
    {
        id: 2, 
        name: "20% Sconto Totale",
        icon: "💰",
        details: "20% di sconto su tutto l'ordine",
        probability: 25
    },
    {
        id: 3,
        name: "Bibita Omaggio",
        icon: "🥤",
        details: "Una bibita gratuita a scelta",
        probability: 30
    },
    {
        id: 4,
        name: "Dessert Gratis",
        icon: "🍰",
        details: "Un dessert della casa",
        probability: 20
    }
];

function generateVoucherCode() {
    const today = new Date();
    const dateStr = today.getFullYear() + 
                   String(today.getMonth() + 1).padStart(2, '0') + 
                   String(today.getDate()).padStart(2, '0');
    
    const randomNum = Math.floor(Math.random() * 99999).toString().padStart(5, '0');
    return `MARIO-${dateStr}-${randomNum}`;
}

function selectRandomPrize() {
    const random = Math.random() * 100;
    let cumulativeProbability = 0;
    
    for (const prize of PRIZES) {
        cumulativeProbability += prize.probability;
        if (random <= cumulativeProbability) {
            return prize;
        }
    }
    
    return PRIZES[0];
}

function generateVoucherPDF(voucherCode: string, prize: any) {
    const today = new Date();
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + 1);
    
    return `<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Voucher - ${voucherCode}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background: #f5f5f5; }
        .voucher { 
            max-width: 600px; margin: 0 auto; background: white; 
            border: 3px dashed #FF6B35; border-radius: 15px; 
            padding: 40px; text-align: center; 
            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        }
        .header { color: #FF6B35; font-size: 32px; font-weight: bold; margin-bottom: 10px; }
        .subheader { color: #666; font-size: 16px; margin-bottom: 30px; }
        .prize { font-size: 28px; color: #333; margin: 30px 0; }
        .icon { font-size: 64px; margin: 20px 0; }
        .code { 
            background: linear-gradient(135deg, #f0f0f0, #e0e0e0); 
            padding: 20px; font-family: 'Courier New', monospace; 
            font-size: 20px; border-radius: 10px; margin: 30px 0; 
            border: 2px solid #ddd; font-weight: bold;
        }
        .instructions { 
            background: #fff8e1; padding: 20px; border-radius: 10px; 
            margin: 30px 0; text-align: left; border-left: 5px solid #FF6B35;
        }
        .instructions h3 { margin-top: 0; color: #FF6B35; }
        .instructions li { margin: 8px 0; }
        .details { color: #666; font-size: 14px; line-height: 1.6; }
        .footer { 
            margin-top: 40px; padding-top: 20px; 
            border-top: 2px solid #eee; color: #999; font-size: 12px; 
        }
        @media print {
            body { background: white; }
            .voucher { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="voucher">
        <div class="header">🍕 PIZZERIA MARIO</div>
        <div class="subheader">Via Roma 123, Milano • Tel: 02-1234567</div>
        
        <div style="font-size: 24px; color: #FF6B35; margin: 20px 0; font-weight: bold;">
            ✨ VOUCHER PREMIO ✨
        </div>
        
        <div class="prize">
            <div class="icon">${prize.icon}</div>
            <div style="font-weight: bold;">${prize.name}</div>
            <div style="font-size: 18px; color: #666; margin-top: 10px;">${prize.details}</div>
        </div>
        
        <div class="code">
            CODICE VOUCHER<br>
            <span style="font-size: 24px; color: #FF6B35;">${voucherCode}</span>
        </div>
        
        <div class="instructions">
            <h3>📋 Istruzioni per l'utilizzo:</h3>
            <ol>
                <li>Presenta questo voucher al momento dell'ordine</li>
                <li>Mostra il codice al personale per la validazione</li>
                <li>Il voucher è valido fino al ${expiryDate.toLocaleDateString('it-IT')}</li>
                <li>Non cumulabile con altre promozioni in corso</li>
                <li>Valido solo presso Pizzeria Mario</li>
            </ol>
        </div>
        
        <div class="details">
            <p><strong>Condizioni d'uso:</strong></p>
            <p style="font-size: 12px; line-line-height: 1.4;">
                Questo voucher è personale e non trasferibile. 
                Valido solo per il premio specificato. 
                In caso di smarrimento non sarà possibile ottenere un duplicato. 
                La pizzeria si riserva il diritto di verificare l'autenticità del voucher.
            </p>
        </div>
        
        <div class="footer">
            <p>📅 Generato il ${today.toLocaleDateString('it-IT')} alle ${today.toLocaleTimeString('it-IT')}</p>
            <p>🎯 ID Sessione: ${voucherCode.split('-').pop()}</p>
            <p>Powered by <strong>GrattaVinci Pro</strong></p>
        </div>
    </div>
</body>
</html>`;
}

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files
app.use('/static/*', serveStatic({ root: './public' }))

// API Endpoints

// Game session creation
app.post('/api/game/session', async (c) => {
    try {
        const data = await c.req.json()
        console.log('🎮 Creazione sessione gioco:', data)
        
        // Select random prize
        const selectedPrize = selectRandomPrize()
        
        // Generate unique voucher code
        const voucherCode = generateVoucherCode()
        
        // Store voucher
        vouchers.set(voucherCode, {
            code: voucherCode,
            prize: selectedPrize,
            generated: new Date(),
            used: false,
            campaignId: data.campaign_id || 1,
            playerInfo: data.player_info || null
        })
        
        // Create session
        const sessionId = Date.now().toString()
        sessions.set(sessionId, {
            id: sessionId,
            won: true,
            voucherCode: voucherCode,
            prize: selectedPrize,
            createdAt: new Date()
        })
        
        console.log('✅ Voucher generato:', voucherCode, 'Premio:', selectedPrize.name)
        
        return c.json({
            success: true,
            session: {
                id: sessionId,
                won: true,
                voucher: {
                    code: voucherCode,
                    prize: selectedPrize
                }
            }
        })
        
    } catch (error) {
        console.error('❌ Errore creazione sessione:', error)
        return c.json({ success: false, error: 'Invalid request' }, 400)
    }
})

// Voucher PDF Download
app.get('/api/voucher/pdf/:code', async (c) => {
    const voucherCode = c.req.param('code')
    console.log('📄 Richiesta download voucher:', voucherCode)
    
    const voucher = vouchers.get(voucherCode)
    if (!voucher) {
        console.error('❌ Voucher non trovato:', voucherCode)
        return c.json({ error: 'Voucher not found' }, 404)
    }
    
    const pdfContent = generateVoucherPDF(voucherCode, voucher.prize)
    
    return new Response(pdfContent, {
        headers: {
            'Content-Type': 'text/html',
            'Content-Disposition': `attachment; filename="voucher_${voucherCode}.html"`,
            'Access-Control-Allow-Origin': '*'
        }
    })
})

// Get all campaigns
app.get('/api/campaigns', async (c) => {
    console.log('📋 Richiesta lista campagne')
    
    const campaignList = Array.from(campaigns.values()).map(campaign => ({
        ...campaign,
        qrCodeUrl: campaign.qrCode ? `/api/campaigns/${campaign.id}/qr` : null
    }))
    
    return c.json({ success: true, campaigns: campaignList })
})

// Create new campaign
app.post('/api/campaigns', async (c) => {
    try {
        const campaignData = await c.req.json()
        console.log('➕ Creazione nuova campagna:', campaignData)
        
        // Generate new ID
        const newId = Math.max(...Array.from(campaigns.keys())) + 1
        
        // Generate slug from name
        const slug = campaignData.name
            .toLowerCase()
            .replace(/[^a-z0-9\\s-]/g, '')
            .replace(/\\s+/g, '-')
            .replace(/-+/g, '-')
            .trim('-')
        
        const newCampaign = {
            id: newId,
            name: campaignData.name,
            description: campaignData.description || '',
            startDate: campaignData.startDate,
            endDate: campaignData.endDate,
            active: true,
            totalPlays: 0,
            totalWins: 0,
            slug: slug,
            qrCode: null,
            createdAt: new Date(),
            playerDataFields: campaignData.playerDataFields || {
                requireName: false,
                requireEmail: true,
                requirePhone: false,
                requireAge: false,
                requireConsent: true
            }
        }
        
        campaigns.set(newId, newCampaign)
        
        console.log('✅ Campagna creata:', newCampaign.name, 'con ID:', newId)
        
        return c.json({ 
            success: true, 
            campaign: newCampaign 
        })
        
    } catch (error) {
        console.error('❌ Errore creazione campagna:', error)
        return c.json({ success: false, error: 'Invalid request' }, 400)
    }
})

// Generate QR Code for campaign (SVG)
app.get('/api/campaigns/:id/qr', async (c) => {
    const campaignId = parseInt(c.req.param('id'))
    console.log('📱 Generazione QR per campagna:', campaignId)
    
    const campaign = campaigns.get(campaignId)
    if (!campaign) {
        return c.json({ error: 'Campaign not found' }, 404)
    }
    
    try {
        // Get current URL origin dynamically
        const url = new URL(c.req.url)
        const gameUrl = `${url.origin}/play/${campaign.slug}`
        
        // Generate QR code as SVG
        const qrSvg = await QRCode.toString(gameUrl, {
            type: 'svg',
            width: 200,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        })
        
        // Store QR code reference
        campaign.qrCode = qrSvg
        
        return new Response(qrSvg, {
            headers: {
                'Content-Type': 'image/svg+xml',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600'
            }
        })
        
    } catch (error) {
        console.error('❌ Errore generazione QR Code:', error)
        return c.json({ 
            error: 'Failed to generate QR code',
            details: error.message 
        }, 500)
    }
})

// Generate QR Code as PNG
app.get('/api/campaigns/:id/qr.png', async (c) => {
    const campaignId = parseInt(c.req.param('id'))
    console.log('📱 Generazione QR PNG per campagna:', campaignId)
    
    const campaign = campaigns.get(campaignId)
    if (!campaign) {
        return c.json({ error: 'Campaign not found' }, 404)
    }
    
    try {
        const url = new URL(c.req.url)
        const gameUrl = `${url.origin}/play/${campaign.slug}`
        
        const qrBuffer = await QRCode.toBuffer(gameUrl, {
            type: 'png',
            width: 300,
            margin: 4,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        })
        
        return new Response(qrBuffer, {
            headers: {
                'Content-Type': 'image/png',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600'
            }
        })
        
    } catch (error) {
        console.error('❌ Errore generazione QR PNG:', error)
        return c.json({ error: 'Failed to generate QR PNG' }, 500)
    }
})

// Get campaign statistics
app.get('/api/campaigns/stats', async (c) => {
    console.log('📊 Richiesta statistiche campagne')
    
    const activeCampaigns = Array.from(campaigns.values()).filter(c => c.active).length
    const totalCampaigns = campaigns.size
    const totalPlays = Array.from(campaigns.values()).reduce((sum, c) => sum + c.totalPlays, 0)
    const totalWins = Array.from(campaigns.values()).reduce((sum, c) => sum + c.totalWins, 0)
    
    return c.json({ 
        success: true, 
        stats: {
            activeCampaigns,
            totalCampaigns, 
            totalPlays,
            totalWins,
            winRate: totalPlays > 0 ? Math.round((totalWins / totalPlays) * 100) : 0
        }
    })
})

// Get campaign configuration by slug
app.get('/api/campaigns/config/:slug', async (c) => {
    const slug = c.req.param('slug')
    console.log('⚙️ Richiesta configurazione campagna:', slug)
    
    const campaign = Array.from(campaigns.values()).find(c => c.slug === slug)
    if (!campaign) {
        return c.json({ error: 'Campaign not found' }, 404)
    }
    
    return c.json({ 
        success: true, 
        campaign: {
            id: campaign.id,
            name: campaign.name,
            slug: campaign.slug,
            playerDataFields: campaign.playerDataFields
        }
    })
})

// Static file serving - Main pages
app.get('/', async (c) => {
    const loginHtml = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - GrattaVinci Pro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 min-h-screen flex items-center justify-center">
    <div class="bg-white/10 backdrop-blur-lg rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div class="text-center mb-8">
            <div class="text-6xl mb-4">🎯</div>
            <h1 class="text-3xl font-bold text-white mb-2">GrattaVinci Pro</h1>
            <p class="text-white/70">Sistema di gestione campagne promozionali</p>
        </div>
        
        <div class="space-y-4">
            <button onclick="loginAsAdmin()" class="w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-lg transition-all">
                <i class="fas fa-crown mr-2"></i>Accedi come Amministratore
            </button>
            
            <button onclick="loginAsUser()" class="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold py-3 px-6 rounded-lg transition-all">
                <i class="fas fa-user mr-2"></i>Accedi come Utente
            </button>
        </div>
    </div>

    <script>
        function loginAsAdmin() {
            localStorage.setItem('user', JSON.stringify({
                role: 'admin',
                name: 'Amministratore',
                loginTime: new Date().toISOString()
            }));
            window.location.href = '/dashboard';
        }
        
        function loginAsUser() {
            localStorage.setItem('user', JSON.stringify({
                role: 'user',
                name: 'Utente',
                loginTime: new Date().toISOString()
            }));
            window.location.href = '/dashboard';
        }
    </script>
</body>
</html>`;
    return c.html(loginHtml)
})

app.get('/login', async (c) => {
    return c.redirect('/')
})

app.get('/dashboard', async (c) => {
    const dashboardHtml = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard - GrattaVinci Pro</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 min-h-screen">
    <div class="container mx-auto px-4 py-8">
        <div class="text-center text-white">
            <h1 class="text-4xl font-bold mb-4">🎯 Dashboard GrattaVinci Pro</h1>
            <p class="text-xl mb-8">Gestisci le tue campagne promozionali</p>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                <a href="/campaigns" class="bg-white/10 backdrop-blur-lg rounded-xl p-8 hover:bg-white/20 transition-all">
                    <i class="fas fa-ticket-alt text-4xl mb-4 text-green-400"></i>
                    <h3 class="text-2xl font-bold mb-2">Gestione Campagne</h3>
                    <p class="text-white/70">Crea e gestisci le tue campagne promozionali</p>
                </a>
                
                <a href="/play/mario-pizza-promo" class="bg-white/10 backdrop-blur-lg rounded-xl p-8 hover:bg-white/20 transition-all">
                    <i class="fas fa-gamepad text-4xl mb-4 text-yellow-400"></i>
                    <h3 class="text-2xl font-bold mb-2">Testa Gioco</h3>
                    <p class="text-white/70">Prova il gioco gratta e vinci</p>
                </a>
            </div>
        </div>
    </div>
</body>
</html>`;
    return c.html(dashboardHtml)
})

app.get('/campaigns', async (c) => {
    // Return the campaigns HTML (we'll create this as a separate file)
    return c.html(`
        <!DOCTYPE html>
        <html lang="it">
        <head>
            <meta charset="UTF-8">
            <title>Gestione Campagne</title>
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body>
            <div class="container mx-auto p-8">
                <h1 class="text-3xl font-bold mb-8">Gestione Campagne</h1>
                <div id="campaignsContainer">Caricamento...</div>
            </div>
            <script>
                // Load campaigns dynamically
                fetch('/api/campaigns')
                    .then(r => r.json())
                    .then(data => {
                        const container = document.getElementById('campaignsContainer');
                        container.innerHTML = data.campaigns.map(c => 
                            \`<div class="border p-4 mb-4 rounded">
                                <h3>\${c.name}</h3>
                                <p>\${c.description}</p>
                                <a href="/play/\${c.slug}" class="bg-blue-500 text-white px-4 py-2 rounded">Testa</a>
                            </div>\`
                        ).join('');
                    });
            </script>
        </body>
        </html>
    `)
})

app.get('/qr-generator', async (c) => {
    return c.redirect('/campaigns')
})

app.get('/play/:slug', async (c) => {
    const gameHtml = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <title>Gratta e Vinci</title>
    <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="bg-gradient-to-br from-yellow-400 via-orange-500 to-red-600 min-h-screen">
    <div class="container mx-auto p-8 text-center">
        <h1 class="text-4xl font-bold text-white mb-8">🎫 Gratta e Vinci</h1>
        
        <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-md mx-auto">
            <div class="relative mb-8">
                <canvas id="gameCanvas" width="300" height="200" class="border-2 border-white/30 rounded-lg bg-silver cursor-crosshair"></canvas>
            </div>
            
            <button id="playBtn" class="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white font-bold py-3 px-6 rounded-lg mb-4">
                🎮 Inizia a Grattare!
            </button>
            
            <div id="result" class="hidden bg-white/20 p-4 rounded-lg">
                <h3 class="text-white text-xl mb-2">🎉 Complimenti!</h3>
                <p id="prizeText" class="text-white"></p>
                <button id="downloadBtn" class="mt-4 bg-blue-500 text-white px-4 py-2 rounded">Scarica Voucher</button>
            </div>
        </div>
    </div>

    <script>
        let canvas, ctx, isDrawing = false, gameStarted = false;
        let currentVoucherCode = null;

        function initCanvas() {
            canvas = document.getElementById('gameCanvas');
            ctx = canvas.getContext('2d');
            
            // Draw silver scratch surface
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Draw text underneath
            ctx.globalCompositeOperation = 'destination-over';
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = '#000';
            ctx.font = 'bold 24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🍕 HAI VINTO!', canvas.width/2, canvas.height/2);
            
            ctx.globalCompositeOperation = 'source-over';
            
            // Add event listeners
            canvas.addEventListener('mousedown', startScratch);
            canvas.addEventListener('mousemove', doScratch);
            canvas.addEventListener('mouseup', stopScratch);
        }

        function startScratch(e) {
            if (!gameStarted) return;
            isDrawing = true;
            doScratch(e);
        }

        function doScratch(e) {
            if (!isDrawing || !gameStarted) return;
            
            const rect = canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(x, y, 20, 0, 2 * Math.PI);
            ctx.fill();
            
            // Check if enough is scratched
            setTimeout(checkWin, 100);
        }

        function stopScratch() {
            isDrawing = false;
        }

        function checkWin() {
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const pixels = imageData.data;
            let transparent = 0;
            
            for (let i = 3; i < pixels.length; i += 4) {
                if (pixels[i] < 128) transparent++;
            }
            
            if (transparent > pixels.length / 16) {
                showWin();
            }
        }

        async function showWin() {
            try {
                const response = await fetch('/api/game/session', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        campaign_id: 1,
                        won: true
                    })
                });
                
                const result = await response.json();
                if (result.success && result.session.voucher) {
                    currentVoucherCode = result.session.voucher.code;
                    const prize = result.session.voucher.prize;
                    
                    document.getElementById('prizeText').textContent = 
                        \`\${prize.icon} \${prize.name}: \${prize.details}\`;
                    document.getElementById('result').classList.remove('hidden');
                    
                    document.getElementById('downloadBtn').onclick = () => {
                        window.open(\`/api/voucher/pdf/\${currentVoucherCode}\`, '_blank');
                    };
                }
            } catch (error) {
                console.error('Error:', error);
            }
        }

        document.getElementById('playBtn').onclick = () => {
            gameStarted = true;
            document.getElementById('playBtn').textContent = '🎯 Gratta per vincere!';
            document.getElementById('playBtn').disabled = true;
        };

        initCanvas();
    </script>
</body>
</html>`;
    return c.html(gameHtml)
})

// 404 handler
app.notFound(async (c) => {
    return c.html(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>404 - Not Found</title>
            <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-gray-900 text-white flex items-center justify-center min-h-screen">
            <div class="text-center">
                <h1 class="text-6xl font-bold mb-4">404</h1>
                <p class="text-xl mb-8">Pagina non trovata</p>
                <a href="/" class="bg-blue-500 hover:bg-blue-600 px-6 py-3 rounded-lg">
                    Torna alla Home
                </a>
            </div>
        </body>
        </html>
    `, 404)
})

export default app