// server/routes/outfit.js - 穿搭推荐路由
const express = require('express')
const router = express.Router()

// 女性商品数据库
const femaleProducts = [
  { id: 101, name: '绿色紧身上衣', price: 45.9, image: 'https://via.placeholder.com/300/6B8E23', category: 'top', gender: 'female', featured: true },
  { id: 102, name: '灰色短裙', price: 53.0, image: 'https://via.placeholder.com/300/808080', category: 'bottom', gender: 'female', featured: true },
  { id: 103, name: '优雅连衣裙', price: 299, image: 'https://via.placeholder.com/300/FFB6C1', category: 'dress', gender: 'female' },
  { id: 104, name: '蕾丝上衣', price: 199, image: 'https://via.placeholder.com/300/FFC0CB', category: 'top', gender: 'female' },
  { id: 105, name: '高腰阔腿裤', price: 249, image: 'https://via.placeholder.com/300/FFB6C1', category: 'bottom', gender: 'female' },
  { id: 106, name: '高跟鞋', price: 399, image: 'https://via.placeholder.com/300/FFC0CB', category: 'shoes', gender: 'female' },
  { id: 107, name: '毛呢大衣', price: 599, image: 'https://via.placeholder.com/300/FFB6C1', category: 'outerwear', gender: 'female' },
  { id: 108, name: '针织开衫', price: 179, image: 'https://via.placeholder.com/300/FFC0CB', category: 'outerwear', gender: 'female' },
  { id: 109, name: 'A字半身裙', price: 159, image: 'https://via.placeholder.com/300/FFB6C1', category: 'bottom', gender: 'female' },
  { id: 110, name: '平底单鞋', price: 229, image: 'https://via.placeholder.com/300/FFC0CB', category: 'shoes', gender: 'female' }
]

// 男性商品数据库
const maleProducts = [
  { id: 201, name: '商务衬衫', price: 199, image: 'https://via.placeholder.com/300/4169E1', category: 'top', gender: 'male' },
  { id: 202, name: '休闲T恤', price: 99, image: 'https://via.placeholder.com/300/1E90FF', category: 'top', gender: 'male' },
  { id: 203, name: '修身西裤', price: 299, image: 'https://via.placeholder.com/300/4169E1', category: 'bottom', gender: 'male' },
  { id: 204, name: '牛仔裤', price: 249, image: 'https://via.placeholder.com/300/1E90FF', category: 'bottom', gender: 'male' },
  { id: 205, name: '商务皮鞋', price: 399, image: 'https://via.placeholder.com/300/4169E1', category: 'shoes', gender: 'male' },
  { id: 206, name: '运动鞋', price: 349, image: 'https://via.placeholder.com/300/1E90FF', category: 'shoes', gender: 'male' },
  { id: 207, name: '休闲外套', price: 449, image: 'https://via.placeholder.com/300/4169E1', category: 'outerwear', gender: 'male' },
  { id: 208, name: '风衣', price: 599, image: 'https://via.placeholder.com/300/1E90FF', category: 'outerwear', gender: 'male' }
]

