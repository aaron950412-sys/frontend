// 呼叫後端 API 的共用函式
import { ref } from 'vue'

export const userEmail = ref(null)

const TOKEN_KEY = 'token'

export const hasToken = () => !!localStorage.getItem(TOKEN_KEY)

export function setSession({ token, email }) {
  localStorage.setItem(TOKEN_KEY, token)
  userEmail.value = email
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  userEmail.value = null
}

// 登入過期時要做的事，由 router.js 設定
let onExpired = () => {}
export const setExpiredHandler = (handler) => (onExpired = handler)

// 下載檔案用（一般的連結不會帶登入憑證）
export async function apiBlob(path) {
  const res = await fetch(`/api${path}`, {
    headers: { Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY)}` },
  })
  if (res.status === 401) onExpired()
  if (!res.ok) throw new Error('下載失敗，請稍後再試')
  return res.blob()
}

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {}
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) headers.Authorization = `Bearer ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) })
  } catch {
    throw new Error('連不上伺服器，請稍後再試')
  }
  if (res.status === 204) return null
  // 登入和註冊的 401 是密碼錯誤，不是過期
  if (res.status === 401 && token && !['/auth/login', '/auth/register'].includes(path)) onExpired()

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    const error = new Error(
      typeof data?.detail === 'string'
        ? data.detail
        : res.status === 422
          ? '輸入的資料格式不正確'
          : '伺服器發生錯誤，請稍後再試',
    )
    error.status = res.status
    throw error
  }
  return data
}
