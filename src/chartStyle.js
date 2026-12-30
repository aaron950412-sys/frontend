// 圖表顏色（經色盲辨識檢查的順序：藍、橘、青綠）
export const SERIES = ['#257de0', '#f47230', '#00b894']
export const REFERENCE = '#8a8a8a' // 參考線（建議熱量、目標體重）
export const GRID = '#eceeed'

export const referenceLine = (label, data) => ({
  type: 'line', label, data,
  borderColor: REFERENCE, backgroundColor: REFERENCE,
  borderWidth: 2, borderDash: [6, 4], pointRadius: 0, pointHitRadius: 8,
})
