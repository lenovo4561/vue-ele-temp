# 广告背景/任务条目颜色响应式更新修复

## 问题描述

在积分墙 Plus 创建/编辑页面中，设置"广告背景 - 任务条目"颜色后，模板预览没有响应式更新颜色展示。

## 问题根本原因

### 1. 颜色字段映射错误

在 `ThemeSelector.vue` 和 `ThemePreview.vue` 组件的 `currentTheme`/`computedTheme` 计算属性中：

**错误映射**：

```javascript
contentBg: this.customColors.ad_inner_bg || baseTheme.contentBg,  // 应该是 background_color
itemBg: this.customColors.background_color || baseTheme.itemBg,   // 应该是 task_item_bg
```

**正确映射应该是**：

```javascript
contentBg: this.customColors.background_color || baseTheme.contentBg,  // 整体背景色
itemBg: this.customColors.task_item_bg || baseTheme.itemBg,           // 任务条目背景色
```

### 2. 字段含义说明

在 `create.vue` 的 form 数据中：

- `background_color` - 整体背景色（页面背景）
- `task_item_bg` - 任务条目背景色（对应"广告背景 - 任务条目"）
- `ad_inner_bg` - 广告图片背景（已不再使用或用于其他地方）

## 修复方案

### 修改 1: `ThemeSelector.vue`

**文件**: `vue-ele-temp/src/views/points/offerwall/components/ThemeSelector.vue`

**修改位置**: `currentTheme` 计算属性（约第 343-357 行）

```javascript
// 修改前
if (this.customColors) {
  return {
    ...baseTheme,
    headerBg: this.customColors.title_bg || baseTheme.headerBg,
    headerText: this.customColors.title_color || baseTheme.headerText,
    contentBg: this.customColors.ad_inner_bg || baseTheme.contentBg, // ❌ 错误
    itemBg: this.customColors.background_color || baseTheme.itemBg, // ❌ 错误
    itemBorderColor: this.customColors.ad_bg_color || baseTheme.itemBorderColor,
    titleColor: this.customColors.ad_text_color || baseTheme.titleColor,
    subtitleColor:
      this.customColors.ad_content_color || baseTheme.subtitleColor,
    buttonBg: this.customColors.ad_button_color || baseTheme.buttonBg,
    buttonText: this.customColors.ad_button_text_color || baseTheme.buttonText,
  };
}

// 修改后
if (this.customColors) {
  return {
    ...baseTheme,
    headerBg: this.customColors.title_bg || baseTheme.headerBg,
    headerText: this.customColors.title_color || baseTheme.headerText,
    contentBg: this.customColors.background_color || baseTheme.contentBg, // ✅ 整体背景色
    itemBg: this.customColors.task_item_bg || baseTheme.itemBg, // ✅ 任务条目背景色
    itemBorderColor: this.customColors.ad_bg_color || baseTheme.itemBorderColor,
    titleColor: this.customColors.ad_text_color || baseTheme.titleColor,
    subtitleColor:
      this.customColors.ad_content_color || baseTheme.subtitleColor,
    buttonBg: this.customColors.ad_button_color || baseTheme.buttonBg,
    buttonText: this.customColors.ad_button_text_color || baseTheme.buttonText,
  };
}
```

**添加响应式监听**：

在 `watch` 部分添加：

```javascript
watch: {
  value(newVal) {
    this.selectedTheme = newVal
  },
  selectedTheme(newVal) {
    const theme = this.themes.find(t => t.value === newVal)
    this.$emit('input', newVal)
    this.$emit('change', newVal, theme ? theme.colors : null)
  },
  // ✅ 新增：监听自定义颜色变化
  customColors: {
    handler(newVal) {
      // 强制重新计算 currentTheme
      this.$forceUpdate()
    },
    deep: true  // 深度监听对象属性变化
  }
},
```

### 修改 2: `ThemePreview.vue`

**文件**: `vue-ele-temp/src/views/points/offerwall/components/ThemePreview.vue`

**修改位置**: `computedTheme` 计算属性（约第 230-242 行）

