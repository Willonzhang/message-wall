<template>
  <div class="register-page">
    <!-- 顶部导航栏 -->
    <div class="top-bar">
      <div class="logo">
        <img src="@/assets/images/xxq.svg" class="logo-img"/>
        <p class="logo-name">信息墙</p>
      </div>
      <az-button-vue nom="secondary" @click="goHome">进入首页</az-button-vue>
    </div>
    <!-- 背景装饰插画 -->
    <img src="@/assets/images/login-bg.svg" class="bg-left">
    <img src="@/assets/images/login-bg1.svg" class="bg-right">
    <!-- 标题+注册卡片 -->
    <div class="register-box">
      <p class="title">注册信息墙</p>
      <p class="subtitle">创建账号，开始记录美好</p>
      <div class="card">
        <div class="input-wrap" :class="{error: nameMsg}">
          <input type="text" placeholder="请输入用户名" v-model="username" @blur="verifyName">
          <p class="msg">{{ nameMsg }}</p>
        </div>
        <div class="input-wrap" :class="{error: phoneMsg}">
          <input type="text" placeholder="请输入手机号" v-model="phone" @blur="verifyPhone">
          <p class="msg">{{ phoneMsg }}</p>
        </div>
        <div class="input-wrap code-wrap" :class="{error: codeMsg}">
          <input type="text" placeholder="请输入验证码" v-model="code" @blur="verifyCode">
          <a class="code-bt" :class="{notallowed: !codeFlag}" @click="getCode">{{ codeText }}</a>
          <p class="msg">{{ codeMsg }}</p>
        </div>
        <div class="input-wrap pwd-wrap" :class="{error: pwdMsg}">
          <input :type="showPwd ? 'text' : 'password'" placeholder="设置密码（6-20位）" v-model="password" @blur="verifyPwd">
          <span class="eye" @click="showPwd = !showPwd">
            <SvgIcon :name="showPwd ? 'yanjing_34582202' : 'biyan_34582157'"></SvgIcon>
          </span>
          <p class="msg">{{ pwdMsg }}</p>
        </div>
        <div class="input-wrap pwd-wrap" :class="{error: confirmMsg}">
          <input :type="showConfirm ? 'text' : 'password'" placeholder="请再次输入密码" v-model="confirm" @blur="verifyConfirm">
          <span class="eye" @click="showConfirm = !showConfirm">
            <SvgIcon :name="showConfirm ? 'yanjing_34582202' : 'biyan_34582157'"></SvgIcon>
          </span>
          <p class="msg">{{ confirmMsg }}</p>
        </div>
        <div class="agree" @click="isAgree = !isAgree">
          <span class="checkbox" :class="{checked: isAgree}"></span>
          <span>已阅读并同意<i>《用户协议》</i></span>
        </div>
        <az-button-vue nom="cprimary" size="max" class="submit" @click="submitRegister">注 册</az-button-vue>
        <p class="link">已有账号？<a @click="goLogin">去登录</a></p>
      </div>
    </div>
  </div>
</template>
<script>
import AzButtonVue from '@/components/AzButton.vue'
import { registerApi } from '@/api/index'
import SvgIcon from '@/components/SvgIcon.vue';
  export default {
    name: 'RegisterView',
    data() {
      return{
        username: '', //用户名
        phone: '', //手机号
        code: '', //验证码
        password: '', //密码
        confirm: '', //确认密码
        nameMsg: '',
        phoneMsg: '',
        codeMsg: '',
        pwdMsg: '',
        confirmMsg: '',
        isAgree: false, //是否同意协议
        codeFlag: true, //验证码按钮是否可点
        codeText: '获取验证码', //验证码按钮文字
        showPwd: false,   //密码是否可见
        showConfirm: false, //确认密码是否可见
      }
    },
    components: {
      AzButtonVue,
      SvgIcon,
    },
    methods: {
      //进入首页
      goHome() {
        this.$router.push('/wall?id=0')
      },
      //校验用户名
      verifyName() {
        const reg = /^[a-zA-Z0-9_]{6,10}$/
        if (!reg.test(this.username)) {
          this.nameMsg = '用户名格式错误，6-10位字母、数字或下划线'
          return false
        }
        this.nameMsg = ''
        return true
      },
      //校验手机号
      verifyPhone() {
        const reg = /^1[3-9]\d{9}$/
        if (!reg.test(this.phone)) {
          this.phoneMsg = '请输入正确的11位手机号码'
          return false
        }
        this.phoneMsg = ''
        return true
      },
      //校验验证码
      verifyCode() {
        const reg = /^\d{6}$/
        if (!reg.test(this.code)) {
          this.codeMsg = '请输入6位验证码'
          return false
        }
        this.codeMsg = ''
        return true
      },
      //校验密码
      verifyPwd() {
        const reg = /^[a-zA-Z0-9-_]{6,20}$/
        if (!reg.test(this.password)) {
          this.pwdMsg = '密码格式错误，6-20位之间'
          return false
        }
        this.pwdMsg = ''
        return true
      },
      //校验两次密码一致
      verifyConfirm() {
        if (this.confirm !== this.password) {
          this.confirmMsg = '两次密码输入不一致，请重新输入'
          return false
        }
        this.confirmMsg = ''
        return true
      },
      //获取验证码（先做前端倒计时，短信接口以后再接）
      getCode() {
        if (!this.codeFlag) return
        if (!this.verifyPhone()) return
        this.codeFlag = false
        let i = 60
        this.codeText = `${i}秒后重新发送`
        let timer = setInterval(() => {
          i--
          this.codeText = `${i}秒后重新发送`
          if (i <= 0) {
            clearInterval(timer)
            this.codeFlag = true
            this.codeText = '获取验证码'
          }
        }, 1000)
      },
      //提交注册
      submitRegister() {
        if (!this.verifyName()) return
        if (!this.verifyPhone()) return
        if (!this.verifyCode()) return
        if (!this.verifyPwd()) return
        if (!this.verifyConfirm()) return
        if (!this.isAgree) {
          this.$message({ type: "warning", message: "请先勾选同意协议"})
          return
        }
        let data = {
          username: this.username,
          password: this.password,
          phone: this.phone,
          moment: new Date(),
        }
        registerApi(data).then((res) => {
          if (res.code == 200) {
            this.$message({ type: "success", message: "注册成功，请登录"})
            this.$router.push('/login')
          } else {
            this.$message({ type: "warning", message: res.message })
          }
        }).catch(() => {})
      },
      //去登录
      goLogin() {
        this.$router.push('/login')
      },
    }
  }
