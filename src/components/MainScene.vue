<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
// import { useStore } from '@/composables/useStore.js'
import { useCubeScene } from '@/models/createCubeScene.js'
// import { useMouseEvents } from '@/models/cubeEvents.js'

const containerRef = ref(null)
// const { threeScene } = useStore()
let mainScene = null
// let mouseEvents = null

function onMouseDown(event) {
  if (mainScene) {
    mainScene.handleMouseDown(event)
  }
}

function onMouseMove(event) {
  if (mainScene) {
    mainScene.handleMouseMove(event)
  }
}

function onMouseUp() {
  if (mainScene) {
    mainScene.handleMouseUp()
  }
}

onMounted(async () => {
  if (containerRef.value) {
    // await useCubeScene(containerRef.value, {modelPath: 'memoYellowOnly'})
    mainScene = await useCubeScene(containerRef.value, {
      modelPath: 'base',
    })
    
    // mouseEvents = useMouseEvents(containerRef.value)
  }
})

onUnmounted(() => {
  if (mainScene) {
    mainScene.cleanup()
    mainScene = null
    // mouseEvents = null
  }
})
</script>

<template>
  <div
    ref="containerRef"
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
