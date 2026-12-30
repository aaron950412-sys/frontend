import { createRouter, createWebHistory } from 'vue-router'

import { api, clearSession, hasToken, setExpiredHandler, userEmail } from './api'
import Home from './views/Home.vue'
import Login from './views/Login.vue'
import Profile from './views/Profile.vue'
import Records from './views/Records.vue'
import Reports from './views/Reports.vue'
import Weight from './views/Weight.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/records', component: Records },
    { path: '/weight', component: Weight },
    { path: '/reports', component: Reports },
    { path: '/profile', component: Profile },
    { path: '/login', component: Login, meta: { guest: true } },
    { path: '/:rest(.*)*', redirect: '/' },
  ],
})

// 沒登入只能看登入頁；登入後不再顯示登入頁
router.beforeEach(async (to) => {
  if (hasToken() && !userEmail.value) {
    try {
      userEmail.value = (await api('/auth/me')).email
    } catch (error) {
      if (error.status === 401) clearSession()
    }
  }
  if (!to.meta.guest && !userEmail.value) return '/login'
  if (to.meta.guest && userEmail.value) return '/'
})

setExpiredHandler(() => {
  clearSession()
  router.push({ path: '/login', query: { expired: '1' } })
})

export default router
