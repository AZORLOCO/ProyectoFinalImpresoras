import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '../stores/user'
import LoginView from '../views/LoginView.vue'
import PrintersView from '../views/PrintersView.vue'
import FilamentsView from '../views/FilamentsView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/auth', component: LoginView, meta: { guestOnly: true } },
    { path: '/dashboard', component: PrintersView, meta: { requiresAuth: true } },
    { path: '/filaments', component: FilamentsView, meta: { requiresAuth: true } },
    { path: '/', redirect: '/dashboard' },
  ],
})

router.beforeEach(async (to) => {
  const auth = useUserStore()
  await auth.initialize()
  if (to.meta.requiresAuth && !auth.user) return '/auth'
  if (to.meta.guestOnly && auth.user) return '/dashboard'
})

export default router
