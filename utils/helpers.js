export const getImageUrl = (path) => {
	if (!path) return ''
	if (path.startsWith('http')) return path
	const baseUrl = 'https://www.bsgjyxlx.com'
	return `${baseUrl}/api/stream/getImage?url=${encodeURIComponent(path)}`
}

export const formatDate = (date) => {
	if (!date) return ''
	const d = new Date(date)
	const y = d.getFullYear()
	const m = String(d.getMonth() + 1).padStart(2, '0')
	const day = String(d.getDate()).padStart(2, '0')
	return `${y}-${m}-${day}`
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
