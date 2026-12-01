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