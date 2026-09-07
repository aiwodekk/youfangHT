import { get } from '@/utils/request'

export const getCourses = (params) => get('/api/stream/normal/courses', params)
export const getCourseDetail = (id) => get(`/api/stream/normal/courses/${id}`)
export const getCoursePictures = (id) => get(`/api/stream/normal/courses/${id}/pictures`)
export const getCarousel = () => get('/api/stream/courseCarousel')
export const getCommentedCourses = (params) => get('/api/stream/commentedCourse', params)
export const getClothSizes = () => get('/api/stream/normal/cloth-sizes')
