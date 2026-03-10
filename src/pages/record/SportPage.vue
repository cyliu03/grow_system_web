<template>
  <div class="page-no-tabbar">
    <div class="nav-bar">
      <button class="back-btn" @click="$router.back()">‹</button>
      <span class="nav-title">记录运动</span>
    </div>
    <div class="page-container">
      <!-- 运动类型 -->
      <div class="card"><div class="card-title">运动类型</div>
        <div class="sport-types">
          <div v-for="sport in sportTypes" :key="sport.value" class="sport-item" :class="{ active: selectedSport === sport.value }" @click="selectSport(sport.value, sport.cpm)">
            <span class="icon">{{ sport.icon }}</span>
            <span class="name">{{ sport.label }}</span>
          </div>
        </div>
      </div>

      <!-- 时长 -->
      <div class="card"><div class="card-title">运动时长 (分钟)</div>
        <input v-model="duration" type="number" placeholder="请输入时长" class="dur-input" />
        <div class="quick-dur">
          <button v-for="v in [15,30,45,60]" :key="v" class="qbtn" @click="duration = String(v)">{{ v }}分钟</button>
        </div>
      </div>

      <!-- 消耗 -->
      <div class="card"><div class="card-title">消耗卡路里</div>
        <div class="cal-display">
          <span class="cal-value">{{ totalCalories }}</span>
          <span class="cal-unit">kcal</span>
        </div>
      </div>

      <!-- 备注 -->
      <div class="card"><div class="card-title">备注</div>
        <textarea v-model="note" placeholder="记录运动感受或其他..." maxlength="200"></textarea>
      </div>
    </div>

    <div class="bottom-bar">
      <button class="submit-btn" :disabled="!canSubmit" @click="submit">保存记录</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useRecordStore, type SportRecord } from '@/store/record'
import { getToday } from '@/utils/date'
import { showToast, showLoading, hideLoading } from '@/utils/toast'

const router = useRouter()
const recordStore = useRecordStore()

const selectedSport = ref('running')
const cpm = ref(10) // calories per minute
const duration = ref('')
const note = ref('')

const sportTypes = [
  { label: '跑步', value: 'running', icon: '🏃', cpm: 10 },
  { label: '走路', value: 'walking', icon: '🚶', cpm: 4 },
  { label: '骑行', value: 'cycling', icon: '🚴', cpm: 8 },
  { label: '游泳', value: 'swimming', icon: '🏊', cpm: 11 },
  { label: '跳绳', value: 'jumping', icon: '⏱️', cpm: 12 },
  { label: '瑜伽', value: 'yoga', icon: '🧘', cpm: 4 },
  { label: '健身', value: 'fitness', icon: '💪', cpm: 7 },
  { label: '篮球', value: 'basketball', icon: '🏀', cpm: 9 },
  { label: '足球', value: 'football', icon: '⚽', cpm: 10 },
  { label: '其他', value: 'other', icon: '🎯', cpm: 5 }
]

const totalCalories = computed(() => (!duration.value || !cpm.value) ? 0 : Number(duration.value) * cpm.value)
const canSubmit = computed(() => selectedSport.value && duration.value && Number(duration.value) > 0)

const selectSport = (value: string, calories: number) => { selectedSport.value = value; cpm.value = calories }

const submit = async () => {
  if (!canSubmit.value) return
  try {
    showLoading({ title: '保存中...' })
    await new Promise(r => setTimeout(r, 500))
    const newRecord: SportRecord = {
      _id: Date.now().toString(), userId: '', sportType: selectedSport.value,
      duration: Number(duration.value), calories: totalCalories.value, note: note.value,
      recordDate: getToday(), createTime: new Date().toISOString()
    }
    recordStore.addSportRecord(newRecord)
    hideLoading()
    showToast({ title: '记录成功！', icon: 'success' })
    setTimeout(() => router.back(), 1500)
  } catch { hideLoading(); showToast({ title: '保存失败', icon: 'none' }) }
}
</script>

<style scoped>
.page-container { padding: 10px; padding-bottom: 70px; }
.card { background: #fff; border-radius: 12px; padding: 16px; margin-bottom: 10px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.card-title { font-size: 16px; font-weight: 600; color: #333; margin-bottom: 12px; }

.sport-types { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
.sport-item { display: flex; flex-direction: column; align-items: center; padding: 10px 4px; background: #f8f8f8; border-radius: 8px; border: 1px solid transparent; cursor: pointer; }
.sport-item.active { background: rgba(255,107,157,0.1); border-color: var(--primary-color); }
.sport-item .icon { font-size: 20px; margin-bottom: 4px; }
.sport-item .name { font-size: 11px; color: #666; }

.dur-input { width: 100%; height: 44px; padding: 0 12px; background: #f8f8f8; border-radius: 8px; font-size: 18px; font-weight: 600; text-align: center; }

.quick-dur { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-top: 12px; }
.qbtn { height: 36px; background: #f8f8f8; border: 1px solid #e5e5e5; border-radius: 6px; font-size: 13px; color: #666; }
.qbtn:active { background: var(--primary-color); color: #fff; border-color: var(--primary-color); }

.cal-display { display: flex; align-items: baseline; justify-content: center; margin: 20px 0; }
.cal-value { font-size: 40px; font-weight: 700; color: var(--success-color); }
.cal-unit { font-size: 16px; color: #999; margin-left: 4px; }

textarea { width: 100%; min-height: 100px; padding: 12px; background: #f8f8f8; border-radius: 8px; font-size: 14px; color: #333; line-height: 1.6; }

.bottom-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; padding: 10px 16px; background: #fff; box-shadow: 0 -2px 8px rgba(0,0,0,0.05); }
.submit-btn { width: 100%; height: 48px; background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%); border-radius: 24px; color: #fff; font-size: 16px; font-weight: 600; }
</style>
