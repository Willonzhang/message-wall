<template>
  <div class="layout">
    <!-- 左侧菜单栏 -->
     <aside class="side-bar">
      <div class="logo">
        <img src="@/assets/images/xxq.svg" class="logo-img"/>
        <p class="logo-name">留言墙后台管理</p>
      </div>
      <!-- 菜单:数据驱动渲染,加页面只需menuList加一行 -->
       <ul class="menu">
        <li v-for="item in menuList" :key="item.path" :class="{active: $route.path === item.path}" @click="$router.push(item.path)">
          <SvgIcon :name="item.icon" class="menu-icon"></SvgIcon>
          <span>{{ item.name }}</span>
        </li>
       </ul>
       <!-- 底部管理员信息 -->
        <div class="admin-info">
          <div class="avatar" :style="{background: avatarBg}">{{ avatarText }}</div>
          <p class="admin-name">{{ admin.username || '未登录' }}</p>
          <p class="logout" @click="logout">退出登录</p>
        </div>
     </aside>
     <!-- 右侧主体 -->
      <div class="main">
        <header class="top-bar">
          <p class="crumbs">后台管理<span class="sep">/</span>{{ currentName }}</p>
          <div class="right">
            <p class="date">{{ date }}</p>
            <span class="exit" @click="logout">退出登录</span>
          </div>
        </header>
        <!-- 内容区 -->
         <main class="content">
          <router-view></router-view>
         </main>
      </div>
  </div>
</template>
<script>
import { portrait } from '@/utils/data'
export default {
  name: 'AdminLayout',
  data() {
    return {
      menuList: [
        { name: '用户管理', path: '/users', icon: 'renyuanxinxi_35995906' },
        { name: '留言信息管理', path: '/messages', icon: 'xinxi_34582199' },
        { name: '评论管理', path: '/comments', icon: 'pinglun_34582166' },
        { name: '照片及评论管理', path: '/photos', icon: 'tupian_34582177' },
        { name: '用户反馈', path: '/feedbacks', icon: 'pinglun_34582166' },
        { name: '敏感词管理', path: '/filters', icon: 'anquan_35995891' },
      ],
      admin: {},    //当前管理员信息
      date: '',     //顶栏日期
    }
  },
  computed: {
    //面包屑页面:拿当前路径去菜单里匹配
    currentName() {
      const item = this.menuList.find(m => m.path === this.$route.path)
      return item ? item.name : ''
    },
    //头像背景:复用front的portrait渐变色,按id取模保证同一人颜色固定
    avatarBg() {
      return portrait[this.admin.id % portrait.length]
    },
    //头像文字:用户名首字母大写
    avatarText() {
      return (this.admin.username || 'A')[0].toUpperCase()
    },
  },
  mounted() {
    this.admin = JSON.parse(localStorage.getItem('admin') || '{}')
    this.date = new Date().toLocaleDateString('zh-CN', {
      year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
    })
  },
  methods: {
    //退出登录:清登录态回登录页,守卫会拦住未登录访问
    logout() {
      localStorage.removeItem('admin')
      this.$router.push('/login')
    },
  },
}
</script>
<style lang="less" scoped>
  .layout {
    display: flex;
    height: 100vh;
    //左侧菜单栏240px深蓝灰
    .side-bar {
      width: 240px;
      flex-shrink: 0;
      background: @admin-side;
      color: rgba(255, 255, 255, 0.65);
      display: flex;
      flex-direction: column;
      .logo {
        display: flex;
        align-items: center;
        padding: 14px 20px;
        .logo-img {
          width: 32px;
          height: 32px;
          margin-right: 10px;
        }
        .logo-name {
          font-size: @size-16;
          color: #fff;
          font-weight: bold;
        }
      }
      .menu {
        flex: 1;
        padding: @padding-12 0;
        overflow: auto;
        li {
          display: flex;
          align-items: center;
          margin: @padding-4 12px;
          padding: 12px 16px;
          border-radius: 8px;
          cursor: pointer;
          transition: @tr;
          .menu-icon {
            margin-right: 10px;
            font-size: @size-16;
          }
          &:hover {
            color: #fff;
            background: rgba(255, 255, 255, 0.08);
          }
          &.active {
            color: #fff;
            background: @admin-active;
          }
        }
      }
      .admin-info {
        padding: 16px 20px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        .avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-weight: bold;
          flex-shrink: 0;
        }
        .admin-name {
          flex: 1;
          margin-left: 10px;
          color: #fff;
        }
        .logout {
          cursor: pointer;
          &:hover {
            color: #fff;
          }
        }
      }
    }
    //右侧主体
    .main {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0; //防止表格内容撑破布局
      .top-bar {
        height: 56px;
        background: @gray-10;
        border-bottom: 1px solid #E2E8F0;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 24px;
        flex-shrink: 0;
        .crumbs {
          color: @gray-1;
          .sep {
            margin: 0 8px;
            color: @gray-2;
          }
        }
        .right {
          display: flex;
          align-items: center;
          .date {
            color: @gray-1;
            margin-right: @padding-20;
          }
          .exit {
            color: @gray-1;
            cursor: pointer;
            &:hover {
              color: @error-color;
            }
          }
        }
      }
      .content {
        flex: 1;
        background: @admin-bg;
        padding: @padding-20;
        overflow-y: auto;
      }
    }
  }
</style>