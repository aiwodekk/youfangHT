import request from './request'

export function getPreTripNotice() {
  return request({ url: '/basic/pre-trip-notice', method: 'get' })
}

export function updatePreTripNotice(content) {
  return request({ url: '/basic/pre-trip-notice', method: 'put', data: { content } })
}