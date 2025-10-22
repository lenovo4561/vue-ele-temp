import request from '@/utils/request'

/**
 * 获取签到配置列表
 */
export function getSigninConfigs(params) {
  return request({
    url: '/signin/configs',
    method: 'get',
    params
  })
}

/**
 * 创建签到配置
 */
export function createSigninConfig(data) {
  return request({
    url: '/signin/configs',
    method: 'post',
    data
  })
}

/**
 * 更新签到配置
 */
export function updateSigninConfig(id, data) {
  return request({
    url: `/api/signin/configs/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除签到配置
 */
export function deleteSigninConfig(id) {
  return request({
    url: `/api/signin/configs/${id}`,
    method: 'delete'
  })
}

/**
 * 批量设置签到配置
 */
export function batchSetSigninConfigs(data) {
  return request({
    url: '/signin/configs/batch',
    method: 'post',
    data
  })
}

/**
 * 获取签到统计数据
 */
export function getSigninStatistics(params) {
  return request({
    url: '/signin/statistics',
    method: 'get',
    params
  })
}

/**
 * 获取用户签到历史
 */
export function getUserSigninHistory(params) {
  return request({
    url: '/signin/records',
    method: 'get',
    params
  })
}

/**
 * 管理员补�? */
export function adminSupplementSignin(data) {
  return request({
    url: '/signin/admin/supplement',
    method: 'post',
    data
  })
}
