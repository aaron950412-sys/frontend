<script setup>
defineProps({ summary: { type: Object, required: true } })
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
  <p class="hint">蛋白質 {{ summary.protein }} g・脂肪 {{ summary.fat }} g・碳水 {{ summary.carbs }} g</p>
</template>
