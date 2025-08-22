<template>
  <el-container style="height: 100vh">
    <el-aside width="200px" style="height: 100vh">
      <el-menu
        active-text-color="#ffd04b"
        background-color="#545c64"
        :default-active="$route.path"
        text-color="#fff"
        style="height: 100vh; display: flex; flex-direction: column"
        class="gradient-menu"
        router
      >
        <!-- 第一种使用路由 -->
        <!-- <el-menu-item index="/home/stats">
          <template #title>
            <el-icon><House /></el-icon>
            <span>统计信息</span>
          </template>
        </el-menu-item>
        <el-menu-item index="/home/order" v-if="role == 1 || role == 2">
          <el-icon><MessageBox /></el-icon>
          <span>订单管理</span>
        </el-menu-item>
        <el-sub-menu index="1" v-if="role === 2">
          <template #title>
            <el-icon><Document /></el-icon>
            <span>商品管理</span>
          </template>
          <el-menu-item-group title="商品分类" v-if="role === 2">
            <el-menu-item index="/home/good-type"
              ><el-icon><Operation /></el-icon><span>商品分类</span></el-menu-item
            >
            <el-menu-item index="/home/goodList"
              ><el-icon><Operation /></el-icon><span>商品列表</span></el-menu-item
            >
          </el-menu-item-group>
        </el-sub-menu>
        <el-menu-item index="/home/user" v-if="role === 2">
          <el-icon><UserFilled /></el-icon>
          <span>用户管理</span>
        </el-menu-item> -->
        <!-- 第二种权限登陆方式 -->
        <div v-for="item in items" :key="item.index">
          <el-menu-item v-if="!item.submenu" :index="item.index">
            <!-- <el-icon :component="item.icon" /> -->
            <el-icon>
              <component :is="item.icon" />
            </el-icon>
            <span>{{ item.title }}</span>
          </el-menu-item>

          <!-- 因为要渲染带有子菜单的，所以，我们要用el-sub-menu -->
          <el-sub-menu v-else>
            <template #title>
              <el-icon>
                <component :is="item.icon"></component>
              </el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item
              v-for="subitem in item.submenu"
              :key="subitem.index"
              :index="subitem.index"
            >
              <el-icon>
                <component :is="subitem.icon"></component>
              </el-icon>
              <span>{{ subitem.title }}</span>
            </el-menu-item>
          </el-sub-menu>
        </div>

        <div style="flex: 1"></div>
        <el-menu-item index="logout" @click="logout" :route="false">
          <el-icon><SwitchButton /></el-icon>
          <span>退出登录</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="app-header">
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item v-for="item in list" :key="item.path">
            <router-link :to="item.path">{{ item.meta.title }}</router-link>
          </el-breadcrumb-item>
        </el-breadcrumb>
        <div>
          <el-switch
            v-model="isDark"
            inline-prompt
            :active-icon="Moon"
            :inactive-icon="Sunny"
            active-text="暗黑"
            inactive-text="明亮"
          />
        </div>
      </el-header>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ElIcon, ElMessage } from 'element-plus'
import { ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useRouter } from 'vue-router'
import {
  House,
  MessageBox,
  Document,
  Operation,
  UserFilled,
  ArrowRight,
} from '@element-plus/icons-vue'
import { useDark } from '@vueuse/core'
import { Moon, Sunny } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
// pinia部分逻辑(利用v-if)
const userStore = useUserStore()
const userInfo = userStore.getUserInfo()
console.log('从pinia获取用户信息:', userInfo.role)
let role = ref(0)
role.value = userInfo.role

// 第二种方式（分权限加载菜单）
let items = []
if (role.value == 2) {
  items = [
    { index: '/home/stats', title: '统计信息', icon: House },
    { index: '/home/order', title: '订单管理', icon: MessageBox },
    {
      title: '商品管理',
      icon: Document,
      submenu: [
        { index: '/home/good-type', title: '商品分类', icon: Operation },
        { index: '/home/goodList', title: '商品列表', icon: Operation },
      ],
    },
    { index: '/home/user', title: '用户管理', icon: UserFilled },
  ]
} else if (role.value == 1) {
  items = [
    { index: '/home/stats', title: '统计信息', icon: House },
    { index: '/home/order', title: '订单管理', icon: MessageBox },
  ]
} else {
  items = [{ index: '/home/stats', title: '统计信息', icon: House }]
}

// 主题切换
const isDark = useDark()

// 面包屑逻辑
const route = useRoute()
const router = useRouter()
const list = ref([])
watchEffect(() => {
  console.log('route==========', route)
  list.value = route.matched //每次路由切换，就更新list为当前路由的route.matched
})

// 退出登录
const logout = () => {
  userStore.logout()
  ElMessage.success('已成功退出登录 🎉🎉🎉')
  router.push('/') // 跳转到登录页面
}
</script>

<style scoped>
body {
  margin: 0;
  padding: 0;
}
.gradient-menu {
  background: linear-gradient(to bottom, #343a40, #364fc7, #1864ab) !important;
}
.el-header {
  background: linear-gradient(to right, #a5d8ff, #bac8ff, #d0bfff);
  height: 4.3rem;
  color: #343a40;
  line-height: 5rem;
  display: flex;
  align-items: center;
  font-weight: 700;
}
.app-header {
  background: linear-gradient(to right, #a5d8ff, #bac8ff, #d0bfff);
  height: 4.3rem;
  padding: 0 16px;
  display: flex;
  align-items: center;
  justify-content: space-between; /* ← 左面包屑 / 右开关 */
  color: #343a40;
  font-weight: 700;
}
::v-deep(.el-sub-menu .el-menu-item) {
  background: linear-gradient(to bottom, #343a40, #364fc7, #1864ab) !important;
}
::v-deep(.el-sub-menu .el-menu-item:hover) {
  background: linear-gradient(to right, #364fc7, #4dabf7) !important;
}
</style>
