# 任务类型输入方式修改

## 📋 修改说明

将任务管理页面中新建/编辑任务时的"任务类型"字段从**下拉选择**改为**文本输入**。

---

## 🔧 修改内容

### 修改文件
`vue-admin-template/src/views\points\task\index.vue`

### 1. 表单字段修改

**修改前** - 下拉选择框：
```vue
<el-form-item label="任务类型" prop="taskTypeId">
  <el-select v-model="temp.taskTypeId" placeholder="请选择任务类型" style="width: 100%">
    <el-option
      v-for="type in taskTypes"
      :key="type.id"
      :label="type.name"
      :value="type.id"
    />
  </el-select>
</el-form-item>
```

**修改后** - 文本输入框：
```vue
<el-form-item label="任务类型" prop="taskTypeName">
  <el-input v-model="temp.taskTypeName" placeholder="请输入任务类型（如：签到、观看视频、分享等）" />
</el-form-item>
```

### 2. 数据模型修改

添加 `taskTypeName` 字段：

```javascript
temp: {
  id: undefined,
  taskTypeId: null,
  taskTypeName: '',  // ✅ 新增字段
  title: '',
  description: '',
  icon: '',
  jumpUrl: '',
  points: 0,
  dailyLimit: 0,
  totalLimit: 0,
  startTime: null,
  endTime: null,
  sort: 0,
  status: 'active'
}
```

### 3. 验证规则修改

```javascript
// ❌ 修改前
rules: {
  taskTypeId: [{ required: true, message: '请选择任务类型', trigger: 'change' }],
  // ...
}

// ✅ 修改后
rules: {
  taskTypeName: [{ required: true, message: '请输入任务类型', trigger: 'blur' }],
  // ...
}
```

### 4. 编辑逻辑修改

在编辑任务时，从 `taskType` 关联对象提取类型名称：

```javascript
handleEdit(row) {
  this.temp = Object.assign({}, row)
  // ✅ 从 taskType 对象获取类型名称
  this.temp.taskTypeName = row.taskType ? row.taskType.name : ''
  // ...
}
```

---

## 🎯 使用说明

### 新建任务
1. 点击"新建任务"按钮
2. 在"任务类型"字段**直接输入**类型名称
   - 例如：签到、观看视频、分享、评论、点赞等
3. 填写其他必填字段
4. 点击"确定"保存

### 编辑任务
1. 点击任务列表中的"编辑"按钮
2. "任务类型"字段会自动显示当前任务的类型名称
3. 可以直接修改类型名称
4. 点击"确定"保存

---

## ⚠️ 注意事项

### 1. 后端接口兼容性

需要确认后端接口是否支持 `taskTypeName` 字段：

**选项 A：后端已支持直接传递类型名称**
```javascript
// 前端提交
{
  taskTypeName: "签到",
  title: "每日签到",
  // ...
}

// 后端处理
// 自动创建或查找对应的 taskType 记录
```

**选项 B：需要前端查找或创建 taskTypeId**
```javascript
saveData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      const tempData = Object.assign({}, this.temp)
      
      // 查找或创建任务类型
      const taskType = await this.findOrCreateTaskType(tempData.taskTypeName)
      tempData.taskTypeId = taskType.id
      
      // 提交数据
      if (this.dialogStatus === 'create') {
        await createTask(tempData)
      } else {
        await updateTask(tempData.id, tempData)
      }
    }
  })
}
```

### 2. 数据验证

**前端验证**：
- ✅ 必填验证：不能为空
- 建议添加长度限制：1-20 字符
- 建议添加格式验证：只允许中文、字母、数字

```javascript
rules: {
  taskTypeName: [
    { required: true, message: '请输入任务类型', trigger: 'blur' },
    { min: 1, max: 20, message: '长度在 1 到 20 个字符', trigger: 'blur' },
    { pattern: /^[\u4e00-\u9fa5a-zA-Z0-9]+$/, message: '只能包含中文、字母和数字', trigger: 'blur' }
  ]
}
```

### 3. 任务类型管理

虽然改成了输入框，但"任务类型管理"功能仍然保留：
- 用户可以查看所有已创建的任务类型
- 可以统一管理和维护类型列表
- 输入时可以参考现有类型

---

## 🔄 可能的后端改动

如果后端接口不支持直接传递类型名称，需要修改后端逻辑：

### 方案 1: 后端自动处理类型（推荐）

