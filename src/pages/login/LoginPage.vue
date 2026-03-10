<template>
  <div class="login-page">
    <div class="login-container">
      <!-- Logo -->
      <div class="logo-section">
        <span class="logo">🏃‍♀️</span>
        <span class="app-name">减肥打卡中心</span>
        <span class="app-slogan">科学减肥，健康生活</span>
      </div>

      <!-- 登录卡片 -->
      <div class="login-card">
        <div class="card-title">欢迎使用</div>

        <!-- 手机号登录 -->
        <div class="phone-login">
          <div class="input-group">
            <input
              v-model="phone"
              type="tel"
              placeholder="请输入手机号"
              maxlength="11"
            />
          </div>
          <div class="input-group">
            <input
              v-model="code"
              type="tel"
              placeholder="请输入验证码"
              maxlength="6"
            />
            <button
              class="code-btn"
              :disabled="countdown > 0"
              @click="sendCode"
            >
              {{ countdown > 0 ? `${countdown}秒` : '获取验证码' }}
            </button>
          </div>
          <button class="login-btn" @click="onPhoneLogin">
            登录
          </button>
        </div>

        <!-- 用户协议 -->
        <div class="agreement">
          <label class="agreement-label">
            <input type="checkbox" v-model="agreed" />
            <span class="text">
              我已阅读并同意
              <span class="link">《用户协议》</span>
              和
              <span class="link">《隐私政策》</span>
            </span>
          </label>
        </div>
      </div>

      <!-- 装饰元素 -->
      <div class="decoration">
        <div class="circle circle-1"></div>
        <div class="circle circle-2"></div>
        <div class="circle circle-3"></div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { showToast, showLoading, hideLoading } from '@/utils/toast'

const router = useRouter()
const userStore = useUserStore()

const phone = ref('')
const code = ref('')
const agreed = ref(false)
const countdown = ref(0)

const sendCode = () => {
  if (!phone.value || !/^1\d{10}$/.test(phone.value)) {
    showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  showToast({ title: '验证码已发送', icon: 'success' })
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}

const onPhoneLogin = async () => {
  if (!agreed.value) {
    showToast({ title: '请先同意用户协议', icon: 'none' })
    return
  }
  if (!phone.value || !/^1\d{10}$/.test(phone.value)) {
    showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  if (!code.value || code.value.length !== 6) {
    showToast({ title: '请输入正确的验证码', icon: 'none' })
    return
  }

  try {
    showLoading({ title: '登录中...' })
    await new Promise(resolve => setTimeout(resolve, 1000))

    const mockUserInfo = {
      _id: '123456',
      openid: 'mock_openid',
      nickname: '用户' + phone.value.slice(-4),
      avatar: '',
      height: 170,
      currentWeight: 70,
      targetWeight: 60,
      initialWeight: 70,
      birthday: '1990-01-01',
      gender: 'female' as const,
      checkinDays: 0,
      continuousDays: 0,
      achievements: [],
      createTime: new Date().toISOString()
    }

    userStore.login(mockUserInfo, 'mock_token')
    hideLoading()
    showToast({ title: '登录成功', icon: 'success' })

    setTimeout(() => {
      router.push('/')
    }, 1500)
  } catch (error) {
    hideLoading()
    showToast({ title: '登录失败，请重试', icon: 'none' })
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 50%, #B4D9FF 100%);
  position: relative;
  overflow: hidden;
}

.login-container {
  position: relative;
  z-index: 1;
  padding: 0 20px;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.logo-section {
  text-align: center;
  margin-bottom: 40px;
}

.logo {
  font-size: 80px;
  display: block;
  margin-bottom: 10px;
}

.app-name {
  display: block;
  font-size: 28px;
  font-weight: 700;
  color: #fff;
  margin-bottom: 6px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.app-slogan {
  display: block;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.9);
}

.login-card {
  background: #fff;
  border-radius: 16px;
  padding: 30px 20px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  text-align: center;
  margin-bottom: 30px;
}

.input-group {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
  background: #f5f5f5;
  border-radius: 8px;
  padding: 0 12px;
}

.input-group input {
  flex: 1;
  height: 48px;
  font-size: 15px;
  background: transparent;
}

.code-btn {
  padding: 0 14px;
  height: 32px;
  background: var(--primary-color);
  color: #fff;
  border-radius: 6px;
  font-size: 13px;
  white-space: nowrap;
}

.code-btn:disabled {
  background: #ccc;
}

.login-btn {
  width: 100%;
  height: 48px;
  margin-top: 12px;
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%);
  color: #fff;
  border-radius: 24px;
  font-size: 16px;
  font-weight: 600;
}

.agreement {
  margin-top: 20px;
}

.agreement-label {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}

.agreement-label input[type="checkbox"] {
  margin-top: 3px;
  accent-color: #FF6B9D;
}

.agreement-label .text {
  font-size: 12px;
  color: #999;
  line-height: 1.5;
}

.agreement-label .link {
  color: var(--primary-color);
  cursor: pointer;
}

.decoration {
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 0;
  pointer-events: none;
}

.circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.1);
}

.circle-1 { width: 200px; height: 200px; top: -50px; right: -50px; }
.circle-2 { width: 150px; height: 150px; bottom: 50px; left: -25px; }
.circle-3 { width: 100px; height: 100px; top: 40%; right: -40px; }
</style>
