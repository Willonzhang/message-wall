<template>
  <button :class="[size, nom]" class="az-button"><slot></slot></button>
</template>
<script>
export default {
  props: {
    size: {
      default:'base',
    },
    nom: {
      default:'primary',
    }
  }
}
</script>
<style lang="less" scoped>
.az-button {
  text-align: center;
  border: none;
  cursor: pointer;
}
//size
.max {
  min-width: 100px;
  height: 48px;
  border-radius: 24px;
  padding: 0 24px;
}
.base {
  min-width: 80px;
  height: 36px;
  border-radius: 24px;
  padding: 0 20px;
}
.small {
  min-width: 72px;
  height: 32px;
  border-radius: 24px;
  padding: 0 20px;
}
//nom
.primary {
  background: @gray-0;
  color: @gray-9;
}
.secondary {
  background: none;
  color: @gray-0;
  border: 1px solid @gray-0;
}
.cprimary {
  background: @primary-color;
  color: @gray-9;
  font-weight: 600;
}
.csecondary {
  background: @gray-9;
  color: @gray-0;
}
.notallowed {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>