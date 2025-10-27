<template>
  <div class="dashboard-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span class="card-title">积分墙数据总览</span>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          align="right"
          unlink-panels
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
          style="float: right"
          @change="handleDateChange"
        />
      </div>

      <!-- 关键指标卡片 -->
      <el-row :gutter="20" class="stats-row">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">总任务数</div>
            <div class="stat-value">{{ overview.totalTasks || 0 }}</div>
            <div class="stat-desc">
              <span
                :class="overview.tasksTrend >= 0 ? 'trend-up' : 'trend-down'"
              >
                {{ overview.tasksTrend >= 0 ? "↑" : "↓" }}
                {{ Math.abs(overview.tasksTrend || 0) }}%
              </span>
              相比上周
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">任务完成次数</div>
            <div class="stat-value">{{ overview.completedTasks || 0 }}</div>
            <div class="stat-desc">
              <span
                :class="
                  overview.completedTrend >= 0 ? 'trend-up' : 'trend-down'
                "
              >
                {{ overview.completedTrend >= 0 ? "↑" : "↓" }}
                {{ Math.abs(overview.completedTrend || 0) }}%
              </span>
              相比上周
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">发放积分总数</div>
            <div class="stat-value">{{ overview.totalPoints || 0 }}</div>
            <div class="stat-desc">
              <span
                :class="overview.pointsTrend >= 0 ? 'trend-up' : 'trend-down'"
              >
                {{ overview.pointsTrend >= 0 ? "↑" : "↓" }}
                {{ Math.abs(overview.pointsTrend || 0) }}%
              </span>
              相比上周
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-label">活跃用户数</div>
            <div class="stat-value">{{ overview.activeUsers || 0 }}</div>
            <div class="stat-desc">
              <span
                :class="overview.usersTrend >= 0 ? 'trend-up' : 'trend-down'"
              >
                {{ overview.usersTrend >= 0 ? "↑" : "↓" }}
                {{ Math.abs(overview.usersTrend || 0) }}%
              </span>
              相比上周
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 图表区域 -->
      <el-row :gutter="20" class="chart-row">
        <el-col :span="12">
          <div class="chart-container">
            <h3>任务完成趋势</h3>
            <div id="taskTrendChart" style="height: 350px" />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="chart-container">
            <h3>积分发放趋势</h3>
            <div id="pointsTrendChart" style="height: 350px" />
          </div>
        </el-col>
      </el-row>

      <el-row :gutter="20" class="chart-row">
        <el-col :span="12">
          <div class="chart-container">
            <h3>积分来源分布</h3>
            <div id="pointsSourceChart" style="height: 350px" />
          </div>
        </el-col>
        <el-col :span="12">
          <div class="chart-container">
            <h3>热门任务排行 TOP 10</h3>
            <el-table :data="popularTasks" style="width: 100%" max-height="350">
              <el-table-column type="index" label="排名" width="60" />
              <el-table-column prop="title" label="任务名称" />
              <el-table-column
                prop="completeCount"
                label="完成次数"
                width="100"
              />
              <el-table-column
                prop="totalPoints"
                label="发放积分"
                width="100"
              />
            </el-table>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
import * as echarts from "echarts";
import {
  getOverview,
  getTaskTrend,
  getPointsTrend,
  getPointsSourceDistribution,
  getPopularTasks,
} from "@/api/points/statistics";

