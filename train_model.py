"""
Cricket Score Prediction - Model Training Script
This script processes the T20I dataset and trains a Random Forest Regression model
"""

import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
import pickle
import warnings
warnings.filterwarnings('ignore')

print("🏏 Cricket Score Prediction - Model Training")
print("=" * 60)

# Load the dataset
print("\n📊 Loading dataset...")
df = pd.read_csv('t20i_info.csv')
print(f"Dataset shape: {df.shape}")
print(f"Columns: {df.columns.tolist()}")

# Data preprocessing
print("\n🔄 Processing data...")

# Extract over number from 'ball' column (format: over.ball, e.g., 1.2 means 1st over, 2nd ball)
df['over'] = df['ball'].apply(lambda x: int(str(x).split('.')[0]))
df['ball_in_over'] = df['ball'].apply(lambda x: int(str(x).split('.')[1]) if '.' in str(x) else 0)

# Calculate cumulative runs and wickets for each match and batting team
df = df.sort_values(['match_id', 'batting_team', 'ball']).reset_index(drop=True)
df['cumulative_runs'] = df.groupby(['match_id', 'batting_team'])['runs'].cumsum()
df['wickets_fallen'] = df.groupby(['match_id', 'batting_team'])['player_dismissed'].transform(lambda x: x.notna().cumsum())

# Calculate balls faced (overs * 6 + balls in current over)
df['balls_faced'] = df['over'] * 6 + df['ball_in_over']

# Calculate current run rate
df['current_run_rate'] = np.where(df['balls_faced'] > 0, 
                                   (df['cumulative_runs'] * 6) / df['balls_faced'], 
                                   0)

# Calculate final score for each match and batting team
final_scores = df.groupby(['match_id', 'batting_team'])['cumulative_runs'].max().reset_index()
final_scores.columns = ['match_id', 'batting_team', 'final_score']

# Merge final scores back to main dataframe
df = df.merge(final_scores, on=['match_id', 'batting_team'])

# Calculate balls remaining (assume 20 overs = 120 balls)
df['balls_remaining'] = 120 - df['balls_faced']

# Filter out data where match has just started (need at least 3 overs data)
df = df[df['over'] >= 3]

# Select features for model
features = ['cumulative_runs', 'over', 'wickets_fallen', 'current_run_rate', 'balls_remaining']
target = 'final_score'

# Remove any rows with missing values
df_clean = df[features + [target]].dropna()

print(f"Clean dataset shape: {df_clean.shape}")
print(f"\nFeature statistics:")
print(df_clean[features].describe())

# Feature selection
X = df_clean[features]
y = df_clean[target]

print(f"\n📈 Feature set shape: {X.shape}")
print(f"Target variable shape: {y.shape}")

# Train-test split
print("\n✂️ Splitting data (80% train, 20% test)...")
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

print(f"Training set: {X_train.shape}")
print(f"Test set: {X_test.shape}")

# Model training
print("\n🤖 Training Random Forest Regressor...")
model = RandomForestRegressor(
    n_estimators=100,
    max_depth=15,
    min_samples_split=10,
    min_samples_leaf=5,
    random_state=42,
    n_jobs=-1
)

model.fit(X_train, y_train)

# Model evaluation
print("\n📊 Model Evaluation:")
print("-" * 60)

# Training predictions
train_pred = model.predict(X_train)
train_mae = mean_absolute_error(y_train, train_pred)
train_rmse = np.sqrt(mean_squared_error(y_train, train_pred))
train_r2 = r2_score(y_train, train_pred)

print(f"Training Set Performance:")
print(f"  MAE:  {train_mae:.2f} runs")
print(f"  RMSE: {train_rmse:.2f} runs")
print(f"  R² Score: {train_r2:.4f}")

# Test predictions
test_pred = model.predict(X_test)
test_mae = mean_absolute_error(y_test, test_pred)
test_rmse = np.sqrt(mean_squared_error(y_test, test_pred))
test_r2 = r2_score(y_test, test_pred)

print(f"\nTest Set Performance:")
print(f"  MAE:  {test_mae:.2f} runs")
print(f"  RMSE: {test_rmse:.2f} runs")
print(f"  R² Score: {test_r2:.4f}")

# Feature importance
print("\n🎯 Feature Importance:")
feature_importance = pd.DataFrame({
    'feature': features,
    'importance': model.feature_importances_
}).sort_values('importance', ascending=False)

for idx, row in feature_importance.iterrows():
    print(f"  {row['feature']:<20} {row['importance']:.4f}")

# Save the model
print("\n💾 Saving model...")
model_data = {
    'model': model,
    'features': features,
    'train_mae': train_mae,
    'test_mae': test_mae,
    'train_r2': train_r2,
    'test_r2': test_r2
}

with open('model/model.pkl', 'wb') as f:
    pickle.dump(model_data, f)

print("✅ Model saved successfully as 'model/model.pkl'")

# Test with sample prediction
print("\n🧪 Sample Prediction Test:")
sample = X_test.iloc[0:1]
sample_actual = y_test.iloc[0]
sample_pred = model.predict(sample)[0]

print(f"Input features:")
for feat in features:
    print(f"  {feat}: {sample[feat].values[0]:.2f}")
print(f"Actual final score: {sample_actual:.0f}")
print(f"Predicted final score: {sample_pred:.0f}")
print(f"Difference: {abs(sample_actual - sample_pred):.0f} runs")

print("\n" + "=" * 60)
print("✅ Model training completed successfully!")
print("=" * 60)
