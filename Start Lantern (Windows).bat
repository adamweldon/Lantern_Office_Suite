@echo off
setlocal EnableExtensions
title Start Lantern
rem Start Lantern (Windows), from Lantern Office Suite (STARTER_TEXT). Keep it next to Lantern's .html file.
rem Double-click it to open Lantern. The word on the set line below says which AI engine to start:
rem   auto    - look at this computer and start the best it can run;
rem   builtin - the AI runs inside the page, on the graphics card (Chrome or Edge);
rem   server  - the kit's AI server: slower, with a larger model.
rem Only one runs at a time: the other is stopped first. Lantern's AI tile (Switch engines) writes this
rem file again with another word.
set "LANTERN_ENGINE=auto"
if not exist "%~dp0kit\start-lantern.bat" goto builtin
rem A kit from before Lantern 1.24.48 has no built-in engine: with the word builtin this starter starts it.
if /i not "%LANTERN_ENGINE%"=="builtin" goto kit
findstr /b /i /c:":builtin" "%~dp0kit\start-lantern.bat" >nul
if errorlevel 1 goto oldkit
:kit
rem The Lantern kit is here: it starts the engine and the library. Keep its window open while you use
rem Lantern; closing it stops the AI.
call "%~dp0kit\start-lantern.bat" %LANTERN_ENGINE% %* & exit /b

:oldkit
echo The kit on this stick is older than this starter and has no built-in engine, so this starter opens Lantern's built-in engine itself. If a Lantern AI server window is open, close it first.

:builtin
rem No kit on this stick: Lantern's AI runs inside the page, so no AI server is started here. This starts
rem only the offline library: kiwix-serve from the Lantern kit with the .zim files it finds on this drive,
rem on this computer only, port 8081, where Lantern looks for it. Then it opens Lantern.
rem To share the library with phones on the same Wi-Fi, delete --address=127.0.0.1 below;
rem Windows then asks once whether to let kiwix-serve on the network.
if /i "%LANTERN_ENGINE%"=="server" echo The kit's AI server is not on this stick, so Lantern opens with its built-in engine instead.
set "QS=?engine=builtin&library=local"
set "HERE=%~dp0"
set "PAGE="
for %%P in ("%HERE%Lantern*.html") do set "PAGE=%%~fP"
if exist "%HERE%Lantern_Office_Suite.html" set "PAGE=%HERE%Lantern_Office_Suite.html"
if not defined PAGE goto nopage

rem Already a library on port 8081 - the kit's start-lantern, or this starter run before?
call :listening && goto open

rem kiwix-serve.exe and the .zim files: in this folder and the folders in it, else in the folder above.
set "KIWIX="
set "BASE=%HERE%."
call :find
if defined KIWIX goto zims
for %%D in ("%HERE%..") do set "UP=%%~fD"
if /i "%UP%"=="%USERPROFILE%" goto nokiwix
if /i "%UP%"=="%SystemDrive%\" goto nokiwix
set "BASE=%UP%"
call :find
if not defined KIWIX goto nokiwix

:zims
set "ZIMS="
for /r "%BASE%" %%Z in (*.zim) do call :addzim "%%Z"
if not defined ZIMS goto nozim
echo Starting the library: %KIWIX%
start "Lantern library - close this window to stop it" /min "%KIWIX%" --address=127.0.0.1 --port=8081 %ZIMS%
for /l %%i in (1,1,40) do (
  call :listening && goto open
  timeout /t 1 /nobreak >nul
)
echo The library has not answered yet: Lantern finds it by itself once it does.

:open
echo Opening Lantern: %PAGE%
rem ?engine=builtin says the starter opened Lantern with its built-in engine. &library=local tells Lantern to
rem look for the library on this computer, and to remember it.
setlocal EnableDelayedExpansion
set "URL=!PAGE:\=/!"
set "URL=file:///!URL: =%%20!!QS!"
call :findbrowser
if defined BROWSEREXE start "" "%BROWSEREXE%" "!URL!"
if not defined BROWSEREXE echo The built-in engine needs Chrome or Edge ^(WebGPU^), so Lantern opens in the default browser.
if not defined BROWSEREXE start "" "!URL!"
goto done

:nopage
echo There is no Lantern .html file next to this starter.
echo Put Start Lantern (Windows).bat in the folder that holds Lantern_Office_Suite.html, then run it again.
pause
exit /b 1

:nokiwix
echo The library program kiwix-serve.exe is not on this drive, so Lantern opens without the encyclopedia.
echo On the Lantern kit, setup-kit library fetches it together with Wikipedia.
set "QS=?engine=builtin"
timeout /t 10 >nul
goto open

:nozim
echo kiwix-serve is here but there are no .zim files near it, so Lantern opens without the encyclopedia.
echo On the Lantern kit, setup-kit library fetches Wikipedia.
set "QS=?engine=builtin"
timeout /t 10 >nul
goto open

:done
exit /b 0

:listening
netstat -an | findstr /c:":8081 " | findstr /i "LISTENING" >nul
exit /b %errorlevel%

:find
for /r "%BASE%" %%F in (kiwix-serve.exe) do if not defined KIWIX if exist "%%F" set "KIWIX=%%F"
exit /b 0

:addzim
set ZIMS=%ZIMS% %1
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
