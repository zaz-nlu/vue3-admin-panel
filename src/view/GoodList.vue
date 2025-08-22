<template>
  <div>
    <!-- 添加一个搜索框，做模糊查询，根据name字段，宽度为100 -->
    <el-input
      v-model="search"
      placeholder="搜索商品名"
      style="width: 25rem"
      @keyup.enter="searchGood"
      clearable
      @clear="onClear"
      class="search-input"
    />
    <el-button @click="searchGood" type="primary">搜索</el-button>
    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="date" label="日期" width="180" sortable />
      <el-table-column prop="name" label="商品名" width="180" />
      <el-table-column prop="address" label="产地" />
      <el-table-column
        prop="status"
        label="状态"
        :filters="[
          { text: '下架', value: -1 },
          { text: '预售', value: 0 },
          { text: '在售', value: 1 },
          { text: '缺货', value: -2 },
        ]"
        :filter-method="filterTag"
      >
        <template #default="scope">
          <el-tag v-if="scope.row.status === -2" type="danger">{{
            statusText(scope.row.status)
          }}</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="success">{{
            statusText(scope.row.status)
          }}</el-tag>
          <el-tag v-else-if="scope.row.status === 0" type="warning">{{
            statusText(scope.row.status)
          }}</el-tag>
          <el-tag v-else-if="scope.row.status === -1" type="info">{{
            statusText(scope.row.status)
          }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :page-sizes="[2, 5, 8, 10]"
      layout="total, sizes, prev, pager, next, jumper"
      :total="list.length"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>
<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import axios from 'axios'
//-1下架 ，0预售，1在售，-2缺货

// const tableData = ref([...orginalData.value]) //orginal仅仅是一个备份，主要数据来源还是用tableData去渲染
// 分页和搜索
const orginalData = ref([])
let currentPage = ref(1)
let pageSize = ref(5)
let search = ref('')

onMounted(() => {
  axios
    .get('http://localhost:5173/goodList.json')
    .then((response) => {
      orginalData.value = response.data
      console.log('response ===', response)
    })
    .catch((error) => {
      console.error('Error fetching data:', error)
    })
})

//list：先根据搜索关键词（search）过滤原始数据，得到符合条件的完整列表（未分页）
const list = computed(() => {
  if (!Array.isArray(orginalData.value) || orginalData.value.length === 0) {
    return []
  }
  const keywords = search.value.trim().toLowerCase()
  if (!keywords) {
    return orginalData.value
  }
  return orginalData.value.filter((item) => item.name.toLowerCase().includes(keywords))
})

// tableData：从 list（已过滤数据）中，按当前页码和每页数量截取数据（分页核心是 slice）
let tableData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value
  const end = start + pageSize.value

  return list.value.slice(start, end)
})

// item就是每页显示条数，把这个传给pageSize.value，分页内部便会帮你写
const handleSizeChange = (item) => {
  pageSize.value = item
  currentPage.value = 1
}
const handleCurrentChange = (item) => {
  currentPage.value = item
}

//筛选
const statusText = (status) => {
  switch (status) {
    case -1:
      return '下架'
    case 0:
      return '预售'
    case 1:
      return '在售'
    case -2:
      return '缺货'
  }
}
const filterTag = (value, row) => {
  return row.status === value
}

//searchGood：手动触发搜索按钮或回车时执行，负责输入校验、无结果提示，并重置到第 1 页
const searchGood = () => {
  const keywords = search.value.trim().toLowerCase()
  if (!keywords) {
    ElMessage.warning('请输入搜索关键词')
    return
  }
  const searchResult = orginalData.value.filter((item) =>
    item.name.toLowerCase().includes(keywords),
  )
  if (searchResult.length === 0) {
    ElMessage.warning('未找到相关商品')
  }
  currentPage.value = 1
}
// 当搜索关键词发生变化时，自动回到第 1 页，避免出现“页码超出范围导致空表格”的情况
watch(search, () => {
  currentPage.value = 1
})

// 清空搜索框时，同时重置关键词和页码
const onClear = () => {
  search.value = ''
  currentPage.value = 1
}
</script>

<style scoped>
:deep(.search-input) {
  width: 300px;
  margin-right: 12px;
}
</style>
