<script setup>
import { onMounted, ref } from 'vue'

import { api, userEmail } from '../api'
import { GOAL_TYPES } from '../labels'

const profile = ref(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    profile.value = await api('/profile')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="card">
    <h1>今日總覽</h1>
    <p class="hint">{{ userEmail }}</p>
    <p v-if="loading">載入中…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <template v-else-if="profile">
      <p>目標：<strong>{{ GOAL_TYPES[profile.goal_type] }}</strong></p>
      <p class="big">{{ profile.suggested_kcal }} <small>大卡／天</small></p>
      <p class="hint">飲食紀錄功能完成後，這裡會顯示今天已攝取和剩餘的熱量。</p>
    </template>
    <template v-else>
      <p>還沒有個人資料，填寫後就能算出每日建議熱量。</p>
      <RouterLink class="button" to="/profile">填寫個人資料</RouterLink>
    </template>
  </section>
</template>
