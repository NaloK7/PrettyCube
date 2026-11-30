import { createCubeScene } from '@/models/createCubeScene'

export function useMainScene() {
  let mainScene = null

  async function initScene(container) {
    mainScene = await createCubeScene(container, {
      modelPath: 'base',
    })
    // mainScene = await createCubeScene(container, {
    //   modelPath: 'memoYellowOnly',
    // })
  }

  function onMouseDown(event) {
    if (!mainScene.state.isAnimate) {
      mainScene?.handleMouseDown(event)
    }
  }

  function onMouseMove(event) {
    console.log(mainScene.context.OrbitControl.enableRotate);
    
    mainScene?.handleMouseMove(event)
  }

  function onMouseUp() {
    mainScene?.handleMouseUp()
  }

  function resetCube() {
  mainScene?.handleResetCube()
}

function mixCube() {
  mainScene?.handleMixCube()
}

function resetCamera() {
  mainScene?.handleResetCamera()
}

  function cleanScene() {
    mainScene?.cleanup()
  }

  return {
    initScene,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    resetCube,
    mixCube,
    resetCamera,
    cleanScene,
  }
}
