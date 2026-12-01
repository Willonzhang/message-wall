const mysql = require('mysql2')
const config = require('../config/default')
const db = mysql.createConnection({
  host:config.database.HOST,
  user:config.database.USER,
  password:config.database.PASSWORD,
})
//连接指定数据库
const pool = mysql.createPool({
  host:config.database.HOST,
  user:config.database.USER,
  password:config.database.PASSWORD,
  database:config.database.WALL,
})
//直接使用pool.query
let bdbs = (sql, values) => {
  return new Promise((resolve, reject) => {
    db.query(sql, values, (err, result) => {
      if(err) {
        reject(err)
      }else {
        resolve(result)
      }
    })
  })
}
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
//创建数据库
let WALL = `create database if not exists WALL default charset utf8 collate utf8_general_ci`
let createDatabase = () => {
  return bdbs(WALL, [])
}
//创建数据表
//留言/照片
let wallm = `create table if not exists walls(
  id INT NOT NULL AUTO_INCREMENT,
  type INT NOT NULL COMMENT '类型0信息1图片',
  message VARCHAR(1000) COMMENT '留言',
  name VARCHAR(100) COMMENT '用户名',
  userId VARCHAR(100) NOT NULL COMMENT '创建者ID',
  moment VARCHAR(100) NOT NULL COMMENT '时间',
  label INT NOT NULL COMMENT '标签',
  color VARCHAR(50) COMMENT '颜色(旧数据0-5下标/新数据颜色值)',
  imgurl VARCHAR(100) COMMENT '图片路径',
  status TINYINT DEFAULT 0 COMMENT '0正常 1屏蔽',
  PRIMARY KEY (id)
);`
//留言反馈
let feedbacks = `
  create table if not exists feedbacks(
    id INT NOT NULL AUTO_INCREMENT,
    wallId INT NOT NULL COMMENT '墙留言ID',
    userId VARCHAR(100) NOT NULL COMMENT '反馈者ID',
    type INT NOT NULL COMMENT '反馈类型0喜欢1举报2撤销',
    moment VARCHAR(100) NOT NULL COMMENT '时间',
    PRIMARY KEY (id)
  );
`
//留言评论
let comments = `
create table if not exists comments(
  id INT NOT NULL AUTO_INCREMENT,
  wallId INT NOT NULL COMMENT '墙留言ID',
  userId VARCHAR(100) NOT NULL COMMENT '评论者ID',
  imgurl VARCHAR(100) COMMENT '头像路径',
  comment VARCHAR(1000) COMMENT '评论内容',
  name VARCHAR(100) COMMENT '用户名',
  moment VARCHAR(100) NOT NULL COMMENT '时间',
  status TINYINT DEFAULT 0 COMMENT '0正常 1屏蔽',
  PRIMARY KEY (id)
);`
//注册用户
let users = `
  CREATE TABLE IF NOT EXISTS users(
    id INT NOT NULL AUTO_INCREMENT,
    username VARCHAR(20) NOT NULL COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码（加密后的密文）',
    phone VARCHAR(11) COMMENT '手机号',
    moment VARCHAR(100) NOT NULL COMMENT '注册时间',
    isAdmin TINYINT DEFAULT 0 COMMENT '是否管理员',
    status TINYINT DEFAULT 0 COMMENT '0正常 1禁用',
    PRIMARY KEY (id),
    UNIQUE KEY username (username)
  );`
//敏感词
let filters = `
  create table if not exists filters(
    id INT NOT NULL AUTO_INCREMENT,
    word VARCHAR(50) NOT NULL COMMENT '敏感词',
    moment VARCHAR(100) NOT NULL COMMENT '添加时间',
    PRIMARY KEY (id),
    UNIQUE KEY word (word)
  );`
let createTable = (sql) => {
  return query(sql, []).catch(err => {
    console.error('创建表失败:', err)
    throw err
  })
}
//先创建数据库再创建表
async function create() {
  await createDatabase()
  await createTable(wallm)
  await createTable(feedbacks)
  await createTable(comments)
  await createTable(users)
  await createTable(filters)
}
exports.create = create
//新建walls
exports.insertWall = (value) => {
  let _sql = "INSERT INTO walls SET type=?, message=?, name=?, userId=?, moment=?, label=?, color=?, imgurl=?;"
  return query(_sql, value)
}
//新建反馈
exports.insertFeedback = (value) => {
  let _sql = "INSERT INTO feedbacks SET wallId=?,userId=?,type=?,moment=?;"
  return query(_sql, value)
}
//新建评论
exports.insertComment = (value) => {
  let _sql = "INSERT INTO comments SET wallId=?,userId=?,imgurl=?,moment=?,comment=?,name=?;"
  return query(_sql, value)
}
//删除墙，主表对应多条子表一起删除
exports.deleteWall = (id) => {
  let _sql = `DELETE a,b,c FROM walls a LEFT JOIN feedbacks b ON a.id=b.wallId LEFT JOIN comments c ON a.id=c.wallId WHERE a.id=?;`
  return query(_sql, [id])
}
//删除反馈
exports.deleteFeedback = (id) => {
  let _sql = `DELETE FROM feedbacks WHERE id=?;`
  return query(_sql, [id])
}
//删除评论
exports.deleteComment = (id) => {
  let _sql = `DELETE FROM comments WHERE id=?;`
  return query(_sql, [id])
}
//分页查询墙
exports.findWallPage = (page, pagesize, type, label) => {
  let _sql;
  if (label == -1) {
    _sql = `SELECT * FROM walls WHERE type=${type} AND status=0 ORDER BY id DESC LIMIT ${(page - 1) * pagesize},${pagesize};`
  } else {
    //当有标签时查阅标签
    _sql = `SELECT * FROM walls WHERE type=${type} AND status=0 AND label=${label} ORDER BY id DESC LIMIT ${(page - 1) * pagesize},${pagesize};`
  }
  return query(_sql)
}
//倒叙分页查墙的评论
exports.findCommentPage = (page, pagesize, id) => {
  let _sql = `SELECT * FROM comments WHERE wallId=${id} AND status=0 ORDER BY id DESC LIMIT ${(page - 1) * pagesize},${pagesize};`
  return query(_sql)
}
//查询各反馈总数据
exports.feedbackCount = (wid, type) => {
  let _sql = `SELECT COUNT(*) AS COUNT FROM feedbacks WHERE wallId=${wid} AND type=${type};`
  return query(_sql)
}
//查询评论总数
exports.commentCount = (wid) => {
  let _sql = `SELECT COUNT(*) AS COUNT FROM comments WHERE wallId=${wid} AND status=0;`
  return query(_sql)
}
//是否点赞
exports.likeCount = (wid, uid) => {
  let _sql = `SELECT COUNT(*) AS COUNT FROM feedbacks WHERE wallId=${wid} AND userId='${uid}' AND type=0;`
  return query(_sql)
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
//查全部敏感词
exports.findFilterWords = () => {
  return query("SELECT word FROM filters;")
}