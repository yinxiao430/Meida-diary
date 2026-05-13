// cloudfunctions/getWeather/index.js
const cloud = require('wx-server-sdk')
const axios = require('axios')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })

// 1. 定义天气代码到中文的映射（Open-Meteo使用WMO代码）
const WEATHER_CODE_MAP = {
  0: '晴', 1: '晴', 2: '多云', 3: '阴',
  45: '雾', 48: '雾',
  51: '小雨', 53: '中雨', 55: '大雨',
  56: '雨夹雪', 57: '雨夹雪',
  61: '小雨', 63: '中雨', 65: '大雨',
  71: '小雪', 73: '中雪', 75: '大雪',
  80: '小雨', 81: '中雨', 82: '大雨',
  85: '阵雪', 86: '阵雪',
  95: '雷阵雨', 96: '雷阵雨', 99: '雷阵雨'
}

exports.main = async (event, context) => {
  const { latitude, longitude } = event
  if (!latitude || !longitude) {
    return { code: 1, msg: '缺少经纬度参数', data: null }
  }

  try {
    // 2. 调用 Open-Meteo API
    const url = `https://api.open-meteo.com/v1/forecast`
    const params = {
      latitude: latitude,
      longitude: longitude,
      current_weather: true, // 获取当前实况
      timezone: 'auto', // 自动时区
      hourly: 'relativehumidity_2m' // 同时获取湿度数据（需要额外解析）
    }

    console.log('请求Open-Meteo:', url, { latitude, longitude })
    const response = await axios.get(url, { params, timeout: 8000 })

    const data = response.data
    const current = data.current_weather

    // 3. 解析湿度（从每小时数据中取当前时刻的值）
    let humidity = 60 // 默认值
    if (data.hourly && data.hourly.relativehumidity_2m && data.hourly.time) {
      const nowIndex = data.hourly.time.findIndex(t => t === current.time)
      if (nowIndex !== -1) {
        humidity = data.hourly.relativehumidity_2m[nowIndex]
      }
    }

    // 4. 格式化返回数据，匹配你前端需要的字段
    const result = {
      temperature: Math.round(current.temperature), // 温度（取整）
      condition: WEATHER_CODE_MAP[current.weathercode] || '未知', // 天气状况
      humidity: humidity, // 湿度
      // 你可以选择保留更多原始数据供扩展使用
      rawWindSpeed: current.windspeed,
      rawWindDirection: current.winddirection
    }

    return { code: 0, msg: 'success', data: result }

  } catch (error) {
    console.error('获取天气失败:', error)
    // 5. 错误时返回合理的默认数据，保证前端不崩溃
    return {
      code: 3,
      msg: '获取天气失败，已使用默认数据',
      data: { temperature: 22, condition: '晴', humidity: 65 }
    }
  }
}