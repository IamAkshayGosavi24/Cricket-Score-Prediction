/**
 * Cricket Score Predictor - Frontend JavaScript
 * Handles form submission, API calls, validation, and UI updates
 * Updated for Widget-Based Dashboard
 */

// DOM Elements
const predictionForm = document.getElementById('prediction-form');
const resultsWidget = document.getElementById('results-widget');
const loadingOverlay = document.getElementById('loading-overlay');
const resetBtn = document.getElementById('reset-btn');

// Form input elements
const cumulativeRunsInput = document.getElementById('cumulative_runs');
const overInput = document.getElementById('over');
const wicketsFallenInput = document.getElementById('wickets_fallen');
const currentRunRateInput = document.getElementById('current_run_rate');

// Result elements
const predictedScoreElement = document.getElementById('predicted-score');
const confidenceBadgeElement = document.getElementById('confidence-badge');
const confidenceMeterElement = document.getElementById('confidence-meter');
const detailCurrentElement = document.getElementById('detail-current');
const detailOversElement = document.getElementById('detail-overs');
const detailWicketsElement = document.getElementById('detail-wickets');
const detailRunrateElement = document.getElementById('detail-runrate');
const detailBallsElement = document.getElementById('detail-balls');
const explanationTextElement = document.getElementById('explanation-text');
const modelMaeElement = document.getElementById('model-mae');
const modelR2Element = document.getElementById('model-r2');

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    console.log('🏏 Cricket Score Predictor initialized');
    
    // Load model info on startup
    loadModelInfo();
    
    // Add event listeners
    if (predictionForm) {
        predictionForm.addEventListener('submit', handleFormSubmit);
    }
    if (resetBtn) {
        resetBtn.addEventListener('click', handleReset);
    }
    
    // Add input validation listeners
    if (cumulativeRunsInput) {
        cumulativeRunsInput.addEventListener('input', () => validateInput(cumulativeRunsInput, 0, 300));
    }
    if (overInput) {
        overInput.addEventListener('input', () => validateInput(overInput, 0, 20));
    }
    if (wicketsFallenInput) {
        wicketsFallenInput.addEventListener('input', () => validateInput(wicketsFallenInput, 0, 10));
    }
    if (currentRunRateInput) {
        currentRunRateInput.addEventListener('input', () => validateInput(currentRunRateInput, 0, 36));
    }
    
    // Auto-calculate run rate when runs or overs change
    if (cumulativeRunsInput && overInput) {
        cumulativeRunsInput.addEventListener('input', calculateRunRate);
        overInput.addEventListener('input', calculateRunRate);
    }
});

/**
 * Load model information from backend
 */
async function loadModelInfo() {
    try {
        const response = await fetch('/model-info');
        const data = await response.json();
        
        if (data.success && modelMaeElement) {
            modelMaeElement.textContent = `${data.test_mae.toFixed(2)} runs`;
            modelR2Element.textContent = data.test_r2.toFixed(4);
        }
    } catch (error) {
        console.error('Error loading model info:', error);
    }
}

/**
 * Validate input values
 */
function validateInput(input, min, max) {
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value < min || value > max) {
        input.style.borderColor = 'var(--error-color)';
        return false;
    } else {
        input.style.borderColor = 'var(--border-color)';
        return true;
    }
}

/**
 * Auto-calculate run rate based on runs and overs
 */
function calculateRunRate() {
    const runs = parseFloat(cumulativeRunsInput.value) || 0;
    const overs = parseFloat(overInput.value) || 0;
    
    if (overs > 0) {
        const runRate = runs / overs;
        currentRunRateInput.value = runRate.toFixed(2);
    }
}

/**
 * Handle form submission
 */
