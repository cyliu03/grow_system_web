<template>
  <div class="page">
    <div class="page-container">
      <!-- 搜索栏 + 子导航 -->
      <div class="sub-nav card">
        <input v-model="searchKeyword" placeholder="搜索好友" class="search-input" />
        <div class="nav-links">
          <span class="nav-link active">好友</span>
          <span class="nav-link" @click="$router.push('/social/ranking')">排行榜</span>
          <span class="nav-link" @click="$router.push('/social/square')">广场</span>
        </div>
      </div>

      <!-- 好友列表 -->
      <div class="friends-list">
        <div v-for="friend in filteredFriends" :key="friend._id" class="friend-item card">
          <img class="avatar" :src="friend.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
          <div class="info">
            <span class="nickname">{{ friend.nickname }}</span>
            <div class="stats">
              <span>打卡 {{ friend.checkinDays }} 天</span>
              <span class="divider">|</span>
              <span>{{ friend.currentWeight }}kg</span>
            </div>
          </div>
          <button class="action-btn" @click.stop="showToast({ title: '私信功能开发中', icon: 'none' })">私信</button>
        </div>
        <div v-if="filteredFriends.length === 0" class="empty">
          <span class="eicon">👥</span>
          <span class="etext">暂无好友</span>
          <span class="etip">快去添加好友一起减肥吧~</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { showToast } from '@/utils/toast'

const userStore = useUserStore()
const searchKeyword = ref('')

const friends = ref<any[]>([])

const filteredFriends = computed(() => {
  if (!searchKeyword.value) return friends.value
  return friends.value.filter(f => f.nickname.toLowerCase().includes(searchKeyword.value.toLowerCase()))
})

onMounted(() => {
  userStore.restoreFromStorage()
  friends.value = [
    { _id: 'f1', userId: 'u1', nickname: '健身伙伴小王', avatar: '', currentWeight: 65, targetWeight: 55, checkinDays: 30, status: 1 },
    { _id: 'f2', userId: 'u2', nickname: '减肥达人', avatar: '', currentWeight: 58, targetWeight: 50, checkinDays: 45, status: 1 }
  ]
})
</script>

<style scoped>
.page { padding-bottom: 70px; }
.page-container { padding: 10px; }
.card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

.sub-nav { padding: 12px; margin-bottom: 10px; }
.search-input { width: 100%; height: 38px; padding: 0 12px; background: #f8f8f8; border-radius: 8px; font-size: 14px; margin-bottom: 10px; }
.nav-links { display: flex; gap: 16px; }
.nav-link { font-size: 14px; color: #999; cursor: pointer; padding-bottom: 4px; }
.nav-link.active { color: var(--primary-color); font-weight: 600; border-bottom: 2px solid var(--primary-color); }

.friend-item { margin-bottom: 10px; padding: 14px; display: flex; align-items: center; }
.friend-item .avatar { width: 48px; height: 48px; border-radius: 50%; margin-right: 12px; object-fit: cover; }
.friend-item .info { flex: 1; }
.friend-item .nickname { display: block; font-size: 15px; font-weight: 600; color: #333; margin-bottom: 4px; }
.friend-item .stats { font-size: 12px; color: #999; }
.friend-item .stats .divider { margin: 0 6px; }
.action-btn { height: 32px; padding: 0 14px; background: linear-gradient(135deg, #FF6B9D 0%, #FF8FB3 100%); color: #fff; border-radius: 6px; font-size: 12px; }

.empty { text-align: center; padding: 60px 0; }
.eicon { font-size: 60px; display: block; margin-bottom: 10px; }
.etext { display: block; font-size: 14px; color: #999; margin-bottom: 6px; }
.etip { display: block; font-size: 12px; color: #ccc; }
</style>
