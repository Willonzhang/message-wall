/**
 * 配置编译环境的线上环境之间的切换
 * 
 * baseUrl: 域名地址
 * routerMode： 路由模式
 * baseImgPath： 图片存放地址
 * 
 */
let baseUrl = ''
let routerMode = 'hash'
let baseImgPath

if (import.meta.env.DEV) {
  baseUrl = 'http://localhost:3001'
  baseImgPath = 'http://localhost:3000'
}else {
  baseUrl = '/admin-api'
  baseImgPath = '/front-api'
}

export {
  baseUrl,
  routerMode,
  baseImgPath
}