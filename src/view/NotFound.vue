<template>
  <div class="not-found">
    <h1>404</h1>
    <p>这里什么都没有。</p>
    <router-link to="/home" class="home-link">返回首页</router-link>
  </div>
</template>

<script setup></script>

<style scoped>
.not-found {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  height: 100vh;
  text-align: center;
  font-family:
    -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif,
    'Apple Color Emoji', 'Segoe UI Emoji';
  background-color: #f6f8fa; /* GitHub 常见背景色 */
  color: #24292e; /* GitHub 主字体颜色 */
}

.not-found h1 {
  font-size: 8rem;
  font-weight: 600;
  margin: 0;
  color: #57606a; /* 灰色调，更像 GitHub */
}

.not-found p {
  margin: 16px 0;
  font-size: 1.25rem;
  color: #57606a;
}

.home-link {
  display: inline-block;
  margin-top: 20px;
  padding: 8px 16px;
  background-color: #2da44e; /* GitHub 绿色按钮 */
  color: white;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 500;
  transition: background-color 0.2s;
}

.home-link:hover {
  background-color: #2c974b;
}
</style>
