import {createRouter,createWebHashHistory} from 'vue-router'
import AzIndex from '@/views/AzIndex.vue'
const routes = [
  {
    path:'/',
    redirect:'/wall?id=0',
    name: 'index',
    component: AzIndex,
    children: [
      {
        path:'wall',
        component: () => import('../views/WallMessage.vue')
      }
    ]
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('../views/Register.vue')
  }
]

const router = createRouter ({
  history: createWebHashHistory(),
  routes,
})

export default router
