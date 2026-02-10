Write-Host "🚀 INICIANDO EMOCARE AI" -ForegroundColor Cyan
Write-Host "=" * 50 -ForegroundColor Cyan

# Variables
$emocarePath = "C:\Users\ferne\.gemini\antigravity\scratch\emocare-ai"

Write-Host "`n🔧 Iniciando Backend..." -ForegroundColor Green
Start-Process powershell -ArgumentList @"
    cd `"$emocarePath\backend-express`"
    Write-Host `"⚙️  Backend EmoCare AI`" -ForegroundColor Cyan
    npm run dev
"@ -NoNewWindow

Start-Sleep -Seconds 3

Write-Host "`n🎨 Iniciando Frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList @"
    cd `"$emocarePath\admin-panel`"
    Write-Host `"🎨 Admin Panel EmoCare AI`" -ForegroundColor Cyan
    npm run dev
"@ -NoNewWindow

Start-Sleep -Seconds 5

Write-Host "`n" + "=" * 50 -ForegroundColor Cyan
Write-Host "🎉 SISTEMA LISTO" -ForegroundColor Green
Write-Host "=" * 50 -ForegroundColor Cyan

Write-Host "`n🔗 ACCESO:" -ForegroundColor Yellow
Write-Host "   🌐 URL: http://localhost:5173" -ForegroundColor Cyan
Write-Host "   🔐 Login: admin@emocare.com / admin123" -ForegroundColor Cyan

Write-Host "`n⚠️  Mantén ambas terminales abiertas" -ForegroundColor Magenta
Write-Host "🔄 Los cambios se actualizan automáticamente" -ForegroundColor Gray
