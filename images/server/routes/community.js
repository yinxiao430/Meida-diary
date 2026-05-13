// server/routes/community.js - 社区路由
const express = require('express')
const router = express.Router()
const multer = require('multer')

const upload = multer({ dest: 'uploads/' })

// 模拟数据库
let postsDatabase = []
let postIdCounter = 1

// 上传穿搭
router.post('/upload', upload.array('images', 9), (req, res) => {
  try {
    const { content, tags } = req.body
    const images = req.files.map(file => `/uploads/${file.filename}`)
    const userId = req.headers['user-id'] || 'default-user'
    
    const post = {
      id: postIdCounter++,
      userId: userId,
      type: 'outfit',
      content: content,
      images: images,
      tags: tags ? JSON.parse(tags) : [],
      likes: 0,
      comments: 0,
      createTime: new Date().toISOString(),
      user: {
        id: userId,
        name: '用户' + userId,
        avatar: 'https://via.placeholder.com/100'
      }
    }
    
    postsDatabase.push(post)
    res.json({ success: true, post })
  } catch (error) {
    console.error('上传失败:', error)
    res.status(500).json({ error: '上传失败' })
  }
})

// 上传旧衣物
router.post('/old-clothes', upload.array('images', 9), (req, res) => {
  try {
    const { content, tags, price, size, condition } = req.body
    const images = req.files.map(file => `/uploads/${file.filename}`)
    const userId = req.headers['user-id'] || 'default-user'
    
    const post = {
      id: postIdCounter++,
      userId: userId,
      type: 'oldClothes',
      content: content,
      images: images,
      tags: tags ? JSON.parse(tags) : [],
      price: price,
      size: size,
      condition: condition,
      likes: 0,
      comments: 0,
      createTime: new Date().toISOString(),
      user: {
        id: userId,
        name: '用户' + userId,
        avatar: 'https://via.placeholder.com/100'
      }
    }
    
    postsDatabase.push(post)
    res.json({ success: true, post })
  } catch (error) {
    console.error('上传失败:', error)
    res.status(500).json({ error: '上传失败' })
  }
})

// 获取社区动态
router.get('/posts', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const start = (page - 1) * limit
    const end = start + limit
    
    const posts = postsDatabase.slice(start, end)
    const hasMore = end < postsDatabase.length
    
    res.json({
      list: posts,
      hasMore: hasMore,
      total: postsDatabase.length
    })
  } catch (error) {
    console.error('获取失败:', error)
    res.status(500).json({ error: '获取失败' })
  }
})

module.exports = router

