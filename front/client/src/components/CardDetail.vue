<template>
  <div class="card-detail">
    <div class="top-bt">
      <p class="revoke" @click="submitFeedback(2)">{{ isFeedback == 2 ? '已反馈' : '联系墙主撕掉该标签' }}</p>
      <p class="report" @click="submitFeedback(1)">{{ isFeedback == 1 ? '已举报' : '举报' }}</p>
    </div>
    <note-card-vue :note="card"></note-card-vue>
    <div class="from">
      <textarea class="message" placeholder="请输入内容" v-model="discuss"></textarea>
      <div class="bt">
        <input type="text" class="name" placeholder="签名" v-model="name"/>
        <az-button-vue :class="{ notallowed: !isDis }" @click="submit">发送</az-button-vue>
      </div>
    </div>
    <p class="title">评论{{ card.comcount }}</p>
    <div class="commont">
      <div class="commont-li" v-for="(e, index) in comments" :key="index">
        <div class="user-head" :style="{backgroundImage:portrait[e.imgurl]}"></div>
        <div class="comm-m">
          <div class="m-top">
            <p class="name">{{ e.name }}</p>
            <p class="time">{{ dateOne(e.moment) }}</p>
          </div>
          <div class="mm">{{ e.comment }}</div>
        </div>
      </div>
      <p class="more" @click="getComment" v-show="nowpage > 0">加载更多</p>
    </div>
  </div>
</template>
<script>
  import NoteCardVue from '@/components/NoteCard.vue'
  import AzButtonVue from '@/components/AzButton.vue'
  import { portrait } from '@/utils/data'
  import { dateOne } from '@/utils/zlff'
  import { insertCommentApi, findCommentPageApi, insertFeedbackApi } from '@/api/index'
  import { useUserStore } from '@/stores/user'
  export default {
    data() {
      return {
        comments: [],
        portrait,
        dateOne,
        discuss: '',          //输入内容
        name: '匿名',          //用户名
        nowpage: 1,           //当前页
        pagesize: 8,          //一页多少条
        isFeedback: 0,        //是否反馈
      }
    },
    props: {
      card: {
        default: {},
      }
    },
    computed: {
      user() {
        return useUserStore().user
      },
      isDis() {
        if (this.discuss && this.name) {
          return true
        } else return false
      },
      cards() {
        return this.card
      }
    },
    components: {
      NoteCardVue,
      AzButtonVue,
    },
    methods: {
      //提交评论
      submit() {
        if (this.isDis) {
          //如果有用户就用头像，没有就用随机头像
          let img = Math.floor(Math.random() * 4)
          let name = '匿名'
          if (this.name) {
            name = this.name
          }
          let data = {
            wallId: this.cards.id,
            userId: this.user.id,
            imgurl: img,
            moment: new Date(),
            name: name,
            comment: this.discuss,
          }
          // console.log(data)
          insertCommentApi(data).then(() => {
            this.comments.unshift(data)
            this.cards.comcount++
            //清空评论框
            this.discuss = ''
            this.name = '匿名'
          }).catch(() => {})
        }
      },
      //获取评论
      getComment() {
        if (this.nowpage > 0) {
          let data = {
            id: this.card.id,
            page: this.nowpage,
            pagesize: this.pagesize,
          }
          findCommentPageApi(data).then((res) => {
            this.comments = this.comments.concat(res.message)
            //设置下一次的page
            if (res.message.length == this.pagesize) {
              this.nowpage++
            } else this.nowpage = 0
            // console.log(this.comments)
          }).catch(() => {})
        }
      },
      //提交反馈
      submitFeedback(type) {
        if (this.isFeedback) return //防止重复提交
        let data = {
          wallId: this.card.id,
          userId: this.user.id,
          type: type,
          moment: new Date(),
        }
        insertFeedbackApi(data).then((res) => {
          if (res.code == 200) {
            this.isFeedback = type
            this.$message({
              type: 'success',
              message: type == 1 ? '举报成功，感谢反馈' : '已通知墙主处理'
            })
          } else {
            this.$message({
              type: 'warning',
              message: res.message
            })
          }
        }).catch(() => {})
      },

    },
    mounted() {
      this.getComment()
    },
    watch: {
      card() {
        //卡片发生变化
        this.nowpage = 1
        this.comments = []
        this.getComment()
        this.isFeedback = 0
      }
    }
  }

</script>
<style lang="less" scoped>
  .card-detail {
    position: relative;
    padding: @padding-20 @padding-20 0 @padding-20;
    .top-bt {
      padding: @padding-20;
      display: flex;
      .revoke {
        color: @primary-color;
        cursor: pointer;
        padding-right: 30px;
        font-size: @size-16;
      }
      .report {
        font-size: @size-16;
        color: @warning-color;
        cursor: pointer;
      }
    }
    .from {
      
      .message {
        background: none;
        height: 56px;
        border: 1px solid rgba(148, 148, 148, 1);
        padding: @padding-8;
        resize: none;
        width: 100%;
        box-sizing: border-box;
        margin-top: @padding-12;
      }
    .bt {
      display: flex;
      padding-top: 4px;
      justify-content: space-between;
    }
      .name {
        width: 200px;
        box-sizing: border-box;
        padding: 7px;
        background: none;
        border: 1px solid rgba(148, 148, 148, 1);
        line-height: 20px;
      }
    }
    .title {
      font-weight: 600;
      padding-top: 30px;
      padding-bottom: 20px;
    }
    .more {
      color: @gray-1;
      text-align: center;
      padding: 20px;
      cursor: pointer;
    }
    .commont-li {
      display: flex;
      padding-bottom: 30px;
      .user-head {
        flex: none;
        width: 28px;
        height: 28px;
        border-radius: 20px;
      }
      .comm-m {
        padding-left: @padding-8;
      }
      .m-top {
        display: flex;
        align-items: center;
        .name {
          font-weight: 600;
        }
        .time {
          font-size: @size-12;
          padding-left: @padding-4;
          color: @gray-2;
        }
      }
      .mm {
        padding-top: @padding-4;
      }
    }
    :deep(.zl-node-card:hover) {
      transform: none;
      box-shadow: none;
    }
  }
  //手机端：评论签名输入框自适应宽度
    @media (max-width: 768px) {
      .from {
        .bt {
          .name {
            width: auto;
            flex: 1;
            margin-right: @padding-8;
          }
        }
      }
    }
</style>