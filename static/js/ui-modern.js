/**
 * Cricket Score Predictor - Modern UI Theme Manager
 * Dark/Light Mode Toggle with LocalStorage Persistence
 * Smooth Transitions and Animations
 */

class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.themeToggle = document.getElementById('theme-toggle');
        this.init();
    }

    init() {
        // Apply saved theme on load
        this.applyTheme(this.currentTheme);
        
        // Setup event listeners
        this.setupEventListeners();
        
        console.log('🎨 Theme Manager initialized');
    }

    setupEventListeners() {
        if (this.themeToggle) {
            const themeButtons = this.themeToggle.querySelectorAll('.theme-btn');
            themeButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const theme = e.currentTarget.dataset.theme;
                    this.toggleTheme(theme);
                });
            });
        }

        // Listen for system preference changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('theme')) {
                this.applyTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    toggleTheme(theme) {
        this.currentTheme = theme;
        localStorage.setItem('theme', theme);
        this.applyTheme(theme);
        
        // Add animation to theme toggle
        if (this.themeToggle) {
            this.themeToggle.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.themeToggle.style.transform = 'scale(1)';
            }, 200);
        }
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        this.updateToggleButton(theme);
        
        // Update meta theme color for mobile browsers
        this.updateMetaThemeColor(theme);
        
        console.log(`🎨 Theme applied: ${theme}`);
    }

    updateToggleButton(theme) {
        const lightBtn = document.querySelector('[data-theme="light"]');
        const darkBtn = document.querySelector('[data-theme="dark"]');
        
        if (lightBtn && darkBtn) {
            if (theme === 'dark') {
                darkBtn.classList.add('active');
                lightBtn.classList.remove('active');
            } else {
                lightBtn.classList.add('active');
                darkBtn.classList.remove('active');
            }
        }
    }

    updateMetaThemeColor(theme) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        const color = theme === 'dark' ? '#0f172a' : '#f8fafc';
        metaThemeColor.content = color;
    }

    getTheme() {
        return this.currentTheme;
    }

    isDark() {
        return this.currentTheme === 'dark';
    }

    isLight() {
        return this.currentTheme === 'light';
    }
}

/**
 * Scroll Effects Manager
 * Handles scroll-based animations and interactions
 */
class ScrollManager {
    constructor() {
        this.lastScrollY = window.scrollY;
        this.header = document.querySelector('.header');
        this.scrollTopBtn = document.getElementById('scroll-to-top');
        this.init();
    }

    init() {
        window.addEventListener('scroll', () => this.handleScroll(), { passive: true });
        
        if (this.scrollTopBtn) {
            this.scrollTopBtn.addEventListener('click', () => this.scrollToTop());
        }
        
        console.log('📜 Scroll Manager initialized');
    }

    handleScroll() {
        const currentScrollY = window.scrollY;
        
        // Header shadow on scroll
        if (this.header) {
            if (currentScrollY > 50) {
                this.header.classList.add('scrolled');
            } else {
                this.header.classList.remove('scrolled');
            }
        }
        
        // Scroll to top button visibility
        if (this.scrollTopBtn) {
            if (currentScrollY > 300) {
                this.scrollTopBtn.classList.add('visible');
            } else {
                this.scrollTopBtn.classList.remove('visible');
            }
        }
        
        this.lastScrollY = currentScrollY;
    }

    scrollToTop() {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

/**
 * Button Ripple Effect
 * Adds material design ripple to buttons
 */
class RippleEffect {
    constructor() {
        this.buttons = document.querySelectorAll('.btn');
        this.init();
    }

    init() {
        this.buttons.forEach(btn => {
            btn.addEventListener('click', (e) => this.createRipple(e, btn));
        });
        
        console.log('✨ Ripple Effect initialized');
    }

    createRipple(event, button) {
        const circle = document.createElement('span');
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const radius = diameter / 2;

        const rect = button.getBoundingClientRect();

        circle.style.width = circle.style.height = `${diameter}px`;
        circle.style.left = `${event.clientX - rect.left - radius}px`;
        circle.style.top = `${event.clientY - rect.top - radius}px`;
        circle.classList.add('ripple');

        const existingRipple = button.querySelector('.ripple');
        if (existingRipple) {
            existingRipple.remove();
        }

        button.appendChild(circle);

        setTimeout(() => {
            circle.remove();
        }, 600);
    }
}

/**
 * Mobile Menu Manager
 * Handles responsive navigation menu
 */
class MobileMenuManager {
    constructor() {
        this.menuToggle = document.querySelector('.mobile-menu-toggle');
        this.navMenu = document.querySelector('.nav-menu');
        this.init();
    }

    init() {
        if (this.menuToggle && this.navMenu) {
            this.menuToggle.addEventListener('click', () => this.toggleMenu());
            
            // Close menu when clicking outside
            document.addEventListener('click', (e) => {
                if (!this.navMenu.contains(e.target) && !this.menuToggle.contains(e.target)) {
                    this.closeMenu();
                }
            });
        }
        
        console.log('📱 Mobile Menu Manager initialized');
    }

    toggleMenu() {
        this.navMenu.classList.toggle('active');
        this.menuToggle.innerHTML = this.navMenu.classList.contains('active') 
            ? '<i class="fas fa-times"></i>' 
            : '<i class="fas fa-bars"></i>';
    }

    closeMenu() {
        this.navMenu.classList.remove('active');
        this.menuToggle.innerHTML = '<i class="fas fa-bars"></i>';
    }
}

/**
 * Card Animation Manager
 * Handles entrance animations for cards
 */
class CardAnimationManager {
    constructor() {
        this.cards = document.querySelectorAll('.card, .widget-card');
        this.init();
    }

    init() {
        this.setupIntersectionObserver();
        console.log('🎴 Card Animation Manager initialized');
    }

    setupIntersectionObserver() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '50px'
        });

