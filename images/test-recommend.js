const { getOutfitRecommendation } = require('./utils/api.js')

// 测试不同场景的推荐
async function testRecommendations() {
  console.log('=== 开始测试推荐功能 ===')
  
  // 测试用例
  const testCases = [
    {
      name: '女性-约会-春天',
      params: { season: '春', scene: '约会', gender: 'female' }
    },
    {
      name: '女性-聚会-春天', 
      params: { season: '春', scene: '聚会', gender: 'female' }
    },
    {
      name: '男性-约会-春天',
      params: { season: '春', scene: '约会', gender: 'male' }
    },
    {
      name: '女性-日常-夏天',
      params: { season: '夏', scene: '日常', gender: 'female' }
    }
  ]
  
  for (const testCase of testCases) {
    try {
      console.log(`\n--- 测试: ${testCase.name} ---`)
      console.log('参数:', testCase.params)
      
      const results = await getOutfitRecommendation(testCase.params)
      console.log('推荐结果数量:', results?.length || 0)
      
      if (results && results.length > 0) {
        const firstResult = results[0]
        console.log('第一个推荐:', {
          title: firstResult.title,
          scene: firstResult.scene,
          season: firstResult.season,
          itemCount: firstResult.items?.length || 0
        })
        
        // 检查是否包含正确场景的商品
        const correctSceneItems = firstResult.items?.filter(item => 
          item.scene === testCase.params.scene
        ) || []
        console.log(`符合"${testCase.params.scene}"场景的商品数量:`, correctSceneItems.length)
      }
    } catch (error) {
      console.error(`${testCase.name} 测试失败:`, error.message)
    }
  }
  
  console.log('\n=== 测试完成 ===')
}

// 如果在小程序环境中
if (typeof wx !== 'undefined') {
  console.log('在小程序环境中测试推荐功能')
  testRecommendations()
} else {
  console.log('请在小程序环境中运行此测试')
}