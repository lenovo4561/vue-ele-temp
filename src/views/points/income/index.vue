<template>
  <div class="income-data-container">
    <!-- 筛选器 -->
    <el-card class="filter-card" shadow="never">
      <el-form :inline="true" :model="queryParams" class="filter-form">
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            @change="handleDateChange"
          />
        </el-form-item>

        <el-form-item label="数据维度">
          <el-select
            v-model="queryParams.dimension"
            placeholder="请选择"
            @change="fetchData"
          >
            <el-option label="按日期" value="date" />
            <el-option label="按任务" value="task" />
            <el-option label="按场景" value="scene" />
            <el-option label="按国家" value="country" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="fetchData"
            >查询</el-button
          >
          <el-button icon="el-icon-refresh" @click="handleReset"
            >重置</el-button
          >
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计概览 -->
    <el-row :gutter="20" class="overview-row">
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-icon revenue">
              <i class="el-icon-money" />
            </div>
            <div class="stat-content">
              <div class="stat-value">${{ overview.totalRevenue || 0 }}</div>
              <div class="stat-label">总收益</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-icon impressions">
              <i class="el-icon-view" />
            </div>
            <div class="stat-content">
              <div class="stat-value">
                {{ formatNumber(overview.totalImpressions) }}
              </div>
              <div class="stat-label">总展示量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-icon clicks">
              <i class="el-icon-pointer" />
            </div>
            <div class="stat-content">
              <div class="stat-value">
                {{ formatNumber(overview.totalClicks) }}
              </div>
              <div class="stat-label">总点击量</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="12" :md="6" :lg="6" :xl="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <div class="stat-icon ecpm">
              <i class="el-icon-data-analysis" />
            </div>
            <div class="stat-content">
              <div class="stat-value">${{ overview.avgEcpm || 0 }}</div>
              <div class="stat-label">平均eCPM</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图表 -->
    <el-card class="chart-card" shadow="never">
      <div slot="header" class="card-header">
        <span>收益趋势</span>
      </div>
      <div ref="chartContainer" class="chart-container" />
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <div slot="header" class="card-header">
        <span>数据明细</span>
      </div>
      <el-table
        v-loading="loading"
        :data="paginatedTableData"
        border
        style="width: 100%"
      >
        <el-table-column
          v-if="queryParams.dimension === 'date'"
          prop="date"
          label="日期"
          width="140"
          align="center"
        />
        <el-table-column
          v-if="queryParams.dimension === 'task'"
          prop="taskId"
          label="任务ID"
          width="100"
          align="center"
        />
        <el-table-column
          v-if="queryParams.dimension === 'scene'"
          prop="sceneId"
          label="场景ID"
          width="100"
          align="center"
        />
        <el-table-column
          v-if="queryParams.dimension === 'country'"
          prop="countryCode"
          label="国家代码"
          width="100"
          align="center"
        />
        <el-table-column
          v-if="queryParams.dimension === 'country'"
          prop="countryName"
          label="国家名称"
          width="150"
          align="center"
        />
        <el-table-column
          prop="totalRevenue"
          label="收益($)"
          min-width="120"
          align="center"
        >
          <template slot-scope="scope">
            ${{ scope.row.totalRevenue || 0 }}
          </template>
        </el-table-column>
        <el-table-column
          prop="totalImpressions"
          label="展示量"
          min-width="120"
          align="center"
        >
          <template slot-scope="scope">
            {{ formatNumber(scope.row.totalImpressions) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="totalClicks"
          label="点击量"
          min-width="100"
          align="center"
        >
          <template slot-scope="scope">
            {{ formatNumber(scope.row.totalClicks) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="totalRequests"
          label="请求量"
          min-width="100"
          align="center"
        >
          <template slot-scope="scope">
            {{ formatNumber(scope.row.totalRequests) }}
          </template>
        </el-table-column>
        <el-table-column
          prop="avgCtr"
          label="点击率(%)"
          min-width="110"
          align="center"
        >
          <template slot-scope="scope"> {{ scope.row.avgCtr || 0 }}% </template>
        </el-table-column>
        <el-table-column
          prop="avgEcpm"
          label="eCPM($)"
          min-width="120"
          align="center"
        >
          <template slot-scope="scope">
            ${{ scope.row.avgEcpm || 0 }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-if="pagination.total > 0"
        class="pagination"
        :current-page="pagination.currentPage"
        :page-sizes="[10, 20, 50, 100]"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </el-card>
  </div>
</template>

<script>
import { getAdRevenue, getRevenueOverview } from "@/api/adRevenue";
import * as echarts from "echarts";

export default {
  name: "IncomeData",
  data() {
    return {
      loading: false,
      dateRange: [],
      queryParams: {
        startDate: "",
        endDate: "",
        dimension: "date",
      },
      overview: {
        totalRevenue: 0,
        totalImpressions: 0,
        totalClicks: 0,
        totalRequests: 0,
        avgCtr: 0,
        avgEcpm: 0,
      },
      tableData: [],
      pagination: {
        currentPage: 1,
        pageSize: 20,
        total: 0,
      },
      chart: null,
    };
  },
  computed: {
    // 使用后端分页，直接返回 tableData
    paginatedTableData() {
      return this.tableData;
    },
  },
  mounted() {
    this.initDefaultDate();
    this.fetchData();
    this.initChart();
    window.addEventListener("resize", this.handleResize);
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose();
    }
    window.removeEventListener("resize", this.handleResize);
  },
  methods: {
    initDefaultDate() {
      const end = new Date();
      const start = new Date();
      start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
      this.dateRange = [this.formatDate(start), this.formatDate(end)];
      this.queryParams.startDate = this.dateRange[0];
      this.queryParams.endDate = this.dateRange[1];
    },
    formatDate(date) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const day = String(date.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    },
    formatNumber(num) {
      if (!num) return 0;
      return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },
    handleDateChange(val) {
      if (val && val.length === 2) {
        this.queryParams.startDate = val[0];
        this.queryParams.endDate = val[1];
        this.pagination.currentPage = 1;
        this.fetchData();
      }
    },
    handleReset() {
      this.initDefaultDate();
      this.queryParams.dimension = "date";
      this.pagination.currentPage = 1;
      this.fetchData();
    },
    async fetchData() {
      this.loading = true;
      try {
        // 获取概览数据（不分页）
        const overviewRes = await getRevenueOverview(this.queryParams);
        if (overviewRes.code === 200) {
          this.overview = overviewRes.data;
        }

        // 获取详细数据（带分页）
        const dataParams = {
          ...this.queryParams,
          page: this.pagination.currentPage,
          pageSize: this.pagination.pageSize,
        };
        const dataRes = await getAdRevenue(dataParams);
        if (dataRes.code === 200) {
          this.tableData = dataRes.data;
          this.pagination.total = dataRes.total;

          // 图表使用完整数据（不分页）
          const chartRes = await getAdRevenue(this.queryParams);
          if (chartRes.code === 200) {
            this.updateChart(chartRes.data);
          }
        }
      } catch (error) {
        console.error("获取数据失败:", error);
        this.$message.error("获取数据失败");
      } finally {
        this.loading = false;
      }
    },
    initChart() {
      this.chart = echarts.init(this.$refs.chartContainer);
      this.updateChart([]);
    },
    updateChart(data) {
      if (!this.chart) return;

      const { dimension } = this.queryParams;
      let xAxisData = [];
      let revenueData = [];
      let impressionData = [];
      let clickData = [];

      data.forEach((item) => {
        let label = "";
        switch (dimension) {
          case "date":
            label = item.date;
            break;
          case "task":
            label = `任务${item.taskId}`;
            break;
          case "scene":
            label = `场景${item.sceneId}`;
            break;
          case "country":
            label = item.countryName || item.countryCode;
            break;
        }
        xAxisData.push(label);
        revenueData.push(parseFloat(item.totalRevenue || 0));
        impressionData.push(parseInt(item.totalImpressions || 0));
        clickData.push(parseInt(item.totalClicks || 0));
      });

      const option = {
        tooltip: {
          trigger: "axis",
          axisPointer: {
            type: "cross",
          },
        },
        legend: {
          data: ["收益($)", "展示量", "点击量"],
          top: 10,
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
        },
        xAxis: {
          type: "category",
          data: xAxisData,
          axisLabel: {
            rotate: dimension === "date" ? 45 : 0,
          },
        },
        yAxis: [
          {
            type: "value",
            name: "收益($)",
            position: "left",
          },
          {
            type: "value",
            name: "展示/点击",
            position: "right",
          },
        ],
        series: [
          {
            name: "收益($)",
            type: "line",
            yAxisIndex: 0,
            data: revenueData,
            smooth: true,
            itemStyle: {
              color: "#67C23A",
            },
          },
          {
            name: "展示量",
            type: "bar",
            yAxisIndex: 1,
            data: impressionData,
            itemStyle: {
              color: "#409EFF",
            },
          },
          {
            name: "点击量",
            type: "bar",
            yAxisIndex: 1,
            data: clickData,
            itemStyle: {
              color: "#E6A23C",
            },
          },
        ],
      };

      this.chart.setOption(option);
    },
    handleResize() {
      if (this.chart) {
        this.chart.resize();
      }
    },
    // 分页 - 每页条数变化
    handleSizeChange(val) {
      this.pagination.pageSize = val;
      this.pagination.currentPage = 1;
      this.fetchData();
    },
    // 分页 - 当前页变化
    handleCurrentChange(val) {
      this.pagination.currentPage = val;
      this.fetchData();
    },
  },
};
</script>

<style scoped>
.income-data-container {
  padding: 20px;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-form {
  margin-bottom: 0;
}

.overview-row {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
  margin-right: 16px;
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.stat-icon.impressions {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.stat-icon.clicks {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
}

.stat-icon.ecpm {
  background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.chart-card,
.table-card {
  margin-bottom: 20px;
}

.card-header {
  font-size: 16px;
  font-weight: bold;
  color: #303133;
}

.chart-container {
  width: 100%;
  height: 400px;
}

.pagination {
  margin-top: 20px;
  text-align: right;
}
</style>
