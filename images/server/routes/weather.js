// server/routes/weather.js - 天气API路由
const express = require('express')
const router = express.Router()
const axios = require('axios')

// 获取天气信息
router.get('/', async (req, res) => {
  try {
    const { latitude, longitude, location } = req.query
    
    // 这里应该调用真实的天气API，例如和风天气、OpenWeatherMap等
    // 示例使用模拟数据
    const weatherData = {
      temperature: Math.floor(Math.random() * 30) + 10,
      condition: ['晴', '多云', '阴', '小雨'][Math.floor(Math.random() * 4)],
      humidity: Math.floor(Math.random() * 40) + 40,
      windSpeed: Math.floor(Math.random() * 10) + 5
    }
    
    res.json(weatherData)
  } catch (error) {
    console.error('获取天气失败:', error)
    res.status(500).json({ error: '获取天气失败' })
  }
})

module.exports = router

