import { get, post } from '@/utils/request'

export const likeCourse = (courseId) => get('/api/likeCourse', { courseId })
export const dislikeCourse = (courseId) => get('/api/dislikeCourse', { courseId })
export const getLikeCourses = () => get('/api/info/getLikeCourse')
export const isLikeCourse = (courseId) => get('/api/info/isLikeCourse', { courseId })
export const getTrips = () => get('/api/info/course')
export const getSchools = () => get('/api/stream/normal/schools')
export const getDiscountPrice = (params) => get('/api/stream/getDiscountPrice', params)
export const changeCourseStatus = (data) => post('/api/actions/course/changeStatus', data)
export const updatePwd = (data) => post('/api/actions/updatePwd', data)
export const addPwd = (data) => post('/api/actions/addPwd', data)
export const deleteMe = () => get('/api/actions/deleteMe')
export const updateUserApplicationMethod = (data) => post('/api/basic/users/actions/update', data)
