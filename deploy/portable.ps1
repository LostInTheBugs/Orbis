# Build the Windows x64 package from the working tree, excluding all player data.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$version = (Get-Content -Raw (Join-Path $root 'version.json') | ConvertFrom-Json).version
if ($version -notmatch '^\d+\.\d+\.\d+$') { throw 'Invalid version' }
$out = Join-Path $root 'publication'
New-Item -ItemType Directory -Force -Path $out | Out-Null
$node = 'node-v24.24.0-win-x64'
$archive = Join-Path $out "$node.zip"
if (!(Test-Path -LiteralPath $archive)) {
    Invoke-WebRequest "https://nodejs.org/dist/v24.24.0/$node.zip" -OutFile $archive -UseBasicParsing
}
if ((Get-FileHash $archive -Algorithm SHA256).Hash -ne '97cde0e6f2bfc44422cdb37ea507ca06f257b8bd70852ee532d44684e46561fc') {
    throw 'Unexpected Node.js checksum'
}
$stage = Join-Path $out ([guid]::NewGuid().ToString())
$folder = Join-Path $stage 'Orbis'
$runtime = Join-Path $folder 'runtime'
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip = [IO.Compression.ZipFile]::OpenRead($archive)
try {
    foreach ($file in 'node.exe','LICENSE') {
        [IO.Compression.ZipFileExtensions]::ExtractToFile($zip.GetEntry("$node/$file"),(Join-Path $runtime $file))
    }
} finally { $zip.Dispose() }
$files = 'Jouer-ensemble.cmd Lancer-Atlas.cmd launcher.cjs access.cjs social.cjs viae.cjs terrarum.cjs colonia.cjs urbanus.js aetas.js anima.js archipelago.cjs atlas.cjs atlas.html civitas.js Apercu.png art.js engine.js historia.js career.js familia.js domus.js officina.js nundinae.js emporium.js culina.js hospitium.js fairview.js home.html index.html internet.cjs imperium.cjs militia.cjs league.cjs frontiers.cjs maris.js members.js mercatura.js industria.js pecunia.js aqua.js energia.js mobilitas.js exploratio.js religio.js justitia.js sanitas.js scientia.js cultura.js metrics.cjs dashboard.js network.js custos.cjs foedus.cjs passage.cjs mundus.cjs natura.js nexus.cjs nexus.html publisher.cjs render.js server.cjs terra.js version.json worlds.js'
foreach ($file in $files.Split(' ')) { Copy-Item -LiteralPath (Join-Path $root $file) -Destination $folder }
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'Demarrer.txt') -Destination $folder
$target = Join-Path $out "Orbis-$version-Windows-x64.zip"
[IO.Compression.ZipFile]::CreateFromDirectory($stage,$target,[IO.Compression.CompressionLevel]::Optimal,$false)
Get-FileHash $target
