import { post, get } from '@/utils/request'

export const wxLogin = (data) => post('/api/auth/login/wx', data)
export const wxRegister = (data) => post('/api/auth/register/wx', data)
export const tokenCheck = (token) => get('/api/auth/tokenCheck', { token })
