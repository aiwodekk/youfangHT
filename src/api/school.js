import request from './request'

export function getAllSchools() {
  return request({ url: '/basic/schools/getAllSchools', method: 'get' })
}

export function getSchools(params) {
  return request({ url: '/basic/schools', method: 'get', params })
}

export function getSchool(id) {
  return request({ url: '/basic/schools/getSchool', method: 'get', params: { id } })
}

export function addSchool(data) {
  return request({ url: '/basic/schools', method: 'post', data })
}

export function updateSchool(id, data) {
  return request({ url: `/basic/schools/${id}`, method: 'put', data })
}

export function deleteSchool(id) {
  return request({ url: `/basic/schools/${id}`, method: 'delete' })
}
