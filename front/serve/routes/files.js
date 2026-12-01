//引入上传插件
let multer = require('multer')
const path = require('path')
const fs = require('fs')
const dir = path.join(__dirname, '../data/photo')
fs.mkdirSync(dir, { recursive: true })
//生成随机数
function random(MIN, MAX) {
  return Math.floor(Math.random() * (MAX - MIN)) + MIN
}
const storage = multer.diskStorage({
  //保存路径
  destination: function (req, file, cb) {
    cb(null, dir)
  },
  //保存在destination中的文件名
  filename: function (req, file, cb) {
    //正则匹配后缀名
    let type = file.originalname.replace(/.+\./,".")
    cb(null, Date.now() + random(1, 1000) + type)
  }
})
const upload = multer({ storage: storage })
module.exports = function(app) {
  app.post('/profile', upload.single('file'), function (req, res, next) {
    // req.file 是 `avatar` 文件的信息
    // req.body 具有文本域数据，如果存在的话
    let name = req.file.filename
    let imgurl = '/photo/' + name
    res.send(imgurl)
  })
}