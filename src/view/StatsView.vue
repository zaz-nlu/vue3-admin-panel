<!-- <template>
  
    <div ref="chartRef" style="width: 100%; height: 400px"></div>
  
</template>

<script setup>
import * as echarts from 'echarts'
import { ref, onMounted } from 'vue'
import axios from 'axios'

const list = []
const data = list.map((item) => item.month)
const numbers = list.map((item) => item.number)

const chartRef = ref(null)
onMounted(() => {
  const chart = echarts.init(chartRef.value)

  //使用axios做网络请求
  axios
    .get('http://localhost:5173/echarts.json')
    .then((response) => {
      list.push(...response.data)
      // 更新数据
      data.length = 0
      numbers.length = 0
      list.forEach((item) => {
        data.push(item.month)
        numbers.push(item.number)
      })
      chart.setOption({
        title: {
          text: '月度销售数据', //标题
        }, //标题
        tooltip: {}, //鼠标指针悬浮提示框
        xAxis: {
          data: data, //X轴显示项
        },
        yAxis: {}, //Y轴显示项
        series: [
          {
            //真正的数据，真正画图的内容
            name: '销量', //系列名称
            type: 'line', //折线图
            areaStyle: {}, //区域样式
            data: numbers, //显示各个东西到底销量多少
          },
        ],
      })
    })
    .catch((error) => {
      console.error(error)
    })
})
</script> -->

<template>
  <div class="dashboard">
    <!-- 上排：左饼右柱 -->
    <el-row :gutter="16">
      <el-col :xs="24" :md="12">
        <div class="card">
          <div class="card-title">渠道占比（饼图）</div>
          <div ref="pieRef" class="chart h-320"></div>
        </div>
      </el-col>
      <el-col :xs="24" :md="12">
        <div class="card">
          <div class="card-title">品类销量 Top5（柱图）</div>
          <div ref="barRef" class="chart h-320"></div>
        </div>
      </el-col>
    </el-row>

    <!-- 下排：整行放月度折线图 -->
    <el-row :gutter="16" class="mt-16">
      <el-col :xs="24">
        <div class="card">
          <div class="card-title">月度销售数据（折线/面积图）</div>
          <div ref="lineRef" class="chart h-400"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import * as echarts from 'echarts'

const pieRef = ref(null)
const barRef = ref(null)
const lineRef = ref(null)

let pieChart, barChart, lineChart

onMounted(() => {
  // 初始化
  pieChart = echarts.init(pieRef.value)
  barChart = echarts.init(barRef.value)
  lineChart = echarts.init(lineRef.value)

  // 饼图
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { bottom: 0 },
    series: [
      {
        name: '渠道',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        label: { show: true, formatter: '{b}\n{d}%' },
        data: [
          { value: 335, name: '线上商城' },
          { value: 310, name: '线下门店' },
          { value: 234, name: '经销商' },
          { value: 135, name: '社交电商' },
          { value: 1548, name: '自营小程序' },
        ],
      },
    ],
  })

  // 柱图（右上）
  barChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: ['饮料', '零食', '生鲜', '日化', '数码'] },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', name: '销量', data: [120, 200, 150, 80, 110], barMaxWidth: 40 }],
  })

  // 折线/面积图（底部）
  lineChart.setOption({
    grid: { left: 40, right: 20, top: 30, bottom: 40 },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: [
        '一月',
        '二月',
        '三月',
        '四月',
        '五月',
        '六月',
        '七月',
        '八月',
        '九月',
        '十月',
        '十一月',
        '十二月',
      ],
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        areaStyle: {},
        data: [130, 145, 160, 175, 180, 190, 205, 220, 195, 180, 165, 150],
      },
    ],
  })

  // 自适应：窗口变化时重绘
  const resize = () => {
    pieChart?.resize()
    barChart?.resize()
    lineChart?.resize()
  }
  window.addEventListener('resize', resize)
  // 保存到实例上，卸载时移除监听
  onBeforeUnmount(() => {
    window.removeEventListener('resize', resize)
    pieChart?.dispose()
    barChart?.dispose()
    lineChart?.dispose()
  })
})
</script>

<style>
.dashboard {
  padding: 16px;
}
.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.06);
  padding: 12px 12px 8px;
}
.card-title {
  font-weight: 600;
  font-size: 14px;
  padding: 4px 4px 8px;
  color: #34495e;
}
.chart {
  width: 100%;
}
.h-320 {
  height: 320px;
}
.h-400 {
  height: 420px;
}
.mt-16 {
  margin-top: 16px;
}
</style>
