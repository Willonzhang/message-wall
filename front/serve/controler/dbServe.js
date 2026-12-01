const dbModel = require('../lib/db')
//引入node内置加密模块
const crypto = require('crypto')
//密码加密：HMAC-SHA256加盐，登录时用同一算法重算比对
const encrypt = (password) => {
  return crypto.createHmac('sha256', 'xinxiqiang2026').update(password).digest('hex')
}
//新建walls
exports.insertWall = async (req, res) => {
  let data = req.body
  //先查敏感词，命中任何一个词都拒绝发布
  await dbModel.findFilterWords().then(async (words) => {
    if (words.length && data.message && words.some(w => data.message.includes(w.word))) {
      res.send({
        code: 400,
        message: '留言包含敏感词，请修改后发布'
      })
      return
    }
    await dbModel.insertWall([data.type, data.message, data.name, data.userId, data.moment, data.label, data.color, data.imgurl])
      .then(result => {
        res.send({
          code: 200,
          message: result,
        })
      })
    })
      .catch(err => {
        res.status(500).send({
          code: 500,
          message: err.message,
        })
      })
    }
//新建反馈
exports.insertFeedback = async (req, res) => {
  let data = req.body
  await dbModel.insertFeedback([data.wallId, data.userId, data.type, data.moment]).then(result => {
    res.send({
      code: 200,
      message: result,
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//新建评论
exports.insertComment = async (req, res) => {
  let data = req.body
  await dbModel.insertComment([data.wallId, data.userId, data.imgurl, data.moment, data.comment, data.name]).then(result => {
    res.send({
      code: 200,
      message: result,
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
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
      message: result,
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//删除反馈
exports.deleteFeedback = async (req, res) => {
  let data = req.body
  await dbModel.deleteFeedback(data.id).then((result) => {
    res.send({
      code: 200,
      message: result,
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
      message: result,
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//分页查询wall并获取赞、举报、撤销数据
exports.findWallPage = async (req, res) => {
  let data = req.body || {}
  //参数加固：非法的 page/pagesize 兜底成默认值，防止 NaN/负数/超大值进SQL
  //parseInt(undefined)=NaN，NaN参与任何比较都是false，所以 !(page>0) 一招兜住所有非法值
  let page = parseInt(data.page)
  if (!(page > 0)) page = 1
  let pagesize = parseInt(data.pagesize)
  if (!(pagesize > 0)) pagesize = 8
  if (pagesize > 50) pagesize = 50
  let type = parseInt(data.type)
  if (!(type >= 0)) type = 0
  let label = parseInt(data.label)
  if (isNaN(label)) label = -1
  await dbModel.findWallPage(page, pagesize, type, label).then(async result => {
    for (let i = 0; i < result.length; i++) {
      //查看相应wall的赞、举报、撤销数据
      //喜欢
      result[i].like = (await dbModel.feedbackCount(result[i].id, 0))[0].COUNT
      //举报
      result[i].report = (await dbModel.feedbackCount(result[i].id, 1))[0].COUNT
      //要求撤销
      result[i].revoke = (await dbModel.feedbackCount(result[i].id, 2))[0].COUNT
      //是否点赞
      result[i].islike = (await dbModel.likeCount(result[i].id, data.userId))[0].COUNT
      //评论数
      result[i].comcount = (await dbModel.commentCount(result[i].id, 0))[0].COUNT
    }
    res.send({
      code: 200,
      message: result,
    })
  })
  .catch(err => {
    //错误详情只进服务器日志，不给用户看（防止SQL结构等细节泄漏给外人）
    console.error('[findWallPage]', err.message)
    res.status(500).send({
      code: 500,
      message: '查询失败，请稍后重试',
    })
  })
}
//倒叙分页查墙的评论
exports.findCommentPage = async (req, res) => {
  let data = req.body
  await dbModel.findCommentPage(data.page, data.pagesize, data.id).then(result => {
    res.send({
      code: 200,
      message: result,
    })
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//注册
exports.register = async (req, res) => {
  let data = req.body
  //参数非空校验
  if (!data.username || !data.password) {
    res.send({
      code: 400,
      message: '用户名和密码不能为空',
    })
    return
  }
  await dbModel.findUserByName(data.username).then(async (user) => {
    if (user.length) {
      res.send({
        code: 400,
        message: '用户名已存在，请直接登录',
      })
    } else {
      //密码加密后入库
      await dbModel.insertUser([data.username, encrypt(data.password), data.phone, data.moment])
      res.send({
        code: 200,
        message: '注册成功',
      })
    }
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}
//登录
exports.login = async (req, res) => {
  let data = req.body
  //参数非空校验
  if (!data.username || !data.password) {
    res.send({
      code: 400,
      message: '用户名和密码不能为空',
    })
    return
  }
  await dbModel.findUserByName(data.username).then((user) => {
    if (!user.length) {
      res.send({
        code: 400,
        message: '用户名不存在，请先注册',
      })
    } else if (user[0].password != encrypt(data.password)) {
      res.send({
        code: 400,
        message: '密码错误',
      })
    } else if (user[0].status == 1) {
      //被禁用的账号即使密码对也不许登录
      res.send({
        code: 400,
        message: '该账号已被禁用'
      })
    } else {
      //登陆成功，只返回需要的信息，不带密码
      res.send({
        code: 200,
        message: {
          id: user[0].id,
          username: user[0].username,
        },
      })
    }
  })
  .catch(err => {
    res.status(500).send({
      code: 500,
      message: err.message,
    })
  })
}