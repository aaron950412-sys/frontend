<script setup>
import { computed, onMounted, ref } from 'vue'

import { api, apiBlob } from '../api'
import { GRID, referenceLine, SERIES } from '../chartStyle'
import Chart from '../components/Chart.vue'
import { addDays, toDateString } from '../dates'

const today = toDateString(new Date())
const start = ref(addDays(today, -6))
const end = ref(today)
const data = ref(null)
const error = ref('')
const downloading = ref(false)

const query = () => `start=${start.value}&end=${end.value}`
const preset = computed(() => {
  if (end.value !== today) return 0
  return [7, 30].find((n) => start.value === addDays(today, 1 - n)) ?? 0
})

let latest = 0
async function load() {
  const id = ++latest
  error.value = ''
  data.value = null
  try {
    const result = await api(`/reports/summary?${query()}`)
    if (id === latest) data.value = result
  } catch (e) {
    if (id === latest) error.value = e.message
  }
}

function choose(days) {
  end.value = today
  start.value = addDays(today, 1 - days)
  load()
}

const difference = computed(() => {
  const now = data.value.avg_kcal
  const before = data.value.previous.avg_kcal
  if (now === null || before === null) return '前一期沒有紀錄可比較'
  const diff = now - before
  return diff === 0 ? '和前一期相同' : `比前一期${diff > 0 ? '多' : '少'} ${Math.abs(diff)} 大卡`
})

const kcalConfig = computed(() => {
  const days = data.value.days
  const datasets = [{
    label: '攝取熱量',
    data: days.map((d) => (d.recorded ? d.kcal : null)),
    backgroundColor: SERIES[0], borderRadius: 4, maxBarThickness: 28,
  }]
  if (days.some((d) => d.target)) datasets.push(referenceLine('建議熱量', days.map((d) => d.target)))
  return {
    type: 'bar',
    data: { labels: days.map((d) => d.date.slice(5).replace('-', '/')), datasets },
    options: {
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: { grid: { display: false } },
        y: { beginAtZero: true, grid: { color: GRID }, title: { display: true, text: '大卡' } },
      },
    },
  }
})

// 三大營養素占熱量的比例：蛋白質、碳水每克 4 大卡，脂肪 9 大卡
const macros = computed(() => {
  const d = data.value
  const list = [
    { name: '蛋白質', grams: d.avg_protein, kcal: d.avg_protein * 4 },
    { name: '脂肪', grams: d.avg_fat, kcal: d.avg_fat * 9 },
    { name: '碳水化合物', grams: d.avg_carbs, kcal: d.avg_carbs * 4 },
  ]
  const total = list.reduce((sum, m) => sum + m.kcal, 0)
  return total ? list.map((m) => ({ ...m, percent: Math.round((m.kcal / total) * 100) })) : []
})

const macroConfig = computed(() => ({
  type: 'doughnut',
  data: {
    labels: macros.value.map((m) => m.name),
    datasets: [{ data: macros.value.map((m) => m.percent), backgroundColor: SERIES, borderColor: '#fff', borderWidth: 2 }],
  },
  options: {
    cutout: '60%',
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (item) => ` ${item.label} ${item.parsed}%` } },
    },
  },
}))

// 比較兩天
const compare = ref([addDays(today, -1), today])
const compared = ref(null)
async function compareDays() {
  error.value = ''
  try {
    compared.value = await Promise.all(compare.value.map((day) => api(`/records?date=${day}`)))
  } catch (e) {
    error.value = e.message
  }
}
const ROWS = [
  ['熱量（大卡）', 'total_kcal'], ['蛋白質（g）', 'protein'], ['脂肪（g）', 'fat'], ['碳水（g）', 'carbs'],
]

