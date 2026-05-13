// cloudfunctions/getRecommend/index.js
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
    limit = 20,
    isHome=false
  } = event

  try {
    const goods = await fetchGoods({
      scene,
      season,
      weather,
      temperature,
      gender,
      limit
    })

    const recommendations = await buildRecommendations(goods, { limit ,isHome})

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

function normalizeGender(g) {
  if (!g) return ''
  g = String(g).toLowerCase()
  if (g.includes('女') || g === 'female' || g === 'f') return 'female'
  if (g.includes('男') || g === 'male' || g === 'm') return 'male'
  if (g.includes('unisex') || g.includes('both') || g.includes('通用')) return 'unisex'
  return g
}

async function fetchGoods(filters) {
  const {
    scene,
    season,
    weather,
    temperature,
    gender,
    limit
  } = filters

  // ========== 步骤1：拆分「硬条件」和「软条件」 ==========
  // 硬条件：必须保留（场景、季节、性别），优先保证场景生效
  const hardConditions = []
  if (scene) hardConditions.push({ scene: scene }) // 场景是核心硬条件
  if (season) hardConditions.push({ season: season }) // 季节是核心硬条件

  // 软条件：可放宽（天气、温度），无结果时逐步舍弃
  let softConditions = []
  if (weather) softConditions.push({ weather: _.in([weather, '通用']) }) // 天气软条件
  if (typeof temperature === 'number') { // 温度软条件（区间匹配）
    softConditions.push({
      minTemperature: _.lte(temperature),
      maxTemperature: _.gte(temperature)
    })
  }

  // 性别条件（兼容多字段，归为硬条件）
  const normalizedGender = normalizeGender(gender)
  if (normalizedGender) {
    const genderOr = _.or([
      { targetGender: normalizedGender },
      { targetGender: 'unisex' },
      { gender: normalizedGender },
      { gender: 'unisex' },
      { audience: normalizedGender },
      { audience: 'unisex' },
      { sex: normalizedGender },
      { sex: 'unisex' }
    ])
    hardConditions.push(genderOr)
  }

  // ========== 步骤2：构建查询条件（硬条件 + 软条件） ==========
  // 组合所有条件：硬条件必须满足，软条件可选
  let finalWhere = {}
  const allConditions = [...hardConditions, ...softConditions]
  if (allConditions.length > 1) {
    finalWhere = _.and(allConditions)
  } else if (allConditions.length === 1) {
    finalWhere = allConditions[0]
  }

  // ========== 步骤3：逐步放宽「软条件」，保留「硬条件」 ==========
  let result = { data: [] }
  
  // 第1轮查询：硬条件 + 所有软条件（最严格）
  if (allConditions.length > 0) {
    result = await db.collection('goods').where(finalWhere).limit(limit).get()
  }

  // 第2轮查询：硬条件 + 舍弃天气（仅保留温度软条件）
  if (result.data.length === 0 && weather) {
    const conditionsWithoutWeather = [...hardConditions]
    if (typeof temperature === 'number') { // 保留温度
      conditionsWithoutWeather.push({
        minTemperature: _.lte(temperature),
        maxTemperature: _.gte(temperature)
      })
    }
    const whereWithoutWeather = conditionsWithoutWeather.length > 1 
      ? _.and(conditionsWithoutWeather) 
      : conditionsWithoutWeather[0] || {}
    result = await db.collection('goods').where(whereWithoutWeather).limit(limit).get()
  }

  // 第3轮查询：硬条件 + 舍弃温度（仅保留天气软条件）
  if (result.data.length === 0 && typeof temperature === 'number') {
    const conditionsWithoutTemp = [...hardConditions]
    if (weather) { // 保留天气
      conditionsWithoutTemp.push({ weather: _.in([weather, '通用']) })
    }
    const whereWithoutTemp = conditionsWithoutTemp.length > 1 
      ? _.and(conditionsWithoutTemp) 
      : conditionsWithoutTemp[0] || {}
    result = await db.collection('goods').where(whereWithoutTemp).limit(limit).get()
  }

  // 第4轮查询：仅硬条件（舍弃所有软条件：天气+温度）
  if (result.data.length === 0) {
    const whereOnlyHard = hardConditions.length > 1 
      ? _.and(hardConditions) 
      : hardConditions[0] || {}
    result = await db.collection('goods').where(whereOnlyHard).limit(limit).get()
  }

  // ========== 步骤4：仅当硬条件查询无结果时，才考虑舍弃场景 ==========
  // 降级1：舍弃场景（保留季节+性别）
  if (result.data.length === 0 && scene) {
    const hardWithoutScene = hardConditions.filter(item => !item.scene)
    const whereWithoutScene = hardWithoutScene.length > 1 
      ? _.and(hardWithoutScene) 
      : hardWithoutScene[0] || {}
    result = await db.collection('goods').where(whereWithoutScene).limit(limit).get()
  }

  // 降级2：最终兜底（仅保留季节）
  if (result.data.length === 0 && season) {
    result = await db.collection('goods').where({ season }).limit(limit).get()
  }

  // 极端兜底：仅当所有条件都无结果时，才返回全量（避免无数据）
  if (result.data.length === 0) {
    result = await db.collection('goods').limit(limit).get()
  }

  return result.data
}

async function buildRecommendations(goods = [], opts = {}) {
  if (!goods.length) return []

  const fileIds = goods
    .map(item => item.File_ID || item.fileID || item.fileId)
    .filter(Boolean)

  let fileMap = {}
  if (fileIds.length) {
    const unique = Array.from(new Set(fileIds))
    try {
      const res = await cloud.getTempFileURL({ fileList: unique })
      if (res && res.fileList) {
        res.fileList.forEach(file => {
          if (file.status === 0) {
            fileMap[file.fileID] = file.tempFileURL
          }
        })
      }
    } catch (e) {
      console.warn('[goodsRecommend] getTempFileURL failed', e)
    }
  }

  // 把 goods 映射为 item 对象
  const mappedItems = goods.map(item => {
    const imageUrl = fileMap[item.File_ID] || fileMap[item.fileID] || item.image_url || item.image || ''
    return {
      id: item._id,
      name: item.name || item.image_name || '商品',
      price: Number(item.price) || 0,
      image: imageUrl,
      scene: item.scene,
      season: item.season,
      raw: item
    }
  })

  // 生成一个聚合推荐（便于首页显示多个商品），items 数量受 limit 控制（默认显示前三件）
  const itemsLimit = Math.min(opts.limit || 3, mappedItems.length, 3)
  const itemsForRecommend = mappedItems.slice(0, itemsLimit)
  const mainImage = itemsForRecommend[0] ? itemsForRecommend[0].image : ''

  const recommendation = {
    id: goods[0].id,
    title: '今日推荐',
    description: `为你精选 ${itemsForRecommend.length} 件单品`,
    scene: goods[0].scene || '',
    season: goods[0].season || '',
    price: itemsForRecommend.reduce((s, it) => s + (it.price || 0), 0),
    imageUrl: mainImage,
    items: itemsForRecommend,
    raw: goods
  }

  // 也保留单独项（兼容其他调用），将聚合放前面
  return [recommendation].concat(
    mappedItems.map(it => ({
      id: it.id,
      title: it.name,
      description: `${it.season || ''} · ${it.scene || ''}`,
      scene: it.scene || '',
      season: it.season || '',
      price: it.price,
      imageUrl: it.image,
      items: [it],
      raw: it.raw
    }))
  )
}