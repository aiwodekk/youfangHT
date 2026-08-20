import request from './request'

export function login(data) {
  return request({ url: '/auth/login/pwd', method: 'post', data })
}

export function getUserInfo() {
  return request({ url: '/info/user', method: 'get' })
}

export function logout() {
  return request({ url: '/auth/tokenUpdate', method: 'post', data: {} })
}
