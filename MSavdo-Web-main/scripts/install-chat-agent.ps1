# Installs the M.Savdo chat AI agent so it starts by itself when you sign in to Windows (no window, no clicks).
# Run once (or again with a new key):  scripts\install-chat-agent.cmd
#   - the agent key is taken from -Token, from the clipboard (copy it in the admin: Чаты → Настройки ИИ → Скопировать ключ),
#     or from the existing scripts\chat-agent-token.txt; otherwise you are asked to paste it;
#   - a scheduled task "MSavdo Chat AI" starts the agent at sign-in and every 30 minutes restarts it if it stopped;
#   - the agent starts Ollama itself when it is not running. Log: scripts\chat-agent.log.
# Remove:  scripts\install-chat-agent.cmd -Uninstall
param(
  [string]$Token = '',
  [switch]$Uninstall,
  [switch]$NoStart
)
$ErrorActionPreference = 'Stop'
$taskName = 'MSavdo Chat AI'
$dir = $PSScriptRoot
$agent = Join-Path $dir 'chat-ai-agent.mjs'
$tokenFile = Join-Path $dir 'chat-agent-token.txt'
$tokenPattern = '^[A-Za-z0-9_-]{24,80}$'

function Stop-Agent {
  Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" -ErrorAction SilentlyContinue |
    Where-Object { $_.CommandLine -like '*chat-ai-agent.mjs*' } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

if ($Uninstall) {
  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
  Stop-Agent
  Write-Host 'Автозапуск ИИ-агента удалён.'
  exit 0
}

if (-not (Test-Path $agent)) { throw "Не найден $agent" }
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) { throw 'Не найден Node.js. Установите его с https://nodejs.org и запустите установку снова.' }

# --- the agent key ---
$Token = $Token.Trim()
if (-not $Token) {
  try { $clip = (Get-Clipboard -Raw -ErrorAction Stop); if ($clip) { $clip = $clip.Trim() } } catch { $clip = '' }
  if ($clip -match $tokenPattern) { $Token = $clip; Write-Host 'Ключ агента взят из буфера обмена.' }
}
$saved = ''
if (Test-Path $tokenFile) { $saved = ([string](Get-Content $tokenFile -Raw)).Trim() }
if (-not $Token -and $saved -match $tokenPattern) {
  Write-Host 'Ключ агента уже сохранён.'
}
elseif (-not $Token -and [Console]::IsInputRedirected) {
  Write-Host 'Ключа нет: агент будет ждать файл scripts\chat-agent-token.txt (запустите установку снова, скопировав ключ).'
}
elseif (-not $Token) {
  $Token = ([string](Read-Host 'Вставьте ключ агента (админка: Чаты → Настройки ИИ → Скопировать ключ), или Enter — позже')).Trim()
}
if ($Token) {
  if ($Token -notmatch $tokenPattern) { throw 'Это не похоже на ключ агента. Скопируйте его кнопкой «Скопировать ключ» в админке.' }
  [IO.File]::WriteAllText($tokenFile, $Token, (New-Object Text.UTF8Encoding $false))
  Write-Host "Ключ сохранён в $tokenFile"
}

# --- the scheduled task: at sign-in, plus a 30-minute watchdog (a running agent is left alone) ---
$command = "& '$($node.Replace("'", "''"))' '$($agent.Replace("'", "''"))'"
$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -Command `"$command`"" `
  -WorkingDirectory $dir
$atLogon = New-ScheduledTaskTrigger -AtLogOn -User "$env:USERDOMAIN\$env:USERNAME"
$atLogon.Delay = 'PT30S'
$watchdog = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30)
$settings = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable `
  -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -RestartCount 99 -RestartInterval (New-TimeSpan -Minutes 1)
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger @($atLogon, $watchdog) -Settings $settings -Principal $principal `
  -Description 'M.Savdo: локальный ИИ отвечает покупателям в чате сайта и постоянно обучается, пока нет клиентов.' -Force | Out-Null
Write-Host "Автозапуск установлен: задача «$taskName»."

# Old startup-folder shortcut (the previous manual way) would start a second copy: remove it.
$startup = [Environment]::GetFolderPath('Startup')
Get-ChildItem $startup -Filter '*chat-ai-agent*' -ErrorAction SilentlyContinue | Remove-Item -Force -ErrorAction SilentlyContinue

if (-not $NoStart) {
  Stop-Agent
  Start-ScheduledTask -TaskName $taskName
  Write-Host 'Агент запущен. Журнал: scripts\chat-agent.log'
}
