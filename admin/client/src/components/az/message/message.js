import { createVNode, render } from 'vue'
import AzMessage from './AzMessage.vue'
const divVNode = createVNode('div', { class: 'xtx-message-container' })
render(divVNode, document.body)
const div = divVNode.el
const AZMessage = ({ message, type }) => {
  //1.动态创建虚拟DOM - createVNode（h）函数
  const comVNode = createVNode(AzMessage, { message, type })
  //2.渲染到body页面中 - render函数
  //render(comVNode, document.body)
  render(comVNode, div)
  //3.提示在3s后自动卸载
  setTimeout(() => {
    render(null, div)
  }, 6000)
}
export default AZMessage