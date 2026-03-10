import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/login',
            name: 'login',
            component: () => import('@/pages/login/LoginPage.vue'),
            meta: { hideTabBar: true }
        },
        {
            path: '/',
            name: 'index',
            component: () => import('@/pages/index/IndexPage.vue'),
            meta: { tabBar: true }
        },
        {
            path: '/statistics',
            name: 'statistics',
            component: () => import('@/pages/statistics/TrendPage.vue'),
            meta: { tabBar: true }
        },
        {
            path: '/social',
            name: 'social',
            component: () => import('@/pages/social/FriendsPage.vue'),
            meta: { tabBar: true }
        },
        {
            path: '/profile',
            name: 'profile',
            component: () => import('@/pages/profile/ProfilePage.vue'),
            meta: { tabBar: true }
        },
        {
            path: '/record/weight',
            name: 'record-weight',
            component: () => import('@/pages/record/WeightPage.vue'),
            meta: { hideTabBar: true, title: '记录体重' }
        },
        {
            path: '/record/diet',
            name: 'record-diet',
            component: () => import('@/pages/record/DietPage.vue'),
            meta: { hideTabBar: true, title: '记录饮食' }
        },
        {
            path: '/record/sport',
            name: 'record-sport',
            component: () => import('@/pages/record/SportPage.vue'),
            meta: { hideTabBar: true, title: '记录运动' }
        },
        {
            path: '/social/ranking',
            name: 'social-ranking',
            component: () => import('@/pages/social/RankingPage.vue'),
            meta: { hideTabBar: true, title: '排行榜' }
        },
        {
            path: '/social/square',
            name: 'social-square',
            component: () => import('@/pages/social/SquarePage.vue'),
            meta: { hideTabBar: true, title: '动态广场' }
        }
    ]
})

// Navigation guard - check login
router.beforeEach((to, _from, next) => {
    const token = localStorage.getItem('token')
    if (!token && to.path !== '/login') {
        next('/login')
    } else {
        next()
    }
})

export default router
