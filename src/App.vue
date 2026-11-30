<script setup>
import { provide } from 'vue'
import { useMainScene } from '@/composables/useMainScene'
import InteractionBar from './components/InteractionBar.vue'
import MainScene from './components/MainScene.vue'

const mainScene = useMainScene()

provide('mainScene', mainScene)
</script>

<template>
  <div id="app">
    <InteractionBar id="interaction-bar" />
    <MainScene id="cube-canvas" />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
#app {
  height: 100vh;
  display: flex;
  flex-direction: column;
}
@media screen and (max-width: 375px) {
#app { 
  flex-direction: column-reverse;
}
}
</style>
