// server/routes/avatar.js - 虚拟人物路由
const express = require('express')
const router = express.Router()

// 模拟数据库存储（实际应该使用真实数据库）
let avatarDatabase = {}

// 保存虚拟人物
router.post('/save', (req, res) => {
  try {
    const avatarData = req.body
    const userId = req.headers['user-id'] || 'default-user'
    
    avatarDatabase[userId] = {
      ...avatarData,
      id: userId,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    res.json({ success: true, avatar: avatarDatabase[userId] })
  } catch (error) {
    console.error('保存失败:', error)
    res.status(500).json({ error: '保存失败' })
  }
})

// 获取虚拟人物
router.get('/get', (req, res) => {
  try {
    const userId = req.headers['user-id'] || 'default-user'
    const avatar = avatarDatabase[userId]
    
    if (avatar) {
      res.json(avatar)
    } else {
      res.status(404).json({ error: '未找到虚拟人物' })
    }
  } catch (error) {
    console.error('获取失败:', error)
    res.status(500).json({ error: '获取失败' })
  }
})

module.exports = router

