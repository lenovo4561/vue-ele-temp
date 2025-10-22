<template>
  <div class="points-container">
    <el-card class="box-card">
      <!-- 统计卡片 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="8">
          <div class="stat-card">
            <div class="stat-label">今日发放积分</div>
            <div class="stat-value">{{ statistics.todayPoints || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card">
            <div class="stat-label">累计发放积分</div>
            <div class="stat-value">{{ statistics.totalPoints || 0 }}</div>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="stat-card">
            <div class="stat-label">活跃用户数</div>
            <div class="stat-value">{{ statistics.activeUsers || 0 }}</div>
          </div>
        </el-col>
      </el-row>

      <!-- 搜索栏 -->
      <div class="filter-container">
        <el-input
          v-model="listQuery.userId"
          placeholder="用户ID"
          style="width: 150px;"
          class="filter-item"
        />
        <el-select
          v-model="listQuery.changeType"
          placeholder="变动类型"
          clearable
          style="width: 150px"
          class="filter-item"
        >
          <el-option label="增加" value="add" />
          <el-option label="扣减" value="subtract" />
          <el-option label="冻结" value="freeze" />
          <el-option label="解冻" value="unfreeze" />
        </el-select>
        <el-select
          v-model="listQuery.source"
          placeholder="积分来源"
          clearable
          style="width: 150px"
          class="filter-item"
        >
          <el-option label="任务奖励" value="task" />
          <el-option label="签到奖励" value="signin" />
          <el-option label="广告奖励" value="ad" />
          <el-option label="管理员调整" value="admin" />
          <el-option label="系统赠送" value="system" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="filter-item"
        />
        <el-button
          class="filter-item"
          type="primary"
          icon="el-icon-search"
          @click="handleFilter"
        >
          搜索
        </el-button>
        <el-button
          class="filter-item"
          type="success"
          icon="el-icon-plus"
          @click="handleAdjust"
        >
          手动调整积分
        </el-button>
        <el-button
          class="filter-item"
          type="warning"
          icon="el-icon-download"
          @click="handleExport"
        >
          导出记录
        </el-button>
      </div>

      <!-- 表格 -->
      <el-table
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%;"
      >
        <el-table-column label="记录ID" prop="id" align="center" width="80" />
        <el-table-column label="用户ID" prop="userId" align="center" width="100" />
        <el-table-column label="变动类型" width="100" align="center">
          <template slot-scope="{row}">
            <el-tag :type="getChangeTypeTag(row.changeType)">
              {{ getChangeTypeName(row.changeType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="积分变动" width="120" align="center">
          <template slot-scope="{row}">
            <span
              :style="{color: row.changeType === 'add' ? '#67C23A' : '#F56C6C', fontWeight: 'bold'}"
            >
              {{ row.changeType === 'add' ? '+' : '-' }}{{ Math.abs(row.points) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="变动前" width="100" align="center">
          <template slot-scope="{row}">
            <span>{{ row.beforePoints }}</span>
          </template>
        </el-table-column>
        <el-table-column label="变动后" width="100" align="center">
          <template slot-scope="{row}">
            <span>{{ row.afterPoints }}</span>
          </template>
        </el-table-column>
        <el-table-column label="积分来源" width="120" align="center">
          <template slot-scope="{row}">
            <el-tag type="info">{{ getSourceName(row.source) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="来源ID" width="100" align="center">
          <template slot-scope="{row}">
            <span>{{ row.sourceId || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="200">
          <template slot-scope="{row}">
            <span>{{ row.remark || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作时间" width="160" align="center">
          <template slot-scope="{row}">
            <span>{{ row.createdAt }}</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="listQuery.page"
        :limit.sync="listQuery.limit"
        @pagination="getList"
      />
    </el-card>

    <!-- 手动调整积分对话框 -->
    <el-dialog
      title="手动调整积分"
      :visible.sync="adjustDialogVisible"
      width="500px"
    >
      <el-form
        ref="adjustForm"
        :rules="adjustRules"
        :model="adjustData"
        label-width="100px"
      >
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="adjustData.userId" placeholder="请输入用户ID" />
        </el-form-item>
        <el-form-item label="调整类型" prop="changeType">
          <el-radio-group v-model="adjustData.changeType">
            <el-radio label="add">增加积分</el-radio>
            <el-radio label="subtract">扣减积分</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分数量" prop="points">
          <el-input-number v-model="adjustData.points" :min="1" :max="100000" />
        </el-form-item>
        <el-form-item label="调整原因" prop="remark">
          <el-input
            v-model="adjustData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入调整原因"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitAdjust">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getPointsLogs, getPointsStatistics, adminAdjustPoints } from '@/api/points/points'
import Pagination from '@/components/Pagination'

export default {
  name: 'PointsManagement',
  components: { Pagination },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      statistics: {},
      listQuery: {
        page: 1,
        limit: 10,
        userId: null,
        changeType: null,
        source: null,
        startDate: null,
        endDate: null
      },
      dateRange: null,
      adjustDialogVisible: false,
      adjustData: {
        userId: null,
        changeType: 'add',
        points: 0,
        remark: ''
      },
      adjustRules: {
        userId: [{ required: true, message: '请输入用户ID', trigger: 'blur' }],
        points: [{ required: true, message: '请输入积分数量', trigger: 'blur' }],
        remark: [{ required: true, message: '请输入调整原因', trigger: 'blur' }]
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

      // 处理日期
      if (this.dateRange && this.dateRange.length === 2) {
        this.listQuery.startDate = this.dateRange[0]
        this.listQuery.endDate = this.dateRange[1]
      } else {
        this.listQuery.startDate = null
        this.listQuery.endDate = null
      }

      try {
        const response = await getPointsLogs(this.listQuery)
        this.list = response.data.list
        this.total = response.data.total
      } catch (error) {
        console.error('获取积分记录失败:', error)
        this.$message.error('获取积分记录失败')
      }
      this.listLoading = false
    },
    async getStatistics() {
      try {
        const response = await getPointsStatistics()
        this.statistics = response.data
      } catch (error) {
        console.error('获取积分统计失败:', error)
      }
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    getChangeTypeName(type) {
      const map = {
        'add': '增加',
        'subtract': '扣减',
        'freeze': '冻结',
        'unfreeze': '解冻'
      }
      return map[type] || type
    },
    getChangeTypeTag(type) {
      const map = {
        'add': 'success',
        'subtract': 'danger',
        'freeze': 'warning',
        'unfreeze': 'info'
      }
      return map[type] || 'info'
    },
    getSourceName(source) {
      const map = {
        'task': '任务奖励',
        'signin': '签到奖励',
        'ad': '广告奖励',
        'admin': '管理员调整',
        'system': '系统赠送'
      }
      return map[source] || source
    },
    handleAdjust() {
      this.adjustData = {
        userId: null,
        changeType: 'add',
        points: 0,
        remark: ''
      }
      this.adjustDialogVisible = true
      this.$nextTick(() => {
        this.$refs['adjustForm'].clearValidate()
      })
    },
    submitAdjust() {
      this.$refs['adjustForm'].validate(async(valid) => {
        if (valid) {
          try {
            await adminAdjustPoints(this.adjustData)
            this.$message.success('积分调整成功')
            this.adjustDialogVisible = false
            this.getList()
            this.getStatistics()
          } catch (error) {
            console.error('积分调整失败:', error)
            this.$message.error('积分调整失败')
          }
        }
      })
    },
    handleExport() {
      this.$message.info('导出功能开发中...')
      // TODO: 实现导出功能
    }
  }
}
</script>

<style lang="scss" scoped>
.points-container {
  padding: 20px;

  .stats-row {
    margin-bottom: 30px;
  }

  .stat-card {
    padding: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 8px;
    text-align: center;
    color: white;

    .stat-label {
      font-size: 14px;
      margin-bottom: 10px;
      opacity: 0.9;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
    }
  }

  .filter-container {
    margin-bottom: 20px;

    .filter-item {
      margin-right: 10px;
      margin-bottom: 10px;
    }
  }
}
</style>
