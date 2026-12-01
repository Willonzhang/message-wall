<template>
  <div class="feedback-page">
    <div class="card">
      <!-- 类型筛选 -->
      <div class="tabs">
        <p v-for="t in tabs" :key="t.value" :class="{on: type === t.value}" @click="changeTab(t.value)">{{ t.name }}</p>
      </div>
      <!-- 表格 -->
      <table class="table">
        <thead>
          <tr>
            <th>序号</th>
            <th>反馈类型</th>
            <th>留言内容</th>
            <th>发布用户</th>
            <th>反馈时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in list" :key="item.id">
            <td>{{ (page - 1) * pagesize + index + 1 }}</td>
            <td>
              <span class="pill" :class="item.type == 1 ? 'danger' : 'warn'">{{ item.type == 1 ? '举报' : '申请撤销' }}</span>
            </td>
            <td class="msg-td">{{ item.wallMessage || '（该留言已删除）' }}</td>
            <td>{{ item.wallName }}</td>
            <td>{{ formatTime(item.moment) }}</td>
            <td>
              <span v-if="item.wallId && !item.wallStatus" class="op warn" @click="shieldWall(item)">屏蔽留言</span>&nbsp;&nbsp;
              <span v-if="item.wallId" class="op danger" @click="openDelWall(item)">删除留言</span>&nbsp;&nbsp;
              <span class="op danger" @click="openDelete(item)">删除反馈</span>
            </td>
          </tr>
          <tr v-if="!list.length"><td colspan="6" class="empty">暂无数据</td></tr>
        </tbody>
      </table>
      <!-- 分页 -->
      <div class="pager">
        <p class="total">共{{ total }}条</p>
        <div class="btns">
          <button :disabled="page <= 1" @click="changePage(page - 1)">上一页</button>
          <button v-for="p in pageCount" :key="p" :class="{on: p === page}" @click="changePage(p)">{{ p }}</button>
          <button :disabled="page >= pageCount" @click="changePage(page + 1)">下一页</button>
        </div>
      </div>
      <!-- 删除确认 -->
      <AzDialogVue :visible="showDelWall" title="删除留言" confirm-text="删除" @confirm="confirmDelWall" @cancel="showDelWall = false">
        <p>确定要删除留言『{{ delWallItem && delWallItem.wallMessage }}』吗？</p>
        <p class="del-tip">该留言及其全部评论、相关反馈会被一并删除，操作不可恢复。</p>
      </AzDialogVue>
    </div>
  </div>
</template>

<script>
import AzDialogVue from '@/components/AzDialog.vue'
import { findFeedbacksApi, updateWallStatusApi, deleteWallApi } from '@/api/index'
import { formatTime } from '@/utils/data'
export default {
  name: 'AdminFeedback',
  data() {
    return {
      type: -1,     //反馈类型: -1全部 1举报 2申请撤销
      tabs: [
        { name: '全部', value: -1 },
        { name: '举报', value: 1 },
        { name: '申请撤销', value: 2 },
      ],
      list: [],
      total: 0,
      page: 1,
      pagesize: 10,
      showDelWall: false,       //删留言弹窗开关
      delWallItem: null,        //待删除留言的反馈行
    }
  },
  components: {
    AzDialogVue,
  },
  computed: {
    pageCount() {
      return Math.max(1, Math.ceil(this.total / this.pagesize))
    },
  },
  mounted() {
    this.getList()
  },
  methods: {
    formatTime,
    getList() {
      findFeedbacksApi({
        type: this.type,
        page: this.page,
        pagesize: this.pagesize,
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.message.list
          this.total = res.message.total
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '获取反馈列表失败，请检查后端服务' })
      })
    },
    changePage(p) {
      this.page = p
      this.getList()
    },
    //切换类型筛选：回第1页
    changeTab(v) {
      this.type = v
      this.page = 1
      this.getList()
    },
    //屏蔽对应留言：复用留言管理的状态接口
    shieldWall(item) {
      updateWallStatusApi({ id: item.wallId, status: 1 }).then((res) => {
        if (res.code == 200) {
          this.$message({ type: 'success', message: '该留言已屏蔽' })
          this.getList()
        } else {
          this.$message({ type: 'warning', message: res.message })
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '操作失败，请检查后端服务' })
      })
    },
    openDelWall(item) {
      this.delWallItem = item
      this.showDelWall = true
    },
    //确认删除留言：走留言管理的删除接口，级联删掉评论和反馈
    confirmDelWall() {
      deleteWallApi({ id: this.delWallItem.wallId }).then((res) => {
        this.showDelWall = false
        if (res.code == 200) {
          this.$message({ type: 'success', message: res.message })
          this.getList()
        } else {
          this.$message({ type: 'warning', message: res.message })
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '删除失败，请检查后端服务' })
      })
    },
  }
}
</script>

<style lang="less" scoped>
  .feedback-page {
    .card {
      background: @gray-10;
      border-radius: 12px;
      padding: @padding-20;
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
        .pill {
          display: inline-block;
          padding: 2px 10px;
          border-radius: 10px;
          font-size: @size-12;
          &.danger {
            color: @error-color;
            background: rgba(243, 82, 72, 0.10);
          }
          &.warn {
            color: #F59E0B;
            background: rgba(245, 158, 11, 0.10);
          }
        }
        .op {
          cursor: pointer;
          margin-right: @padding-12;
          &.warn { color: #F59E0B; }
          &.danger { color: @error-color; margin-right: 0; }
        }
      }
      .pager {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-top: @padding-20;
        .total { color: @gray-1; }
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
            &:disabled { color: @gray-2; cursor: not-allowed; }
            &.on {
              color: #fff;
              background: @primary-color;
              border-color: @primary-color;
            }
          }
        }
      }
    }
    .del-tip {
      color: @error-color;
      font-size: @size-12;
      padding-top: @padding-8;
    }
  }
</style>