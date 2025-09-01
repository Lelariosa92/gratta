// 🏪 Client Commercial Dashboard JavaScript for GrattaVinci Pro

class ClientDashboard {
    constructor() {
        this.currentView = 'overview';
        this.isInitializing = false;
        this.isInitialized = false;
        this.init();
    }

    async init() {
        // Prevent multiple initializations
        if (this.isInitializing || this.isInitialized) {
            console.log('Dashboard already initializing or initialized');
            return;
        }

        try {
            this.isInitializing = true;
            console.log('🔄 Initializing ClientDashboard...');

            // Show loading immediately
            this.showLoading();

            // Check authentication with delay to ensure DOM is ready
            await new Promise(resolve => setTimeout(resolve, 100));

            if (!AuthManager.isAuthenticated()) {
                console.log('❌ Not authenticated, redirecting to login...');
                window.location.href = '/';
                return;
            }

            const userData = AuthManager.getUserData();
            if (!userData || userData.role !== 'commercial_client') {
                console.log('❌ Invalid user role, logging out...');
                AuthManager.logout();
                return;
            }

            console.log('✅ Authentication valid, rendering dashboard...');

            // Render dashboard with error handling
            await this.renderLayout();
            await this.loadOverviewData();
            this.setupEventListeners();
            
            // Hide loading
            this.hideLoading();
            
            this.isInitialized = true;
            console.log('✅ Dashboard initialization completed');

        } catch (error) {
            console.error('❌ Dashboard initialization error:', error);
            this.showError('Errore durante il caricamento della dashboard. Riprova.');
        } finally {
            this.isInitializing = false;
        }
    }

    renderLayout() {
        const userData = AuthManager.getUserData();
        const container = document.getElementById('client-dashboard');
        
        container.innerHTML = `
            <!-- Header -->
            <header class="bg-white shadow-sm border-b border-gray-200">
                <div class="flex justify-between items-center px-6 py-4">
                    <div>
                        <h1 class="text-2xl font-semibold text-gray-900">
                            <i class="fas fa-store mr-2 text-blue-500"></i>
                            Dashboard Cliente
                        </h1>
                        <p class="text-gray-600 mt-1">Benvenuto, ${userData.name}</p>
                    </div>
                    <div class="flex items-center space-x-4">
                        <span class="text-sm text-gray-500">ID Cliente: ${userData.businessId}</span>
                        <button onclick="AuthManager.logout()" class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors">
                            <i class="fas fa-sign-out-alt mr-2"></i>Logout
                        </button>
                    </div>
                </div>
            </header>

            <!-- Main Content -->
            <main class="flex-1 bg-gray-50 p-6">
                <!-- Status Cards -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center">
                            <div class="flex-shrink-0">
                                <i class="fas fa-bullhorn text-3xl text-blue-500"></i>
                            </div>
                            <div class="ml-5">
                                <p class="text-sm font-medium text-gray-500">Campagne Attive</p>
                                <p class="text-2xl font-bold text-gray-900">3</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center">
                            <div class="flex-shrink-0">
                                <i class="fas fa-gamepad text-3xl text-green-500"></i>
                            </div>
                            <div class="ml-5">
                                <p class="text-sm font-medium text-gray-500">Giochi (30gg)</p>
                                <p class="text-2xl font-bold text-gray-900">1,247</p>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white rounded-lg shadow p-6">
                        <div class="flex items-center">
                            <div class="flex-shrink-0">
                                <i class="fas fa-trophy text-3xl text-yellow-500"></i>
                            </div>
                            <div class="ml-5">
                                <p class="text-sm font-medium text-gray-500">Premi Vinti</p>
                                <p class="text-2xl font-bold text-gray-900">187</p>
                                <p class="text-sm text-gray-500">Tasso: 15.0%</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="bg-white rounded-lg shadow mb-8">
                    <div class="px-6 py-4 border-b border-gray-200">
                        <h3 class="text-lg font-semibold text-gray-900">Azioni Rapide</h3>
                    </div>
                    <div class="p-6">
                        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                            <button onclick="clientDashboard.showCreateCampaignModal()" class="bg-blue-500 hover:bg-blue-600 text-white p-4 rounded-lg transition-colors text-center">
                                <i class="fas fa-plus-circle text-2xl mb-2"></i>
                                <p class="font-semibold">Nuova Campagna</p>
                            </button>
                            
                            <button onclick="clientDashboard.showDownloadsModal()" class="bg-green-500 hover:bg-green-600 text-white p-4 rounded-lg transition-colors text-center">
                                <i class="fas fa-download text-2xl mb-2"></i>
                                <p class="font-semibold">Download Assets</p>
                            </button>
                            
                            <button onclick="clientDashboard.showQRCodesModal()" class="bg-purple-500 hover:bg-purple-600 text-white p-4 rounded-lg transition-colors text-center">
                                <i class="fas fa-qrcode text-2xl mb-2"></i>
                                <p class="font-semibold">Codici QR</p>
                            </button>
                            
                            <button onclick="clientDashboard.showAnalyticsModal()" class="bg-orange-500 hover:bg-orange-600 text-white p-4 rounded-lg transition-colors text-center">
                                <i class="fas fa-chart-bar text-2xl mb-2"></i>
                                <p class="font-semibold">Analytics</p>
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Recent Campaigns -->
                <div class="bg-white rounded-lg shadow">
                    <div class="px-6 py-4 border-b border-gray-200">
                        <h3 class="text-lg font-semibold text-gray-900">Le Tue Campagne</h3>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y divide-gray-200">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nome Campagna</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stato</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Periodo</th>
                                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statistiche</th>
                                    <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Azioni</th>
                                </tr>
                            </thead>
                            <tbody class="bg-white divide-y divide-gray-200">
                                ${this.renderCampaignsRows()}
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- In Development Notice -->
                <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <div class="flex items-start">
                        <div class="flex-shrink-0">
                            <i class="fas fa-info-circle text-blue-500 text-xl"></i>
                        </div>
                        <div class="ml-3">
                            <h3 class="text-sm font-medium text-blue-800 mb-2">🚧 Dashboard Cliente in Sviluppo</h3>
                            <div class="text-sm text-blue-700">
                                <p class="mb-2"><strong>Funzionalità Completate:</strong></p>
                                <ul class="list-disc list-inside space-y-1 mb-4">
                                    <li>✅ Autenticazione sicura con JWT</li>
                                    <li>✅ Overview dashboard con statistiche</li>
                                    <li>✅ Layout responsive e user-friendly</li>
                                    <li>✅ Sistema di logout sicuro</li>
                                </ul>
                                
                                <p class="mb-2"><strong>Prossimi Sviluppi:</strong></p>
                                <ul class="list-disc list-inside space-y-1">
                                    <li>⏳ Wizard creazione campagne step-by-step</li>
                                    <li>⏳ Configurazione premi (probabilità, quantità, scadenze)</li>
                                    <li>⏳ Generazione automatica QR codes e assets</li>
                                    <li>⏳ Analytics dettagliate con grafici interattivi</li>
                                    <li>⏳ Sistema download PDF A4 per stampa</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        `;
    }

