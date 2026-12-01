/**
 * 轻量级全局提示（纯DOM实现，不依赖任何UI库）
 * 用法：import { toast } from '@/utils/toast'
 *      toast('提示内容')            默认警告样式
 *      toast('成功啦', 'success')   可选 warning / error / success
 * 多条提示自动从上往下排列，2.5秒后自动消失
 */
let box = null
function getBox() {
  if (box) return box
  box = document.createElement('div')
  box.style.cssText =
    'position:fixed;top:20px;left:50%;transform:translateX(-50%);z-index:9999;' +
    'display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none;'
  document.body.appendChild(box)
  return box
}
//三种样式的配色（对齐常见UI库的警告/错误/成功色）
const TYPE_STYLE = {
  warning: 'background:#fdf6ec;color:#e6a23c;border:1px solid #faecd8;',
  error: 'background:#fef0f0;color:#f56c6c;border:1px solid #fde2e2;',
  success: 'background:#f0f9eb;color:#67c23a;border:1px solid #e1f3d8;',
}
export function toast(message, type = 'warning', duration = 2500) {
  const el = document.createElement('div')
  el.textContent = message
  el.style.cssText =
    'padding:10px 20px;border-radius:6px;font-size:14px;line-height:1.5;max-width:80vw;' +
    'box-shadow:0 2px 12px rgba(0,0,0,.1);opacity:0;transition:opacity .3s;' +
    (TYPE_STYLE[type] || TYPE_STYLE.warning)
  getBox().appendChild(el)
  //下一帧再改透明度，保证过渡动画能触发
  requestAnimationFrame(() => (el.style.opacity = '1'))
  setTimeout(() => {
    el.style.opacity = '0'
    setTimeout(() => el.remove(), 300)
  }, duration)
}
