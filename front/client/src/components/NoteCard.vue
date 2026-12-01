<template>
  <div class="zl-node-card" :style="{width:width,background:cardBg}">
    <div class="top">
      <p class="time">{{ dateOne(card.moment) }}</p>
      <p class="label">{{ label[card.type][card.label] }}</p>
    </div>
    <p class="message" @click="toDetail">{{ card.message }}</p>
    <div class="foot">
      <div class="foot-left">
        <div class="icon" @click="clickLike">
          <span class="iconfont icon-like"><SvgIcon name="xin_1_34631586" :class="{islike:card.islike>0}"></SvgIcon></span>
          <span class="value">{{ card.like }}</span>
        </div>
        <div class="icon" v-show="card.comcount > 0">
          <span class="iconfont"><SvgIcon name="pinglun_34582166"></SvgIcon></span>
          <span class="value">{{ card.comcount }}</span>
        </div>
      </div>
      <div class="name">{{ card.name }}</div>
    </div>
  </div>
</template>
<script>
import SvgIcon from './SvgIcon.vue'
import { label, cardColor } from '@/utils/data'
import { dateOne } from '@/utils/zlff'
import { insertFeedbackApi } from '@/api/index'
import { useUserStore } from '@/stores/user'
  export default {
    data() {
      return{
        label,
        cardColor,
        dateOne,
      }
    },
    components: {
      SvgIcon,
    },
    props: {
      width: {
        default: '100%',
      },
      note: {
        default: {},
      }
    },
    computed: {
      user() {
        return useUserStore().user
      },
      card() {
        return this.note;
      },
      //卡片背景：旧数据color存'0'-'5'下标走色板，新数据直接存颜色值
      cardBg() {
        return /^[0-5]$/.test(String(this.card.color)) ? cardColor[this.card.color] : this.card.color
      }
    },
    created() {
      // console.log(this.card)
    },
    methods: {
      //显示详情
      toDetail() {
        this.$emit('toDetail')
      },
      //点击喜欢
      clickLike() {
        if (this.card.islike == 0) {
          let data = {
            wallId: this.card.id,
            userId: this.user.id,
            type: 0,
            moment: new Date(),
          }
          insertFeedbackApi(data).then(() => {
            //反馈完成
            this.card.like++
            this.card.islike++
          }).catch(() => {})
        }
      }
    }
  }
</script>
<style lang="less" scoped>
  .zl-node-card {
    height: 240px;
    padding: 10px 20px 16px;
    box-sizing: border-box;
    position: relative;
    transition: @tr;
    &:hover {
      transform: scale(1.05);
      box-shadow: 0px 8px 16px 0px rgba(0, 0, 0, 0.10);
      z-index: 10;
    }
    .top {
      display: flex;
      justify-content: space-between;
      padding-bottom: 16px;
      p, .time {
        font-size: @size-12;
        color: @gray-2;
      }
    }
    .message {
      height: 140px;          
      letter-spacing: 0;
      text-align: justify;
      font-family: fa;
      font-size: 15px;
      color: @gray-0;
      cursor: pointer;
    }
    .foot {
      display: flex;
      justify-content: space-between;
      position: absolute;
      bottom: 16px;
      left: 0;
      padding: 0 @padding-20;
      box-sizing: border-box;
      width: 100%;
      .foot-left {
        display: flex;
        .value {
          font-size: @size-12;
          color: @gray-2;
          line-height: @size-16;
          padding-left: @padding-4;
        }
        .iconfont {
          font-size: @size-16;
          color: @gray-2;
        }
        .icon {
          padding-right: @padding-8;
          display: flex;
          align-items: center;
          .icon-like {
            cursor: pointer;
            transition: @tr;
            &:hover {
              color: @like;
            }
          }
          .islike {
            color: @like;
          }
        }
      }
    }
    .name {
      font-family: fa;
      font-size: 17px;
      color: @gray-0;
    }
  }
</style>