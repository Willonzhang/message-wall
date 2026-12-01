import { defineStore } from 'pinia'

//用户信息（原 vuex 的 state.user + mutations.getUser 迁移而来）
export const useUserStore = defineStore('user', {
  state: () => ({
    user: '',
  }),
  actions: {
    setUser(u) {
      this.user = u
    },
  },
})
