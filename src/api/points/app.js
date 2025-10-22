import request from '@/utils/request'

/**
 * 获取应用列表
 */
export function getAppList(params) {
  return request({
    url: '/admin/apps',
    method: 'get',
    params
  })
}

/**
 * 获取应用详情
 */
export function getAppById(id) {
  return request({
    url: `/admin/apps/${id}`,
    method: 'get'
  })
}

/**
 * 创建应用
 */
export function createApp(data) {
  return request({
    url: '/admin/apps',
    method: 'post',
    data
  })
}

/**
 * 更新应用
 */
export function updateApp(id, data) {
  return request({
    url: `/admin/apps/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除应用
 */
export function deleteApp(id) {
  return request({
    url: `/admin/apps/${id}`,
    method: 'delete'
  })
}

/**
 * 获取客户的所有应用
 */
export function getAppsByClientId(clientId) {
  return request({
    url: `/admin/apps/client/${clientId}`,
    method: 'get'
  })
}

/**
 * 重置App密钥
 */
export function resetAppKey(id) {
  return request({
    url: `/admin/apps/${id}/reset-key`,
    method: 'post'
  })
}

/**
 * 更新应用状态
 */
export function updateAppStatus(id, status) {
  return request({
    url: `/admin/apps/${id}/status`,
    method: 'put',
    data: { status }
  })
}

/**
 * 更新积分墙配置
 */
export function updatePointsWallConfig(id, config) {
  return request({
    url: `/admin/apps/${id}/config`,
    method: 'put',
    data: config
  })
}

/**
 * 获取应用统计
 */
export function getAppStatistics(id) {
  return request({
    url: `/admin/apps/${id}/statistics`,
    method: 'get'
  })
}
