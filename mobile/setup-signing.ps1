# Run locally in Windows PowerShell. Never paste the key or password in chat.
$ErrorActionPreference = "Stop"
$repo = "Darkz94/Idle-RPG"
$dir = Join-Path $env:USERPROFILE "Idle-RPG-signing"
$path = Join-Path $dir "idle-rpg-release.p12"
$der = Join-Path $dir "certificate.der"
function Check-Exit { if ($LASTEXITCODE -ne 0) { throw "Command failed: $LASTEXITCODE" } }
Get-Command keytool, gh -ErrorAction Stop | Out-Null
gh auth status
Check-Exit
New-Item -ItemType Directory -Path $dir -Force | Out-Null
$secure = Read-Host "Choose a strong keystore password (or enter the existing password). Store it in your password manager" -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $env:IDLE_RPG_SIGN_PASSWORD = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    if ($env:IDLE_RPG_SIGN_PASSWORD.Length -lt 12) { throw "Use at least 12 characters." }
    if (!(Test-Path $path)) {
        $confirm = Read-Host "First-time setup only. If you already have a permanent signing key, stop and restore it instead. Type CREATE to continue"
        if ($confirm -ne "CREATE") { throw "Cancelled" }
        keytool -genkeypair -storetype PKCS12 -keystore $path -alias idlerpg -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Idle RPG" -storepass:env IDLE_RPG_SIGN_PASSWORD -keypass:env IDLE_RPG_SIGN_PASSWORD
        Check-Exit
    }
    keytool -exportcert -keystore $path -storetype PKCS12 -alias idlerpg -storepass:env IDLE_RPG_SIGN_PASSWORD -file $der
    Check-Exit
    $cert = (Get-FileHash -Algorithm SHA256 $der).Hash.ToLowerInvariant()
    Write-Host "Public signing certificate SHA-256: $cert"
    Write-Host "Back up $path securely. Never commit or share it. Save your password separately."
    $confirm = Read-Host "Upload this permanent key directly to GitHub repository secrets? Type UPLOAD"
    if ($confirm -ne "UPLOAD") { throw "Cancelled before uploading secrets" }
    # Existing releases are protected against accidental key replacement.
    # Listing releases succeeds even when the repository has no releases.
    # Do not suppress API/authentication failures or treat them as first-time setup.
    $releaseJson = gh release list --repo $repo --limit 1 --json tagName
    Check-Exit
    $releases = @($releaseJson | ConvertFrom-Json | Where-Object { $_ -ne $null })
    if ($releases.Count -gt 0) {
        $temp = Join-Path ([IO.Path]::GetTempPath()) ("idle-rpg-" + [Guid]::NewGuid())
        New-Item -ItemType Directory -Path $temp | Out-Null
        try {
            gh release download --repo $repo --pattern idle-rpg-update.json --dir $temp
            Check-Exit
            $old = Get-Content (Join-Path $temp "idle-rpg-update.json") -Raw | ConvertFrom-Json
            if ($old.certificateSha256 -ne $cert) { throw "Existing release signer differs. Restore the original signing key." }
        } finally { Remove-Item $temp -Recurse -Force }
    }
    [Convert]::ToBase64String([IO.File]::ReadAllBytes($path)) | gh secret set ANDROID_RELEASE_KEYSTORE_BASE64 --repo $repo
    Check-Exit
    $env:IDLE_RPG_SIGN_PASSWORD | gh secret set ANDROID_RELEASE_PASSWORD --repo $repo
    Check-Exit
    $cert | gh secret set ANDROID_RELEASE_CERT_SHA256 --repo $repo
    Check-Exit
    Write-Host "Signing secrets configured. Open GitHub Actions > Build Android APK > Run workflow on main."
} finally {
    Remove-Item Env:IDLE_RPG_SIGN_PASSWORD -ErrorAction SilentlyContinue
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    $secure.Dispose()
}
