//主题模式：auto跟随系统 / light浅色 / dark深色
const THEME_KEY = 'theme'
export const getThemeSetting = () => localStorage.getItem(THEME_KEY) || 'auto'
//把设置翻译成实际主题应用到html上
export const applyTheme = (setting) => {
  let theme = setting
  if (setting == 'auto') {
    theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  document.documentElement.setAttribute('data-theme', theme)
}
//点击切换：auto -> light -> dark -> auto 循环
export const switchTheme = () => {
  const order = ['auto', 'light', 'dark']
  const next = order[(order.indexOf(getThemeSetting()) + 1) % 3]
  localStorage.setItem(THEME_KEY, next)
  applyTheme(next)
  return next
}
//应用启动时调用：应用当前设置 + 监听系统主题变化（仅auto时跟随）
export const initTheme = () => {
  applyTheme(getThemeSetting())
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getThemeSetting() == 'auto') applyTheme('auto')
  })
}