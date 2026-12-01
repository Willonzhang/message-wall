<template>
  <div class="comments-page">
    <div class="card">
      <!-- 状态筛选 -->
      <div class="tabs">
        <p v-for="t in tabs" :key="t.value" :class="{on: status === t.value}" @click="changeTab(t.value)">{{ t.name }}</p>
      </div>
      <!-- 表格 -->
      <table class="table">
        <thead>
          <tr>
            <th>序号</th>
            <th>评论内容</th>
            <th>评论者</th>
            <th>所属留言</th>
            <th>评论时间</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in list" :key="item.id">
            <td>{{ (page - 1) * pagesize + index + 1 }}</td>
            <td class="msg-td">{{ item.comment }}</td>
            <td>{{ item.name || '游客' }}</td>
            <td class="msg-td">{{ item.wallMessage || '（留言已删除）' }}</td>
            <td>{{ formatTime(item.moment) }}</td>
            <td>
              <span class="pill" :class="item.status ? 'danger' : 'success'">{{ item.status ? '屏蔽' : '正常' }}</span>
            </td>
            <td>
              <span class="op warn" @click="toggleStatus(item)">{{ item.status ? '恢复' : '屏蔽' }}</span>
              <span class="op danger" @click="openDelete(item)">删除</span>
            </td>
          </tr>
          <tr v-if="!list.length"><td colspan="7" class="empty">暂无数据</td></tr>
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
      <AzDialogVue :visible="showDel" title="删除评论" confirm-text="删除" @confirm="confirmDelete" @cancel="showDel = false">
        <p>确定要删除这条评论吗？</p>
        <p class="del-tip">删除后不可恢复。</p>
      </AzDialogVue>
    </div>
  </div>
</template>

<script>
import AzDialogVue from '@/components/AzDialog.vue'
import { findCommentPageApi, updateCommentStatusApi, deleteCommentApi } from '@/api/index'
import { formatTime } from '@/utils/data'
export default {
  name: 'AdminComments',
  data() {
    return {
      status: -1,  //筛选：-1全部 0正常 1屏蔽
      tabs: [
        { name: '全部', value: -1 },
        { name: '正常', value: 0 },
        { name: '屏蔽', value: 1 },
      ],
      list: [],
      total: 0,
      page: 1,
      pagesize: 10,
      showDel: false,
      delItem: null,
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
      findCommentPageApi({
        status: this.status,
        page: this.page,
        pagesize: this.pagesize,
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.message.list
          this.total = res.message.total
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '获取评论列表失败，请检查后端服务' })
      })
    },
    changeTab(v) {
      this.status = v
      this.page = 1
      this.getList()
    },
    changePage(p) {
      this.page = p
      this.getList()
    },
    toggleStatus(item) {
      updateCommentStatusApi({ id: item.id, status: item.status ? 0 : 1 }).then((res) => {
        if (res.code == 200) {
          this.$message({ type: 'success', message: res.message })
          this.getList()
        } else {
          this.$message({ type: 'warning', message: res.message })
        }
      }).catch(() => {
        this.$message({ type: 'warning', message: '操作失败，请检查后端服务' })
      })
    },
    openDelete(item) {
      this.delItem = item
      this.showDel = true
    },
    confirmDelete() {
      deleteCommentApi({ id: this.delItem.id }).then((res) => {
        this.showDel = false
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
  },
}
</script>

<style lang="less" scoped>
.comments-page {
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
      .empty { text-align: center; color: @gray-2; }
      .msg-td {
        max-width: 220px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pill {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 10px;
        font-size: @size-12;
        &.success { color: @cuccess-color; background: rgba(34, 191, 135, 0.10); }
        &.danger { color: @error-color; background: rgba(243, 82, 72, 0.10); }
      }
      .op {
        color: @primary-color;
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
          &.on { color: #fff; background: @primary-color; border-color: @primary-color; }
        }
      }
    }
    .del-tip {
      color: @error-color;
      font-size: @size-12;
      padding-top: @padding-8;
    }
  }
}
</style>