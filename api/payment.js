import { get, post } from '@/utils/request'

export const prepay = (data) => post('/api/payment/prepay', data)
export const wechatPrepay = (orderCode) => get('/api/payment/wechat/prepay', { order_code: orderCode })
export const closeOrder = (code) => get('/api/payment/close', { code })
export const requestRefund = (data) => post('/api/payment/refund/request', data)
