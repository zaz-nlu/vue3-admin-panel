<template>
  <div class="order-view">
    <el-input v-model="keyword" placeholder="请输入订单号" style="width: 20%"></el-input>
    <el-select v-model="status" placeholder="请选择状态" style="width: 20%">
      <el-option
        v-for="opt in statusOptions"
        :key="opt.value"
        :label="opt.text"
        :value="opt.value"
      ></el-option>
    </el-select>
    <el-button type="primary" @click="onSearch">搜索</el-button>
    <el-button @click="onReset">重置</el-button>
  </div>
  <div class="table">
    <el-table :data="paginationData" stripe style="width: 100%">
      <el-table-column prop="orderNumber" label="订单号"></el-table-column>
      <el-table-column prop="customerName" label="客户名"></el-table-column>
      <el-table-column prop="totalAmount" label="订单金额" sortable></el-table-column>
      <el-table-column prop="orderTime" label="下单时间"></el-table-column>
      <el-table-column
        prop="status"
        label="状态"
        :filters="statusOptions"
        :filter-method="filterStatus"
      >
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="warning">{{ statusText(row.status) }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="primary">{{ statusText(row.status) }}</el-tag>
          <el-tag v-else-if="row.status === 2" type="info">{{ statusText(row.status) }}</el-tag>
          <el-tag v-else-if="row.status === 3" type="success">{{ statusText(row.status) }}</el-tag>
          <el-tag v-else-if="row.status === -1" type="danger">{{ statusText(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作">
        <template #default="{ row }">
          <el-button type="primary" @click="checkout(row)">查看</el-button>
          <el-button type="danger" @click="onDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
  <el-dialog v-model="detailVisible" title="订单详情" width="520px" class="gh-dialog">
    <div class="detail-item"><b>订单号：</b>{{ currentRow?.orderNumber }}</div>
    <div class="detail-item"><b>客户名：</b>{{ currentRow?.customerName }}</div>
    <div class="detail-item">
      <b>订单金额：</b>¥{{ Number(currentRow?.totalAmount).toFixed(2) }}
    </div>
    <div class="detail-item"><b>下单时间：</b>{{ currentRow?.orderTime }}</div>
    <div class="detail-item"><b>状态：</b>{{ statusText(currentRow?.status) }}</div>

    <template #footer>
      <el-button @click="detailVisible = false">关闭</el-button>
    </template>
  </el-dialog>

  <el-pagination
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :page-sizes="[2, 10, 15, 20]"
    background
    layout="total, prev, pager, next, jumper,sizes"
    :total="orderList.length"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  ></el-pagination>
</template>
<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { ElMessageBox } from 'element-plus'
import axios from 'axios'

// 查看功能变量
const detailVisible = ref(false)
const currentRow = ref(null)

const checkout = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

// 筛选的值
const statusOptions = [
  { text: '待付款', value: 0 },
  { text: '已付款', value: 1 },
  { text: '已发货', value: 2 },
  { text: '已完成', value: 3 },
  { text: '已取消', value: -1 },
]

// const originalData = ref([])
const originalData = ref([])

const fetchData = async () => {
  try {
    const response = await axios.get('http://localhost:5173/orders.json')
    originalData.value = response.data
  } catch (error) {
    console.error('Error fetching orders:', error)
  }
}

onMounted(() => {
  fetchData()
})

// 计算属性：过滤后的订单列表
//搜索关键词
const keyword = ref('')
const status = ref(null)
// 分页用的变量
const currentPage = ref(1)
const pageSize = ref(10)

// 一个orderlist完成了两次筛选，一次是输入订单号或客户名，一次是状态筛选
const orderList = computed(() => {
  if (!Array.isArray(originalData.value) || originalData.value.length === 0) {
    return []
  }
  const kw = keyword.value.trim().toLowerCase()
  if (!kw && (status.value === null || status.value === '' || status.value === undefined)) {
    return originalData.value
  }
  // 订单号可能是数字，统一转成字符串再 includes；名字直接 includes
  return originalData.value.filter((item) => {
    const hitKw =
      String(item.orderNumber).trim().toLowerCase().includes(kw) ||
      String(item.customerName).trim().toLowerCase().includes(kw)
    return hitKw && (status.value === null || status.value === '' || item.status === status.value)
  })
})

// 分页
const paginationData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return orderList.value.slice(start, end)
})
const onSearch = () => {
  const kw = keyword.value.trim().toLowerCase()
  if (!Array.isArray(originalData.value) || originalData.value.length === 0) {
    ElMessage.warning('未找到相关订单')
    return
  }
  if (!kw) {
    ElMessage.warning('请输入搜索关键词')
    return
  }
  const SearchResult = originalData.value.filter(
    (item) =>
      String(item.orderNumber).trim().toLowerCase().includes(kw) ||
      String(item.customerName).trim().toLowerCase().includes(kw),
  )
  if (SearchResult.length === 0) {
    ElMessage.warning('未找到相关订单')
  }
  currentPage.value = 1
}
const onReset = () => {
  keyword.value = ''
  status.value = null
  console.log('重置搜索条件')
}
//表单内置筛选
const filterStatus = (value, row) => {
  return row.status === value
}
const statusText = (status) => {
  switch (status) {
    case -1:
      return '已取消'
    case 0:
      return '待付款'
    case 1:
      return '已付款'
    case 2:
      return '已发货'
    case 3:
      return '已完成'
    default:
      return '未知状态'
  }
}
// 删除
const onDelete = (row) => {
  ElMessageBox.confirm('确认删除该订单吗？', '警告', {
    confirmButtonText: '删除',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      const index = originalData.value.findIndex((item) => item.orderNumber === row.orderNumber)
      if (index !== -1) {
        originalData.value.splice(index, 1)
      }
      ElMessage.success('删除成功')
    })
    .catch(() => {
      ElMessage.info('已取消删除')
    })
}
watch(keyword, () => {
  currentPage.value = 1
})
</script>
<style scoped>
.order-view {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  gap: 8px;
}
:deep(.gh-dialog) {
  border: 1px solid #d0d7de;
  border-radius: 8px;
  box-shadow: none;
}
:deep(.gh-dialog .el-dialog__header) {
  background: #f6f8fa;
  border-bottom: 1px solid #d0d7de;
  padding: 12px 16px;
  margin-right: 0; /* 让标题不被关闭按钮挤偏 */
}
:deep(.gh-dialog .el-dialog__title) {
  color: #24292f;
  font-weight: 600;
  font-size: 16px;
}
:deep(.gh-dialog .el-dialog__headerbtn .el-dialog__close) {
  color: #57606a;
}
:deep(.gh-dialog .el-dialog__body) {
  padding: 16px;
  color: #24292f;
}
:deep(.gh-dialog .el-dialog__footer) {
  background: #f6f8fa;
  border-top: 1px solid #d0d7de;
  padding: 12px 16px;
}

/* 内容区：左粗体标签 + 右值，行距舒适 */
.detail-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 0;
}
.detail-item b {
  width: 84px;
  color: #57606a; /* GitHub 次级文字色 */
  font-weight: 600;
}
</style>
