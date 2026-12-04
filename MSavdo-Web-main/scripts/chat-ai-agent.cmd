@echo off
rem Starts the M.Savdo chat agent with the local AI in this window (to watch it work).
rem For autostart with Windows use install-chat-agent.cmd instead: it needs no window and no clicks.
cd /d "%~dp0"
node chat-ai-agent.mjs %*
pause
