<template>
  <div class="wall-message">
    <p class="title">{{ wallType[id].name }}</p>
    <p class="slogan">{{ wallType[id].slogan }}</p>
    <div class="label">
      <p class="label-list" :class="{lbselected:nlabel==-1}" @click="selectNode(-1)">全部</p>
      <p class="label-list" :class="{lbselected:nlabel==index}" v-for="(e, index) in label[id]" :key="index" @click="selectNode(index)">{{ e }}</p>
    </div>
    <div class="card" :style="nWidth ? { width: nWidth + 'px' } : null" v-show="id == 0">
      <note-card-vue v-for="(e, index) in cards" :key="e.id" :note="e" class="card-inner" :width="nWidth ? '288px' : '100%'" :class="{ cardselected: index == cardSelected }" @toDetail="selectedCard(index)"></note-card-vue>
    </div>
    <div class="photo" v-show="id == 1">
      <photo-card-vue :photo="e" class="photo-card" v-for="(e, index) in cards" :key="index" @toDetail="selectedCard(index)" ></photo-card-vue>
    </div>
    <!-- 卡片状态 -->
     <div class="none-msg" v-if="isOk == 0">
      <img :src="none[id].url" />
      <p>{{ none[id].msg }}</p>
     </div>
     <!-- 加载中 -->
     <div class="loading" v-show="isOk == -1">
      <div id="lottile" ref="lottile">
      </div>
      <p>加载中...</p>
     </div>
     <p class="not-more" v-show="page == 0">没有更多了...</p>
    <div class="add" :style="{bottom:addBottom+'px'}" @click="addCard" v-show="!isModal">
      <SvgIcon name="jiahao_34582152" class="icon-tianjia"></SvgIcon>
    </div>
    <az-modal-vue :title="title" @close="closeModal" :isModal="isModal">
      <new-card-vue :id="id" @addClose="closeModal" v-if="cardSelected == -1" @clickbt="newCard"></new-card-vue>
      <card-detail-vue v-if="cardSelected != -1" :card="cards[cardSelected]"></card-detail-vue>
    </az-modal-vue>
    <az-viewer-vue :isView="view" :photos="photoArr" :nowNumber="cardSelected" @viewSwitch="viewSwitch"></az-viewer-vue>
  </div>
