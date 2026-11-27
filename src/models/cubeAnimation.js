import * as THREE from 'three'

export function createCubeAnimation(context, state) {

  function setInteractionState(newState) {
    state.interaction = newState
    
  const cursors = {
    idle: 'grab',
    selected: 'grabbing',
    animating: 'not-allowed',
  }

  context.container.style.cursor = cursors[newState]
  }



  function animateRotation(group, selected, targetQuaternion, speed = 0.11) {
    return new Promise((resolve) => {
      function update() {
        const angle = group.quaternion.angleTo(targetQuaternion)
        group.quaternion.slerp(targetQuaternion, speed)

        if (angle > 0.01) {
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
    setInteractionState,
    animateRotation
  }
}