export default {
  name: "PointsDashboard",
  data() {
    return {
      dateRange: null,
      pickerOptions: {
        shortcuts: [
          {
            text: "最近一周",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近一个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
              picker.$emit("pick", [start, end]);
            },
          },
          {
            text: "最近三个月",
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
              picker.$emit("pick", [start, end]);
            },
          },
        ],
      },
      overview: {},
      popularTasks: [],
      taskTrendChart: null,
      pointsTrendChart: null,
      pointsSourceChart: null,
    };
  },
  mounted() {
    // 默认显示最近7天数据
    const end = new Date();
    const start = new Date();
    start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
    this.dateRange = [start, end];

    this.fetchData();
  },
  beforeDestroy() {
    if (this.taskTrendChart) {
      this.taskTrendChart.dispose();
    }
    if (this.pointsTrendChart) {
      this.pointsTrendChart.dispose();
    }
    if (this.pointsSourceChart) {
      this.pointsSourceChart.dispose();
    }
  },
  methods: {
    handleDateChange() {
      this.fetchData();
    },
    async fetchData() {
      const params = this.getDateParams();
      console.log("📅 查询参数:", params);
      console.log("📅 原始 dateRange:", this.dateRange);

      try {
        // 获取总览数据
        const overviewRes = await getOverview(params);
        this.overview = overviewRes.data || {};

        // 获取任务趋势
        const taskTrendRes = await getTaskTrend(params);
        this.renderTaskTrendChart(taskTrendRes.data || {});

        // 获取积分趋势
        const pointsTrendRes = await getPointsTrend(params);
        console.log("📊 积分趋势数据:", pointsTrendRes.data);
        this.renderPointsTrendChart(pointsTrendRes.data || {});

        // 获取积分来源分布
        const sourceRes = await getPointsSourceDistribution(params);
        console.log("🔍 积分来源分布API响应:", sourceRes);
        console.log("📊 积分来源分布数据:", sourceRes.data);
        console.log(
          "📊 数据类型:",
          typeof sourceRes.data,
          Array.isArray(sourceRes.data)
        );
        console.log("📊 数据长度:", sourceRes.data?.length);
        this.renderPointsSourceChart(sourceRes.data || []);

        // 获取热门任务
        const tasksRes = await getPopularTasks({ ...params, limit: 10 });
        this.popularTasks = tasksRes.data || [];
      } catch (error) {
        console.error("获取数据失败:", error);
        this.$message.error("获取统计数据失败");
      }
    },
    getDateParams() {
      if (!this.dateRange || this.dateRange.length !== 2) {
        return {};
      }
      return {
        startDate: this.dateRange[0].toISOString().split("T")[0],
        endDate: this.dateRange[1].toISOString().split("T")[0],
      };
    },
    renderTaskTrendChart(data) {
      if (!this.taskTrendChart) {
        this.taskTrendChart = echarts.init(
          document.getElementById("taskTrendChart")
        );
      }

      const option = {
        tooltip: {
          trigger: "axis",
        },
        legend: {
          data: ["开始次数", "完成次数"],
        },
        xAxis: {
          type: "category",
          data: data.dates || [],
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            name: "开始次数",
            type: "line",
            data: data.startCounts || [],
            smooth: true,
          },
          {
            name: "完成次数",
            type: "line",
            data: data.completeCounts || [],
            smooth: true,
          },
        ],
      };

      this.taskTrendChart.setOption(option);
    },
    renderPointsTrendChart(data) {
      console.log("📈 渲染积分趋势图:", data);
      console.log("- dates:", data.dates);
      console.log("- points:", data.points);

      if (!this.pointsTrendChart) {
        this.pointsTrendChart = echarts.init(
          document.getElementById("pointsTrendChart")
        );
      }

      const option = {
        tooltip: {
          trigger: "axis",
        },
        xAxis: {
          type: "category",
          data: data.dates || [],
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            name: "发放积分",
            type: "bar",
            data: data.points || [],
            itemStyle: {
              color: "#409EFF",
            },
          },
        ],
      };

      console.log("📊 ECharts配置:", option);
      this.pointsTrendChart.setOption(option);
    },
    renderPointsSourceChart(data) {
      console.log("📊 renderPointsSourceChart 被调用");
      console.log("📊 接收到的数据:", data);
      console.log(
        "📊 数据类型:",
        typeof data,
        "是否数组:",
        Array.isArray(data)
      );
      console.log("📊 数据长度:", data?.length);

      if (!data || data.length === 0) {
        console.warn("⚠️ 积分来源分布没有数据！");
        // 显示空数据提示
        if (!this.pointsSourceChart) {
          this.pointsSourceChart = echarts.init(
            document.getElementById("pointsSourceChart")
          );
        }
        this.pointsSourceChart.setOption({
          title: {
            text: "暂无数据",
            left: "center",
            top: "center",
            textStyle: {
              color: "#999",
              fontSize: 14,
            },
          },
        });
        return;
      }

      if (!this.pointsSourceChart) {
        this.pointsSourceChart = echarts.init(
          document.getElementById("pointsSourceChart")
        );
      }

      const option = {
        tooltip: {
          trigger: "item",
          formatter: (params) => {
            const data = params.data;
            let html = `<div style="padding: 5px;">`;
            html += `<strong>${params.name}</strong><br/>`;
            html += `积分: ${data.value} (${params.percent}%)<br/>`;
            html += `次数: ${data.count}<br/>`;
            if (data.appName) {
              html += `<hr style="margin: 5px 0; border: none; border-top: 1px solid #eee;"/>`;
              html += `<div style="color: #999; font-size: 12px;">`;
              html += `📱 ${data.appName}`;
              if (data.appPlatform) {
                html += ` (${data.appPlatform})`;
              }
              html += `</div>`;
            }
            html += `</div>`;
            return html;
          },
        },
        legend: {
          orient: "vertical",
          left: 10,
          data: data.map((item) => item.name),
          formatter: (name) => {
            const item = data.find((d) => d.name === name);
            if (item && item.appName && item.appName !== "未关联APP") {
              return `${name}\n[${item.appName}]`;
            }
            return name;
          },
        },
        series: [
          {
            name: "积分来源",
            type: "pie",
            radius: ["40%", "70%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "20",
                fontWeight: "bold",
              },
            },
            labelLine: {
              show: false,
            },
            data: data,
          },
        ],
      };

      console.log("📊 饼图配置:", option);
      console.log("📊 图例数据:", option.legend.data);
      console.log("📊 系列数据:", option.series[0].data);
      this.pointsSourceChart.setOption(option);
    },
  },
};
</script>

<style lang="scss" scoped>
.dashboard-container {
  padding: 20px;

  .card-title {
    font-size: 18px;
    font-weight: bold;
  }

  .stats-row {
    margin-bottom: 30px;
  }

  .stat-card {
    padding: 20px;
    background: #f9f9f9;
    border-radius: 4px;
    text-align: center;

    .stat-label {
      font-size: 14px;
      color: #909399;
      margin-bottom: 10px;
    }

    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #303133;
      margin-bottom: 8px;
    }

    .stat-desc {
      font-size: 12px;
      color: #909399;

      .trend-up {
        color: #67c23a;
        margin-right: 4px;
      }

      .trend-down {
        color: #f56c6c;
        margin-right: 4px;
      }
    }
  }

  .chart-row {
    margin-bottom: 20px;
  }

  .chart-container {
    padding: 20px;
    background: #fff;
    border-radius: 4px;
    border: 1px solid #ebeef5;

    h3 {
      margin: 0 0 20px 0;
      font-size: 16px;
      font-weight: bold;
      color: #303133;
    }
  }
}
</style>
