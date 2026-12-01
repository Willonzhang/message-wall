<template>
  <div class="top-bar">
    <div class="logo">
      <img src="@/assets/images/xxq.svg" class="logo-img"/>
      <p class="logo-name">信息墙</p>
    </div>
    <div class="menu">
      <az-button-vue :nom="id == 0 ?'cprimary' : 'csecondary'" class="menu-message" @click="changeWall(0)">留言墙</az-button-vue>
      <az-button-vue :nom="id == 1 ?'cprimary' : 'csecondary'" class="menu-phone" @click="changeWall(1)">照片墙</az-button-vue>
    </div>
    <div class="user" :class="{ 'menu-open': showMenu }">
      <div class="theme-bt" :title="{auto:'跟随系统',light:'浅色模式',dark:'深色模式'}[theme]" @click="toggleTheme">
        <SvgIcon :name="{auto:'geshishua_36104445',light:'taiyang_34582176',dark:'yueliang_34582210'}[theme]"></SvgIcon>
      </div>
      <div class="user-head" :style="headStyle" @click.stop="toggleMenu"></div>
      <!-- 悬浮用户菜单 -->
      <div class="user-menu" v-if="user.username">
        <p class="menu-name">{{ user.username }}</p>
        <label class="menu-li">
          上传头像
          <input type="file" accept="image/*" @change="uploadAvatar" />
        </label>
        <p class="menu-li out" @click="logout">退出登录</p>
      </div>
    </div>
  </div>
</template>
<script>
  import SvgIcon from '@/components/SvgIcon.vue' 
  import { switchTheme, getThemeSetting } from '@/utils/theme.js'
  import AzButtonVue from './AzButton.vue'
  import { signIpApi, profileApi } from '@/api/index.js'
  import { baseUrl } from '@/utils/env.js'
  import { portrait } from '@/utils/data.js'
  import { useUserStore } from '@/stores/user'
  export default {
    data() {
      return{
        baseUrl,
        theme: getThemeSetting(),
        showMenu: false,
      }
    },
    components: {
      AzButtonVue,
      SvgIcon,
    },
    computed: {
      id() {
        return this.$route.query.id
      },
      user() {
        return useUserStore().user
      },
      headStyle() {
        if (this.user.avatar) {
          return { backgroundImage: `url(${this.baseUrl + this.user.avatar})`}
        }
        //游客：用userId(ip)算一个固定索引，同一游客每次头像不变
        let uid = String(this.user.id || '')
        let num = 0
        for (let i = 0; i < uid.length; i++) {
          num += uid.charCodeAt(i)
        }
        return { backgroundImage: portrait[num % portrait.length] }
      },
    },
    methods: {
      //切换主题
      toggleTheme() {
        this.theme = switchTheme()
      },
      //切换
      changeWall(e) {
        this.$router.push({
          query: { id: e },
        })
      },
      //未登录点头像去登录
      goLogin() {
        if (!this.user.username) {
          this.$router.push('/login')
        }
      },
      //点头像切换用户菜单
      toggleMenu() {
        if (!this.user.username) {
          this.goLogin()
          return
        }
        this.showMenu = !this.showMenu
      },
      //上传头像
      uploadAvatar() {
        let file = document.querySelector('.user input[type=file]')
        if (file.files.length > 0) {
          let formData = new FormData()
          formData.append('file', file.files[0])
          profileApi(formData).then((res) => {
            //头像地址写回pinia和localStorage
            let user = { ...this.user, avatar: res }
            useUserStore().setUser(user)
            localStorage.setItem('user', JSON.stringify(user))
            file.value = ''
            this.$message({ type: "success", message: "头像上传成功"})
          }).catch(() => {})
        }
      },
      //退出登录：清登录态，恢复游客ip身份并刷新
      logout() {
        localStorage.removeItem('user')
        signIpApi().then((res) => {
          //signip接口返回的是{id: ip}，别读成res.ip（会得到undefined导致发留言500）
          useUserStore().setUser({ id: res.id })
        }).catch(() => {})
        this.$message({ type: "success", message: "已退出登录"})
        //刷新页面，让已创建的卡片组件重新拿到游客身份
        setTimeout(() => {
          location.reload()
        }, 600)
      }
    },
    mounted() {
      //点击页面空白处收起用户菜单
      this.closeMenu = () => { this.showMenu = false }
      document.addEventListener('click', this.closeMenu)
    },
    beforeUnmount() {
      document.removeEventListener('click', this.closeMenu)
    },
  }
</script>
<style lang="less" scoped>
  .top-bar {
    width: 100%;
    height: 52px;
    background: var(--card-bg);
    box-shadow: 0px 0px 4px 0px rgba(0, 0, 0, 0.1);
    backdrop-filter: blur(10px);
    position: fixed;
    top: 0;
    left: 0;
    z-index: 999;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 30px;
    box-sizing: border-box;
    .logo {
      display: flex;
      align-items: center;
      width: 200px;
      .logo-img {
        width: 40px;
        height: 40px;
        margin-right: 10px;
        padding-left: 10px;
      }
      .logo-name {
        font-size: 20px;
        color: @gray-0;
        font-weight: bold;
        padding-left: 10px;
      }
    }
    .menu {
      .menu-message {
        margin-right: 24px;
      }
    }
    .user {
      width: 200px;
      display: flex;
      justify-content: flex-end;
      position: relative;
      gap: 16px;
      .theme-bt {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: @gray-1;
        transition: @tr;
        &:hover {
          background: @gray-9;
          color: @gray-0;
        }
        &.menu-open {
          .user-menu {
            display: block;
          }
        }
        .svg-icon {
          font-size: 18px;
        }
      }
      .user-head {
        float: right;
        border-radius: 50%;
        height: 36px;
        width: 36px;
        background-image: linear-gradient(180deg, #7BE7FF 2%, #1E85E2 100%);
        background-size: cover;
        background-position: center;
        cursor: pointer;
      }
      //悬浮菜单
      .user-menu {
        display: none;
        position: absolute;
        top: 36px;
        right: 0;
        width: 140px;
        background: var(--card-bg);
        border-radius: 8px;
        box-shadow: 0px 4px 16px 0px rgba(0, 0, 0, 0.10);
        backdrop-filter: blur(10px);
        padding: @padding-8 0;
        z-index: 1000;
        .menu-name {
          font-size: @size-14;
          color: @gray-0;
          font-weight: 600;
          text-align: center;
          padding-bottom: @padding-8;
          border-bottom: 1px solid #EBEBEB;
          margin: 0 @padding-12;
        }
        .menu-li {
          font-size: @size-14;
          color: @gray-1;
          padding: 10px @padding-20;
          cursor: pointer;
          transition: @tr;
          &:hover {
            background: var(--hover-bg);
            color: @gray-0;
          }
          //隐藏原生文件选择框
          input {
            display: none;
          }
        }
        .out {
          color: @warning-color;
        }
      }
      //悬浮显示：鼠标在头像或菜单上时都保持展开
      &:hover {
        .user-menu {
          display: block;
        }
      }
    }
  }
  @media (max-width: 768px) {
    .top-bar {
      padding: 0 12px;
      .logo {
        width: auto;
        .logo-img {
          margin-right: 0;
          padding-left: 0;
        }
        .logo-name {
          display: none;
        }
      }
      .menu {
        display: none;
      }
      .user {
        width: auto;
      }
    }
  }
</style>