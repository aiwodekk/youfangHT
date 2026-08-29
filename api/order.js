import { get, post } from '@/utils/request'

export const getOrders = () => get('/api/info/order')
export const getOrderDetail = (code) => get(`/api/info/order/${code}`)
export const getRefundOrders = () => get('/api/payment/refund/order')
export const getOrdersByMobile = (data) => post('/api/actions/getOrdersByMobile', data)
