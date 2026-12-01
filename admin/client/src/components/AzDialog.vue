<template>
  <!-- 遮罩层：点空白处关闭 -->
   <div class="az-dialog-mask" v-if="visible" @click.self="$emit('cancel')">
    <div class="az-dialog">
      <p class="dialog-title">{{ title }}</p>
      <div class="dialog-body">
        <slot></slot>
      </div>
      <div class="dialog-footer">
        <Az-Button-Vue nom="secondary" @click="$emit('cancel')">取消</Az-Button-Vue>
        <Az-Button-Vue nom="cprimary" @click="$emit('confirm')">{{ confirmText }}</Az-Button-Vue>
      </div>
    </div>
   </div>
</template>
<script setup>
  import AzButtonVue from './AzButton.vue'
  import { defineProps, defineEmits } from 'vue'
  defineProps({
    visible: {
      default: false,     //是否显示
    },
    title: {
      default: '提示',     //标题
    },
    confirmText: {
      default: '确定',     //确定按钮文本
    }
  })
  defineEmits(['confirm', 'cancel'])
</script>
<style lang="less" scoped>
  .az-dialog-mask {
    position: fixed;
    inset: 0; //上下左右全是0,铺满全屏
    background: rgba(0, 0, 0, 0.4);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    .az-dialog {
      width: 420px;
      background: #fff;
      border-radius: 12px;
      padding: 24px;
      .dialog-title {
        font-size: @size-16;
        font-weight: bold;
        color: @gray-0;
      }
      .dialog-body {
        padding: 16px 0;
        color: @gray-1;
      }
      .dialog-footer {
        display: flex;
        justify-content: flex-end;
        gap: @padding-12;
      }
    }
  }
</style>