</script>
<style lang="less" scoped>
  .register-page {
    min-height: 100vh;
    background: #E8F3FF;
    position: relative;
    overflow: hidden;
    //顶部导航栏
    .top-bar {
      width: 100%;
      height: 52px;
      background: rgba(255, 255, 255, 0.80);
      box-shadow: 0px 0px 4px 0px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(10px);
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0 30px;
      box-sizing: border-box;
      position: relative;
      z-index: 2;
      .logo {
        display: flex;
        align-items: center;
        .logo-img {
          width: 40px;
          height: 40px;
          margin-right: 10px;
        }
        .logo-name {
          font-size: 20px;
          color: @gray-0;
          font-weight: bold;
        }
      }
    }
    //左下角黄色便签
    .bg-left {
      position: absolute;
      left: 6%;
      bottom: 8%;
      width: 340px;
      z-index: 0;
    }
    //右下角绿色便签，卡片压在上方
    .bg-right {
      position: absolute;
      right: 5%;
      bottom: 6%;
      width: 300px;
      z-index: 0;
    }
    //标题+卡片整体，水平垂直居中
    .register-box {
      width: 400px;
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      z-index: 1;
      .title {
        font-size: 64px;
        font-weight: bold;
        color: @gray-0;
        text-align: center;
      }
      .subtitle {
        font-size: @size-14;
        color: @gray-1;
        text-align: center;
        padding-top: @padding-8;
        padding-bottom: @padding-20;
      }
      .card {
        width: 100%;
        background: @gray-10;
        border-radius: 16px;
        box-shadow: 0px 8px 24px 0px rgba(59, 115, 240, 0.10);
        padding: 32px 36px;
        box-sizing: border-box;
        .input-wrap {
          padding-bottom: @padding-12;
          input {
            width: 100%;
            height: 44px;
            border: 1px solid #DCDFE6;
            border-radius: 8px;
            padding: 0 @padding-12;
            box-sizing: border-box;
            font-size: @size-14;
            transition: @tr;
            &:focus {
              border-color: @primary-color;
            }
          }
          .msg {
            font-size: @size-12;
            color: @error-color;
            padding-top: @padding-4;
          }
          &.error {
            input {
              border-color: @error-color;
            }
          }
        }
        //密码框：右侧眼睛按钮
        .pwd-wrap {
          position: relative;
          input {
            padding: 0 36px 0 @padding-12;
          }
          .eye {
            position: absolute;
            right: @padding-12;
            top: 0;
            height: 44px;
            display: flex;
            align-items: center;
            color: @gray-2;
            font-size: @size-16;
            cursor: pointer;
            transition: @tr;
            &:hover {
              color: @gray-0;
            }
          }
        }
        //验证码行：输入框和按钮同行
        .code-wrap {
          position: relative;
          input {
            padding-right: 110px;
          }
          .code-bt {
            position: absolute;
            right: @padding-12;
            top: 12px;
            color: @primary-color;
            font-size: @size-14;
            cursor: pointer;
          }
          .notallowed {
            color: @gray-2;
            cursor: not-allowed;
          }
        }
        .agree {
          display: flex;
          align-items: center;
          font-size: @size-14;
          color: @gray-1;
          padding-bottom: @padding-20;
          cursor: pointer;
          .checkbox {
            width: 16px;
            height: 16px;
            border: 1px solid #DCDFE6;
            border-radius: 4px;
            margin-right: @padding-8;
            position: relative;
            transition: @tr;
            flex: none;
          }
          .checked {
            background: @primary-color;
            border-color: @primary-color;
            &::after {
              content: '';
              position: absolute;
              left: 5px;
              top: 1px;
              width: 4px;
              height: 8px;
              border: solid @gray-10;
              border-width: 0 2px 2px 0;
              transform: rotate(45deg);
            }
          }
          i {
            font-style: normal;
            color: @primary-color;
          }
        }
        .submit {
          width: 100%;
          background-color: #202020;
        }
        .link {
          text-align: center;
          padding-top: @padding-20;
          font-size: @size-14;
          color: @gray-1;
          a {
            color: @primary-color;
            cursor: pointer;
          }
        }
      }
    }
  }
  //窄屏时隐藏插画
  @media (max-width: 900px) {
    .register-page {
      .bg-left, .bg-right {
        display: none;
      }
    }
  }
  //手机端：表单盒自适应宽度，该文档流可滚动
  @media (max-width: 768px) {
    .register-page {
      overflow: auto;
      .top-bar {
        padding: 0 12px;
        .logo-name {
          display: none;
        }
      }
      .register-box {
        width: 400px;
        max-width: calc(100vw - 32px);
        position: relative;
        top: auto;
        left: auto;
        transform: none;
        margin: 40px auto 32px;
        .title {
          font-size: 36px;
        }
        .card {
          padding: 24px 20px;
        }
      }
    }
  }
</style>
