<template>
  <div class="foot-bar">
    <div class="foot-bar-inner">
    <div class="foot-left">
      <div class="logo">
        <img src="@/assets/images/xxq.svg" class="logo-img"/>
        <p class="logo-name">信息墙</p>
      </div>
      <p class="top-p">信息墙是本人独自开发的，为便于与用户交流的留言平台。</p>
      <p class="top-p">用户将留言便签贴在留言墙上，用户可以自定义便签颜色和内容属性，不仅可以用于交流，也是一场记录。</p>
      <p class="state"><span>申明</span><span>备案/许可证粤ICP备19012866号</span><span>网站备案/许可证粤ICP备19012866号</span></p>
    </div>
    <div class="link">
      <p class="title">链接</p>
      <div class="line-inner">
        <a href="#" target="_blank" class="link-name">关于我们</a>
        <a href="#" target="_blank" class="link-name">联系我们</a>
      </div>
    </div>
    <div class="foot-right">
      <p class="title">打赏</p>
      <div class="right-inner">
        <div>
          <img src="@/assets/images/wechat.png">
          <p class="ds-title">微信支付</p>
        </div>
        <div>
          <img src="@/assets/images/alipay.jpg">
          <p class="ds-title">支付宝支付</p>
        </div>
      </div>
    </div>
    </div>
  </div>
</template>
<script>
export default {
  name:'FootBar',
}
</script>
<style lang="less" scoped>
  .foot-bar {
    width: 100%;
    height: 200px;
    /*底栏本身是深色横条设计，两种主题下都保持原色，不随文字色变量翻转*/
    background: #202020;
    padding: 20px;
    box-sizing: border-box;
    margin-top: 40px;
    .foot-bar-inner {
      width: 1200px;
      margin: 0 auto;
      display: flex;
      justify-content: space-between;
      p {
        color: rgba(255, 255, 255, 0.5);
      }
    }
    .foot-left {
      .logo {
        display: flex;
        margin-bottom: 24px;
        align-items: center;
        .logo-img {
          width: 40px;
          height: 40px;
          margin-right: 10px;
        }
        .logo-name {
          font-size: 20px;
          color: #F6F6F8;
          font-weight: 600;
          padding-left: 10px;
        }
      }
      .top-p {
        font-size: @size-12;
        padding-bottom: 4px;
        width: 400px;
      }
      .state {
        font-size: @size-12;
        padding-top: 26px;
        span {
          padding-right: 20px;
        }
      }
    }
    .title {
      font-size: @size-16;
      padding-bottom: 12px;
    }
    .link {
      padding: 0 40px;
      flex: 1;
      .line-inner {
        a {
          color: rgba(255, 255, 255, 0.5);
          padding-right: 20px;
          font-size: @size-12;
        }
      }
    }
    .foot-right {
      .right-inner {
        display: flex;
        img {
          width: 100px;
          padding-right: 40px;
        }
        .da-title {
          font-size: @size-12;
          padding-top: 8px;
        }
      }
    }
  }
  //手机端：三栏纵向堆叠
    @media (max-width: 768px) {
      .foot-bar {
        height: auto;
        padding: 20px 16px;
        .foot-bar-inner {
          width: 100%;
          flex-direction: column;
          .foot-left {
            .top-p {
              width: 100%;
            }
            .state {
              span {
                display: block;
                padding-right: 0;
                padding-bottom: 4px;
              }
            }
          }
          .link {
            padding: 24px 0 0;
          }
          .foot-right {
            padding-top: 24px;
            .right-inner {
              img {
                width: 80px;
                padding-right: 24px;
              }
            }
          }
        }
      }
    }
</style>