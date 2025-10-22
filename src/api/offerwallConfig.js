import request from '@/utils/request'

// 创建积分墙配置
export function createOfferwallConfig(data) {
  return request({
    url: '/offerwall-configs',
    method: 'post',
    data
  })
}

// 获取积分墙配置列表
export function getOfferwallConfigList(params) {
  return request({
    url: '/offerwall-configs',
    method: 'get',
    params
  })
}

// 获取积分墙配置详情
export function getOfferwallConfigById(id) {
  return request({
    url: `/offerwall-configs/${id}`,
    method: 'get'
  })
}

// 更新积分墙配置
export function updateOfferwallConfig(id, data) {
  return request({
    url: `/offerwall-configs/${id}`,
    method: 'put',
    data
  })
}

// 删除积分墙配置
export function deleteOfferwallConfig(id) {
  return request({
    url: `/offerwall-configs/${id}`,
    method: 'delete'
  })
}

// 批量删除积分墙配置
export function batchDeleteOfferwallConfigs(ids) {
  return request({
    url: '/offerwall-configs/batch-delete',
    method: 'post',
    data: { ids }
  })
}

// 锁定配置（发布到客户端）
export function lockOfferwallConfig(id) {
  return request({
    url: `/offerwall-configs/${id}/lock`,
    method: 'post'
  })
}

// 解锁配置
export function unlockOfferwallConfig(id) {
  return request({
    url: `/offerwall-configs/${id}/unlock`,
    method: 'post'
  })
}

// 复制配置
export function duplicateOfferwallConfig(id) {
  return request({
    url: `/offerwall-configs/${id}/duplicate`,
    method: 'post'
  })
}

// 获取客户端配置（供客户端调用）
export function getClientOfferwallConfig(params) {
  return request({
    url: '/client/offerwall-configs',
    method: 'get',
    params
  })
}
