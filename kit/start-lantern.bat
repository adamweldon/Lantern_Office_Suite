@echo off
rem start-lantern.bat -- Lantern with its AI on a Windows computer (laptop / USB kit).
rem   start-lantern              this computer only
rem   start-lantern share        also phones on the same Wi-Fi or hotspot
rem   start-lantern gpu          use the graphics card (Vulkan)
rem   start-lantern 9b           use a particular model from models\ (35b 9b 4b 2b 0.8b)
rem   start-lantern nodownload   do not offer a bigger model
rem   start-lantern novision     do not load the model's vision part (loaded
rem                              when models\ has it: the AI can then look at
rem                              the drawings it makes)
rem   start-lantern server       the kit's AI server (the same as no engine word)
rem   start-lantern builtin      Lantern's built-in engine: the page opened as a file in
rem                              Chrome or Edge runs the model on the graphics card; no AI
rem                              server is started, and the kit's own one is stopped first
rem   start-lantern auto         lantern-engine.ps1 looks at the graphics card, the models
rem                              and the browsers, says why, and goes one of the two ways
rem The words go in any position. Never both engines at once (1.24.48).
rem Set by the Lantern starter (1.24.19), which serves the page itself: NO_BROWSER=1
rem (open no browser), LANTERN_NO_PAUSE=1 (end without waiting for a key).
rem It uses the best model in models\ that this computer's memory can run.
rem When the computer could run a better one than the kit has (and there is
rem internet and room on the drive), it asks once and downloads it in a
rem separate window while Lantern starts; the next start uses it.
setlocal EnableDelayedExpansion
set "DIR=%~dp0"
rem Lantern itself: the Lantern folder's site\ (beside kit\, what Lantern.zip
rem updates) first, else kit\site for a kit on its own.
set "SITE=%DIR%..\site"
if not exist "%SITE%\index.html" set "SITE=%DIR%site"
set "OLDSITE="
if exist "%DIR%..\site\index.html" if exist "%DIR%site\index.html" set "OLDSITE=1"
set "MODELS=%DIR%models"
if not exist "%MODELS%" set "MODELS=%DIR%..\models"
set "LIBRARY=%DIR%library"
if not exist "%LIBRARY%" set "LIBRARY=%DIR%..\library"
if "%LIBRARY_PORT%"=="" set LIBRARY_PORT=8081
if "%PORT%"=="" set PORT=8080
set HOST=127.0.0.1
set NGL=-ngl 0
set "AUTO=1"
set "FORCE="
set "VISION=1"
set "ENGINE=server"
for %%a in (%*) do (
  if /I "%%a"=="auto" set "ENGINE=auto"
  if /I "%%a"=="builtin" set "ENGINE=builtin"
  if /I "%%a"=="server" set "ENGINE=server"
  if /I "%%a"=="share" set HOST=0.0.0.0
  if /I "%%a"=="gpu" set NGL=
  if /I "%%a"=="nodownload" set "AUTO="
  if /I "%%a"=="novision" set "VISION="
  if /I "%%a"=="35b" set "FORCE=35B-A3B"
  if /I "%%a"=="9b" set "FORCE=9B"
  if /I "%%a"=="4b" set "FORCE=4B"
  if /I "%%a"=="2b" set "FORCE=2B"
  if /I "%%a"=="0.8b" set "FORCE=0.8B"
)
if "%LANTERN_AUTO_DOWNLOAD%"=="0" set "AUTO="
if not "%MODEL%"=="" set "AUTO="
if defined FORCE set "AUTO="
rem (1.24.48) Which engine. The page: Lantern_Office_Suite.html in the Lantern folder (kit\..).
for %%P in ("%DIR%..\Lantern_Office_Suite.html") do set "PAGE=%%~fP"
rem Left by the builtin path just before it stops the kit's AI server: its window then ends.
set "SWITCHED=%TEMP%\lantern-engine-switch.flag"
rem auto gives way to a person's words: share, a model word or MODEL ask for the kit's server
if /I "!ENGINE!"=="auto" if "!HOST!"=="0.0.0.0" set "ENGINE=server"
if /I "!ENGINE!"=="auto" if defined FORCE set "ENGINE=server"
if /I "!ENGINE!"=="auto" if defined MODEL set "ENGINE=server"
set "AFITSQ="
if /I not "!ENGINE!"=="auto" goto engine_chosen
set "AENGINE=server"
set "ABROWSER=none"
set "AWHY="
set "ABSAYS="
set "CANT="
if exist "%DIR%lantern-engine.ps1" for /f "usebackq tokens=1,* delims==" %%a in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-engine.ps1" assess -Models "%MODELS%"`) do (
  if /I "%%a"=="ENGINE" set "AENGINE=%%b"
  if /I "%%a"=="BROWSER" set "ABROWSER=%%b"
  if /I "%%a"=="WHY" set "AWHY=%%b"
  if /I "%%a"=="FITSQ" set "AFITSQ=%%b"
  if /I "%%a"=="BROWSER_SAYS" set "ABSAYS=%%b"
)
if defined AWHY echo !AWHY!
if /I "!ABROWSER!"=="none" if defined ABSAYS echo !ABSAYS!
if not defined AWHY echo This computer's graphics card could not be looked at, so the kit's AI server starts, as before.
set "ENGINE=server"
if /I "!AENGINE!"=="builtin" set "ENGINE=builtin"
if /I "!ENGINE!"=="builtin" if not exist "!PAGE!" echo Lantern_Office_Suite.html is not in the Lantern folder, so the kit's AI server starts instead.
if /I "!ENGINE!"=="builtin" if not exist "!PAGE!" set "ENGINE=server"
if /I "!ENGINE!"=="server" if /I not "!ABROWSER!"=="none" if exist "!PAGE!" call :canserve
if defined CANT echo The kit's AI server cannot start here because !CANT!, so Lantern opens with its built-in engine instead.
if defined CANT set "ENGINE=builtin"
:engine_chosen
if /I "!ENGINE!"=="builtin" goto builtin
rem The kit's AI server. A switch flag left by an earlier builtin start is removed here, at the
rem start, before anything is started: only a builtin start made after this one leaves it again.
del "%SWITCHED%" >nul 2>nul
if not exist "%SITE%\index.html" (
  echo Lantern itself is not in this folder ^(no site\index.html^).
  echo Double-click the Install Lantern file for Windows first, or run setup-kit.bat: it downloads it.
  (if not defined LANTERN_NO_PAUSE pause) & exit /b 1
)
set "BIN=%DIR%engine\windows\llama-server.exe"
if not exist "%BIN%" (
  echo llama-server.exe not found. Run setup-kit.bat first ^(needs internet once^).
  (if not defined LANTERN_NO_PAUSE pause) & exit /b 1
)
for /f %%m in ('powershell -NoProfile -Command "[math]::Round((Get-CimInstance Win32_ComputerSystem).TotalPhysicalMemory/1MB)"') do set MEM=%%m
if "!MEM!"=="" set MEM=8000
rem A bigger model for this computer? (asks once; downloads in its own window)
if defined AUTO powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%setup-kit.ps1" offer
set "M="
if not "%MODEL%"=="" set "M=%MODEL%"
if "!M!"=="" if defined FORCE (
  call :pick !FORCE!
  if "!M!"=="" echo No !FORCE! model in !MODELS!, so using the best one there instead.
)
if "!M!"=="" if !MEM! GEQ 28000 call :pick 35B-A3B 9B 4B 2B 0.8B
if "!M!"=="" if !MEM! GEQ 15000 call :pick 9B 4B 2B 0.8B
if "!M!"=="" if !MEM! GEQ 7000 call :pick 4B 2B 0.8B
if "!M!"=="" if !MEM! GEQ 5000 call :pick 2B 0.8B
rem Nothing that suits this memory: the smallest model there is.
if "!M!"=="" call :pick 0.8B 2B 4B 9B 35B-A3B
if "!M!"=="" for %%f in ("%MODELS%\*.gguf") do (
  echo %%~nxf | findstr /I mmproj >nul || if "!M!"=="" set "M=%%~ff"
)
if "!M!"=="" (
  echo No model in !MODELS!. Run setup-kit.bat, or copy a .gguf file there.
  (if not defined LANTERN_NO_PAUSE pause) & exit /b 1
)
rem Lantern Watch (kit\lantern-watch.ps1): is there room in FREE memory for
rem this model right now, not just in total? If not, it asks whether to use a
rem smaller model, load this one anyway, or stop so programs can be closed.
rem It also gives the engine a gentler priority. Without it nothing changes.
set "LW=%DIR%lantern-watch.ps1"
set "LWARGS="
set "LWSTOP="
set "LWPICK="
if not exist "%LW%" goto lw_planned
set "LWF="
if defined FORCE set "LWF=-Forced"
if not "%MODEL%"=="" set "LWF=-Forced"
set "LWV="
if not defined VISION set "LWV=-NoVision"
for /f "usebackq tokens=1,* delims==" %%a in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%LW%" plan -Model "!M!" -Models "%MODELS%" %LWF% %LWV%`) do (
  if /I "%%a"=="PICK" set "LWPICK=%%b"
  if /I "%%a"=="ARGS" set "LWARGS=%%b"
  if /I "%%a"=="STOP" set "LWSTOP=1"
)
if defined LWSTOP (
  echo Stopped so other programs can be closed first. Start Lantern again when ready.
  if not defined LANTERN_NO_PAUSE pause
  exit /b 0
)
if defined LWPICK if exist "%MODELS%\!LWPICK!" set "M=%MODELS%\!LWPICK!"
:lw_planned
rem The model's vision part (mmproj-<model>-F16.gguf, from setup-kit), so the
rem AI can look at pictures -- the drawings Lantern makes for it to check.
set "MMPROJ="
set "MNAME="
for %%f in ("!M!") do set "MNAME=%%~nxf"
if defined VISION for %%v in ("%MODELS%\mmproj-*.gguf") do (
  set "VB=%%~nv"
  set "VB=!VB:mmproj-=!"
  set "VB=!VB:-BF16=!"
  set "VB=!VB:-F16=!"
  set "VB=!VB:-F32=!"
  echo !MNAME!| findstr /B /I /L /C:"!VB!-" >nul && set "MMPROJ=%%~fv"
)
set "MMARG="
if defined MMPROJ set MMARG=--mmproj "!MMPROJ!"
echo.
echo Lantern: !M! with !MEM! MB memory
rem the version Lantern's own page says (bench run 10 ran an old Lantern unnoticed)
set "LVER=?"
for /f "usebackq delims=" %%v in (`powershell -NoProfile -Command "$m=[regex]::Match([IO.File]::ReadAllText($env:SITE+'\index.html'),'version: .([0-9][0-9.]*).'); if($m.Success){$m.Groups[1].Value}"`) do set "LVER=%%v"
for %%s in ("%SITE%") do echo Lantern !LVER! files: %%~fs
echo   ^(to update: extract a newer Lantern.zip over the Lantern folder and replace the files^)
if defined OLDSITE echo   ^(kit\site is a second copy and is not used; it can be deleted^)
if defined MMPROJ echo Vision: !MMPROJ! ^(the AI can look at the pictures it makes^)
rem (1.24.30) Another Lantern at this address? Adam's laptop, 2026-11-20: the desktop
rem Lantern still ran at 127.0.0.1:8080 when Start Lantern was started from the stick,
rem and the page showed its downloads beside this one's AI. The desktop Lantern is asked
rem to stop; another program, the next free address. Not when the desktop Lantern
rem itself starts the AI behind it ^(LANTERN_UI^).
set "PORTSAY=FREE"
if not defined LANTERN_UI if exist "%DIR%lantern-port.ps1" for /f "usebackq delims=" %%r in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-port.ps1" -Port %PORT%`) do set "PORTSAY=%%r"
if "!PORTSAY!"=="STOPPED" echo The desktop Lantern was running at http://127.0.0.1:%PORT%/ and has been asked to stop ^(its downloads carry on when it is next opened^).
if "!PORTSAY!"=="NONE" (
  echo Another program has http://127.0.0.1:%PORT%/ and Lantern's spare addresses too. Close it, then start Lantern again.
  if not defined LANTERN_NO_PAUSE pause
  exit /b 1
)
if "!PORTSAY:~0,5!"=="PORT=" (
  echo Another program has http://127.0.0.1:%PORT%/, so Lantern uses http://127.0.0.1:!PORTSAY:~5!/ instead.
  set "PORT=!PORTSAY:~5!"
)
title Lantern AI server - close this window to stop it
rem An old server window
if exist "%TEMP%\lantern-engine-switch.flag" goto server_switched
if not defined SWITCHED goto server_old_window
rem ... reads this file on from byte 10496 once its AI server has ended. That byte must stay the
rem start of the first of these two lines: a change above them is made up by the rem line
rem before them, shorter or longer by as many bytes. The old window has no SWITCHED variable.
echo Open http://127.0.0.1:%PORT%/  ^(keep this window open; close it to stop^)
if "%HOST%"=="0.0.0.0" (
  set "SHAREIP="
  for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr /C:"IPv4"') do (
    set "ip=%%i"
    set "ip=!ip: =!"
    echo Phones on this network: http://!ip!:%PORT%/
    if not defined SHAREIP set "SHAREIP=!ip!"
  )
)
call :share_prep
rem The offline library: kiwix-serve on port 8081 with every ZIM in library\.
rem Lantern finds it there by itself (AI app, Offline library).
set "KIWIX=%DIR%engine\windows\kiwix\kiwix-serve.exe"
set "ZIMS="
for %%z in ("%LIBRARY%\*.zim") do set ZIMS=!ZIMS! "%%~fz"
if defined ZIMS (
  if exist "!KIWIX!" (
    start "Lantern library" /b "!KIWIX!" --port !LIBRARY_PORT! --address !HOST! -z !ZIMS!
    rem up to 10 s before the model starts: a library started after the
    rem model's read waited 14 minutes on a slow USB port ^(1.17.0^)
    powershell -NoProfile -Command "for($i=0;$i -lt 40;$i++){ try { $c=New-Object Net.Sockets.TcpClient('127.0.0.1',!LIBRARY_PORT!); $c.Close(); break } catch { Start-Sleep -Milliseconds 250 } }"
    echo Library: !ZIMS! ^(http://127.0.0.1:!LIBRARY_PORT!/^)
  ) else (
    echo Library files found, but not kiwix-serve: run setup-kit.bat library
  )
)
rem Open Lantern as soon as the server answers: the page shows a progress bar
rem while the model loads, connects when ready, and is told the model's
rem name, size, start time.
set "MBYTES=0"
for %%f in ("!M!") do set "MBYTES=%%~zf"
set "VBYTES=0"
if defined MMPROJ for %%f in ("!MMPROJ!") do set "VBYTES=%%~zf"
rem Lantern Watch tells the loading screen (and this window's title) what is
rem really happening while the model loads: bytes read, speed, time left, and
rem whether Windows is short of memory. JSON at http://127.0.0.1:%LWPORT%/status
set "LWPORT=%LANTERN_WATCH_PORT%"
if "%LWPORT%"=="" set "LWPORT=8082"
set "LWQ="
set "LWMM="
if defined MMPROJ set LWMM=-MmProj "!MMPROJ!"
if exist "%LW%" (
  set "LWQ=&watch=%LWPORT%"
  start "" /b powershell -NoProfile -ExecutionPolicy Bypass -File "%LW%" watch -Model "!M!" !LWMM! -Port %PORT% -StatusPort %LWPORT%
)
if not defined NO_BROWSER start "" /b powershell -NoProfile -Command "$t=[DateTimeOffset]::Now.ToUnixTimeMilliseconds(); for($i=0;$i -lt 60;$i++){ try { $c=New-Object Net.Sockets.TcpClient('127.0.0.1',%PORT%); $c.Close(); break } catch { Start-Sleep -Milliseconds 500 } }; Start-Process ('http://127.0.0.1:%PORT%/?kit=1&model=!MNAME!&bytes=!MBYTES!&vbytes=!VBYTES!!LWQ!&t=' + $t + '&engine=server!SHAREQ!')"
echo.
echo The AI model is loading now. That takes a minute or two, longer from a USB
echo stick; Lantern's page shows a progress bar until it is ready.
echo Keep this window open: closing it stops Lantern's AI.
echo.
pushd "%DIR%engine\windows"
rem A builtin start since this window began: no AI server. The literal %TEMP% path, not SWITCHED:
rem a window of an earlier kit has no such variable.
rem The server line ends at byte 14126, where windows of 1.24.48 on read on: keep it there.
if exist "%TEMP%\lantern-engine-switch.flag" goto server_switched
"%BIN%" -m "!M!" !MMARG! --path "%SITE%" --host %HOST% --port %PORT% !CTXARGS! %NGL% !LWARGS!
popd
if exist "%TEMP%\lantern-engine-switch.flag" goto server_switched
if not defined LANTERN_NO_PAUSE pause
exit /b 0

:server_old_window
rem An older kit's server window, whose AI server has ended, read on into this newer file: it
rem starts nothing more (exit, not exit /b, for the same reason as below).
echo Lantern was updated while this window was open. Start Lantern again to use the new one.
if not defined LANTERN_NO_PAUSE pause
exit

:server_switched
rem exit, not exit /b: whatever called this window would read its own file on from where it
rem was, and that file may have been replaced since. The literal path, as above.
del "%TEMP%\lantern-engine-switch.flag" >nul 2>nul
echo The built-in engine was started, so the kit's AI server has stopped.
exit

rem ------------------------------------------------------------------------------
rem The built-in engine (start-lantern builtin, or auto when a model fits the graphics
rem card): Lantern's own engine runs the model in Chrome or Edge, from the page opened
rem as a file. No AI server is started on this path, and the kit's own one, if it is
rem running, is stopped first, so the two are never loaded at once.
:builtin
title Start Lantern
if not exist "!PAGE!" goto builtin_nopage
echo.
echo Lantern with its built-in engine: !PAGE!
rem (1) the kit's own AI server: stopped, only the one run from this kit's engine folder; and the
rem kit's own library with it (an old server window holds it, and closing that window would end it)
> "%SWITCHED%" echo builtin
rem STOPN stays empty when the helper says nothing (PowerShell blocked, or no helper)
set "STOPN="
set "LEFTN=0"
if exist "%DIR%lantern-engine.ps1" for /f "usebackq tokens=1,* delims==" %%a in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-engine.ps1" stop -Engine "%DIR%engine"`) do (
  if /I "%%a"=="STOPPED" set "STOPN=%%b"
  if /I "%%a"=="LEFT" set "LEFTN=%%b"
)
if not defined STOPN echo The kit's AI server could not be looked for: if an AI server window is open, close it by hand.
if not defined STOPN del "%SWITCHED%" >nul 2>nul
if "!STOPN!"=="0" del "%SWITCHED%" >nul 2>nul
if defined STOPN if not "!STOPN!"=="0" echo The kit's AI server was running and has been stopped, so only one engine holds the memory.
if not "!LEFTN!"=="0" echo An AI server could not be stopped or checked: if a Lantern AI server window is open, close it by hand so that the built-in engine has the memory to itself.
rem and a desktop Lantern on the address is asked to stop, as on the server path
set "PORTSAY=FREE"
if not defined LANTERN_UI if exist "%DIR%lantern-port.ps1" for /f "usebackq delims=" %%r in (`powershell -NoProfile -ExecutionPolicy Bypass -File "%DIR%lantern-port.ps1" -Port %PORT%`) do set "PORTSAY=%%r"
if "!PORTSAY!"=="STOPPED" echo The desktop Lantern was running at http://127.0.0.1:%PORT%/ and has been asked to stop.
rem (2) the offline library, in its own minimized window, left running when this ends; it listens
rem on this computer only (127.0.0.1), whatever share says: the page that uses it is here
set "LIBQ="
set "KIWIX=%DIR%engine\windows\kiwix\kiwix-serve.exe"
set "ZIMS="
for %%z in ("%LIBRARY%\*.zim") do set ZIMS=!ZIMS! "%%~fz"
call :libup
if defined LIBUP echo The offline library is already running at http://127.0.0.1:!LIBRARY_PORT!/
if defined LIBUP set "LIBQ=&library=local"
if defined LIBUP goto builtin_open
if not defined ZIMS goto builtin_open
if not exist "!KIWIX!" echo Library files found, but not kiwix-serve: run setup-kit.bat library
if not exist "!KIWIX!" goto builtin_open
start "Lantern library - close this window to stop it" /min "!KIWIX!" --port !LIBRARY_PORT! --address 127.0.0.1 -z !ZIMS!
powershell -NoProfile -Command "for($i=0;$i -lt 40;$i++){ try { $c=New-Object Net.Sockets.TcpClient('127.0.0.1',!LIBRARY_PORT!); $c.Close(); break } catch { Start-Sleep -Milliseconds 250 } }"
echo Library: !ZIMS! ^(http://127.0.0.1:!LIBRARY_PORT!/^)
set "LIBQ=&library=local"
:builtin_open
rem (3) the page, as a file address: Chrome, else Edge, else the default browser. With the
rem model assess found to fit the graphics card (FITSQ: a plain file name of letters, digits,
rem dots, underscores and hyphens only) the page is told which one, as model= in its address
rem (1.24.52): it then loads that one. Nothing in it is read specially by cmd or the address.
set "MODELQ="
if defined AFITSQ set "MODELQ=&model=!AFITSQ!"
set "URL=!PAGE:\=/!"
set "URL=file:///!URL: =%%20!?engine=builtin!LIBQ!!MODELQ!"
if defined NO_BROWSER echo No browser is opened here ^(NO_BROWSER^). Lantern's address: !URL!
if defined NO_BROWSER goto builtin_end
echo Opening Lantern: !URL!
rem Chrome, else Edge, by the file found (:findbrowser, at the end of this file), else the default browser
call :findbrowser
if defined BROWSEREXE start "" "%BROWSEREXE%" "!URL!"
if not defined BROWSEREXE echo The built-in engine needs Chrome or Edge ^(WebGPU^), so Lantern opens in the default browser.
if not defined BROWSEREXE start "" "!URL!"
:builtin_end
rem (4) the end: nothing is left running here but the library's own window
if not defined NO_BROWSER echo Lantern is open in the browser with its built-in engine. This window closes by itself.
if not defined LANTERN_NO_PAUSE timeout /t 5 >nul
exit /b 0

:builtin_nopage
echo Lantern_Office_Suite.html is not in the Lantern folder, so the built-in engine cannot be opened.
echo Extract Lantern.zip into the drive again, or start the kit's AI server: start-lantern server
if not defined LANTERN_NO_PAUSE pause
exit /b 1

:libup
rem LIBUP=1 when something answers on the library's port already
set "LIBUP="
powershell -NoProfile -Command "try { $c=New-Object Net.Sockets.TcpClient('127.0.0.1',!LIBRARY_PORT!); $c.Close(); exit 0 } catch { exit 1 }" >nul 2>nul && set "LIBUP=1"
exit /b 0

:canserve
rem For auto: CANT says why the kit's AI server cannot start here (empty when it can).
set "CANT="
set "HAVEM="
if not "%MODEL%"=="" if exist "%MODEL%" set "HAVEM=1"
for %%f in ("%MODELS%\*.gguf") do (
  echo %%~nxf | findstr /I mmproj >nul || set "HAVEM=1"
)
if not defined HAVEM set "CANT=there is no model in the kit's models folder"
if not exist "%DIR%engine\windows\llama-server.exe" set "CANT=the kit's AI server program is not in this kit"
if not exist "%SITE%\index.html" set "CANT=Lantern's site folder is not in this kit"
exit /b 0

:pick
for %%p in (%*) do (
  if "!M!"=="" for %%f in ("%MODELS%\*%%p*.gguf") do (
    echo %%~nxf | findstr /I mmproj >nul || if "!M!"=="" set "M=%%~ff"
  )
)
exit /b 0

:share_prep
rem (1.24.58) share, for several askers. CTXARGS go to the AI server in place of -c 8192: the count
rem of who waits ^(--metrics^), not each slot's details ^(--no-slots^), the slots ^(-np^) and their
rem context, 8192 tokens each ^(llama-server b11435: with -np given, -c is divided among the slots^).
rem SHAREQ hands the page the first address printed for phones; it may show it as a code to scan.
set "CTXARGS=-c 8192"
set "SHAREQ="
if not "%HOST%"=="0.0.0.0" exit /b 0
rem (1.24.60) the join code: 8 of the 30 letters and numbers below, drawn by .NET's RandomNumberGenerator
rem ^(a byte under 240, then mod 30^), new at each start, in a file the server reads ^(--api-key-file^), never
rem on its command line. No code made: this start does not share; the server listens on this computer only.
set "JOIN="
for /f "delims=" %%c in ('powershell -NoProfile -Command "try { $a='ABCDEFGHJKMNPQRSTVWXYZ23456789'; $g=[Security.Cryptography.RandomNumberGenerator]::Create(); $b=New-Object byte[] 1; $s=''; while ($s.Length -lt 8) { $g.GetBytes($b); if ($b[0] -lt 240) { $s += $a[$b[0] %% 30] } }; [IO.File]::WriteAllText((Join-Path $env:TEMP 'lantern-join.txt'), $s + [char]10); $s } catch { }" 2^>nul') do set "JOIN=%%c"
if defined JOIN if "!JOIN:~7!"=="" set "JOIN="
if defined JOIN if not "!JOIN:~8!"=="" set "JOIN="
if not defined JOIN echo Lantern could not make a join code on this computer, so it does not share: it starts for this computer only.
if not defined JOIN set "HOST=127.0.0.1"
if not defined JOIN set "CTXARGS=-c 8192"
if not defined JOIN exit /b 0
set "NP=2"
if /I not "!MNAME:35B-A3B=!"=="!MNAME!" if !MEM! GEQ 36000 set "NP=4"
set "SS="
if defined LANTERN_SHARE_SLOTS for %%n in (1 2 3 4 5 6 7 8) do if "!LANTERN_SHARE_SLOTS!"=="%%n" set "SS=%%n"
if defined LANTERN_SHARE_SLOTS if not defined SS echo LANTERN_SHARE_SLOTS=!LANTERN_SHARE_SLOTS! is not a whole number from 1 to 8, so Lantern uses !NP!.
if defined SS set "NP=!SS!"
set /a SHARECTX=8192*NP
set "CTXARGS=--metrics --no-slots -np !NP! -c !SHARECTX!"
rem The Temp folder named by delayed expansion: a name with an ampersand, a caret, brackets or a space reaches the server whole.
set "CTXARGS=!CTXARGS! --api-key-file "!TEMP!\lantern-join.txt""
echo Sharing: the AI answers up to !NP! questions at once, each with room for 8192 tokens; more wait their turn.
if defined SHAREIP set "SHAREQ=&share=http://!SHAREIP!:%PORT%/#join=!JOIN!"
if not defined SHAREIP set "SHAREQ=#join=!JOIN!"
if defined SHAREIP echo Lantern's AI tile on this computer may show that address as a code that phones can scan.
echo Join code for phones and tablets: !JOIN:~0,4!-!JOIN:~4,4! ^(a new one each time Lantern starts with share^)
echo This window does not keep Windows awake: keep this computer plugged in, and set its sleep to Never in its power settings while others use it.
exit /b 0

:findbrowser
rem The look for Chrome, else Edge (1.24.51): the same places, in the same order, as kit\lantern-engine.ps1.
rem A path is said through a for loop, so an ampersand in it is said, not run. Known: with delayed expansion
rem on (this file, and the page's starter at :open) a path holding an exclamation mark loses it, and a percent
rem sign in a folder's name is expanded again by call: that place is then not found, and Lantern opens in
rem the default browser, saying so.
set "BROWSEREXE="
set "BROWSERNAME="
set "FBLOOKED="
rem reg.exe and findstr.exe from System32 (the same reg.exe as lantern-engine.ps1), else by PATH
set "FBSYS="
if exist "%SystemRoot%\System32\reg.exe" if exist "%SystemRoot%\System32\findstr.exe" set "FBSYS=%SystemRoot%\System32\"
set "FBN=Chrome"
call :fbreg HKLM 64 chrome.exe
call :fbreg HKLM 32 chrome.exe
call :fbreg HKCU 64 chrome.exe
call :fbreg HKCU 32 chrome.exe
call :fbfile "%ProgramW6432%" Google\Chrome\Application\chrome.exe
call :fbfile "%ProgramFiles%" Google\Chrome\Application\chrome.exe
call :fbfile "%ProgramFiles(x86)%" Google\Chrome\Application\chrome.exe
call :fbfile "%LocalAppData%" Google\Chrome\Application\chrome.exe
set "FBN=Edge"
call :fbreg HKLM 64 msedge.exe
call :fbreg HKLM 32 msedge.exe
call :fbreg HKCU 64 msedge.exe
call :fbreg HKCU 32 msedge.exe
call :fbfile "%ProgramFiles(x86)%" Microsoft\Edge\Application\msedge.exe
call :fbfile "%ProgramW6432%" Microsoft\Edge\Application\msedge.exe
call :fbfile "%ProgramFiles%" Microsoft\Edge\Application\msedge.exe
if defined BROWSEREXE exit /b 0
for %%E in ("%FBLOOKED%") do echo Neither Chrome nor Edge was found. Looked in: the registry's App Paths for chrome.exe and msedge.exe (HKLM and HKCU, 64-bit and 32-bit views)%%~E
exit /b 0
:fbreg
if defined BROWSEREXE exit /b 0
set "FBV="
for /f "tokens=*" %%L in ('%FBSYS%reg query "%1\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\%3" /ve /reg:%2 2^>nul ^| %FBSYS%findstr /c:"REG_SZ"') do set "FBV=%%L"
if not defined FBV exit /b 0
set "FBV=%FBV:*REG_SZ=%"
set "FBV=%FBV:"=%"
for /f "tokens=*" %%T in ("%FBV%") do set "FBV=%%T"
if not exist "%FBV%" exit /b 0
set "BROWSEREXE=%FBV%"
set "BROWSERNAME=%FBN%"
for %%E in ("%FBV%") do echo %FBN% found: %%~E (the registry's App Paths, %1 %2-bit view).
exit /b 0
:fbfile
if defined BROWSEREXE exit /b 0
if "%~1"=="" exit /b 0
set "FBV=%~1\%~2"
set "FBLOOKED=%FBLOOKED%; %FBV%"
if not exist "%FBV%" exit /b 0
set "BROWSEREXE=%FBV%"
set "BROWSERNAME=%FBN%"
for %%E in ("%FBV%") do echo %FBN% found: %%~E (the file itself).
exit /b 0
rem -- findbrowser end --
