import request from '@/utils/request'

/**
 * 获取广告配置列表
 */
export function getAdConfigs(params) {
  return request({
    url: '/ads',
    method: 'get',
    params
  })
}

/**
 * 获取广告配置详情
 */
export function getAdConfigDetail(id) {
  return request({
    url: `/api/ads/${id}`,
    method: 'get'
  })
}

/**
 * 创建广告配置
 */
export function createAdConfig(data) {
  return request({
    url: '/ads',
    method: 'post',
    data
  })
}

/**
 * 更新广告配置
 */
export function updateAdConfig(id, data) {
  return request({
    url: `/api/ads/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除广告配置
 */
export function deleteAdConfig(id) {
  return request({
    url: `/api/ads/${id}`,
    method: 'delete'
  })
}

/**
 * 获取广告统计数据
 */
export function getAdStatistics(params) {
  return request({
    url: '/ads/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取用户广告观看记录
 */
export function getUserAdRecords(params) {
  return request({
    url: '/ads/records/all',
    method: 'get',
    params
  })
}
