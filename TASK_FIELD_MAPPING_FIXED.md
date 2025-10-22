# 任务字段映射问题修复文档

## 📋 问题描述

**现象**: 任务创建后，部分字段未能正确写入数据库  
**根本原因**: 前端字段名与后端数据库字段名不一致，导致字段映射错误

---

## 🔍 字段对比分析

### 前端 vs 后端字段映射

| 前端字段 | 后端字段 | 数据库字段 | 状态 | 说明 |
|---------|---------|-----------|------|------|
| `taskTypeId` | `taskTypeId` | `task_type_id` | ✅ | 正确 |
| `title` | `title` | `title` | ✅ | 正确 |
| `description` | `description` | `description` | ✅ | 正确 |
| `icon` | `icon` | `icon` | ✅ | 正确 |
| **`points`** | **`rewardPoints`** | `reward_points` | ❌ | **字段名不匹配** |
| `dailyLimit` | `dailyLimit` | `daily_limit` | ✅ | 正确 |
| `totalLimit` | `totalLimit` | `total_limit` | ✅ | 正确 |
| `startTime` | `startTime` | `start_time` | ✅ | 正确 |
| `endTime` | `endTime` | `end_time` | ✅ | 正确 |
| `sort` | `sort` | `sort` | ✅ | 正确 |
| **`status`** | `status` | `status` | ❌ | **类型不匹配**（字符串 vs 数字） |
| - | **`targetCount`** | `target_count` | ❌ | **前端缺失** |
| - | **`isNewbie`** | `is_newbie` | ❌ | **前端缺失** |
| - | **`requireLogin`** | `require_login` | ❌ | **前端缺失** |
| - | **`priority`** | `priority` | ❌ | **前端缺失** |
| `jumpUrl` | - | - | ⚠️ | **后端不支持** |

---

## 🐛 具体问题

### 1. 奖励积分字段名不匹配

**前端**: `points`  
**后端**: `rewardPoints`  
**影响**: 积分值未写入数据库，默认为 0

```javascript
// ❌ 错误：前端直接传 points
{
  points: 10
}

// ✅ 正确：需要转换为 rewardPoints
{
  rewardPoints: 10
}
```

### 2. 状态字段类型不匹配

**前端**: `'active'` / `'inactive'` (字符串)  
**后端**: `1` / `0` (数字)  
**影响**: 状态值无法正确写入，导致任务无法显示

```javascript
// ❌ 错误：前端传字符串
{
  status: 'active'
}

// ✅ 正确：需要转换为数字
{
  status: 1  // active
  status: 0  // inactive
}
```

### 3. 缺少必需字段

后端模型中定义了默认值，但前端未传递，可能导致业务逻辑问题：

- **`targetCount`** (目标完成次数): 默认 1
- **`isNewbie`** (是否新手任务): 默认 0
- **`requireLogin`** (是否需要登录): 默认 0
- **`priority`** (优先级): 默认 0

### 4. 不支持的字段

前端表单有 `jumpUrl` 字段，但后端数据库没有对应字段。

---

## ✅ 解决方案

### 修改 1: saveData 方法 - 字段映射转换

