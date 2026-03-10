<template>
  <Transition name="fade">
    <div v-if="modalState.visible" class="modal-overlay" @click="handleCancel">
      <div class="modal-box" @click.stop>
        <div class="modal-title">{{ modalState.title }}</div>
        <div class="modal-content">{{ modalState.content }}</div>
        <div class="modal-actions">
          <button v-if="modalState.showCancel" class="modal-btn cancel" @click="handleCancel">取消</button>
          <button class="modal-btn confirm" @click="handleConfirm">确定</button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { modalState } from '@/utils/toast'

function handleConfirm() {
  modalState.onConfirm?.()
}

function handleCancel() {
  modalState.onCancel?.()
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  z-index: 10002;
}

.modal-box {
  width: 300px;
  background: #fff;
  border-radius: 16px;
  overflow: hidden;
  text-align: center;
}

.modal-title {
  padding: 20px 20px 8px;
  font-size: 17px;
  font-weight: 600;
  color: #333;
}

.modal-content {
  padding: 8px 20px 20px;
  font-size: 14px;
  color: #666;
  line-height: 1.5;
  white-space: pre-wrap;
}

.modal-actions {
  display: flex;
  border-top: 1px solid #f0f0f0;
}

.modal-btn {
  flex: 1;
  height: 48px;
  background: #fff;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.2s;
}

.modal-btn:active {
  background: #f5f5f5;
}

.modal-btn.cancel {
  color: #666;
  border-right: 1px solid #f0f0f0;
}

.modal-btn.confirm {
  color: #FF6B9D;
}
</style>
