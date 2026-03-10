<template>
  <div class="page">
    <div class="page-container">
      <!-- 时间选择 -->
      <div class="time-selector card">
        <div v-for="tab in timeTabs" :key="tab.value" class="time-tab" :class="{ active: selectedTime === tab.value }" @click="selectTime(tab.value)">
          {{ tab.label }}
        </div>
      </div>

      <!-- 体重趋势图 -->
      <div class="chart-card card">
        <div class="card-title">体重趋势</div>
        <div class="chart-container">
          <canvas ref="chartCanvas"></canvas>
          <div v-if="!hasData" class="empty-chart">暂无数据</div>
        </div>
      </div>

      <!-- 数据统计 -->
      <div class="stats-cards">
        <div class="stat-card card"><span class="icon">📉</span><div class="stat-info"><span class="label">当前体重</span><span class="value">{{ currentWeight }}kg</span></div></div>
        <div class="stat-card card"><span class="icon">💪</span><div class="stat-info"><span class="label">已减重量</span><span class="value primary">{{ lostWeight }}kg</span></div></div>
        <div class="stat-card card"><span class="icon">🎯</span><div class="stat-info"><span class="label">距离目标</span><span class="value">{{ toLoseWeight }}kg</span></div></div>
        <div class="stat-card card"><span class="icon">📊</span><div class="stat-info"><span class="label">平均BMI</span><span class="value">{{ avgBMI }}</span></div></div>
      </div>

      <!-- 打卡统计 -->
      <div class="checkin-stats card">
        <div class="card-title">打卡统计</div>
        <div class="stats-grid">
          <div class="sitem"><span class="value">{{ totalCheckinDays }}</span><span class="label">总打卡天数</span></div>
          <div class="sitem"><span class="value">{{ continuousDays }}</span><span class="label">连续打卡</span></div>
          <div class="sitem"><span class="value">{{ checkinRate }}%</span><span class="label">打卡率</span></div>
        </div>
      </div>

      <!-- 活动统计 -->
      <div class="activity-stats card">
        <div class="card-title">活动统计</div>
        <div class="activity-list">
          <div class="activity-item"><div class="ah"><span>🍽️</span><span>饮食记录</span></div><div class="ad"><span class="value">{{ totalDietRecords }}</span><span class="unit">次</span></div></div>
          <div class="activity-item"><div class="ah"><span>🏃</span><span>运动记录</span></div><div class="ad"><span class="value">{{ totalSportRecords }}</span><span class="unit">次</span></div></div>
          <div class="activity-item"><div class="ah"><span>⏱️</span><span>总运动时长</span></div><div class="ad"><span class="value">{{ totalSportDuration }}</span><span class="unit">分钟</span></div></div>
          <div class="activity-item"><div class="ah"><span>🔥</span><span>总消耗卡路里</span></div><div class="ad"><span class="value">{{ totalCaloriesBurned }}</span><span class="unit">kcal</span></div></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { Chart, registerables } from 'chart.js'
import { useUserStore } from '@/store/user'
import { useRecordStore } from '@/store/record'
import { getThisWeek, getThisMonth, getDateRange } from '@/utils/date'

Chart.register(...registerables)

const userStore = useUserStore()
const recordStore = useRecordStore()

const chartCanvas = ref<HTMLCanvasElement | null>(null)
let chartInstance: Chart | null = null

const timeTabs = [
  { label: '本周', value: 'week' },
  { label: '本月', value: 'month' },
  { label: '全部', value: 'all' }
]
const selectedTime = ref('week')
const hasData = ref(false)

const currentWeight = computed(() => userStore.userInfo?.currentWeight?.toFixed(1) || '--')
const lostWeight = computed(() => {
  const i = userStore.userInfo?.initialWeight || 0
  const c = userStore.userInfo?.currentWeight || 0
  return Math.max(0, Number((i - c).toFixed(1)))
})
const toLoseWeight = computed(() => {
  const c = userStore.userInfo?.currentWeight || 0
  const t = userStore.userInfo?.targetWeight || 0
  return Math.max(0, Number((c - t).toFixed(1)))
})
const avgBMI = computed(() => {
  if (recordStore.weightRecords.length === 0) return '--'
  const total = recordStore.weightRecords.reduce((sum, r) => sum + r.bmi, 0)
  return (total / recordStore.weightRecords.length).toFixed(1)
})
const totalCheckinDays = computed(() => userStore.userInfo?.checkinDays || 0)
const continuousDays = computed(() => userStore.userInfo?.continuousDays || 0)
const checkinRate = computed(() => {
  const total = recordStore.weightRecords.length
  if (total === 0) return 0
  const days = selectedTime.value === 'week' ? 7 : selectedTime.value === 'month' ? 30 : total
  return Math.min(100, Math.round((total / days) * 100))
})
const totalDietRecords = computed(() => recordStore.dietRecords.length)
const totalSportRecords = computed(() => recordStore.sportRecords.length)
const totalSportDuration = computed(() => recordStore.sportRecords.reduce((s, r) => s + r.duration, 0))
const totalCaloriesBurned = computed(() => recordStore.sportRecords.reduce((s, r) => s + r.calories, 0))