// 穿搭推荐算法
function generateOutfitRecommendation(filters) {
  const { weather, temperature, season, scene, gender = 'female' } = filters
  
  // 根据性别选择商品库
  const products = gender === 'male' ? maleProducts : femaleProducts
  const genderText = gender === 'male' ? '男' : '女'
  
  // 根据天气和温度推荐
  let outfitItems = []
  
  // 如果是女性今日推荐，优先使用特色商品（绿色紧身上衣 + 灰色短裙）
  if (gender === 'female' && scene === '日常') {
    const featuredTop = products.find(p => p.id === 101) // 绿色紧身上衣
    const featuredBottom = products.find(p => p.id === 102) // 灰色短裙
    
    console.log('查找特色商品:', { featuredTop, featuredBottom, products })
    
    if (featuredTop && featuredBottom) {
      outfitItems = [featuredTop, featuredBottom]
      console.log('使用特色商品:', outfitItems)
    } else {
      // 如果找不到特色商品，使用备用逻辑
      const top = products.filter(p => p.category === 'top')
      const bottom = products.filter(p => p.category === 'bottom')
      outfitItems = [
        top[0] || products[0],
        bottom[0] || products[1]
      ].filter(Boolean)
      console.log('使用备用商品:', outfitItems)
    }
  } else if (temperature < 10) {
    // 寒冷天气 - 需要外套
    const outerwear = products.filter(p => p.category === 'outerwear')
    const top = products.filter(p => p.category === 'top')
    const bottom = products.filter(p => p.category === 'bottom')
    const shoes = products.filter(p => p.category === 'shoes')
    
    outfitItems = [
      outerwear[Math.floor(Math.random() * outerwear.length)],
      top[Math.floor(Math.random() * top.length)],
      bottom[Math.floor(Math.random() * bottom.length)],
      shoes[Math.floor(Math.random() * shoes.length)]
    ].filter(Boolean)
  } else if (temperature < 20) {
    // 凉爽天气
    const top = products.filter(p => p.category === 'top')
    const bottom = products.filter(p => p.category === 'bottom')
    const shoes = products.filter(p => p.category === 'shoes')
    
    outfitItems = [
      top[Math.floor(Math.random() * top.length)],
      bottom[Math.floor(Math.random() * bottom.length)],
      shoes[Math.floor(Math.random() * shoes.length)]
    ].filter(Boolean)
  } else {
    // 温暖天气
    if (gender === 'female') {
      // 女性可以穿连衣裙
      const dress = products.filter(p => p.category === 'dress')
      const top = products.filter(p => p.category === 'top')
      const bottom = products.filter(p => p.category === 'bottom')
      const shoes = products.filter(p => p.category === 'shoes')
      
      if (dress.length > 0 && Math.random() > 0.3) {
        // 70%概率推荐连衣裙
        outfitItems = [
          dress[Math.floor(Math.random() * dress.length)],
          shoes[Math.floor(Math.random() * shoes.length)]
        ].filter(Boolean)
      } else {
        outfitItems = [
          top[Math.floor(Math.random() * top.length)],
          bottom[Math.floor(Math.random() * bottom.length)],
          shoes[Math.floor(Math.random() * shoes.length)]
        ].filter(Boolean)
      }
    } else {
      // 男性推荐短袖+裤子
      const top = products.filter(p => p.category === 'top')
      const bottom = products.filter(p => p.category === 'bottom')
      const shoes = products.filter(p => p.category === 'shoes')
      
      outfitItems = [
        top[Math.floor(Math.random() * top.length)],
        bottom[Math.floor(Math.random() * bottom.length)],
        shoes[Math.floor(Math.random() * shoes.length)]
      ].filter(Boolean)
    }
  }
  
  const result = {
    id: Date.now(),
    title: `${genderText}性${scene}穿搭推荐`,
    description: `适合${season}季${weather}天的${scene}穿搭，为您精心挑选`,
    image: outfitItems[0]?.image || 'https://via.placeholder.com/600',
    items: outfitItems,
    weather: weather,
    temperature: temperature,
    season: season,
    scene: scene,
    gender: gender
  }
  
  console.log('生成的推荐结果:', JSON.stringify(result, null, 2))
  console.log('商品数量:', outfitItems.length)
  console.log('商品详情:', outfitItems.map(item => ({ id: item.id, name: item.name, price: item.price, image: item.image })))
  
  return result
}

// 获取穿搭推荐
router.post('/recommend', (req, res) => {
  try {
    const filters = req.body
    const gender = filters.gender || 'female'
    
    // 如果是首页的今日推荐（scene为'日常'），只返回一个推荐
    if (filters.scene === '日常' && !filters.multiple) {
      const recommendation = generateOutfitRecommendation(filters)
      return res.json(recommendation)
    }
    
    // 否则返回多个推荐
    const recommendations = []
    for (let i = 0; i < 3; i++) {
      recommendations.push(generateOutfitRecommendation(filters))
    }
    
    res.json(recommendations)
  } catch (error) {
    console.error('推荐失败:', error)
    res.status(500).json({ error: '推荐失败' })
  }
})

module.exports = router

