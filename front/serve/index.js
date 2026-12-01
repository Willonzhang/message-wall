const express = require('express')
const path = require('path')
//解析html
var ejs = require('ejs')
var config = require('./config/default')
const { log } = require('console')
const app = express()
//获取静态路径
// app.use(express.static(path.join(__dirname, '/views')))
app.use('/photo',express.static(path.join(__dirname, '/data/photo'))) 
//设置允许跨域访问该服务
app.use(function(req, res, next) {
  //允许访问ip * 所有
  res.header("Access-Control-Allow-Origin", "*")
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept")
  res.header("Access-Control-Allow-Credentials", true)
  res.header("Access-Control-Allow-Methods", "PUT, POST, GET, DELETE, OPTIONS")
  res.header("X-Powered-By", '3.2.1')
  res.header("Content-Type", "application/json;charset=utf-8")
  if(req.method == 'OPTIONS') {
    //让options请求快速返回
    res.sendStatus(200)
  }else {
    next()
  }
})
//加入html试图
app.set('views', path.join(__dirname, '/views'))
app.engine('html', ejs.__express)
app.set('view engine', 'html')
//解析前端数据
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
//引入路由
require('./routes/index')(app)
require('./routes/files')(app)
//未知接口统一返回JSON格式的404（必须放在所有路由之后，否则会把正常路由拦截掉）
app.use(function(req, res) {
  res.status(404).send({ code: 404, message: '接口不存在: ' + req.path })
})
//全局错误兜底中间件：Express靠"四个参数"识别它是错误处理器
//任何路由里未捕获的异常都会掉进这里，返回500而不是让请求悬死或进程崩掉
app.use(function(err, req, res, next) {
  console.error('[server-error]', err)
  res.status(500).send({ code: 500, message: '服务器繁忙，请稍后重试' })
})
const db = require('./lib/db')
db.create().then(() => {
  //只监听127.0.0.1：后端只接受本机(Nginx)的请求，公网/局域网都连不上，公网入口统一走Nginx的80端口
  app.listen(config.port, '127.0.0.1', () => {
  console.log(`我启动了端口${config.port}(仅本机可访问)`)
  })
})