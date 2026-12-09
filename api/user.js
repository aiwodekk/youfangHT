import { get, post } from '@/utils/request'
import { uploadFile } from '@/utils/request'

export const getUserInfo = () => get('/api/info/user')
export const updateUserInfo = (data) => post('/api/actions/updateInfo', data)
export const bindWxPhone = (code) => post('/api/actions/bindWxPhone', { code })
export const updateUserMobile = (data) => post('/api/actions/updateUserMobile', data)
export const getPhoneNumber = (code) => post('/api/actions/getPhoneNumber', { code })
export const uploadImage = (filePath) => uploadFile('/api/stream/uploadImage', filePath)
export const getMyPosts = () => get('/api/info/post')
export const updateWx = (data) => post('/api/actions/updateWx', data)

