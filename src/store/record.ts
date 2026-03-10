/**
 * 记录状态管理 - Web版
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getToday, calculateContinuousDays } from '@/utils/date'

export interface WeightRecord {
    _id: string
    userId: string
    weight: number
    bmi: number
    note: string
    recordDate: string
    createTime: string
}

export interface DietRecord {
    _id: string
    userId: string
    mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack'
    foodName: string
    calories: number
    images: string[]
    recordDate: string
    createTime: string
}

export interface SportRecord {
    _id: string
    userId: string
    sportType: string
    duration: number
    calories: number
    note: string
    recordDate: string
    createTime: string
}

function saveToStorage(key: string, data: any) {
    localStorage.setItem(key, JSON.stringify(data))
}

function loadFromStorage<T>(key: string, fallback: T): T {
    const saved = localStorage.getItem(key)
    if (saved) {
        try { return JSON.parse(saved) } catch { /* ignore */ }
    }
    return fallback
}

export const useRecordStore = defineStore('record', () => {
    const weightRecords = ref<WeightRecord[]>(loadFromStorage('weightRecords', []))
    const dietRecords = ref<DietRecord[]>(loadFromStorage('dietRecords', []))
    const sportRecords = ref<SportRecord[]>(loadFromStorage('sportRecords', []))
    const checkinDates = ref<string[]>(loadFromStorage('checkinDates', []))

    function addWeightRecord(record: WeightRecord) {
        weightRecords.value.unshift(record)
        saveToStorage('weightRecords', weightRecords.value)
    }

    function addDietRecord(record: DietRecord) {
        dietRecords.value.unshift(record)
        saveToStorage('dietRecords', dietRecords.value)
    }

    function addSportRecord(record: SportRecord) {
        sportRecords.value.unshift(record)
        saveToStorage('sportRecords', sportRecords.value)
    }

    function addCheckinDate(date: string) {
        if (!checkinDates.value.includes(date)) {
            checkinDates.value.push(date)
            saveToStorage('checkinDates', checkinDates.value)
        }
    }

    function hasCheckedIn(date: string): boolean {
        return checkinDates.value.includes(date)
    }

    const todayCaloriesIn = computed(() => {
        const today = getToday()
        return dietRecords.value.filter(r => r.recordDate === today).reduce((sum, r) => sum + r.calories, 0)
    })

    const todayCaloriesOut = computed(() => {
        const today = getToday()
        return sportRecords.value.filter(r => r.recordDate === today).reduce((sum, r) => sum + r.calories, 0)
    })

    const continuousDays = computed(() => calculateContinuousDays(checkinDates.value))

    return {
        weightRecords, dietRecords, sportRecords, checkinDates,
        todayCaloriesIn, todayCaloriesOut, continuousDays,
        addWeightRecord, addDietRecord, addSportRecord,
        addCheckinDate, hasCheckedIn
    }
})
