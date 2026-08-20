export function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatDateTime(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  const s = String(d.getSeconds()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}:${s}`
}

export function formatPrice(fen) {
  if (fen === null || fen === undefined) return '0.00'
  return (fen / 100).toFixed(2)
}

export function priceToFen(yuan) {
  return Math.round(yuan * 100)
}

export const orderStatusMap = {
  0: { label: '已取消', type: 'info' },
  1: { label: '待处理', type: 'warning' },
  2: { label: '待支付', type: 'warning' },
  3: { label: '已支付', type: 'success' },
  4: { label: '退款中', type: 'danger' },
  5: { label: '其他', type: 'info' },
}

export const orderStatusOptions = [
  { label: '已取消', value: 0 },
  { label: '待处理', value: 1 },
  { label: '待支付', value: 2 },
  { label: '已支付', value: 3 },
  { label: '退款中', value: 4 },
  { label: '其他', value: 5 },
]
