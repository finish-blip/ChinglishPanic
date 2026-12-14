param([switch]$Smoke)
$ErrorActionPreference='Stop'
Set-Location -LiteralPath (Split-Path $PSScriptRoot -Parent)
$pkg=Join-Path $PWD 'build\webview.zip'
New-Item -ItemType Directory -Force -Path 'build','release\ChinglishPanic\game\art' | Out-Null
if(!(Test-Path $pkg)){
 curl.exe -fLsS --max-time 150 'https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2903.40/microsoft.web.webview2.1.0.2903.40.nupkg' -o $pkg
 if($LASTEXITCODE -ne 0){throw 'NuGet failed'}
}
if([Convert]::ToBase64String([Security.Cryptography.SHA512]::Create().ComputeHash([IO.File]::ReadAllBytes($pkg))) -ne 'pDLSrpyma3xyOGXlw3Aowy7XceBdeJbukZzKLVdPCFvyfnn8PrCLylMn6c456ja0TcOOal8IdQCVONDRU2OGkw=='){throw 'SDK hash mismatch'}
if(!(Test-Path 'build\sdk\lib\net462\Microsoft.Web.WebView2.Core.dll')){
 Expand-Archive -LiteralPath $pkg -DestinationPath build\sdk -Force
}
$out=Join-Path $PWD 'release\ChinglishPanic'
Copy-Item -Path game\*.js,game\*.css,game\*.html,game\*.txt -Destination "$out\game" -Force
Copy-Item -Path game\art\*.svg -Destination "$out\game\art" -Force
Copy-Item -Path build\sdk\lib\net462\Microsoft.Web.WebView2.Core.dll,build\sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll,build\sdk\runtimes\win-x64\native\WebView2Loader.dll -Destination $out -Force
Copy-Item -LiteralPath 'build\sdk\LICENSE.txt' -Destination "$out\WebView2-LICENSE.txt" -Force
Copy-Item -LiteralPath 'build\sdk\NOTICE.txt' -Destination "$out\WebView2-NOTICE.txt" -Force
if(Test-Path 'tools\play.txt'){Copy-Item -LiteralPath 'tools\play.txt' -Destination "$out\README.txt" -Force}
$csc=Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
& $csc /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 /win32manifest:tools\studio.manifest /win32icon:tools\radio.ico "/out:$out\ChinglishPanic.exe" /reference:System.dll,System.Drawing.dll,System.Windows.Forms.dll,System.Core.dll "/reference:$out\Microsoft.Web.WebView2.Core.dll" "/reference:$out\Microsoft.Web.WebView2.WinForms.dll" tools\Studio.cs
if($LASTEXITCODE -ne 0){throw 'Compile failed'}
if($Smoke){
 $test=Start-Process -FilePath "$out\ChinglishPanic.exe" -ArgumentList '--smoke' -WindowStyle Hidden -PassThru -WorkingDirectory $out
 if(!$test.WaitForExit(25000)){
  $test.Kill()
  throw 'Native self-test timed out'
 }
 if($test.ExitCode -ne 0){
  $log=Join-Path $env:TEMP 'ChinglishPanic-Smoke.log'
  if(Test-Path $log){Get-Content -LiteralPath $log}
  throw "Native self-test exit $($test.ExitCode)"
 }
 Write-Output 'PASS Windows x64 / WebView2 / play and save'
}
Compress-Archive -LiteralPath $out -DestinationPath release\ChinglishPanic-Win64.zip -Force
Get-Item release\ChinglishPanic-Win64.zip | Select-Object FullName,Length
