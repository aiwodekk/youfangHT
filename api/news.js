import { get } from '@/utils/request'

export const getInformation = (params) => get('/api/stream/normal/information', params)
