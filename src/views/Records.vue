<script setup>
import { computed, ref, watch } from 'vue'

import { api } from '../api'
import AddFood from '../components/AddFood.vue'
import DayBalance from '../components/DayBalance.vue'
import { addDays, toDateString } from '../dates'
import { MEAL_TYPES } from '../labels'

const today = toDateString(new Date())
const date = ref(today)
const summary = ref(null)
const error = ref('')
const editing = ref(null)

const meals = computed(() =>
  Object.entries(MEAL_TYPES).map(([key, label]) => {
    const items = summary.value.items.filter((item) => item.meal_type === key)
    return { key, label, items, kcal: items.reduce((sum, item) => sum + item.kcal, 0) }
  }),
)

let latest = 0
async function load() {
  const id = ++latest
  error.value = ''
  try {
    const result = await api(`/records?date=${date.value}`)
    if (id === latest) summary.value = result // 快速切換日期時只顯示最後選的那天
  } catch (e) {
    error.value = e.message
  }
}

watch(
  date,
  () => {
    if (!date.value || date.value > today) {
      date.value = today
      return
    }
    editing.value = null
    summary.value = null
    load()
  },
  { immediate: true },
)

async function change(path, options) {
  error.value = ''
  try {
    await api(path, options)
    editing.value = null
    await load()
  } catch (e) {
    error.value = e.message
  }
}

const save = () =>
  change(`/records/items/${editing.value.item_id}`, {
    method: 'PUT',
    body: { meal_type: editing.value.meal_type, servings: editing.value.servings },
  })

function remove(item) {
  if (confirm(`確定要刪除「${item.food_name}」嗎？`)) {
    change(`/records/items/${item.item_id}`, { method: 'DELETE' })
  }
}
</script>

<template>
  <div class="stack">
    <section class="card">
      <h1>飲食紀錄</h1>
      <div class="datebar">
        <button type="button" aria-label="前一天" @click="date = addDays(date, -1)">‹</button>
        <input v-model="date" type="date" :max="today" />
        <button type="button" aria-label="後一天" :disabled="date >= today" @click="date = addDays(date, 1)">›</button>
      </div>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <DayBalance v-if="summary" :summary="summary" />
    </section>

    <section v-if="summary" class="card">
      <h2>當天內容</h2>
      <p v-if="!summary.items.length" class="hint">這天還沒有紀錄。</p>
      <template v-for="meal in meals" :key="meal.key">
        <template v-if="meal.items.length">
          <h3>{{ meal.label }}<small>{{ meal.kcal }} 大卡</small></h3>
          <ul class="items">
            <li v-for="item in meal.items" :key="item.item_id">
              <form v-if="editing?.item_id === item.item_id" class="panel" @submit.prevent="save">
                <strong>{{ item.food_name }}</strong>
                <label>
                  份數（{{ item.serving_unit }}）
                  <input v-model.number="editing.servings" type="number" min="0.1" max="100" step="0.1" required />
                </label>
                <label>
                  餐別
                  <select v-model="editing.meal_type">
                    <option v-for="(label, key) in MEAL_TYPES" :key="key" :value="key">{{ label }}</option>
                  </select>
                </label>
                <div class="grid">
                  <button type="submit">儲存</button>
                  <button type="button" class="secondary" @click="editing = null">取消</button>
                </div>
              </form>
              <div v-else class="row">
                <span>{{ item.food_name }}<small>{{ item.servings }} 份・{{ item.kcal }} 大卡</small></span>
                <span class="actions">
                  <button type="button" class="link" @click="editing = { ...item }">修改</button>
                  <button type="button" class="link danger" @click="remove(item)">刪除</button>
                </span>
              </div>
            </li>
          </ul>
        </template>
      </template>
    </section>

    <AddFood :date="date" @added="load" />
  </div>
</template>
