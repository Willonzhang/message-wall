const dbModel = require('../lib/db')
//引入node内置加密模块
const crypto = require('crypto')
//密码加密：HMAC-SHA256加盐，登录时用同一算法重算比对
const encrypt = (password) => {
  return crypto.createHmac('sha256', 'xinxiqiang2026').update(password).digest('hex')
}
//删除墙
exports.deleteWall = async (req, res) => {
  let data = req.body
  // if (data.imgurl) {
  //   //如果地址存在，删除对应图片
  //   Mkdir.delFiles('data/' + data.imgurl)
  // } 
  await dbModel.deleteWall(data.id).then((result) => {
    res.send({
      code: 200,
      message: '删除成功',
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//删除评论
exports.deleteComment = async (req, res) => {
  let data = req.body
  await dbModel.deleteComment(data.id).then((result) => {
    res.send({
      code: 200,
      message: '删除成功',
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//管理员登录：比前台登录多一步--校验isAdmin
exports.adminLogin = async (req, res) => {
  let data = req.body
  if (!data.username || !data.password) {
    res.send({ code: 400, message: '用户名和密码不能为空' })
    return
  }
  await dbModel.findUserByName(data.username).then((user) => {
    if (!user.length) {
      res.send({ code: 400, message: '用户名不存在' })
    } else if (user[0].password != encrypt(data.password)) {
      res.send({ code: 400, message: '密码错误' })
    } else if (!user[0].isAdmin) {
      //普通用户就算密码对也不能进后台
      res.send({ code: 400, message: '该账号不是管理员' })
    } else if (user[0].status == 1) {
      //被禁用的账号即使密码对也不许登录
      res.send({
        code: 400,
        message: '该账号已被禁用'
      })
    } else {
      res.send({
        code: 200,
        message: { id: user[0].id, username: user[0].username },
      })
    }
  })
  .catch(err => {
    res.status(500).send({ code: 500, message: err.message })
  })
}
//管理员鉴权:请求头带adminId,查库确认该用户仍是管理员
exports.adminAuth = async (req, res, next) => {
  let adminId = req.headers.adminid
  if (!adminId) {
    res.send({
      code: 401,
      message: '请先登录'
    })
    return
  }
  await dbModel.findUserById(adminId).then((user) => {
    if (user.length && user[0].isAdmin) {
      next()  //管理员，放行
    } else {
      res.send({
        code: 401,
        message: '无管理员权限'
      })
    }
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//分页查用户
exports.findUsersPage = async (req, res) => {
  let data = req.body
  await dbModel.findUsersPage(data.keyword || '', data.page || 1, data.pagesize || 10)
  .then(([list, count]) => {
    res.send({
      code: 200,
      message: { list, total: count[0].total } })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//禁用/启用用户
exports.updateUserStatus = async (req, res) => {
  let data = req.body
  //防呆：不能操作自己，把自己禁了就进不了后台了
  if (data.id == req.headers.adminid) {
    res.send({ 
      code: 400, 
      message: '不能操作当前登录的管理员自己' 
    })
    return
  }
  await dbModel.updateUserStatus(data.status, data.id).then(() => {
    res.send({ 
      code: 200, 
      message: data.status ? '已禁用' : '已启用' 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//删除用户
exports.deleteUser = async (req, res) => {
  let data = req.body
  if (data.id == req.headers.adminid) {
    res.send({ 
      code: 400, 
      message: '不能删除当前登录的管理员自己' 
    })
    return
  }
  await dbModel.deleteUser(data.id).then(() => {
    res.send({ 
      code: 200, 
      message: '删除成功' 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//新增用户（管理端）：复用注册的加密和查重逻辑
exports.insertUser = async (req, res) => {
  let data = req.body
  if (!data.username || !data.password) {
    res.send({ 
      code: 400, 
      message: '用户名和密码不能为空' 
    })
    return
  }
  await dbModel.findUserByName(data.username).then(async (user) => {
    if (user.length) {
      res.send({ 
        code: 400,
        message: '用户名已存在' 
      })
    } else {
      //密码加密入库，与注册同一套算法和盐，这样用户拿这个账号能直接登录前台
      await dbModel.insertUser([data.username, encrypt(data.password), data.phone || '', data.moment])
      res.send({ 
        code: 200, 
        message: '新增成功' 
      })
    }
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//分页查留言（type:0留言 1照片，不传查全部）
exports.findWallsPage = async (req, res) => {
  let data = req.body
  await dbModel.findWallsPage(data.status == undefined ? -1 : data.status, data.page || 1, data.pagesize || 10, data.type == undefined ? -1 : data.type)
  .then(([list, count]) => {
    res.send({ 
      code: 200, 
      message: { list, total: count[0].total } 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//屏蔽/恢复留言
exports.updateWallStatus = async (req, res) => {
  let data = req.body
  await dbModel.updateWallStatus(data.status, data.id).then(() => {
    res.send({ 
      code: 200, 
      message: data.status ? '已屏蔽' : '已恢复' 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//留言详情
exports.findWallDetail = async (req, res) => {
  let data = req.body
  await dbModel.findWallDetail(data.id).then(([wall, comments]) => {
    res.send({ 
      code: 200, 
      message: { wall: wall[0], comments } 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//分页查评论
exports.findCommentPage = async (req, res) => {
  let data = req.body
  await dbModel.findCommentsPage(data.status == undefined ? -1 : data.status, data.page || 1, data.pagesize || 10)
  .then(([list, count]) => {
    res.send({ 
      code: 200, 
      message: { 
        list, 
        total: count[0].total 
      } 
    })
  })
  .catch(err => {
    res.status(500).send({ 
      code: 500, 
      message: err.message 
    })
  })
}
//评论/恢复评论
exports.updateCommentStatus = async (req, res) => {
  let data = req.body
  await dbModel.updateCommentStatus(data.status, data.id).then(() => {
    res.send({
      code: 200,
      message: data.status ? '已屏蔽' : '已恢复'
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//敏感词列表
exports.findFilters = async (req, res) => {
  let data = req.body
  await dbModel.findFilters(data.page || 1, data.pagesize || 10).then(([list, count]) => {
    res.send({
      code: 200,
      message: {
        list,
        total: count[0].total
      }
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//新增敏感词
exports.insertFilter = async (req, res) => {
  let data = req.body
  if (!data.word) {
    res.send({
      code: 400,
      message: '敏感词不能为空'
    })
    return
  }
  await dbModel.insertFilter([data.word, data.moment]).then(() => {
    res.send({
      code: 200,
      message: '添加成功'
    })
  })
  .catch(err => {
    if (err.code == 'ER_DUP_ENTRY') {
      res.send({
        code: 400,
        message: '该敏感词已存在'
      })
    } else {
      res.status(500).send({
        code: 500,
        message: err.message
      })
    }
  })
}
//删除敏感词
exports.deleteFilter = async (req, res) => {
  let data = req.body
  await dbModel.deleteFilter(data.id).then(() => {
    res.send({
      code: 200,
      message: '删除成功'
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//用户反馈列表
exports.findFeedbacksPage = async (req, res) => {
  let data = req.body
  await dbModel.findFeedbacksPage(data.type == undefined ? -1 : data.type, data.page || 1, data.pagesize || 10)
  .then(([list, count]) => {
    res.send({
      code: 200,
      message: {
        list,
        total: count[0].total
      }
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}
//删除反馈
exports.deleteFeedback = async (req, res) => {
  let data = req.body
  await dbModel.deleteFeedback(data.id).then(() => {
    res.send({
      code: 200,
      message: '删除成功'
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message
    })
  })
}