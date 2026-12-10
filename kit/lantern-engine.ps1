# lantern-engine.ps1 -- which engine for Start Lantern, and stopping the kit's own AI server (1.24.48).
# Adam, 2026-12-07: the starter looks at the computer and starts the best it can run: the built-in
# engine (Lantern's own, in Chrome or Edge, on the graphics card) with a model that fits the graphics
# card's memory, else the kit's AI server with the larger model. Never both loaded at once.
# start-lantern.bat runs it and reads KEY=VALUE lines back (ONE_STARTER_SPEC.md, section 7):
#
#   lantern-engine.ps1 assess -Models <models folder>
#     ENGINE=builtin|server   builtin only when an NVIDIA card answers, a chat model fits in its
#                             memory, and Chrome or Edge is found; anything unreadable: server
#     GPU=<name>|none         the NVIDIA card with the most memory (nvidia-smi)
#     VRAM_MB=<n>             its memory in MB (0 when none); LANTERN_VRAM_MB=<n> pretends (tests)
#     FITS=<file name>|none   the largest chat model (.gguf, mmproj-* left out) no bigger than that
#     FITSQ=<file name>|      FITS again when it is a plain name (letters, digits, . _ - only, ending
#                             .gguf), else empty: start-lantern.bat puts it in the page's address
#                             (&model=<it>, 1.24.52); nothing a URL or cmd.exe reads specially
#     BROWSER=chrome|edge|none
#     BROWSER_EXE=<path>|none the browser's program file, found to be there (1.24.51): the
#                             registry's App Paths (reg.exe, 64- and 32-bit views), else the usual
#                             folders; the same places in the same order as start-lantern.bat
#     BROWSER_SAYS=<sentence> what was found and where, or where it looked when neither was
#     WHY=<one plain sentence>
#
#   lantern-engine.ps1 stop -Engine <kit engine folder>
#     STOPPED=<n>             llama-server processes stopped whose program file lies under that
#                             folder. Never by name alone: a person's own AI server is not touched.
#                             The kit's own library (kiwix-serve under that folder) is ended too,
#                             and not counted: a library left in an old server window dies with it.
#     LEFT=<n>                printed only when n is above 0: the kit's AI servers that could not be
#                             stopped, and llama-server processes whose program file could not be read.
#     It fails closed: a folder that cannot be made a full path, or is a drive's root, or anything
#     else that goes wrong in the look, stops nothing more and prints what was stopped (0).
#
# Windows PowerShell 5.1. ASCII only.
param([string]$Verb = "", [string]$Models = "", [string]$Engine = "")
$ErrorActionPreference = "SilentlyContinue"

# A line for start-lantern.bat: printable ASCII only, and none of the characters cmd.exe treats
# specially inside its delayed expansion (! ^) or a quoted set (").
function Say([string]$key, [string]$value) {
  $v = ($value -replace '[^\x20-\x7E]', '') -replace '[!^"]', ''
  Write-Output ($key + "=" + $v.Trim())
}

# nvidia-smi's answer, or $null: not found, a non-zero exit, or no answer within 15 seconds.
function SmiText {
  $exe = $null
  $c = Get-Command "nvidia-smi" -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($c) { $exe = $c.Path }
  if (-not $exe) {
    foreach ($p in @((Join-Path $env:SystemRoot "System32\nvidia-smi.exe"), (Join-Path $env:ProgramFiles "NVIDIA Corporation\NVSMI\nvidia-smi.exe"))) {
      if ($p -and (Test-Path -LiteralPath $p)) { $exe = $p; break }
    }
  }
  if (-not $exe) { return $null }
  try {
    $pr = New-Object Diagnostics.Process
    $pr.StartInfo.FileName = $exe
    $pr.StartInfo.Arguments = "--query-gpu=name,memory.total --format=csv,noheader,nounits"
    $pr.StartInfo.UseShellExecute = $false
    $pr.StartInfo.RedirectStandardOutput = $true
    $pr.StartInfo.RedirectStandardError = $true
    $pr.StartInfo.CreateNoWindow = $true
    if (-not $pr.Start()) { return $null }
    $out = $pr.StandardOutput.ReadToEndAsync()
    $err = $pr.StandardError.ReadToEndAsync()
    if (-not $pr.WaitForExit(15000)) { try { $pr.Kill() } catch { }; return $null }
    $pr.WaitForExit()
    if ($pr.ExitCode -ne 0) { return "" }
    return [string]$out.Result
  } catch { return $null }
}

