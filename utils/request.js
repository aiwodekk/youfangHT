// const BASE_URL = 'http://59.110.157.73:8000'
// const BASE_URL = 'https://www.bsgjyxlx.com'
const BASE_URL = 'http://localhost:8000'

const request = (options) => {
	return new Promise((resolve, reject) => {
		const token = uni.getStorageSync('access_token')
		const header = {
			'Content-Type': 'application/json',
			...options.header
		}
		if (token) {
			header['Authorization'] = `Bearer ${token}`
		}

		uni.request({
			url: BASE_URL + options.url,
			method: options.method || 'GET',
			data: options.data || {},
			header,
			success: (res) => {
				console.log('[API]', options.url, res.statusCode, res.data)
				if (res.statusCode === 200) {
					const body = res.data
					const hasCode = body != null && typeof body === 'object' && 'code' in body
					const isSuccess = hasCode ? (body.code === 0 || body.code === 200) : true
					if (isSuccess) {
						resolve(body && body.data !== undefined ? body.data : body)
					} else {
						uni.showToast({ title: body.message || '请求失败', icon: 'none' })
						reject(new Error(body.message || '请求失败'))
					}
				} else if (res.statusCode === 401 || res.statusCode === 403) {
					uni.removeStorageSync('access_token')
					uni.removeStorageSync('user_id')
					uni.removeStorageSync('userInfo')
					uni.removeStorageSync('personalSchool')
					try { uni.$emit('auth-expired') } catch (e) {}
					uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
					reject(new Error('未授权'))
				} else {
					const msg = res.data?.message || '请求失败'
					uni.showToast({ title: msg, icon: 'none' })
					reject(new Error(msg))
				}
			},
			fail: (err) => {
				console.error('[API FAIL]', options.url, err)
				uni.showToast({ title: '网络异常', icon: 'none' })
				reject(err)
			}
		})
	})
}

const get = (url, data = {}) => request({ url, method: 'GET', data })
const post = (url, data = {}) => request({ url, method: 'POST', data })

const uploadFile = (url, filePath, name = 'file') => {
	return new Promise((resolve, reject) => {
		const token = uni.getStorageSync('access_token')
		uni.uploadFile({
			url: BASE_URL + url,
			filePath,
			name,
			header: token ? { Authorization: `Bearer ${token}` } : {},
			success: (res) => {
				if (res.statusCode === 200) {
					const data = JSON.parse(res.data)
					resolve(data && 'code' in data && (data.code === 0 || data.code === 200) ? data.data : data)
				} else if (res.statusCode === 401 || res.statusCode === 403) {
					uni.removeStorageSync('access_token')
					uni.removeStorageSync('user_id')
					uni.removeStorageSync('userInfo')
					uni.removeStorageSync('personalSchool')
					try { uni.$emit('auth-expired') } catch (e) {}
					uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
					reject(new Error('未授权'))
				} else {
					reject(new Error('上传失败'))
				}
			},
			fail: reject
		})
	})
}

export { BASE_URL, request, get, post, uploadFile }
export default request

