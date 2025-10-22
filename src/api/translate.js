import axios from 'axios'

const CAIYUN_API_URL = 'http://api.interpreter.caiyunai.com/v1/translator'
const CAIYUN_TOKEN = 'qi55rb9t1e0kr9hb7pfn'

/**
 * 彩云小译语言代码映射
 * 彩云小译支持的语言代码
 */
const languageMap = {
  'zh_CN': 'zh', // 简体中文
  'zh_TW': 'zh', // 繁体中文（彩云会自动识别）
  'en': 'en', // 英语
  'ja': 'ja', // 日语
  'ko': 'ko', // 韩语
  'es': 'es', // 西班牙语
  'fr': 'fr', // 法语
  'ru': 'ru', // 俄语
  'de': 'de', // 德语
  'it': 'it', // 意大利语
  'tr': 'tr', // 土耳其语
  'pt': 'pt', // 葡萄牙语
  'pt_BR': 'pt', // 巴西葡萄牙语
  'vi': 'vi', // 越南语
  'id': 'id', // 印尼语
  'th': 'th', // 泰语
  'ms': 'ms', // 马来语
  'ar': 'ar', // 阿拉伯语
  'hi': 'hi', // 印地语
  'nl': 'nl', // 荷兰语
  'pl': 'pl', // 波兰语
  'sv': 'sv', // 瑞典语
  'no': 'no', // 挪威语
  'da': 'da', // 丹麦语
  'fi': 'fi', // 芬兰语
  'cs': 'cs', // 捷克语
  'hu': 'hu', // 匈牙利语
  'ro': 'ro', // 罗马尼亚语
  'uk': 'uk', // 乌克兰语
  'el': 'el', // 希腊语
  'he': 'he', // 希伯来语
  'fa': 'fa', // 波斯语
  'bn': 'bn', // 孟加拉语
  'ta': 'ta', // 泰米尔语
  'te': 'te', // 泰卢固语
  'mr': 'mr', // 马拉地语
  'ur': 'ur', // 乌尔都语
  'sw': 'sw', // 斯瓦希里语
  'am': 'am', // 阿姆哈拉语
  'my': 'my', // 缅甸语
  'km': 'km', // 高棉语
  'lo': 'lo', // 老挝语
  'si': 'si', // 僧伽罗语
  'ne': 'ne', // 尼泊尔语
  'ka': 'ka', // 格鲁吉亚语
  'hy': 'hy', // 亚美尼亚语
  'az': 'az', // 阿塞拜疆语
  'kk': 'kk', // 哈萨克语
  'uz': 'uz', // 乌兹别克语
  'bg': 'bg', // 保加利亚语
  'sr': 'sr', // 塞尔维亚语
  'hr': 'hr', // 克罗地亚语
  'sk': 'sk' // 斯洛伐克语
}

/**
 * 调用彩云小译API进行翻译
 * @param {string} sourceText - 源文本
 * @param {string} targetLangCode - 目标语言代码（如：zh_CN, en, ja等）
 * @returns {Promise<string>} 翻译结果
 */
export function translateText(sourceText, targetLangCode) {
  // 获取彩云小译支持的语言代码
  const caiyunLangCode = languageMap[targetLangCode] || targetLangCode

  // 构建翻译方向：auto2{目标语言}
  const transType = `auto2${caiyunLangCode}`

  const payload = {
    source: [sourceText], // 必须是数组格式
    trans_type: transType, // 翻译方向，如 auto2zh, auto2en
    request_id: `task_${Date.now()}`, // 请求ID
    detect: true // 自动检测源语言
  }

  // 使用axios直接调用彩云小译API
  return axios.post(CAIYUN_API_URL, payload, {
    headers: {
      'Content-Type': 'application/json',
      'X-Authorization': `token ${CAIYUN_TOKEN}`
    }
  })
    .then(response => {
      if (response.data && response.data.target && response.data.target.length > 0) {
        return response.data.target[0]
      } else {
        throw new Error('翻译失败：未返回有效数据')
      }
    })
    .catch(error => {
      console.error('翻译API调用失败:', error)
      throw error
    })
}

/**
 * 批量翻译
 * @param {string} sourceText - 源文本
 * @param {Array} targetLanguages - 目标语言数组 [{code, name}, ...]
 * @returns {Promise<Array>} 翻译结果数组 [{code, name, content}, ...]
 */
export async function batchTranslate(sourceText, targetLanguages) {
  const results = []

  for (const lang of targetLanguages) {
    try {
      const translatedText = await translateText(sourceText, lang.code)
      results.push({
        code: lang.code,
        name: lang.name,
        content: translatedText
      })
    } catch (error) {
      console.error(`翻译到${lang.name}失败:`, error)
      results.push({
        code: lang.code,
        name: lang.name,
        content: '', // 翻译失败则留空
        error: error.message
      })
    }
  }

  return results
}
