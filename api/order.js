import { get, post } from '@/utils/request'

export const getOrders = () => get('/api/info/order')
export const getOrderDetail = (code) => get(`/api/info/order/${code}`)
export const saveOrderSignature = (code, signatureUrl) => post(`/api/info/order/${code}/signature`, { signature_url: signatureUrl })
export const getRefundOrders = () => get('/api/payment/refund/order')
