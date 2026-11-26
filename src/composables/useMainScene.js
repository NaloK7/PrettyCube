import { createCubeScene } from '@/models/createCubeScene'

export function useMainScene() {
  let mainScene = null
  let detector
  let rightVector, upVector

  async function initScene(container) {
    mainScene = await createCubeScene(container, {
      modelPath: 'base',
    })
    // mainScene = await createCubeScene(container, {
    //   modelPath: 'memoYellowOnly',
    // })
  }

  function onMouseDown(event) {
    detector = mainScene.state.intersectedDetector
    if (!mainScene.state.isAnimate) {
      mainScene?.handleMouseDown(event)
    }
  }

  function onMouseMove(event) {
    mainScene?.handleMouseMove(event)
  }

  function onMouseUp() {
    mainScene?.handleMouseUp()
  }

  function cleanScene() {
    mainScene?.cleanup()
  }

  return {
    initScene,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    cleanScene,
  }
}
