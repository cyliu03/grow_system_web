/**
 * 网络请求工具函数 - Web版 (fetch API)
 */
import { showToast, showLoading, hideLoading } from './toast'

interface ResponseData<T = any> {
    code: number
    data: T
    message: string
}

const BASE_URL = 'https://your-api.com/api'

export async function request<T = any>(options: {
    url: string
    method?: string
    data?: any
    showLoadingFlag?: boolean
    loadingText?: string
}): Promise<ResponseData<T>> {
    const { url, method = 'GET', data, showLoadingFlag = false, loadingText = '加载中...' } = options

    const token = localStorage.getItem('token')

    if (showLoadingFlag) {
        showLoading({ title: loadingText })
    }

    try {
        const fetchOptions: RequestInit = {
            method,
            headers: {
                'Authorization': token ? `Bearer ${token}` : '',
                'Content-Type': 'application/json'
            }
        }

        if (data && method !== 'GET') {
            fetchOptions.body = JSON.stringify(data)
        }

        const response = await fetch(BASE_URL + url, fetchOptions)
        if (showLoadingFlag) hideLoading()

        const result = await response.json() as ResponseData<T>

        if (result.code === 200) {
            return result
        } else if (result.code === 401) {
            localStorage.removeItem('token')
            window.location.href = '/login'
            throw result
        } else {
            showToast({ title: result.message || '请求失败', icon: 'none' })
            throw result
        }
    } catch (err) {
        if (showLoadingFlag) hideLoading()
        throw err
    }
}

export function get<T = any>(url: string, data?: any, showLoadingFlag = false) {
    return request<T>({ url, method: 'GET', data, showLoadingFlag })
}

export function post<T = any>(url: string, data?: any, showLoadingFlag = false) {
    return request<T>({ url, method: 'POST', data, showLoadingFlag })
}
