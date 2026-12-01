//Vite 下静态资源要用 ESM import 导入（webpack 的 require 浏览器不认识）
import cardSvg from '../assets/images/card.svg'
import photo1Svg from '../assets/images/photo1.svg'

//墙的性质
export const wallType = [
  {
    name: '留言墙',
    slogan: '很多事情值得记录，当然也值得回味。',
  },
  {
    name: '照片墙',
    slogan: '很多事情值得记录，当然也值得回味。',
  }
];
//分类标签
export const label = [
  ['留言','目标','理想','过去','将来','爱情','亲情','友情','秘密','信条','无题'],
  ['我','ta','喜欢的','有意义的','值得纪念的','母校','生活','天空','我在的城市','大海']
]
//卡片颜色
export const cardColor = [
  'rgba(252, 175, 162, 0.30)',
  'rgba(255, 227, 148, 0.30)',
  'rgba(146, 230, 245, 0.30)',
  'rgba(168, 237, 138, 0.30)',
  'rgba(202, 167, 247, 0.30)',
  'rgba(212, 212, 212, 0.30)'
]
//卡片颜色
export const cardColor1 = [
  'rgba(252, 175, 162, 1)',
  'rgba(255, 227, 148, 1)',
  'rgba(146, 230, 245, 1)',
  'rgba(168, 237, 138, 1)',
  'rgba(202, 167, 247, 1)'
]
//头像背景
export const portrait = [
  'linear-gradient(180deg,#FFA9D9 0%, #E83D3D 100%)',
  'linear-gradient(180deg,#FFA7EB 0%, #F026A8 100%)',
  'linear-gradient(180deg,#F5A8FF 0%, #BF23E5 100%)',
  'linear-gradient(180deg,#DFA1FF 0%, #9A36F0 100%)',
  'linear-gradient(180deg,#C9AAFF 0%, #6D3CF5 100%)',
  'linear-gradient(180deg,#9EAAFF 0%, #3846F4 100%)',
  'linear-gradient(180deg,#8CD8FF 0%, #2A6AF0 100%)',
  'linear-gradient(180deg,#7BE7FF 2%, #1E85E2 100%)',
  'linear-gradient(180deg,#92FDFF 0%, #14B2DD 100%)',
  'linear-gradient(180deg,#89FED8 0%, #18C997 100%)',
  'linear-gradient(180deg,#D7FFA7 0%, #5ED52A 100%)',
  'linear-gradient(180deg,#FFED48 0%, #FD9E16 100%)',
  'linear-gradient(180deg,#FFDC83 0%, #F88816 100%)',
  'linear-gradient(180deg,#FFBA8D 1%, #EB6423 100%)',
]
//为空的时候显示
export const none = [
  {
    url: cardSvg,
    msg: '还没有留言，快贴上第一张吧',
  },
  {
    url: photo1Svg,
    msg: '还没有照片，快上传第一张吧',
  }
]
//格式化时间：兼容ISO字符串(2026-09-01T06:58:40.757Z)，输出 2026-09-01 14:58:40
export function formatTime(str) {
  let d = new Date(str)
  //解析失败就原样返回
  if (isNaN(d.getTime())) return str
  let p = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}