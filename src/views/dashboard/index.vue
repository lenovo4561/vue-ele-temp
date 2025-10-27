<template>
  <div class="dashboard-container">
    <div class="dashboard-header">
      <h2>数据分析概览</h2>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        @change="handleDateChange"
      />
    </div>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stats-cards">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总任务数</div>
            <div class="stat-value">{{ summary.totalTasks }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总访问次数</div>
            <div class="stat-value">{{ summary.totalVisits }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">总用户数</div>
            <div class="stat-value">{{ summary.totalDevices }}</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-label">平均完成率</div>
            <div class="stat-value">{{ summary.avgCompletionRate }}%</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 任务列表 -->
    <el-card class="task-list-card" shadow="never">
      <div slot="header">
        <span>任务数据明细</span>
      </div>

      <el-table v-loading="loading" :data="taskList" border style="width: 100%">
        <el-table-column
          prop="task_id"
          label="任务ID"
          width="100"
          align="center"
        />
        <el-table-column
          prop="total_visits"
          label="打开次数"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <el-tag type="primary">{{ scope.row.total_visits }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="unique_devices"
          label="用户总数"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <el-tag type="success">{{ scope.row.unique_devices }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="avg_visits_per_device"
          label="平均次数"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <span>{{ scope.row.avg_visits_per_device }}</span>
          </template>
        </el-table-column>
        <el-table-column
          prop="completed_count"
          label="完成次数"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <el-tag type="warning">{{ scope.row.completed_count }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column
          prop="completion_rate"
          label="完成率"
          width="120"
          align="center"
        >
          <template slot-scope="scope">
            <el-progress
              :percentage="parseFloat(scope.row.completion_rate)"
              :color="getProgressColor(parseFloat(scope.row.completion_rate))"
            />
          </template>
        </el-table-column>
        <el-table-column
          prop="avg_stay_duration"
          label="平均停留时长(秒)"
          width="150"
          align="center"
        />
        <el-table-column
          prop="last_view_time"
          label="最后访问时间"
          width="180"
          align="center"
        >
          <template slot-scope="scope">
            {{ formatDate(scope.row.last_view_time) }}
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        :current-page="pagination.page"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.limit"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script>
import { getTaskList } from "@/api/analytics";

export default {
  name: "Dashboard",
  data() {
    return {
      loading: false,
      dateRange: null,
      taskList: [],
      pagination: {
        page: 1,
        limit: 20,
        total: 0,
      },
      summary: {
        totalTasks: 0,
        totalVisits: 0,
        totalDevices: 0,
        avgCompletionRate: 0,
      },
    };
  },
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.loading = true;
      try {
        const params = {
          page: this.pagination.page,
          limit: this.pagination.limit,
        };

        if (this.dateRange && this.dateRange.length === 2) {
          params.startDate = this.dateRange[0];
          params.endDate = this.dateRange[1];
        }

        const res = await getTaskList(params);
        if (res.code === 200) {
          this.taskList = res.data.list || [];
          this.pagination.total = res.data.total || 0;
          this.calculateSummary();
        } else {
          this.$message.error(res.message || "获取数据失败");
        }
      } catch (error) {
        console.error("获取数据失败:", error);
        this.$message.error("获取数据失败");
      } finally {
        this.loading = false;
      }
    },
    calculateSummary() {
      if (this.taskList.length === 0) {
        this.summary = {
          totalTasks: 0,
          totalVisits: 0,
          totalDevices: 0,
          avgCompletionRate: 0,
        };
        return;
      }

      let totalVisits = 0;
      let totalDevices = 0;
      let totalCompletionRate = 0;

      this.taskList.forEach((task) => {
        totalVisits += Number(task.total_visits) || 0;
        totalDevices += Number(task.unique_devices) || 0;
        totalCompletionRate += parseFloat(task.completion_rate) || 0;
      });

      this.summary = {
        totalTasks: this.pagination.total,
        totalVisits: totalVisits,
        totalDevices: totalDevices,
        avgCompletionRate:
          this.taskList.length > 0
            ? (totalCompletionRate / this.taskList.length).toFixed(2)
            : 0,
      };
    },
    handleDateChange() {
      this.pagination.page = 1;
      this.fetchData();
    },
    handleSizeChange(val) {
      this.pagination.limit = val;
      this.pagination.page = 1;
      this.fetchData();
    },
    handleCurrentChange(val) {
      this.pagination.page = val;
      this.fetchData();
    },
    formatDate(date) {
      if (!date) return "-";
      return new Date(date).toLocaleString("zh-CN");
    },
    getProgressColor(percentage) {
      if (percentage >= 80) return "#67C23A";
      if (percentage >= 60) return "#E6A23C";
      if (percentage >= 40) return "#F56C6C";
      return "#909399";
    },
  },
};
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;
  background: #f0f2f5;
  min-height: calc(100vh - 50px);

  .dashboard-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    h2 {
      margin: 0;
      font-size: 24px;
      color: #303133;
    }
  }

  .stats-cards {
    margin-bottom: 20px;

    .stat-item {
      text-align: center;
      padding: 20px 0;

      .stat-label {
        font-size: 14px;
        color: #909399;
        margin-bottom: 10px;
      }

      .stat-value {
        font-size: 32px;
        font-weight: bold;
        color: #303133;
      }
    }
  }

  .task-list-card {
    .el-pagination {
      margin-top: 20px;
      text-align: right;
    }
  }
}
</style>
