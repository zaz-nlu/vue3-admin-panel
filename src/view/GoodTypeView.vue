<template>
  <el-button type="primary" @click="addType"> 添加商品分类 </el-button>

  <!-- 使用el-table表格显示分类列表 -->
  <el-table :data="list" stripe style="width: 100%">
    <el-table-column prop="id" label="ID"></el-table-column>
    <el-table-column prop="type" label="分类名称"></el-table-column>
    <el-table-column prop="description" label="分类描述"></el-table-column>
    <el-table-column prop="isDisabled" label="是否可用">
      <template #default="{ row }">
        <el-tag :type="row.isDisabled ? 'danger' : 'success'">
          {{ row.isDisabled ? '禁用' : '启用' }}
        </el-tag>
      </template>
    </el-table-column>
    <el-table-column label="操作">
      <template #default="{ row }">
        <el-button size="mini" @click="changeType(row)">编辑</el-button>
        <el-button size="mini" type="danger" @click="del(row)">删除</el-button>
      </template>
    </el-table-column>
  </el-table>
  <!-- 弹窗 -->
  <el-dialog
    v-model="centerDialogVisible"
    :title="type === 'add' ? '添加商品分类' : '编辑商品分类'"
    width="500"
    left
  >
    <el-form :model="formData" label-width="100px">
      <el-form-item label="商品分类">
        <el-input placeholder="请输入商品分类名称" v-model="formData.type" />
      </el-form-item>
      <el-form-item label="分类描述">
        <el-input placeholder="请输入商品分类描述" v-model="formData.description" />
      </el-form-item>
      <el-form-item label="是否禁用">
        <el-switch v-model="formData.isDisabled" />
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
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ElMessageBox } from 'element-plus'

const centerDialogVisible = ref(false)
const formData = ref({
  id: '',
  type: '',
  description: '',
  isDisabled: false,
})
const list = ref([
  { id: 1755150010717, type: '手机', description: '手机类商品', isDisabled: false },
  { id: 1755150010718, type: '电脑', description: '电脑类商品', isDisabled: false },
  { id: 1755150010719, type: '电视', description: '电视类商品', isDisabled: true },
])
let title = ref('添加商品分类')
let type = 'add'

function addType() {
  centerDialogVisible.value = true
  title.value = '添加商品分类'
  type = 'add'
}
// 点击编辑
function changeType(row) {
  centerDialogVisible.value = true
  title.value = '编辑商品分类'
  formData.value = { ...row }
  type = 'edit'
}

function del(row) {
  ElMessageBox.confirm('是否确认删除该商品分类？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const idx = list.value.findIndex((item) => item.id === row.id)
      if (idx > -1) list.value.splice(idx, 1) //index必须>=0才是有效索引，其他的都是无效的，-1是无效索引
      ElMessage.success('删除成功!')
    })
    .catch(() => {
      ElMessage.info('已取消删除')
    })
}
function submit() {
  if (type === 'add') {
    if (formData.value.type === '') {
      ElMessage.error('商品分类名称不能为空')
      return
    } else {
      // 用{...formData.value}添加到list是为了做一份拷贝，避免和formData.value产生引用关系
      list.value.push({ ...formData.value, id: Date.now() })
      centerDialogVisible.value = false
      // 重置表单
      formData.value = {
        type: '',
        description: '',
        isDisabled: false,
      }
    }
  } else if (type === 'edit') {
    if (formData.value.type === '') {
      ElMessage.error('商品分类名称不能为空')
      return
    } else {
      //遍历列表，然后查找列表list哪一项id和formData.value.id相同，也就是你编辑的那个
      list.value.forEach((item) => {
        if (item.id === formData.value.id) {
          // 将数据同步，从formData.value同步到item
          item.type = formData.value.type
          item.description = formData.value.description
          item.isDisabled = formData.value.isDisabled
          // 关闭弹窗
          centerDialogVisible.value = false
        }
      })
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
