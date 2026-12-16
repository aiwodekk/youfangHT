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

const addStyleToTag = (tag, attrs = '', styleToAdd = '') => {
	const styleMatch = attrs.match(/\sstyle\s*=\s*(["'])([\s\S]*?)\1/i)
	if (styleMatch) {
		const quote = styleMatch[1]
		const existing = (styleMatch[2] || '').trim()
		const merged = existing ? `${existing};${styleToAdd}` : styleToAdd
		const newAttrs = attrs.replace(styleMatch[0], ` style=${quote}${merged}${quote}`)
		return `<${tag}${newAttrs}>`
	}
	return `<${tag}${attrs} style="${styleToAdd}">`
}

export const formatRichText = (html = '') => {
	if (!html || typeof html !== 'string') return html || ''
	let s = html
	s = s.replace(/<table([^>]*)>/gi, (_, attrs) => addStyleToTag('table', attrs, 'width:100%;border-collapse:collapse;table-layout:fixed;border:1px solid #dcdfe6;'))
	s = s.replace(/<(th)([^>]*)>/gi, (_, tag, attrs) => addStyleToTag(tag, attrs, 'border:1px solid #dcdfe6;padding:8px;background:#f5f7fa;font-weight:600;word-break:break-word;text-align:left;vertical-align:middle;'))
	s = s.replace(/<(td)([^>]*)>/gi, (_, tag, attrs) => addStyleToTag(tag, attrs, 'border:1px solid #dcdfe6;padding:8px;word-break:break-word;vertical-align:top;'))
	return s
}
