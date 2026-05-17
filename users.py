"""
User Management for Cricket Score Predictor
Handles user registration, authentication, and Excel database operations
"""

import pandas as pd
import hashlib
import os
from datetime import datetime
import time
import shutil
from pathlib import Path

# User database file path
USER_DB_FILE = 'users.xlsx'
BACKUP_DIR = 'user_backups'

def init_user_database():
    """Initialize the user database Excel file if it doesn't exist"""
    try:
        if not os.path.exists(USER_DB_FILE):
            # Create initial DataFrame with required columns
            df = pd.DataFrame(columns=[
                'username', 
                'email', 
                'password_hash', 
                'full_name',
                'created_at',
                'last_login'
            ])
            # Save to Excel with engine specification
            df.to_excel(USER_DB_FILE, index=False, engine='openpyxl')
            print(f"✅ User database created: {USER_DB_FILE}")
        else:
            print(f"✅ User database already exists: {USER_DB_FILE}")
    except PermissionError as e:
        print(f"❌ Permission Error: Cannot access {USER_DB_FILE}")
        print(f"   Solution: Close the Excel file if it's open, or run the application as Administrator")
        print(f"   Details: {e}")
    except Exception as e:
        print(f"❌ Database initialization error: {e}")

def hash_password(password):
    """Hash password using SHA-256"""
    return hashlib.sha256(password.encode()).hexdigest()

def register_user(username, email, password, full_name):
    """
    Register a new user
    Returns: (success: bool, message: str)
    """
    try:
        # Retry logic for file access issues
        max_retries = 3
        retry_delay = 0.5  # seconds
        
        for attempt in range(max_retries):
            try:
                # Load existing users
                df = pd.read_excel(USER_DB_FILE, dtype=str, engine='openpyxl')
                df = df.where(pd.notna(df), None)
                
                # Check if username already exists
                if username in df['username'].values:
                    return False, "Username already exists"
                
                # Check if email already exists
                if email in df['email'].values:
                    return False, "Email already registered"
                
                # Create new user record
                new_user = {
                    'username': username,
                    'email': email,
                    'password_hash': hash_password(password),
                    'full_name': full_name,
                    'created_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S'),
                    'last_login': None
                }
                
                # Add to DataFrame
                df = pd.concat([df, pd.DataFrame([new_user])], ignore_index=True)
                
                # Save with retry and backup
                save_with_backup(df, USER_DB_FILE)
                
                return True, "User registered successfully"
                
            except PermissionError as e:
                if attempt < max_retries - 1:
                    print(f"⚠️  Permission denied (attempt {attempt + 1}/{max_retries}). Retrying in {retry_delay}s...")
                    time.sleep(retry_delay)
                else:
                    error_msg = (
                        f"Permission denied: Cannot write to {USER_DB_FILE}.\n"
                        f"Solutions:\n"
                        f"  1. Close the Excel file if it's open\n"
                        f"  2. Run the application as Administrator\n"
                        f"  3. Check file permissions in Windows Explorer"
                    )
                    print(f"❌ {error_msg}")
                    return False, error_msg
            except Exception as e:
                return False, f"Registration error: {str(e)}"
        
        return False, "Failed to register after multiple attempts"
        
    except Exception as e:
        return False, f"Registration error: {str(e)}"

def authenticate_user(username, password):
    """
    Authenticate user credentials
    Returns: (success: bool, user_data: dict or None, message: str)
    """
    try:
        # Retry logic for file access issues
        max_retries = 3
        retry_delay = 0.5
        
        for attempt in range(max_retries):
            try:
                # Load users with explicit string dtype and engine specification
                df = pd.read_excel(USER_DB_FILE, dtype=str, engine='openpyxl')
                df = df.where(pd.notna(df), None)
                
                # Find user by username
                user_row = df[df['username'] == username]
                
                if user_row.empty:
                    return False, None, "User not found"
                
                user_data = user_row.iloc[0]
                
                # Verify password
                if user_data['password_hash'] != hash_password(password):
                    return False, None, "Invalid password"
                
                # Update last login
                df.loc[df['username'] == username, 'last_login'] = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
                save_with_backup(df, USER_DB_FILE)
                
                # Return user data (without password hash)
                return True, {
                    'username': user_data['username'],
                    'email': user_data['email'],
                    'full_name': user_data['full_name'],
                    'created_at': user_data['created_at'],
                    'last_login': user_data['last_login']
                }, "Login successful"
                
            except PermissionError as e:
                if attempt < max_retries - 1:
                    print(f"⚠️  Permission denied during auth (attempt {attempt + 1}/{max_retries}). Retrying...")
                    time.sleep(retry_delay)
                else:
                    print(f"❌ Authentication permission error: {e}")
                    return False, None, "Permission error accessing user database"
            except Exception as e:
                return False, None, f"Authentication error: {str(e)}"
        
        return False, None, "Authentication failed after multiple attempts"
        
    except Exception as e:
        return False, None, f"Authentication error: {str(e)}"

def get_all_users():
    """Get all users (without password hashes)"""
    try:
        df = pd.read_excel(USER_DB_FILE, dtype=str, engine='openpyxl')
        df = df.where(pd.notna(df), None)
        # Remove password_hash column for security
        df = df.drop(columns=['password_hash'])
        return df.to_dict('records')
    except PermissionError as e:
        print(f"❌ Permission error reading users: {e}")
        return []
    except Exception as e:
        print(f"Error reading users: {e}")
        return []

def user_exists(username):
    """Check if username exists"""
    try:
        df = pd.read_excel(USER_DB_FILE, dtype=str, engine='openpyxl')
        df = df.where(pd.notna(df), None)
        return username in df['username'].values
    except PermissionError:
        return False
    except:
        return False

def save_with_backup(df, filepath):
    """
    Save DataFrame to Excel with backup and retry logic
    This prevents data loss during permission errors
    """
    try:
        # Create backup directory if it doesn't exist
        if not os.path.exists(BACKUP_DIR):
            os.makedirs(BACKUP_DIR)
        
        # Create timestamped backup if file exists
        if os.path.exists(filepath):
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            backup_path = os.path.join(BACKUP_DIR, f'backup_{timestamp}.xlsx')
            shutil.copy2(filepath, backup_path)
            print(f"💾 Backup created: {backup_path}")
        
        # Attempt to save
        df.to_excel(filepath, index=False, engine='openpyxl')
        print(f"✅ File saved successfully: {filepath}")
        return True
        
    except PermissionError as e:
        print(f"❌ Permission denied saving file: {e}")
        print(f"   Attempting to restore from backup...")
        # If save fails, try to restore from most recent backup
        try:
            backups = sorted([f for f in os.listdir(BACKUP_DIR) if f.endswith('.xlsx')])
            if backups:
                latest_backup = os.path.join(BACKUP_DIR, backups[-1])
                shutil.copy2(latest_backup, filepath)
                print(f"✅ Restored from backup: {latest_backup}")
        except Exception as restore_error:
            print(f"⚠️  Could not restore backup: {restore_error}")
        return False
        
    except Exception as e:
        print(f"❌ Error saving file: {e}")
        return False

# Initialize database on import
init_user_database()
