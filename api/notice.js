import { get } from '@/utils/request'

export const getNoticeContent = () => get('/api/stream/normal/pre-trip-notice')
export const getServiceAgreement = () => get('/api/stream/normal/service-agreement')