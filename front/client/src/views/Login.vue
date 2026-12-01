<template>
  <div class="login-page">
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
    <!-- 标题+登录卡片 -->
    <div class="login-box">
      <p class="title">登录信息墙</p>
      <p class="subtitle">欢迎回来，继续记录你的每一刻</p>
      <div class="card">
        <div class="input-wrap" :class="{error: nameMsg}">
          <input type="text" placeholder="请输入用户名" v-model="username" @blur="verifyName">
          <p class="msg">{{ nameMsg }}</p>
        </div>
        <div class="input-wrap pwd-wrap" :class="{error: pwdMsg}">
          <input :type="showPwd ? 'text' : 'password'" placeholder="请输入密码" v-model="password" @blur="verifyPwd">
          <span class="eye" @click="showPwd = !showPwd">
            <SvgIcon :name="showPwd ? 'yanjing_34582202' : 'biyan_34582157'"></SvgIcon>
          </span>
          <p class="msg">{{ pwdMsg }}</p>
        </div>
        <div class="tool">
          <label class="remember">
            <input type="checkbox" v-model="remember">
            <span>记住我</span>
          </label>
          <a class="forget" href="javascript:;">忘记密码？</a>
        </div>
        <az-button-vue nom="cprimary" size="max" class="submit" @click="submitLogin">登 录</az-button-vue>
        <p class="link">没有账号？<a @click="goRegister">注册</a></p>
      </div>
    </div>
  </div>
</template>
<script>
import AzButtonVue from '@/components/AzButton.vue'
import { loginApi } from '@/api/index'
import { useUserStore } from '@/stores/user'
  export default {
    name: 'LoginView',
    data() {
      return {
        username: '',     //用户名
        password: '',     //密码
        remember: false,  //记住我
        showPwd: false,   //密码是否显示
        nameMsg: '',      //用户名错误提示
        pwdMsg: '',       //密码错误提示
      }
    },
    components: {
      AzButtonVue,
    },
    mounted() {
      //回显记住的用户名
      if (localStorage.getItem('username')) {
        this.username = localStorage.getItem('username')
        this.remember = true
      }
    },
    methods: {
      //进入首页
      goHome() {
        this.$router.push('/wall?id=0')
      },
      //校验用户名：6-10位字母/数字/下划线
      verifyName() {
        const reg = /^[a-zA-Z0-9_]{6,10}$/
        if (this.username === '') {
          this.nameMsg = '请输入用户名'
          return false
        }
        if (!reg.test(this.username)) {
          this.nameMsg = '用户名格式错误，6-10位字母、数字或下划线'
          return false
        }
        this.nameMsg = ''
        return true
      },
      //校验密码：6-20位
      verifyPwd() {
        const reg = /^[a-zA-Z0-9-_]{6,20}$/
        if (this.password === '') {
          this.pwdMsg = '请输入密码'
          return false
        }
        if (!reg.test(this.password)) {
          this.pwdMsg = '密码格式错误，6-20位之间'
          return false
        }
        this.pwdMsg = ''
        return true
      },
      //提交登录
      submitLogin() {
        if (!this.verifyName()) return
        if (!this.verifyPwd()) return
        let data = {
          username: this.username,
          password: this.password,
        }
        loginApi(data).then((res) => {
          if (res.code == 200) {
            //记住我：勾选保存，否则清除
            if (this.remember) {
              localStorage.setItem('username', this.username)
            } else {
              localStorage.removeItem('username')
            }
            //登录态存入pinia和localStorage
            let user = {
              id: res.message.id,
              username: res.message.username,
            }
            useUserStore().setUser(user)
            localStorage.setItem('user', JSON.stringify(user))
            this.$router.push('/wall?id=0')
          } else {
            this.$message({ type: "warning", message: res.message })
          }
        }).catch(() => {})
      },
      //去注册
      goRegister() {
        this.$router.push('/register')
      },
    }
  }
</script>
<style lang="less" scoped>
  .login-page {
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
    .login-box {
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
        .tool {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: @padding-20;
          font-size: @size-14;
          color: @gray-1;
          .remember {
            display: flex;
            align-items: center;
            cursor: pointer;
            input {
              margin-right: @padding-4;
            }
          }
          .forget {
            color: @gray-1;
            cursor: pointer;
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
    .login-page {
      .bg-left, .bg-right {
        display: none;
      }
    }
  }
  //手机端：表单盒自适应宽度，改文档流可滚动
  @media (max-width: 768px) {
    .login-page {
      overflow: auto;
      .top-bar {
        padding: 0 12px;
        .logo-name {
          display: none;
        }
      }
      .login-box {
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
