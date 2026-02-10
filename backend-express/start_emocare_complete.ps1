Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "🚀 INICIANDO SISTEMA COMPLETO EMOCARE AI" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan

# 1. BACKEND (Express + OpenAI) - Puerto 3001
Write-Host "`n📦 1. INICIANDO BACKEND..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend-express; npm start; Read-Host 'Presiona Enter...'"
Start-Sleep -Seconds 5

# 2. FRONTEND CLIENT (Next.js) - Puerto 3003
Write-Host "`n🎨 2. INICIANDO FRONTEND CLIENT..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend-client; npx next dev -p 3003; Read-Host 'Presiona Enter...'"
Start-Sleep -Seconds 3

# 3. ADMIN PANEL (Vite) - Puerto 5173
Write-Host "`n🛠️  3. INICIANDO ADMIN PANEL..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd admin-panel; npm run dev; Read-Host 'Presiona Enter...'"

Write-Host "`n✅ TODOS LOS SERVICIOS INICIADOS:" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Green
Write-Host "• Backend API:    http://localhost:3001" -ForegroundColor Cyan
Write-Host "• Frontend App:   http://localhost:3003" -ForegroundColor Cyan
Write-Host "• Admin Panel:    http://localhost:5173" -ForegroundColor Cyan
Write-Host "• Health Check:   http://localhost:3001/health" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Green
Write-Host "`n⚠️  Mantén estas ventanas abiertas." -ForegroundColor Yellow
Write-Host "📋 Para detener: Ctrl+C en cada ventana" -ForegroundColor Yellow
Write-Host "==================================================" -ForegroundColor Cyan
