<template>
  <transition name="view">
  <div class="az-viewer" v-if="isView">
    <div class="bg"></div>
    <div class="viewer-photo">
      <img :src="baseUrl + photos[nowNumber]" class="photo-img"/>
    </div>
    <div class="switch sw-left" @click="changeNumber(0)" v-show="nowNumber > 0">
      <span class="iconfont"><SvgIcon name="xiangzuo_34582190"></SvgIcon></span>
    </div>
    <div class="switch sw-right" @click="changeNumber(1)" v-show="nowNumber < photos.length - 1">
      <span class="iconfont"><SvgIcon name="xiangyou_34582200"></SvgIcon></span>
    </div>
  </div>
  </transition>
</template>
<script>
import SvgIcon from '@/components/SvgIcon.vue'
import { baseUrl } from '@/utils/env'
export default {
  data() {
    return {
      baseUrl,
    }
  },
  props: {
    photos: {
      default: () => [],
    },
    nowNumber: {
      type: Number,
      default: 0,
    },
    isView: {
      default: false,
    }
  },
  methods: {
    changeNumber(e) {
      this.$emit('viewSwitch', e)
    }
  },
  components: {
    SvgIcon,
  },
}
</script>
<style lang="less" scoped>
.view {
  // 入场
  &-enter {
    &-from {
      opacity: 0;
    }
    &-active {
      transition: all 0.2s ease-in-out;
    }
    &-to {
      opacity: 1;
    }
  }
  // 出场
  &-leave {
    &-from {
      opacity: 1;
    }
    &-active {
      transition: all 0.2s ease-in-out;
    }
    &-to {
      opacity: 0;
    }
  }
}
.az-viewer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  .bg {
    position: absolute;
    top: 0;
    left: 0;
    background: rgba(255, 255, 255, 0.90);
    backdrop-filter: blur(20px);
    height: 100%;
    width: 100%;
  }
  .viewer-photo {
    position: absolute;
    padding: 82px 454px 0px 96px;
    padding-right: 350px;
    box-sizing: border-box;
    width: 100%;
    height: 100%;
    overflow-y: auto;
    display: flex;
    justify-content: center;
    img {
      max-width: 100%;
    }
  }
  .switch {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    background: @gray-2;
    color: @gray-10;
    position: absolute;
    margin: auto;
    top: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0.5;
    transition: @tr;
    cursor: pointer;
    .iconfont {
      font-size: 24px;
    }
    &:hover {
      opacity: 1;
    }
  }
  .sw-left {
    left: 20px;
  }
  @media (max-width: 768px) {
    .viewer-photo {
      padding: 70px 12px 0;
    }
    .sw-left {
      left: 12px;
    }
    .sw-right {
      right: 12px;
    }
  }
  .sw-right {
    right: 380px;
  }
}
</style>