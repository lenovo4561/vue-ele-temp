<template>
  <div class="signin-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span class="card-title">签到配置管理</span>
        <el-button
          style="float: right;"
          type="primary"
          icon="el-icon-plus"
          @click="handleCreate"
        >
          新增配置
        </el-button>
      </div>

      <!-- 签到配置列表 -->
      <el-table
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%;"
      >
        <el-table-column label="签到天数" prop="day" align="center" width="100" />
        <el-table-column label="奖励积分" align="center" width="120">
          <template slot-scope="{row}">
            <span style="color: #E6A23C; font-weight: bold;">{{ row.points }}</span>
          </template>
        </el-table-column>
        <el-table-column label="额外奖励" align="center" width="120">
          <template slot-scope="{row}">
            <span v-if="row.bonus > 0" style="color: #67C23A;">+{{ row.bonus }}</span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="是否双倍" align="center" width="100">
          <template slot-scope="{row}">
            <el-tag :type="row.isDouble ? 'success' : 'info'">
              {{ row.isDouble ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="描述" min-width="200">
          <template slot-scope="{row}">
            <span>{{ row.description || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="排序" width="80" align="center">
          <template slot-scope="{row}">
            <span>{{ row.sort }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" width="150" fixed="right">
          <template slot-scope="{row}">
            <el-button
              type="primary"
              size="mini"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="mini"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 统计信息 -->
      <el-card style="margin-top: 20px;">
        <div slot="header">
          <span>签到统计</span>
        </div>
        <el-row :gutter="20">
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">今日签到人数</div>
              <div class="stat-value">{{ statistics.todayCount || 0 }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">累计签到次数</div>
              <div class="stat-value">{{ statistics.totalCount || 0 }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">连续签到用户</div>
              <div class="stat-value">{{ statistics.continuousUsers || 0 }}</div>
            </div>
          </el-col>
          <el-col :span="6">
            <div class="stat-item">
              <div class="stat-label">今日发放积分</div>
              <div class="stat-value">{{ statistics.todayPoints || 0 }}</div>
            </div>
          </el-col>
        </el-row>
      </el-card>
    </el-card>

    <!-- 配置表单对话框 -->
    <el-dialog
      :title="dialogStatus === 'create' ? '新增签到配置' : '编辑签到配置'"
      :visible.sync="dialogFormVisible"
      width="600px"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="left"
        label-width="120px"
      >
        <el-form-item label="签到天数" prop="day">
          <el-input-number v-model="temp.day" :min="1" :max="365" />
          <span style="margin-left: 10px; color: #909399;">第几天签到</span>
        </el-form-item>
        <el-form-item label="基础积分" prop="points">
          <el-input-number v-model="temp.points" :min="0" :max="10000" />
        </el-form-item>
        <el-form-item label="额外奖励">
          <el-input-number v-model="temp.bonus" :min="0" :max="10000" />
          <span style="margin-left: 10px; color: #909399;">额外赠送积分</span>
        </el-form-item>
        <el-form-item label="是否双倍">
          <el-switch
            v-model="temp.isDouble"
            active-text="是"
            inactive-text="否"
          />
          <span style="margin-left: 10px; color: #909399;">双倍积分活动</span>
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="temp.description"
            type="textarea"
            :rows="3"
            placeholder="签到奖励描述，如：连续签到7天额外奖励"
          />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="temp.sort" :min="0" :max="9999" />
          <span style="margin-left: 10px; color: #909399;">数值越大越靠前</span>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogFormVisible = false">取消</el-button>
        <el-button type="primary" @click="saveData">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getSigninConfigs, createSigninConfig, updateSigninConfig, deleteSigninConfig, getSigninStatistics } from '@/api/points/signin'

export default {
  name: 'SigninManagement',
  data() {
    return {
      list: [],
      listLoading: true,
      statistics: {},
      temp: {
        id: undefined,
        day: 1,
        points: 0,
        bonus: 0,
        isDouble: false,
        description: '',
        sort: 0
      },
      dialogFormVisible: false,
      dialogStatus: '',
      rules: {
        day: [{ required: true, message: '请输入签到天数', trigger: 'blur' }],
        points: [{ required: true, message: '请输入奖励积分', trigger: 'blur' }]
      }
    }
  },
  created() {
    this.getList()
    this.getStatistics()
  },
  methods: {
    async getList() {
      this.listLoading = true
      try {
        const response = await getSigninConfigs()
        this.list = response.data
      } catch (error) {
        console.error('获取签到配置失败:', error)
        this.$message.error('获取签到配置失败')
      }
      this.listLoading = false
    },
    async getStatistics() {
      try {
        const response = await getSigninStatistics()
        this.statistics = response.data
      } catch (error) {
        console.error('获取签到统计失败:', error)
      }
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        day: 1,
        points: 0,
        bonus: 0,
        isDouble: false,
        description: '',
        sort: 0
      }
    },
    handleCreate() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    handleEdit(row) {
      this.temp = Object.assign({}, row)
      this.dialogStatus = 'update'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    saveData() {
      this.$refs['dataForm'].validate(async(valid) => {
        if (valid) {
          try {
            if (this.dialogStatus === 'create') {
              await createSigninConfig(this.temp)
              this.$message.success('创建成功')
            } else {
              await updateSigninConfig(this.temp.id, this.temp)
              this.$message.success('更新成功')
            }
            this.dialogFormVisible = false
            this.getList()
            this.getStatistics()
          } catch (error) {
            console.error('保存失败:', error)
            this.$message.error('保存失败')
          }
        }
      })
    },
    handleDelete(row) {
      this.$confirm('确定要删除该配置吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(async() => {
        try {
          await deleteSigninConfig(row.id)
          this.$message.success('删除成功')
          this.getList()
          this.getStatistics()
        } catch (error) {
          console.error('删除失败:', error)
          this.$message.error('删除失败')
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.signin-container {
  padding: 20px;

  .card-title {
    font-size: 18px;
    font-weight: bold;
  }

  .stat-item {
    text-align: center;
    padding: 20px;
    background: #f9f9f9;
    border-radius: 4px;

    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 10px;
    }

    .stat-value {
      font-size: 24px;
      font-weight: bold;
      color: #303133;
    }
  }
}
</style>
