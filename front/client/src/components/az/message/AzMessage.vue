<template>
  <transition name="down">
    <div class="Az-message" v-if="isShow">
      <div class="az-m-i">
        <SvgIcon class="iconfont" :name="style[type].icon" :class="style[type].class"></SvgIcon>
        <span class="text">{{ message }}</span>
      </div>
    </div>
  </transition>
</template>
<script>
  import { ref, onMounted } from 'vue'
  import SvgIcon from '@/components/SvgIcon.vue'
  export default {
    components: {
      SvgIcon,
    },
    name: "AzMessage",
    props: {
      message: {
        type: String,
        default: '',
      },
      type: {
        type: String,
        //warn警告 error错误 success成功
        default: "warning",
      },
    },
    setup() {
      //定义一个对象，包含三种情况的样式，对象key就是类型字符串
      const style = {
        warning: {
          icon: "jinggao_34582161",
          class: "icon-warning",
        },
        error: {
          icon: "quancha_34582162",
          class: "icon-error",
        },
        success: {
          icon: "gou_34631702",
          class: "icon-success",
        },
      }
      //定义一个数据控制显示隐藏，默认是隐藏，组件挂载完毕显示
      const isShow = ref(false)
      onMounted(() => {
        //需调用钩子函数，等dom渲染完成后，再进行赋值，如果在setup中直接赋值，则会被直接渲染
        isShow.value = true
        setTimeout(() => {
          isShow.value = false
        }, 3000)
      })
      return { style, isShow }
    },
  }
</script>
<style lang="less" scoped>
  //动画效果
  .down {
    &-enter {
      &-from {
        transform: translateY(-30px);
        opacity: 0;
      }
      &-active {
        transition: @tr;
      }
      &-to {
        transform: translateY(0px);
        opacity: 1;
      }
    }
    &-leave {
      &-from {
        transform: translateY(0px);
        opacity: 1;
      }
      &-active {
        transition: @tr;
      }
      &-to {
        transform: translateY(-30px);
        opacity: 0;
      }
    }
  }
  .Az-message {
    width: 100%;
    height: 40px;
    position: fixed;
    z-index: 9999;
    top: 20px;
    line-height: 40px;
    display: flex;
    justify-content: center;
    .az-m-i {
      padding: 0 20px;
      border-radius: 4px;
      color:@gray-0;
      background: var(--card-bg);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
    }
    .iconfont {
      margin-right: 6px;
      vertical-align: middle;
    }
    .text {
      vertical-align: middle;
    }
  }
  //icon颜色
  .icon-success {
    color: @primary-color;
  }
  .icon-warning {
    color: @warning-color;
  }
  .icon-error {
    color: @error-color;
  }
</style>