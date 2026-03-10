<template>
  <div class="page-no-tabbar">
    <div class="nav-bar">
      <button class="back-btn" @click="$router.back()">‹</button>
      <span class="nav-title">排行榜</span>
    </div>
    <div class="page-container">
      <!-- 排行榜类型 -->
      <div class="tabs card">
        <div v-for="tab in tabs" :key="tab.value" class="tab" :class="{ active: selectedTab === tab.value }" @click="selectTab(tab.value)">
          <span class="icon">{{ tab.icon }}</span>
          <span class="label">{{ tab.label }}</span>
        </div>
      </div>

      <!-- 自己的排名 -->
      <div class="my-rank card">
        <div class="rank-badge" :style="{ background: getRankColor(myRank) }">{{ myRank }}</div>
        <img class="avatar" :src="userStore.userInfo?.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
        <div class="info">
          <span class="name">{{ userStore.userInfo?.nickname || '我' }}</span>
          <span class="value">{{ myValue }}{{ unit }}</span>
        </div>
      </div>

      <!-- 排行榜列表 -->
      <div class="ranking-list">
        <div v-for="(item, index) in rankingList" :key="item._id" class="ranking-item card">
          <div class="rank-number">
            <span v-if="index < 3" class="medal">{{ ['🥇', '🥈', '🥉'][index] }}</span>
            <span v-else>{{ index + 1 }}</span>
          </div>
          <img class="avatar" :src="item.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
          <div class="user-info"><span class="name">{{ item.nickname }}</span></div>
          <div class="value-info">
            <span class="val">{{ item.value }}</span>
            <span class="unit">{{ unit }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const tabs = [
  { label: '减重榜', value: 'weight', icon: '⚖️' },
  { label: '打卡榜', value: 'checkin', icon: '✓' },
  { label: '运动榜', value: 'sport', icon: '🏃' }
]
const selectedTab = ref('weight')
const unit = computed(() => ({ weight: 'kg', checkin: '天', sport: '分钟' }[selectedTab.value] || ''))
const myRank = ref(999)
const myValue = ref<any>(0)
const rankingList = ref<any[]>([])

const mockData: any = {
  weight: [
    { _id: '1', nickname: '健身达人', avatar: '', value: 15.5 },
    { _id: '2', nickname: '减肥成功', avatar: '', value: 12.3 },
    { _id: '3', nickname: '运动健将', avatar: '', value: 10.8 },
    { _id: '4', nickname: '健康生活', avatar: '', value: 8.5 },
    { _id: '5', nickname: '坚持打卡', avatar: '', value: 7.2 }
  ],
  checkin: [
    { _id: '1', nickname: '打卡达人', avatar: '', value: 180 },
    { _id: '2', nickname: '坚持不懈', avatar: '', value: 150 },
    { _id: '3', nickname: '每日必到', avatar: '', value: 120 },
    { _id: '4', nickname: '自律生活', avatar: '', value: 90 },
    { _id: '5', nickname: '健康习惯', avatar: '', value: 60 }
  ],
  sport: [
    { _id: '1', nickname: '马拉松', avatar: '', value: 5000 },
    { _id: '2', nickname: '运动狂人', avatar: '', value: 4000 },
    { _id: '3', nickname: '健身教练', avatar: '', value: 3000 },
    { _id: '4', nickname: '跑步达人', avatar: '', value: 2000 },
    { _id: '5', nickname: '运动爱好者', avatar: '', value: 1500 }
  ]
}

const selectTab = (v: string) => { selectedTab.value = v; loadRanking() }
const getRankColor = (r: number) => r === 1 ? '#FFD700' : r === 2 ? '#C0C0C0' : r === 3 ? '#CD7F32' : '#999'

function loadRanking() {
  rankingList.value = mockData[selectedTab.value] || []
  if (selectedTab.value === 'weight') {
    myValue.value = ((userStore.userInfo?.initialWeight || 0) - (userStore.userInfo?.currentWeight || 0)).toFixed(1)
  } else if (selectedTab.value === 'checkin') {
    myValue.value = userStore.userInfo?.checkinDays || 0
  } else {
    myValue.value = 0
  }
  myRank.value = rankingList.value.length + 1
}

onMounted(() => { userStore.restoreFromStorage(); loadRanking() })
</script>

<style scoped>
.page-container { padding: 10px; }
.card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

.tabs { margin-bottom: 10px; padding: 6px; display: flex; gap: 6px; }
.tab { flex: 1; display: flex; flex-direction: column; align-items: center; padding: 12px; background: #f8f8f8; border-radius: 8px; cursor: pointer; }
.tab.active { background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%); }
.tab .icon { font-size: 20px; margin-bottom: 4px; }
.tab .label { font-size: 12px; color: #666; }
.tab.active .label { color: #fff; }

.my-rank { margin-bottom: 10px; padding: 14px; display: flex; align-items: center; background: linear-gradient(135deg, #FFB3D1 0%, #FFD4E5 100%); }
.rank-badge { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 700; color: #fff; margin-right: 12px; }
.my-rank .avatar { width: 42px; height: 42px; border-radius: 50%; margin-right: 12px; object-fit: cover; }
.my-rank .info { flex: 1; }
.my-rank .name { display: block; font-size: 14px; font-weight: 600; color: #333; margin-bottom: 4px; }
.my-rank .value { font-size: 17px; font-weight: 700; color: var(--primary-color); }

.ranking-item { margin-bottom: 10px; padding: 14px; display: flex; align-items: center; }
.rank-number { width: 32px; text-align: center; font-size: 14px; font-weight: 600; color: #999; margin-right: 12px; }
.rank-number .medal { font-size: 22px; }
.ranking-item .avatar { width: 38px; height: 38px; border-radius: 50%; margin-right: 12px; object-fit: cover; }
.user-info { flex: 1; }
.user-info .name { font-size: 14px; font-weight: 500; color: #333; }
.value-info { display: flex; align-items: baseline; }
.value-info .val { font-size: 20px; font-weight: 700; color: var(--primary-color); }
.value-info .unit { font-size: 12px; color: #999; margin-left: 2px; }
</style>
