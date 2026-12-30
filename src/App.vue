<script setup>
import { useRouter } from 'vue-router'

import { api, clearSession, userEmail } from './api'

const router = useRouter()

async function logout() {
  try {
    await api('/auth/logout', { method: 'POST' })
  } finally {
    clearSession()
    router.push('/login')
  }
}
</script>

<template>
  <header>
    <span class="brand">飲食熱量紀錄</span>
    <nav v-if="userEmail">
      <RouterLink to="/">首頁</RouterLink>
      <RouterLink to="/records">飲食紀錄</RouterLink>
      <RouterLink to="/weight">體重</RouterLink>
      <RouterLink to="/reports">報表</RouterLink>
      <RouterLink to="/profile">個人資料</RouterLink>
      <button type="button" class="link" @click="logout">登出</button>
    </nav>
  </header>
  <main>
    <RouterView />
  </main>
</template>

<style>
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  font-family: system-ui, 'Microsoft JhengHei', sans-serif;
  background: #f4f6f5;
  color: #1f2a26;
}
header {
  flex-wrap: wrap;
  gap: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 20px;
  background: #fff;
  border-bottom: 1px solid #dde3e0;
}
.brand {
  font-weight: 700;
}
main {
  padding: 24px 16px;
}
.card {
  width: 100%;
  max-width: 520px;
  margin: 0 auto;
  padding: 24px;
  background: #fff;
  border: 1px solid #dde3e0;
  border-radius: 10px;
}
.card h1 {
  margin-top: 0;
  font-size: 1.4rem;
}
form {
  display: grid;
  gap: 14px;
}
label {
  display: grid;
  gap: 6px;
}
input:not([type='radio']),
select {
  width: 100%;
  background: #fff;
  padding: 10px;
  font: inherit;
  border: 1px solid #b9c4bf;
  border-radius: 6px;
}
button,
.button {
  padding: 10px;
  font: inherit;
  color: #fff;
  background: #1f7a55;
  border: 0;
  border-radius: 6px;
  cursor: pointer;
}
button:disabled {
  opacity: 0.6;
}
button.link {
  margin-top: 12px;
  padding: 0;
  color: #1f7a55;
  background: none;
  text-decoration: underline;
}
header button.link {
  margin: 0;
}
nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
}
nav a {
  color: #1f2a26;
  text-decoration: none;
}
nav a.router-link-exact-active {
  color: #1f7a55;
  font-weight: 700;
}
.button {
  display: inline-block;
  text-decoration: none;
}
.stack {
  display: grid;
  gap: 16px;
}
h2 {
  margin-top: 0;
  font-size: 1.1rem;
}
fieldset {
  margin: 0;
  padding: 0;
  border: 0;
}
legend {
  margin-bottom: 6px;
  padding: 0;
}
.choices {
  display: flex;
  gap: 20px;
}
.choices label {
  display: flex;
  align-items: center;
}
.grid,
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}
.grid input {
  min-width: 0;
}
.stats dd {
  margin: 0;
  font-weight: 700;
}
.big {
  margin: 8px 0;
  font-size: 2.4rem;
  font-weight: 700;
  color: #1f7a55;
}
.big small {
  font-size: 1rem;
}
.hint {
  color: #5f6d67;
  font-size: 0.9rem;
}
h3 {
  display: flex;
  justify-content: space-between;
  margin: 16px 0 4px;
  font-size: 1rem;
}
h3 small {
  font-weight: 400;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.items li {
  padding: 8px 0;
  border-bottom: 1px solid #eef1f0;
}
.row,
.food {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
.row small,
.food > span:last-child {
  white-space: nowrap;
}
.food small {
  display: block;
  color: #5f6d67;
}
.actions {
  display: flex;
  gap: 24px;
  white-space: nowrap;
}
.actions button.link {
  margin: 0;
  padding: 6px 14px;
  text-decoration: none;
  border: 1px solid currentColor;
  border-radius: 6px;
}
.actions button.link.danger {
  color: #b3261e;
}
button.secondary {
  background: #5f6d67;
}
.foods {
  max-height: 260px;
  overflow-y: auto;
  border: 1px solid #dde3e0;
  border-radius: 6px;
}
button.food {
  width: 100%;
  color: #1f2a26;
  text-align: left;
  background: #fff;
  border-radius: 0;
  border-bottom: 1px solid #eef1f0;
}
button.food.active {
  background: #e3f1eb;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
button.chip {
  padding: 6px 14px;
  color: #1f7a55;
  background: #fff;
  border: 1px solid #1f7a55;
  border-radius: 999px;
}
button.chip.active {
  color: #fff;
  background: #1f7a55;
}
.macros li {
  display: grid;
  grid-template-columns: 1fr auto;
  margin-top: 10px;
  font-size: 0.9rem;
}
.macros progress {
  grid-column: 1 / -1;
  height: 8px;
}
.chart {
  position: relative;
  height: 240px;
  min-width: 0;
}
.stack > * {
  min-width: 0;
}
.range {
  margin-top: 12px;
}
.stats dd small {
  font-weight: 400;
}
.swatch {
  display: inline-block;
  width: 12px;
  height: 12px;
  margin-right: 8px;
  border-radius: 3px;
}
table {
  width: 100%;
  margin-top: 8px;
  border-collapse: collapse;
  font-size: 0.9rem;
}
th,
td {
  padding: 6px 4px;
  text-align: right;
  border-bottom: 1px solid #eef1f0;
}
th:first-child,
td:first-child {
  text-align: left;
}
summary {
  margin-top: 8px;
  color: #1f7a55;
  cursor: pointer;
}
.panel {
  padding: 12px;
  background: #f4f6f5;
  border-radius: 8px;
}
.datebar {
  display: flex;
  gap: 8px;
}
.datebar button {
  padding: 8px 18px;
}
.grid.three {
  grid-template-columns: repeat(3, 1fr);
}
.grid label {
  align-content: end;
}
progress {
  width: 100%;
  height: 14px;
  accent-color: #1f7a55;
}
progress.over {
  accent-color: #b3261e;
}
.success {
  margin: 0;
  color: #1f7a55;
}
.error {
  margin: 0;
  color: #b3261e;
}
</style>
