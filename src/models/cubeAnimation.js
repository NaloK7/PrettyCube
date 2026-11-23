import * as THREE from 'three'

export function createCubeAnimation(context) {
  function startAnimation() {   // todo rename
    context.isAnimate = true
    context.OrbitControl.enableRotate = false
    console.log('anime start')
  }

  function stopAnimation() {    // todo rename
    context.isAnimate = false
    context.OrbitControl.enableRotate = true
  }
  return {
    startAnimation,
    stopAnimation,
  }
}
