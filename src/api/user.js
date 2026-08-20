import request from './request'

export function changePassword(data) {
  return request({ url: '/actions/updatePwd', method: 'post', data })
}

export function getUserByUsername(username) {
  return request({ url: `/basic/users/byUsername/${username}`, method: 'get' })
}
