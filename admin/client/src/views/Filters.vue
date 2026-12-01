<template>
  <div class="filters-page">
    <div class="card">
      <!-- 工具条 -->
      <div class="toolbar">
        <p class="tip">维护留言敏感词库，发布内容命中将拒绝发布</p>
        <AzButtonVue nom="cprimary" @click="showAdd = true">+ 添加敏感词</AzButtonVue>
      </div>
      <!-- 表格 -->
      <table class="table">
        <thead>
          <tr>
            <th>序号</th>
            <th>敏感词</th>
            <th>添加时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in list" :key="item.id">
            <td>{{ (page - 1) * pagesize + index + 1 }}</td>
            <td><span class="word-tag">{{ item.word }}</span></td>
            <td>{{ formatTime(item.moment) }}</td>
            <td><span class="op danger" @click="openDelete(item)">删除</span></td>
          </tr>
          <tr v-if="!list.length"><td colspan="4" class="empty">暂无数据</td></tr>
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
      <!-- 添加弹窗 -->
      <AzDialogVue :visible="showAdd" title="添加敏感词" @confirm="submitAdd" @cancel="showAdd = false">
        <div class="form">
          <input type="text" v-model="word" placeholder="输入敏感词" @keyup.enter="submitAdd"/>
        </div>
      </AzDialogVue>
      <!-- 删除确认 -->
      <AzDialogVue :visible="showDel" title="删除敏感词" confirm-text="删除" @confirm="confirmDelete" @cancel="showDel = false">
        <p>确定要删除敏感词「{{ delItem && delItem.word }}」吗？</p>
      </AzDialogVue>
    </div>
  </div>
</template>

<script>
import AzButtonVue from '@/components/AzButton.vue'
import AzDialogVue from '@/components/AzDialog.vue'
import { findFiltersApi, insertFilterApi, deleteFilterApi } from '@/api/index'
import { formatTime } from '@/utils/data'
export default {
  name: 'AdminFilters',
  data() {
    return {
      list: [],
      total: 0,
      page: 1,
      pagesize: 10,
      showAdd: false, //添加弹窗开关
      word: '',       //待添加的词
      showDel: false,
      delItem: null,
    }
  },
  components: {
    AzButtonVue,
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
      findFiltersApi({
        page: this.page,
        pagesize: this.pagesize,
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.message.list
          this.total = res.message.total
        }
      }).catch(() => {
        this.$message({ 
          type: 'warning', 
          message: '获取敏感词列表失败，请检查后端服务' 
        })
      })
    },
    changePage(p) {
      this.page = p
      this.getList()
    },
    //提交添加
    submitAdd() {
      let word = this.word.trim()
      if (!word) {
        this.$message({ 
          type: 'warning', 
          message: '敏感词不能为空' 
        })
        return
      }
      insertFilterApi({ 
        word, 
        moment: formatTime(new Date()) }).then((res) => {
          if (res.code == 200) {
            this.showAdd = false
            this.word = ''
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
    openDelete(item) {
      this.delItem = item
      this.showDel = true
    },
    confirmDelete() {
      deleteFilterApi({ id: this.delItem.id }).then((res) => {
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
  },
}
</script>

<style lang="less" scoped>
.filters-page {
  .card {
    background: @gray-10;
    border-radius: 12px;
    padding: @padding-20;
    .toolbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: @padding-20;
      .tip { 
      color: @gray-2; 
      font-size: @size-12;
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
      .empty { 
      text-align: center; 
      color: @gray-2; 
      }
      .word-tag {
        display: inline-block;
        padding: 2px 10px;
        border-radius: 4px;
        font-size: @size-12;
        color: #DC2626;
        background: #FDE2E2;
      }
      .op.danger { 
      color: @error-color; 
      cursor: pointer; 
      }
    }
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
    .form input {
      width: 100%;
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
</style>