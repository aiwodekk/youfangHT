import { BASE_URL } from '@/utils/request'

export const getImageUrl = (path) => {
	if (!path || typeof path !== 'string') return ''
	if (path.startsWith('http')) return path
	const clean = path.replace(/^files\//, '')
	return `${BASE_URL}/api/stream/getImage?url=${encodeURIComponent(clean)}`
}

export const formatDate = (date) => {
	if (!date) return ''
	const d = new Date(date)
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
}

export const formatDateTime = (date) => {
	if (!date) return ''
	const d = new Date(date)
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	const h = String(d.getHours()).padStart(2, '0')
	const min = String(d.getMinutes()).padStart(2, '0')
	const s = String(d.getSeconds()).padStart(2, '0')
	return `${y}-${m}-${day} ${h}:${min}:${s}`
}

export const formatPrice = (price) => {
	if (!price && price !== 0) return '0.00'
	return Number(price).toFixed(2)
}

export const debounce = (fn, delay = 300) => {
	let timer = null
	return function (...args) {
		if (timer) clearTimeout(timer)
		timer = setTimeout(() => fn.apply(this, args), delay)
	}
}

export const throttle = (fn, delay = 300) => {
	let last = 0
	return function (...args) {
		const now = Date.now()
		if (now - last >= delay) {
			last = now
			fn.apply(this, args)
		}
	}
}
