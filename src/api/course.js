import request from './request'

export function getCourses(params) {
  return request({ url: '/basic/courses', method: 'get', params })
}

export function getCourse(id) {
  return request({ url: `/basic/courses/${id}`, method: 'get' })
}

export function createCourse(data) {
  return request({ url: '/basic/courses', method: 'post', data })
}

export function updateCourse(id, data) {
  return request({ url: `/basic/courses/${id}`, method: 'put', data })
}

export function deleteCourse(id) {
  return request({ url: `/basic/courses/${id}`, method: 'delete' })
}

export function getCoursePictures(id) {
  return request({ url: '/basic/courses/pictures', method: 'get', params: { id } })
}

export function addCoursePictures(id, urls) {
  return request({ url: `/basic/courses/${id}/pictures`, method: 'post', data: { urls } })
}

export function deleteCoursePictures(id, urls) {
  return request({ url: `/basic/courses/${id}/pictures`, method: 'delete', data: { urls } })
}

export function getCourseRules(courseId) {
  return request({ url: '/basic/courses/getCourseRulesOfCourse', method: 'get', params: { courseId } })
}

export function addCourseRules(data) {
  return request({ url: '/basic/courses/addRules', method: 'post', data })
}

export function updateCourseRule(id, data) {
  return request({ url: `/basic/courses/rules/${id}`, method: 'put', data })
}

export function deleteCourseRule(id) {
  return request({ url: `/basic/courses/deleteCertainCourseRule`, method: 'delete', params: { id } })
}

export function getCourseRulePictures(courseRuleId) {
  return request({ url: '/basic/courses/courseRulePictures', method: 'get', params: { courseRuleId } })
}

export function addCourseRulePictures(courseRuleId, pictures) {
  return request({ url: `/basic/courses/${courseRuleId}/courseRulePictures`, method: 'post', data: { pictures } })
}

export function deleteCourseRulePictures(courseRuleId, pictures) {
  return request({ url: '/basic/courses/deletePictureOfCourseRule', method: 'delete', params: { courseRuleId }, data: { pictures } })
}
