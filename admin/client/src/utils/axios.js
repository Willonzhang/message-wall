import { baseUrl } from './env'
import axios from 'axios'
import { toast } from './toast'
const service = axios.create({
  //process.env.NODE_ENV == 'development' 来判断是否开发环境
  //easy-mock服务挂了，暂时不使用了
  baseURL: baseUrl,
  timeout: 10000
})
//添加请求拦截器
service.interceptors.request.use(
  //在发送请求之前做些什么
  config => {
    //自动带上管理员ID,后端adminAuth中间件要读
    let admin = JSON.parse(localStorage.getItem('admin') || '{}')
    if (admin.id) {
      config.headers.adminId = admin.id
    }
    return config
  },
  //对请求错误做些什么
  error => {
    console.log(error)
    return Promise.reject()    
  }
)
//添加响应拦截器：统一处理业务失败和网络错误，所有页面不用再各自弹提示
service.interceptors.response.use(
  response => {
    const res = response.data
    //后端约定：HTTP 200 但 code 非 200 属于业务失败（如密码错误、未授权）
    //统一弹提示并 reject，让页面 .then 里的成功逻辑不再执行
    if (res && res.code !== undefined && res.code !== 200) {
      toast(res.message || '操作失败', 'error')
      return Promise.reject(res)
    }
    return res
  },
  //网络层失败：断网、超时、502等，请求根本没成功到达业务层
  error => {
    toast(error.code === 'ECONNABORTED' ? '请求超时，请稍后重试' : '网络异常，请稍后重试', 'error')
    return Promise.reject(error)
  }
)
export default service