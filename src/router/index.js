// src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 登录页：未登录可访问，已登录会被守卫拦回主页
    {
      path: '/',
      name: 'Login',
      component: () => import('@/view/LoginView.vue'),
      meta: { title: '登录', requiresUnauth: true },
    },

    // 需要登录
    {
      path: '/home',
      name: 'Home',
      component: () => import('@/view/HomeView.vue'),
      meta: { title: '后台管理', requiresAuth: true },
      children: [
        {
          path: 'user',
          name: 'user',
          meta: { title: '用户管理', requiresAuth: true },
          component: () => import('@/view/UserView.vue'),
        },
        {
          path: 'goodList',
          name: 'goodList',
          meta: { title: '商品列表', requiresAuth: true },
          component: () => import('@/view/GoodList.vue'),
        },
        {
          path: 'order',
          name: 'order',
          meta: { title: '订单管理', requiresAuth: true },
          component: () => import('@/view/OrderView.vue'),
        },
        {
          path: 'stats',
          name: 'stats',
          meta: { title: '统计信息', requiresAuth: true },
          component: () => import('@/view/StatsView.vue'),
        },
        {
          path: 'good-type',
          name: 'good-type',
          meta: { title: '商品分类', requiresAuth: true },
          component: () => import('@/view/GoodTypeView.vue'),
        },
      ],
    },

    // 404 一定放顶层，最后匹配
    {
      path: '/:pathMatch(.*)*',
      name: 'NotFound',
      meta: { title: '404 Not Found' },
      component: () => import('@/view/NotFound.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

// 全局前置守卫（meta 版）
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const isAuth = !!userStore.userInfo?.username // 或者用 token 判断

  if (to.meta.requiresAuth && !isAuth) {
    // 目标需要登录，但当前未登录 → 去登录
    next({ path: '/', replace: true })
    return
  }
  if (to.meta.requiresUnauth && isAuth) {
    // 已登录且目标是“仅未登录可访问”的页面（如登录页）→ 去首页
    next({ path: '/home/stats', replace: true })
    return
  }
  next()
})

// 可选：根据 meta 设置标题
router.afterEach((to) => {
  if (to.meta?.title) document.title = to.meta.title
})

export default router
