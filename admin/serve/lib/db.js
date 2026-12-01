const mysql = require('mysql2')
const config = require('../config/default')
//连接指定数据库
const pool = mysql.createPool({
  host:config.database.HOST,
  user:config.database.USER,
  password:config.database.PASSWORD,
  database:config.database.WALL,
})
//通过pool.getConnection获取链接
let query = (sql, values) => {
  return new Promise((resolve, reject) => {
    pool.getConnection((err, connection) => {
      if(err) {
        reject(err)
      }else {
        connection.query(sql, values, (err, rows) => {
          if(err) {
            reject(err)
          }else {
            resolve(rows)
          }
          connection.release()//释放该链接，把链接放回池里供其他人使用
        })
      }
    })
  })
}
//删除墙，主表对应多条子表一起删除
exports.deleteWall = (id) => {
  let _sql = `DELETE a,b,c FROM walls a LEFT JOIN feedbacks b ON a.id=b.wallId LEFT JOIN comments c ON a.id=c.wallId WHERE a.id=?;`
  return query(_sql, [id])
}
//删除评论
exports.deleteComment = (id) => {
  let _sql = `DELETE FROM comments WHERE id=?;`
  return query(_sql, [id])
}
//新建用户
exports.insertUser = (value) => {
  let _sql = "INSERT INTO users SET username=?, password=?, phone=?, moment=?;"
  return query(_sql, value)
}
//通过用户名查用户
exports.findUserByName = (username) => {
  let _sql = "SELECT * FROM users WHERE username=?;"
  return query(_sql, [username])
}
//通过id查用户
exports.findUserById = (id) => {
  let _sql = "SELECT id, username, isAdmin FROM users WHERE id=?;"
  return query(_sql, [id])
}
//分页查用户:keyword模糊搜用户名,返回[列表, 总数]
exports.findUsersPage = (keyword, page, pagesize) => {
  //关键字为空时like为%%,等于匹配全部,sql结构保持统一
  let like = `%${keyword || ''}%`
  let offset = (page - 1) * pagesize
  let list = "SELECT id, username, phone, moment, isAdmin, status FROM users WHERE username LIKE ? ORDER BY id ASC LIMIT ?, ?;"
  let count = "SELECT COUNT(*) AS total FROM users WHERE username LIKE ?;"
  return Promise.all([query(list, [like, offset, pagesize]), query(count, [like])]) 
}
//禁用/启用用户
exports.updateUserStatus = (status, id) => {
  let _sql = "UPDATE users SET status=? WHERE id=?;"
  return query(_sql, [status, id])
}
//删除用户：连同他的墙、评论、反馈一起删
exports.deleteUser = async (id) => {
  //userId 列是 VARCHAR 且混存游客 ip（如'::1'），参数必须转字符串做纯字符串比较，
  //否则 MySQL 把 ip 隐式转数字会报 ER_TRUNCATED_WRONG_VALUE
  let uid = String(id)
  //先删除用户的墙、评论、反馈
  await query("DELETE FROM comments WHERE wallId IN (SELECT id FROM walls WHERE userId=?);", [uid])
  await query("DELETE FROM feedbacks WHERE wallId IN (SELECT id FROM walls WHERE userId=?);", [uid])
  //删他的评论和反馈
  await query("DELETE FROM comments WHERE userId=?;", [uid])
  await query("DELETE FROM feedbacks WHERE userId=?;", [uid])
  //删他的墙
  await query("DELETE FROM walls WHERE userId=?;", [uid])
  //最后删本体
  await query("DELETE FROM users WHERE id=?;", [id])
}
//分页查留言：status为-1查全部；type为-1不筛类型(0留言 1照片)；子查询顺带算出点赞数和评论数
exports.findWallsPage = (status, page, pagesize, type) => {
  let offset = (page - 1) * pagesize
  //条件全部走?预编译参数，拼接的只能是固定字符串
  let conds = []
  let args = []
  if (status != -1) { conds.push('a.status=?'); args.push(status) }
  if (type != -1) { conds.push('a.type=?'); args.push(type) }
  let where = conds.length ? 'WHERE ' + conds.join(' AND ') : ''
  let list = `SELECT a.id, a.type, a.message, a.name, a.moment, a.status, a.imgurl,
    (SELECT COUNT(*) FROM feedbacks f WHERE f.wallId=a.id AND f.type=0) AS likes,
    (SELECT COUNT(*) FROM comments c WHERE c.wallId=a.id) AS comcount
    FROM walls a ${where} ORDER BY a.id ASC LIMIT ?, ?;`
  let count = `SELECT COUNT(*) AS total FROM walls a ${where};`
  return Promise.all([
    query(list, [...args, offset, pagesize]),
    query(count, args),
  ])
}
//屏蔽/恢复留言
exports.updateWallStatus = (status, id) => {
  return query("UPDATE walls SET status=? WHERE id=?;", [status, id])
}
//留言详情：留言本体 + 它的评论列表
exports.findWallDetail = (id) => {
  let wall = query("SELECT * FROM walls WHERE id=?;", [id])
  let comments = query("SELECT * FROM comments WHERE wallId=? ORDER BY id ASC;", [id])
  return Promise.all([wall, comments])
}
//分页查评论：status为-1查全部
exports.findCommentsPage = (status, page, pagesize) => {
  let offset = (page - 1) * pagesize
  let where = status == -1 ? '' : 'WHERE a.status=?'
  let list = `SELECT a.id, a.comment, a.name, a.moment, a.status, a.wallId, w.message AS wallMessage FROM comments a LEFT JOIN walls w ON a.wallId=w.id ${where} ORDER BY a.id ASC LIMIT ?, ?;`
  let count = `SELECT COUNT(*) AS total FROM comments a ${where};`
  let args = status == -1 ? [] : [status]
  return Promise.all([
    query(list, [...args, offset, pagesize]),
    query(count, args),
  ])
}
//屏蔽/恢复评论
exports.updateCommentStatus = (status, id) => {
  return query("UPDATE comments SET status=? WHERE id=?;", [status, id])
}
//查敏感词列表
exports.findFilters = (page, pagesize) => {
  let offset = (page - 1) * pagesize
  let list = "SELECT * FROM filters ORDER BY id ASC LIMIT ?, ?;"
  let count = "SELECT COUNT(*) AS total FROM filters;"
  return Promise.all([query(list, [offset, pagesize]), query(count)])
}
//新增敏感词
exports.insertFilter = (value) => {
  return query("INSERT INTO filters SET word=?, moment=?;", value)
}
//删除敏感词
exports.deleteFilter = (id) => {
  return query("DELETE FROM filters WHERE id=?;", [id])
}
//分页查用户反馈（type：1举报 2申请撤销，-1为全部）
exports.findFeedbacksPage = (type, page, pagesize) => {
  let where = type == -1 ? '' : `WHERE a.type=${type}`
  let list = `SELECT a.id, a.type, a.moment, a.userId, w.id AS wallId, w.message AS wallMessage, w.name AS wallName, w.status AS wallStatus FROM feedbacks a LEFT JOIN walls w ON a.wallId=w.id ${where} ORDER BY a.id DESC LIMIT ?, ?;`
  let count = `SELECT COUNT(*) AS total FROM feedbacks a ${where};`
  return Promise.all([query(list, [(page - 1) * pagesize, pagesize]), query(count)])
}
//删除反馈
exports.deleteFeedback = (id) => {
  return query("DELETE FROM feedbacks WHERE id=?;", [id])
}