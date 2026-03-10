<template>
  <div class="page-no-tabbar">
    <div class="nav-bar">
      <button class="back-btn" @click="$router.back()">‹</button>
      <span class="nav-title">记录饮食</span>
    </div>
    <div class="page-container">
      <!-- 餐食选择 -->
      <div class="card"><div class="card-title">选择餐次</div>
        <div class="meal-types">
          <div v-for="meal in mealTypes" :key="meal.value" class="meal-type-item" :class="{ active: selectedMeal === meal.value }" @click="selectedMeal = meal.value">
            <span class="icon">{{ meal.icon }}</span>
            <span class="name">{{ meal.label }}</span>
          </div>
        </div>
      </div>

      <!-- 食物名称 -->
      <div class="card"><div class="card-title">食物名称</div>
        <input v-model="foodName" placeholder="请输入食物名称" class="food-input" />
      </div>

      <!-- 卡路里 -->
      <div class="card"><div class="card-title">卡路里 (kcal)</div>
        <input v-model="calories" type="number" placeholder="请输入卡路里" class="cal-input" />
        <div class="quick-calories">
          <span class="qlabel">快捷选择:</span>
          <button v-for="v in [100,200,300,500,800]" :key="v" class="qbtn" @click="calories = String(v)">{{ v }}</button>
        </div>
      </div>

      <!-- 常见食物 -->
      <div class="card"><div class="card-title">常见食物</div>
        <div class="food-list">
          <div v-for="food in commonFoods" :key="food.name" class="food-item" @click="foodName = food.name; calories = String(food.calories)">
            <span class="food-name">{{ food.name }}</span>
            <span class="food-cal">{{ food.calories }}kcal</span>
          </div>
        </div>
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
import { useRecordStore, type DietRecord } from '@/store/record'
import { getToday } from '@/utils/date'
import { showToast, showLoading, hideLoading } from '@/utils/toast'

const router = useRouter()
const recordStore = useRecordStore()

const selectedMeal = ref<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast')
const foodName = ref('')
const calories = ref('')

const mealTypes = [
  { label: '早餐', value: 'breakfast', icon: '🌅' },
  { label: '午餐', value: 'lunch', icon: '☀️' },
  { label: '晚餐', value: 'dinner', icon: '🌙' },
  { label: '加餐', value: 'snack', icon: '🍪' }
]

const commonFoods = [
  { name: '米饭(1碗)', calories: 200 }, { name: '鸡蛋(1个)', calories: 70 },
  { name: '牛奶(1杯)', calories: 150 }, { name: '苹果(1个)', calories: 80 },
  { name: '香蕉(1根)', calories: 90 },  { name: '鸡胸肉(100g)', calories: 133 },
  { name: '沙拉', calories: 150 },      { name: '酸奶(1杯)', calories: 100 }
]

const canSubmit = computed(() => selectedMeal.value && foodName.value && calories.value)

const submit = async () => {
  if (!canSubmit.value) return
  try {
    showLoading({ title: '保存中...' })
    await new Promise(r => setTimeout(r, 500))
    const newRecord: DietRecord = {
      _id: Date.now().toString(), userId: '', mealType: selectedMeal.value,
      foodName: foodName.value, calories: Number(calories.value), images: [],
      recordDate: getToday(), createTime: new Date().toISOString()
    }
    recordStore.addDietRecord(newRecord)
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

.meal-types { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.meal-type-item { display: flex; flex-direction: column; align-items: center; padding: 12px; background: #f8f8f8; border-radius: 8px; border: 1px solid transparent; cursor: pointer; }
.meal-type-item.active { background: rgba(255,107,157,0.1); border-color: var(--primary-color); }
.meal-type-item .icon { font-size: 24px; margin-bottom: 4px; }
.meal-type-item .name { font-size: 12px; color: #666; }

.food-input, .cal-input { width: 100%; height: 44px; padding: 0 12px; background: #f8f8f8; border-radius: 8px; font-size: 15px; }
.cal-input { text-align: center; font-weight: 600; font-size: 18px; }

.quick-calories { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; }
.qlabel { font-size: 13px; color: #999; }
.qbtn { padding: 0 14px; height: 32px; background: #f8f8f8; border: 1px solid #e5e5e5; border-radius: 6px; font-size: 13px; color: #666; }
.qbtn:active { background: var(--primary-color); color: #fff; border-color: var(--primary-color); }

.food-list { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.food-item { display: flex; justify-content: space-between; align-items: center; padding: 12px; background: #f8f8f8; border-radius: 8px; cursor: pointer; }
.food-name { font-size: 14px; color: #333; }
.food-cal { font-size: 13px; color: var(--primary-color); font-weight: 600; }

.bottom-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; padding: 10px 16px; background: #fff; box-shadow: 0 -2px 8px rgba(0,0,0,0.05); }
.submit-btn { width: 100%; height: 48px; background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%); border-radius: 24px; color: #fff; font-size: 16px; font-weight: 600; }
</style>
