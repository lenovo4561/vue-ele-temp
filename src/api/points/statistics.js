import request from '@/utils/request'

/**
 * 获取数据总览
 */
export function getOverview(params) {
  return request({
    url: '/statistics/overview',
    method: 'get',
    params
  })
}

/**
 * 获取任务统计数据
 */
export function getTaskStatistics(params) {
  return request({
    url: '/statistics/tasks',
    method: 'get',
    params
  })
}

/**
 * 获取任务趋势
 */
export function getTaskTrend(params) {
  return request({
    url: '/statistics/task-trend',
    method: 'get',
    params
  })
}

/**
 * 获取积分趋势
 */
export function getPointsTrend(params) {
  return request({
    url: '/statistics/points-trend',
    method: 'get',
    params
  })
}

/**
 * 获取积分来源分布
 */
export function getPointsSourceDistribution(params) {
  return request({
    url: '/statistics/points-source',
    method: 'get',
    params
  })
}

/**
 * 获取用户行为分析
 */
export function getUserBehaviorAnalysis(params) {
  return request({
    url: '/statistics/user-behavior',
    method: 'get',
    params
  })
}

/**
 * 获取热门任务排行
 */
export function getPopularTasks(params) {
  return request({
    url: '/statistics/popular-tasks',
    method: 'get',
    params
  })
}
