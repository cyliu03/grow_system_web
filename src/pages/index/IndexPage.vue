<template>
  <div class="index-page">
    <!-- 顶部用户卡片 -->
    <div class="user-card">
      <div class="user-info" @click="$router.push('/profile')">
        <div class="avatar-wrap">
          <img class="avatar" :src="userStore.userInfo?.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
        </div>
        <div class="info">
          <div class="nickname">{{ userStore.userInfo?.nickname || '未登录' }}</div>
          <div class="stats">
            <span class="stat-item">连续打卡 {{ userStore.userInfo?.continuousDays || 0 }} 天</span>
          </div>
        </div>
      </div>
      <div class="weight-display">
        <div class="current-weight">
          <span class="weight-value">{{ userStore.userInfo?.currentWeight || '--' }}</span>
          <span class="unit">kg</span>
        </div>
        <div class="target-info">
          <span>目标: {{ userStore.userInfo?.targetWeight || '--' }}kg</span>
          <span class="to-lose">还需减 {{ userStore.weightToLose }}kg</span>
        </div>
      </div>
    </div>

    <!-- BMI显示 -->
    <div class="bmi-card card">
      <div class="card-header">
        <span class="title">BMI指数</span>
        <span class="value" :style="{ color: bmiInfo.color }">{{ bmiInfo.bmi || '--' }}</span>
      </div>
      <div class="bmi-category" :style="{ color: bmiInfo.color }">{{ bmiInfo.category }}</div>
      <div class="bmi-advice">{{ bmiInfo.advice }}</div>
    </div>

    <!-- 今日打卡 -->
    <div class="checkin-card card">
      <div class="card-title">今日打卡</div>
      <div class="checkin-actions">
        <div class="action-item" @click="$router.push('/record/weight')">
          <div class="icon-box" :class="{ checked: hasWeightRecord }">
            <span class="icon">⚖️</span>
          </div>
          <span class="label">体重</span>
        </div>
        <div class="action-item" @click="$router.push('/record/diet')">
          <div class="icon-box" :class="{ checked: hasDietRecord }">
            <span class="icon">🍽️</span>
          </div>
          <span class="label">饮食</span>
        </div>
        <div class="action-item" @click="$router.push('/record/sport')">
          <div class="icon-box" :class="{ checked: hasSportRecord }">
            <span class="icon">🏃</span>
          </div>
          <span class="label">运动</span>
        </div>
      </div>
    </div>

    <!-- 今日数据 -->
    <div class="today-stats card">
      <div class="card-title">今日数据</div>
      <div class="stats-grid">
        <div class="stat-item">
          <span class="label">摄入</span>
          <span class="value text-primary">{{ recordStore.todayCaloriesIn }}</span>
          <span class="unit">kcal</span>
        </div>
        <div class="stat-item">
          <span class="label">消耗</span>
          <span class="value text-success">{{ recordStore.todayCaloriesOut }}</span>
          <span class="unit">kcal</span>
        </div>
        <div class="stat-item">
          <span class="label">净摄入</span>
          <span class="value" :class="netCalories > 0 ? 'text-warning' : 'text-success'">
            {{ Math.abs(netCalories) }}
          </span>
          <span class="unit">kcal</span>
        </div>
      </div>
    </div>

    <!-- 日历打卡 -->
    <div class="calendar-card card">
      <div class="card-header">
        <span class="title">打卡日历</span>
        <span class="month">{{ currentYear }}年{{ currentMonth }}月</span>
      </div>
      <div class="calendar-weekdays">
        <span v-for="day in weekdays" :key="day" class="weekday">{{ day }}</span>
      </div>
      <div class="calendar-days">
        <div
          v-for="(day, index) in calendarDays"
          :key="index"
          class="day-item"
          :class="{
            'other-month': !day.isCurrentMonth,
            'today': day.isToday,
            'checked': day.isChecked
          }"
        >
          <span class="day-number">{{ day.day }}</span>
          <span v-if="day.isChecked" class="check-mark">✓</span>
        </div>
      </div>
    </div>

    <!-- 成就展示 -->
    <div class="achievements-card card">
      <div class="card-title">我的成就</div>
      <div class="achievements-scroll">
        <div class="achievement-list">
          <div
            v-for="achievement in achievements"
            :key="achievement.id"
            class="achievement-item"
            :class="{ unlocked: achievement.unlocked }"
          >
            <span class="achievement-icon">{{ achievement.icon }}</span>
            <span class="achievement-name">{{ achievement.name }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { useRecordStore } from '@/store/record'
import { getBMICategory } from '@/utils/bmi'
import { getMonthCalendar, getToday } from '@/utils/date'

const userStore = useUserStore()
const recordStore = useRecordStore()

const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth() + 1)
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const bmiInfo = computed(() => {
  if (!userStore.bmi) {
    return { bmi: '--', category: '--', color: '#999', advice: '请完善个人信息' }
  }
  return getBMICategory(userStore.bmi)
})