const selectTime = (v: string) => { selectedTime.value = v; buildChart() }

function buildChart() {
  let dateRange: string[] = []
  if (selectedTime.value === 'week') {
    const w = getThisWeek(); dateRange = getDateRange(w.start, w.end)
  } else if (selectedTime.value === 'month') {
    const m = getThisMonth(); dateRange = getDateRange(m.start, m.end)
  } else {
    if (recordStore.weightRecords.length > 0) {
      const dates = recordStore.weightRecords.map(r => r.recordDate).sort()
      if (dates.length > 0) dateRange = getDateRange(dates[0], dates[dates.length - 1])
    }
  }

  const weights = dateRange.map(d => {
    const r = recordStore.weightRecords.find(r => r.recordDate === d)
    return r ? r.weight : null
  })

  hasData.value = weights.some(w => w !== null)

  if (chartInstance) chartInstance.destroy()
  if (!chartCanvas.value) return

  chartInstance = new Chart(chartCanvas.value, {
    type: 'line',
    data: {
      labels: dateRange.map(d => d.slice(5)),
      datasets: [{
        data: weights as (number|null)[],
        borderColor: '#FF6B9D',
        backgroundColor: 'rgba(255,107,157,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 3,
        pointBackgroundColor: '#FF6B9D',
        spanGaps: true
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 10 }, maxRotation: 0 } },
        y: { grid: { color: 'rgba(0,0,0,0.05)' }, ticks: { font: { size: 10 } } }
      }
    }
  })
}

onMounted(() => {
  userStore.restoreFromStorage()
  nextTick(() => buildChart())
})

watch(() => recordStore.weightRecords.length, () => { nextTick(() => buildChart()) })
</script>

<style scoped>
.page { padding-bottom: 70px; }
.page-container { padding: 10px; }
.card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.card-title { font-size: 16px; font-weight: 600; color: #333; margin-bottom: 12px; }

.time-selector { margin-bottom: 10px; padding: 6px; display: flex; gap: 6px; }
.time-tab { flex: 1; height: 34px; line-height: 34px; text-align: center; background: #f8f8f8; border-radius: 6px; font-size: 13px; color: #666; cursor: pointer; }
.time-tab.active { background: var(--primary-color); color: #fff; }

.chart-card { margin-bottom: 10px; padding: 16px; }
.chart-container { height: 200px; position: relative; }
.empty-chart { position: absolute; top: 0; left: 0; right: 0; bottom: 0; display: flex; align-items: center; justify-content: center; color: #999; }

.stats-cards { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 10px; }
.stat-card { padding: 14px; display: flex; align-items: center; }
.stat-card .icon { font-size: 24px; margin-right: 10px; }
.stat-info { flex: 1; }
.stat-info .label { display: block; font-size: 12px; color: #999; margin-bottom: 4px; }
.stat-info .value { display: block; font-size: 17px; font-weight: 600; color: #333; }
.stat-info .value.primary { color: var(--primary-color); }

.checkin-stats { margin-bottom: 10px; padding: 16px; }
.stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.sitem { text-align: center; padding: 16px 10px; background: #f8f8f8; border-radius: 8px; }
.sitem .value { display: block; font-size: 22px; font-weight: 700; color: var(--primary-color); margin-bottom: 6px; }
.sitem .label { font-size: 12px; color: #999; }

.activity-stats { margin-bottom: 10px; padding: 16px; }
.activity-list { margin-top: 10px; }
.activity-item { display: flex; justify-content: space-between; align-items: center; padding: 14px; background: #f8f8f8; border-radius: 8px; margin-bottom: 8px; }
.ah { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #333; }
.ah span:first-child { font-size: 20px; }
.ad { display: flex; align-items: baseline; }
.ad .value { font-size: 20px; font-weight: 600; color: var(--primary-color); }
.ad .unit { font-size: 12px; color: #999; margin-left: 2px; }
</style>
