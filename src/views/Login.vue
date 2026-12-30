<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { api, setSession } from '../api'

const router = useRouter()
const isRegister = ref(false)
const email = ref('')
const password = ref('')
const confirm = ref('')
const error = ref('')
const busy = ref(false)

function toggle() {
  isRegister.value = !isRegister.value
  error.value = ''
  confirm.value = ''
}

async function submit() {
  error.value = ''
  if (isRegister.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value)) {
    error.value = 'Email 格式不正確，例如 name@gmail.com'
    return
  }
  if (isRegister.value && password.value !== confirm.value) {
    error.value = '兩次輸入的密碼不一樣'
    return
  }
  busy.value = true
  try {
    const path = isRegister.value ? '/auth/register' : '/auth/login'
    setSession(await api(path, { method: 'POST', body: { email: email.value, password: password.value } }))
    router.push('/')
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="card">
    <h1>{{ isRegister ? '註冊帳號' : '登入' }}</h1>
    <p v-if="$route.query.expired" class="hint" role="status">登入已過期，請重新登入。</p>
    <form @submit.prevent="submit">
      <label>
        Email
        <input v-model.trim="email" type="email" autocomplete="email" required />
      </label>
      <label>
        密碼<small v-if="isRegister">（至少 8 個字元）</small>
        <input
          v-model="password"
          type="password"
          :autocomplete="isRegister ? 'new-password' : 'current-password'"
          :minlength="isRegister ? 8 : null"
          required
        />
      </label>
      <label v-if="isRegister">
        再輸入一次密碼
        <input v-model="confirm" type="password" autocomplete="new-password" required />
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <button type="submit" :disabled="busy">
        {{ busy ? '處理中…' : isRegister ? '註冊' : '登入' }}
      </button>
    </form>
    <button type="button" class="link" @click="toggle">
      {{ isRegister ? '已經有帳號？前往登入' : '還沒有帳號？註冊一個' }}
    </button>
  </section>
</template>
