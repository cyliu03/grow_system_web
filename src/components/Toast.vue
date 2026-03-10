<template>
  <Transition name="fade">
    <div v-if="toastState.visible" class="toast-overlay">
      <div class="toast-box">
        <span v-if="toastState.icon === 'success'" class="toast-icon">✓</span>
        <span v-if="toastState.icon === 'error'" class="toast-icon error">✕</span>
        <span class="toast-text">{{ toastState.message }}</span>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { toastState } from '@/utils/toast'
</script>

<style scoped>
.toast-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  pointer-events: none;
}

.toast-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 16px 24px;
  background: rgba(0, 0, 0, 0.75);
  border-radius: 12px;
  min-width: 120px;
  max-width: 260px;
  text-align: center;
  backdrop-filter: blur(8px);
}

.toast-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #52C41A;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.toast-icon.error {
  background: #F5222D;
}

.toast-text {
  color: #fff;
  font-size: 14px;
  line-height: 1.4;
}
</style>
