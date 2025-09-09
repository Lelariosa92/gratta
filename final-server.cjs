const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const QRCode = require('qrcode');

const PORT = 3000;

// In-memory storage (in production would use database)
const vouchers = new Map();
const sessions = new Map();
const campaigns = new Map();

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

function generateVoucherPDF(voucherCode, prize) {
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
        .qr-placeholder {
            width: 100px; height: 100px; background: #f0f0f0;
            border: 2px dashed #ccc; margin: 20px auto;
            display: flex; align-items: center; justify-content: center;
            font-size: 12px; color: #999;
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
        
        <div class="qr-placeholder">
            QR CODE<br>
            (per validazione)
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
            <p style="font-size: 12px; line-height: 1.4;">
                Questo voucher è personale e non trasferibile. 
                Valido solo per il premio specificato. 
                In caso di smarrimento non sarà possibile ottenere un duplicato. 
                La pizzeria si riserva il diritto di verificare l'autenticità del voucher.
            </p>
        </div>
        
        <div class="footer">
            <p>📅 Generato il ${today.toLocaleDateString('it-IT')} alle ${today.toLocaleTimeString('it-IT')}</p>
            <p>🎯 ID Sessione: ${voucherCode.split('-').pop()}</p>
            <p>Powered by <strong>GrattaVinci Pro</strong> • www.grattavinciploading.com</p>
        </div>
    </div>
</body>
</html>`;
}

function serveFile(filePath, contentType, res) {
    fs.readFile(filePath, (err, content) => {
        if (err) {
            console.error('File read error:', err);
            res.writeHead(404, { 'Content-Type': 'text/html' });
            res.end('<h1>404 - File Not Found</h1>');
            return;
        }
        
        res.writeHead(200, { 
            'Content-Type': contentType,
            'Cache-Control': 'no-cache',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(content);
    });
}

const server = http.createServer(async (req, res) => {
    console.log('Request:', req.method, req.url);
    
    let filePath = '';
    let contentType = 'text/html';
    
    // API Endpoints
    if (req.url === '/api/game/session' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                console.log('🎮 Creazione sessione gioco:', data);
                
                // Select random prize
                const selectedPrize = selectRandomPrize();
                
                // Generate unique voucher code
                const voucherCode = generateVoucherCode();
                
                // Store voucher
                vouchers.set(voucherCode, {
                    code: voucherCode,
                    prize: selectedPrize,
                    generated: new Date(),
                    used: false,
                    campaignId: data.campaign_id || 1,
                    playerInfo: data.player_info || null
                });
                
                // Create session
                const sessionId = Date.now().toString();
                sessions.set(sessionId, {
                    id: sessionId,
                    won: true,
                    voucherCode: voucherCode,
                    prize: selectedPrize,
                    createdAt: new Date()
                });
                
                console.log('✅ Voucher generato:', voucherCode, 'Premio:', selectedPrize.name);
                
                res.writeHead(200, { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                });
                res.end(JSON.stringify({
                    success: true,
                    session: {
                        id: sessionId,
                        won: true,
                        voucher: {
                            code: voucherCode,
                            prize: selectedPrize
                        }
                    }
                }));
                
            } catch (error) {
                console.error('❌ Errore creazione sessione:', error);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: 'Invalid request' }));
            }
        });
        return;
    }
    
    // Voucher PDF Download
    if (req.url.startsWith('/api/voucher/pdf/') && req.method === 'GET') {
        const voucherCode = req.url.split('/').pop();
        console.log('📄 Richiesta download voucher:', voucherCode);
        
        const voucher = vouchers.get(voucherCode);
        if (!voucher) {
            console.error('❌ Voucher non trovato:', voucherCode);
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Voucher not found' }));
            return;
        }
        
        const pdfContent = generateVoucherPDF(voucherCode, voucher.prize);
        
        res.writeHead(200, { 
            'Content-Type': 'text/html',
            'Content-Disposition': `attachment; filename="voucher_${voucherCode}.html"`,
            'Access-Control-Allow-Origin': '*'
        });
        res.end(pdfContent);
        
        console.log('✅ Voucher PDF generato per:', voucherCode);
        return;
    }
    
    // Voucher Validation (for restaurant use)
    if (req.url.startsWith('/api/voucher/validate/') && req.method === 'POST') {
        const voucherCode = req.url.split('/').pop();
        console.log('🔍 Validazione voucher:', voucherCode);
        
        const voucher = vouchers.get(voucherCode);
        if (!voucher) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ valid: false, error: 'Voucher not found' }));
            return;
        }
        
        if (voucher.used) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ valid: false, error: 'Voucher already used' }));
            return;
        }
        
        // Mark as used
        voucher.used = true;
        voucher.usedAt = new Date();
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            valid: true, 
            voucher: {
                code: voucherCode,
                prize: voucher.prize,
                generated: voucher.generated
            }
        }));
        
        console.log('✅ Voucher validato e utilizzato:', voucherCode);
        return;
    }
    
    // Get all campaigns
    if (req.url === '/api/campaigns' && req.method === 'GET') {
        console.log('📋 Richiesta lista campagne');
        
        const campaignList = Array.from(campaigns.values()).map(campaign => ({
            ...campaign,
            qrCodeUrl: campaign.qrCode ? `/api/campaigns/${campaign.id}/qr` : null
        }));
        
        res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ success: true, campaigns: campaignList }));
        return;
    }
    
    // Create new campaign
    if (req.url === '/api/campaigns' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                const campaignData = JSON.parse(body);
                console.log('➕ Creazione nuova campagna:', campaignData);
                
                // Generate new ID
                const newId = Math.max(...Array.from(campaigns.keys())) + 1;
                
                // Generate slug from name
                const slug = campaignData.name
                    .toLowerCase()
                    .replace(/[^a-z0-9\s-]/g, '')
                    .replace(/\s+/g, '-')
                    .replace(/-+/g, '-')
                    .trim('-');
                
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
                };
                
                campaigns.set(newId, newCampaign);
                
                console.log('✅ Campagna creata:', newCampaign.name, 'con ID:', newId);
                
                res.writeHead(200, { 
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*'
                });
                res.end(JSON.stringify({ 
                    success: true, 
                    campaign: newCampaign 
                }));
                
            } catch (error) {
                console.error('❌ Errore creazione campagna:', error);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, error: 'Invalid request' }));
            }
        });
        return;
    }
    
    // Generate QR Code for campaign
    if (req.url.match(/^\/api\/campaigns\/(\d+)\/qr$/) && req.method === 'GET') {
        const campaignId = parseInt(req.url.match(/^\/api\/campaigns\/(\d+)\/qr$/)[1]);
        console.log('📱 Generazione QR per campagna:', campaignId);
        
        const campaign = campaigns.get(campaignId);
        if (!campaign) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Campaign not found' }));
            return;
        }
        
        // Generate real QR code using qrcode library
        const gameUrl = `https://3000-ibkn3dwny88xeybvzzppx-6532622b.e2b.dev/play/${campaign.slug}`;
        
        try {
            // Generate QR code as SVG with custom options
            const qrSvg = await QRCode.toString(gameUrl, {
                type: 'svg',
                width: 200,
                margin: 2,
                color: {
                    dark: '#000000',  // Black dots
                    light: '#FFFFFF' // White background
                },
                errorCorrectionLevel: 'M'
            });
            
            // Store QR code reference
            campaign.qrCode = qrSvg;
            
            res.writeHead(200, { 
                'Content-Type': 'image/svg+xml',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600' // Cache for 1 hour
            });
            res.end(qrSvg);
            
        } catch (error) {
            console.error('❌ Errore generazione QR Code:', error);
            
            // Fallback: return error message
            res.writeHead(500, { 
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            });
            res.end(JSON.stringify({ 
                error: 'Failed to generate QR code',
                details: error.message 
            }));
        }
        
        console.log('✅ QR Code generato per:', campaign.name);
        return;
    }
    
    // Generate QR Code as PNG
    if (req.url.match(/^\/api\/campaigns\/(\d+)\/qr\.png$/) && req.method === 'GET') {
        const campaignId = parseInt(req.url.match(/^\/api\/campaigns\/(\d+)\/qr\.png$/)[1]);
        console.log('📱 Generazione QR PNG per campagna:', campaignId);
        
        const campaign = campaigns.get(campaignId);
        if (!campaign) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Campaign not found' }));
            return;
        }
        
        try {
            // Generate QR code as PNG buffer
            const gameUrl = `https://3000-ibkn3dwny88xeybvzzppx-6532622b.e2b.dev/play/${campaign.slug}`;
            const qrBuffer = await QRCode.toBuffer(gameUrl, {
                type: 'png',
                width: 300,
                margin: 4,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                },
                errorCorrectionLevel: 'M'
            });
            
            res.writeHead(200, { 
                'Content-Type': 'image/png',
                'Access-Control-Allow-Origin': '*',
                'Cache-Control': 'public, max-age=3600',
                'Content-Length': qrBuffer.length
            });
            res.end(qrBuffer);
            
            console.log('✅ QR Code PNG generato per:', campaign.name);
            
        } catch (error) {
            console.error('❌ Errore generazione QR PNG:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to generate QR PNG' }));
        }
        
        return;
    }
    
    // Get campaign statistics
    if (req.url === '/api/campaigns/stats' && req.method === 'GET') {
        console.log('📊 Richiesta statistiche campagne');
        
        const activeCampaigns = Array.from(campaigns.values()).filter(c => c.active).length;
        const totalCampaigns = campaigns.size;
        const totalPlays = Array.from(campaigns.values()).reduce((sum, c) => sum + c.totalPlays, 0);
        const totalWins = Array.from(campaigns.values()).reduce((sum, c) => sum + c.totalWins, 0);
        
        res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ 
            success: true, 
            stats: {
                activeCampaigns,
                totalCampaigns, 
                totalPlays,
                totalWins,
                winRate: totalPlays > 0 ? Math.round((totalWins / totalPlays) * 100) : 0
            }
        }));
        return;
    }
    
    // Get campaign configuration by slug
    if (req.url.match(/^\/api\/campaigns\/config\/(.+)$/) && req.method === 'GET') {
        const slug = req.url.match(/^\/api\/campaigns\/config\/(.+)$/)[1];
        console.log('⚙️ Richiesta configurazione campagna:', slug);
        
        const campaign = Array.from(campaigns.values()).find(c => c.slug === slug);
        if (!campaign) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Campaign not found' }));
            return;
        }
        
        res.writeHead(200, { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ 
            success: true, 
            campaign: {
                id: campaign.id,
                name: campaign.name,
                slug: campaign.slug,
                playerDataFields: campaign.playerDataFields
            }
        }));
        
        console.log('✅ Configurazione campagna inviata per:', campaign.name);
        return;
    }
    
    // CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(200, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }
    
    // Static file serving - Main pages
    if (req.url === '/' || req.url === '/index.html' || req.url === '/login') {
        filePath = path.join(__dirname, 'login.html');
    } else if (req.url === '/dashboard' || req.url === '/dashboard.html') {
        filePath = path.join(__dirname, 'dashboard-home.html');
    } else if (req.url === '/campaigns' || req.url === '/campaigns.html') {
        filePath = path.join(__dirname, 'campaigns.html');
    } else if (req.url === '/qr-generator') {
        // Redirect to campaigns page which has QR functionality
        res.writeHead(302, { 'Location': '/campaigns' });
        res.end();
        return;
    } else if (req.url.startsWith('/play/')) {
        // Game pages - support multiple campaign slugs
        filePath = path.join(__dirname, 'grattavinci-completo.html');
    } else if (req.url === '/canvas-test' || req.url === '/test') {
        filePath = path.join(__dirname, 'public', 'canvas-test.html');
    } else if (req.url.startsWith('/static/')) {
        // Serve static files
        const staticPath = req.url.substring(8); // Remove '/static/'
        filePath = path.join(__dirname, 'public', 'static', staticPath);
        
        // Determine content type
        if (staticPath.endsWith('.css')) {
            contentType = 'text/css';
        } else if (staticPath.endsWith('.js')) {
            contentType = 'application/javascript';
        } else if (staticPath.endsWith('.png')) {
            contentType = 'image/png';
        } else if (staticPath.endsWith('.jpg') || staticPath.endsWith('.jpeg')) {
            contentType = 'image/jpeg';
        } else if (staticPath.endsWith('.svg')) {
            contentType = 'image/svg+xml';
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'text/html' });
        res.end(`
            <!DOCTYPE html>
            <html lang="it">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>404 - Pagina non trovata</title>
                <script src="https://cdn.tailwindcss.com"></script>
                <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
            </head>
            <body class="bg-gradient-to-br from-red-900 via-purple-900 to-indigo-900 min-h-screen flex items-center justify-center">
                <div class="bg-white/10 backdrop-blur-lg rounded-2xl p-8 max-w-2xl w-full mx-4 text-white">
                    <div class="text-center mb-8">
                        <i class="fas fa-exclamation-triangle text-6xl text-yellow-400 mb-4"></i>
                        <h1 class="text-4xl font-bold mb-2">404 - Pagina non trovata</h1>
                        <p class="text-white/70">La pagina richiesta non esiste. Ecco le pagine disponibili:</p>
                    </div>
                    
                    <div class="space-y-4">
                        <div class="bg-white/5 rounded-lg p-4">
                            <h3 class="text-xl font-semibold mb-3 text-blue-300">
                                <i class="fas fa-home mr-2"></i>Pagine Principali
                            </h3>
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <a href="/" class="block bg-blue-500/20 hover:bg-blue-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-sign-in-alt mr-2"></i>Login / Homepage
                                </a>
                                <a href="/dashboard" class="block bg-green-500/20 hover:bg-green-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-tachometer-alt mr-2"></i>Dashboard
                                </a>
                                <a href="/campaigns" class="block bg-purple-500/20 hover:bg-purple-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-ticket-alt mr-2"></i>Gestione Campagne
                                </a>
                                <a href="/qr-generator" class="block bg-orange-500/20 hover:bg-orange-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-qrcode mr-2"></i>Generatore QR
                                </a>
                            </div>
                        </div>
                        
                        <div class="bg-white/5 rounded-lg p-4">
                            <h3 class="text-xl font-semibold mb-3 text-green-300">
                                <i class="fas fa-gamepad mr-2"></i>Giochi Disponibili
                            </h3>
                            <div class="grid grid-cols-1 gap-2">
                                <a href="/play/mario-pizza-promo" class="block bg-red-500/20 hover:bg-red-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-pizza-slice mr-2"></i>Promo Pizza Settembre
                                </a>
                                <a href="/play/weekend-special" class="block bg-yellow-500/20 hover:bg-yellow-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-calendar-weekend mr-2"></i>Offerta Weekend
                                </a>
                                <a href="/play/student-discount" class="block bg-blue-500/20 hover:bg-blue-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-graduation-cap mr-2"></i>Promo Studenti
                                </a>
                            </div>
                        </div>
                        
                        <div class="bg-white/5 rounded-lg p-4">
                            <h3 class="text-xl font-semibold mb-3 text-yellow-300">
                                <i class="fas fa-tools mr-2"></i>Test & Debug
                            </h3>
                            <div class="grid grid-cols-1 gap-2">
                                <a href="/canvas-test" class="block bg-gray-500/20 hover:bg-gray-500/30 rounded p-3 transition-all">
                                    <i class="fas fa-cog mr-2"></i>Canvas Test Diretto
                                </a>
                            </div>
                        </div>
                    </div>
                    
                    <div class="text-center mt-8">
                        <button onclick="history.back()" class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all">
                            <i class="fas fa-arrow-left mr-2"></i>Torna Indietro
                        </button>
                    </div>
                </div>
            </body>
            </html>
        `);
        return;
    }
    
    serveFile(filePath, contentType, res);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('🎯 Server finale avviato su http://localhost:' + PORT);
    console.log('📱 URLs disponibili:');
    console.log('   - http://localhost:' + PORT + '/');
    console.log('   - http://localhost:' + PORT + '/play/mario-pizza-promo');
    console.log('   - http://localhost:' + PORT + '/canvas-test');
});

server.on('error', (err) => {
    console.error('Server error:', err);
});