<template>
  <div class="analytics-container">
    <el-card class="filter-card">
      <el-form :inline="true" :model="filters" class="filter-form">
        <el-form-item label="任务筛选">
          <el-select
            v-model="filters.taskId"
            placeholder="选择任务"
            clearable
            filterable
            @change="handleTaskChange"
          >
            <el-option
              v-for="task in taskList"
              :key="task.task_id"
              :label="`任务${task.task_id} (${task.total_visits}次浏览)`"
              :value="task.task_id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="时间范围">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            @change="loadData"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据概览 -->
    <el-row :gutter="20" v-if="analytics.overview">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon page-views">📊</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.total_views || 0 }}
          </div>
          <div class="stat-label">总浏览次数</div>
          <div class="stat-sub">
            独立会话: {{ analytics.overview.pageViews.unique_sessions || 0 }}
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon users">👥</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.unique_users || 0 }}
          </div>
          <div class="stat-label">独立用户数</div>
          <div class="stat-sub">
            独立IP: {{ analytics.overview.pageViews.unique_ips || 0 }}
          </div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon clicks">👆</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.total_views || 0 }}
          </div>
          <div class="stat-label">总点击次数</div>
          <div class="stat-sub">
            独立会话: {{ analytics.overview.pageViews.unique_sessions || 0 }}
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 第二行统计数据 -->
    <el-row :gutter="20" style="margin-top: 20px" v-if="analytics.overview">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon average">📈</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.avg_visits_per_user || "0.00" }}
          </div>
          <div class="stat-label">平均次数</div>
          <div class="stat-sub">每用户平均打开次数</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon completed">✅</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.completed_count || 0 }}
          </div>
          <div class="stat-label">完成次数</div>
          <div class="stat-sub">停留15秒以上</div>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-icon rate">🎯</div>
          <div class="stat-value">
            {{ analytics.overview.pageViews.completion_rate || "0.00" }}%
          </div>
          <div class="stat-label">完成率</div>
          <div class="stat-sub">完成次数 / 总次数</div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 性能指标 -->
    <el-row :gutter="20" style="margin-top: 20px" v-if="analytics.overview">
      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>平均性能指标</span>
          </div>
          <div class="performance-metrics">
            <div class="metric-item">
              <span class="metric-label">平均加载时间:</span>
              <span class="metric-value">
                {{ formatTime(analytics.overview.pageViews.avg_load_time) }}
              </span>
            </div>
            <div class="metric-item">
              <span class="metric-label">平均停留时长:</span>
              <span class="metric-value">
                {{ formatTime(analytics.overview.pageViews.avg_stay_duration) }}
              </span>
            </div>
          </div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>设备类型分布</span>
          </div>
          <div ref="deviceChart" style="height: 200px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 操作系统和浏览器分布 -->
    <el-row :gutter="20" style="margin-top: 20px" v-if="analytics.distribution">
      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>操作系统分布</span>
          </div>
          <div ref="osChart" style="height: 300px"></div>
        </el-card>
      </el-col>

      <el-col :span="12">
        <el-card>
          <div slot="header">
            <span>浏览器分布</span>
          </div>
          <div ref="browserChart" style="height: 300px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 国家分布图表 -->
    <el-row :gutter="20" style="margin-top: 20px" v-if="analytics.distribution">
      <el-col :span="24">
        <el-card>
          <div slot="header">
            <span>🌍 用户国家分布（流量源头分析）</span>
          </div>
          <div ref="countryChart" style="height: 400px"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表 -->
    <el-card style="margin-top: 20px" v-if="analytics.trend">
      <div slot="header">
        <span>浏览趋势</span>
      </div>
      <div ref="trendChart" style="height: 400px"></div>
    </el-card>
  </div>
</template>

<script>
import * as echarts from "echarts";
import { getTaskAnalytics, getTaskList } from "@/api/analytics";

