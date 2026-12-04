@echo off
rem Installs autostart of the M.Savdo chat AI agent. Copy the agent key in the admin first (Чаты → Настройки ИИ → Скопировать ключ).
rem Remove autostart: install-chat-agent.cmd -Uninstall
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-chat-agent.ps1" %*
pause
