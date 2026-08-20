import request from './request'

export function getInformationList(params) {
  return request({ url: '/basic/information', method: 'get', params })
}

export function getCertainInformation(id) {
  return request({ url: '/basic/information/getCertainInformation', method: 'get', params: { id } })
}

export function addInformation(data) {
  return request({ url: '/basic/information', method: 'post', data })
}

export function updateInformation(id, data) {
  return request({ url: `/basic/information/${id}`, method: 'put', data })
}

export function deleteInformation(id) {
  return request({ url: `/basic/information/${id}`, method: 'delete' })
}
