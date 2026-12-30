<script setup>
defineProps({ summary: { type: Object, required: true } })

const MACROS = [['protein', '蛋白質'], ['fat', '脂肪'], ['carbs', '碳水化合物']]
</script>

<template>
  <p class="big">{{ summary.total_kcal }} <small>大卡已攝取</small></p>
  <template v-if="summary.target_kcal">
    <progress
      :class="{ over: summary.remaining_kcal < 0 }"
      :value="summary.total_kcal"
      :max="summary.target_kcal"
    />
    <p v-if="summary.remaining_kcal < 0" class="error" role="alert">
      ⚠ 已超過建議熱量 {{ -summary.remaining_kcal }} 大卡
    </p>
    <p v-else>還可以吃 <strong>{{ summary.remaining_kcal }}</strong> 大卡</p>
    <p class="hint">每日建議 {{ summary.target_kcal }} 大卡</p>
  </template>
  <p v-else class="hint"><RouterLink to="/profile">填寫個人資料</RouterLink>後就能看到建議熱量和剩餘熱量。</p>
  <ul v-if="summary.macro_targets" class="macros">
    <li v-for="[key, name] in MACROS" :key="key">
      <span>{{ name }}</span>
      <span>
        {{ summary[key] }} / {{ summary.macro_targets[key] }} g
        <small v-if="summary[key] > summary.macro_targets[key]" class="error">超過</small>
      </span>
      <progress
        :class="{ over: summary[key] > summary.macro_targets[key] }"
        :value="summary[key]"
        :max="summary.macro_targets[key]"
        :aria-label="name"
      />
    </li>
  </ul>
  <p v-else class="hint">蛋白質 {{ summary.protein }} g・脂肪 {{ summary.fat }} g・碳水 {{ summary.carbs }} g</p>
</template>
