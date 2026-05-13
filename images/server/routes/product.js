// server/routes/product.js - 商品路由
const express = require('express')
const router = express.Router()

// 模拟商品数据库
const productsDatabase = [
  { id: 1, name: '白色T恤', price: 99, image: 'https://via.placeholder.com/300', description: '舒适百搭的白色T恤', size: 'M/L/XL', color: '白色', material: '纯棉' },
  { id: 2, name: '牛仔裤', price: 199, image: 'https://via.placeholder.com/300', description: '经典款牛仔裤', size: '28/29/30', color: '蓝色', material: '牛仔布' },
  { id: 3, name: '运动鞋', price: 299, image: 'https://via.placeholder.com/300', description: '舒适运动鞋', size: '39/40/41/42', color: '白色', material: '合成材料' },
  { id: 4, name: '连衣裙', price: 399, image: 'https://via.placeholder.com/300', description: '优雅连衣裙', size: 'S/M/L', color: '粉色', material: '雪纺' },
  { id: 5, name: '外套', price: 499, image: 'https://via.placeholder.com/300', description: '保暖外套', size: 'M/L/XL', color: '黑色', material: '羊毛' }
]

// 获取商品详情
router.get('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const product = productsDatabase.find(p => p.id === id)
    
    if (product) {
      res.json(product)
    } else {
      res.status(404).json({ error: '商品不存在' })
    }
  } catch (error) {
    console.error('获取失败:', error)
    res.status(500).json({ error: '获取失败' })
  }
})

// 搜索商品
router.post('/search', (req, res) => {
  try {
    const { keyword, category, filters } = req.body
    let results = productsDatabase
    
    // 关键词搜索
    if (keyword) {
      results = results.filter(p => 
        p.name.includes(keyword) || 
        p.description.includes(keyword)
      )
    }
    
    // 分类筛选
    if (category) {
      // 这里可以根据category进一步筛选
    }
    
    res.json({
      list: results,
      total: results.length
    })
  } catch (error) {
    console.error('搜索失败:', error)
    res.status(500).json({ error: '搜索失败' })
  }
})

module.exports = router

