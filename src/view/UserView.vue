<template>
  <el-button type="primary" @click="addUser"> 添加用户 </el-button>

  <!-- 使用el-table表格显示分类列表 -->
  <el-table :data="useStore.list" stripe style="width: 100%">
    <el-table-column prop="id" label="ID"></el-table-column>
    <el-table-column prop="username" label="用户名称"></el-table-column>
    <el-table-column prop="password" label="用户密码"></el-table-column>
    <el-table-column prop="city" label="城市"> </el-table-column>
    <el-table-column prop="role" label="用户权限">
      <template #default="{ row }">
        <el-tag v-if="row.role === 0" type="info">普通用户</el-tag>
        <el-tag v-else-if="row.role === 1" type="success">管理员</el-tag>
        <el-tag v-else-if="row.role === 2" type="danger">超级管理员</el-tag>
      </template>
    </el-table-column>

    <el-table-column label="操作">
      <template #default="{ row }">
        <el-button size="small" @click="changeUser(row)">编辑</el-button>
        <el-button size="small" type="danger" @click="del(row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
  <!-- 弹窗 -->
  <el-dialog
    v-model="centerDialogVisible"
    :title="type === 'add' ? '添加用户' : '编辑用户'"
    width="500"
    left
  >
    <el-form :model="formData" label-width="100px">
      <el-form-item label="用户">
        <el-input placeholder="请输入用户名称" v-model="formData.username" />
      </el-form-item>
      <el-form-item label="密码">
        <el-input placeholder="请输入用户密码" v-model="formData.password" />
      </el-form-item>
      <el-form-item label="城市">
        <el-input placeholder="请输入用户所在城市" v-model="formData.city" />
      </el-form-item>
      <el-form-item label="用户权限">
        <el-radio-group v-model="formData.role">
          <el-radio :label="0">普通用户</el-radio>
          <el-radio :label="1">管理员</el-radio>
          <el-radio :label="2">超级管理员</el-radio>
        </el-radio-group>
      </el-form-item>
    </el-form>
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="centerDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'

const useStore = useUserStore()
const centerDialogVisible = ref(false)
const formData = ref({ id: null, username: '', password: '', city: '', role: 0 })

let title = ref('添加用户')
let type = 'add'

// 数据
// const fetchData = async () => {
//   try {
//     const response = await axios.get('http://localhost:3000/userList')
//     list.value = response.data
//   } catch (error) {
//     ElMessage.error('获取用户列表失败')
//     console.error('Error fetching user list:', error)
//   }
// }
onMounted(() => {
  useStore.fetchData()
})

// 添加用户
function addUser() {
  //为了打开弹窗
  centerDialogVisible.value = true
  // 设置标题和类型
  title.value = '添加用户'
  type = 'add'
  // 重置表单
  formData.value = { id: null, username: '', password: '', city: '', role: 0 }
}
// 点击编辑
function changeUser(row) {
  centerDialogVisible.value = true
  title.value = '编辑用户'
  // 填充表单数据，用原始数据
  formData.value = { ...row }
  type = 'edit'
}

function del(row) {
  ElMessageBox.confirm('是否确认删除该用户？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      useStore.userDel(row.id)
    })
    .catch(() => {
      ElMessage.info('已取消删除')
    })
}
async function submit() {
  if (type === 'add') {
    if (!formData.value.username) return ElMessage.error('用户名称不能为空')
    if (!formData.value.password) return ElMessage.error('密码不能为空')
    else {
      // 用{...formData.value}添加到list是为了做一份拷贝，避免和formData.value产生引用关系
      // list.value.push({ ...formData.value, id: Date.now() })
      // centerDialogVisible.value = false
      // // 重置表单
      // formData.value = {
      //   type: '',
      //   description: '',
      //   isDisabled: false,
      // }
      centerDialogVisible.value = false
      useStore.userSubmit(formData.value)
    }
  } else if (type === 'edit') {
    if (!formData.value.username) return ElMessage.error('用户名称不能为空')
    if (formData.value.id == null) return ElMessage.error('缺少用户 id，无法编辑')
    //遍历列表，然后查找列表list哪一项id和formData.value.id相同，也就是你编辑的那个
    // list.value.forEach((item) => {
    //   if (item.id === formData.value.id) {
    //     // 将数据同步，从formData.value同步到item
    //     item.type = formData.value.type
    //     item.description = formData.value.description
    //     item.isDisabled = formData.value.isDisabled
    //     // 关闭弹窗
    //     centerDialogVisible.value = false
    //   }
    // })

    const payload = { ...formData.value }
    if (!payload.password) delete payload.password // ✅ 不改密码就不传

    try {
      await useStore.userUpdate(payload) // ✅ await 更新
      centerDialogVisible.value = false // ✅ 成功再关
    } catch (e) {
      console.log('update fail:', e?.response?.data || e)
    }
  }
}
</script>

<style scoped>
.el-form {
  padding: 20px;
  margin-left: 14px;
  margin-right: 14px;
}
:deep(.el-form-item__label) {
  font-size: 14px;
}
</style>
