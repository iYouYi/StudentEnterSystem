@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ============================================
echo         新生入学引导系统 - 一键启动
echo ============================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo [错误] 未检测到 npm，请先安装 Node.js ^(>=20^)。
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/4] 首次运行，正在安装依赖...
  call npm install
  if errorlevel 1 goto :error
) else (
  echo [1/4] 依赖已存在，跳过安装
)

echo.
echo [2/4] 执行数据库迁移...
call npm run db:migrate
if errorlevel 1 goto :error

echo.
echo [3/4] 重置演示数据...
call npm run db:seed -- --reset
if errorlevel 1 goto :error

echo.
echo [4/4] 启动开发服务器：http://localhost:3010
echo       管理端口令：2468    按 Ctrl+C 停止服务
echo       （浏览器将在约 6 秒后自动打开）
rem 延迟 6 秒后自动打开浏览器，等待服务就绪
start "" powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 6; Start-Process 'http://localhost:3010'"
call npm run dev
goto :eof

:error
echo.
echo [错误] 启动过程中出现问题，请查看上方日志。
pause
exit /b 1