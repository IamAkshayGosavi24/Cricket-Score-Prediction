"""
Cricket Score Prediction Web Application
Flask Backend with ML Model Integration
"""

from flask import Flask, render_template, request, jsonify, session, redirect, url_for
import pickle
import numpy as np
import os
from users import authenticate_user, register_user, user_exists

app = Flask(__name__)
app.secret_key = 'your-secret-key-here-change-in-production'  # Change this in production!

# Load the trained model
MODEL_PATH = 'model/model.pkl'
model_data = None

def load_model():
    """Load the trained model from pickle file"""
    global model_data
    try:
        with open(MODEL_PATH, 'rb') as f:
            model_data = pickle.load(f)
        print("✅ Model loaded successfully!")
        print(f"📊 Model Test MAE: {model_data['test_mae']:.2f} runs")
        print(f"📊 Model Test R² Score: {model_data['test_r2']:.4f}")
        return True
    except Exception as e:
        print(f"❌ Error loading model: {e}")
        return False

# Load model on startup
load_model()

@app.route('/')
def home():
    """Render the home page - requires login"""
    if 'username' not in session:
        return redirect(url_for('login'))
    return render_template('index.html', user=session.get('user'))

@app.route('/login')
def login():
    """Render login page"""
    if 'username' in session:
        return redirect(url_for('home'))
    return render_template('login.html')

@app.route('/login', methods=['POST'])
def login_post():
    """Handle login form submission"""
    try:
        data = request.get_json()
        
        if not data or 'username' not in data or 'password' not in data:
            return jsonify({
                'success': False,
                'message': 'Username and password required'
            }), 400
        
        username = data['username']
        password = data['password']
        
        success, user_data, message = authenticate_user(username, password)
        
        if success:
            # Store user in session
            session['username'] = username
            session['user'] = user_data
            return jsonify({
                'success': True,
                'message': message
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': message
            }), 401
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Login error: {str(e)}'
        }), 500

@app.route('/register')
def register():
    """Render registration page"""
    if 'username' in session:
        return redirect(url_for('home'))
    return render_template('register.html')

@app.route('/register', methods=['POST'])
def register_post():
    """Handle registration form submission"""
    try:
        data = request.get_json()
        
        required_fields = ['full_name', 'username', 'email', 'password']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                'success': False,
                'message': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        full_name = data['full_name']
        username = data['username']
        email = data['email']
        password = data['password']
        
        # Validate inputs
        if len(username) < 3:
            return jsonify({
                'success': False,
                'message': 'Username must be at least 3 characters'
            }), 400
        
        if len(password) < 6:
            return jsonify({
                'success': False,
                'message': 'Password must be at least 6 characters'
            }), 400
        
        # Check if username already exists
        if user_exists(username):
            return jsonify({
                'success': False,
                'message': 'Username already exists'
            }), 400
        
        # Register user
        success, message = register_user(username, email, password, full_name)
        
        if success:
            return jsonify({
                'success': True,
                'message': message
            }), 200
        else:
            return jsonify({
                'success': False,
                'message': message
            }), 400
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': f'Registration error: {str(e)}'
        }), 500

@app.route('/logout')
def logout():
    """Logout user"""
    session.pop('username', None)
    session.pop('user', None)
    return redirect(url_for('login'))

