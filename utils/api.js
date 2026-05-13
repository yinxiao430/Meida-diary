//utils/api.js
const app = getApp()

function ensureAppRequest() {
  if (!app || !app.request) {
    throw new Error('App request 未初始化')
  }
}

function callCommunity(action, data = {}) {
  if (!wx.cloud) {
    return Promise.reject(new Error('未开启云开发，无法调用社区接口'))
  }
  return wx.cloud.callFunction({
    name: 'community',
    data: {
      action,
      ...data
    }
  }).then(res => {
    if (res && res.result) {
      if (res.result.success) {
        return res.result.data
      }
      throw new Error(res.result.message || '社区接口异常')
    }
    throw new Error('社区接口无响应')
  })
}

function callGoodsRecommend(params) {
  if (wx.cloud) {
    return wx.cloud.callFunction({
      name: 'goodsRecommend',
      data: params
    }).then(res => {
      if (res && res.result) {
        if (res.result.success) {
          return res.result.data || []
        }
        throw new Error(res.result.error || '获取推荐失败')
      }
      return []
    })
  }
  ensureAppRequest()
  return app.request({
    url: '/outfit/recommend',
    method: 'POST',
    data: params
  })
}

/**
 * 获取天气数据（优先云函数，兼容传统接口）
 * @param {Object} params - 参数对象 { latitude, longitude }
 * @param {number} params.latitude - 纬度（如 39.90）
 * @param {number} params.longitude - 经度（如 116.40）
 * @returns {Promise<Object>} 天气数据 { temperature, condition, humidity }
 */
function getWeather(params) {
  // 验证参数格式（必须包含 latitude 和 longitude）
  if (!params || typeof params.latitude !== 'number' || typeof params.longitude !== 'number') {
    return Promise.reject(new Error('参数错误，需传递 { latitude, longitude } 数字对象'))
  }
  const { latitude, longitude } = params

  // 云开发环境下优先调用云函数
  if (wx.cloud) {
    console.log('进入云函数调用逻辑，参数：', { latitude, longitude });
    return wx.cloud.callFunction({
      name: 'getWeather', // 天气云函数名称
      data: {
        latitude: latitude, // 明确传递纬度
        longitude: longitude // 明确传递经度
      } 
    }).then(res => {
      console.log('云函数返回完整结果：', res); 
      if (res && res.result) {
        if (res.result.success || res.result.code === 0) {
          return res.result.data || { temperature: 20, condition: '晴', humidity: 60 }
        }
        throw new Error(res.result.error || res.result.msg || '天气云函数异常')
      }
      throw new Error('天气云函数无响应')
    }).catch(error => {
      console.error('云函数获取天气失败，降级到传统接口:', error)

      // 降级调用传统接口时，拼接 location 字符串（传统接口可能需要）
      const location = `${longitude},${latitude}`
      ensureAppRequest()
      return app.request({
        url: '/weather',
        method: 'GET',
        data: { location }
      })
    })
  }
  console.warn('未启用云开发，走传统接口路径'); 
  // 非云开发环境，使用传统接口（拼接 location 字符串）
  ensureAppRequest()
  const location = `${longitude},${latitude}`
  return app.request({
    url: '/weather',
    method: 'GET',
    data: { location }
  })
}


function getOutfitRecommendation(params) {
  return callGoodsRecommend(params)
}

function getStyleRecommendation(styleType) {
  ensureAppRequest()
  return app.request({
    url: '/style/recommend',
    method: 'POST',
    data: { styleType }
  })
}

function analyzeUserStyle(images) {
  ensureAppRequest()
  return app.request({
    url: '/style/analyze',
    method: 'POST',
    data: { images }
  })
}

function saveVirtualAvatar(avatarData) {
  ensureAppRequest()
  return app.request({
    url: '/avatar/save',
    method: 'POST',
    data: avatarData
  })
}

function getVirtualAvatar() {
  ensureAppRequest()
  return app.request({
    url: '/avatar/get',
    method: 'GET'
  })
}

function tryOnClothes(clothesId, avatarId) {
  ensureAppRequest()
  return app.request({
    url: '/ar/tryon',
    method: 'POST',
    data: { clothesId, avatarId }
  })
}

function uploadOutfit(data) {
  ensureAppRequest()
  return app.request({
    url: '/community/upload',
    method: 'POST',
    data
  })
}

function uploadOldClothes(data) {
  ensureAppRequest()
  return app.request({
    url: '/community/old-clothes',
    method: 'POST',
    data
  })
}

function getCommunityPosts(params = {}) {
  if (typeof params === 'number') {
    return callCommunity('list', {
      page: params,
      pageSize: arguments[1] || 10
    })
  }
  return callCommunity('list', params)
}

function createCommunityPost(data) {
  return callCommunity('create', data)
}

function likeCommunityPost(postId, action = 'toggle') {
  return callCommunity('like', { postId, action })
}

function addCommunityComment(data) {
  return callCommunity('comment', data)
}

function getMyCommunityPosts(params = {}) {
  return callCommunity('myPosts', params)
}

function deleteCommunityPost(postId) {
  return callCommunity('delete', { postId })
}

function getProductDetail(productId) {
  ensureAppRequest()
  return app.request({
    url: `/product/${productId}`,
    method: 'GET'
  })
}

function searchProducts(keyword, filters = {}) {
  ensureAppRequest()
  return app.request({
    url: '/product/search',
    method: 'POST',
    data: { keyword, ...filters }
  })
}

module.exports = {
  getWeather,
  getOutfitRecommendation,
  getStyleRecommendation,
  analyzeUserStyle,
  saveVirtualAvatar,
  getVirtualAvatar,
  tryOnClothes,
  uploadOutfit,
  uploadOldClothes,
  getCommunityPosts,
  createCommunityPost,
  likeCommunityPost,
  addCommunityComment,
  getMyCommunityPosts,
  deleteCommunityPost,
  getProductDetail,
  searchProducts
}

