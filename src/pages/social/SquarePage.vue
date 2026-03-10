<template>
  <div class="page-no-tabbar">
    <div class="nav-bar">
      <button class="back-btn" @click="$router.back()">‹</button>
      <span class="nav-title">动态广场</span>
    </div>
    <div class="page-container">
      <!-- 动态列表 -->
      <div class="posts-list">
        <div v-for="post in posts" :key="post._id" class="post-card card">
          <div class="post-header">
            <img class="avatar" :src="post.userAvatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
            <div class="user-info">
              <span class="nickname">{{ post.userNickname }}</span>
              <span class="time">{{ getRelativeTime(post.createTime) }}</span>
            </div>
            <div class="post-tag" :class="`tag-${post.type}`">{{ { checkin:'打卡', achievement:'成就', daily:'日常' }[post.type] || '动态' }}</div>
          </div>
          <div class="post-content">{{ post.content }}</div>
          <div class="post-stats">
            <div class="pstat" @click="post.isLiked = !post.isLiked; post.likeCount += post.isLiked ? 1 : -1">
              <span>{{ post.isLiked ? '❤️' : '🤍' }}</span>
              <span class="count">{{ post.likeCount }}</span>
            </div>
            <div class="pstat" @click="currentPost = post; showCommentModal = true">
              <span>💬</span>
              <span class="count">{{ post.comments.length }}</span>
            </div>
          </div>
          <div v-if="post.comments.length > 0" class="comments-preview">
            <div v-for="c in post.comments.slice(0, 2)" :key="c._id" class="comment-line">
              <span class="cu">{{ c.nickname }}:</span> {{ c.content }}
            </div>
          </div>
        </div>
        <div v-if="posts.length === 0" class="empty">
          <span class="eicon">📝</span><span class="etext">暂无动态</span>
        </div>
      </div>
    </div>

    <!-- 评论弹窗 -->
    <Transition name="fade">
      <div v-if="showCommentModal" class="modal-mask" @click="showCommentModal = false">
        <div class="comment-modal" @click.stop>
          <div class="modal-header">
            <span class="title">评论</span>
            <span class="close" @click="showCommentModal = false">✕</span>
          </div>
          <div class="comments-list">
            <div v-for="c in currentPost?.comments" :key="c._id" class="comment-full">
              <img class="avatar" :src="c.avatar || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22><rect fill=%22%23ddd%22 width=%2240%22 height=%2240%22/><text x=%2220%22 y=%2226%22 text-anchor=%22middle%22 fill=%22%23999%22 font-size=%2218%22>👤</text></svg>'" />
              <div class="cc">
                <span class="cu">{{ c.nickname }}</span>
                <span class="ct">{{ c.content }}</span>
              </div>
            </div>
          </div>
          <div class="comment-input-bar">
            <input v-model="commentText" placeholder="说点什么..." class="ci" @keyup.enter="sendComment" />
            <button class="send-btn" @click="sendComment">发送</button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { getRelativeTime } from '@/utils/date'
import { showToast } from '@/utils/toast'

const userStore = useUserStore()
const posts = ref<any[]>([])
const showCommentModal = ref(false)
const currentPost = ref<any>(null)
const commentText = ref('')

onMounted(() => {
  userStore.restoreFromStorage()
  posts.value = [
    {
      _id: 'p1', userId: 'u1', userNickname: '健身达人', userAvatar: '',
      content: '今天完成了5公里跑步，感觉棒棒的！继续坚持，早日达到目标体重 💪',
      type: 'checkin', likeCount: 23, isLiked: false,
      comments: [{ _id: 'c1', nickname: '小王', avatar: '', content: '太厉害了！向你学习', createTime: new Date().toISOString() }],
      createTime: new Date().toISOString()
    },
    {
      _id: 'p2', userId: 'u2', userNickname: '减肥路上', userAvatar: '',
      content: '连续打卡30天啦！获得坚持不懈徽章 🏆',
      type: 'achievement', likeCount: 56, isLiked: true, comments: [],
      createTime: new Date(Date.now() - 3600000).toISOString()
    }
  ]
})

function sendComment() {
  if (!commentText.value.trim()) { showToast({ title: '请输入评论内容', icon: 'none' }); return }
  currentPost.value.comments.push({
    _id: Date.now().toString(),
    nickname: userStore.userInfo?.nickname || '我',
    avatar: userStore.userInfo?.avatar || '',
    content: commentText.value,
    createTime: new Date().toISOString()
  })
  commentText.value = ''
  showToast({ title: '评论成功', icon: 'success' })
}
</script>

<style scoped>
.page-container { padding: 10px; }
.card { background: #fff; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

.post-card { margin-bottom: 10px; padding: 14px; }
.post-header { display: flex; align-items: center; margin-bottom: 12px; }
.post-header .avatar { width: 38px; height: 38px; border-radius: 50%; margin-right: 10px; object-fit: cover; }
.user-info { flex: 1; }
.user-info .nickname { display: block; font-size: 14px; font-weight: 600; color: #333; }
.user-info .time { font-size: 12px; color: #999; }
.post-tag { padding: 4px 8px; border-radius: 4px; font-size: 11px; color: #fff; }
.tag-checkin { background: var(--primary-color); }
.tag-achievement { background: #FAAD14; }
.tag-daily { background: #52C41A; }
.post-content { font-size: 14px; color: #333; line-height: 1.6; margin-bottom: 10px; }
.post-stats { display: flex; gap: 24px; padding: 10px 0; border-top: 1px solid #f0f0f0; }
.pstat { display: flex; align-items: center; gap: 4px; cursor: pointer; font-size: 16px; }
.pstat .count { font-size: 13px; color: #999; }
.comments-preview { padding-top: 10px; }
.comment-line { margin-bottom: 6px; font-size: 13px; line-height: 1.5; color: #666; }
.comment-line .cu { color: var(--primary-color); font-weight: 600; }

.empty { text-align: center; padding: 60px 0; }
.eicon { font-size: 60px; display: block; margin-bottom: 10px; }
.etext { display: block; font-size: 14px; color: #999; }

.modal-mask { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: flex-end; justify-content: center; z-index: 1000; }
.comment-modal { width: 100%; max-width: 480px; max-height: 70vh; background: #fff; border-radius: 12px 12px 0 0; display: flex; flex-direction: column; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 16px; border-bottom: 1px solid #f0f0f0; }
.modal-header .title { font-size: 16px; font-weight: 600; color: #333; }
.modal-header .close { font-size: 22px; color: #999; cursor: pointer; }
.comments-list { flex: 1; padding: 12px; overflow-y: auto; }
.comment-full { display: flex; margin-bottom: 14px; }
.comment-full .avatar { width: 32px; height: 32px; border-radius: 50%; margin-right: 10px; object-fit: cover; }
.cc { flex: 1; }
.cc .cu { display: block; font-size: 13px; font-weight: 600; color: #333; margin-bottom: 4px; }
.cc .ct { display: block; font-size: 14px; color: #666; line-height: 1.5; }
.comment-input-bar { display: flex; align-items: center; padding: 10px 12px; border-top: 1px solid #f0f0f0; gap: 8px; }
.ci { flex: 1; height: 38px; padding: 0 12px; background: #f8f8f8; border-radius: 8px; font-size: 14px; }
.send-btn { height: 38px; padding: 0 16px; background: var(--primary-color); color: #fff; border-radius: 8px; font-size: 14px; }
</style>
