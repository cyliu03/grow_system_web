<template>
  <div class="profile-page">
    <!-- 用户信息头部 -->
    <div class="user-header">
      <div class="user-info">
        <img class="avatar" :src="userStore.userInfo?.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
        <div class="info">
          <div class="nickname">{{ userStore.userInfo?.nickname || '未登录' }}</div>
          <div class="stats">已打卡 {{ userStore.userInfo?.checkinDays || 0 }} 天</div>
        </div>
      </div>
    </div>

    <!-- 身体数据 -->
    <div class="card body-data">
      <div class="card-title">身体数据</div>
      <div class="data-grid">
        <div class="data-item"><span class="label">身高</span><span class="value">{{ userStore.userInfo?.height || '--' }}</span><span class="unit">cm</span></div>
        <div class="data-item"><span class="label">当前体重</span><span class="value">{{ userStore.userInfo?.currentWeight || '--' }}</span><span class="unit">kg</span></div>
        <div class="data-item"><span class="label">目标体重</span><span class="value">{{ userStore.userInfo?.targetWeight || '--' }}</span><span class="unit">kg</span></div>
        <div class="data-item"><span class="label">BMI</span><span class="value primary">{{ userStore.bmi || '--' }}</span></div>
      </div>
    </div>

    <!-- 目标进度 -->
    <div class="card goal-section">
      <div class="card-title">目标进度</div>
      <div class="progress-header">
        <span class="label">已完成</span>
        <span class="percent">{{ userStore.goalProgress }}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" :style="{ width: userStore.goalProgress + '%' }"></div>
      </div>
      <div class="progress-info">
        <span>已减 {{ ((userStore.userInfo?.initialWeight || 0) - (userStore.userInfo?.currentWeight || 0)).toFixed(1) }}kg</span>
        <span>目标 {{ ((userStore.userInfo?.initialWeight || 0) - (userStore.userInfo?.targetWeight || 0)).toFixed(1) }}kg</span>
      </div>
    </div>

    <!-- 成就 -->
    <div class="card achievement-section">
      <div class="card-title">我的成就</div>
      <div class="achievement-grid">
        <div v-for="a in achievements" :key="a.id" class="ach-item" :class="{ unlocked: a.unlocked }">
          <span class="icon">{{ a.icon }}</span>
          <span class="name">{{ a.name }}</span>
          <span v-if="!a.unlocked" class="lock">🔒</span>
        </div>
      </div>
    </div>

    <!-- 菜单 -->
    <div class="menu-list">
      <div class="menu-item" @click="$router.push('/statistics')"><div class="menu-left"><span>📊</span><span>数据统计</span></div><span class="arrow">›</span></div>
      <div class="menu-item" @click="$router.push('/social/ranking')"><div class="menu-left"><span>🏆</span><span>排行榜</span></div><span class="arrow">›</span></div>
      <div class="menu-item" @click="showAbout"><div class="menu-left"><span>⚙️</span><span>设置</span></div><span class="arrow">›</span></div>
    </div>

    <!-- 退出 -->
    <div class="logout-section">
      <button class="logout-btn" @click="doLogout">退出登录</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { showModal } from '@/utils/toast'

const userStore = useUserStore()

const achievements = ref([
  { id: 'checkin_7', name: '初出茅庐', icon: '🌱', unlocked: false },
  { id: 'checkin_30', name: '坚持不懈', icon: '💪', unlocked: false },
  { id: 'checkin_100', name: '百日筑基', icon: '🏆', unlocked: false },
  { id: 'weight_5', name: '小试牛刀', icon: '⭐', unlocked: false },
  { id: 'weight_10', name: '崭露头角', icon: '🌟', unlocked: false },
  { id: 'goal', name: '达成目标', icon: '👑', unlocked: false }
])

onMounted(() => {
  userStore.restoreFromStorage()
  updateAchievements()
})

