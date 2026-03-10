<template>
  <Transition name="slide-up">
    <div v-if="actionSheetState.visible" class="as-overlay" @click="close">
      <div class="as-box" @click.stop>
        <div class="as-list">
          <div
            v-for="(item, index) in actionSheetState.itemList"
            :key="index"
            class="as-item"
            @click="select(index)"
          >
            {{ item }}
          </div>
        </div>
        <div class="as-cancel" @click="close">取消</div>
      </div>
    </div>
  </Transition>
</template>

<script setup lang="ts">
import { actionSheetState } from '@/utils/toast'

function select(index: number) {
  actionSheetState.onSelect?.(index)
}

function close() {
  actionSheetState.visible = false
}
</script>

<style scoped>
.as-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  z-index: 10003;
}

.as-box {
  width: 100%;
  max-width: 480px;
}

.as-list {
  background: #fff;
  border-radius: 12px 12px 0 0;
  overflow: hidden;
}

.as-item {
  padding: 16px;
  text-align: center;
  font-size: 16px;
  color: #333;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background 0.2s;
}

.as-item:active {
  background: #f5f5f5;
}

.as-cancel {
  padding: 16px;
  text-align: center;
  font-size: 16px;
  color: #999;
  background: #fff;
  cursor: pointer;
  border-top: 8px solid #f5f5f5;
}
</style>
