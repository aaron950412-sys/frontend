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
  max-width: 400px;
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
  grid-template-columns: 1fr 1fr;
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
.success {
  margin: 0;
  color: #1f7a55;
}
.error {
  margin: 0;
  color: #b3261e;
}
</style>