const hasWeightRecord = ref(false)
const hasDietRecord = ref(false)
const hasSportRecord = ref(false)

const netCalories = computed(() => {
  return recordStore.todayCaloriesIn - recordStore.todayCaloriesOut
})

const calendarDays = computed(() => {
  const calendar = getMonthCalendar(currentYear.value, currentMonth.value)
  return calendar.map(day => ({
    ...day,
    isChecked: recordStore.hasCheckedIn(day.date)
  }))
})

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
  loadTodayRecords()
  checkAchievements()
})

const loadTodayRecords = () => {
  const today = getToday()
  hasWeightRecord.value = recordStore.weightRecords.some(r => r.recordDate === today)
  hasDietRecord.value = recordStore.dietRecords.some(r => r.recordDate === today)
  hasSportRecord.value = recordStore.sportRecords.some(r => r.recordDate === today)
}

const checkAchievements = () => {
  if (!userStore.userInfo) return
  const days = userStore.userInfo.continuousDays
  achievements.value.forEach(a => {
    if (a.id === 'checkin_7' && days >= 7) a.unlocked = true
    if (a.id === 'checkin_30' && days >= 30) a.unlocked = true
    if (a.id === 'checkin_100' && days >= 100) a.unlocked = true
  })
}
</script>

<style scoped>
.index-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #FF6B9D 0%, #FF8FB3 100%);
  padding-bottom: 70px;
}

.user-card {
  margin: 10px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 12px;
  box-shadow: 0 4px 16px rgba(255, 107, 157, 0.2);
}

.user-info {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
  cursor: pointer;
}

.avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  margin-right: 12px;
  object-fit: cover;
}

.info { flex: 1; }

.nickname {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.stats { font-size: 13px; color: #999; }

.weight-display {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.current-weight {
  display: flex;
  align-items: baseline;
}

.weight-value {
  font-size: 36px;
  font-weight: 700;
  color: var(--primary-color);
  line-height: 1;
}

.unit { font-size: 14px; color: #999; margin-left: 4px; }

.target-info {
  text-align: right;
  font-size: 13px;
  color: #666;
}

.to-lose {
  display: block;
  color: var(--primary-color);
  font-weight: 600;
  margin-top: 2px;
}

.bmi-card { margin: 10px; padding: 16px; }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.card-header .title { font-size: 16px; font-weight: 600; color: #333; }
.card-header .value { font-size: 28px; font-weight: 700; }
.bmi-category { font-size: 18px; font-weight: 600; margin-bottom: 6px; }
.bmi-advice { font-size: 13px; color: #999; line-height: 1.5; }

.checkin-card { margin: 10px; padding: 16px; }

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.checkin-actions {
  display: flex;
  justify-content: space-around;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
}

.icon-box {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 6px;
  transition: all 0.3s;
}

.icon-box.checked {
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%);
}

.icon { font-size: 24px; }
.label { font-size: 13px; color: #666; }

.today-stats { margin: 10px; padding: 16px; }

.stats-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 10px;
}

.stat-item .label {
  display: block;
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.stat-item .value { font-size: 20px; font-weight: 700; }
.stat-item .unit { font-size: 11px; color: #999; }

.calendar-card { margin: 10px; padding: 16px; }
.calendar-card .month { font-size: 14px; color: #666; }

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  margin-bottom: 10px;
}

.weekday { font-size: 12px; color: #999; padding: 5px 0; }

.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.day-item {
  aspect-ratio: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  position: relative;
}

.day-item.other-month { opacity: 0.3; }
.day-item.today { background: var(--primary-color); }
.day-item.today .day-number { color: #fff; }
.day-item.checked:not(.today) { background: rgba(255, 107, 157, 0.1); }
.day-number { font-size: 13px; color: #333; }

.check-mark {
  position: absolute;
  bottom: 2px;
  font-size: 9px;
  color: var(--primary-color);
}

.achievements-card { margin: 10px; padding: 16px; }

.achievements-scroll {
  overflow-x: auto;
  white-space: nowrap;
  -webkit-overflow-scrolling: touch;
}

.achievement-list {
  display: inline-flex;
  gap: 10px;
}

.achievement-item {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  min-width: 72px;
  background: #f5f5f5;
  border-radius: 10px;
  opacity: 0.5;
}

.achievement-item.unlocked {
  opacity: 1;
  background: linear-gradient(135deg, #FFB3D1 0%, #FFD4E5 100%);
}

.achievement-icon { font-size: 24px; margin-bottom: 4px; }
.achievement-name { font-size: 12px; color: #666; white-space: nowrap; }

.card {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}
</style>
