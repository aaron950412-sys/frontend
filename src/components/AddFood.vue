<script setup>
import { onMounted, ref } from 'vue'

import { api } from '../api'
import { FOOD_CATEGORIES, MEAL_TYPES } from '../labels'

const props = defineProps({ date: { type: String, required: true } })
const emit = defineEmits(['added'])

const mealType = ref('breakfast')
const keyword = ref('')
const category = ref('') // 空字串代表全部
const foods = ref([])
const selected = ref(null)
const servings = ref(1)
const error = ref('')
const message = ref('')
const busy = ref(false)
const showCustom = ref(false)
const emptyCustom = () => ({
  category: '其他', food_name: '', serving_unit: '1份', kcal_per_unit: null, protein: null, fat: null, carbs: null,
})
const custom = ref(emptyCustom())

let latest = 0
async function search() {
  const id = ++latest
  try {
    const params = new URLSearchParams({ q: keyword.value })
    if (category.value) params.set('category', category.value)
    const result = await api(`/foods?${params}`)
    if (id === latest) foods.value = result // 只採用最後一次搜尋的結果
  } catch (e) {
    error.value = e.message
  }
}
onMounted(search)

function chooseCategory(value) {
  category.value = value
  selected.value = null
  search()
}

function pick(food) {
  selected.value = food
  servings.value = 1
  message.value = ''
}

async function run(action) {
  error.value = ''
  message.value = ''
  busy.value = true
  try {
    await action()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}

const add = () =>
  run(async () => {
    const food = selected.value
    await api('/records', {
      method: 'POST',
      body: { date: props.date, meal_type: mealType.value, food_id: food.food_id, servings: servings.value },
    })
    selected.value = null
    message.value = `已加入${MEAL_TYPES[mealType.value]}：${food.food_name}`
    emit('added')
  })

const createFood = () =>
  run(async () => {
    const body = { ...custom.value }
    for (const key of ['protein', 'fat', 'carbs']) body[key] = body[key] || 0
    const food = await api('/foods', { method: 'POST', body })
    custom.value = emptyCustom()
    showCustom.value = false
    keyword.value = food.food_name
    category.value = food.category
    await search()
    pick(food)
  })
</script>

<template>
  <section class="card">
    <h2>新增飲食</h2>
    <div class="stack">
      <label>
        餐別
        <select v-model="mealType">
          <option v-for="(label, key) in MEAL_TYPES" :key="key" :value="key">{{ label }}</option>
        </select>
      </label>
      <div class="chips" role="group" aria-label="食物分類">
        <button
          v-for="name in ['', ...FOOD_CATEGORIES]"
          :key="name"
          type="button"
          class="chip"
          :class="{ active: category === name }"
          :aria-pressed="category === name"
          @click="chooseCategory(name)"
        >
          {{ name || '全部' }}
        </button>
      </div>
      <label>
        搜尋食物
        <input v-model="keyword" type="search" placeholder="例如：雞、飯、豆漿" @input="search" />
      </label>
      <ul class="foods">
        <li v-for="food in foods" :key="food.food_id">
          <button
            type="button"
            class="food"
            :class="{ active: selected?.food_id === food.food_id }"
            @click="pick(food)"
          >
            <span>{{ food.food_name }}<small>{{ food.serving_unit }}・{{ food.source }}</small></span>
            <span>{{ food.kcal_per_unit }} 大卡</span>
          </button>
        </li>
      </ul>
      <p v-if="!foods.length" class="hint">找不到食物，可以自己新增。</p>

      <form v-if="selected" class="panel" @submit.prevent="add">
        <label>
          {{ selected.food_name }}：吃了幾份？（1 份 = {{ selected.serving_unit }}）
          <input v-model.number="servings" type="number" min="0.1" max="100" step="0.1" required />
        </label>
        <p class="hint">約 {{ Math.round(selected.kcal_per_unit * (servings || 0)) }} 大卡</p>
        <button type="submit" :disabled="busy">加入紀錄</button>
      </form>

      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-if="message" class="success" role="status">{{ message }}</p>

      <button type="button" class="link" @click="showCustom = !showCustom">
        {{ showCustom ? '取消自訂食物' : '自訂食物' }}
      </button>
      <form v-if="showCustom" class="panel" @submit.prevent="createFood">
        <label>
          分類
          <select v-model="custom.category">
            <option v-for="name in FOOD_CATEGORIES" :key="name">{{ name }}</option>
          </select>
        </label>
        <label>名稱<input v-model.trim="custom.food_name" maxlength="100" required /></label>
        <label>一份是多少<input v-model.trim="custom.serving_unit" maxlength="50" required /></label>
        <label>
          每份熱量（大卡）
          <input v-model.number="custom.kcal_per_unit" type="number" min="0" max="5000" step="0.1" required />
        </label>
        <div class="grid three">
          <label>蛋白質 g<input v-model.number="custom.protein" type="number" min="0" max="500" step="0.1" /></label>
          <label>脂肪 g<input v-model.number="custom.fat" type="number" min="0" max="500" step="0.1" /></label>
          <label>碳水 g<input v-model.number="custom.carbs" type="number" min="0" max="1000" step="0.1" /></label>
        </div>
        <button type="submit" :disabled="busy">儲存食物</button>
      </form>
    </div>
  </section>
</template>
