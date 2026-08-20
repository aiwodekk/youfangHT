import request from './request'

export function getRefundList() {
  return request({ url: '/basic/orders/refund/list', method: 'get' })
}

export function refundAction(data) {
  return request({ url: '/basic/orders/refund/action', method: 'post', data })
}
