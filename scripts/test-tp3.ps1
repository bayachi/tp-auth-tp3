# Tests de controle d'acces du TP3 (PowerShell 5.1+).
# Usage : lancer le site (npm run dev) puis, dans un autre terminal :
#   powershell -ExecutionPolicy Bypass -File .\scripts\test-tp3.ps1
# Prerequis : npm run seed (comptes de test).
param([string]$Base = "http://localhost:3000")

$script:fail = 0

function Call($Method, $Path, $Session, $Body) {
  $p = @{ Uri = "$Base$Path"; Method = $Method; UseBasicParsing = $true; MaximumRedirection = 0 }
  if ($Session) { $p.WebSession = $Session }
  if ($Body) { $p.Body = ($Body | ConvertTo-Json); $p.ContentType = "application/json" }
  try {
    $r = Invoke-WebRequest @p
    return @{ Status = [int]$r.StatusCode; Body = [string]$r.Content }
  } catch {
    $resp = $_.Exception.Response
    if ($resp) {
      $text = ""
      try { $sr = New-Object System.IO.StreamReader($resp.GetResponseStream()); $text = $sr.ReadToEnd() } catch {}
      return @{ Status = [int]$resp.StatusCode; Body = $text }
    }
    return @{ Status = 0; Body = $_.Exception.Message }
  }
}

function Check($Name, $Ok) {
  if ($Ok) { Write-Host "[PASS] $Name" -ForegroundColor Green }
  else { Write-Host "[FAIL] $Name" -ForegroundColor Red; $script:fail++ }
}

function Login($Email, $Password) {
  $s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $r = Call "POST" "/api/auth/login" $s @{ email = $Email; password = $Password }
  if ($r.Status -ne 200) { Write-Host "Connexion impossible pour $Email (statut $($r.Status)). Avez-vous lance npm run seed ?" -ForegroundColor Yellow }
  return $s
}

$redirects = 301, 302, 303, 307, 308

Write-Host "== Sans session =="
$r = Call "GET" "/dashboard" $null $null
Check "GET /dashboard sans session -> redirection vers /login ($($r.Status))" ($redirects -contains $r.Status)
$r = Call "GET" "/api/dashboard" $null $null
Check "GET /api/dashboard sans session -> 401 ($($r.Status))" ($r.Status -eq 401)

Write-Host "== ADMIN =="
$admin = Login "admin@test.com" "Admin1234"
$r = Call "GET" "/api/dashboard" $admin $null
$j = $r.Body | ConvertFrom-Json
Check "ADMIN : 200, vue globale ($($r.Status))" ($r.Status -eq 200 -and $j.scope -eq "global")
Check "ADMIN : emails visibles dans les derniers etudiants" ($r.Body -match '"email"')
Check "ADMIN : aucun champ password" ($r.Body -notmatch 'password')
$list = (Call "GET" "/api/students" $admin $null).Body | ConvertFrom-Json
Check "KPI total ($($j.total)) = nombre d'etudiants en base ($(@($list).Count))" ($j.total -eq @($list).Count)
Check "KPI 30 jours <= total" ($j.last30Days -le $j.total)
Check "Au plus 5 derniers etudiants ($(@($j.latest).Count))" (@($j.latest).Count -le 5)
$bob = @($list) | Where-Object { $_.email -eq "bob@test.com" } | Select-Object -First 1

Write-Host "== ENSEIGNANT =="
$prof = Login "prof@test.com" "Prof12345"
$r = Call "GET" "/api/dashboard" $prof $null
$j = $r.Body | ConvertFrom-Json
Check "ENSEIGNANT : 200, vue globale ($($r.Status))" ($r.Status -eq 200 -and $j.scope -eq "global")
Check "ENSEIGNANT : aucun email expose" ($r.Body -notmatch '"email"')
Check "ENSEIGNANT : aucun champ password" ($r.Body -notmatch 'password')
$r = Call "POST" "/api/students" $prof @{ name = "Zed"; email = "zed@test.com"; password = "motdepasse1" }
Check "ENSEIGNANT : creation d'etudiant refusee -> 403 ($($r.Status))" ($r.Status -eq 403)

Write-Host "== ETUDIANT (Alice) =="
$alice = Login "alice@test.com" "Etudiant123"
$r = Call "GET" "/api/dashboard" $alice $null
$j = $r.Body | ConvertFrom-Json
Check "ETUDIANT : 200, perimetre personnel ($($r.Status))" ($r.Status -eq 200 -and $j.scope -eq "self")
Check "ETUDIANT : aucune statistique globale" ($r.Body -notmatch 'byNiveau|"total"|latest')
Check "ETUDIANT : aucun champ password" ($r.Body -notmatch 'password')
if ($bob) {
  $r = Call "GET" "/api/students/$($bob.id)" $alice $null
  Check "ETUDIANT : profil d'un autre -> 403 ($($r.Status))" ($r.Status -eq 403)
  $r = Call "DELETE" "/api/students/$($bob.id)" $alice $null
  Check "ETUDIANT : suppression -> 403 ($($r.Status))" ($r.Status -eq 403)
}
$r = Call "GET" "/api/students" $alice $null
Check "ETUDIANT : /api/students ne renvoie que lui-meme" (@(($r.Body | ConvertFrom-Json)).Count -eq 1)

Write-Host ""
if ($script:fail -eq 0) { Write-Host "Tous les tests sont passes." -ForegroundColor Green; exit 0 }
else { Write-Host "$($script:fail) test(s) en echec." -ForegroundColor Red; exit 1 }
