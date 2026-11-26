import * as THREE from 'three'

export function createCubeAnimation(context, state) {
  function startAnimation() {
    // todo rename
    state.isAnimate = true
    context.OrbitControl.enableRotate = false
    console.log('anime start')
  }

  function stopAnimation() {
    // todo rename
    state.isAnimate = false
    context.OrbitControl.enableRotate = true
  }

  function animateRotation(group, selected, targetQuaternion, speed = 0.08) {
    return new Promise((resolve) => {
      function update() {
        group.quaternion.slerp(targetQuaternion, speed)

        if (group.quaternion.angleTo(targetQuaternion) > 0.004) {
          requestAnimationFrame(update)
        } else {
          group.quaternion.copy(targetQuaternion)
          context.reparentSelectedCubes(group, selected)
          resolve() // Resolve the Promise when the animation is complete
        }
      }

      update()
    })
  }

  return {
    startAnimation,
    stopAnimation,
    animateRotation
  }
}
