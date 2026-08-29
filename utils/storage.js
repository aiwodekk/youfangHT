const TOKEN_KEY = 'access_token'
const USER_KEY = 'userInfo'

export const getToken = () => uni.getStorageSync(TOKEN_KEY)
export const setToken = (token) => uni.setStorageSync(TOKEN_KEY, token)
export const removeToken = () => uni.removeStorageSync(TOKEN_KEY)

export const getUserInfo = () => uni.getStorageSync(USER_KEY)
export const setUserInfo = (info) => uni.setStorageSync(USER_KEY, info)
export const removeUserInfo = () => uni.removeStorageSync(USER_KEY)

export const clearAuth = () => {
	removeToken()
	removeUserInfo()
}

export const isLoggedIn = () => !!getToken()

export const getStorage = (key) => uni.getStorageSync(key)
export const setStorage = (key, value) => uni.setStorageSync(key, value)
export const removeStorage = (key) => uni.removeStorageSync(key)
