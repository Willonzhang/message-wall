const controler = require('../controler/dbServe')
module.exports = function(app) {
  //test
  app.get('/test', (req, res) => {
    res.type('html')
    res.render('test')
  })
  //新建wall数据
  app.post('/insertwall', (req, res) => {
    controler.insertWall(req, res)
  })
  //新建反馈
  app.post('/insertfeedback', (req, res) => {
    controler.insertFeedback(req, res)
  })
  //新建评论
  app.post('/insertcomment', (req, res) => {
    controler.insertComment(req, res)
  })
  //删除墙
  app.post('/deletewall', (req, res) => {
    controler.deleteWall(req, res)
  })
  //删除反馈
  app.post('/deletefeedback', (req, res) => {
    controler.deleteFeedback(req, res)
  })
  //删除评论
  app.post('/deletecomment', (req, res) => {
    controler.deleteComment(req, res)
  })
  //分页查询wall并获取赞、举报、撤销数据
  app.post('/findwallpage', (req, res) => {
    controler.findWallPage(req, res)
  })
  //倒叙分页查墙的评论
  app.post('/findcommentpage', (req, res) => {
    controler.findCommentPage(req, res)
  })
  //用户进入进行ip登记
  app.post('/signip', (req, res) => {
    let ip = req.ip
    res.send({
      code: 200,
      id: ip,
    })
  })
  //用户注册
  app.post('/register', (req, res) => {
    controler.register(req, res)
  })
  //用户登录
  app.post('/login', (req, res) => {
    controler.login(req, res)
  })
}