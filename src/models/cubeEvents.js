import * as THREE from 'three'

export function createCubeEvents(context, state) {
  let startMouse = null
  let endMouse = null

  const MIN_DRAG_DISTANCE = 0.14 // minimal mouse distance to trigger a mouvement

  function handleMouseDown(event) {
    state.isMouseDown = true
    context.updateOrbitControl()
    startMouse = context.getMouseNDC(event, context.containerRect)
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(startMouse, context.camera)
    const intersect = raycaster.intersectObjects(
      Object.values(context.detectorGrp.children),
      true
    )[0]
    if (intersect) {
      state.intersectedDetector = intersect.object
      context.setInteractionState('selected')
      context.OrbitControl.enableRotate = false
    }
  }

  function handleMouseMove(event) {
    if (state.interaction !== 'selected') return

    let { rightVector, upVector } = context.getLocalVectors(
      state.intersectedDetector,
      context.camera
    )

    ;(rightVector,
      (upVector = context.adjustFaceVectorsOrientation(
        state.intersectedDetector.userData.face,
        rightVector,
        upVector
      )))

    endMouse = context.getMouseNDC(event, context.containerRect)

    const start3D = new THREE.Vector3(startMouse.x, startMouse.y, 0).unproject(
      context.camera
    )

    const end3D = new THREE.Vector3(endMouse.x, endMouse.y, 0).unproject(
      context.camera
    )

    const dragVector3D = end3D.sub(start3D).normalize()

    const mouseDistance = endMouse.distanceTo(startMouse)

    if (mouseDistance < MIN_DRAG_DISTANCE) return
    context.setInteractionState('animating')

    let horizontalMoveSelector = state.intersectedDetector.userData.horMouv // string: selector_B
    let verticalMoveSelector = state.intersectedDetector.userData.verMouv
    let moveSelected = context.determineDragDirection(
      dragVector3D,
      horizontalMoveSelector,
      verticalMoveSelector,
      rightVector,
      upVector
    )

    const { rotationGroup, selectedCubes, targetQuaternion } =
      context.prepareRotation(moveSelected.name, moveSelected.reverse)
    context
      .animateRotation(rotationGroup, selectedCubes, targetQuaternion)
      .then(() => {
        resetInteraction()
      })
  }

  function handleMouseUp() {
    if (state.interaction === "selected") {
      resetInteraction()
    }
    state.isMouseDown = false
    context.updateOrbitControl()
  }

  function resetInteraction() {
    startMouse = null
    endMouse = null
    state.intersectedDetector = null
    context.setInteractionState('idle')
  }
  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  }
}
