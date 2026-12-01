<template>
  <div class="wall-index">
    <topBar></topBar>
    <div class="bg-wrap">
      <video :src="lightBg" autoplay loop muted playsinline ref="lightVideo" class="bg-video" :class="{ 'bg-hidden': isDark }"></video>
      <video :src="darkBg" autoplay loop muted playsinline ref="darkVideo" class="bg-video bg-dark" :class="{ 'bg-hidden': !isDark }"></video>
    </div>
    <router-view></router-view>
    <foot-bar-vue></foot-bar-vue>
    <tab-bar-vue></tab-bar-vue>
  </div>
</template>
<script>
import TopBar from '@/components/TopBar.vue'
import FootBarVue from '@/components/FootBar.vue';
import { signIpApi } from '@/api/index.js'
import { useUserStore } from '@/stores/user'
import lightBg from '@/assets/images/BG.mp4'
import darkBg from '@/assets/images/starry-bg.mp4'
import TabBarVue from '@/components/TabBar.vue'
  export default {
    data() {
      return{
        aaa: '',
        lightBg,
        darkBg,
        isDark: document.documentElement.getAttribute('data-theme') === 'dark'
      }
    },
    components: {
      //组件
      TopBar,
      FootBarVue,
      TabBarVue,
    },
    computed: {

    },
    created() {
      this.getUser()
    },
    mounted() {
      //主题切换时换背景视频：隐藏的那个暂停播放省资源
      const syncVideo = () => {
        this.isDark ? this.$refs.lightVideo?.pause() : this.$refs.darkVideo?.pause()
        const active = this.isDark ? this.$refs.darkVideo : this.$refs.lightVideo
        active?.play().catch(() => {})
      }
      syncVideo()
      this.themeObserver = new MutationObserver(() => {
        this.isDark = document.documentElement.getAttribute('data-theme') === 'dark'
        syncVideo()
      })
      this.themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    },
    beforeUnmount() {
      this.themeObserver?.disconnect()
    },
    methods:{
      getUser() {
        //已登录：优先恢复localStorage里的登录态
        let login = localStorage.getItem('user')
        if (login) {
          useUserStore().setUser(JSON.parse(login))
          return
        }
        //未登录：游客用ip当userid
        signIpApi().then((res) => {
          let user = {
            id: res.id,
          }
          useUserStore().setUser(user)
        }).catch(() => {})
      }
    },
  }
</script>
<style lang="less" scoped>
  .wall-index {
    .bg-wrap {
      .bg-video {
        position: fixed;
        top: 0;
        left: 0;
        z-index: -1;
        height: 880px;
        transition: opacity 0.4s;
      }
      .bg-dark {
        width: 100vw;
        height: 100vh;
        object-fit: cover;
      }
      .bg-hidden {
        opacity: 0;
      }
    }
  }
</style>