// 🔐 Authentication Frontend JavaScript for GrattaVinci Pro

class AuthManager {
    constructor() {
        this.initializeForm();
        // Only check existing auth on login/homepage, not on dashboard pages
        if (this.shouldCheckExistingAuth()) {
            this.checkExistingAuth();
        }
    }

    initializeForm() {
        const form = document.getElementById('loginForm');
        if (form) {
            form.addEventListener('submit', this.handleLogin.bind(this));
        }

        // Pre-fill demo credentials on click
        document.addEventListener('click', (e) => {
            if (e.target.closest('code')) {
                const credentials = e.target.textContent.split(' / ');
                if (credentials.length === 2) {
                    document.getElementById('email').value = credentials[0];
                    document.getElementById('password').value = credentials[1];
                    
                    // Set appropriate role
                    const email = credentials[0];
                    if (email.includes('admin@')) {
                        document.getElementById('role').value = 'super_admin';
                    } else {
                        document.getElementById('role').value = 'commercial_client';
                    }
                }
            }
        });
    }

    shouldCheckExistingAuth() {
        // Only redirect if we're on login/homepage pages, not dashboard pages
        const currentPath = window.location.pathname;
        const isLoginPage = currentPath === '/' || currentPath === '/login';
        const isDashboardPage = currentPath.includes('/admin') || 
                               currentPath.includes('/dashboard') || 
                               currentPath.includes('/qr-') ||
                               currentPath.includes('/play');
        
        console.log('🔍 Auth check - Path:', currentPath, 'IsLogin:', isLoginPage, 'IsDashboard:', isDashboardPage);
        
        return isLoginPage && !isDashboardPage;
    }

    checkExistingAuth() {
        const token = localStorage.getItem('auth_token');
        const user = localStorage.getItem('user_data');
        
        if (token && user) {
            try {
                const userData = JSON.parse(user);
                this.redirectToDashboard(userData.role);
            } catch (error) {
                console.error('Invalid stored user data:', error);
                this.clearAuthData();
            }
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const form = e.target;
        const formData = new FormData(form);
        const email = formData.get('email');
        const password = formData.get('password');
        const role = formData.get('role');

        // Validation
        if (!email || !password || !role) {
            this.showMessage('Tutti i campi sono obbligatori', 'error');
            return;
        }

        this.setLoading(true);

        try {
            const response = await axios.post('/api/auth/login', {
                email,
                password,
                role
            });

            if (response.data.success) {
                // Store authentication data
                localStorage.setItem('auth_token', response.data.token);
                localStorage.setItem('user_data', JSON.stringify(response.data.user));
                
                this.showMessage('Login effettuato con successo! Reindirizzamento in corso...', 'success');
                
                // Redirect to appropriate dashboard
                setTimeout(() => {
                    this.redirectToDashboard(response.data.user.role);
                }, 1500);
            } else {
                this.showMessage(response.data.error || 'Errore durante il login', 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            
            let errorMessage = 'Errore durante il login';
            
            if (error.response) {
                if (error.response.status === 401) {
                    errorMessage = 'Credenziali non valide';
                } else if (error.response.data?.error) {
                    errorMessage = error.response.data.error;
                }
            } else if (error.request) {
                errorMessage = 'Errore di connessione al server';
            }
            
            this.showMessage(errorMessage, 'error');
        } finally {
            this.setLoading(false);
        }
    }

    redirectToDashboard(role) {
        switch (role) {
            case 'super_admin':
                window.location.href = '/dashboard-complete';
                break;
            case 'commercial_client':
                window.location.href = '/dashboard-complete';
                break;
            default:
                console.error('Unknown role:', role);
                this.showMessage('Ruolo utente non riconosciuto', 'error');
        }
    }

    setLoading(loading) {
        const btn = document.getElementById('loginBtn');
        const btnText = document.getElementById('loginBtnText');
        
        if (loading) {
            btn.disabled = true;
            btn.classList.add('opacity-50', 'cursor-not-allowed');
            btnText.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Accesso in corso...';
        } else {
            btn.disabled = false;
            btn.classList.remove('opacity-50', 'cursor-not-allowed');
            btnText.innerHTML = '<i class="fas fa-sign-in-alt mr-2"></i>Accedi alla Piattaforma';
        }
    }

    showMessage(message, type) {
        const messageDiv = document.getElementById('message');
        messageDiv.className = `text-center p-3 rounded-lg ${type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'}`;
        messageDiv.textContent = message;
        messageDiv.classList.remove('hidden');
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            messageDiv.classList.add('hidden');
        }, 5000);
    }

    clearAuthData() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
    }

    // Static method to get auth token for API calls
    static getAuthToken() {
        return localStorage.getItem('auth_token');
    }

    // Static method to get user data
    static getUserData() {
        const userData = localStorage.getItem('user_data');
        return userData ? JSON.parse(userData) : null;
    }

    // Static method to logout
    static logout() {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user_data');
        window.location.href = '/';
    }

    // Static method to check if user is authenticated
    static isAuthenticated() {
        return !!localStorage.getItem('auth_token');
    }
}

// Configure axios defaults for authentication
axios.interceptors.request.use(function (config) {
    const token = AuthManager.getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle authentication errors globally
axios.interceptors.response.use(
    function (response) {
        return response;
    },
    function (error) {
        if (error.response && error.response.status === 401) {
            // Token expired or invalid
            AuthManager.logout();
        }
        return Promise.reject(error);
    }
);

// Initialize auth manager when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    new AuthManager();
});

// Make AuthManager available globally for other scripts
window.AuthManager = AuthManager;