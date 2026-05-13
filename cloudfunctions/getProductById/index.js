// cloudfunctions/getProductById/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  const { productId } = event
  
  if (!productId) {
    return {
      success: false,
      code: 400,
      message: '缺少商品ID参数',
      data: null
    }
  }

  try {
    console.log('查询商品详情，ID:', productId)
    
    // 从数据库查询商品信息
    const result = await db.collection('goods')
      .doc(productId)
      .get()
    
    if (!result.data) {
      return {
        success: false,
        code: 404,
        message: '未找到该商品',
        data: null
      }
    }

    // 处理云存储文件路径
    const productData = { ...result.data }
    
    // 确保有_id字段
    if (!productData._id) {
      productData._id = productId
    }
    
    // 处理图片URL
    if (productData.File_ID && !productData.imageUrl) {
      productData.imageUrl = productData.File_ID
    }
    
    // 确保有images数组用于轮播图
    if (!productData.images && productData.imageUrl) {
      productData.images = [productData.imageUrl]
    }

    return {
      success: true,
      code: 200,
      message: '查询成功',
      data: productData
    }

  } catch (error) {
    console.error('查询商品详情失败:', error)
    
    return {
      success: false,
      code: 500,
      message: '服务器内部错误: ' + error.message,
      data: null
    }
  }
}