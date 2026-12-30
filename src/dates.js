// 用本地時間轉成 YYYY-MM-DD（toISOString 是 UTC，台灣早上會變成前一天）
export function toDateString(date) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function addDays(text, days) {
  const [y, m, d] = text.split('-').map(Number)
  return toDateString(new Date(y, m - 1, d + days))
}
