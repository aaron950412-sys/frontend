<script setup>
import { computed, onMounted, ref } from 'vue'

import { api } from '../api'
import { GRID, referenceLine, SERIES } from '../chartStyle'
import Chart from '../components/Chart.vue'
import { toDateString } from '../dates'

const today = toDateString(new Date())
const logs = ref([])
const target = ref(null)
const date = ref(today)
const weight = ref(null)
const error = ref('')
const message = ref('')
const loaded = ref(false)

const DAY = 86400000
const dayNumber = (text) => Date.parse(text) / DAY
const shortDate = (n) => new Date(n * DAY).toISOString().slice(5, 10).replace('-', '/')

const change = computed(() => {
  if (logs.value.length < 2) return null
  const diff = logs.value.at(-1).weight - logs.value[0].weight
  return `${diff > 0 ? '+' : ''}${diff.toFixed(1)}`
})

const config = computed(() => {
  const points = logs.value.map((log) => ({ x: dayNumber(log.date), y: log.weight }))
  const datasets = [{
    label: '體重', data: points,
    borderColor: SERIES[0], backgroundColor: SERIES[0], borderWidth: 2, pointRadius: 4, pointHitRadius: 12,
  }]
  if (target.value && points.length > 1) {
    datasets.push(referenceLine('目標體重', [
      { x: points[0].x, y: target.value },
      { x: points.at(-1).x, y: target.value },
    ]))
  }
  return {
    type: 'line',
    data: { datasets },
    options: {
      scales: {
        // 用實際日期距離排列，中間沒記錄的日子會留白
        x: {
          type: 'linear',
          min: points[0]?.x - (points.length === 1 ? 1 : 0),
          max: points.at(-1)?.x + (points.length === 1 ? 1 : 0),
          ticks: { precision: 0, maxTicksLimit: 6, callback: shortDate },
          grid: { display: false },
        },
        y: { grace: '10%', grid: { color: GRID }, title: { display: true, text: '公斤' } },
      },
      plugins: {
        legend: { display: datasets.length > 1 },
        tooltip: {
          callbacks: {
            title: (items) => shortDate(items[0].parsed.x),
            label: (item) => `${item.dataset.label} ${item.parsed.y} 公斤`,
          },
        },
      },
    },
  }
})

async function load() {
  const [list, profile] = await Promise.all([api('/weights'), api('/profile')])
  logs.value = list
  target.value = profile?.target_weight ?? null
  loaded.value = true
}

async function run(action, done) {
  error.value = ''
  message.value = ''
  try {
    await action()
    await load()
    message.value = done
  } catch (e) {
    error.value = e.message
  }
}

const save = () =>
  run(() => api('/weights', { method: 'PUT', body: { date: date.value, weight: weight.value } }), '已儲存')

function remove(log) {
  if (confirm(`確定要刪除 ${log.date} 的體重紀錄嗎？`)) {
    run(() => api(`/weights/${log.date}`, { method: 'DELETE' }), '已刪除')
  }
}

onMounted(() => load().catch((e) => (error.value = e.message)))
</script>

<template>
  <div class="stack">
    <section class="card">
      <h1>體重紀錄</h1>
      <form @submit.prevent="save">
        <div class="grid">
          <label>日期<input v-model="date" type="date" :max="today" required /></label>
          <label>
            體重（公斤）
            <input v-model.number="weight" type="number" min="30" max="300" step="0.1" required />
          </label>
        </div>
        <p class="hint">同一天再儲存一次會覆蓋原本的數字。最新一筆體重會同步到個人資料，並重新計算建議熱量。</p>
        <button type="submit">儲存</button>
      </form>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="message" class="success" role="status">{{ message }}</p>
    </section>

    <section v-if="loaded" class="card">
      <h2>體重變化</h2>
      <p v-if="!logs.length" class="hint">還沒有紀錄。</p>
      <template v-else>
        <p v-if="change">從第一筆到現在：<strong>{{ change }}</strong> 公斤</p>
        <Chart :config="config" label="體重折線圖" />
        <ul class="items">
          <li v-for="log in [...logs].reverse()" :key="log.date" class="row">
            <span>{{ log.date }}<small>{{ log.weight }} 公斤</small></span>
            <span class="actions">
              <button type="button" class="link danger" @click="remove(log)">刪除</button>
            </span>
          </li>
        </ul>
      </template>
    </section>
  </div>
</template>
