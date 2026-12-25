# Run with powershell -NoProfile -File scripts/setup.ps1 [--check|--test|--repair]
$ErrorActionPreference = 'Stop'
$root = Join-Path $env:LOCALAPPDATA 'binbin-demo-edit'
$version = '24.15.0'
$folder = "node-v$version-win-x64"
$private = Join-Path $root $folder
function Test-DemoNode {
    if (!(Get-Command node.exe -ErrorAction SilentlyContinue) -or !(Get-Command npm.cmd -ErrorAction SilentlyContinue)) {return $false}
    & node.exe -e "process.exit(process.arch==='x64' && parseInt(process.versions.node)>=22 ? 0 : 1)"
    if ($LASTEXITCODE -ne 0) {return $false}
    & npm.cmd --version *> $null
    return ($LASTEXITCODE -eq 0)
}
if (!(Test-DemoNode)) {
    $env:Path = "$private;$env:Path"
    if (!(Test-DemoNode)) {
        if ($args -contains '--check') {Write-Output 'Missing Node.js x64 22+ or npm. Run setup.ps1 without --check.'; exit 2}
        if (![Environment]::Is64BitOperatingSystem) {throw 'Windows x64 required'}
        $temp = Join-Path $root ([guid]::NewGuid().ToString())
        New-Item -ItemType Directory -Force -Path $temp | Out-Null
        $zip = Join-Path $temp 'node.zip'
        & curl.exe -fSL --retry 2 --connect-timeout 20 "https://nodejs.org/dist/v$version/$folder.zip" -o $zip
        if ($LASTEXITCODE -ne 0 -or ([BitConverter]::ToString([Security.Cryptography.SHA256]::Create().ComputeHash([IO.File]::ReadAllBytes($zip))).Replace('-','')) -ne 'cc5149eabd53779ce1e7bdc5401643622d0c7e6800ade18928a767e940bb0e62') {throw 'Node download or SHA256 check failed'}
        & tar.exe -xf $zip -C $temp
        if ($LASTEXITCODE -ne 0) {throw 'Node extraction failed'}
        if ([IO.Directory]::Exists($private)) {Move-Item -LiteralPath $private -Destination "$private.old-$([guid]::NewGuid())"}
        Move-Item -LiteralPath (Join-Path $temp $folder) -Destination $private
        Remove-Item -LiteralPath $zip
        if (!(Test-DemoNode)) {throw 'Node.js or npm did not start'}
    }
}
& node.exe (Join-Path $PSScriptRoot 'runtime.mjs') @args
exit $LASTEXITCODE
