<script setup>
import { onMounted, ref } from 'vue'

import { api } from '../api'
import { ACTIVITY_LEVELS, GOAL_TYPES } from '../labels'

const form = ref({
  gender: 'female',
  birth_date: '',
  height: null,
  weight: null,
  target_weight: null,
  activity_level: 'sedentary',
  goal_type: 'maintain',
})
const result = ref(null)
const error = ref('')
const saved = ref(false)
const loading = ref(true)
const busy = ref(false)

function show(data) {
  result.value = data
  for (const key in form.value) form.value[key] = data[key]
}

onMounted(async () => {
  try {
    const data = await api('/profile')
    if (data) show(data)
    loading.value = false
  } catch (e) {
    error.value = e.message // 讀取失敗時不顯示表單，避免用空白資料蓋掉原本的
  }
})

async function submit() {
  error.value = ''
  saved.value = false
  busy.value = true
  try {
    const body = { ...form.value, target_weight: form.value.target_weight || null }
    show(await api('/profile', { method: 'PUT', body }))
    saved.value = true
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <p v-if="loading" class="card" :class="{ error }">{{ error || '載入中…' }}</p>
  <div v-else class="stack">
    <section class="card">
      <h1>個人資料與目標</h1>
      <form @submit.prevent="submit" @input="saved = false">
        <fieldset>
          <legend>生理性別（計算代謝率用）</legend>
          <div class="choices">
            <label><input v-model="form.gender" type="radio" value="female" />女</label>
            <label><input v-model="form.gender" type="radio" value="male" />男</label>
          </div>
        </fieldset>
        <label>
          生日
          <input v-model="form.birth_date" type="date" required />
        </label>
        <div class="grid">
          <label>
            身高（公分）
            <input v-model.number="form.height" type="number" min="100" max="250" step="0.1" required />
          </label>
          <label>
            體重（公斤）
            <input v-model.number="form.weight" type="number" min="30" max="300" step="0.1" required />
          </label>
        </div>
        <label>
          活動量
          <select v-model="form.activity_level">
            <option v-for="(label, key) in ACTIVITY_LEVELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </label>
        <fieldset>
          <legend>目標</legend>
          <div class="choices">
            <label v-for="(label, key) in GOAL_TYPES" :key="key">
              <input v-model="form.goal_type" type="radio" :value="key" />{{ label }}
            </label>
          </div>
        </fieldset>
        <label>
          目標體重（公斤，可不填）
          <input v-model.number="form.target_weight" type="number" min="30" max="300" step="0.1" />
        </label>
        <p v-if="error" class="error" role="alert">{{ error }}</p>
        <p v-if="saved" class="success" role="status">已儲存</p>
        <button type="submit" :disabled="busy">{{ busy ? '儲存中…' : '儲存並計算' }}</button>
      </form>
    </section>

    <section v-if="result" class="card">
      <h2>每日建議熱量</h2>
      <p class="big">{{ result.suggested_kcal }} <small>大卡</small></p>
      <dl class="stats">
        <div><dt>基礎代謝率</dt><dd>{{ result.bmr }} 大卡</dd></div>
        <div><dt>每日總消耗</dt><dd>{{ result.tdee }} 大卡</dd></div>
        <div><dt>蛋白質目標</dt><dd>{{ result.macro_targets.protein }} g</dd></div>
        <div><dt>脂肪目標</dt><dd>{{ result.macro_targets.fat }} g</dd></div>
        <div><dt>碳水化合物目標</dt><dd>{{ result.macro_targets.carbs }} g</dd></div>
      </dl>
      <p v-if="result.floor_applied" class="hint">計算結果過低，已調整為建議的每日最低攝取量。</p>
      <p class="hint">以 Mifflin-St Jeor 公式估算，僅供參考，不能取代醫師或營養師的建議。</p>
    </section>
  </div>
</template>
