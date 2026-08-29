import { get } from '@/utils/request'

export const getCourses = (params) => get('/api/stream/normal/courses', params)
export const getCourseDetail = (id) => get(`/api/stream/normal/courses/${id}`)
export const getCoursePictures = (id) => get(`/api/stream/normal/courses/${id}/pictures`)
export const getCarousel = () => get('/api/stream/courseCarousel')
export const getCommentedCourses = (params) => get('/api/stream/commentedCourse', params)
export const getCourseRules = (courseId) => get('/api/basic/courses/getCourseRulesOfCourse', { courseId })
export const getCourseRulePictures = (ruleId) => get('/api/basic/courses/courseRulePictures', { courseRuleId: ruleId })
export const getCourseRuleByDeparture = (params) => get('/api/basic/courses/getCourseRuleByCourseIdAndDeparture', params)
