import * as THREE from 'three'
// import { vectorUtils } from '@/models/vectorUtils'
// import { useCubeLogic } from '@/models/cubeLogic'

export function createCubeEvents(context) {
  let startMouse = null
  let endMouse = null
  let dragging = false
  let intersectedDetector = null
  let rightVector, upVector
  const MIN_DRAG_DISTANCE = 0.14 // minimal mouse distance to trigger a mouvement

  // const {
  //   getLocalVectors,
  //   determineDragDirection,
  //   normalizeFaceVectors,
  //   getMouseNDC,
  // } = vectorUtils()

  // const { prepareRotation } = useCubeLogic()

  function handleMouseDown(event) {
    let isAnimate = context.isAnimate
    if (!isAnimate) {
      const raycaster = new THREE.Raycaster()
      startMouse = context.getMouseNDC(event, context.containerRect)
      raycaster.setFromCamera(startMouse, context.camera)
      const intersect = raycaster.intersectObjects(
        Object.values(context.detectorGrp.children),
        true
      )[0]
      if (intersect) {
        intersectedDetector = intersect.object
        dragging = true
        context.OrbitControl.enableRotate = false
        let detectorVectors = context.getLocalVectors(intersectedDetector, context.camera)
        detectorVectors = context.normalizeFaceVectors(
          intersectedDetector.userData.face,
          detectorVectors.rightVector,
          detectorVectors.upVector
        )
        rightVector = detectorVectors.rightVector
        upVector = detectorVectors.upVector
      }
    }
  }

  function handleMouseMove(event) {
    if (!dragging) return
    context.startAnimation(context)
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

    dragging = false
    let horizontalMoveSelector = intersectedDetector.userData.horMouv // string: selector_B
    let verticalMoveSelector = intersectedDetector.userData.verMouv
    let moveSelected = context.determineDragDirection(
      dragVector3D,
      horizontalMoveSelector,
      verticalMoveSelector,
      rightVector,
      upVector
    )
    // selector:
    const { rotationGroup, selectedCubes, targetQuaternion } = context.prepareRotation(
      moveSelected.name,
      moveSelected.reverse
    )
    animateRotation(rotationGroup, selectedCubes, targetQuaternion)
      .then(() => {
        context.stopAnimation()
      })
  }

  function handleMouseUp() {
    startMouse = null
    endMouse = null
    intersectedDetector = null
    dragging = false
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
