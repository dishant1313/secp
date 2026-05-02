@echo off
echo Starting DevLens Demo Environment...

echo [1/2] Starting FastAPI Backend...
start cmd /k "cd backend && .\venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

echo [2/2] Starting React Frontend...
start cmd /k "cd frontend && npm install && npm run dev"

echo ----------------------------------------------------
echo DevLens is starting up!
echo Backend API will be available at: http://localhost:8000/docs
echo Frontend App will be available at: http://localhost:5173
echo.
echo Please wait a few seconds for the servers to initialize.
echo Close the newly opened terminal windows to stop the servers.
echo ----------------------------------------------------
pause
