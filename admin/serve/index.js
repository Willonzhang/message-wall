const express = require('express')
var config = require('./config/default')
const app = express()
//设置允许跨域（admin前端8081跨域访问3001）
app.use(function(req, res, next) {
  res.header("Access-Control-Allow-Origin", "*")
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, adminId")
  res.header("Access-Control-Allow-Credentials", true)
  res.header("Access-Control-Allow-Methods", "PUT, POST, GET, DELETE, OPTIONS")
  if (req.method == 'OPTIONS') {
    res.sendStatus(200)
  } else {
    next()
  }
})
//解析前端数据
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
//引入路由
require('./routes/index')(app)
//未知接口统一返回JSON格式的404（必须放在所有路由之后，否则会把正常路由拦截掉）
app.use(function(req, res) {
  res.status(404).send({ code: 404, message: '接口不存在: ' + req.path })
})
//全局错误兜底中间件：Express靠"四个参数"识别它是错误处理器
app.use(function(err, req, res, next) {
  console.error('[server-error]', err)
  res.status(500).send({ code: 500, message: '服务器繁忙，请稍后重试' })
})
//只监听127.0.0.1：后端只接受本机(Nginx)的请求，公网/局域网都连不上，公网入口统一走Nginx的80端口
app.listen(config.port, '127.0.0.1', () => {
  console.log(`admin后端启动了端口${config.port}(仅本机可访问)`)
})