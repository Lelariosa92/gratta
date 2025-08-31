// 👑 Super Admin Dashboard JavaScript for GrattaVinci Pro

class AdminDashboard {
    constructor() {
        this.currentView = 'overview';
        this.init();
    }

    async init() {
        // Check authentication
        if (!AuthManager.isAuthenticated()) {
            window.location.href = '/';
            return;
        }

        const userData = AuthManager.getUserData();
        if (!userData || userData.role !== 'super_admin') {
            AuthManager.logout();
            return;
        }

        this.renderLayout();
        this.loadOverviewData();
        this.setupEventListeners();
    }

    renderLayout() {
        const container = document.getElementById('admin-dashboard');
        container.innerHTML = `
            <!-- Sidebar Navigation -->
            <div class="flex h-screen bg-gray-100">
                <div class="w-64 bg-gray-800 text-white">
                    <div class="p-4">
                        <h2 class="text-2xl font-bold text-yellow-400">
                            <i class="fas fa-crown mr-2"></i>Super Admin
                        </h2>
                        <p class="text-gray-400 text-sm mt-1">GrattaVinci Pro Dashboard</p>
                    </div>
                    
                    <nav class="mt-8">
                        <a href="#" data-view="overview" class="nav-item flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors active">
                            <i class="fas fa-chart-line mr-3"></i>
                            Overview
                        </a>
                        <a href="#" data-view="clients" class="nav-item flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                            <i class="fas fa-users mr-3"></i>
                            Clienti Commerciali
                        </a>
                        <a href="#" data-view="analytics" class="nav-item flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                            <i class="fas fa-chart-pie mr-3"></i>
                            Analytics Globali
                        </a>
                        <a href="#" data-view="settings" class="nav-item flex items-center px-6 py-3 text-gray-300 hover:bg-gray-700 hover:text-white transition-colors">
                            <i class="fas fa-cog mr-3"></i>
                            Configurazioni
                        </a>
                    </nav>

                    <div class="absolute bottom-4 left-4 right-4">
                        <button onclick="AuthManager.logout()" class="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors">
                            <i class="fas fa-sign-out-alt mr-2"></i>Logout
                        </button>
                    </div>
                </div>

                <!-- Main Content -->
                <div class="flex-1 flex flex-col overflow-hidden">
                    <!-- Header -->
                    <header class="bg-white shadow-sm border-b border-gray-200">
                        <div class="flex justify-between items-center px-6 py-4">
                            <h1 id="page-title" class="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>
                            <div class="flex items-center space-x-4">
                                <span class="text-gray-600">Benvenuto, ${AuthManager.getUserData()?.name}</span>
                                <div class="h-8 w-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                                    <i class="fas fa-user text-white text-sm"></i>
                                </div>
                            </div>
                        </div>
                    </header>

                    <!-- Content Area -->
                    <main id="main-content" class="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-6">
                        <!-- Dynamic content will be loaded here -->
                    </main>
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.currentTarget.getAttribute('data-view');
                this.switchView(view);
            });
        });
    }

    switchView(view) {
        // Update navigation active state
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active', 'bg-gray-700', 'text-white');
            item.classList.add('text-gray-300');
        });
        
        document.querySelector(`[data-view="${view}"]`).classList.add('active', 'bg-gray-700', 'text-white');
        document.querySelector(`[data-view="${view}"]`).classList.remove('text-gray-300');

        // Update content
        this.currentView = view;
        
        const titles = {
            overview: 'Dashboard Overview',
            clients: 'Gestione Clienti Commerciali', 
            analytics: 'Analytics Globali',
            settings: 'Configurazioni Sistema'
        };

        document.getElementById('page-title').textContent = titles[view] || 'Dashboard';

        // Load appropriate content
        switch (view) {
            case 'overview':
                this.loadOverviewData();
                break;
            case 'clients':
                this.loadClientsData();
                break;
            case 'analytics':
                this.loadAnalyticsData();
                break;
            case 'settings':
                this.loadSettingsData();
                break;
        }
    }

    async loadOverviewData() {
        const content = document.getElementById('main-content');
        content.innerHTML = '<div class="flex justify-center items-center h-64"><i class="fas fa-spinner fa-spin text-3xl text-gray-400"></i></div>';

        try {
            const response = await axios.get('/api/admin/dashboard');
            const { dashboard } = response.data;

            content.innerHTML = `
                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div class="bg-white overflow-hidden shadow rounded-lg">
                        <div class="p-5">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <i class="fas fa-users text-3xl text-blue-500"></i>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Clienti Attivi</dt>
                                        <dd class="text-3xl font-bold text-gray-900">${dashboard.overview.total_clients}</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white overflow-hidden shadow rounded-lg">
                        <div class="p-5">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <i class="fas fa-bullhorn text-3xl text-green-500"></i>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Campagne Attive</dt>
                                        <dd class="text-3xl font-bold text-gray-900">${dashboard.overview.active_campaigns}</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white overflow-hidden shadow rounded-lg">
                        <div class="p-5">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <i class="fas fa-gamepad text-3xl text-purple-500"></i>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Giochi (30gg)</dt>
                                        <dd class="text-3xl font-bold text-gray-900">${dashboard.overview.total_games_30d}</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="bg-white overflow-hidden shadow rounded-lg">
                        <div class="p-5">
                            <div class="flex items-center">
                                <div class="flex-shrink-0">
                                    <i class="fas fa-trophy text-3xl text-yellow-500"></i>
                                </div>
                                <div class="ml-5 w-0 flex-1">
                                    <dl>
                                        <dt class="text-sm font-medium text-gray-500 truncate">Premi Vinti</dt>
                                        <dd class="text-3xl font-bold text-gray-900">${dashboard.overview.total_prizes_30d}</dd>
                                        <dd class="text-sm text-gray-500">Tasso: ${dashboard.overview.conversion_rate}%</dd>
                                    </dl>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Charts Row -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <!-- Categories Chart -->
                    <div class="bg-white p-6 rounded-lg shadow">
                        <h3 class="text-lg font-semibold text-gray-900 mb-4">Clienti per Categoria</h3>
                        <canvas id="categoriesChart" width="400" height="200"></canvas>
                    </div>

                    <!-- Trends Chart -->
                    <div class="bg-white p-6 rounded-lg shadow">
                        <h3 class="text-lg font-semibold text-gray-900 mb-4">Andamento Giochi (7 giorni)</h3>
                        <canvas id="trendsChart" width="400" height="200"></canvas>
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="bg-white shadow rounded-lg p-6">
                    <h3 class="text-lg font-semibold text-gray-900 mb-4">Attività Recente</h3>
                    <div class="text-gray-500 text-center py-8">
                        <i class="fas fa-clock text-3xl mb-2"></i>
                        <p>Sistema di monitoraggio attività in tempo reale</p>
                    </div>
                </div>
            `;

            // Render charts
            this.renderCategoriesChart(dashboard.categories);
            this.renderTrendsChart(dashboard.trends);

        } catch (error) {
            console.error('Error loading overview:', error);
            content.innerHTML = `
                <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <strong>Errore:</strong> Impossibile caricare i dati del dashboard.
                </div>
            `;
        }
    }

    async loadClientsData() {
        const content = document.getElementById('main-content');
        content.innerHTML = '<div class="flex justify-center items-center h-64"><i class="fas fa-spinner fa-spin text-3xl text-gray-400"></i></div>';

        try {
            const response = await axios.get('/api/admin/clients');
            const { clients } = response.data;

            content.innerHTML = `
                <!-- Header with Add Button -->
                <div class="flex justify-between items-center mb-6">
                    <h2 class="text-xl font-semibold text-gray-900">Clienti Commerciali (${clients.length})</h2>
                    <button onclick="adminDashboard.showCreateClientModal()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">
                        <i class="fas fa-plus mr-2"></i>Nuovo Cliente
                    </button>
                </div>

                <!-- Clients Table -->
                <div class="bg-white shadow-sm rounded-lg overflow-hidden">
                    <table class="min-w-full divide-y divide-gray-200">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Business</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Categoria</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Piano</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Statistiche (30g)</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Stato</th>
                                <th class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Azioni</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            ${clients.map(client => `
                                <tr class="hover:bg-gray-50">
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="flex items-center">
                                            <div class="flex-shrink-0 h-10 w-10">
                                                <div class="h-10 w-10 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 flex items-center justify-center text-white font-semibold">
                                                    ${client.business_name.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <div class="ml-4">
                                                <div class="text-sm font-medium text-gray-900">${client.business_name}</div>
                                                <div class="text-sm text-gray-500">${client.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            ${client.business_category}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${client.subscription_plan === 'premium' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'}">
                                            ${client.subscription_plan}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        <div>Campagne: ${client.stats.total_campaigns}</div>
                                        <div class="text-gray-500">Giochi: ${client.stats.games_30d} | Vincite: ${client.stats.wins_30d}</div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${client.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                                            ${client.is_active ? 'Attivo' : 'Inattivo'}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onclick="adminDashboard.editClient(${client.id})" class="text-indigo-600 hover:text-indigo-900 mr-3">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button onclick="adminDashboard.toggleClientStatus(${client.id}, ${!client.is_active})" class="text-${client.is_active ? 'red' : 'green'}-600 hover:text-${client.is_active ? 'red' : 'green'}-900">
                                            <i class="fas fa-${client.is_active ? 'ban' : 'check'}"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Create Client Modal (hidden) -->
                <div id="createClientModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full hidden z-50">
                    <!-- Modal content will be dynamically generated -->
                </div>
            `;

        } catch (error) {
            console.error('Error loading clients:', error);
            content.innerHTML = `
                <div class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                    <strong>Errore:</strong> Impossibile caricare i clienti.
                </div>
            `;
        }
    }

    // Chart rendering methods
    renderCategoriesChart(categories) {
        const ctx = document.getElementById('categoriesChart')?.getContext('2d');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: categories.map(c => c.business_category),
                datasets: [{
                    data: categories.map(c => c.count),
                    backgroundColor: [
                        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
                        '#8B5CF6', '#06B6D4', '#F97316', '#84CC16'
                    ]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    renderTrendsChart(trends) {
        const ctx = document.getElementById('trendsChart')?.getContext('2d');
        if (!ctx) return;

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: trends.map(t => new Date(t.date).toLocaleDateString('it-IT')),
                datasets: [{
                    label: 'Giochi',
                    data: trends.map(t => t.games),
                    borderColor: '#3B82F6',
                    backgroundColor: '#3B82F6',
                    fill: false
                }, {
                    label: 'Vincite',
                    data: trends.map(t => t.wins),
                    borderColor: '#10B981',
                    backgroundColor: '#10B981',
                    fill: false
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    // Modal methods (placeholder)
    showCreateClientModal() {
        alert('Funzionalità creazione cliente in sviluppo');
    }

    editClient(clientId) {
        alert(`Modifica cliente ${clientId} in sviluppo`);
    }

    toggleClientStatus(clientId, newStatus) {
        if (confirm(`Sei sicuro di voler ${newStatus ? 'attivare' : 'disattivare'} questo cliente?`)) {
            alert(`Toggle status cliente ${clientId} in sviluppo`);
        }
    }

    loadAnalyticsData() {
        document.getElementById('main-content').innerHTML = `
            <div class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
                <i class="fas fa-info-circle mr-2"></i>
                <strong>Analytics Globali:</strong> Funzionalità in sviluppo
            </div>
        `;
    }

    loadSettingsData() {
        document.getElementById('main-content').innerHTML = `
            <div class="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
                <i class="fas fa-info-circle mr-2"></i>
                <strong>Configurazioni Sistema:</strong> Funzionalità in sviluppo
            </div>
        `;
    }
}

// Initialize admin dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    window.adminDashboard = new AdminDashboard();
});