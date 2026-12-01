<template>
  <transition name="modal">
    <div class="az-modal" v-if="isModal">
      <div class="az-modal-head">
        <p class="modal-name">{{ title }}</p>
        <SvgIcon name="cha_34582147" class="icon-guanbi" @click="closeModal"/>
      </div>
      <div class="az-modal-main">
        <slot></slot>
      </div>
    </div>
  </transition> 
</template>
<script setup>
  import { defineProps, defineEmits } from 'vue'
  const props = defineProps({
    title: {
      default: '写留言',
    },
    isModal: {
      default: false,
    },
  });
  const emit = defineEmits(['close'])
  function closeModal() {
    emit('close')
  }
  // onMounted(closeModal)
  props;
</script>
<style lang="less" scoped>
.modal {
  // 入场
  &-enter {
    &-from {
      transform: translateX(360px);
    }
    &-active {
      transition: all 0.2s ease-in-out;
    }
    &-to {
      transform: translateX(0px);
    }
  }
  // 出场
  &-leave {
    &-from {
      transform: translateX(0px);
    }
    &-active {
      transition: all 0.2s ease-in-out;
    }
    &-to {
      transform: translateX(360px);
    }
  }
}
  .az-modal {
    width: 360px;
    height: 100%;
    position: fixed;
    right: 0;
    top: 52px;
    z-index: 100;
    background: rgba(255, 255, 255, 0.80);
    box-shadow: 0px 0px 20px 0px rgba(0, 0, 0, 0.08);
    backdrop-filter: blur(20px);
    
    .az-modal-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 20px;
      .modal-name {
        font-size: 16px;
        color: @gray-0;
        font-weight: 600;
      }
      .icon-guanbi {
        color: @gray-1;
        cursor: pointer;
        padding-right: 5px;
      }
    }
    .az-modal-main {
      height: 100%;
      overflow-y: auto;
      padding-bottom: 116px;
      box-sizing: border-box;
      overflow-x: auto;
      margin: 2px;
    }
    .slot {
      height: 1200px;
      background: #eee;
    }
    .az-modal-main::-webkit-scrollbar {
      //滚动条整体样式
      width: 4px;
      //高宽分别对应横竖滚动条的尺寸
      height: 4px;
    }
    .az-modal-main::-webkit-scrollbar-thumb {
      //滚动条里面的小方块
      border-radius: 4px;
      background: rgba(0, 0, 0, 0.2);
    }
    .az-modal-main::-webkit-scrollbar-track {
      //滚动条里面轨道
      border-radius: 4px;
      background: rgba(0, 0, 0, 0);
    }
  }
  @media (max-width: 768px) {
    .az-modal {
      width: 100%;
      height: 85%;
      top: auto;
      bottom: 0;
      left: 0;
      border-radius: 16px 16px 0 0;
    }
    //入场/出场动画改为从底部滑上滑下
    .modal-enter-from,
    .modal-leave-to {
      transform: translateY(100%);
    }
  }
</style>