---

## English

Message Wall is a public message-wall site with separate front-end and back-end projects. Visitors post notes, upload photos, like and comment; there is also an admin panel for moderation, user management and sensitive-word filtering.

### Overview

The wall is open to everyone. Write something on a colored card and pin it up, or just browse, like and comment on other people's cards. If you'd rather not write, switch to the photo wall and share pictures.

On the message wall, pick one of 5 preset card colors or choose your own, add a category tag, and sign it or leave the name blank to post as "Anonymous". Notes are capped at 96 characters. Filter by tag; scrolling to the bottom loads the next page. Click any card to open it, like it or comment. Report a card you find inappropriate, or ask for it to be taken down if it's about you.

The photo wall shows uploaded images in a masonry layout. Click one to view it full size and move left or right. It uses its own set of tags.

Accounts are optional. You can register and log in, with passwords stored encrypted, but guests can post notes, upload photos, like and comment just the same.

In the admin panel, admins can hide, restore or delete any note or comment. Hiding keeps the data and only takes it off the public wall; deleting removes the note along with its comments and likes. The sensitive-word list is maintained here, and a note that matches any word on it is rejected at posting time. Accounts can be disabled, and a disabled account can't log in even with the right password.

To get going: click "+" at the bottom right to write a note or upload a photo, then click any card to open it, like or comment.

### Technical details

| Part | Stack |
| --- | --- |
| Front-end client | Vue 3, Vue Router 4, Pinia, Axios, Less |
| Front-end server | Node.js, Express 5, MySQL, Multer (image upload) |
| Admin client | Vue 3, Vue Router 4, Axios, Less |
| Admin server | Node.js, Express 5, MySQL |
| Build and misc | Vite, lottie-web (loading animation), vite-plugin-svg-icons (icons) |

The site and the admin panel are two independent Vue 3 + Express projects that share no code, only the same `WALL` database. Under `front/`, `client` is the site (dev port 8080) and `serve` its API (3000); under `admin/`, `client` is the panel (8081) and `serve` its API (3001).

Start MySQL, then set your database user and password in `front/serve/config/default.js` and `admin/serve/config/default.js`. You don't need to create the schema by hand: the front-end server creates the `WALL` database and its five tables (walls, feedbacks, comments, users, filters) when it starts. The admin server only connects, so start the front-end server first.

Four services, one terminal each:

```bash
# Front-end server (3000)
cd front/serve && npm install && node index.js

# Front-end client (8080)
cd front/client && npm install && npm run serve

# Admin server (3001)
cd admin/serve && npm install && node index.js

# Admin client (8081)
cd admin/client && npm install && npm run serve
```

No API address to configure in development: the proxy in `front/client/vite.config.js` forwards requests from port 8080 to 3000. For a production build, edit `front/client/src/utils/env.js`; the production `baseUrl` defaults to `/front-api`.

Passwords are stored as HMAC-SHA256 hashes, never in plain text, and the hash is recomputed on login and compared. Sensitive-word checking happens on the server: when a note is posted, the whole word list is loaded and matched against the text, and any hit is rejected.


# 留言墙 Message Wall

前后端分离的在线留言墙：发留言、传照片、点赞评论；另外带一套管理后台，负责内容审核、用户管理和敏感词拦截。

## 项目介绍

墙是公开的，谁都能看。想说点什么，就写成一张彩色小卡片贴上去；也可以只看别人的，点赞、评论。不想写字，还有照片墙模式，把图片分享给大家。

**留言墙**

写一张卡片：5 种预设底色，不够用可以自己取色；再挑一个分类标签（留言、目标、理想、秘密、无题……）。署名留空就显示“匿名”，正文最多 96 字。

看的时候按标签筛，滚到底自动加载下一页。别人的卡片点进去是详情，可以点赞、评论。觉得内容不当可以举报；如果写的是你本人，可以申请撤销。

**照片墙**

上传图片，瀑布流排布。点开看大图，左右切换。标签是另一套：我、ta、喜欢的、母校、大海。

**账号**

可以注册、登录，密码加密后存库。不登录也行，游客照样能发留言、传照片、点赞、评论。

**后台管理**

管理员可以屏蔽、恢复、删除任意留言和评论。屏蔽只是前台不显示，数据还在；删除会把留言连同它下面的评论、点赞记录一起清掉。

敏感词库在后台维护，发留言时后端拿内容过一遍词库，命中就不入库。

违规账号可以禁用，禁用后密码对了也登不上。

### 怎么用

1. 注册、登录（可选，不注册也能直接用）。
2. 点右下角的 "+"，写留言或传照片。
3. 点任意卡片进详情，点赞、评论。

## 技术介绍

### 技术栈

| 模块 | 技术 |
| --- | --- |
| 前台页面 | Vue 3、Vue Router 4、Pinia、Axios、Less |
| 前台服务端 | Node.js、Express 5、MySQL、Multer（图片上传） |
| 管理后台页面 | Vue 3、Vue Router 4、Axios、Less |
| 管理后台服务端 | Node.js、Express 5、MySQL |
| 构建与其他 | Vite、lottie-web（加载动画）、vite-plugin-svg-icons（图标） |

前台和后台是两个独立的 Vue 3 + Express 工程，代码不共享，只共用同一个 `WALL` 库。

### 项目结构

```
message-wall/
├── front/               前台
│   ├── client/          Vue 3 页面：留言墙、照片墙（开发端口 8080）
│   └── serve/           Express 接口服务（端口 3000）
└── admin/               管理后台
    ├── client/          Vue 3 管理页面：用户、留言、评论、照片、敏感词、反馈（开发端口 8081）
    └── serve/           Express 接口服务（端口 3001）
```

### 本地运行

先起 MySQL，把 `front/serve/config/default.js` 和 `admin/serve/config/default.js` 里的数据库账号、密码改成你自己的。

库和表都不用手动建。前台服务端启动时会自动创建 `WALL` 和里面的五张表（walls、feedbacks、comments、users、filters）；后台服务端只连库不建库，所以先起前台的。

四个服务各开一个终端：

```bash
# 前台服务端（3000）
cd front/serve && npm install && node index.js

# 前台页面（8080）
cd front/client && npm install && npm run serve

# 后台服务端（3001）
cd admin/serve && npm install && node index.js

# 后台页面（8081）
cd admin/client && npm install && npm run serve
```

开发时不用配接口地址。前台页面跑在 8080，接口请求由 `front/client/vite.config.js` 里的 proxy 转到本地 3000。上线打包时改 `front/client/src/utils/env.js`，生产分支的 `baseUrl` 默认是 `/front-api`。

### 密码与敏感词

密码用 HMAC-SHA256 加密后入库，库里不存明文；登录时把输入重算一遍比对。

敏感词校验在后端。发布留言时先把整张词库读出来逐个匹配，命中任何一个就直接拒绝，不入库。

