// server/app.js - 后端主文件
const express = require('express')
const cors = require('cors')
const bodyParser = require('body-parser')
const multer = require('multer')
const path = require('path')

const app = express()

// 中间件
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use('/uploads', express.static('uploads'))

// 文件上传配置
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/')
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname)
  }
})
const upload = multer({ storage })

// 路由
app.use('/api/weather', require('./routes/weather'))
app.use('/api/outfit', require('./routes/outfit'))
app.use('/api/style', require('./routes/style'))
app.use('/api/avatar', require('./routes/avatar'))
app.use('/api/ar', require('./routes/ar'))
app.use('/api/community', require('./routes/community'))
app.use('/api/product', require('./routes/product'))

// 错误处理
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: '服务器错误' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`)
})

module.exports = app

