import { ref } from 'vue'
import { defineStore } from 'pinia'
import { ElMessage } from 'element-plus'
import axios from 'axios'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref({
    id: null,
    username: null,
    // password: null,
    city: null,
    role: null,
  })

  function setUserInfo(user) {
    userInfo.value = user
  }
  function getUserInfo() {
    return userInfo.value
  }

  const list = ref([])
  const fetchData = async () => {
    try {
      const response = await axios.get('http://localhost:3000/userList')
      list.value = response.data
    } catch (error) {
      console.error('Error fetching user info:', error)
    }
  }

  const userDel = async (id) => {
    try {
      await axios.post('http://localhost:3000/userDelete', { id })
      ElMessage.success('删除成功!')
      await fetchData()
    } catch (error) {
      ElMessage.error('删除失败')
      console.error('Error deleting user:', error)
    }
  }

  const userSubmit = async (payload) => {
    try {
      await axios.post('http://localhost:3000/userAdd', payload)
      ElMessage.success('添加成功!')
      await fetchData()
    } catch (err) {
      ElMessage.error('添加失败')
      console.error('add error:', err?.response?.data || err)
    }
  }
  // pinia
  const userUpdate = async (payload) => {
    try {
      await axios.post('http://localhost:3000/userUpdate', payload)
      console.log('update payload:', payload)
      ElMessage.success('编辑成功!')
      await fetchData()
      return true // ✅ 成功时返回 true
    } catch (err) {
      ElMessage.error('编辑失败')
      console.error('update error:', err?.response?.data || err)
      throw err // ✅ 抛出，让调用方能进入 .catch
    }
  }

  function logout() {
    userInfo.value = {
      id: null,
      username: null,
      city: null,
      role: null,
    }
    console.log('用户已注销')
  }
  return {
    userInfo,
    setUserInfo,
    getUserInfo,
    logout,
    fetchData,
    list,
    userDel,
    userSubmit,
    userUpdate,
  }
})
