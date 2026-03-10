/**
 * 社交状态管理 - Web版
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface Friend {
    _id: string
    userId: string
    nickname: string
    avatar: string
    currentWeight: number
    targetWeight: number
    checkinDays: number
    status: number
}

export interface Post {
    _id: string
    userId: string
    userNickname: string
    userAvatar: string
    content: string
    images: string[]
    type: 'checkin' | 'achievement' | 'daily'
    likes: string[]
    likeCount: number
    isLiked?: boolean
    comments: Comment[]
    createTime: string
}

export interface Comment {
    _id: string
    userId?: string
    nickname: string
    avatar: string
    content: string
    createTime: string
}

export const useSocialStore = defineStore('social', () => {
    const friends = ref<Friend[]>([])
    const posts = ref<Post[]>([])

    function setFriends(list: Friend[]) { friends.value = list }
    function addFriend(friend: Friend) { friends.value.push(friend) }
    function setPosts(list: Post[]) { posts.value = list }
    function addPost(post: Post) { posts.value.unshift(post) }

    return { friends, posts, setFriends, addFriend, setPosts, addPost }
})
