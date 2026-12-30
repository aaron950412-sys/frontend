<script setup>
import { onMounted, ref } from 'vue'

import { api, userEmail } from '../api'
import DayBalance from '../components/DayBalance.vue'
import { toDateString } from '../dates'

const summary = ref(null)
const error = ref('')

onMounted(async () => {
  try {
    summary.value = await api(`/records?date=${toDateString(new Date())}`)
  } catch (e) {
    error.value = e.message
  }
})
</script>

<template>
  <section class="card">
    <h1>今日總覽</h1>
    <p class="hint">{{ userEmail }}</p>
    <p v-if="error" class="error">{{ error }}</p>
    <p v-else-if="!summary">載入中…</p>
    <template v-else>
      <DayBalance :summary="summary" />
      <RouterLink class="button" to="/records">記錄飲食</RouterLink>
    </template>
  </section>
</template>
