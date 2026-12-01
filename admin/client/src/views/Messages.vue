<template>
  <div class="user-page">
    <div class="card">
      <!-- 工具条:搜索区 -->
      <div class="tabs">
        <p v-for="t in tabs" :key="t.value" :class="{on: status === t.value}" @click="changeTab(t.value)">{{ t.name }}</p>
      </div>
       <!-- 数据表格 -->
        <table class="table">
          <thead>
            <tr>
              <th>序号</th>
              <th>发布用户</th>
              <th>留言内容</th>
              <th>点赞数</th>
              <th>发布时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in list" :key="item.id">
              <td>{{ (page - 1) * pagesize + index + 1 }}</td>
              <td>{{ item.name }}</td>
              <td class="msg-td">{{ item.message }}</td>
              <td>{{ item.likes }}</td>
              <td>{{ formatTime(item.moment) }}</td>
              <td>
                <span class="pill" :class="item.status ? 'danger' : 'success'">{{ item.status ? '屏蔽' : '正常' }}</span>
              </td>
              <td>
                <span class="op" @click="openDetail(item)">详情</span>
                <span class="op warn" @click="toggleStatus(item)">{{ item.status ? '恢复' : '屏蔽' }}</span>
                <span class="op danger" @click="openDelete(item)">删除</span>
              </td>
            </tr>
            <tr v-if="!list.length"><td colspan="6" class="empty">暂无数据</td></tr>
          </tbody>
        </table>
        <!-- 分页条 -->
         <div class="pager">
          <p class="total">共{{ total }}条</p>
          <div class="btns">
            <button :disabled="page <= 1" @click="changePage(page - 1)">上一页</button>
            <button v-for="p in pageCount" :key="p" :class="{on: p === page}" @click="changePage(p)">{{ p }}</button>
            <button :disabled="page >= pageCount" @click="changePage(page + 1)">下一页</button>
          </div>
         </div>
         <Az-Dialog-Vue :visible="showDel" title="删除留言" confirm-text="删除" @confirm="confirmDelete" @cancel="showDel = false">
          <p>确定要删除这条留言吗？</p>
          <p class="del-tip">该留言及其全部评论、反馈会被一并删除，操作不可恢复。</p>
        </Az-Dialog-Vue>
        <Az-Dialog-Vue :visible="showDetail" title="留言详情" confirm-text="关闭" @confirm="showDetail = false" @cancel="showDetail = false">
          <div class="detail" v-if="detail">
            <p class="d-row">发布用户：{{ detail.wall.name }}</p>
            <p class="d-row">发布时间：{{ formatTime(detail.wall.moment) }}</p>
            <p class="d-row">点赞：{{ detail.likes }} · 评论：{{ detail.comments.length }} 条</p>
            <p class="d-msg">{{ detail.wall.message || '（图片留言）' }}</p>
            <img v-if="detail.wall.imgurl" :src="baseImgPath + detail.wall.imgurl" class="d-img"/>
            <div class="d-comments">
              <p class="c-title">评论列表</p>
              <p v-for="c in detail.comments" :key="c.id" class="c-item">{{ c.name }}：{{ c.comment }}</p>
              <p v-if="!detail.comments.length" class="c-item">暂无评论</p>
            </div>
          </div>
      </Az-Dialog-Vue>
    </div>
  </div>
</template>