</template>
<script>
import { wallType, label, none } from '@/utils/data'
import { useUserStore } from '@/stores/user'
import NoteCardVue from '@/components/NoteCard.vue'
import AzModalVue from '@/components/AzModal.vue'
import NewCardVue from '@/components/NewCard.vue'
import CardDetailVue from '@/components/CardDetail.vue'
import PhotoCardVue from '@/components/PhotoCard.vue'
import AzViewerVue from '@/components/AzViewer.vue'
import lottie from 'lottie-web'
import loading from '@/assets/images/loading.json'
import { findWallPageApi } from '@/api/index'
export default {
  data() {
    return{
      wallType,
      label,
      none,
      nlabel:-1,//当前选中的label索引
      nWidth:0,//留言墙卡片区宽度
      cards:[],
      photoArr:[],//图片列表
      addBottom:30,//add按钮距离底部的距离
      title:'写留言',//新建标题
      isModal:false,//是否显示弹窗
      cardSelected:-1,//当前选中的card
      view:false,//预览大图
      viewerIndex: 0,//当前查看的照片下标
      modal:false,//是否显示照片查看器
      isOk: -1,//是否加载中 -1为加载中、0为没有拿到数据
      page: 1,
      pagesize: 10,
    }
  },
  components: {
    NoteCardVue,
    AzModalVue,
    NewCardVue,
    CardDetailVue,
    PhotoCardVue,
    AzViewerVue,
  },
  computed: {
    //留言墙与照片墙的切换id
    id() {
      return this.$route.query.id
    },
    user() {
      return useUserStore().user
    },
  },
  watch: {
    id() {
      this.isModal = false
      this.view = false
      this.nlabel = -1
      this.cardSelected = -1
      this.cards = []
      this.page = 1
      this.getWallCard(this.id)
    }
  },
  methods: {
    //切换label
    selectNode(e) {
      this.nlabel=e;
      //清空当前数据
      this.cards = []
      this.page = 1
      this.getWallCard(this.id)
    },
    //note的宽度
    noteWidth() {
      //页面高度
      let wWidth = document.body.clientWidth
      //手机交给css单列全宽，不算容器宽度，否则会算出0导致卡片消失
      if (wWidth <= 768) {
        this.nWidth = 0
        //手机端底部有TabBar，悬停按钮抬高避让
        this.addBottom = 76
        return
      }
      this.nWidth = Math.floor((wWidth - 120) / 300) * 300
      this.addBottom = 30
    },
    //监听页面滚动
    scrollBottom() {
      let scrollTop = document.documentElement.scrollTop || document.body.scrollTop
      let clientHeight = document.documentElement.clientHeight
      let scrollHeight = document.documentElement.scrollHeight
      if (scrollTop + clientHeight + 200 >= scrollHeight) {
      this.addBottom = scrollTop + clientHeight + 230 - scrollHeight
    }else this.addBottom = window.innerWidth <= 768 ? 76 : 30
    //滚到底部且还有下一页时，加载更多
    if (scrollTop + clientHeight >= scrollHeight && this.page > 0) {
      this.getWallCard(this.id)
    }
  },
    //新建卡片
    addCard() {
      this.title = "写留言"
      this.isModal = true
    },
    //切换弹窗打开与关闭
    closeModal() {
      this.isModal = false
      this.cardSelected = -1
      if(this.id == 1) {
        this.view = false
      }
    },
    //选择卡片
    selectedCard(e) {
      //留言墙：打开详情弹窗
      this.title = ""
      if (e != this.cardSelected){
        this.cardSelected = e
        this.isModal = true
        if(this.id == 1) {
          this.view = true
        }
      } else {
        this.cardSelected = -1
        this.isModal = false
        if(this.id == 1) {
          this.view = false
        }
      }
      //照片墙：打开照片查看器
      if (this.id == 1) {
        this.viewerIndex = e
        this.modal = true
        return
      }
    },
    //切换图片
    viewSwitch(e) {
      if (e == 0) {
        this.cardSelected--
      } else {
        this.cardSelected++
      }
    },
    //前端插入卡片
    newCard(e) {
      console.log(e)
      this.cards.unshift(e)
      this.closeModal()
    },
    //加载动画
    loading() {
        this.$nextTick(async() => {
          if (!this.anim) {
            this.anim = lottie.loadAnimation({
              container: this.$refs.lottile,
              renderer: "svg",
              loop: true,
              autoplay: true,
              animationData: loading,
            })
          // lottie.loadAnimation(params1)
          }
        })
        if (this.anim) {
          this.anim.destroy()
          this.anim = null
        }
    },
    //获取卡片
    getWallCard(id) {
      //只有page>0才执行
      if (this.page > 0 && !this.isLoading) {
        this.isOk = -1
        this.isLoading = true
        let data = {
          type: id,
          page: this.page,
          pagesize: this.pagesize,
          userId: this.user.id,
          label: this.nlabel,
        }
        // console.log(data)        
        findWallPageApi(data).then((res) => {
          this.cards = this.cards.concat(res.message)
          //设置下一次的page
          // console.log(res.message)
          if (res.message.length) {
            this.page++
          } else { this.page = 0 }
          setTimeout(() => {
            if (this.cards.length > 0) {
              this.isOk = 1
            } else {
              this.isOk = 0
            }
          }, 10)
          //如果为图片将图片单独拿出来
          if (this.id == 1) {
            for (let i = 0; i < this.cards.length; i++) {
              this.photoArr.push(this.cards[i].imgurl)
            }
          }
          this.isLoading = false
        }).catch(() => {})
      }
    },
    getUser() {
      let timer = setInterval(() => {
        if (this.user) {
          clearInterval(timer)
          this.getWallCard(this.id)
        }
      }, 10)
    }
  },
  mounted() {
    this.noteWidth()
    this.loading()
    this.getUser()
    //监听屏幕宽度变化
    window.addEventListener('resize', this.noteWidth)
    //监听滚动高度变化
    window.addEventListener('scroll', this.scrollBottom)
  },
  unmounted() {
    //监听屏幕宽度变化
    window.removeEventListener('resize', this.noteWidth)
    //监听滚动高度变化
    window.removeEventListener('scroll', this.scrollBottom)
  }
}
</script>
<style lang="less" scoped>
  .wall-message {
    min-height: 762px;
    padding-top: 52px;
    .title {
      padding-top: 48px;
      padding-bottom: @padding-8;
      font-size: 56px;
      color: @gray-0;
      text-align: center;
      font-weight: 600;
    }
    .slogan {
      color: @gray-1;
      text-align: center;
    }
    .label {
      display: flex;
      justify-content: center;
      margin-top: 40px;
      .label-list {
        padding: 0 14px;
        display: flex;
        align-items: center;
        height: 30px;
        margin: @padding-4;
        color: @gray-1;
        box-sizing: border-box;
        cursor: pointer;
      }
      .lbselected {
        color: @gray-0;
        font-weight: 600;
        border: 1px solid @gray-0;
        border-radius: 16px;
      }
    }
    .card {
      margin: 0 auto;
      display: grid;
      grid-template-columns: repeat(auto-fill, 288px);
      justify-content: center;
      gap: 12px;
      padding-top: 28px;
      .cardselected {
        border: 1px solid @primary-color;
      }
    }
    .photo {
      width: 88%;
      margin: 0 auto;
      columns: 6;
      column-gap: @padding-4;
    }
    .photo-card {
      margin-bottom: @padding-4;
      break-inside: avoid;
      width: 100%;
    }
    .add {
      width: 56px;
      height: 56px;
      background: @gray-0;
      box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.08);
      border-radius: 28px;
      position: fixed;
      right: 30px;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: @tr;
      .icon-tianjia {
        color: @gray-10;
        font-size: 24px;
      }
    }
    .none-msg {
      width: 100%;
      text-align: center;
      padding-top: 80px;
      position: absolute;
      top: 280px;
      img {
        display: inline;
      }
      p {
        font-family: serif;
        font-weight: 700;
        font-size: 24px;
        color: @gray-2;
      }
    }
    .loading {
      text-align: center;
      width: 100%;
      p {
        margin-top: -72px;
        font-family: serif;
        font-size: 24px;
        color: @gray-2;
      }
    }
    #lottile {
      margin-top: 20px;
      height: 200px;
    }
    .not-more {
      text-align: center;
      color: @gray-2;
      padding: 20px;
    }
    //手机端适配
    @media (max-width: 768px) {
      padding-bottom: 76px;
      .title {
        padding-top: 24px;
        font-size: 32px;
      }
      .slogan {
        padding: 0 16px;
      }
      .label {
        flex-wrap: wrap;
        margin-top: 20px;
      }
      .card {
        width: 100%;
        grid-template-columns: 1fr;
        padding: 28px 16px 0;
        box-sizing: border-box;
      }
      .photo {
        width: 100%;
        padding: 0 8px;
        box-sizing: border-box;
        columns: 2;
        column-gap: 8px;
      }
      .add {
        right: 16px;
      }
      .none-msg {
        top: 200px;
      }
    }
  }
</style>