import request from './request'

export function getOrdersMultiple(params) {
  return request({ url: '/basic/orders/getOrdersMultiple', method: 'get', params })
}

export function getOrdersNum(params) {
  return request({ url: '/basic/orders/ordersNum', method: 'get', params })
}

export function getOrderStudents(orderCode) {
  return request({ url: `/basic/orders/${orderCode}/students`, method: 'get' })
}

export function getOrderGuardians(orderCode) {
  return request({ url: `/basic/orders/${orderCode}/guardians`, method: 'get' })
}

export function getOrderSignatures(orderCode) {
  return request({ url: `/basic/orders/${orderCode}/signatures`, method: 'get' })
}

export function updateOrderStudent(data) {
  return request({ url: '/basic/orders/students/update', method: 'post', data })
}

export function updateOrderGuardian(data) {
  return request({ url: '/basic/orders/guardians/update', method: 'post', data })
}

export function changeOrderStatus(data) {
  return request({ url: '/basic/orders/actions/changeStatus', method: 'post', data })
}

export function exportOrders(params) {
  return request({
    url: '/basic/orders/exportToExcel',
    method: 'get',
    params,
    responseType: 'blob',
  })
}

export function getOrdersByStudentName(data) {
  return request({ url: '/basic/orders/getOrdersByStudentName', method: 'post', data })
}

export function offlineEntry(data) {
  return request({ url: '/basic/orders/offlineEntry', method: 'post', data })
}

export function uploadOfflineOrders(file) {
  const formData = new FormData()
  formData.append('file', file)
  return request({
    url: '/basic/orders/offlineEntry',
    method: 'post',
    data: formData,
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export function updateAll() {
  return request({ url: '/payment/updateAll', method: 'get' })
}

export function deleteOrder(params) {
  return request({ url: '/basic/orders', method: 'delete', params })
}
