# 场景管理状态字段类型不匹配修复

## 📋 问题描述

**接口**: `POST /api/admin/scenes`  
**错误**: HTTP 400 Bad Request  
**错误信息**: `Incorrect integer value: 'active' for column 'status' at row 1`

**触发场景**: 点击"新建场景"并提交表单时

---

## 🔍 问题根源

### 数据类型不匹配

**数据库定义** (`server/database/scene_optimization_migration.sql`):
```sql
`status` TINYINT NOT NULL DEFAULT 1 COMMENT '状态:0-禁用 1-启用'
```

**前端使用** (`vue-admin-template/src/views/points/scene/index.vue`):
```javascript
// ❌ 前端使用字符串
status: 'active'  // 或 'inactive'

// ✅ 数据库需要数字
status: 1  // 启用
status: 0  // 禁用
```

### 问题链路

```
前端表单
  ↓
temp.status = 'active'  // ❌ 字符串
  ↓
createScene(this.temp)
  ↓
POST /api/admin/scenes
  ↓
MySQL: INSERT INTO scenes SET status = 'active'  // ❌ 类型错误
  ↓
Error: Incorrect integer value: 'active' for column 'status'
```

---

## ✅ 解决方案

### 修改文件
`vue-admin-template/src/views/points/scene/index.vue`

### 修改内容

#### 1. 创建场景 - 状态转换

```javascript
// ❌ 修改前
createData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      try {
        await createScene(this.temp)  // ❌ 直接提交，status = 'active'
        // ...
      }
    }
  })
}

// ✅ 修改后
createData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      try {
        // 转换状态值：'active' -> 1, 'inactive' -> 0
        const submitData = {
          ...this.temp,
          status: this.temp.status === 'active' ? 1 : 0
        }
        await createScene(submitData)  // ✅ 提交数字类型
        // ...
      }
    }
  })
}
```

#### 2. 更新场景 - 状态转换

```javascript
// ✅ 修改后
updateData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      try {
        const { id, ...updateData } = this.temp
        // 转换状态值：'active' -> 1, 'inactive' -> 0
        updateData.status = updateData.status === 'active' ? 1 : 0
        
        await updateScene(id, updateData)
        // ...
      }
    }
  })
}
```

#### 3. 状态切换 - 实时更新

```javascript
// ✅ 修改后
async handleStatusChange(row) {
  try {
    // 转换状态值：'active' -> 1, 'inactive' -> 0
    const statusValue = row.status === 'active' ? 1 : 0
    await updateScene(row.id, { status: statusValue })
    this.$message.success('状态更新成功')
    this.getList()
  } catch (error) {
    this.$message.error('状态更新失败')
    // 恢复原状态
    row.status = row.status === 'active' ? 'inactive' : 'active'
  }
}
```

#### 4. 编辑场景 - 数字转字符串

```javascript
// ✅ 修改后
handleEdit(row) {
  this.temp = {
    ...row,
    config: row.config || {},
    // 转换状态值：1 -> 'active', 0 -> 'inactive'
    status: row.status === 1 ? 'active' : 'inactive'
  }
  // ...
}
```

#### 5. 获取列表 - 双向转换

```javascript
// ✅ 修改后
async getList() {
  this.listLoading = true
  try {
    // 【步骤1】转换查询参数：'active'/'inactive' -> 1/0
    const queryParams = { ...this.listQuery }
    if (queryParams.status === 'active') {
      queryParams.status = 1
    } else if (queryParams.status === 'inactive') {
      queryParams.status = 0
    }

    const { data } = await getSceneList(queryParams)
    
    // 【步骤2】转换返回数据：1/0 -> 'active'/'inactive'
    this.list = (data.data.list || []).map(item => ({
      ...item,
      status: item.status === 1 ? 'active' : 'inactive'
    }))
    this.total = data.data.total
  } catch (error) {
    this.$message.error('获取场景列表失败')
  } finally {
    this.listLoading = false
  }
}
```

---

## 🎯 修复逻辑总结

### 双向转换策略

```
┌─────────────────────────────────────────────────┐
│                  前端界面层                      │
│         (el-switch: 'active'/'inactive')        │
└─────────────────────────────────────────────────┘
                      ↕
          【类型转换层 - 关键！】
                      ↕
┌─────────────────────────────────────────────────┐
│                   API 层                        │
│              (数字: 1/0)                        │
└─────────────────────────────────────────────────┘
                      ↕
┌─────────────────────────────────────────────────┐
│                 数据库层                        │
│         (TINYINT: 1=启用, 0=禁用)               │
└─────────────────────────────────────────────────┘
```

