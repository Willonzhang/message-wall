import fetch from '@/utils/axios'
//管理员登录
export const adminLoginApi = data => fetch.post('/admin/login', data)
//分页查用户
export const findUsersPageApi = data => fetch.post('/admin/users/list', data)
//禁用/启用用户
export const updateUserStatusApi = data => fetch.post('/admin/users/status', data)
//删除用户
export const deleteUserApi = data => fetch.post('/admin/users/delete', data)
//新增用户
export const insertUserApi = data => fetch.post('/admin/users/insert', data)
//分页查留言
export const findWallsPageApi = data => fetch.post('/admin/walls/list', data)
//屏蔽/恢复留言
export const updateWallStatusApi = data => fetch.post('/admin/walls/status', data)
//留言详情
export const findWallDetailApi = data => fetch.post('/admin/walls/detail', data)
//删除留言
export const deleteWallApi = data => fetch.post('/admin/walls/delete', data)
//分页查评论
export const findCommentPageApi = data => fetch.post('/admin/comments/list', data)
//屏蔽/恢复评论
export const updateCommentStatusApi = data => fetch.post('/admin/comments/status', data)
//删除评论
export const deleteCommentApi = data => fetch.post('/admin/comments/delete', data)
//敏感词管理
export const findFiltersApi = data => fetch.post('/admin/filters/list', data)
//添加敏感词
export const insertFilterApi = data => fetch.post('/admin/filters/insert', data)
//删除敏感词
export const deleteFilterApi = data => fetch.post('/admin/filters/delete', data)
//用户反馈
export const findFeedbacksApi = data => fetch.post('/admin/feedbacks/list', data)
//删除反馈
export const deleteFeedbackApi = data => fetch.post('/admin/feedbacks/delete', data)