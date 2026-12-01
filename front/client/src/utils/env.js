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
  baseUrl = ''
  baseImgPath = ''
}else {
  //生产打包用服务器地址；本地npm run serve走上面的development分支，不受影响
  baseUrl = '/front-api'
  baseImgPath = '/front-api'
}

export {
  baseUrl,
  routerMode,
  baseImgPath
}