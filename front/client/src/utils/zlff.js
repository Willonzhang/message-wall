//取色器hex转卡片颜色：和预设色一样带30%透明度，保持卡片磨砂质感
export const hexToColor = (hex) => {
  let r = parseInt(hex.slice(1, 3), 16)
  let g = parseInt(hex.slice(3, 5), 16)
  let b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, 0.30)`
}
//时间方法
export const dateOne = (e) => {
  let date = new Date(e)
  let y = date.getFullYear()
  let m = date.getMonth() + 1
  let d = date.getDate()
  m = m < 10 ? '0' + m : m
  d = d < 10 ? '0' + d : d
  return y + '.' + m + '.' + d
}
//获取图片
export const getObjectURL = (file) => {
  let url = null
  if (window.createObjectURL != undefined) { //基础浏览器
    url = window.createObjectURL(file)
  }else if (window.URL != undefined) { //火狐浏览器
    url = window.URL.createObjectURL(file)
  } else if (window.webkitURL != undefined) { //webkit或谷歌浏览器
    url = window.webkitURL.createObjectURL(file)
  }
  return url
}