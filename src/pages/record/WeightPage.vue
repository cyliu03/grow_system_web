<template>
  <div class="page-no-tabbar">
    <div class="nav-bar">
      <button class="back-btn" @click="$router.back()">‹</button>
      <span class="nav-title">记录体重</span>
    </div>
    <div class="page-container">
      <!-- 体重输入 -->
      <div class="card input-card">
        <div class="card-title">记录体重</div>
        <div class="weight-input">
          <input v-model="weight" type="number" step="0.1" placeholder="请输入体重" class="weight-field" />
          <span class="unit">kg</span>
        </div>
        <div v-if="bmi > 0" class="bmi-display">
          <span class="label">BMI: </span>
          <span class="value" :style="{ color: bmiInfo.color }">{{ bmi }}</span>
          <span class="category" :style="{ color: bmiInfo.color }">({{ bmiInfo.category }})</span>
        </div>
      </div>

      <!-- 备注 -->
      <div class="card note-card">
        <div class="card-title">今日备注</div>
        <textarea v-model="note" placeholder="记录今天的心情、状态或其他想说的话..." maxlength="200"></textarea>
        <div class="char-count">{{ note.length }}/200</div>
      </div>

      <!-- 历史记录 -->
      <div class="card history-card">
        <div class="card-title">近期记录</div>
        <div class="history-list">
          <div v-for="record in recentRecords" :key="record._id" class="history-item">
            <div class="record-info">
              <span class="weight">{{ record.weight }}kg</span>
              <span class="date">{{ formatDate(record.recordDate) }}</span>
            </div>
            <div class="record-bmi" :style="{ color: getBMIColor(record.bmi) }">BMI: {{ record.bmi }}</div>
          </div>
          <div v-if="recentRecords.length === 0" class="empty">暂无记录，快去记录第一次体重吧~</div>
        </div>
      </div>

      <!-- 快捷记录 -->
      <div class="card quick-card">
        <div class="card-title">快捷记录</div>
        <div class="quick-buttons">
          <button v-for="v in quickValues" :key="v" class="quick-btn" @click="weight = String(v)">{{ v }}kg</button>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <div class="bottom-bar">
      <button class="submit-btn" :disabled="!canSubmit" @click="submit">
        {{ hasTodayRecord ? '更新记录' : '打卡记录' }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { useRecordStore, type WeightRecord } from '@/store/record'
import { calculateBMI, getBMICategory, type BMIResult } from '@/utils/bmi'
import { getToday, getRelativeTime } from '@/utils/date'
import { showToast, showLoading, hideLoading } from '@/utils/toast'

const router = useRouter()
const userStore = useUserStore()
const recordStore = useRecordStore()

const weight = ref('')
const note = ref('')
const recentRecords = ref<WeightRecord[]>([])

const quickValues = computed(() => {
  const current = userStore.userInfo?.currentWeight || 70
  return [current - 1, current - 0.5, current, current + 0.5, current + 1]
})

const bmi = computed(() => {
  if (!weight.value || !userStore.userInfo?.height) return 0
  return calculateBMI(userStore.userInfo.height, Number(weight.value))
})

const bmiInfo = computed((): BMIResult => {
  if (bmi.value === 0) return { bmi: 0, category: '', color: '#999', advice: '' }
  return getBMICategory(bmi.value)
})

const hasTodayRecord = computed(() => recordStore.weightRecords.some(r => r.recordDate === getToday()))
const canSubmit = computed(() => weight.value && !isNaN(Number(weight.value)) && Number(weight.value) > 0)

onMounted(() => {
  if (userStore.userInfo?.currentWeight) weight.value = String(userStore.userInfo.currentWeight)
  recentRecords.value = recordStore.weightRecords.slice(0, 10)
})

const formatDate = (date: string) => getRelativeTime(date)
const getBMIColor = (bmi: number) => bmi < 24 ? '#52C41A' : bmi < 28 ? '#FAAD14' : '#F5222D'

const submit = async () => {
  if (!canSubmit.value) return
  try {
    showLoading({ title: '保存中...' })
    await new Promise(resolve => setTimeout(resolve, 500))

    const newRecord: WeightRecord = {
      _id: Date.now().toString(),
      userId: userStore.userInfo?._id || '',
      weight: Number(weight.value),
      bmi: bmi.value,
      note: note.value,
      recordDate: getToday(),
      createTime: new Date().toISOString()
    }

    recordStore.addWeightRecord(newRecord)
    userStore.updateUserInfo({ currentWeight: Number(weight.value) })

    if (!hasTodayRecord.value) {
      recordStore.addCheckinDate(getToday())
      userStore.incrementCheckinDays()
    }

    hideLoading()
    showToast({ title: '记录成功！', icon: 'success' })
    setTimeout(() => router.back(), 1500)
  } catch {
    hideLoading()
    showToast({ title: '保存失败，请重试', icon: 'none' })
  }
}
</script>

<style scoped>
.page-container { padding: 10px; padding-bottom: 70px; }

.input-card { padding: 16px; }

.weight-input {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 20px 0;
}

.weight-field {
  flex: 1;
  font-size: 36px;
  font-weight: 700;
  color: #333;
  text-align: center;
  background: transparent;
}

.unit { font-size: 16px; color: #999; margin-left: 8px; }

.bmi-display {
  text-align: center;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 8px;
}

.bmi-display .label { font-size: 14px; color: #666; }
.bmi-display .value { font-size: 18px; font-weight: 600; }
.bmi-display .category { font-size: 14px; margin-left: 4px; }

.note-card { padding: 16px; }

.note-card textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 8px;
  font-size: 14px;
  color: #333;
  line-height: 1.6;
}

.char-count { text-align: right; font-size: 12px; color: #999; margin-top: 6px; }

.history-card { padding: 16px; }

.history-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f8f8;
  border-radius: 8px;
  margin-bottom: 8px;
}

.record-info .weight { display: block; font-size: 16px; font-weight: 600; color: #333; margin-bottom: 4px; }
.record-info .date { font-size: 12px; color: #999; }
.record-bmi { font-size: 14px; font-weight: 600; }
.empty { text-align: center; padding: 30px 0; color: #999; font-size: 14px; }

.quick-card { padding: 16px; }

.quick-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-btn {
  flex: 1;
  min-width: 70px;
  height: 36px;
  background: #f8f8f8;
  border: 1px solid #e5e5e5;
  border-radius: 8px;
  font-size: 14px;
  color: #666;
}

.quick-btn:active { background: var(--primary-color); color: #fff; border-color: var(--primary-color); }

.bottom-bar {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  padding: 10px 16px;
  background: #fff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.05);
}

.submit-btn {
  width: 100%;
  height: 48px;
  background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%);
  border-radius: 24px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.card {
  background: #fff;
  border-radius: 12px;
  margin-bottom: 10px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}
</style>
