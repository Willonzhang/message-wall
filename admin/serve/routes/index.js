const controler = require('../controler/dbServe')
module.exports = function(app) {
  //管理员登录
  app.post('/admin/login', (req, res) => {
    controler.adminLogin(req, res)
  })
  //以下/admin数据接口都要过鉴权中间件
  app.post('/admin/users/list', controler.adminAuth, (req, res) => {
    controler.findUsersPage(req, res)
  })
  //禁用/启用用户
  app.post('/admin/users/status', controler.adminAuth, (req, res) => {
    controler.updateUserStatus(req, res)
  })
  app.post('/admin/users/delete', controler.adminAuth, (req, res) => {
    controler.deleteUser(req, res)
  })
  app.post('/admin/users/insert', controler.adminAuth, (req, res) => {
    controler.insertUser(req, res)
  })
  //留言管理
  app.post('/admin/walls/list', controler.adminAuth, (req, res) => {
    controler.findWallsPage(req, res)
  })
  app.post('/admin/walls/status', controler.adminAuth, (req, res) => {
    controler.updateWallStatus(req, res)
  })
  app.post('/admin/walls/detail', controler.adminAuth, (req, res) => {
    controler.findWallDetail(req, res)
  })
  app.post('/admin/walls/delete', controler.adminAuth, (req, res) => {
    controler.deleteWall(req, res)
  })
  //评论管理
  app.post('/admin/comments/list', controler.adminAuth, (req, res) => {
    controler.findCommentPage(req, res)
  })
  app.post('/admin/comments/status', controler.adminAuth, (req, res) => {
    controler.updateCommentStatus(req, res)
  })
  app.post('/admin/comments/delete', controler.adminAuth, (req, res) => {
    controler.deleteComment(req, res)
  })
  //敏感词管理
  app.post('/admin/filters/list', controler.adminAuth, (req, res) => {
    controler.findFilters(req, res)
  })
  app.post('/admin/filters/insert', controler.adminAuth, (req, res) => {
    controler.insertFilter(req, res)
  })
  app.post('/admin/filters/delete', controler.adminAuth, (req, res) => {
    controler.deleteFilter(req, res)
  })
  //用户反馈
  app.post('/admin/feedbacks/list', controler.adminAuth, (req, res) => {
    controler.findFeedbacksPage(req, res)
  })
  app.post('/admin/feedbacks/delete', controler.adminAuth, (req, res) => {
    controler.deleteFeedback(req, res)
  })
}
