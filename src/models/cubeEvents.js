import * as THREE from 'three'

export function createCubeEvents(context, state) {
  let startMouse = null
  let endMouse = null
  // let dragging = false
  let rightVector, upVector
  const MIN_DRAG_DISTANCE = 0.14 // minimal mouse distance to trigger a mouvement

  function handleMouseDown(event) {
    /**
     * recupere des coordonnées écran les remets dans le context de la scene
     * envoi un raycast pour determiner si un "detector" est touché
     * 
     */
    startMouse = context.getMouseNDC(event, context.containerRect)
    const raycaster = new THREE.Raycaster()
    raycaster.setFromCamera(startMouse, context.camera)
    const intersect = raycaster.intersectObjects(
      Object.values(context.detectorGrp.children),
      true
    )[0]
    if (intersect) {
      state.intersectedDetector = intersect.object
      // context.startAnimation()

      let detectorVectors = context.getLocalVectors(
        state.intersectedDetector,
        context.camera
      )
      detectorVectors = context.normalizeFaceVectors(
        state.intersectedDetector.userData.face,
        detectorVectors.rightVector,
        detectorVectors.upVector
      )
      rightVector = detectorVectors.rightVector
      upVector = detectorVectors.upVector
    }
  }
  // fixme todo                                         
  // clic + intersect = ???
  // ??? + mouseDistance < MIN_DRAG_DISTANCE = drag en cours
  // ??? + mouseDistance > MIN_DRAG_DISTANCE = animation en cours

  function handleMouseMove(event) {
    if (!context.isAnimate) return
    // context.startAnimation(context)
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

    // dragging = false
    let horizontalMoveSelector = state.intersectedDetector.userData.horMouv // string: selector_B
    let verticalMoveSelector = state.intersectedDetector.userData.verMouv
    let moveSelected = context.determineDragDirection(
      dragVector3D,
      horizontalMoveSelector,
      verticalMoveSelector,
      rightVector,
      upVector
    )
    // selector:
    const { rotationGroup, selectedCubes, targetQuaternion } =
      context.prepareRotation(moveSelected.name, moveSelected.reverse)
    context
      .animateRotation(rotationGroup, selectedCubes, targetQuaternion)
      .then(() => {
        context.stopAnimation()
      })
  }

  function handleMouseUp() {
    startMouse = null
    endMouse = null
    state.intersectedDetector = null
    // dragging = false
    if (!context.isAnimate) {
      context.stopAnimation()
    }
  }

  return {
    handleMouseDown,
    handleMouseMove,
    handleMouseUp,
  }
}
