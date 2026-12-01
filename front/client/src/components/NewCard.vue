<template>
  <div class="new-card">
    <div class="colors" v-show="id == 0">
      <p class="color-li" v-for="(e, index) in cardColor1" :key="index" :style="{background:e}" :class="{colorselected: color == cardColor[index]}" @click="changeColor(index)"></p>
      <!-- 自定义颜色：彩虹圈 + 中心显示已选颜色，点击唤起原生取色器 -->
      <label class="color-custom" :class="{colorselected: !isPreset}" title="自定义颜色">
        <span class="custom-core" :style="{background: customColor}"></span>
        <input type="color" :value="customColor" @input="changeCustom"/>
      </label>
    </div>
    <!-- 照片 -->
     <div class="add-photo" v-if=" id == 1">
      <input type="file" name="file" id="file" multiple="multiple" @change="showPhoto" />
      <div class="add-bt" v-if="url == ''">
        <span class="iconfont icon-tianjia"><SvgIcon name="jiahao_34582152"></SvgIcon></span>
      </div>
      <div class="photo-div" v-if="url != ''">
        <img :src="url">
        <div class="change-bt" v-if="url != ''">
          <span class="iconfont icon-xiugai"><SvgIcon name="xiugai_34582205"></SvgIcon></span>
        </div>
      </div>
     </div>
    <!-- 卡片 -->
    <div class="card-main" :style="{ background:id == 0 ? color : cardColor[5] }">
      <textarea name="" id="" placeholder="留言..." class="message" maxlength="96" v-model="message"></textarea>
      <input type="text" placeholder="签名" class="name" v-model="name">
    </div>
    <div class="labels">
      <p class="title">选择标签</p>
      <div class="label">
        <p v-for="(e, index) in label[id]" :key="index" class="label-li" :class="{ labelselected:index == labelSelected}" @click="changeLabel(index)">{{ e }}</p>
      </div>
    </div>
    <div>
      <p class="title">免责声明</p>
      <p class="mzsm">
        留言墙是本人独自开发，为便于与用户交流的留言平台。请不要利用此平台服务制作、上传、下载、复制、发布、传播或者转载如下内容：<br>
        1.反对宪法所确认的基本原则的；<br>
        2.危害国家安全，泄漏国家秘密，颠覆国家政权，破坏国家统一的；<br>
        3.损害国家荣誉和利益的；<br>
        4.煽动民族仇恨、民族歧视，破坏民族团结的；<br>
        5.破坏国家宗教政策，宣扬邪教和封建迷信的；<br>
        6.散布谣言，扰乱社会秩序，破坏社会稳定的；<br>
        7.散布淫秽、色情、赌博、暴力、凶杀、恐怖或者教唆犯罪的；<br>
        8.侮辱或者诽谤他人，侵害他人合法权益的；<br>
        9.含有法律、行政法规禁止的其他内容的信息。
      </p>
    </div>
    <div class="footbt">
      <az-button-vue size="max" nom="secondary" @click="closeModal(0)">丢弃</az-button-vue>
      <az-button-vue size="max" class="submit" @click="submit()">确认</az-button-vue>
    </div>
  </div>