@app.route('/predict', methods=['POST'])
def predict():
    """
    Prediction endpoint
    Accepts JSON data with cricket match statistics
    Returns predicted final score
    """
    try:
        # Check if model is loaded
        if model_data is None:
            return jsonify({
                'success': False,
                'error': 'Model not loaded. Please check server logs.'
            }), 500
        
        # Get data from request
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['cumulative_runs', 'over', 'wickets_fallen', 'current_run_rate']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing_fields)}'
            }), 400
        
        # Extract features
        cumulative_runs = float(data['cumulative_runs'])
        over = float(data['over'])
        wickets_fallen = float(data['wickets_fallen'])
        current_run_rate = float(data['current_run_rate'])
        
        # Input validation
        if cumulative_runs < 0 or cumulative_runs > 300:
            return jsonify({
                'success': False,
                'error': 'Current runs must be between 0 and 300'
            }), 400
        
        if over < 0 or over > 20:
            return jsonify({
                'success': False,
                'error': 'Overs must be between 0 and 20'
            }), 400
        
        if wickets_fallen < 0 or wickets_fallen > 10:
            return jsonify({
                'success': False,
                'error': 'Wickets must be between 0 and 10'
            }), 400
        
        if current_run_rate < 0 or current_run_rate > 36:
            return jsonify({
                'success': False,
                'error': 'Run rate must be between 0 and 36'
            }), 400
        
        # Calculate balls remaining (20 overs = 120 balls)
        balls_faced = over * 6
        balls_remaining = 120 - balls_faced
        
        # If match is almost over or all balls played
        if balls_remaining <= 0 or wickets_fallen >= 10:
            predicted_score = cumulative_runs
            confidence = 'Very High'
            explanation = 'Match completed or all wickets fallen'
        else:
            # Prepare features for prediction (same order as training)
            features = np.array([[
                cumulative_runs,
                over,
                wickets_fallen,
                current_run_rate,
                balls_remaining
            ]])
            
            # Make prediction
            model = model_data['model']
            predicted_score = model.predict(features)[0]
            
            # Ensure predicted score is not less than current runs
            predicted_score = max(predicted_score, cumulative_runs)
            
            # Calculate confidence based on overs completed
            if over >= 15:
                confidence = 'Very High'
            elif over >= 10:
                confidence = 'High'
            elif over >= 6:
                confidence = 'Medium'
            else:
                confidence = 'Low'
            
            # Generate explanation
            overs_remaining = (120 - balls_faced) / 6
            runs_needed = predicted_score - cumulative_runs
            required_run_rate = (runs_needed / overs_remaining) if overs_remaining > 0 else 0
            
            explanation = (
                f"Based on {over:.1f} overs completed with {wickets_fallen} wickets down, "
                f"the team is expected to score {runs_needed:.0f} more runs "
                f"at approximately {required_run_rate:.2f} runs per over."
            )
        
        # Prepare response
        response = {
            'success': True,
            'predicted_score': round(predicted_score),
            'current_runs': cumulative_runs,
            'overs_completed': over,
            'wickets_fallen': wickets_fallen,
            'current_run_rate': round(current_run_rate, 2),
            'balls_remaining': max(0, balls_remaining),
            'confidence': confidence,
            'explanation': explanation,
            'model_accuracy': {
                'mae': round(model_data['test_mae'], 2),
                'r2_score': round(model_data['test_r2'], 4)
            }
        }
        
        return jsonify(response), 200
    
    except ValueError as e:
        return jsonify({
            'success': False,
            'error': f'Invalid input values: {str(e)}'
        }), 400
    
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Prediction error: {str(e)}'
        }), 500

@app.route('/model-info', methods=['GET'])
def model_info():
    """Return model information and statistics"""
    if model_data is None:
        return jsonify({
            'success': False,
            'error': 'Model not loaded'
        }), 500
    
    return jsonify({
        'success': True,
        'features': model_data['features'],
        'train_mae': round(model_data['train_mae'], 2),
        'test_mae': round(model_data['test_mae'], 2),
        'train_r2': round(model_data['train_r2'], 4),
        'test_r2': round(model_data['test_r2'], 4)
    }), 200

@app.errorhandler(404)
def not_found(e):
    """Handle 404 errors"""
    return jsonify({
        'success': False,
        'error': 'Endpoint not found'
    }), 404

@app.errorhandler(500)
def server_error(e):
    """Handle 500 errors"""
    return jsonify({
        'success': False,
        'error': 'Internal server error'
    }), 500

# Add a route to get current user info
@app.route('/user-info')
def user_info():
    """Get current logged in user information"""
    if 'username' in session:
        return jsonify({
            'success': True,
            'user': session.get('user')
        }), 200
    else:
        return jsonify({
            'success': False,
            'message': 'Not logged in'
        }), 401

if __name__ == '__main__':
    print("\n" + "="*60)
    print("🏏 Cricket Score Prediction Web Application")
    print("="*60)
    print("🚀 Starting Flask server...")
    print("📡 Server will be available at: http://127.0.0.1:5000")
    print("="*60 + "\n")
    
    # Run the Flask app
    app.run(debug=False, host='0.0.0.0', port=5000)
