const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()
const _ = db.command

exports.main = async (event = {}, context) => {
  const {
    scene,
    season,
    weather,
    temperature,
    gender,
    limit = 20
  } = event

  try {
    const goods = await fetchGoods({
      scene,
      season,
      weather,
      temperature,
      limit
    })

    const recommendations = await buildRecommendations(goods)

    return {
      success: true,
      data: recommendations
    }
  } catch (error) {
    console.error('[goodsRecommend] error:', error)
    return {
      success: false,
      error: error.message || '服务器错误'
    }
  }
}

async function fetchGoods(filters) {
  const {
    scene,
    season,
    weather,
    temperature,
    limit
  } = filters

  const where = {}
  if (scene) where.scene = scene
  if (season) where.season = season
  if (weather) where.weather = _.in([weather, '通用'])

  if (typeof temperature === 'number') {
    where.minTemperature = _.lte(temperature)
    where.maxTemperature = _.gte(temperature)
  }

  let query = db.collection('goods').where(where)
  let result = await query.limit(limit).get()

  if (result.data.length === 0 && scene) {
    const fallbackWhere = { ...where }
    delete fallbackWhere.scene
    result = await db.collection('goods').where(fallbackWhere).limit(limit).get()
  }

  if (result.data.length === 0 && season) {
    result = await db.collection('goods').where({ season }).limit(limit).get()
  }

  if (result.data.length === 0) {
    result = await db.collection('goods').limit(limit).get()
  }

  return result.data
}

async function buildRecommendations(goods = []) {
  if (!goods.length) return []

  const fileIds = goods
    .map(item => item.File_ID || item.fileID)
    .filter(Boolean)

  let fileMap = {}
  if (fileIds.length) {
    const unique = Array.from(new Set(fileIds))
    const res = await cloud.getTempFileURL({ fileList: unique })
    if (res && res.fileList) {
      res.fileList.forEach(file => {
        if (file.status === 0) {
          fileMap[file.fileID] = file.tempFileURL
        }
      })
    }
  }

  return goods.map(item => {
    const imageUrl = fileMap[item.File_ID] || item.image_url || item.File_ID || ''
    return {
      id: item._id,
      title: item.name || item.image_name || '推荐单品',
      description: item.description || `${item.season || ''} · ${item.scene || ''}`,
      scene: item.scene || '',
      season: item.season || '',
      price: Number(item.price) || 0,
      imageUrl,
      items: [
        {
          id: item._id,
          name: item.name,
          price: Number(item.price) || 0,
          image: imageUrl,
          scene: item.scene,
          season: item.season
        }
      ],
      raw: item
    }
  })
}
 