async function download() {
  error.value = ''
  downloading.value = true
  try {
    const url = URL.createObjectURL(await apiBlob(`/reports/pdf?${query()}`))
    const link = document.createElement('a')
    link.href = url
    link.download = `飲食報告_${start.value}_${end.value}.pdf`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (e) {
    error.value = e.message
  } finally {
    downloading.value = false
  }
}

onMounted(load)
</script>

<template>
  <div class="stack">
    <section class="card">
      <h1>分析報表</h1>
      <div class="chips">
        <button type="button" class="chip" :class="{ active: preset === 7 }" @click="choose(7)">近 7 天</button>
        <button type="button" class="chip" :class="{ active: preset === 30 }" @click="choose(30)">近 30 天</button>
      </div>
      <form class="range" @submit.prevent="load">
        <div class="grid">
          <label>開始<input v-model="start" type="date" :max="end" required /></label>
          <label>結束<input v-model="end" type="date" :min="start" :max="today" required /></label>
        </div>
        <button type="submit" class="secondary">查詢這段期間</button>
      </form>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-else-if="!data" class="hint">載入中…</p>
    </section>

    <template v-if="data">
      <section class="card">
        <dl class="stats">
          <div>
            <dt>平均每日熱量</dt>
            <dd>{{ data.avg_kcal ?? '—' }} <small>大卡</small></dd>
          </div>
          <div>
            <dt>記錄天數</dt>
            <dd>{{ data.days_recorded }} <small>/ {{ data.days.length }} 天</small></dd>
          </div>
          <div>
            <dt>達標天數</dt>
            <dd v-if="data.days_with_target">{{ data.days_on_target }} <small>/ {{ data.days_with_target }} 天</small></dd>
            <dd v-else>—</dd>
          </div>
        </dl>
        <p>{{ difference }}</p>
        <p class="hint">平均只算有紀錄的日子。達標：攝取量在建議熱量 ±10% 以內。</p>
        <button type="button" :disabled="downloading" @click="download">
          {{ downloading ? '產生中…' : '匯出 PDF 報告' }}
        </button>
      </section>

      <section class="card">
        <h2>每日熱量</h2>
        <p v-if="!data.days_recorded" class="hint">這段期間沒有飲食紀錄。</p>
        <template v-else>
          <Chart :config="kcalConfig" label="每日熱量長條圖" />
          <details>
            <summary>看數字表格</summary>
            <table>
              <thead><tr><th>日期</th><th>熱量</th><th>建議</th></tr></thead>
              <tbody>
                <tr v-for="d in data.days" :key="d.date">
                  <td>{{ d.date }}</td><td>{{ d.recorded ? d.kcal : '—' }}</td><td>{{ d.target ?? '—' }}</td>
                </tr>
              </tbody>
            </table>
          </details>
        </template>
      </section>

      <section v-if="macros.length" class="card">
        <h2>營養素比例（每日平均）</h2>
        <Chart :config="macroConfig" label="三大營養素圓環圖" />
        <ul class="items">
          <li v-for="(m, i) in macros" :key="m.name" class="row">
            <span><i class="swatch" :style="{ background: SERIES[i] }" />{{ m.name }}</span>
            <span>{{ m.grams }} g・{{ m.percent }}%</span>
          </li>
        </ul>
      </section>

      <section class="card">
        <h2>比較兩天</h2>
        <form @submit.prevent="compareDays">
          <div class="grid">
            <label>第一天<input v-model="compare[0]" type="date" :max="today" required @input="compared = null" /></label>
            <label>第二天<input v-model="compare[1]" type="date" :max="today" required @input="compared = null" /></label>
          </div>
          <button type="submit" class="secondary">比較</button>
        </form>
        <table v-if="compared">
          <thead>
            <tr><th>項目</th><th v-for="(c, i) in compared" :key="i">{{ c.date.slice(5) }}</th><th>差距</th></tr>
          </thead>
          <tbody>
            <tr v-for="[label, key] in ROWS" :key="key">
              <td>{{ label }}</td>
              <td v-for="(c, i) in compared" :key="i">{{ c[key] }}</td>
              <td>{{ Math.round((compared[1][key] - compared[0][key]) * 10) / 10 }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
  </div>
</template>
