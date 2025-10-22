// 彩云小译API测试脚本
const axios = require('axios')

const CAIYUN_API_URL = 'http://api.interpreter.caiyunai.com/v1/translator'
const CAIYUN_TOKEN = 'qi55rb9t1e0kr9hb7pfn'

async function testTranslation() {
  console.log('🚀 开始测试彩云小译API...\n')

  // 测试1: 中文翻译到英文
  console.log('📝 测试1: 中文 → 英文')
  try {
    const payload1 = {
      source: ['欢迎使用积分墙系统'],
      trans_type: 'auto2en',
      request_id: 'test_1',
      detect: true
    }

    const response1 = await axios.post(CAIYUN_API_URL, payload1, {
      headers: {
        'Content-Type': 'application/json',
        'X-Authorization': `token ${CAIYUN_TOKEN}`
      }
    })

    console.log('✅ 翻译成功!')
    console.log('源文本:', payload1.source[0])
    console.log('目标文本:', response1.data.target[0])
    console.log('')
  } catch (error) {
    console.error('❌ 翻译失败:', error.message)
    if (error.response) {
      console.error('响应状态:', error.response.status)
      console.error('响应数据:', error.response.data)
    }
    console.log('')
  }

  // 测试2: 中文翻译到日文
  console.log('📝 测试2: 中文 → 日文')
  try {
    const payload2 = {
      source: ['完成每日任务可获得积分奖励'],
      trans_type: 'auto2ja',
      request_id: 'test_2',
      detect: true
    }

    const response2 = await axios.post(CAIYUN_API_URL, payload2, {
      headers: {
        'Content-Type': 'application/json',
        'X-Authorization': `token ${CAIYUN_TOKEN}`
      }
    })

    console.log('✅ 翻译成功!')
    console.log('源文本:', payload2.source[0])
    console.log('目标文本:', response2.data.target[0])
    console.log('')
  } catch (error) {
    console.error('❌ 翻译失败:', error.message)
    if (error.response) {
      console.error('响应状态:', error.response.status)
      console.error('响应数据:', error.response.data)
    }
    console.log('')
  }

  // 测试3: 批量翻译
  console.log('📝 测试3: 批量翻译（中文 → 多语言）')
  const languages = [
    { code: 'en', name: '英语' },
    { code: 'ja', name: '日语' },
    { code: 'ko', name: '韩语' },
    { code: 'es', name: '西班牙语' }
  ]

  const sourceText = '签到任务'

  for (const lang of languages) {
    try {
      const payload = {
        source: [sourceText],
        trans_type: `auto2${lang.code}`,
        request_id: `test_batch_${lang.code}`,
        detect: true
      }

      const response = await axios.post(CAIYUN_API_URL, payload, {
        headers: {
          'Content-Type': 'application/json',
          'X-Authorization': `token ${CAIYUN_TOKEN}`
        }
      })

      console.log(`✅ ${lang.name}: ${response.data.target[0]}`)
    } catch (error) {
      console.error(`❌ ${lang.name} 翻译失败:`, error.message)
    }
  }

  console.log('\n🎉 测试完成!')
}

// 运行测试
testTranslation()
