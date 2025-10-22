import request from '@/utils/request'

/**
 * 获取积分统计
 */
export function getPointsStatistics(params) {
  return request({
    url: '/points/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取积分变动记录
 */
export function getPointsLogs(params) {
  return request({
    url: '/points/logs',
    method: 'get',
    params
  })
}

/**
 * 获取用户积分信息
 */
export function getUserPoints(userId) {
  return request({
    url: `/api/points/user/${userId}`,
    method: 'get'
  })
}

/**
 * 增加用户积分
 */
export function addPoints(data) {
  return request({
    url: '/points/add',
    method: 'post',
    data
  })
}

/**
 * 扣减用户积分
 */
export function deductPoints(data) {
  return request({
    url: '/points/deduct',
    method: 'post',
    data
  })
}

/**
 * 冻结用户积分
 */
export function freezePoints(data) {
  return request({
    url: '/points/freeze',
    method: 'post',
    data
  })
}

/**
 * 解冻用户积分
 */
export function unfreezePoints(data) {
  return request({
    url: '/points/unfreeze',
    method: 'post',
    data
  })
}

/**
 * 管理员调整积�? */
export function adminAdjustPoints(data) {
  return request({
    url: '/points/admin/adjust',
    method: 'post',
    data
  })
}

/**
 * 获取积分排行�? */
export function getPointsRanking(params) {
  return request({
    url: '/points/ranking',
    method: 'get',
    params
  })
}
