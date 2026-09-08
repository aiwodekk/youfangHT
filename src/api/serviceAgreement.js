import request from './request'

export function getServiceAgreement() {
  return request({ url: '/basic/service-agreement', method: 'get' })
}

export function updateServiceAgreement(content) {
  return request({ url: '/basic/service-agreement', method: 'put', data: { content } })
}