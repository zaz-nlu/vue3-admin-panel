<template>
  <div>
    <el-row>
      <el-col :span="16" class="left"><h1>后台管理系统</h1></el-col>
      <el-col :span="8" class="right">
        <!-- 给 card 加类，避免全局 .el-card 误伤 -->
        <el-card class="login-card">
          <h3>用户登录</h3>
          <el-form :model="form" :rules="rules" status-icon :label-width="80" ref="loginRef">
            <el-form-item label="账号" prop="username">
              <el-input placeholder="请填写账号" :maxLength="20" v-model="form.username" />
            </el-form-item>

            <el-form-item label="密码" prop="password">
              <el-input
                placeholder="请填写密码"
                :maxLength="20"
                v-model="form.password"
                show-password
              />
            </el-form-item>

            <el-form-item class="button-group" label-width="0">
              <el-button type="primary" size="large" @click="validateForm">登录</el-button>
              <!-- 默认按钮不必写 type="default" -->
              <el-button size="large" @click="openRegister">注册</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>

  <!-- 注册弹窗：加上 destroy-on-close 与 lock-scroll=false，体验更稳 -->
  <el-dialog
    v-model="centerDialogVisible"
    title="注册"
    width="500"
    :lock-scroll="false"
    destroy-on-close
  >
    <el-form :model="regForm" :rules="regRules" ref="regRef" label-width="80">
      <el-form-item label="账号" prop="username">
        <el-input v-model="regForm.username" :maxLength="20" placeholder="请填写账号" />
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input
          v-model="regForm.password"
          type="password"
          show-password
          placeholder="请填写密码"
        />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPwd">
        <el-input
          v-model="regForm.confirmPwd"
          type="password"
          show-password
          placeholder="请再次输入密码"
        />
      </el-form-item>
      <el-form-item label="城市" prop="city">
        <el-input v-model="regForm.city" placeholder="可选" />
      </el-form-item>

      <el-form-item label-width="0" style="text-align: center">
        <el-button @click="centerDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="regSubmitting" @click="handleRegister">注册</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import axios from 'axios'

const centerDialogVisible = ref(false)
const router = useRouter()

/** 登录 **/
const loginRef = ref(null)
const form = reactive({ username: '', password: '' })

const rules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 20, message: '账号长度在 3 到 20 个字符之间', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '账号只能包含字母、数字或下划线', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度在 6 到 20 个字符之间', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*]{6,20}$/,
      message: '密码需包含字母和数字',
      trigger: 'blur',
    },
  ],
}

const validateForm = async () => {
  try {
    const valid = await loginRef.value?.validate()
    if (!valid) return ElMessage.error('表单验证失败，请检查输入')

    const response = await axios.post('http://localhost:3000/login', form)
    if (response.status === 200) {
      const userStore = useUserStore()
      userStore.setUserInfo(response.data) //将表单数据存入Pinia里面
      ElMessage.success('登录成功，欢迎来到后台管理系统')
      router.push('/home/stats')
    }
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('账号或密码错误')
  }
}

/** 注册 **/
const regRef = ref(null)
const regSubmitting = ref(false)
const regForm = reactive({
  username: '',
  password: '',
  confirmPwd: '',
  city: '',
})
const regRules = {
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { min: 3, max: 20, message: '长度 3-20 个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '仅字母/数字/下划线', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度 6-20 个字符', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d!@#$%^&*]{6,20}$/,
      message: '需包含字母和数字',
      trigger: 'blur',
    },
  ],
  confirmPwd: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    {
      validator: (_, v, cb) => (v === regForm.password ? cb() : cb(new Error('两次输入不一致'))),
      trigger: 'blur',
    },
  ],
}

const openRegister = () => {
  regRef.value?.resetFields?.()
  centerDialogVisible.value = true
}

const handleRegister = async () => {
  try {
    const valid = await regRef.value?.validate()
    if (!valid) {
      ElMessage.error('表单验证失败，请检查输入')
      return
    }

    regSubmitting.value = true
    await axios.post('http://localhost:3000/userAdd', {
      username: regForm.username,
      password: regForm.password,
      city: regForm.city,
      role: 0,
    })
    // 注册成功后清空表单并关闭弹窗
    ElMessage.success('注册成功，请登录')
    centerDialogVisible.value = false
    // 可选：回填用户名到登录框
    form.username = regForm.username
    form.password = ''
    regRef.value?.resetFields() //自动重置表单里的内容
  } catch (e) {
    console.error('注册失败:', e)
    ElMessage.error('注册失败，请稍后重试')
  } finally {
    regSubmitting.value = false
  }
}
</script>

<style>
/* 建议继续不使用 scoped，但通过类名限定范围，避免影响 Dialog 等 Teleport 元素 */
body {
  margin: 0;
  padding: 0;
}

.left {
  background: linear-gradient(145deg, #4dabf7, #1c7ed6);
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 2.4rem;
  font-weight: bold;
  font-family: 'Segoe UI', 'Roboto', sans-serif;
  color: #fff;
  text-transform: uppercase;
  letter-spacing: 2px;
  text-shadow:
    0 0 5px rgba(255, 255, 255, 0.8),
    0 0 10px rgba(0, 191, 255, 0.6),
    0 0 20px rgba(0, 191, 255, 0.4);
}

.right {
  background-color: #dee2e6;
  height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 16px; /* 防止小屏贴边 */
}

/* 只作用于登录卡片，避免误伤其他 el-card */
.login-card {
  width: 100%;
  max-width: 420px; /* 关键：别固定 38rem，避免撑破 span=8 */
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
  background: linear-gradient(145deg, #fff, #f8f9fa);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px 16px 20px;
}

/* 只作用于登录表单的标签（避免影响弹窗） */
.login-card .el-form-item__label {
  font-size: 1.4rem;
  font-weight: 500;
  color: #495057;
}

.el-input__wrapper {
  border-radius: 0.6rem;
  transition: box-shadow 0.3s ease;
}
.el-input__wrapper:focus-within {
  box-shadow: 0 0 0 2px rgba(77, 171, 247, 0.3);
}

.button-group .el-form-item__content {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-top: 1.2rem;
}

h3 {
  text-align: center;
  font-size: 2rem;
  color: #495057;
}
</style>
