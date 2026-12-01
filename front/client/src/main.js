import 'virtual:svg-icons-register'
import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router/index.js'
import { createPinia } from 'pinia'
import SvgIcon from './components/SvgIcon.vue'
//注册自己的组件
import AZ from '@/components/az/index.js'
import { initTheme } from './utils/theme.js'
initTheme()
import { toast } from '@/utils/toast.js'
const app = createApp(App)
app.use(router)
app.use(createPinia())
app.use(AZ)
app.component('SvgIcon', SvgIcon)
app.config.globalProperties.$message = (opt) => {
  const isObj = typeof opt === 'object'
  toast(isObj ? opt.message : opt, isObj ? (opt.type || 'warning') : 'warning')
}
app.mount('#app')