Set-Location "C:/Users/danie/Desktop/chat-collaboration-app"
if (!(Test-Path "node_modules")) {
  Write-Host "Installing dependencies..."
  npm install
}
Write-Host "Starting server..."
npm start
Read-Host "Press Enter to exit"

