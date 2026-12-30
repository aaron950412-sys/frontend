<script setup>
import ChartJs from 'chart.js/auto'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'

const props = defineProps({
  config: { type: Object, required: true },
  label: { type: String, required: true },
})
const canvas = ref(null)
let chart = null

function draw() {
  chart?.destroy()
  chart = new ChartJs(canvas.value, {
    ...props.config,
    options: { maintainAspectRatio: false, animation: false, ...props.config.options },
  })
}
onMounted(draw)
watch(() => props.config, draw)
onBeforeUnmount(() => chart?.destroy())
</script>

<template>
  <div class="chart"><canvas ref="canvas" role="img" :aria-label="label" /></div>
</template>
