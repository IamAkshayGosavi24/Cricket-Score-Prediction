@echo off
REM ========================================
REM Fix Permission Issues for Cricket Score Predictor
REM ========================================

echo.
echo ============================================================
echo   Fixing users.xlsx Permission Issues
echo ============================================================
echo.

REM Step 1: Check if Excel is running
tasklist | find /i "EXCEL.EXE" > nul
if %errorlevel% equ 0 (
    echo [WARNING] Microsoft Excel is currently running!
    echo.
    echo Please close Excel before running this application.
    echo This prevents file locking issues with users.xlsx
    echo.
    pause
    exit /b 1
)

echo [OK] Excel is not running
echo.

REM Step 2: Navigate to project directory
cd /d "%~dp0"
echo [INFO] Working directory: %CD%
echo.

REM Step 3: Check if users.xlsx exists
if exist "users.xlsx" (
    echo [INFO] users.xlsx found
    echo.
    
    REM Step 4: Remove read-only attribute
    echo [ACTION] Removing read-only attribute...
    attrib -R "users.xlsx"
    if %errorlevel% equ 0 (
        echo [OK] Read-only attribute removed
    ) else (
        echo [WARNING] Could not remove read-only attribute
    )
    echo.
    
    REM Step 5: Reset file permissions
    echo [ACTION] Resetting file permissions...
    icacls "users.xlsx" /reset
    if %errorlevel% equ 0 (
        echo [OK] Permissions reset successfully
    ) else (
        echo [WARNING] Could not reset permissions (may require Administrator rights)
    )
    echo.
    
    REM Step 6: Grant full control to current user
    echo [ACTION] Granting full control to current user...
    icacls "users.xlsx" /grant %USERNAME%:F
    if %errorlevel% equ 0 (
        echo [OK] Full control granted
    ) else (
        echo [WARNING] Could not grant permissions (try running as Administrator)
    )
    echo.
) else (
    echo [INFO] users.xlsx does not exist yet
    echo [INFO] It will be created when you register your first user
    echo.
)

REM Step 7: Check backup directory
if exist "user_backups" (
    echo [INFO] Backup directory exists
    echo.
) else (
    echo [ACTION] Creating backup directory...
    mkdir "user_backups"
    echo [OK] Backup directory created
    echo.
)

REM Step 8: Verify Python packages
echo [INFO] Verifying Python packages...
python -c "import openpyxl; import pandas; print('[OK] Required packages installed')" 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Missing required packages!
    echo [ACTION] Installing missing packages...
    pip install -r requirements.txt
)
echo.

REM Step 9: Final check
echo ============================================================
echo   Troubleshooting Complete!
echo ============================================================
echo.
echo If you still experience permission issues, try:
echo   1. Right-click app.py and select "Run as Administrator"
echo   2. Make sure Excel is not opening users.xlsx
echo   3. Check Windows Defender/Antivirus isn't blocking access
echo   4. Move the project folder outside of Program Files or OneDrive
echo.
echo Current location: %CD%
echo.
pause
