param(
  [Parameter(Mandatory = $true)]
  [string]$NewPassword,

  [string]$PostgresVersion = "16",
  [string]$ServiceName = "postgresql-x64-16",
  [string]$DatabaseName = "dentalleads"
)

$ErrorActionPreference = "Stop"

function Require-Admin {
  $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = New-Object Security.Principal.WindowsPrincipal($identity)
  if (-not $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw "Run this script from an Administrator PowerShell window."
  }
}

function Escape-SqlLiteral([string]$Value) {
  return $Value.Replace("'", "''")
}

Require-Admin

$pgRoot = Join-Path "C:\Program Files\PostgreSQL" $PostgresVersion
$dataDir = Join-Path $pgRoot "data"
$pgHbaPath = Join-Path $dataDir "pg_hba.conf"
$backupPath = Join-Path $dataDir "pg_hba.conf.codex-backup"
$psqlPath = Join-Path $pgRoot "bin\psql.exe"
$createdbPath = Join-Path $pgRoot "bin\createdb.exe"

if (-not (Test-Path $pgHbaPath)) {
  throw "pg_hba.conf not found at $pgHbaPath"
}

if (-not (Test-Path $psqlPath)) {
  throw "psql.exe not found at $psqlPath"
}

if (-not (Test-Path $createdbPath)) {
  throw "createdb.exe not found at $createdbPath"
}

Copy-Item -LiteralPath $pgHbaPath -Destination $backupPath -Force
Write-Host "Backed up pg_hba.conf to $backupPath"

$restored = $false

try {
  $originalContent = Get-Content -LiteralPath $pgHbaPath -Raw
  $updatedContent = $originalContent `
    -replace '(?m)^(\s*host\s+all\s+all\s+127\.0\.0\.1/32\s+)(\S+)', '${1}trust' `
    -replace '(?m)^(\s*host\s+all\s+all\s+::1/128\s+)(\S+)', '${1}trust' `
    -replace '(?m)^(\s*host\s+all\s+all\s+localhost\s+)(\S+)', '${1}trust'

  if ($updatedContent -eq $originalContent) {
    Write-Warning "No localhost host rules were changed. Review $pgHbaPath if login still fails."
  }

  Set-Content -LiteralPath $pgHbaPath -Value $updatedContent -Encoding ascii
  Write-Host "Temporarily switched localhost auth to trust."

  Write-Host "Stopping service $ServiceName ..."
  net stop $ServiceName | Out-Host

  Write-Host "Starting service $ServiceName ..."
  net start $ServiceName | Out-Host

  $escapedPassword = Escape-SqlLiteral $NewPassword
  $resetSql = "ALTER USER postgres WITH PASSWORD '$escapedPassword';"

  Write-Host "Resetting postgres password ..."
  & $psqlPath -U postgres -d postgres -c $resetSql

  Write-Host "Creating database $DatabaseName if it does not exist ..."
  $dbExistsRaw = & $psqlPath -U postgres -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$DatabaseName';"
  $dbExists = [string]($dbExistsRaw | Select-Object -First 1)
  if ($dbExists.Trim() -ne "1") {
    & $createdbPath -U postgres $DatabaseName
    Write-Host "Database $DatabaseName created."
  } else {
    Write-Host "Database $DatabaseName already exists."
  }
}
finally {
  Copy-Item -LiteralPath $backupPath -Destination $pgHbaPath -Force
  Write-Host "Restored original pg_hba.conf"
  $restored = $true

  Write-Host "Restarting service with password auth restored ..."
  net stop $ServiceName | Out-Host
  net start $ServiceName | Out-Host
}

Write-Host ""
Write-Host "Done. Test with:"
Write-Host "`"$psqlPath`" -U postgres -d postgres"
Write-Host "Then update server/.env with the same password."