```typescript
// server/src/services/task.service.ts
async createTask(data: any) {
  const transaction = await sequelize.transaction();
  
  try {
    let taskTypeId = data.taskTypeId;
    
    // 如果提供了 taskTypeName，自动查找或创建类型
    if (data.taskTypeName) {
      let taskType = await TaskType.findOne({
        where: { name: data.taskTypeName }
      });
      
      if (!taskType) {
        // 类型不存在，自动创建
        taskType = await TaskType.create({
          name: data.taskTypeName,
          description: `自动创建的任务类型：${data.taskTypeName}`
        }, { transaction });
      }
      
      taskTypeId = taskType.id;
    }
    
    const task = await Task.create({
      ...data,
      taskTypeId
    }, { transaction });
    
    await transaction.commit();
    return task;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
```

### 方案 2: 前端查找或创建类型

```javascript
// vue-admin-template/src/views/points/task/index.vue
async findOrCreateTaskType(typeName) {
  // 1. 查找现有类型
  const existingType = this.taskTypes.find(t => t.name === typeName)
  if (existingType) {
    return existingType
  }
  
  // 2. 创建新类型
  try {
    const response = await createTaskType({
      name: typeName,
      description: `自动创建的任务类型：${typeName}`
    })
    
    // 3. 更新本地类型列表
    await this.getTaskTypes()
    
    return response.data
  } catch (error) {
    console.error('创建任务类型失败:', error)
    throw error
  }
}

saveData() {
  this.$refs['dataForm'].validate(async(valid) => {
    if (valid) {
      const tempData = Object.assign({}, this.temp)
      
      try {
        // 处理任务类型
        if (tempData.taskTypeName) {
          const taskType = await this.findOrCreateTaskType(tempData.taskTypeName)
          tempData.taskTypeId = taskType.id
        }
        
        // 处理日期
        if (this.dateRange && this.dateRange.length === 2) {
          tempData.startTime = this.dateRange[0]
          tempData.endTime = this.dateRange[1]
        }

        // 提交数据
        if (this.dialogStatus === 'create') {
          await createTask(tempData)
          this.$message.success('创建成功')
        } else {
          await updateTask(tempData.id, tempData)
          this.$message.success('更新成功')
        }
        
        this.dialogFormVisible = false
        this.getList()
      } catch (error) {
        console.error('保存失败:', error)
        this.$message.error('保存失败')
      }
    }
  })
}
```

---

## 💡 优化建议

### 1. 添加输入提示

使用 `el-autocomplete` 提供输入建议：

```vue
<el-form-item label="任务类型" prop="taskTypeName">
  <el-autocomplete
    v-model="temp.taskTypeName"
    :fetch-suggestions="queryTaskTypeSearch"
    placeholder="请输入任务类型（如：签到、观看视频、分享等）"
    style="width: 100%"
  />
</el-form-item>
```

```javascript
methods: {
  queryTaskTypeSearch(queryString, cb) {
    const results = queryString
      ? this.taskTypes.filter(type => type.name.includes(queryString))
      : this.taskTypes
    
    cb(results.map(type => ({ value: type.name })))
  }
}
```

### 2. 常用类型快捷选择

```vue
<el-form-item label="任务类型" prop="taskTypeName">
  <el-input v-model="temp.taskTypeName" placeholder="请输入任务类型">
    <el-button slot="append" @click="showCommonTypes">常用类型</el-button>
  </el-input>
  <div v-if="showCommonTypesFlag" style="margin-top: 10px;">
    <el-tag
      v-for="type in commonTypes"
      :key="type"
      style="margin-right: 5px; cursor: pointer;"
      @click="selectCommonType(type)"
    >
      {{ type }}
    </el-tag>
  </div>
</el-form-item>
```

```javascript
data() {
  return {
    commonTypes: ['签到', '观看视频', '分享', '评论', '点赞', '邀请好友'],
    showCommonTypesFlag: false
  }
},
methods: {
  showCommonTypes() {
    this.showCommonTypesFlag = !this.showCommonTypesFlag
  },
  selectCommonType(type) {
    this.temp.taskTypeName = type
    this.showCommonTypesFlag = false
  }
}
```

---

## 🧪 测试检查清单

- [ ] **新建任务**: 输入新的类型名称，确认能成功创建
- [ ] **编辑任务**: 确认类型名称正确显示和修改
- [ ] **表单验证**: 空值、过长值测试
- [ ] **后端接口**: 确认 taskTypeName 字段正确处理
- [ ] **类型列表**: 确认新类型出现在类型管理列表
- [ ] **任务列表**: 确认任务列表中类型显示正确

---

**修改日期**: 2025-10-19  
**修改类型**: UI 组件类型变更（下拉选择 → 文本输入）  
**影响范围**: 任务管理页面的新建/编辑功能