function updateAchievements() {
  if (!userStore.userInfo) return
  const days = userStore.userInfo.continuousDays
  const lost = (userStore.userInfo.initialWeight || 0) - (userStore.userInfo.currentWeight || 0)
  const goal = userStore.goalProgress >= 100
  achievements.value.forEach(a => {
    if (a.id === 'checkin_7') a.unlocked = days >= 7
    if (a.id === 'checkin_30') a.unlocked = days >= 30
    if (a.id === 'checkin_100') a.unlocked = days >= 100
    if (a.id === 'weight_5') a.unlocked = lost >= 5
    if (a.id === 'weight_10') a.unlocked = lost >= 10
    if (a.id === 'goal') a.unlocked = goal
  })
}

function showAbout() {
  showModal({ title: '关于我们', content: '减肥打卡中心 v1.0.0\n科学减肥，健康生活', showCancel: false })
}

function doLogout() {
  showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => { if (res.confirm) userStore.logout() }
  })
}
</script>

<style scoped>
.profile-page { min-height: 100vh; background: #f5f5f5; padding-bottom: 80px; }

.user-header {
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%);
  padding: 30px 16px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.user-info { display: flex; align-items: center; }
.avatar { width: 60px; height: 60px; border-radius: 50%; border: 2px solid rgba(255,255,255,0.3); margin-right: 14px; object-fit: cover; }
.info { color: #fff; }
.nickname { font-size: 18px; font-weight: 600; margin-bottom: 4px; }
.stats { font-size: 13px; opacity: 0.9; }

.card { background: #fff; border-radius: 12px; margin: 10px; padding: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.card-title { font-size: 16px; font-weight: 600; color: #333; margin-bottom: 12px; }

.data-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.data-item { display: flex; flex-direction: column; align-items: center; padding: 16px; background: #f8f8f8; border-radius: 10px; }
.data-item .label { font-size: 12px; color: #999; margin-bottom: 6px; }
.data-item .value { font-size: 22px; font-weight: 700; color: #333; margin-bottom: 2px; }
.data-item .value.primary { color: var(--primary-color); }
.data-item .unit { font-size: 12px; color: #999; }

.progress-header { display: flex; justify-content: space-between; margin-bottom: 8px; }
.progress-header .label { font-size: 13px; color: #666; }
.progress-header .percent { font-size: 17px; font-weight: 700; color: var(--primary-color); }
.progress-bar { height: 8px; background: #f0f0f0; border-radius: 4px; overflow: hidden; margin-bottom: 6px; }
.progress-fill { height: 100%; background: linear-gradient(90deg, #FF6B9D, #FF8FB3); border-radius: 4px; transition: width 0.3s; }
.progress-info { display: flex; justify-content: space-between; font-size: 12px; color: #999; }

.achievement-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.ach-item { position: relative; display: flex; flex-direction: column; align-items: center; padding: 16px 10px; background: #f8f8f8; border-radius: 10px; opacity: 0.5; }
.ach-item.unlocked { opacity: 1; background: linear-gradient(135deg, #FFB3D1, #FFD4E5); }
.ach-item .icon { font-size: 24px; margin-bottom: 6px; }
.ach-item .name { font-size: 12px; color: #666; text-align: center; }
.ach-item .lock { position: absolute; top: 4px; right: 4px; font-size: 10px; }

.menu-list { margin: 10px; background: #fff; border-radius: 10px; overflow: hidden; }
.menu-item { display: flex; justify-content: space-between; align-items: center; padding: 16px; border-bottom: 1px solid #f0f0f0; cursor: pointer; }
.menu-item:last-child { border-bottom: none; }
.menu-left { display: flex; align-items: center; gap: 10px; font-size: 14px; color: #333; }
.menu-left span:first-child { font-size: 20px; }
.arrow { font-size: 22px; color: #ccc; }

.logout-section { padding: 20px 16px; }
.logout-btn { width: 100%; height: 48px; background: #fff; border: 1px solid #e5e5e5; border-radius: 24px; color: #666; font-size: 16px; }
</style>
