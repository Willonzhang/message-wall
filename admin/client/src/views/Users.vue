<template>
  <div class="user-page">
    <div class="card">
      <!-- 工具条:搜索区 -->
       <div class="toolbar">
        <input type="text" v-model="keyword" placeholder="搜索用户名" @keyup.enter="search"/>
        <Az-Button-Vue nom="cprimary" @click="search">搜索</Az-Button-Vue>
        <Az-Button-Vue nom="secondary" @click="reset">重置</Az-Button-Vue>
       </div>
       <Az-Button-Vue nom="cprimary" @click="showAdd = true">+ 新增用户</Az-Button-Vue>
       <!-- 数据表格 -->
        <table class="table">
          <thead>
            <tr>
              <th>序号</th>
              <th>用户名</th>
              <th>账号</th>
              <th>注册时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in list" :key="item.id">
              <td>{{ (page - 1) * pagesize + index + 1 }}</td>
              <td>{{ item.username }}</td>
              <td>{{ item.phone || '-' }}</td>
              <td>{{ formatTime(item.moment) }}</td>
              <td>
                <span class="pill" :class="item.status ? 'danger' : 'success'">
                  {{ item.status ? '禁用' : '正常' }}
                </span>
              </td>
              <td>
                <!-- 按钮文字意思为点了就会发生什么 -->
                <span class="op warn" @click="toggleStatus(item)">{{ item.status ? '启用' : '禁用' }}</span>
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
        <!-- 删除确认 -->
        <Az-Dialog-Vue :visible="showDel" title="删除用户" confirm-text="删除" @confirm="confirmDelete" @cancel="showDel = false">
          <p>确定要删除用户『{{ delItem && delItem.username }}』吗？</p>
          <p class="del-tip">该用户发布的全部留言、评论也会一并删除，操作不可恢复。</p>
        </Az-Dialog-Vue>
        <!-- 新增用户 -->
         <Az-Dialog-Vue :visible="showAdd" title="新增用户" @confirm="submitAdd" @cancel="showAdd = false">
          <div class="form">
            <input type="text" v-model="addForm.username" placeholder="用户名（6-10位字母数字下划线）"/>
            <input type="password" v-model="addForm.password" placeholder="密码（6-20位）"/>
            <input type="text" v-model="addForm.phone" placeholder="手机号（选填）"/>
          </div>
         </Az-Dialog-Vue>
    </div>
  </div>
</template>

<script>
import AzButtonVue from '@/components/AzButton.vue'
import AzDialogVue from '@/components/AzDialog.vue'
import { formatTime } from '@/utils/data' 
import { findUsersPageApi, updateUserStatusApi, deleteUserApi, insertUserApi } from '@/api/index'
export default {
  name: 'AdminUsers',
  data() {
    return {
      keyword: '',    //搜索关键词
      list: [],       //当前页数据
      total: 0,       //总条数
      page: 1,        //当前页
      pagesize: 10,   //每页条数
      showAdd: false, //新增弹窗开关
      addForm: {      //新增表单
        username: '',
        password: '',
        phone: '',
      },
      showDel: false, //删除确认开关
      delItem: null,  //待删除的用户
    }
  },
  components: {
    AzButtonVue,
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
      findUsersPageApi({
        keyword: this.keyword,
        page: this.page,
        pagesize: this.pagesize,
      }).then((res) => {
        if (res.code == 200) {
          this.list = res.message.list
          this.total = res.message.total
        }
      }).catch(() => {
        //后端挂了或网络断了:接住失败,弹提示而不是让全屏报错
        this.$message({ type: 'warning', message: '获取用户列表失败,请检查后端服务' })
      })
    },
    //搜索必须回到第一页,否则会显示错误数据
    search() {
      this.page = 1
      this.getList()
    },
    reset() {
      this.keyword = ''
      this.page = 1
      this.getList()
    },
    changePage(p) {
      this.page = p
      this.getList()
    },
    //禁用/启用：把状态取反传给后端
    toggleStatus(item) {
      updateUserStatusApi({ id: item.id, status: item.status ? 0: 1 }).then((res) => {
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
      deleteUserApi({ id: this.delItem.id }).then((res) => {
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
          message: '操作失败，请检查后端服务'
        })
      })
    },
    //提交新增
    submitAdd() {
      //前端校验：规则和登录页保持一致
      if (!/^[a-zA-Z0-9_]{6,10}$/.test(this.addForm.username)) {
        this.$message({
          type: 'warning',
          message: '用户名需6-10位字母、数字或下划线'
        })
        return
      }
      if (!/^[a-zA-Z0-9-_]{6,20}$/.test(this.addForm.password)) {
        this.$message({
          type: 'warning',
          message: '密码需6-20位'
        })
        return
      }
      insertUserApi({ ...this.addForm, moment: this.now() }).then((res) => {
        if (res.code ==200) {
          this.showAdd = false
          this.addForm = {
            username: '',
            password: '',
            phone: ''
          }
          this.$message({
            type: 'success',
            message: res.message
          })
          this.page = 1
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
    // 生成注册时间字符串
    now() {
      let d = new Date()
      let p = n => String(n).padStart(2, '0')
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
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
      .toolbar {
        display: flex;
        align-items: center;
        padding-bottom: @padding-20;
        justify-content: space-between;
        input {
          width: 220px;
          height: 36px;
          border: 1px solid #DCDFE6;
          border-radius: 6px;
          padding: 0 @padding-12;
          box-sizing: border-box;
          margin-right: @padding-12;
          font-size: @size-14;
          &:focus {
            border-color: @primary-color;
          }
        }
      }
      //表格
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
          &.dager {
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