import * as THREE from 'three'

export function createCubeLogic(context, state) {
  const history = []

  // ROTATION
  /**
   * Retrieves all cubes from the Rubik's Cube scene that intersect with a specified selector.
   *
   * @param {string} selectorName - The name of the selector to check for intersections.
   * @returns {Array} An array of cube objects that intersect with the specified selector.
   *
   * Warns if the specified selector is not found.
   */
  function getCubesTouchingSelector(selectorName) {
    const selector = context.selectorGrp.children.filter(
      (child) => child.name === selectorName
    )[0]
    let selectedCubes = []

    if (!selector) {
      console.warn(`Can't find: ${selectorName}.`)
    } else {
      const selectorBox = new THREE.Box3().setFromObject(selector)

      context.rubiksCube.children.forEach((child) => {
        if (!child.name.startsWith('Cube')) return

        const cubeBox = new THREE.Box3().setFromObject(child)
        if (selectorBox.intersectsBox(cubeBox)) {
          selectedCubes.push(child)
        }
      })
    }
    return selectedCubes
  }

  function prepareDrag(selectorName) {
    let activeSelector = context.selectorGrp.children.find(
      (child) => child.name === selectorName
    )
    context.OrbitControl.enableRotate = false
    return activeSelector
  }

  function prepareRotation(selectorName, reverse) {
    let activeSelector = prepareDrag(selectorName)
    history.push([selectorName.slice(-1), reverse])
    let direction = Math.PI / 2
    if (reverse) {
      direction = -Math.PI / 2
    }
    const selectedCubes = getCubesTouchingSelector(selectorName)

    const rotationGroup = new THREE.Group()
    selectedCubes.forEach((cube) => {
      context.rubiksCube.remove(cube)
      rotationGroup.add(cube)
    })
    context.scene.add(rotationGroup)

    let axis = activeSelector.userData.axis

    const rotationAxis = new THREE.Vector3()
    if (axis === 'x') rotationAxis.set(1, 0, 0)
    if (axis === 'y') rotationAxis.set(0, 1, 0)
    if (axis === 'z') rotationAxis.set(0, 0, 1)

    const targetQuaternion = new THREE.Quaternion()
    targetQuaternion.setFromAxisAngle(rotationAxis, direction)

    return { rotationGroup, selectedCubes, targetQuaternion }
  }

  function reparentSelectedCubes(group, selected) {
    //todo move to useCubeLogic
    selected.forEach((cube) => {
      cube.position.copy(cube.getWorldPosition(new THREE.Vector3()))
      cube.quaternion.copy(cube.getWorldQuaternion(new THREE.Quaternion()))

      context.rubiksCube.add(cube)
    })
    context.scene.remove(group)
  }
 /**
   * Define the current state of the scene
   *
   * @param {string} newState - ('idle', 'selected', 'animating')
   * @returns {void}
   *
   */
  function setInteractionState(newState) {
    state.interaction = newState

    const cursors = {
      idle: 'grab',
      selected: 'grabbing',
      animating: 'not-allowed',
    }

    context.container.style.cursor = cursors[newState]
    state.isAnimate = newState === 'animating'
    updateOrbitControl()
  }

  function updateOrbitControl() {
  context.OrbitControl.enableRotate =
    state.interaction === 'idle' && !state.isMouseDown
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

  function handleMixCube() {
    const sequence = generateRandomMoves()
    let speed = 1
    setInteractionState('animating')
    function performMove() {
      if (sequence.length > 0) {
        const { rotationGroup, selectedCubes, targetQuaternion } =
          prepareRotation(sequence.pop(), false)
        context
          .animateRotation(rotationGroup, selectedCubes, targetQuaternion, 0.25)
          .then(() => {
            setTimeout(performMove, speed + 50)
          })
      } else {
        setInteractionState('idle')
      }
    }
    performMove()
  }

  function generateRandomMoves() {
    const possibleMove = ['L', 'M', 'R', 'U', 'E', 'D', 'F', 'S', 'B']
    const sequence = []
    const moveNumber = 25

    while (sequence.length < moveNumber) {
      const randomElement =
        possibleMove[Math.floor(Math.random() * possibleMove.length)]
      if (
        sequence.length === 0 ||
        (randomElement !== sequence[sequence.length - 1]) &
          (randomElement !== sequence[sequence.length - 2])
      ) {
        sequence.push(`selector_${randomElement}`)
      }
    }

    return sequence
  }

  function handleResetCube() {
    let cube = context.rubiksCube.parent

    cube.traverse((child) => {
      const init = child.userData.initialState

      if (!init) return

      child.position.copy(init.position)
      child.quaternion.copy(init.quaternion)
      child.scale.copy(init.scale)
    })
  }

  /**
   * Reset the camera to its initial position smoothly
   *
   */
  function handleResetCamera() {
    if (context.cameraResetting) return

    context.OrbitControl.enableRotate = false
    context.cameraResetting = true

    requestAnimationFrame(updateCamera)
  }
  /**
   * Single animation for the camera resetting
   *
   */
  function updateCamera() {
    if (!context.cameraResetting) return
    setInteractionState('animating')
    // orbitStartPos -> starting position of the camera
    context.OrbitControl.object.position.lerp(context.orbitStartPos, 0.1)
    context.OrbitControl.update()

    const done =
      context.OrbitControl.object.position.distanceTo(context.orbitStartPos) <
      0.3

    if (done) {
      context.OrbitControl.object.position.copy(context.orbitStartPos)
      context.OrbitControl.update()

      context.OrbitControl.enableRotate = true
      context.cameraResetting = false
      setInteractionState('idle')
    } else {
      requestAnimationFrame(updateCamera)
    }
  }
  return {
    prepareRotation,
    prepareDrag,
    reparentSelectedCubes,
    handleMixCube,
    generateRandomMoves,
    handleResetCube,
    handleResetCamera,
    setInteractionState,
    animateRotation,
    updateOrbitControl
  }
}
