#!/bin/bash

#一键启动：前台前后端 + 后台前后端

#1.获取脚本所在目录
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"

#2.需要检查依赖的 4 个子项目目录
DIRS=(
  "$BASE_DIR/front/serve"
  "$BASE_DIR/front/client"
  "$BASE_DIR/admin/serve"
  "$BASE_DIR/admin/client"
)

#3.检查并安装依赖（和跨平台脚本一样的逻辑）
echo "========== 开始检查项目依赖 =========="
for dir in "${DIRS[@]}"; do
  if [ -d "$dir/node_modules" ]; then
    echo "[依赖检查] $dir 依赖已存在，跳过。"
  else
    echo "[依赖安装] $dir 缺少依赖，开始安装，请稍候..."
    (cd "$dir" && npm install --no-audit --no-fund) || {
      echo "[依赖安装] $dir 安装失败，请检查网络后重试。"
      exit 1
    }
    echo "[依赖安装] $dir 安装完成。"
  fi
done
echo "========== 依赖检查完成，开始启动服务 =========="
echo

#4.关键：脚本退出（Ctrl+C/结束）时，自动杀掉所有子进程，避免残留进程占着端口
PIDS=""
cleanup() {
  echo "正在停止所有服务..."
  [ -n "$PIDS" ] && kill $PIDS 2>/dev/null
}
trap cleanup INT TERM EXIT

#5.分别进入各目录并后台启动
(cd "$BASE_DIR/front/serve" && node index.js) &  PIDS="$PIDS $!"
(cd "$BASE_DIR/front/client" && npm run serve) &  PIDS="$PIDS $!"
(cd "$BASE_DIR/admin/serve" && node index.js) &  PIDS="$PIDS $!"
(cd "$BASE_DIR/admin/client" && npm run serve) &  PIDS="$PIDS $!"

#6.挂起等待，让脚本保持运行；一旦按 Ctrl+C，上面的 trap 会统一清理
wait