```javascript
saveData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      const tempData = Object.assign({}, this.temp)
      
      // 处理日期范围
      if (this.dateRange && this.dateRange.length === 2) {
        tempData.startTime = this.dateRange[0]
        tempData.endTime = this.dateRange[1]
      }

      try {
        // 处理任务类型
        if (tempData.taskTypeName) {
          const taskType = await this.findOrCreateTaskType(tempData.taskTypeName)
          tempData.taskTypeId = taskType.id
        }
        delete tempData.taskTypeName

        // ✅ 字段映射转换：前端字段名 → 后端字段名
        const submitData = {
          taskTypeId: tempData.taskTypeId,
          title: tempData.title,
          description: tempData.description || '',
          icon: tempData.icon || '',
          rewardPoints: tempData.points || 0, // ✅ points → rewardPoints
          targetCount: tempData.targetCount || 1, // ✅ 目标完成次数
          dailyLimit: tempData.dailyLimit || null,
          totalLimit: tempData.totalLimit || null,
          isNewbie: tempData.isNewbie || 0, // ✅ 是否新手任务
          requireLogin: tempData.requireLogin || 0, // ✅ 是否需要登录
          priority: tempData.priority || 0, // ✅ 优先级
          startTime: tempData.startTime || null,
          endTime: tempData.endTime || null,
          status: tempData.status === 'active' ? 1 : 0, // ✅ 字符串 → 数字
          sort: tempData.sort || 0,
          extraConfig: tempData.extraConfig || null
        }

        // 编辑时需要传递 ID
        if (this.dialogStatus === 'update') {
          submitData.id = tempData.id
        }

        console.log('提交的任务数据:', submitData)

        if (this.dialogStatus === 'create') {
          await createTask(submitData)
          this.$message.success('创建成功')
        } else {
          await updateTask(submitData.id, submitData)
          this.$message.success('更新成功')
        }
        
        this.dialogFormVisible = false
        this.getList()
        this.getTaskTypes()
      } catch (error) {
        console.error('保存失败:', error)
        this.$message.error(error.response?.data?.message || '保存失败')
      }
    }
  })
}
```

### 修改 2: handleEdit 方法 - 反向映射

```javascript
handleEdit(row) {
  // ✅ 字段映射转换：后端字段名 → 前端字段名
  this.temp = Object.assign({}, row, {
    points: row.rewardPoints, // ✅ rewardPoints → points
    status: row.status === 1 ? 'active' : 'inactive' // ✅ 数字 → 字符串
  })
  
  this.temp.taskTypeName = row.taskType ? row.taskType.name : ''
  
  if (row.startTime && row.endTime) {
    this.dateRange = [row.startTime, row.endTime]
  } else {
    this.dateRange = null
  }
  
  this.dialogStatus = 'update'
  this.dialogFormVisible = true
  this.$nextTick(() => {
    this.$refs['dataForm'].clearValidate()
  })
}
```

### 修改 3: 表格显示字段

```vue
<!-- ✅ 奖励积分显示 -->
<el-table-column label="奖励积分" width="100" align="center">
  <template slot-scope="{row}">
    <span style="color: #E6A23C; font-weight: bold;">{{ row.rewardPoints }}</span>
  </template>
</el-table-column>

<!-- ✅ 状态开关 -->
<el-table-column label="状态" width="100" align="center">
  <template slot-scope="{row}">
    <el-switch
      :value="row.status === 1"
      @change="handleStatusChange(row, $event)"
    />
  </template>
</el-table-column>
```

### 修改 4: 状态更新方法

```javascript
async handleStatusChange(row, newValue) {
  const oldStatus = row.status
  const newStatus = newValue ? 1 : 0
  
  try {
    // 后端接口需要 ids 数组和 status
    await updateTaskStatus({ ids: [row.id], status: newStatus })
    row.status = newStatus
    this.$message.success('状态更新成功')
  } catch (error) {
    console.error('状态更新失败:', error)
    this.$message.error('状态更新失败')
  }
}
```

---

## 🔄 完整的字段映射流程

### 创建任务流程

