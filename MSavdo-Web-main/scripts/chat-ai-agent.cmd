@echo off
rem Starts the M.Savdo chat agent with the local AI. Put the agent key into chat-agent-token.txt next to this file.
rem To start it with Windows: Win+R, shell:startup, and put a shortcut to this file there.
cd /d "%~dp0"
set /p CHAT_AGENT_TOKEN=<chat-agent-token.txt
:loop
node chat-ai-agent.mjs
timeout /t 10 /nobreak >nul
goto loop
