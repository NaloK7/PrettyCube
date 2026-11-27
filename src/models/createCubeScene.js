import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createCubeLogic } from './cubeLogic.js'
import { createCubeEvents } from './cubeEvents.js'
import { createVectorUtils } from './vectorUtils.js'
import { createCubeAnimation } from './cubeAnimation.js'

const MODEL_PATHS = {
  base: '/rubiksCubeFaced0.1.glb',
  memoYellowOnly: '/rubiksCubeYellowOnly.glb',
}

export async function createCubeScene(container, options = {}) {
  const { modelPath = 'base' } = options
  const containerRect = container.getBoundingClientRect()
  if (containerRect.width === 0 || containerRect.height === 0) {
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  const width = containerRect.width
  const height = containerRect.height
  let animationId = null
  // Scene
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0xffffff)

  // Camera
  const camera = new THREE.PerspectiveCamera(30, width / height, 0.1, 1000)
  camera.position.set(1, 1, 1)
  camera.lookAt(scene.position)
  let cameraResetting = false

  // Renderer
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  container.appendChild(renderer.domElement)

  // Orbit controls

  const OrbitControl = new OrbitControls(camera, renderer.domElement)
  OrbitControl.mouseButtons = {
    LEFT: THREE.MOUSE.ROTATE,
    MIDDLE: THREE.MOUSE.NONE,
    RIGHT: THREE.MOUSE.NONE,
  }
  OrbitControl.minDistance = 30 // Minimum zoom in
  OrbitControl.maxDistance = 30 // Maximum zoom out
  OrbitControl.target.set(0, 0, 0) // Set the target for the camera to look at
  OrbitControl.update() // Update the controls
  let orbitStartPos = new THREE.Vector3()
  orbitStartPos.copy(OrbitControl.object.position)

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 2.7)
  scene.add(ambientLight)

  const spotLight = new THREE.SpotLight(0xffffff, 80)
  spotLight.position.set(2, 8, -2)
  spotLight.lookAt(scene.position)
  scene.add(spotLight)

  // Load GLB model
  const loader = new GLTFLoader()
  let cube = null
  let rubiksCube = null
  let selectorGrp = null
  let detectorGrp = null
  try {
    const gltf = await loader.loadAsync(MODEL_PATHS[modelPath])
    cube = gltf.scene
    scene.add(cube)
    cube.position.set(0, 0, 0)

    // Access groups via userData.type
    cube.traverse((child) => {
      // Save initial stat
      child.userData.initialState = {
        position: child.position.clone(),
        quaternion: child.quaternion.clone(),
        scale: child.scale.clone(),
      }
      if (child.userData.type === 'rubiksCube') {
        rubiksCube = child
      }
      if (child.userData.type === 'selectorGrp') {
        selectorGrp = child
        selectorGrp.visible = false
      }
      if (child.userData.type === 'detectorGrp') {
        detectorGrp = child
        detectorGrp.visible = false
      }
    })
  } catch (error) {
    console.error('error loading model:', error)
  }

  const state = {
    interaction: 'idle',
    intersectedDetector: null,
    isAnimate: false,
  }

  const context = {
    containerRect,
    width,
    height,
    scene,
    camera,
    renderer,
    OrbitControl,
    orbitStartPos,
    ambientLight,
    cube,
    rubiksCube,
    selectorGrp,
    detectorGrp,
    container
  }

  const cubeLogic = createCubeLogic(context, state)
  Object.assign(context, cubeLogic)
  const vectorUtils = createVectorUtils(context, state)
  Object.assign(context, vectorUtils)
  const cubeEvents = createCubeEvents(context, state)
  Object.assign(context, cubeEvents)
  const cubeAnimation = createCubeAnimation(context, state)
  Object.assign(context, cubeAnimation)

  // Animation loop
  function animate() {
    if (!animationId) return
    animationId = requestAnimationFrame(animate)
    if (!cameraResetting) {
      OrbitControl.update()
    }
    renderer.render(scene, camera)
  }
  animationId = requestAnimationFrame(animate)

  // Handle resize
  function updateSize() {
    const newRect = container.getBoundingClientRect()
    const newHeight = newRect.height
    const newWidth = newRect.width
    camera.aspect = newWidth / newHeight
    camera.updateProjectionMatrix()
    renderer.setSize(newWidth, newHeight)
  }
  let resizeObserver = new ResizeObserver(updateSize)
  resizeObserver.observe(container)

  function resetCamera() {
    if (cameraResetting) return

    OrbitControl.enableRotate = false
    cameraResetting = true

    requestAnimationFrame(updateCamera)
  }
  /**
   * Single animation for the camera resetting
   *
   */
  function updateCamera() {
    if (!cameraResetting) return
    // orbitStartPos -> starting position of the camera
    OrbitControl.object.position.lerp(orbitStartPos, 0.1)
    OrbitControl.update()

    const done = OrbitControl.object.position.distanceTo(orbitStartPos) < 0.3

    if (done) {
      OrbitControl.object.position.copy(orbitStartPos)
      OrbitControl.update()

      OrbitControl.enableRotate = true
      cameraResetting = false
    } else {
      requestAnimationFrame(updateCamera)
    }
  }

  function cleanup() {
    if (resizeObserver) {
      resizeObserver.disconnect()
      resizeObserver = null
    }
    if (animationId) {
      cancelAnimationFrame(animationId)
      animationId = null
    }

    if (OrbitControl.value) {
      OrbitControl.dispose()
      OrbitControl = null
    }

    if (ambientLight) scene.remove(ambientLight)
    if (spotLight) scene.remove(spotLight)
    if (rubiksCube) scene.remove(rubiksCube)
    rubiksCube = null
    if (selectorGrp) scene.remove(selectorGrp)
    selectorGrp = null
    if (detectorGrp) scene.remove(detectorGrp)
    detectorGrp = null

    scene.traverse((object) => {
      if (object.isMesh) {
        if (object.geometry) object.geometry.dispose()

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach((mat) => {
              Object.values(mat).forEach((prop) => {
                if (prop && prop instanceof THREE.Texture) prop.dispose()
              })
              mat.dispose()
            })
          } else {
            Object.values(object.material).forEach((prop) => {
              if (prop && prop instanceof THREE.Texture) prop.dispose()
            })
            object.material.dispose()
          }
        }
      }
    })

    if (container && renderer.domElement) {
      container.removeChild(renderer.domElement)
    }
    if (renderer) {
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement = null
    }
  }

  return {
    // scene,
    // camera,
    // renderer,
    // OrbitControl,
    // isAnimate,
    // rubiksCube,
    // detectorGrp,
    // selectorGrp,
    containerRect,
    ...cubeLogic,
    ...cubeEvents,
    ...vectorUtils,
    ...cubeAnimation,
    context,
    state,
    cleanup,
    resetCamera,
  }
}
