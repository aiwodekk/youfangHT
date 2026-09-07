import request from './request'

export function getClothSizes() {
  return request({ url: '/basic/cloth-sizes', method: 'get' })
}

export function addClothSize(data) {
  return request({ url: '/basic/cloth-sizes', method: 'post', data })
}

export function updateClothSize(id, data) {
  return request({ url: `/basic/cloth-sizes/${id}`, method: 'put', data })
}

export function deleteClothSize(id) {
  return request({ url: `/basic/cloth-sizes/${id}`, method: 'delete' })
}

export function addClothSizePictures(sizeId, urls) {
  return request({ url: '/basic/cloth-sizes/pictures', method: 'post', params: { size_id: sizeId }, data: { urls } })
}

export function deleteClothSizePicture(pictureId) {
  return request({ url: `/basic/cloth-sizes/pictures/${pictureId}`, method: 'delete' })
}