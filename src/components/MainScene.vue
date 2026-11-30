<script setup>
import { ref, inject, onMounted, onUnmounted } from 'vue'


const container = ref(null)
const {initScene, onMouseDown, onMouseMove, onMouseUp, cleanScene} = inject('mainScene')



onMounted(async () => {
  if (container.value) {
    initScene(container.value)
  }
})

onUnmounted(() => {
  cleanScene()
  
})
</script>

<template>
  <div
    ref="container"
    class="cube-container"
    @mousedown.left="onMouseDown"
    @mousemove="onMouseMove"
    @mouseup="onMouseUp"
  ></div>
</template>

<style scoped>
.cube-container {
  height: 100%;
  width: 100%;
  position: relative;
  z-index: 1;
}
</style>
