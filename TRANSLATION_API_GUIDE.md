# 彩云小译API集成文档

## 概述
本项目已集成彩云小译API，用于任务国际文案的自动翻译功能。

## API信息
- **API地址**: `http://api.interpreter.caiyunai.com/v1/translator`
- **Token**: `qi55rb9t1e0kr9hb7pfn`
- **文档**: https://docs.caiyunapp.com/lingocloud-api/

## 功能说明

### 1. 自动翻译流程
1. 用户在任务管理界面添加多种语言（至少2种）
2. 在第一个语言中输入中文内容（源文本）
3. 点击"自动翻译"按钮
4. 系统自动将第一个语言的内容翻译到其他语言
5. 翻译结果自动填充到对应的输入框

### 2. 支持的语言
彩云小译支持以下语言代码：
- `zh`: 中文（简体/繁体自动识别）
- `en`: 英语
- `ja`: 日语
- `ko`: 韩语
- `es`: 西班牙语
- `fr`: 法语
- `ru`: 俄语
- `de`: 德语
- `it`: 意大利语
- `pt`: 葡萄牙语
- `tr`: 土耳其语
- `vi`: 越南语
- `id`: 印尼语
- `th`: 泰语
- `ms`: 马来语
- `ar`: 阿拉伯语
- `hi`: 印地语
- 更多语言请参考 `src/api/translate.js` 中的 `languageMap`

### 3. 使用限制
- 按钮启用条件：至少添加2种语言（`i18nList.length > 1`）
- 第一个语言的内容不能为空
- 翻译方向：从第一个语言自动翻译到其他语言

## 文件结构

### 核心文件
```
vue-admin-template/
├── src/
│   ├── api/
│   │   └── translate.js           # 彩云小译API封装
│   ├── utils/
│   │   └── languages.js           # 全球语言包（52种语言）
│   └── views/
│       └── points/
│           └── task/
│               └── index.vue      # 任务管理页面（含自动翻译功能）
```

### API封装 (`src/api/translate.js`)
```javascript
// 主要方法
translateText(sourceText, targetLangCode)  // 单个翻译
batchTranslate(sourceText, targetLanguages) // 批量翻译
```

## 使用示例

### 前端调用
```javascript
import { batchTranslate } from '@/api/translate'

// 批量翻译
const sourceText = '欢迎使用积分墙系统'
const targetLanguages = [
  { code: 'en', name: '英语' },
  { code: 'ja', name: '日语' }
]

const results = await batchTranslate(sourceText, targetLanguages)
console.log(results)
// 输出: [
//   { code: 'en', name: '英语', content: 'Welcome to the Points Wall System' },
//   { code: 'ja', name: '日语', content: 'ポイントウォールシステムへようこそ' }
// ]
```

## API请求格式

### 请求示例
```javascript
POST http://api.interpreter.caiyunai.com/v1/translator

Headers:
{
  "content-type": "application/json",
  "x-authorization": "token qi55rb9t1e0kr9hb7pfn"
}

Body:
{
  "source": ["欢迎使用积分墙系统"],
  "trans_type": "auto2en",
  "request_id": "task_1697712345678",
  "detect": true
}
```

### 响应示例
```javascript
{
  "target": ["Welcome to the Points Wall System"]
}
```

## 错误处理

### 常见错误
1. **翻译失败：未返回有效数据**
   - 原因：API返回格式异常
   - 解决：检查网络连接和API状态

2. **第一个语言的内容不能为空**
   - 原因：源文本为空
   - 解决：确保第一个语言输入框有内容

3. **请至少添加2种语言**
   - 原因：语言数量不足
   - 解决：至少添加2种语言才能进行翻译

### 错误捕获
```javascript
try {
  const results = await batchTranslate(sourceText, targetLanguages)
  // 处理成功结果
} catch (error) {
  console.error('翻译失败:', error)
  this.$message.error('翻译失败：' + error.message)
}
```

## 注意事项

1. **网络限制**
   - 彩云小译API使用HTTP协议
   - 如遇跨域问题，可能需要配置代理

2. **Token安全**
   - 当前Token为测试用
   - 生产环境建议将Token移至后端
   - 通过后端代理调用，避免Token泄露

3. **翻译质量**
   - 机器翻译仅供参考
   - 重要内容建议人工校对
   - 特殊术语可能需要手动调整

4. **API限流**
   - 免费版有调用次数限制
   - 建议实现翻译缓存机制
   - 避免频繁重复翻译相同内容

## 未来优化建议

1. **后端代理**
   ```
   前端 → 后端API → 彩云小译
   优点：隐藏Token，统一管理，添加缓存
   ```

2. **翻译缓存**
   ```javascript
   // 缓存已翻译内容，避免重复调用
   const cache = {
     '欢迎使用_en': 'Welcome',
     '欢迎使用_ja': 'ようこそ'
   }
   ```

3. **并发控制**
   ```javascript
   // 限制同时翻译的语言数量
   const concurrencyLimit = 3
   ```

4. **翻译记忆**
   ```javascript
   // 保存常用翻译，提高效率
   const translationMemory = loadFromLocalStorage()
   ```

## 测试

### 测试步骤
1. 启动前端项目：`npm run dev`
2. 进入任务管理页面
3. 点击"新增任务"
4. 添加至少2种语言（如：简体中文、英语）
5. 在第一个语言输入框输入中文内容
6. 点击"自动翻译"按钮
7. 查看其他语言是否自动填充翻译结果

### 预期结果
- 显示"正在翻译中..."加载提示
- 翻译完成后显示成功消息
- 其他语言的输入框自动填充翻译内容
- 如有失败，显示失败数量

## 参考资料
- [彩云小译API文档](https://docs.caiyunapp.com/lingocloud-api/)
- [Python SDK示例](https://github.com/caiyunapp/lingocloud-examples)
