/**
 * Cricket Score Predictor - Dashboard Page JavaScript
 * Handles prediction form, results display, and recent predictions
 */

document.addEventListener('DOMContentLoaded', () => {
    updateHeroStats();
    loadRecentPredictions();
    setupScrollListener();
});

/**
 * Update hero stats from localStorage
 */
function updateHeroStats() {
    const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
    const totalPredictions = predictions.length;
    
    document.getElementById('total-predictions').textContent = totalPredictions;
    
    if (totalPredictions > 0) {
        // Calculate average confidence (as a proxy for accuracy)
        const avgConfidence = predictions.reduce((sum, p) => {
            let confValue = 0;
            if (p.confidence === 'Very High') confValue = 100;
            else if (p.confidence === 'High') confValue = 80;
            else if (p.confidence === 'Medium') confValue = 60;
            else confValue = 40;
            return sum + confValue;
        }, 0) / totalPredictions;
        
        document.getElementById('accuracy-rate').textContent = Math.round(avgConfidence) + '%';
    } else {
        document.getElementById('accuracy-rate').textContent = '--';
    }
}

/**
 * Load recent predictions into table
 */
function loadRecentPredictions() {
    const predictions = JSON.parse(localStorage.getItem('predictions') || '[]');
    const tbody = document.getElementById('recent-predictions-body');
    
    if (predictions.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 2rem;">
                    <div class="empty-state">
                        <div class="empty-icon">📊</div>
                        <div class="empty-text">No predictions yet</div>
                        <small>Make your first prediction above!</small>
                    </div>
                </td>
            </tr>
        `;
        return;
    }
    
    // Show last 5 predictions
    const recentPredictions = predictions.slice(-5).reverse();
    tbody.innerHTML = recentPredictions.map(pred => {
        const date = new Date(pred.timestamp);
        const formattedDate = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        return `
            <tr>
                <td>${formattedDate}</td>
                <td><strong style="color: var(--primary-orange);">${pred.predicted_score}</strong></td>
                <td>${pred.overs_completed}</td>
                <td>
                    <button class="view-btn" onclick='viewPrediction(${JSON.stringify(pred).replace(/'/g, "&#39;")})'>
                        <i class="fas fa-eye"></i> View
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * View prediction details
 * @param {Object} prediction - Prediction object from localStorage
 */
function viewPrediction(prediction) {
    // Populate the results widget
    document.getElementById('predicted-score').textContent = prediction.predicted_score;
    document.getElementById('confidence-badge').textContent = prediction.confidence;
    document.getElementById('detail-current').textContent = prediction.current_runs;
    document.getElementById('detail-overs').textContent = prediction.overs_completed;
    document.getElementById('detail-wickets').textContent = prediction.wickets_fallen;
    document.getElementById('detail-runrate').textContent = prediction.current_run_rate;
    document.getElementById('detail-balls').textContent = Math.round(prediction.balls_remaining);
    document.getElementById('explanation-text').textContent = prediction.explanation;
    
    // Set confidence meter
    let meterWidth = 0;
    let meterClass = '';
    if (prediction.confidence === 'Very High') {
        meterWidth = 100;
        meterClass = 'high';
    } else if (prediction.confidence === 'High') {
        meterWidth = 80;
        meterClass = 'high';
    } else if (prediction.confidence === 'Medium') {
        meterWidth = 60;
        meterClass = 'medium';
    } else {
        meterWidth = 40;
        meterClass = 'low';
    }
    
    const meterFill = document.getElementById('confidence-meter');
    meterFill.style.width = meterWidth + '%';
    
    // Show results widget
    document.getElementById('results-widget').style.display = 'block';
    
    // Scroll to results
    document.getElementById('results-widget').scrollIntoView({ behavior: 'smooth', block: 'start' });
    
    showToast('Prediction loaded successfully!', 'success');
}

/**
 * Share prediction via clipboard or Web Share API
 */
function sharePrediction() {
    const predictedScore = document.getElementById('predicted-score').textContent;
    if (predictedScore === '---') {
        showToast('No prediction to share!', 'warning');
        return;
    }
    
    const text = `🏏 Cricket Score Prediction\n\nPredicted Final Score: ${predictedScore} runs\n\nGenerated by Cricket Score Predictor - AI-powered analytics!`;
    
    if (navigator.share) {
        navigator.share({
            title: 'Cricket Score Prediction',
            text: text
        }).catch(console.error);
    } else {
        navigator.clipboard.writeText(text);
        showToast('Prediction copied to clipboard!', 'success');
    }
}

/**
 * Scroll to top functionality
 */
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

/**
 * Setup scroll listener for scroll-to-top button
 */
function setupScrollListener() {
    const scrollBtn = document.getElementById('scroll-to-top');
    
    if (!scrollBtn) {
        return;
    }
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 300) {
            scrollBtn.classList.add('visible');
        } else {
            scrollBtn.classList.remove('visible');
        }
    });
}
