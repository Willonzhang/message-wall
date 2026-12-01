<template>
  <div class="tab-bar">
    <div class="tab-item" :class="{active: id == 0}" @click="changeWall(0)">
      <SvgIcon name="kapian_35995897" class="tab-icon"></SvgIcon>
      <p class="tab-name">留言墙</p>
    </div>
    <div class="tab-item" :class="{active: id == 1}" @click="changeWall(1)">
      <SvgIcon name="tupian_34582177" class="tab-icon"></SvgIcon>
      <p class="tab-name">照片墙</p>
    </div>
  </div>
</template>
<script>
  export default {
    name: 'TabBar',
    computed: {
      id() {
        return this.$route.query.id
      }
    },
    methods: {
      changeWall(e) {
        if (e == this.id) return
        this.$router.push({ query: { id: e } })
      }
    }
  }
</script>
<style lang="less" scoped>
  .tab-bar {
    display: none;
  }
  @media (max-width: 768px) {
    .tab-bar {
      display: flex;
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 56px;
      background: var(--card-bg);
      backdrop-filter: blur(10px);
      box-shadow: 0px -1px 4px 0px rgba(0, 0, 0, 0.06);
      z-index: 998;
      //给手机底部安全区留位
      padding-bottom: env(safe-area-insert-bottom);
      box-sizing: border-box;
      .tab-item {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        color: @gray-2;
        cursor: pointer;
        .tab-icon {
          font-size: 22px;
        }
        .tab-name {
          font-size: @size-12;
        }
      }
      .active {
        color: @primary-color;
        .tab-name {
          font-weight: 600;
        }
      }
    }
  }
</style>