```
1. 用户填写表单
   ├─ 任务类型: "签到" (taskTypeName)
   ├─ 任务标题: "每日签到"
   ├─ 奖励积分: 10 (points)
   └─ 状态: "active" (status)

2. 点击确定 → saveData()
   ↓
3. 转换任务类型名称为 ID
   taskTypeName "签到" → taskTypeId 5
   ↓
4. 字段映射转换
   {
     taskTypeId: 5,
     title: "每日签到",
     rewardPoints: 10,        ← points
     targetCount: 1,          ← 补充默认值
     isNewbie: 0,             ← 补充默认值
     requireLogin: 0,         ← 补充默认值
     priority: 0,             ← 补充默认值
     status: 1,               ← 'active' → 1
     sort: 0,
     ...
   }
   ↓
5. 提交到后端
   POST /api/tasks
   ↓
6. 写入数据库
   INSERT INTO tasks (
     task_type_id,
     title,
     reward_points,     ✅ 正确
     target_count,      ✅ 正确
     is_newbie,         ✅ 正确
     require_login,     ✅ 正确
     priority,          ✅ 正确
     status,            ✅ 正确 (1)
     sort,
     ...
   )
```

### 编辑任务流程

```
1. 后端返回数据
   {
     id: 1,
     rewardPoints: 10,
     status: 1,
     taskType: { id: 5, name: "签到" },
     ...
   }
   ↓
2. handleEdit() 反向映射
   {
     id: 1,
     points: 10,              ← rewardPoints
     status: 'active',        ← 1 → 'active'
     taskTypeName: "签到",    ← taskType.name
     ...
   }
   ↓
3. 用户编辑表单
   修改积分: 10 → 20
   ↓
4. 保存时再次正向映射
   {
     rewardPoints: 20,        ← points
     status: 1,               ← 'active' → 1
     ...
   }
   ↓
5. 提交到后端
   PUT /api/tasks/1
```

---

## 📊 后端数据库模型定义

```typescript
// server/src/models/task.model.ts
interface TaskAttributes {
  id: number;
  appId?: number;
  taskTypeId: number;           // ✅ 任务类型ID
  title: string;                // ✅ 任务标题
  description?: string;         // ✅ 任务描述
  icon?: string;                // ✅ 任务图标
  rewardPoints: number;         // ⚠️ 奖励积分（注意字段名）
  targetCount: number;          // ⚠️ 目标完成次数（前端需补充）
  dailyLimit?: number;          // ✅ 每日限制
  totalLimit?: number;          // ✅ 总限制
  isNewbie: number;             // ⚠️ 是否新手任务（前端需补充）
  requireLogin: number;         // ⚠️ 是否需要登录（前端需补充）
  priority: number;             // ⚠️ 优先级（前端需补充）
  startTime?: Date;             // ✅ 开始时间
  endTime?: Date;               // ✅ 结束时间
  status: number;               // ⚠️ 状态（0/1 而非 'active'/'inactive'）
  sort: number;                 // ✅ 排序
  extraConfig?: any;            // ✅ 额外配置
}
```

---

## 🎯 测试验证

### 测试步骤

1. **新建任务测试**:
   - 填写任务类型: "测试任务"
   - 填写任务标题: "测试创建"
   - 设置奖励积分: 50
   - 设置状态: 启用
   - 提交

2. **检查数据库**:
   ```sql
   SELECT 
     id, 
     task_type_id,
     title,
     reward_points,  -- ✅ 应该是 50
     target_count,   -- ✅ 应该是 1
     status,         -- ✅ 应该是 1
     is_newbie,      -- ✅ 应该是 0
     require_login,  -- ✅ 应该是 0
     priority        -- ✅ 应该是 0
   FROM tasks
   ORDER BY id DESC
   LIMIT 1;
   ```

3. **编辑任务测试**:
   - 点击编辑按钮
   - 检查积分字段是否正确显示: 50
   - 检查状态开关是否打开: 启用
   - 修改积分: 50 → 100
   - 保存

4. **状态切换测试**:
   - 点击状态开关
   - 检查是否成功切换
   - 刷新页面，确认状态保持

### 预期结果

- ✅ 积分正确写入 `reward_points` 字段
- ✅ 状态正确写入 `status` 字段（1 或 0）
- ✅ 必填字段自动补充默认值
- ✅ 编辑时字段正确回显
- ✅ 状态开关正常工作

---

## 🔧 后续优化建议

