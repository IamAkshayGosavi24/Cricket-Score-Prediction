# 🏏 Cricket Score Predictor

AI-Powered Real-Time Cricket Score Prediction Web Application with User Authentication

## 🚀 Quick Start

```bash
# Run the application
python app.py
```

Visit: **http://127.0.0.1:5000**

## 📊 Features

- ✅ Machine Learning predictions (Random Forest)
- ✅ Professional cricket-themed UI
- ✅ Real-time predictions via AJAX
- ✅ Input validation & error handling
- ✅ Responsive design (mobile + desktop)
- ✅ Model accuracy: ~15 runs MAE
- ✅ **User authentication with login/registration**
- ✅ **User data stored in Excel database**
- ✅ **Session management**

## 📁 Project Structure

```
cricket-score-predictor/
├── static/
│   ├── css/style.css       # Styling
│   └── js/script.js        # Frontend logic
├── templates/
│   └── index.html          # Web interface
├── model/
│   └── model.pkl           # Trained ML model
├── app.py                  # Flask backend
├── train_model.py          # Model training
├── t20i_info.csv          # Dataset
└── requirements.txt        # Dependencies
```

## 🎯 How to Use

### First Time Users
1. Visit the application
2. Click "Create New Account"
3. Fill in registration details
4. Sign in with your credentials

### Returning Users
1. Enter your username and password
2. Click "Sign In"

### Making Predictions
1. Enter current match statistics:
   - Current runs (0-300)
   - Overs completed (0-20)
   - Wickets fallen (0-10)
   - Current run rate (0-36)

2. Click "Predict Score"

3. View prediction with confidence level

## 🔄 Retrain Model

```bash
python train_model.py
```

## 📖 Full Documentation

See [GUIDE.md](GUIDE.md) for complete documentation including:
- ML model explanation
- API documentation
- Dataset retraining guide
- Deployment instructions
- Troubleshooting

## 🛠️ Tech Stack

- **Backend**: Flask + scikit-learn
- **ML Model**: Random Forest Regression
- **Frontend**: HTML5 + CSS3 + JavaScript
- **Dataset**: 63,888 T20I records
- **User Database**: Excel (openpyxl)
- **Authentication**: Session-based

## 📈 Model Performance

- Mean Absolute Error: 15.44 runs
- R² Score: 0.5679
- Training samples: 50,000+

## 🔐 User Authentication

- **User Database**: Stored in `users.xlsx`
- **Password Security**: SHA-256 hashed
- **Session Management**: Flask sessions
- **Validation**: Client and server-side

---

**Built with Flask, Machine Learning & Modern Web Technologies**
