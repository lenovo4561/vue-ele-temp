import request from '@/utils/request'

/**
 * 获取场景列表
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @param {number} params.appId - 应用ID
 * @param {string} params.status - 状态
 */
export function getSceneList(params) {
  return request({
    url: '/admin/scenes',
    method: 'get',
    params
  })
}

/**
 * 获取场景详情
 * @param {number} id - 场景ID
 */
export function getSceneDetail(id) {
  return request({
    url: `/admin/scenes/${id}`,
    method: 'get'
  })
}

/**
 * 创建场景
 * @param {Object} data - 场景数据
 */
export function createScene(data) {
  return request({
    url: '/admin/scenes',
    method: 'post',
    data
  })
}

/**
 * 更新场景
 * @param {number} id - 场景ID
 * @param {Object} data - 场景数据
 */
export function updateScene(id, data) {
  return request({
    url: `/admin/scenes/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除场景
 * @param {number} id - 场景ID
 */
export function deleteScene(id) {
  return request({
    url: `/admin/scenes/${id}`,
    method: 'delete'
  })
}

/**
 * 获取场景的任务列表
 * @param {number} sceneId - 场景ID
 */
export function getSceneTasks(sceneId) {
  return request({
    url: `/admin/scenes/${sceneId}/tasks`,
    method: 'get'
  })
}

/**
 * 为场景添加任务
 * @param {number} sceneId - 场景ID
 * @param {Object} data - 任务数据
 * @param {number} data.taskId - 单个任务ID
 * @param {Array} data.tasks - 批量任务列表
 * @param {number} data.priority - 优先级
 * @param {number} data.position - 位置
 * @param {number} data.weight - 权重
 */
export function addSceneTasks(sceneId, data) {
  return request({
    url: `/admin/scenes/${sceneId}/tasks`,
    method: 'post',
    data
  })
}

/**
 * 更新场景任务配置
 * @param {number} sceneId - 场景ID
 * @param {number} taskId - 任务ID
 * @param {Object} data - 更新数据
 */
export function updateSceneTask(sceneId, taskId, data) {
  return request({
    url: `/admin/scenes/${sceneId}/tasks/${taskId}`,
    method: 'put',
    data
  })
}

/**
 * 从场景中移除任务
 * @param {number} sceneId - 场景ID
 * @param {number} taskId - 任务ID
 */
export function removeSceneTask(sceneId, taskId) {
  return request({
    url: `/admin/scenes/${sceneId}/tasks/${taskId}`,
    method: 'delete'
  })
}

/**
 * 获取积分墙的场景列表
 * @param {number} offerwallId - 积分墙ID
 */
export function getOfferwallScenes(offerwallId) {
  return request({
    url: `/admin/offerwalls/${offerwallId}/scenes`,
    method: 'get'
  })
}

/**
 * 关联场景到积分墙
 * @param {number} offerwallId - 积分墙ID
 * @param {Object} data - 关联数据
 */
export function linkSceneToOfferwall(offerwallId, data) {
  return request({
    url: `/admin/offerwalls/${offerwallId}/scenes`,
    method: 'post',
    data
  })
}

/**
 * 取消积分墙的场景关联
 * @param {number} offerwallId - 积分墙ID
 * @param {number} sceneId - 场景ID
 */
export function unlinkSceneFromOfferwall(offerwallId, sceneId) {
  return request({
    url: `/admin/offerwalls/${offerwallId}/scenes/${sceneId}`,
    method: 'delete'
  })
}