    renderCampaignsRows() {
        const userData = AuthManager.getUserData();
        
        // Mock data basato sul tipo di business
        const mockCampaigns = {
            'Pizzeria Mario': [
                { name: 'Promo Pizza Settembre', status: 'active', period: '01/09 - 30/09', games: 1247, wins: 187 },
                { name: 'Dolci Estate', status: 'completed', period: '01/08 - 31/08', games: 892, wins: 134 },
                { name: 'Aperitivo Happy Hour', status: 'draft', period: '01/10 - 31/10', games: 0, wins: 0 }
            ],
            'Salone Bellezza Laura': [
                { name: 'Trattamenti Bellezza Ottobre', status: 'active', period: '01/10 - 31/10', games: 856, wins: 89 },
                { name: 'Back to School Hair', status: 'completed', period: '01/09 - 15/09', games: 634, wins: 67 },
                { name: 'Natale Luxury', status: 'draft', period: '01/12 - 24/12', games: 0, wins: 0 }
            ],
            'FitZone Gym': [
                { name: 'Fitness Challenge Novembre', status: 'active', period: '01/11 - 30/11', games: 2134, wins: 234 },
                { name: 'Summer Body', status: 'completed', period: '01/06 - 31/08', games: 1567, wins: 198 },
                { name: 'New Year Resolution', status: 'draft', period: '01/01 - 31/01', games: 0, wins: 0 }
            ]
        };

        const campaigns = mockCampaigns[userData.name] || [
            { name: 'Campagna Demo', status: 'active', period: '01/09 - 30/09', games: 500, wins: 75 }
        ];

        return campaigns.map(campaign => `
            <tr class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                    <div class="text-sm font-medium text-gray-900">${campaign.name}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        campaign.status === 'active' ? 'bg-green-100 text-green-800' :
                        campaign.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-yellow-100 text-yellow-800'
                    }">
                        ${campaign.status === 'active' ? '🟢 Attiva' :
                          campaign.status === 'completed' ? '⚪ Completata' :
                          '🟡 Bozza'}
                    </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ${campaign.period}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>Giochi: ${campaign.games.toLocaleString()}</div>
                    <div class="text-gray-500">Vincite: ${campaign.wins} (${campaign.games > 0 ? ((campaign.wins / campaign.games) * 100).toFixed(1) : '0.0'}%)</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button class="text-blue-600 hover:text-blue-900 mr-3">
                        <i class="fas fa-eye"></i> Vedi
                    </button>
                    <button class="text-green-600 hover:text-green-900">
                        <i class="fas fa-download"></i> Download
                    </button>
                </td>
            </tr>
        `).join('');
    }

