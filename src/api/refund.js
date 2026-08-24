import request from './request'

export function getRefundList(params) {
  return request({ url: '/basic/orders/refund/list', method: 'get', params })
}

export function refundAction(data) {
  return request({ url: '/basic/orders/refund/action', method: 'post', data })
}
