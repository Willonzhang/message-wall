<template>
  <div class="az-photo-card">
    <img v-if="photo.imgurl" :src="baseUrl + photo.imgurl" class="photo-img"/>
    <div class="photo-bg" @click="toDetail"></div>
    <div class="photo-like" @click="clickLike">
      <span class="iconfont icon-aixin1"><SvgIcon name="xin_2_35585571" :class="{islike:card.islike>0}"></SvgIcon></span>
      <span class="like-data">{{ photo.like }}</span>
    </div>
  </div>
</template>
<script>
import { label, cardColor } from '@/utils/data'
import { baseUrl } from '@/utils/env'
import { insertFeedbackApi } from '@/api/index'
import SvgIcon from '@/components/SvgIcon.vue'
import { useUserStore } from '@/stores/user'
  export default {
    data() {
      return{
        label,
        cardColor,
        baseUrl,
      }
    },
    components: {
      SvgIcon,
    },
    props: {
      photo: {
        default: {},
      }
    },
    computed: {
      user() {
        return useUserStore().user
      },
      card() {
        return this.photo;
      }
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
    },
    created() {
      // console.log(this.photo)
    }
  }
</script>
<style lang="less" scoped>
  .az-photo-card {
    position: relative;
    width: 100%;
    .photo-img {
      width: 100%;
    }
    .photo-bg {
      position: absolute;
      top: 0;
      left: 0;
      background: rgba(0, 0, 0, 0.2);
      width: 100%;
      height: 100%;
      opacity: 0;
      transition: @tr;
      cursor: pointer;
    }
    .photo-like {
      position: absolute;
      left: @padding-8;
      top: @padding-8;
      background: rgba(255, 255, 255, 0.80);
      border-radius: 20px;
      height: 28px;
      padding: 0 10px;
      display: flex;
      align-items: center;
      backdrop-filter: blur(10px);
      opacity: 0;
      transition: @tr;
      cursor: pointer;
      .icon-aixin1 {
        color: @gray-2;
        padding-right: @padding-4;
      }
      .like-data {
        color: @gray-2;
      }
    }
    &:hover {
      .photo-bg {
        opacity: 1;
      }
      .islike {
        color: @like;
      }
      .photo-like {
        opacity: 1;
      }
    }
  }
  @media (max-width: 768px) {
    .photo-like {
      opacity: 1;
    }
  }
</style>