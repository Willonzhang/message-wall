import { createRouter, createWebHashHistory } from 'vue-router'
import Layout from '@/views/Layout.vue'
const routes = [
  {
    path:'/login',
    name: 'login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/',
    component: Layout,
    redirect: '/users',
    children: [
      { path: 'users', component: () => import('../views/Users.vue') },
      { path: 'messages', component: () => import('../views/Messages.vue') },
      { path: 'comments', component: () => import('../views/Comments.vue') },
      { path: 'photos', component: () => import('../views/Photos.vue') },
      { path: 'filters', component: () => import('../views/Filters.vue') },
      { path: 'feedbacks', component: () => import('../views/Feedback.vue') }
    ]
  }
]
const router = createRouter ({
  history: createWebHashHistory(),
  routes,
})
//全局前置守卫：没有admin登录态一律踢回登录页
router.beforeEach((to) => {
  const admin = localStorage.getItem('admin')
  if(to.path !== '/login' && !admin) {
    return '/login'
  }
})
export default router