<script>
import AzDialogVue from '@/components/AzDialog.vue'
import { findWallsPageApi, updateWallStatusApi, findWallDetailApi, deleteWallApi } from '@/api/index'
import { baseImgPath } from '@/utils/env'
import { formatTime } from '@/utils/data'
export default {
  name: 'AdminMessages',
  data() {
    return {
      baseImgPath, //Options API下模板只能访问实例属性，import的变量必须挂到data上模板才看得见
      status: -1,     //状态: -1为全部, 0为正常, 1为禁用
      tabs: [
        {
          name: '全部',
          value: -1,
        },
        {
          name: '正常',
          value: 0,
        },
        {
          name: '屏蔽',
          value: 1,
        }
      ],
      list: [],       //当前页数据
      total: 0,       //总条数
      page: 1,        //当前页
      pagesize: 10,   //每页条数
      showDel: false, //删除确认开关
      delItem: null,  //待删除的留言
      showDetail: false, //详情弹窗开关
      detail: null,     //详情数据
    }
  },
  components: {
    AzDialogVue,
  },
  computed: {
    //总页数:最少算一页,避免空数据时翻页按钮乱
    pageCount() {
      return Math.max(1, Math.ceil(this.total / this.pagesize))
    },
  },
  mounted() {
    this.getList()
  },
  methods: {
    formatTime,
    //拉列表:搜索/翻页/重置最终都走这一个函数
    getList() {
      findWallsPageApi({
        status: this.status,
        page: this.page,
        pagesize: this.pagesize,
        type: 0,   //留言信息管理只查文字留言，照片在"照片及评论管理"页
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.message.list
          this.total = res.message.total
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '获取留言列表失败,请检查后端服务' })
      })
    },
    changePage(p) {
      this.page = p
      this.getList()
    },
    //禁用/启用：把状态取反传给后端
    toggleStatus(item) {
      updateWallStatusApi({ id: item.id, status: item.status ? 0: 1 }).then((res) => {
        if (res.code == 200) {
          this.$message({
            type: 'success',
            message: res.message
          })
          this.getList()
        } else {
          this.$message({
            type: 'warning',
            message: res.message
          })
        }
      }).catch(() => {
        this.$message({
          type: 'warning',
          message: '操作失败，请检查后端服务'
        })
      })
    },
    //打开删除确认：先记住要删谁
    openDelete(item) {
      this.delItem = item
      this.showDel = true
    },
    //确认删除
    confirmDelete() {
      deleteWallApi({ id: this.delItem.id }).then((res) => {
        this.showDel = false
        if (res.code == 200) {
          this.$message({
            type: 'success',
            message: res.message
          })
          this.getList()
        } else {
          this.$message({
            type: 'warning',
            message: res.message
          })
        }
      }).catch(() => {
        this.$message({
          type: 'warning',
          message: '删除失败，请检查后端服务'
        })
      })
    },
    //切换状态筛选：必须回第1页
    changeTab(v) {
      this.status = v
      this.page = 1
      this.getList()
    },
    //打开详情：likes 从列表行带过来，其余从详情接口拿
    openDetail(item) {
      findWallDetailApi({ id: item.id }).then((res) => {
        if (res.code == 200) {
          this.detail = { ...res.message, likes: item.likes }
          this.showDetail = true
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '获取详情失败，请检查后端服务' })
      })
    },
  }
}
</script>
<style lang="less" scoped>
  .user-page {
    .card {
      background: @gray-10;
      border-radius: 12px;
      padding: @padding-20;
      //工具条
      .tabs {
        display: flex;
        gap: @padding-20;
        padding-bottom: @padding-20;
        p {
          cursor: pointer;
          color: @gray-1;
          padding-bottom: @padding-8;
          border-bottom: 2px solid transparent;
          transition: @tr;
          &.on {
            color: @primary-color;
            border-bottom-color: @primary-color;
            font-weight: bold;
          }
        }
      }
      //表格
      .table {
        width: 100%;
        border-collapse: collapse;
        font-size: @size-14;
        .msg-td {
          max-width: 260px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        th, td {
          text-align: left;
          padding: 12px 16px;
          border-bottom: 1px solid #E2E8F0;
        }
        thead th {
          background: @admin-thead;
          color: @gray-1;
          font-weight: normal;
        }
        tbody tr:hover {
          background: @admin-thead;
        }
        .empty {
          text-align: center;
          color: @gray-2;
        }
        //状态胶囊
        .pill {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 10px;
          font-size: @size-12;
          &.success {
            color: @cuccess-color;
            background: rgba(34, 191, 135, 0.10);
          }
          &.danger {
            color: @error-color;
            background: rgba(243, 82, 72, 0.10);
          }
        }
        .op {
          color: @primary-color;
          cursor: pointer;
          margin-right: @padding-12;
          &.warn {
            color: #F59E0B;
          }
          &.danger {
            color: @error-color;
            margin-right: 0;
          }
        }
        //删除确认弹窗的红色提示
        .del-tip {
          color: @error-color;
          font-size: @size-12;
          padding-top: @padding-8;
        }
        //新增表单
        .form {
          display: flex;
          flex-direction: column;
          gap: @padding-12;
          input {
            height: 40px;
            border: 1px solid #DCDFE6;
            border-radius: 6px;
            padding: 0 @padding-12;
            box-sizing: border-box;
            font-size: @size-14;
            &:focus {
              border-color: @primary-color;
            }
          }
        }
      }
      .del-tip {
        color: @error-color;
        font-size: @size-12;
        padding-top: @padding-8;
      }
      .d-row { 
        color: @gray-1; 
        padding-bottom: @padding-4; 
      }
      .d-msg { 
        padding: @padding-12 0; 
        color: @gray-0; 
      }
      .d-img { 
        max-width: 100%; 
        border-radius: 8px; 
      }
      .d-comments {
        border-top: 1px solid #E2E8F0;
        margin-top: @padding-12;
        padding-top: @padding-12;
        .c-title { 
          font-weight: bold; 
          padding-bottom: @padding-8; 
        }
        .c-item { 
          color: @gray-1; 
          font-size: @size-12; 
          padding: @padding-4 0; 
        }
      }
      //分页条
      .pager {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: @padding-20;
        .total {
          color: @gray-1;
        }
        .btns {
          display: flex;
          gap: @padding-4;
          button {
            min-width: 32px;
            height: 32px;
            border: 1px solid #DCDFE6;
            border-radius: 6px;
            background: @gray-10;
            cursor: pointer;
            transition: @tr;
            &:disabled {
              color: @gray-2;
              cursor: not-allowed;
            }
            &.on {
              color: #fff;
              background: @primary-color;
              border-color: @primary-color;
            }
          }
        }
      }
    }
  }
</style>