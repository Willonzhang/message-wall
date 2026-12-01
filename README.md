# 留言墙 Message Wall

一个前后端分离的在线留言墙网站，用户可以发布留言、上传照片、点赞评论；
自带后台管理系统，支持内容审核、用户管理和敏感词拦截。

## 一、项目介绍（写给使用者）

### 这是什么？

留言墙是一个公开的留言平台。你可以把自己的心情、祝福、想说的话写成一张
彩色小卡片贴在墙上，也可以浏览其他人的留言，给他们点赞、评论。
还提供了照片墙模式，可以把图片分享给大家。

### 功能介绍

**留言墙**
- 发布留言：可选 6 种卡片颜色、选择分类标签，可以署名也可以匿名
- 浏览留言：按标签筛选，滚动到底自动加载更多
- 互动：对喜欢的留言点赞、发表评论
- 监督：对不当内容可以举报、申请撤销

**照片墙**
- 上传图片，瀑布流展示
- 点击图片放大浏览，可左右切换

**账号**
- 支持注册、登录，密码加密存储
- 不登录也能浏览，登录后才能发布和互动

**内容安全（后台管理）**
- 管理员可屏蔽/恢复/删除任意留言和评论
- 敏感词库管理：发布内容命中敏感词会被自动拦截
- 用户管理：可禁用违规账号

### 使用方式

1. 注册一个账号并登录
2. 点击右下角 "+" 按钮写留言 / 传照片
3. 点击任意卡片查看详情、点赞、评论

## 二、技术介绍（写给开发者）

### 技术栈

| 模块 | 技术 |
| --- | --- |
| 前台页面 | Vue 3 + Vue Router 4 + Vuex 4 + Axios + Less |
| 前台服务端 | Node.js + Express 5 + MySQL + Multer（图片上传） |
| 管理后台页面 | Vue 3 + Vue Router 4 + Axios + Less |
| 管理后台服务端 | Node.js + Express 5 + MySQL |
| 其他 | vue-cli 5、lottie-web（加载动画）、svg-sprite-loader（图标） |

### 项目结构

```
message-wall/
├── front/               前台
│   ├── client/          Vue3 页面（留言墙 + 照片墙）
│   └── serve/           Express 接口服务（端口 3000）
└── admin/               管理后台
    ├── client/          Vue3 管理页面（留言/评论/用户/敏感词管理）
    └── serve/           Express 接口服务（端口 3001）
```

### 本地运行

1. 启动 MySQL，修改 `front/serve/config/default.js` 和
   `admin/serve/config/default.js` 里的数据库账号密码
2. 数据库 `WALL` 和全部数据表在服务首次启动时自动创建
3. 依次启动四个服务：

```bash
# 前台服务端（3000）
cd front/serve && npm install && node index.js

# 前台页面（8080）
cd front/client && npm install && npm run serve

# 后台服务端（3001）
cd admin/serve && npm install && node index.js

# 后台页面
cd admin/client && npm install && npm run serve
```

### 说明

- 密码使用 HMAC-SHA256 加密后存储，登录时重算比对
- 发布留言时后端校验敏感词，命中则拒绝入库
- 前台开发环境通过 vue.config.js 的 proxy 代理到本地 3000 端口，
  上线时在 `front/client/src/utils/env.js` 中配置服务器地址