    setupEventListeners() {
        // Event listeners for future functionality
    }

    loadOverviewData() {
        // This would load real data in production
        console.log('Loading client overview data...');
    }

    // Modal functions (placeholders for future development)
    showCreateCampaignModal() {
        alert('🚧 Funzionalità "Nuova Campagna" in sviluppo\\n\\nCaratteristiche future:\\n- Wizard step-by-step\\n- Configurazione premi personalizzati\\n- Selezione template per categoria\\n- Generazione automatica QR code');
    }

    showDownloadsModal() {
        alert('🚧 Funzionalità "Download Assets" in sviluppo\\n\\nCaratteristiche future:\\n- Video promozionali MP4\\n- QR codes in alta risoluzione\\n- PDF A4 per stampa\\n- Loghi e materiale branding');
    }

    showQRCodesModal() {
        alert('🚧 Funzionalità "Codici QR" in sviluppo\\n\\nCaratteristiche future:\\n- Generazione QR dinamici\\n- Personalizzazione per campagna\\n- Export in vari formati\\n- Analytics scansioni');
    }

    showAnalyticsModal() {
        alert('🚧 Funzionalità "Analytics" in sviluppo\\n\\nCaratteristiche future:\\n- Grafici interattivi con Chart.js\\n- ROI e conversioni dettagliate\\n- Analisi geografica giocatori\\n- Trends temporali');
    }

    showLoading() {
        const container = document.getElementById('client-dashboard');
        container.innerHTML = `
            <div class="flex items-center justify-center min-h-screen bg-gray-50">
                <div class="text-center">
                    <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <h2 class="text-xl font-semibold text-gray-700 mb-2">Caricamento Dashboard</h2>
                    <p class="text-gray-500">Preparando i tuoi dati...</p>
                </div>
            </div>
        `;
    }

    hideLoading() {
        // Loading will be replaced by renderLayout
    }

    showError(message) {
        const container = document.getElementById('client-dashboard');
        container.innerHTML = `
            <div class="flex items-center justify-center min-h-screen bg-gray-50">
                <div class="text-center max-w-md mx-auto">
                    <div class="text-red-500 text-6xl mb-4">⚠️</div>
                    <h2 class="text-xl font-semibold text-gray-700 mb-2">Errore di Caricamento</h2>
                    <p class="text-gray-500 mb-4">${message}</p>
                    <button onclick="window.location.reload()" 
                            class="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors">
                        Riprova
                    </button>
                </div>
            </div>
        `;
    }
}

// Initialize client dashboard when DOM is loaded
function initializeDashboard() {
    // Prevent multiple initializations
    if (window.clientDashboard) {
        console.log('Dashboard already exists, skipping initialization');
        return;
    }

    try {
        console.log('🚀 Starting dashboard initialization...');
        
        if (document.readyState === 'loading') {
            console.log('⏳ DOM still loading, waiting for DOMContentLoaded...');
            document.addEventListener('DOMContentLoaded', () => {
                if (!window.clientDashboard) {
                    window.clientDashboard = new ClientDashboard();
                }
            });
        } else {
            console.log('✅ DOM ready, initializing immediately');
            window.clientDashboard = new ClientDashboard();
        }
    } catch (error) {
        console.error('❌ Error initializing dashboard:', error);
        // No automatic retry to prevent loops
    }
}

// Start initialization only once
if (!window.dashboardInitialized) {
    window.dashboardInitialized = true;
    initializeDashboard();
}