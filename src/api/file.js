import request from './request'

export function uploadImage(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/stream/uploadImage',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function getImageUrl(url) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `/api/stream/getImage?url=${encodeURIComponent(url)}`
}

export function getStaticFileUrl(url) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return `/files/${url}`
}
