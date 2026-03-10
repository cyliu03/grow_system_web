<template>
  <div id="app-shell">
    <router-view />
    <TabBar v-if="showTabBar" />
    <GlobalToast />
    <GlobalLoading />
    <GlobalModal />
    <GlobalActionSheet />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/TabBar.vue'
import GlobalToast from '@/components/Toast.vue'
import GlobalLoading from '@/components/Loading.vue'
import GlobalModal from '@/components/Modal.vue'
import GlobalActionSheet from '@/components/ActionSheet.vue'

const route = useRoute()

const showTabBar = computed(() => {
  return route.meta.tabBar === true
})
</script>

<style>
#app-shell {
  position: relative;
  min-height: 100vh;
}
</style>