</template>
<script>
import { cardColor, cardColor1, label } from '@/utils/data'
import AzButtonVue from '@/components/AzButton.vue'
import { getObjectURL, hexToColor } from '@/utils/zlff.js'
import { insertWallApi, profileApi } from '@/api/index.js'
import SvgIcon from './SvgIcon.vue';
import { useUserStore } from '@/stores/user'
  export default {
    data() {
      return {
        cardColor,
        cardColor1,
        color: cardColor[0],   //当前选中颜色（存颜色值，旧版存的是下标）
        customColor: '#ffffff', //自定义颜色最近一次选的hex，用于取色器回显
        label,
        labelSelected: 0, //当前选中标签
        message: '', //留言内容
        name: '', //签名
        url: '', //照片url
      }
    },
    props: {
      id: {
        default: 0,
      }

    },
    components:{
      AzButtonVue,
      SvgIcon,
    },
    computed: {
      user() {
        return useUserStore().user
      },
      //当前颜色是否为预设色（不是则说明用的是自定义颜色）
      isPreset() {
        return this.cardColor.includes(this.color)
      },
    },
    methods: {
      //点击切换预设颜色
      changeColor(e) {
        this.color = cardColor[e]
      },
      //选自定义颜色：hex转成带透明度的颜色值
      changeCustom(e) {
        this.customColor = e.target.value
        this.color = hexToColor(e.target.value)
      },
      //点击切换标签
      changeLabel(e) {
        this.labelSelected = e
      },
      //关闭窗口
      closeModal(data) {
        this.$emit('addClose', data)
      },
      //提交新建wall
      submit() {
        let name = '匿名'
        if (this.name) {
          name = this.name
        }
        let data = {
          type: this.id,
          message: this.message,
          name: name,
          userId: this.user.id,
          moment: new Date(),
          label: this.labelSelected,
          color: this.id == 0 ? this.color : cardColor[5], //留言存选中颜色，照片固定灰色
          imgurl: '',
        }
        // console.log(data)
        if (this.message && this.id == 0) {
          insertWallApi(data).then((res) => {
            if (res.code == 200) {
              let cardD = {
                type: this.id,
                message: this.message,
                name: name,
                userId: this.user.id,
                moment: new Date(),
                label: this.labelSelected,
                color: this.color,
                imgurl: '',
                id: res.message.insertId,
                islike: 0,
                like: 0,
                comcount: 0,
                report: 0,
                revoke: 0,
              }
            this.$emit('clickbt', cardD)
            this.message = ''
            this.$message({ type: "success", message: "感谢你的记录！"})
            } else {
              //后端拒绝：弹后端返回的文案，弹窗不关、内容不清，方便用户改
              this.$message({
                type: 'warning',
                message: res.message
              })
            }
          }).catch(() => {
            //网络或服务器异常：发布失败要有反馈，不能静默
            this.$message({ type: 'error', message: '发布失败，请稍后再试' })
          })
        }else if (this.id == 1 && this.url) {
          this.updatePhoto(data)
        }else if (this.id == 0) {
          //留言为空点确认：给出提示而不是毫无反应
          this.$message({ type: 'warning', message: '留言内容不能为空' })
        }else if (this.id == 1) {
          //照片墙没选照片点确认：同样给出提示
          this.$message({ type: 'warning', message: '请先选择照片再发布' })
        }
      },
      //图片显示
      showPhoto() {
        let aa = getObjectURL(document.getElementById("file").files[0])
        this.url = aa
      },
      //图片提交
      updatePhoto(data) {
        let file = document.getElementById("file")
        if (file.files.length > 0) {
          let formData = new FormData()
          formData.append('file', file.files[0])
          //图片提交后端
          profileApi(formData).then((res) => {
            // console.log(res)
            data.imgurl = res
            //数据存数据库（注意：res是/profile返回的图片路径字符串，入库结果在result里）
            insertWallApi(data).then((result) => {
              if (result.code == 200) {
                let cardD = {
                  type: this.id,
                  message: this.message,
                  name: data.name,
                  userId: this.user.id,
                  moment: new Date(),
              label: this.labelSelected,
              color: cardColor[5],
              imgurl: res,
                  id: result.message.insertId,
                  islike: 0,
                  like: 0,
                  comcount: 0,
                  report: 0,
                  revoke: 0,
                }
                this.$emit('clickbt', cardD)
                this.message = ''
                this.$message({ type: "success", message: "感谢你的记录！"})
              } else {
                //后端拒绝：弹后端返回的文案，弹窗不关、内容不清，方便用户改
                this.$message({
                  type: 'warning',
                  message: result.message
                })
              }
            }).catch(() => {
              //网络或服务器异常：入库失败要有反馈，不能静默
              this.$message({ type: 'error', message: '发布失败，请稍后再试' })
            })
          }).catch(() => {
            //图片上传失败同样要反馈
            this.$message({ type: 'error', message: '图片上传失败，请稍后再试' })
          })
        }
      },
    }
  }
