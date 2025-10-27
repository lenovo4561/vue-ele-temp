import request from "@/utils/request";

/**
 * 获取任务数据分析
 * @param {number} taskId - 任务ID
 * @param {object} params - 查询参数 { startDate, endDate }
 */
export function getTaskAnalytics(taskId, params = {}) {
  return request({
    url: `/analytics/task/${taskId}`,
    method: "get",
    params,
  });
}

/**
 * 获取任务列表统计
 * @param {object} params - 查询参数 { page, limit, startDate, endDate }
 */
export function getTaskList(params = {}) {
  return request({
    url: "/analytics/tasks",
    method: "get",
    params,
  });
}
