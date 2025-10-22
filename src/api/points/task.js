import request from '@/utils/request'

/**
 * 获取任务类型列表
 */
export function getTaskTypes(params) {
  return request({
    url: '/tasks/types/list',
    method: 'get',
    params
  })
}

/**
 * 创建任务类型
 */
export function createTaskType(data) {
  return request({
    url: '/tasks/types',
    method: 'post',
    data
  })
}

/**
 * 更新任务类型
 */
export function updateTaskType(id, data) {
  return request({
    url: `/tasks/types/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除任务类型
 */
export function deleteTaskType(id) {
  return request({
    url: `/tasks/types/${id}`,
    method: 'delete'
  })
}

/**
 * 获取任务列表
 */
export function getTasks(params) {
  return request({
    url: '/tasks',
    method: 'get',
    params
  })
}

/**
 * 获取任务详情
 */
export function getTaskDetail(id) {
  return request({
    url: `/tasks/${id}`,
    method: 'get'
  })
}

/**
 * 创建任务
 */
export function createTask(data) {
  return request({
    url: '/tasks',
    method: 'post',
    data
  })
}

/**
 * 更新任务
 */
export function updateTask(id, data) {
  return request({
    url: `/tasks/${id}`,
    method: 'put',
    data
  })
}

/**
 * 删除任务
 */
export function deleteTask(id) {
  return request({
    url: `/tasks/${id}`,
    method: 'delete'
  })
}

/**
 * 批量更新任务状�? */
export function updateTaskStatus(data) {
  return request({
    url: '/tasks/batch/status',
    method: 'put',
    data
  })
}

/**
 * 获取任务统计
 */
export function getTaskStatistics(id) {
  return request({
    url: `/tasks/${id}/statistics`,
    method: 'get'
  })
}