async function handleFormSubmit(event) {
    event.preventDefault();
    
    // Get form data
    const formData = {
        cumulative_runs: parseFloat(cumulativeRunsInput.value),
        over: parseFloat(overInput.value),
        wickets_fallen: parseFloat(wicketsFallenInput.value),
        current_run_rate: parseFloat(currentRunRateInput.value)
    };
    
    // Validate all inputs
    if (!validateAllInputs(formData)) {
        showToast('Please enter valid values for all fields', 'error');
        return;
    }
    
    // Additional validation
    if (formData.cumulative_runs < 0 || formData.cumulative_runs > 300) {
        showToast('Current runs must be between 0 and 300', 'error');
        return;
    }
    
    if (formData.over < 0 || formData.over > 20) {
        showToast('Overs must be between 0 and 20', 'error');
        return;
    }
    
    if (formData.wickets_fallen < 0 || formData.wickets_fallen > 10) {
        showToast('Wickets must be between 0 and 10', 'error');
        return;
    }
    
    if (formData.current_run_rate < 0 || formData.current_run_rate > 36) {
        showToast('Run rate must be between 0 and 36', 'error');
        return;
    }
    
    // Show loading overlay
    showLoading();
    
    // Hide previous results
    if (resultsWidget) {
        resultsWidget.style.display = 'none';
    }
    
    try {
        // Make API call
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        // Hide loading
        hideLoading();
        
        if (data.success) {
            // Display results
            displayResults(data);
            
            // Save to localStorage
            saveToLocalStorage(data);
            
            // Update recent predictions table
            if (typeof loadRecentPredictions === 'function') {
                loadRecentPredictions();
            }
            
            // Update hero stats
            if (typeof updateHeroStats === 'function') {
                updateHeroStats();
            }
            
            showToast('Prediction completed successfully!', 'success');
        } else {
            // Show error
            showToast(data.error || 'Prediction failed', 'error');
        }
    } catch (error) {
        hideLoading();
        showToast('Network error. Please check your connection and try again.', 'error');
        console.error('Error:', error);
    }
}

/**
 * Validate all form inputs
 */
function validateAllInputs(data) {
    return (
        !isNaN(data.cumulative_runs) &&
        !isNaN(data.over) &&
        !isNaN(data.wickets_fallen) &&
        !isNaN(data.current_run_rate)
    );
}

/**
 * Display prediction results
 */
function displayResults(data) {
    if (!resultsWidget) return;
    
    // Update predicted score with animation
    predictedScoreElement.textContent = data.predicted_score;
    
    // Update confidence badge
    confidenceBadgeElement.textContent = data.confidence;
    
    // Update confidence meter
    let meterWidth = 0;
    if (data.confidence === 'Very High') {
        meterWidth = 100;
    } else if (data.confidence === 'High') {
        meterWidth = 80;
    } else if (data.confidence === 'Medium') {
        meterWidth = 60;
    } else {
        meterWidth = 40;
    }
    confidenceMeterElement.style.width = meterWidth + '%';
    
    // Update details
    detailCurrentElement.textContent = `${data.current_runs} runs`;
    detailOversElement.textContent = `${data.overs_completed.toFixed(1)} overs`;
    detailWicketsElement.textContent = `${data.wickets_fallen} wickets`;
    detailRunrateElement.textContent = `${data.current_run_rate} runs/over`;
    detailBallsElement.textContent = `${Math.round(data.balls_remaining)} balls`;
    
    // Update explanation
    explanationTextElement.textContent = data.explanation;
    
    // Update model info
    if (data.model_accuracy) {
        modelMaeElement.textContent = `${data.model_accuracy.mae.toFixed(2)} runs`;
        modelR2Element.textContent = data.model_accuracy.r2_score.toFixed(4);
    }
    
    // Show results widget with animation
    resultsWidget.style.display = 'block';
    resultsWidget.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Save prediction to localStorage
 */
function saveToLocalStorage(data) {
    const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
    
    const prediction = {
        timestamp: new Date().toISOString(),
        predicted_score: data.predicted_score,
        current_runs: data.current_runs,
        overs_completed: data.overs_completed,
        wickets_fallen: data.wickets_fallen,
        current_run_rate: data.current_run_rate,
        balls_remaining: data.balls_remaining,
        confidence: data.confidence,
        explanation: data.explanation
    };
    
    predictions.push(prediction);
    
    // Keep only last 50 predictions
    if (predictions.length > 50) {
        predictions.shift();
    }
    
    localStorage.setItem('predictions', JSON.stringify(predictions));
}

/**
 * Handle form reset
 */
function handleReset() {
    // Reset form
    predictionForm.reset();
    
    // Hide results
    if (resultsWidget) {
        resultsWidget.style.display = 'none';
    }
    
    // Reset input border colors
    const inputs = [cumulativeRunsInput, overInput, wicketsFallenInput, currentRunRateInput];
    inputs.forEach(input => {
        if (input) {
            input.style.borderColor = 'var(--border-color)';
        }
    });
    
    // Scroll to form
    predictionForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    showToast('Form reset successfully', 'info');
}

/**
 * Keyboard shortcuts
 */
document.addEventListener('keydown', (event) => {
    // Ctrl/Cmd + Enter to submit form
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        if (predictionForm) {
            predictionForm.dispatchEvent(new Event('submit'));
        }
    }
});

console.log('🎯 Enhanced Cricket Score Predictor JavaScript loaded successfully!');
