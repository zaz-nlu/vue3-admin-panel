<template>
  <div class="page-wrap">
    <!-- 顶部筛选条 -->
    <div class="toolbar">
      <el-input
        v-model="keyword"
        placeholder="搜索订单号 / 客户名"
        clearable
        style="width: 22rem"
        @keyup.enter="onSearch"
        @clear="onClear"
      />
      <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 12rem">
        <el-option
          v-for="opt in statusOptions"
          :key="opt.value"
          :label="opt.label"
          :value="opt.value"
        />
      </el-select>
      <el-button type="primary" @click="onSearch">搜索</el-button>
      <el-button @click="resetAll">重置</el-button>
    </div>

    <!-- 订单表格 -->
    <el-card shadow="never" class="table-card">
      <el-table :data="tableData" stripe border style="width: 100%">
        <el-table-column prop="orderNo" label="订单号" min-width="160" />
        <el-table-column prop="customer" label="客户名" min-width="120" />
        <el-table-column prop="amount" label="金额(¥)" min-width="100" sortable>
          <template #default="{ row }"> {{ row.amount.toFixed(2) }} </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="下单时间" min-width="180" sortable />
        <el-table-column
          prop="status"
          label="状态"
          min-width="120"
          :filters="elFilters"
          :filter-method="filterTag"
        >
          <template #default="{ row }">
            <el-tag :type="statusTagType(row.status)">
              {{ statusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" fixed="right" align="center">
          <template #default="{ row }">
            <el-button size="small" @click="view(row)">查看</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 30]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="list.length"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'

/** -----------------------
 * 1) 模拟 40 条订单（4页）
 * ----------------------*/
const original = ref(generateMockOrders(40))

function generateMockOrders(n = 40) {
  const statuses = [-1, 0, 1, 2, 3] // -1已取消 0待付款 1已付款 2已发货 3已完成
  const customers = ['张三', '李四', '王五', '赵六', '钱七', '周八', '吴九', '郑十']
  const base = Date.now()
  const arr = []
  for (let i = 0; i < n; i++) {
    const ts = new Date(base - i * 3600_000 * 8) // 每条相差 8 小时
    arr.push({
      id: i + 1,
      orderNo: `OFF${String(100000 + i)}`,
      customer: customers[i % customers.length],
      amount: Math.round((50 + Math.random() * 950) * 100) / 100,
      createdAt: ts.toLocaleString(),
      status: statuses[i % statuses.length],
    })
  }
  return arr
}

/** -----------------------
 * 2) 搜索与筛选
 * ----------------------*/
const keyword = ref('')
const statusFilter = ref(null)

const statusOptions = [
  { label: '待付款', value: 0 },
  { label: '已付款', value: 1 },
  { label: '已发货', value: 2 },
  { label: '已完成', value: 3 },
  { label: '已取消', value: -1 },
]

const elFilters = statusOptions.map((i) => ({ text: i.label, value: i.value }))

// 过滤列表（未分页）
const list = computed(() => {
  let arr = original.value
  const kw = keyword.value.trim().toLowerCase()

  if (kw) {
    arr = arr.filter(
      (item) =>
        item.orderNo.toLowerCase().includes(kw) || String(item.customer).toLowerCase().includes(kw),
    )
  }
  if (
    statusFilter.value !== null &&
    statusFilter.value !== undefined &&
    statusFilter.value !== ''
  ) {
    arr = arr.filter((item) => item.status === statusFilter.value)
  }
  return arr
})

/** -----------------------
 * 3) 分页
 * ----------------------*/
const currentPage = ref(1)
const pageSize = ref(10)

const tableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value
  return list.value.slice(start, end)
})

function handleSizeChange(size) {
  pageSize.value = size
  currentPage.value = 1
}
function handleCurrentChange(page) {
  currentPage.value = page
}

// 表格列筛选（Element Plus 内置 filter）
function filterTag(value, row) {
  return row.status === value
}

/** -----------------------
 * 4) 交互方法
 * ----------------------*/
function onSearch() {
  const kw = keyword.value.trim()
  if (
    !kw &&
    (statusFilter.value === null || statusFilter.value === '' || statusFilter.value === undefined)
  ) {
    ElMessage.warning('请输入关键词或选择状态')
    return
  }
  if (list.value.length === 0) {
    ElMessage.warning('未找到相关订单')
  }
  currentPage.value = 1
}

function onClear() {
  currentPage.value = 1
}

function resetAll() {
  keyword.value = ''
  statusFilter.value = null
  currentPage.value = 1
}

function view(row) {
  ElMessage.info(`查看订单：${row.orderNo}`)
}

// 输入或筛选变化，自动回到第一页，避免越界
watch([keyword, statusFilter], () => (currentPage.value = 1))

/** -----------------------
 * 5) 状态显示
 * ----------------------*/
function statusText(s) {
  switch (s) {
    case 0:
      return '待付款'
    case 1:
      return '已付款'
    case 2:
      return '已发货'
    case 3:
      return '已完成'
    case -1:
      return '已取消'
    default:
      return '未知'
  }
}
function statusTagType(s) {
  switch (s) {
    case 0:
      return 'warning'
    case 1:
      return 'success'
    case 2:
      return 'info'
    case 3:
      return ''
    case -1:
      return 'danger'
    default:
      return ''
  }
}
</script>

<style scoped>
.page-wrap {
  padding: 12px 16px 20px;
}

.toolbar {
  display: flex;
  gap: 12px;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
}

.table-card {
  --el-card-padding: 0;
}

.pager {
  display: flex;
  justify-content: flex-end;
  padding: 12px 16px 16px;
  background: #fff;
}

/* 让表格在视觉上更“占满页面” */
:deep(.el-card__body) {
  padding: 0;
}
</style>
