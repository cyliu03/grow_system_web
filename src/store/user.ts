/**
 * 用户状态管理 - Web版
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import router from '@/router'

export interface UserInfo {
    _id: string
    openid: string
    nickname: string
    avatar: string
    height: number
    currentWeight: number
    targetWeight: number
    initialWeight: number
    birthday: string
    gender: 'male' | 'female'
    checkinDays: number
    continuousDays: number
    achievements: string[]
    createTime: string
}

export const useUserStore = defineStore('user', () => {
    const userInfo = ref<UserInfo | null>(null)
    const token = ref<string>('')
    const isLoggedIn = computed(() => !!token.value && !!userInfo.value)

    function setUserInfo(info: UserInfo) {
        userInfo.value = info
        localStorage.setItem('userInfo', JSON.stringify(info))
    }

    function setToken(newToken: string) {
        token.value = newToken
        localStorage.setItem('token', newToken)
    }

    function login(info: UserInfo, newToken: string) {
        setUserInfo(info)
        setToken(newToken)
    }

    function logout() {
        userInfo.value = null
        token.value = ''
        localStorage.removeItem('userInfo')
        localStorage.removeItem('token')
        router.push('/login')
    }

    function updateUserInfo(updates: Partial<UserInfo>) {
        if (userInfo.value) {
            userInfo.value = { ...userInfo.value, ...updates }
            localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        }
    }

    function incrementCheckinDays() {
        if (userInfo.value) {
            userInfo.value.checkinDays += 1
            userInfo.value.continuousDays += 1
            localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        }
    }

    function resetContinuousDays() {
        if (userInfo.value) {
            userInfo.value.continuousDays = 0
            localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        }
    }

    function addAchievement(achievement: string) {
        if (userInfo.value && !userInfo.value.achievements.includes(achievement)) {
            userInfo.value.achievements.push(achievement)
            localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
        }
    }

    function restoreFromStorage() {
        const savedToken = localStorage.getItem('token')
        const savedUserInfo = localStorage.getItem('userInfo')

        if (savedToken) token.value = savedToken
        if (savedUserInfo) {
            try {
                userInfo.value = JSON.parse(savedUserInfo)
            } catch (e) {
                // ignore
            }
        }
    }

    const bmi = computed(() => {
        if (!userInfo.value || !userInfo.value.height || !userInfo.value.currentWeight) return 0
        const heightInMeters = userInfo.value.height / 100
        return Number((userInfo.value.currentWeight / (heightInMeters * heightInMeters)).toFixed(1))
    })

    const weightToLose = computed(() => {
        if (!userInfo.value || !userInfo.value.currentWeight || !userInfo.value.targetWeight) return 0
        return Math.max(0, Number((userInfo.value.currentWeight - userInfo.value.targetWeight).toFixed(1)))
    })

    const goalProgress = computed(() => {
        if (!userInfo.value || !userInfo.value.initialWeight || !userInfo.value.currentWeight || !userInfo.value.targetWeight) return 0
        const totalToLose = userInfo.value.initialWeight - userInfo.value.targetWeight
        const currentLost = userInfo.value.initialWeight - userInfo.value.currentWeight
        if (totalToLose <= 0) return 100
        return Number(Math.min(Math.max((currentLost / totalToLose) * 100, 0), 100).toFixed(1))
    })

    return {
        userInfo, token, isLoggedIn, bmi, weightToLose, goalProgress,
        setUserInfo, setToken, login, logout, updateUserInfo,
        incrementCheckinDays, resetContinuousDays, addAchievement, restoreFromStorage
    }
})
