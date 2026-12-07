<template>
  <div class="error-page">
    <h1>401</h1>
    <p>抱歉，您没有权限访问此页面</p>
    <el-button type="primary" @click="$router.push('/')">返回首页</el-button>
  </div>
</template>

<style scoped lang="scss">
.error-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 80vh;

  h1 {
    font-size: 120px;
    color: #e6a23c;
    margin-bottom: 20px;
  }

  p {
    font-size: 18px;
    color: #666;
    margin-bottom: 30px;
  }
}

@media (max-width: 768px) {
  .error-page {
    height: 100%;
    padding: 0 20px;

    h1 {
      font-size: 72px;
      margin-bottom: 12px;
    }

    p {
      font-size: 15px;
      text-align: center;
      margin-bottom: 24px;
    }
  }
}
</style>
