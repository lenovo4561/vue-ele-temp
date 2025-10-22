import request from '@/utils/request'

/**
 * 上传单张图片
 * @param {File} file - 图片文件
 * @returns {Promise} 返回图片 URL
 */
export function uploadImage(file) {
  const formData = new FormData()
  formData.append('file', file)

  return request({
    url: '/upload/image',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 上传多张图片
 * @param {File[]} files - 图片文件数组
 * @returns {Promise} 返回图片 URL 数组
 */
export function uploadImages(files) {
  const formData = new FormData()
  files.forEach(file => {
    formData.append('files', file)
  })

  return request({
    url: '/upload/images',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 删除图片
 * @param {string} filename - 文件名
 * @returns {Promise}
 */
export function deleteImage(filename) {
  return request({
    url: `/upload/image/${filename}`,
    method: 'delete'
  })
}