        this.cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transform = 'translateY(30px)';
            card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(card);
        });
    }
}

/**
 * Form Validation & Enhancement
 * Modern form interactions and validation
 */
class FormEnhancer {
    constructor() {
        this.forms = document.querySelectorAll('form');
        this.init();
    }

    init() {
        this.enhanceInputs();
        this.setupFormValidation();
        console.log('✏️ Form Enhancer initialized');
    }

    enhanceInputs() {
        const inputs = document.querySelectorAll('.form-control');
        
        inputs.forEach(input => {
            // Add floating label effect
            input.addEventListener('focus', () => {
                input.parentElement.classList.add('focused');
            });
            
            input.addEventListener('blur', () => {
                if (!input.value) {
                    input.parentElement.classList.remove('focused');
                }
            });
        });
    }

    setupFormValidation() {
        this.forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                if (!form.checkValidity()) {
                    e.preventDefault();
                    e.stopPropagation();
                    this.showValidationErrors(form);
                }
                
                form.classList.add('was-validated');
            });
        });
    }

    showValidationErrors(form) {
        const invalidInputs = form.querySelectorAll(':invalid');
        
        invalidInputs.forEach(input => {
            input.style.borderColor = 'var(--error-color)';
            
            // Remove error styling on next input
            input.addEventListener('input', () => {
                input.style.borderColor = '';
            }, { once: true });
        });
    }
}

/**
 * Toast Notification System
 * Modern toast notifications with animations
 */
class ToastManager {
    constructor() {
        this.container = document.getElementById('toast-container');
        if (!this.container) {
            this.createContainer();
        }
    }

    createContainer() {
        this.container = document.createElement('div');
        this.container.id = 'toast-container';
        this.container.className = 'toast-container';
        document.body.appendChild(this.container);
    }

    show(message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = this.getIcon(type);
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        this.container.appendChild(toast);
        
        // Auto-remove after duration
        setTimeout(() => {
            toast.style.animation = 'slideInRight 0.3s ease reverse';
            setTimeout(() => toast.remove(), 300);
        }, duration);
    }

    success(message, duration) {
        this.show(message, 'success', duration);
    }

    error(message, duration) {
        this.show(message, 'error', duration);
    }

    warning(message, duration) {
        this.show(message, 'warning', duration);
    }

    info(message, duration) {
        this.show(message, 'info', duration);
    }

    getIcon(type) {
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };
        return icons[type] || icons.info;
    }
}

/**
 * Loading Manager
 * Enhanced loading states and animations
 */
class LoadingManager {
    constructor() {
        this.overlay = document.getElementById('loading-overlay');
    }

    show(message = 'Loading...') {
        if (this.overlay) {
            const loadingText = this.overlay.querySelector('.loading-text');
            if (loadingText) {
                loadingText.textContent = message;
            }
            this.overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    hide() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }

    isLoading() {
        return this.overlay?.classList.contains('active');
    }
}

// Initialize all managers when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme manager first
    const themeManager = new ThemeManager();
    
    // Initialize other managers
    const scrollManager = new ScrollManager();
    const rippleEffect = new RippleEffect();
    const mobileMenuManager = new MobileMenuManager();
    const cardAnimationManager = new CardAnimationManager();
    const formEnhancer = new FormEnhancer();
    const toastManager = new ToastManager();
    const loadingManager = new LoadingManager();
    
    // Make toast manager globally available
    window.showToast = (message, type, duration) => toastManager.show(message, type, duration);
    window.showLoading = (message) => loadingManager.show(message);
    window.hideLoading = () => loadingManager.hide();
    
    console.log('🚀 Modern UI initialized successfully!');
});

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        ThemeManager,
        ScrollManager,
        RippleEffect,
        MobileMenuManager,
        CardAnimationManager,
        FormEnhancer,
        ToastManager,
        LoadingManager
    };
}
