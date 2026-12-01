#!/bin/bash
#一键部署脚本：build -> 验证 -> 上传 -> 重启
set -e #任何一步失败立即停止：防止build失败还把旧产物传上去
#脚本所在目录（自动获取，作为下面路径的基准，不写死本机用户名和绝对路径）
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"
#========== 每个项目只改这三行（变与不变分离）=====
#SERVER：上线时把占位文字换成 root@你的服务器IP，真实地址不要提交进仓库
SERVER="root@Your server IP（你的服务器IP）"
#LOCAL_DIST：front/client 的构建产物 = 脚本所在目录/front/client/dist（相对路径）
LOCAL_DIST="$BASE_DIR/front/client/dist"
REMOTE_DIST=/var/www/message-wall/front/client/dist

echo "[1/4] 打包前端..."
cd $(dirname $LOCAL_DIST) && npm run build

echo "[2/4] 验证产物..."
grep -rl "front-api" $LOCAL_DIST/js/ > /dev/null || { echo "产物里没有front-api,疑似白改，中止！"; exit 1;}

echo "[3/4] 上传..."
scp -r $LOCAL_DIST/* "$SERVER:$REMOTE_DIST/"

echo "[4/4] 完成！记得无痕窗口验证"