export default {
  name: "AnalyticsDashboard",
  data() {
    return {
      filters: {
        taskId: null,
        dateRange: null,
      },
      taskList: [],
      analytics: {
        overview: null,
        distribution: null,
        trend: null,
      },
      charts: {
        device: null,
        os: null,
        browser: null,
        country: null,
        trend: null,
      },
    };
  },
  mounted() {
    this.loadTaskList();
  },
  beforeDestroy() {
    // 销毁图表实例
    Object.values(this.charts).forEach((chart) => {
      if (chart) chart.dispose();
    });
  },
  methods: {
    async loadTaskList() {
      try {
        const res = await getTaskList();
        if (res.code === 200) {
          this.taskList = res.data.list;
          // 默认选择任务 17
          this.filters.taskId = 17;
          this.loadData();
        }
      } catch (error) {
        console.error("加载任务列表失败:", error);
        this.$message.error("加载任务列表失败");
      }
    },

    async loadData() {
      if (!this.filters.taskId) {
        this.$message.warning("请选择任务");
        return;
      }

      try {
        const params = {};
        if (this.filters.dateRange && this.filters.dateRange.length === 2) {
          params.startDate = this.filters.dateRange[0];
          params.endDate = this.filters.dateRange[1];
        }

        const res = await getTaskAnalytics(this.filters.taskId, params);
        if (res.code === 200) {
          this.analytics = res.data;
          this.$nextTick(() => {
            this.renderCharts();
          });
        }
      } catch (error) {
        console.error("加载数据失败:", error);
        this.$message.error("加载数据失败");
      }
    },

    handleTaskChange() {
      this.loadData();
    },

    resetFilters() {
      this.filters.dateRange = null;
      if (this.filters.taskId) {
        this.loadData();
      }
    },

    renderCharts() {
      this.renderDeviceChart();
      this.renderOSChart();
      this.renderBrowserChart();
      this.renderCountryChart();
      this.renderTrendChart();
    },

    renderDeviceChart() {
      if (!this.$refs.deviceChart) return;

      if (this.charts.device) {
        this.charts.device.dispose();
      }

      this.charts.device = echarts.init(this.$refs.deviceChart);

      const data = this.analytics.distribution.devices.map((item) => ({
        name: item.device_type || "Unknown",
        value: item.count,
      }));

      const option = {
        tooltip: {
          trigger: "item",
          formatter: "{b}: {c} ({d}%)",
        },
        series: [
          {
            type: "pie",
            radius: "60%",
            data: data,
            emphasis: {
              itemStyle: {
                shadowBlur: 10,
                shadowOffsetX: 0,
                shadowColor: "rgba(0, 0, 0, 0.5)",
              },
            },
          },
        ],
      };

      this.charts.device.setOption(option);
    },

    renderOSChart() {
      if (!this.$refs.osChart) return;

      if (this.charts.os) {
        this.charts.os.dispose();
      }

      this.charts.os = echarts.init(this.$refs.osChart);

      const data = this.analytics.distribution.os;
      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
        },
        xAxis: {
          type: "category",
          data: data.map((item) => item.os_type || "Unknown"),
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            type: "bar",
            data: data.map((item) => item.count),
            itemStyle: {
              color: "#5470c6",
            },
          },
        ],
      };

      this.charts.os.setOption(option);
    },

    renderBrowserChart() {
      if (!this.$refs.browserChart) return;

      if (this.charts.browser) {
        this.charts.browser.dispose();
      }

      this.charts.browser = echarts.init(this.$refs.browserChart);

      const data = this.analytics.distribution.browsers;
      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "shadow",
          },
        },
        xAxis: {
          type: "category",
          data: data.map((item) => item.browser_type || "Unknown"),
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            type: "bar",
            data: data.map((item) => item.count),
            itemStyle: {
              color: "#91cc75",
            },
          },
        ],
      };

      this.charts.browser.setOption(option);
    },

    renderCountryChart() {
      if (!this.$refs.countryChart) return;

      if (this.charts.country) {
        this.charts.country.dispose();
      }

      this.charts.country = echarts.init(this.$refs.countryChart);

      const data = this.analytics.distribution.countries || [];
      const chartData = data.map((item) => ({
        name: item.country || item.country_code || "Unknown",
        value: item.count,
      }));

      const option = {
        title: {
          text: "访问用户国家分布",
          left: "center",
        },
        tooltip: {
          trigger: "item",
          formatter: function (params) {
            const item = data[params.dataIndex];
            return `${params.name}<br/>访问次数: ${
              params.value
            }<br/>独立用户: ${item.unique_users || 0}`;
          },
        },
        legend: {
          orient: "vertical",
          left: "left",
          top: "middle",
        },
        series: [
          {
            name: "国家分布",
            type: "pie",
            radius: ["40%", "70%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 10,
              borderColor: "#fff",
              borderWidth: 2,
            },
            label: {
              show: true,
              formatter: "{b}: {d}%",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: 16,
                fontWeight: "bold",
              },
            },
            data: chartData,
          },
        ],
      };

      this.charts.country.setOption(option);
    },

    renderTrendChart() {
      if (!this.$refs.trendChart) return;

      if (this.charts.trend) {
        this.charts.trend.dispose();
      }

      this.charts.trend = echarts.init(this.$refs.trendChart);

      const data = this.analytics.trend;
      const option = {
        tooltip: {
          trigger: "axis",
        },
        legend: {
          data: ["浏览次数", "独立会话"],
        },
        xAxis: {
          type: "category",
          data: data.map((item) => item.date),
        },
        yAxis: {
          type: "value",
        },
        series: [
          {
            name: "浏览次数",
            type: "line",
            data: data.map((item) => item.views),
            smooth: true,
            itemStyle: {
              color: "#5470c6",
            },
          },
          {
            name: "独立会话",
            type: "line",
            data: data.map((item) => item.sessions),
            smooth: true,
            itemStyle: {
              color: "#91cc75",
            },
          },
        ],
      };

      this.charts.trend.setOption(option);
    },

    formatTime(ms) {
      if (!ms) return "0s";
      const seconds = Math.floor(ms / 1000);
      if (seconds < 60) return `${seconds}s`;
      const minutes = Math.floor(seconds / 60);
      const remainSeconds = seconds % 60;
      return `${minutes}m ${remainSeconds}s`;
    },
  },
};
</script>

<style scoped lang="scss">
.analytics-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.stat-card {
  text-align: center;

  .stat-icon {
    font-size: 48px;
    margin-bottom: 10px;
  }

  .stat-value {
    font-size: 32px;
    font-weight: bold;
    color: #409eff;
    margin-bottom: 8px;
  }

  .stat-label {
    font-size: 14px;
    color: #909399;
    margin-bottom: 4px;
  }

  .stat-sub {
    font-size: 12px;
    color: #c0c4cc;
  }
}

.performance-metrics {
  .metric-item {
    display: flex;
    justify-content: space-between;
    padding: 12px 0;
    border-bottom: 1px solid #ebeef5;

    &:last-child {
      border-bottom: none;
    }

    .metric-label {
      font-weight: 500;
      color: #606266;
    }

    .metric-value {
      color: #409eff;
      font-weight: bold;
    }
  }
}
</style>