function Assess {
  $gpu = "none"; $vram = 0; $looked = "none"
  $pre = [string]$env:LANTERN_VRAM_MB
  # set to anything, it pretends: a number is the card's memory in MB, anything else is 0
  if ($pre.Trim() -ne "") {
    $looked = "pretend"; $gpu = "pretend"
    if ($pre -match '^\s*(\d{1,7})\s*$') { $vram = [int]$Matches[1] }
  } else {
    $text = SmiText
    if ($text -ne $null) {
      $looked = "unread"
      # one line per card, "name, MiB" (from memory: nvidia-smi --query-gpu=name,memory.total
      # --format=csv,noheader,nounits). A line that is not "<name>, <number>" is passed over; when no
      # line is, the card is as good as not there.
      foreach ($line in ($text -split "`r?`n")) {
        if ($line -match '^\s*(.+?)\s*,\s*(\d{1,7})\s*$') {
          $mb = [int]$Matches[2]
          if ($mb -gt $vram) { $vram = $mb; $gpu = $Matches[1]; $looked = "read" }
        }
      }
    }
  }
  if ($vram -le 0) { $vram = 0; if ($looked -ne "pretend") { $gpu = "none" } }

  # chat models: *.gguf in the models folder, image readers (mmproj-*) and the parts of a model in
  # parts (*-00001-of-00003.gguf: no one part is the model's size) left out, and a model that is a
  # link (Windows PowerShell 5.1 gives a symbolic link's Length as 0, so its size cannot be trusted)
  $chat = @()
  if ($Models -and (Test-Path -LiteralPath $Models)) {
    $chat = @(Get-ChildItem -LiteralPath $Models -File | Where-Object { $_.Extension -eq ".gguf" -and $_.Name -notmatch '^mmproj' -and $_.Name -notmatch '-\d{5}-of-\d{5}\.gguf$' -and ([int]($_.Attributes -band [IO.FileAttributes]::ReparsePoint)) -eq 0 })
  }
  $fits = "none"
  if ($vram -gt 0) {
    $limit = [int64]$vram * 1MB
    $best = $chat | Where-Object { $_.Length -le $limit } | Sort-Object Length -Descending | Select-Object -First 1
    if ($best) { $fits = $best.Name }
  }

  # Chrome, else Edge (1.24.51): the same places, in the same order, as start-lantern.bat's :findbrowser
  # and the page's starter text. One try a line; the first that gives a file that is there wins. reg.exe
  # is asked in both registry views (a 32-bit PowerShell gets SysWOW64's reg.exe, which still honours
  # /reg:64). Before 1.24.51 the keys were a list whose elements were sums with no brackets round them:
  # a comma binds tighter than +, so the list was ONE string, a key no computer has, and every Windows
  # computer was told that neither browser was there. Every element here is a plain string.
  $Looks = @(
    'reg|HKLM|64|chrome.exe',
    'reg|HKLM|32|chrome.exe',
    'reg|HKCU|64|chrome.exe',
    'reg|HKCU|32|chrome.exe',
    'file|ProgramW6432|Google\Chrome\Application\chrome.exe',
    'file|ProgramFiles|Google\Chrome\Application\chrome.exe',
    'file|ProgramFiles(x86)|Google\Chrome\Application\chrome.exe',
    'file|LOCALAPPDATA|Google\Chrome\Application\chrome.exe',
    'reg|HKLM|64|msedge.exe',
    'reg|HKLM|32|msedge.exe',
    'reg|HKCU|64|msedge.exe',
    'reg|HKCU|32|msedge.exe',
    'file|ProgramFiles(x86)|Microsoft\Edge\Application\msedge.exe',
    'file|ProgramW6432|Microsoft\Edge\Application\msedge.exe',
    'file|ProgramFiles|Microsoft\Edge\Application\msedge.exe'
  )
  $ap = 'SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths'
  $reg = $null
  if ($env:SystemRoot) { $reg = Join-Path $env:SystemRoot 'System32\reg.exe' }
  if ($reg -and -not (Test-Path -LiteralPath $reg -PathType Leaf)) { $reg = $null }
  $browser = "none"; $bexe = "none"; $bsays = ""; $fbLooked = ""
  foreach ($t in $Looks) {
    $f = $t.Split('|')
    $bn = "Chrome"; if ($t -like '*msedge.exe') { $bn = "Edge" }
    $p = ""
    if ($f[0] -eq 'reg') {
      if (-not $reg) { continue }
      $out = $null
      try { $out = & $reg query ($f[1] + '\' + $ap + '\' + $f[3]) /ve ('/reg:' + $f[2]) 2>$null } catch { $out = $null }
      foreach ($line in @($out)) {
        $s = [string]$line
        $i = $s.IndexOf('REG_SZ')
        if ($i -ge 0) { $p = ($s.Substring($i + 6) -replace '"', '').Trim() }
      }
      if ($p -and (Test-Path -LiteralPath $p -PathType Leaf)) {
        $bsays = $bn + " found: " + $p + " (the registry's App Paths, " + $f[1] + " " + $f[2] + "-bit view)."
      } else { $p = "" }
    } else {
      $base = [string][Environment]::GetEnvironmentVariable($f[1])
      if (-not $base) { continue }
      $p = ($base + '\' + $f[2])
      $fbLooked = ($fbLooked + "; " + $p)
      if (Test-Path -LiteralPath $p -PathType Leaf) { $bsays = $bn + " found: " + $p + " (the file itself)." } else { $p = "" }
    }
    if ($p) { $browser = $bn.ToLower(); $bexe = $p; break }
  }
  if ($browser -eq "none") { $bsays = "Neither Chrome nor Edge was found. Looked in: the registry's App Paths for chrome.exe and msedge.exe (HKLM and HKCU, 64-bit and 32-bit views)" + $fbLooked }
  $bname = "Chrome"; if ($browser -eq "edge") { $bname = "Edge" }

  $card = "The graphics card " + $gpu + " has " + $vram + " MB"
  if ($looked -eq "pretend") { $card = "LANTERN_VRAM_MB says the graphics card has " + $vram + " MB" }
  $engine = "server"
  if ($looked -eq "none") { $why = "No NVIDIA graphics card was found, so the kit's AI server starts." }
  elseif ($vram -eq 0 -and $looked -ne "pretend") { $why = "The NVIDIA graphics card's memory could not be read, so the kit's AI server starts." }
  elseif ($chat.Count -eq 0) { $why = $card + ", but there is no chat model in the models folder, so the kit's AI server starts." }
  elseif ($fits -eq "none") { $why = $card + " and no model in the models folder fits in it, so the kit's AI server starts with the larger model." }
  elseif ($browser -eq "none") { $why = $card + ", room for " + $fits + ", but neither Chrome nor Edge was found, so the kit's AI server starts." }
  else { $engine = "builtin"; $why = $card + ", room for " + $fits + ", so Lantern's built-in engine runs it in " + $bname + " and no AI server is started." }

  Say "ENGINE" $engine
  Say "GPU" $gpu
  Say "VRAM_MB" ([string]$vram)
  Say "FITS" $fits
  $fitsq = ""
  if ($fits -match '^[A-Za-z0-9._-]+\.gguf$') { $fitsq = $fits }
  Say "FITSQ" $fitsq
  Say "BROWSER" $browser
  Say "BROWSER_EXE" $bexe
  Say "BROWSER_SAYS" $bsays
  Say "WHY" $why
}

function StopKit {
  # Fails closed (ONE_STARTER_SPEC.md, section 13): every step that can go wrong is inside try, and
  # a process is stopped only after its path has been compared and found under the kit's folder.
  # With "Stop" here a failing statement jumps to its catch; it is never skipped on to the next one.
  $ErrorActionPreference = "Stop"
  $n = 0; $left = 0
  try {
    $root = $null
    try { $root = [string][IO.Path]::GetFullPath($Engine) } catch { $root = $null }
    if (-not $root) {
      try { $root = [string](Resolve-Path -LiteralPath $Engine).ProviderPath } catch { $root = $null }
    }
    if ($root) {
      try { $root = $root.TrimEnd([char[]]@([char]92, [char]47)) } catch { $root = $null }
    }
    # nothing, or a drive's root (C:), stops nothing
    if (-not $root -or $root.Length -lt 4) { Say "STOPPED" "0"; return }
    $root = $root + "\"
    $list = @()
    try {
      $list = @(Get-CimInstance Win32_Process -Filter "Name like 'llama-server%' or Name like 'kiwix-serve%'" -OperationTimeoutSec 20)
    } catch { $list = @() }
    foreach ($p in $list) {
      $isAi = $false
      try { $isAi = ([string]$p.Name) -like "llama-server*" } catch { $isAi = $true }
      $exe = ""
      try { $exe = [string]$p.ExecutablePath } catch { $exe = "" }
      if (-not $exe) { if ($isAi) { $left++ }; continue }
      # never an unnormalised path: one that cannot be made full is not compared at all
      $full = ""
      try { $full = [string][IO.Path]::GetFullPath($exe) } catch { if ($isAi) { $left++ }; continue }
      if (-not $full) { if ($isAi) { $left++ }; continue }
      $ok = $false
      try { $ok = ($full.Length -gt $root.Length) -and ($full.Substring(0, $root.Length) -ieq $root) } catch { $ok = $false }
      if (-not $ok) { continue }
      # looked at again, by its number, just before stopping: the number may have been given to
      # another program since the list was made. Its path must pass the same test, and where both
      # start times can be read they must agree. Anything that cannot be read stops nothing.
      $gp = $null
      try { $gp = Get-Process -Id $p.ProcessId -ErrorAction Stop } catch { $gp = $null }
      if (-not $gp) { if ($isAi) { $left++ }; continue }
      $gfull = ""
      try { $gfull = [string][IO.Path]::GetFullPath([string]$gp.Path) } catch { $gfull = "" }
      if (-not $gfull) { if ($isAi) { $left++ }; continue }
      $ok = $false
      try { $ok = ($gfull.Length -gt $root.Length) -and ($gfull.Substring(0, $root.Length) -ieq $root) } catch { $ok = $false }
      if (-not $ok) { continue }
      $t1 = $null; $t2 = $null
      try { if ($p.CreationDate) { $t1 = [datetime]$p.CreationDate } } catch { $t1 = $null }
      try { if ($gp.StartTime) { $t2 = [datetime]$gp.StartTime } } catch { $t2 = $null }
      if ($t1 -and $t2) {
        $same = $false
        try { $same = ([math]::Abs(($t1 - $t2).TotalSeconds) -le 2) } catch { $same = $false }
        if (-not $same) { continue }
      }
      $gone = $false
      try {
        Stop-Process -InputObject $gp -Force -ErrorAction Stop
        try { Wait-Process -Id $p.ProcessId -Timeout 10 -ErrorAction Stop } catch { }
        $still = $null
        try { $still = Get-Process -Id $p.ProcessId -ErrorAction Stop } catch { $still = $null }
        if (-not $still) { $gone = $true }
      } catch { $gone = $false }
      if ($isAi) { if ($gone) { $n++ } else { $left++ } }
    }
  } catch { }
  # what was really stopped: the starter tells the old server window by it
  Say "STOPPED" ([string]$n)
  if ($left -gt 0) { Say "LEFT" ([string]$left) }
}

switch ($Verb.ToLower()) {
  "assess" { Assess; exit 0 }
  "stop" { StopKit; exit 0 }
  default {
    [Console]::Error.WriteLine("usage: lantern-engine.ps1 assess -Models <models folder> | stop -Engine <kit engine folder>")
    exit 2
  }
}
