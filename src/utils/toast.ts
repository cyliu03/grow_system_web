/**
 * Toast/Modal/Loading 工具函数
 * 替代 uni.showToast / uni.showModal / uni.showLoading / uni.showActionSheet
 */
import { reactive } from 'vue'

// ========== Toast ==========
export interface ToastState {
    visible: boolean
    message: string
    icon: 'success' | 'error' | 'none'
    duration: number
}

export const toastState = reactive<ToastState>({
    visible: false,
    message: '',
    icon: 'none',
    duration: 2000
})

let toastTimer: ReturnType<typeof setTimeout> | null = null

export function showToast(options: { title: string; icon?: 'success' | 'error' | 'none'; duration?: number }) {
    if (toastTimer) clearTimeout(toastTimer)
    toastState.visible = true
    toastState.message = options.title
    toastState.icon = options.icon || 'none'
    toastState.duration = options.duration || 2000

    toastTimer = setTimeout(() => {
        toastState.visible = false
    }, toastState.duration)
}

// ========== Loading ==========
export interface LoadingState {
    visible: boolean
    message: string
}

export const loadingState = reactive<LoadingState>({
    visible: false,
    message: ''
})

export function showLoading(options: { title: string }) {
    loadingState.visible = true
    loadingState.message = options.title
}

export function hideLoading() {
    loadingState.visible = false
}

// ========== Modal ==========
export interface ModalState {
    visible: boolean
    title: string
    content: string
    showCancel: boolean
    onConfirm: (() => void) | null
    onCancel: (() => void) | null
}

export const modalState = reactive<ModalState>({
    visible: false,
    title: '',
    content: '',
    showCancel: true,
    onConfirm: null,
    onCancel: null
})

export function showModal(options: {
    title: string
    content: string
    showCancel?: boolean
    success?: (res: { confirm: boolean; cancel: boolean }) => void
}) {
    modalState.visible = true
    modalState.title = options.title
    modalState.content = options.content
    modalState.showCancel = options.showCancel !== false

    modalState.onConfirm = () => {
        modalState.visible = false
        options.success?.({ confirm: true, cancel: false })
    }
    modalState.onCancel = () => {
        modalState.visible = false
        options.success?.({ confirm: false, cancel: true })
    }
}

// ========== ActionSheet ==========
export interface ActionSheetState {
    visible: boolean
    itemList: string[]
    onSelect: ((index: number) => void) | null
}

export const actionSheetState = reactive<ActionSheetState>({
    visible: false,
    itemList: [],
    onSelect: null
})

export function showActionSheet(options: {
    itemList: string[]
    success?: (res: { tapIndex: number }) => void
}) {
    actionSheetState.visible = true
    actionSheetState.itemList = options.itemList
    actionSheetState.onSelect = (index: number) => {
        actionSheetState.visible = false
        options.success?.({ tapIndex: index })
    }
}