```javascript
// 修改前
if (this.customColors && Object.keys(this.customColors).length > 0) {
  return {
    headerBg: this.customColors.title_bg || baseTheme.headerBg,
    headerText: this.customColors.title_color || baseTheme.headerText,
    contentBg: this.customColors.ad_inner_bg || baseTheme.contentBg, // ❌ 错误
    itemBg: this.customColors.background_color || baseTheme.itemBg, // ❌ 错误
    itemBorderColor: this.customColors.ad_bg_color || baseTheme.itemBorderColor,
    titleColor: this.customColors.ad_text_color || baseTheme.titleColor,
    subtitleColor:
      this.customColors.ad_content_color || baseTheme.subtitleColor,
    buttonBg: this.customColors.ad_button_color || baseTheme.buttonBg,
    buttonText: this.customColors.ad_button_text_color || baseTheme.buttonText,
  };
}

// 修改后
if (this.customColors && Object.keys(this.customColors).length > 0) {
  return {
    headerBg: this.customColors.title_bg || baseTheme.headerBg,
    headerText: this.customColors.title_color || baseTheme.headerText,
    contentBg: this.customColors.background_color || baseTheme.contentBg, // ✅ 整体背景色
    itemBg: this.customColors.task_item_bg || baseTheme.itemBg, // ✅ 任务条目背景色
    itemBorderColor: this.customColors.ad_bg_color || baseTheme.itemBorderColor,
    titleColor: this.customColors.ad_text_color || baseTheme.titleColor,
    subtitleColor:
      this.customColors.ad_content_color || baseTheme.subtitleColor,
    buttonBg: this.customColors.ad_button_color || baseTheme.buttonBg,
    buttonText: this.customColors.ad_button_text_color || baseTheme.buttonText,
  };
}
```

## 颜色字段映射表

| UI 标签             | form 字段名            | 用途           | 映射到预览        |
| ------------------- | ---------------------- | -------------- | ----------------- |
| 标题信息 - 文本     | `title_color`          | 标题文字颜色   | `headerText`      |
| 标题信息 - 背景     | `title_bg`             | 标题背景颜色   | `headerBg`        |
| 底部背景            | `background_color`     | 整体背景色     | `contentBg`       |
| 广告背景 - 任务条目 | `task_item_bg`         | 任务条目背景色 | `itemBg`          |
| 广告内容 - 标题     | `ad_text_color`        | 任务标题颜色   | `titleColor`      |
| 广告内容 - 内容     | `ad_content_color`     | 任务副标题颜色 | `subtitleColor`   |
| 广告图片边缘        | `ad_bg_color`          | 任务条目边框色 | `itemBorderColor` |
| 广告按钮 - 背景     | `ad_button_color`      | 按钮背景色     | `buttonBg`        |
| 广告按钮 - 文本     | `ad_button_text_color` | 按钮文字颜色   | `buttonText`      |

## 测试验证

### 测试步骤

1. 打开积分墙 Plus 创建页面
2. 选择任意主题（如 Clean、Dark Purple 等）
3. 修改"广告背景 - 任务条目"颜色选择器
4. **预期结果**：实时预览中的任务条目背景色立即更新
5. 修改其他颜色字段
6. **预期结果**：所有对应的预览区域立即更新颜色

### 修复前的问题

- ❌ 修改"任务条目"颜色后，预览不变化
- ❌ 实际修改的是 `task_item_bg` 字段，但预览读取的是 `background_color`
- ❌ 导致预览和实际保存的数据不一致

### 修复后的效果

- ✅ 修改"任务条目"颜色后，预览立即更新
- ✅ 预览显示与保存数据一致
- ✅ 所有颜色字段都能正确响应式更新

## 注意事项

1. **计算属性自动响应**：Vue 的计算属性（computed）会自动监听依赖的数据变化，但有时需要配合 `$forceUpdate()` 强制更新

2. **深度监听**：对象属性变化需要使用 `deep: true` 才能被 watch 监听到

3. **props 传递**：确保父组件正确传递 `customColors` prop 给子组件

4. **字段命名一致性**：确保 form 字段名、props 字段名、API 字段名保持一致

## 相关文件

- ✅ `vue-ele-temp/src/views/points/offerwall/components/ThemeSelector.vue` - 主题选择器组件
- ✅ `vue-ele-temp/src/views/points/offerwall/components/ThemePreview.vue` - 主题预览组件
- 📄 `vue-ele-temp/src/views/points/offerwall/create.vue` - 创建/编辑页面
