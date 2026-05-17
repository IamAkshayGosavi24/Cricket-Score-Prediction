/**
 * Cricket Score Predictor - Register Page JavaScript
 * Handles registration form submission with validation
 */

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('register-form');
    
    if (!registerForm) {
        console.error('Register form not found');
        return;
    }
    
    // Get DOM elements
    const passwordInput = document.getElementById('password');
    const confirmPasswordInput = document.getElementById('confirm_password');
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    const passwordMatch = document.getElementById('password-match');
    
    // Setup input focus effects
    setupInputFocusEffects();
    
    // Password strength checker
    passwordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        checkPasswordStrength(password);
    });
    
    // Password match checker
    confirmPasswordInput.addEventListener('input', () => {
        const password = passwordInput.value;
        const confirmPassword = confirmPasswordInput.value;
        
        if (confirmPassword === '') {
            passwordMatch.textContent = '';
            passwordMatch.style.color = '';
        } else if (password === confirmPassword) {
            passwordMatch.textContent = '✓ Passwords match';
            passwordMatch.style.color = 'var(--success-color)';
        } else {
            passwordMatch.textContent = '✗ Passwords do not match';
            passwordMatch.style.color = 'var(--error-color)';
        }
    });
    
    // Handle registration form submission
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const fullName = document.getElementById('full_name').value.trim();
        const username = document.getElementById('username').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirm_password').value;
        const termsAccepted = document.getElementById('terms').checked;
        
        // Validation
        if (!fullName || !username || !email || !password || !confirmPassword) {
            showToast('Please fill in all fields', 'error');
            return;
        }
        
        if (username.length < 3) {
            showToast('Username must be at least 3 characters', 'error');
            return;
        }
        
        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            showToast('Please enter a valid email address', 'error');
            return;
        }
        
        if (!termsAccepted) {
            showToast('You must accept the terms and conditions', 'error');
            return;
        }
        
        showLoading();
        
        try {
            const response = await fetch('/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    full_name: fullName,
                    username: username,
                    email: email,
                    password: password
                })
            });
            
            const data = await response.json();
            hideLoading();
            
            if (data.success) {
                showToast('Account created successfully! Redirecting to login...', 'success');
                setTimeout(() => {
                    window.location.href = '/login';
                }, 1500);
            } else {
                showToast(data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            hideLoading();
            showToast('Network error. Please try again.', 'error');
            console.error('Registration error:', error);
        }
    });
});

/**
 * Check password strength and update UI
 * @param {string} password - Password to check
 */
function checkPasswordStrength(password) {
    const strengthBar = document.getElementById('strength-bar');
    const strengthText = document.getElementById('strength-text');
    
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    strengthBar.className = 'strength-fill';
    
    if (strength === 0) {
        strengthText.textContent = 'Password strength: Not entered';
    } else if (strength <= 2) {
        strengthBar.classList.add('weak');
        strengthText.textContent = 'Password strength: Weak';
    } else if (strength <= 4) {
        strengthBar.classList.add('medium');
        strengthText.textContent = 'Password strength: Medium';
    } else {
        strengthBar.classList.add('strong');
        strengthText.textContent = 'Password strength: Strong';
    }
}