### 转换映射表

| 前端显示 | el-switch 值 | API 传递值 | 数据库存储 |
|---------|-------------|-----------|----------|
| ✅ 激活  | 'active'    | 1         | 1        |
| ❌ 停用  | 'inactive'  | 0         | 0        |

### 转换时机

1. **提交时** (create/update): 字符串 → 数字
2. **接收时** (getList/handleEdit): 数字 → 字符串
3. **查询时** (filter): 字符串 → 数字
4. **切换时** (statusChange): 字符串 → 数字

---

## 🛡️ 为什么需要转换？

### Element UI 的限制

```vue
<!-- el-switch 只支持字符串或布尔值 -->
<el-switch
  v-model="row.status"
  active-value="active"    ✅ 字符串
  inactive-value="inactive" ✅ 字符串
/>

<!-- ❌ 不支持数字 -->
<el-switch
  v-model="row.status"
  active-value="1"    <!-- 实际是字符串 "1"，不是数字 1 -->
  inactive-value="0"  <!-- 实际是字符串 "0"，不是数字 0 -->
/>
```

### 数据库的要求

```sql
-- MySQL TINYINT 只接受数字
status TINYINT NOT NULL  -- ✅ 必须是 0 或 1
-- ❌ 不接受字符串 'active' 或 'inactive'
```

---

## 🧪 测试验证

### 测试步骤

1. **创建场景测试**:
   - 点击"新建场景"
   - 填写表单，状态选择"激活"
   - 点击"确定"
   - ✅ 应该创建成功，不再报错 400

2. **状态切换测试**:
   - 在列表中切换场景的状态开关
   - ✅ 应该更新成功

3. **编辑场景测试**:
   - 点击"编辑"
   - 状态开关应该显示正确的值
   - 修改并保存
   - ✅ 应该更新成功

4. **状态筛选测试**:
   - 使用状态下拉框筛选
   - 选择"激活"或"停用"
   - ✅ 应该正确过滤

### 预期结果

- ✅ 创建场景成功，返回 200
- ✅ 更新场景成功，返回 200
- ✅ 状态切换正常
- ✅ 编辑时状态显示正确
- ✅ 状态筛选正常工作
- ✅ 无类型错误

---

## 📊 相关问题统计

这是项目中第 **3个** 类型不匹配问题：

| # | 接口 | 字段 | 前端类型 | 后端类型 | 状态 |
|---|------|------|---------|---------|------|
| 1 | `/statistics/popular-tasks` | `limit` | 字符串 "10" | 数字 10 | ✅ 已修复 |
| 2 | `/api/admin/apps` | `client_id` | 字符串 "1" | 数字 1 | ✅ 已修复 |
| 3 | `/api/admin/scenes` | `status` | 字符串 'active' | 数字 1 | ✅ 已修复 |

---

## 💡 最佳实践建议

### 1. 统一状态值定义

创建常量文件 `constants/status.js`:
```javascript
// 场景状态
export const SCENE_STATUS = {
  ACTIVE: 1,
  INACTIVE: 0
}

// 状态转换工具
export const convertStatusToNumber = (status) => {
  return status === 'active' ? SCENE_STATUS.ACTIVE : SCENE_STATUS.INACTIVE
}

export const convertStatusToString = (status) => {
  return status === SCENE_STATUS.ACTIVE ? 'active' : 'inactive'
}
```

### 2. 使用 Mixin 统一处理

```javascript
// mixins/statusConverter.js
export default {
  methods: {
    statusToNumber(status) {
      return status === 'active' ? 1 : 0
    },
    statusToString(status) {
      return status === 1 ? 'active' : 'inactive'
    }
  }
}
```

### 3. 后端返回统一格式

考虑让后端返回更明确的状态字段：
```javascript
{
  status: 1,
  statusText: 'active',  // 额外字段，方便前端使用
  statusLabel: '启用'     // 中文标签
}
```

---

## 📝 经验教训

1. **类型一致性很重要**: 前后端必须约定好数据类型
2. **UI 组件限制**: Element UI 的 el-switch 不直接支持数字
3. **数据转换层必须**: 在数据提交和接收时都需要转换
4. **双向转换**: 不仅要考虑提交时，还要考虑接收和编辑时
5. **测试覆盖全面**: 创建、编辑、切换、筛选都要测试

---

**修复日期**: 2025-10-19  
**影响范围**: 场景管理的所有操作（创建、编辑、删除、状态切换、筛选）  
**修复类型**: 前端数据类型转换（字符串 ↔ 数字）