</script>
<style lang="less" scoped>
  .new-card {
    padding: 0 @padding-20;
    position: relative;
    .colors {
      padding-bottom: 12px;
      display: flex;
      align-items: center;
      .color-li {
        width: 24px;
        height: 24px;
        margin-right: @padding-8;
        float: left;
        cursor: pointer;
      }
      .colorselected {
        border: 1px solid @primary-color;
      }
      .color-custom {
        position: relative;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        //彩虹圆环提示这里可以自定义颜色
        background: conic-gradient(#F35248, #F67770, #F6A23C, #22BF87, #3B73F0, #9A36F0, #F35248);
        .custom-core {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          border: 2px solid #fff;
        }
        //原生取色器透明铺满整个圆，点圆圈即弹取色面板
        input {
          position: absolute;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
        }
      }
    }
    .card-main {
      height: 240px;
      width: 100%;
      padding: 12px;
      box-sizing: border-box;
      transition: @tr;
      .message {
        background: none;
        border: none;
        padding: @padding-8;
        resize: none;
        height: 172px;
        width: 100%;
        box-sizing: border-box;
        font-family: fa;
        font-size: 15px;
      }
      .name {
        width: 100%;
        box-sizing: border-box;
        padding: @padding-8;
        background: none;
        border: #fff 1px solid;
        line-height: 20px;
        font-family: fa;
        font-size: 15px;
      }
    }
    .title {
      color: @gray-0;
      font-weight: 600;
      padding-top: 30px;
    }
    .label {
      display: flex;
      flex-wrap: wrap;
      width: 320px;
      .label-li {
        padding: 2px 10px;
        border-radius: 20px;
        margin-top: @padding-20;
        margin: 16px @padding-4 0 0;
        cursor: pointer;
        color: @gray-1;
        transition: @tr;
      }
      .labelselected {
        background: #EBEBEB;
        font-weight: 600;
        color: @gray-0;
      }
    }
    .mzsm {
      padding-top: 10px;
      font-size: 12px;
      color: @gray-2;
    }
    .add-photo {
      padding-bottom: 20px;
      position: relative;
    
      #file {
        position: absolute;
        z-index: 10;
        top: -10px;
        height: 74px;
        width: 64px;
        opacity: 0;
        cursor: pointer;
      }
      .add-bt {
        width: 64px;
        height: 64px;
        border: 1px solid @gray-2;
        border-radius: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
      
        .icon-tianjia {
          font-size: 24px;
        }
      }
      .photo-div {
        position: relative;
        max-height: 200px;
        width: 100%;
        background: #f0f0f0;
        overflow: hidden;
        display: flex;
        align-items: center;
        img {
          width: 100%;
        }
      }
      .change-bt {
        position: absolute;
        top: 12px;
        left: 12px;
        height: 40px;
        width: 40px;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.3);
        display: flex;
        align-items: center;
        justify-content: center;
        .icon-xiugai {
          color: #fff;
        }
      }
    }
    .footbt {
      padding: @padding-20;
      box-sizing: border-box;
      position: fixed;
      bottom: 52px;
      left: 0;
      background: var(--card-bg);
      width: 100%;
      backdrop-filter: blur(10px);
      .submit {
        margin-left: @padding-20;
        width: 200px;
      }
    }
  }
  @media (max-width: 768px) {
      .new-card {
        .label {
          width: 100%;
        }
        .footbt {
          bottom: 0;
          display: flex;
          .submit {
            flex: 1;
            width: auto;
            margin-left: @padding-12;
          }
        }
      }
    }
</style>