### 1. 统一字段命名规范

**选项 A**: 后端改用驼峰命名（推荐）
```typescript
// 后端模型使用驼峰命名，与前端一致
{
  rewardPoints: number  // 前端也用 rewardPoints
}
```

**选项 B**: 前端改用下划线命名
```javascript
// 前端也用下划线命名，与数据库一致
{
  reward_points: number
}
```

**当前方案**: 在交互层做映射转换（已实现）
```javascript
// 前后端字段名不同时，在 saveData 和 handleEdit 中转换
```

### 2. 使用字段映射配置

创建统一的字段映射配置文件：

```javascript
// src/utils/fieldMapping.js
export const taskFieldMapping = {
  // 前端 → 后端
  toBackend: {
    points: 'rewardPoints',
    status: (val) => val === 'active' ? 1 : 0
  },
  // 后端 → 前端
  toFrontend: {
    rewardPoints: 'points',
    status: (val) => val === 1 ? 'active' : 'inactive'
  }
}

// 使用方式
import { mapFieldsToBackend, mapFieldsToFrontend } from '@/utils/fieldMapping'

const submitData = mapFieldsToBackend(tempData, taskFieldMapping)
const editData = mapFieldsToFrontend(row, taskFieldMapping)
```

### 3. 增强表单字段

考虑在前端表单中添加以下字段：

```vue
<el-form-item label="目标次数">
  <el-input-number v-model="temp.targetCount" :min="1" :max="1000" />
  <span>完成多少次算完成任务</span>
</el-form-item>

<el-form-item label="新手任务">
  <el-switch v-model="temp.isNewbie" :active-value="1" :inactive-value="0" />
</el-form-item>

<el-form-item label="需要登录">
  <el-switch v-model="temp.requireLogin" :active-value="1" :inactive-value="0" />
</el-form-item>

<el-form-item label="优先级">
  <el-input-number v-model="temp.priority" :min="0" :max="100" />
  <span>数值越大优先级越高</span>
</el-form-item>
```

### 4. 类型定义

使用 TypeScript 定义任务类型：

```typescript
// types/task.ts
export interface Task {
  id?: number
  taskTypeId: number
  title: string
  description?: string
  icon?: string
  rewardPoints: number  // ✅ 明确使用 rewardPoints
  targetCount: number
  dailyLimit?: number
  totalLimit?: number
  isNewbie: number
  requireLogin: number
  priority: number
  startTime?: string
  endTime?: string
  status: number  // ✅ 明确使用数字类型
  sort: number
  extraConfig?: any
}

export interface TaskFormData {
  // 前端表单使用的类型
  points: number  // 映射到 rewardPoints
  status: 'active' | 'inactive'  // 映射到 1/0
  // ...
}
```

---

## 📝 注意事项

1. **不要直接传递 temp 对象**
   ```javascript
   // ❌ 错误
   await createTask(this.temp)
   
   // ✅ 正确
   const submitData = { /* 映射后的字段 */ }
   await createTask(submitData)
   ```

2. **状态字段类型检查**
   ```javascript
   // 确保后端接收的是数字
   status: tempData.status === 'active' ? 1 : 0
   
   // 确保前端显示的是布尔值
   :value="row.status === 1"
   ```

3. **可选字段的处理**
   ```javascript
   // 空值使用 null 而不是 undefined
   dailyLimit: tempData.dailyLimit || null
   
   // 数字 0 需要特殊处理
   dailyLimit: tempData.dailyLimit ?? null
   ```

4. **日期格式**
   ```javascript
   // 使用 ISO 格式或 'yyyy-MM-dd' 格式
   value-format="yyyy-MM-dd"
   ```

---

**修复日期**: 2025-10-19  
**问题类型**: 字段映射不一致 + 类型不匹配 + 字段缺失  
**修复方式**: 在前端增加字段映射转换层  
**影响范围**: 任务创建、编辑、状态切换
