import request from "@/utils/request";

/**
 * 获取广告收益数据
 */
export function getAdRevenue(params) {
  return request({
    url: "/ad-revenue",
    method: "get",
    params,
  });
}

/**
 * 获取收益趋势数据
 */
export function getRevenueTrend(params) {
  return request({
    url: "/ad-revenue/trend",
    method: "get",
    params,
  });
}

/**
 * 获取收益统计概览
 */
export function getRevenueOverview(params) {
  return request({
    url: "/ad-revenue/overview",
    method: "get",
    params,
  });
}

/**
 * 导入CSV数据
 */
export function importCSVData(data) {
  return request({
    url: "/ad-revenue/import",
    method: "post",
    data,
  });
}
