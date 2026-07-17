import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import type { SlotType } from './game/types'

type ArenaMode = 'home' | 'preview' | 'build' | 'result' | 'repair'

type Arena3DProps = {
  mode: ArenaMode
  activeSlots?: SlotType[]
  target?: string
  eventKey?: number
  result?: 'success' | 'crack'
  className?: string
}

const slotColors: Record<SlotType, number> = {
  claim: 0x5ab6ff,
  reason: 0x62d887,
  evidence: 0xffbd4a,
  warrant: 0xa983ed,
  boundary: 0x39c9bd,
}

const slotPositions: Record<Exclude<SlotType, 'rebuttal'>, [number, number, number]> = {
  claim: [-3.3, .18, .2],
  reason: [-1.1, .18, .2],
  evidence: [1.1, .18, .2],
  warrant: [3.3, .18, .2],
  boundary: [0, .18, 2.35],
}

function material(color: number, emissive = color, intensity = .12) {
  return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: intensity, metalness: .04, roughness: .62 })
}

function edgedBox(size: [number, number, number], color: number, opacity = 1) {
  const group = new THREE.Group()
  const geometry = new THREE.BoxGeometry(...size)
  const surface = material(new THREE.Color(color).lerp(new THREE.Color(0xffffff), .72).getHex(), color, .05)
  surface.transparent = opacity < 1
  surface.opacity = opacity
  const box = new THREE.Mesh(geometry, surface)
  box.castShadow = true
  box.receiveShadow = true
  group.add(box)
  const edgeMaterial = new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(.72), transparent: true, opacity: .55 })
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMaterial))
  return group
}

function buildExaminer() {
  const examiner = new THREE.Group()
  examiner.name = 'examiner'

  const body = new THREE.Mesh(new THREE.SphereGeometry(1.28, 32, 24), material(0x6fd7c1, 0x6fd7c1, .04))
  body.scale.set(1, 1.08, .86)
  body.position.y = 1.2
  body.castShadow = true
  examiner.add(body)

  const belly = new THREE.Mesh(new THREE.SphereGeometry(.86, 28, 18), material(0xfff9e9, 0xffffff, .02))
  belly.scale.set(1, 1.05, .28)
  belly.position.set(0, 1.16, .84)
  examiner.add(belly)

  const head = new THREE.Mesh(new THREE.SphereGeometry(1.02, 32, 24), material(0xffd86a, 0xffd86a, .03))
  head.scale.set(1.06, .94, .94)
  head.position.y = 2.75
  head.castShadow = true
  examiner.add(head)

  const facePatch = new THREE.Mesh(new THREE.SphereGeometry(.78, 28, 18), material(0xfff9e9, 0xffffff, .02))
  facePatch.scale.set(1, .72, .2)
  facePatch.position.set(0, 2.65, .88)
  examiner.add(facePatch)

  ;[-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.15, 20, 14), material(0x32485f, 0x32485f, .05))
    eye.name = side < 0 ? 'coach-eye-left' : 'coach-eye-right'
    eye.position.set(side * .32, 2.76, 1.06)
    eye.scale.set(1, 1.2, .45)
    examiner.add(eye)
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(.11, 16, 10), material(0xff8c91, 0xff8c91, .04))
    cheek.position.set(side * .56, 2.5, 1.01)
    cheek.scale.set(1.35, .62, .35)
    examiner.add(cheek)
    const ear = new THREE.Mesh(new THREE.SphereGeometry(.3, 20, 14), material(0xffc956, 0xffc956, .03))
    ear.position.set(side * .93, 2.84, .08)
    examiner.add(ear)
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(.2, .86, 8, 16), material(0x55c4b0, 0x55c4b0, .03))
    arm.position.set(side * 1.24, 1.35, .04)
    arm.rotation.z = side * -.58
    arm.castShadow = true
    examiner.add(arm)
  })

  const smile = new THREE.Mesh(new THREE.TorusGeometry(.27, .045, 8, 32, Math.PI), material(0x32485f, 0x32485f, .04))
  smile.position.set(0, 2.55, 1.085)
  smile.rotation.z = Math.PI
  examiner.add(smile)

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, .58, 12), material(0x526b83, 0x526b83, .02))
  antenna.position.set(0, 3.82, 0)
  antenna.rotation.z = -.12
  examiner.add(antenna)
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(.17, 16, 12), material(0xff7c78, 0xff7c78, .25))
  antennaTip.name = 'coach-light'
  antennaTip.position.set(-.035, 4.12, 0)
  examiner.add(antennaTip)

  const badge = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .08, 20), material(0x6f83e8, 0x6f83e8, .08))
  badge.rotation.x = Math.PI / 2
  badge.position.set(0, 1.3, 1.13)
  examiner.add(badge)
  return examiner
}

function buildCloud(scale = 1) {
  const cloud = new THREE.Group()
  ;[
    [-.55, 0, 0, .58], [0, .2, 0, .78], [.62, 0, 0, .55], [.12, -.1, .12, .72],
  ].forEach(([x, y, z, radius]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius as number, 20, 14), material(0xffffff, 0xffffff, .03))
    puff.position.set(x as number, y as number, z as number)
    puff.castShadow = true
    cloud.add(puff)
  })
  cloud.scale.setScalar(scale)
  return cloud
}

function buildTree(color: number) {
  const tree = new THREE.Group()
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, 1.05, 10), material(0xb98258, 0xb98258, .02))
  trunk.position.y = .42
  trunk.castShadow = true
  tree.add(trunk)
  const crown = new THREE.Mesh(new THREE.SphereGeometry(.68, 20, 16), material(color, color, .02))
  crown.scale.set(1, .9, 1)
  crown.position.y = 1.25
  crown.castShadow = true
  tree.add(crown)
  return tree
}

export function Arena3D({ mode, activeSlots = [], target, eventKey = 0, result, className = '' }: Arena3DProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    } catch {
      setFailed(true)
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0xccefff, .024)
    const camera = new THREE.PerspectiveCamera(39, 1, .1, 100)
    const cameraPositions: Record<ArenaMode, [number, number, number]> = {
      home: [7.5, 4.9, 12.5],
      preview: [0, 7.1, 12.4],
      build: [0, 7.5, 11.4],
      result: [0, 7.4, 11.8],
      repair: [0, 7.2, 11.4],
    }
    camera.position.set(...cameraPositions[mode])
    camera.lookAt(0, .25, -.4)

    scene.add(new THREE.HemisphereLight(0xeafaff, 0x77b95e, 2.9))
    const keyLight = new THREE.DirectionalLight(0xfff3c4, 4.2)
    keyLight.position.set(-5, 11, 7)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.left = -10
    keyLight.shadow.camera.right = 10
    keyLight.shadow.camera.top = 10
    keyLight.shadow.camera.bottom = -10
    scene.add(keyLight)
    const cyanLight = new THREE.PointLight(0x67d9ff, 12, 18, 2)
    cyanLight.position.set(-4, 3, 2)
    scene.add(cyanLight)
    const enemyLight = new THREE.PointLight(result === 'crack' ? 0xffa36f : 0xffdd75, 14, 14, 2)
    enemyLight.position.set(0, 3.5, -5)
    scene.add(enemyLight)

    const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(7.6, 5.35, 2.5, 12), material(0xe5b980, 0xe5b980, .02))
    islandBase.position.y = -1.55
    islandBase.receiveShadow = true
    islandBase.castShadow = true
    scene.add(islandBase)
    const grassTop = new THREE.Mesh(new THREE.CylinderGeometry(7.68, 7.45, .45, 12), material(0x83d46f, 0x83d46f, .03))
    grassTop.position.y = -.12
    grassTop.receiveShadow = true
    scene.add(grassTop)

    const path = new THREE.Mesh(new THREE.CircleGeometry(6.35, 64), material(0xfff3cf, 0xfff3cf, .02))
    path.rotation.x = -Math.PI / 2
    path.position.y = .12
    path.receiveShadow = true
    scene.add(path)

    const platform = new THREE.Mesh(new THREE.CylinderGeometry(5.72, 5.95, .5, 32), material(0xfffbef, 0xffffff, .03))
    platform.position.y = .13
    platform.receiveShadow = true
    platform.castShadow = true
    scene.add(platform)
    const platformRing = new THREE.Mesh(new THREE.TorusGeometry(5.45, .075, 10, 96), new THREE.MeshBasicMaterial({ color: 0x65c7ed, transparent: true, opacity: .62 }))
    platformRing.rotation.x = Math.PI / 2
    platformRing.position.y = .41
    scene.add(platformRing)

    ;[
      [-6.4, -.1, -4.4, 0x67c786], [-5.2, -.1, -6.2, 0x7fd56f], [5.8, -.1, -4.9, 0x6bcf91], [6.8, -.1, -6.5, 0x93d56c],
    ].forEach(([x, y, z, color], index) => {
      const tree = buildTree(color)
      tree.position.set(x, y, z)
      tree.scale.setScalar(index % 2 ? .82 : 1.06)
      scene.add(tree)
    })

    const clouds: THREE.Group[] = []
    ;[
      [-6.8, 6.2, -8, 1.2], [6.4, 5.4, -9, .95], [1.5, 7.4, -13, 1.45],
    ].forEach(([x, y, z, scale]) => {
      const cloud = buildCloud(scale)
      cloud.position.set(x, y, z)
      scene.add(cloud)
      clouds.push(cloud)
    })

    const rainbow = new THREE.Group()
    ;[0xff7f79, 0xffc95d, 0x70d58e, 0x6bc8f2, 0xa989e8].forEach((color, index) => {
      const arc = new THREE.Mesh(new THREE.TorusGeometry(3.4 - index * .18, .09, 10, 72, Math.PI), material(color, color, .03))
      arc.rotation.z = Math.PI
      rainbow.add(arc)
    })
    rainbow.position.set(0, 3.5, -10)
    rainbow.scale.set(1.35, 1.35, 1.35)
    scene.add(rainbow)

    const examiner = buildExaminer()
    examiner.position.set(0, .05, -5.8)
    examiner.scale.setScalar(mode === 'home' ? 1.02 : .82)
    scene.add(examiner)

    const slots = new Map<SlotType, THREE.Group>()
    ;(Object.entries(slotPositions) as Array<[Exclude<SlotType, 'rebuttal'>, [number, number, number]]>).forEach(([slot, position]) => {
      const group = edgedBox([1.72, .3, 2.12], slotColors[slot], .96)
      group.name = `slot-${slot}`
      group.position.set(...position)
      scene.add(group)
      slots.set(slot, group)

      const beacon = new THREE.Mesh(
        new THREE.RingGeometry(.32, .45, 32),
        new THREE.MeshBasicMaterial({ color: slotColors[slot], side: THREE.DoubleSide, transparent: true, opacity: .72 }),
      )
      beacon.name = 'beacon'
      beacon.rotation.x = -Math.PI / 2
      beacon.position.y = .19
      group.add(beacon)

      if (activeSlots.includes(slot)) {
        const card = edgedBox([1.25, 1.72, .12], slotColors[slot])
        card.name = 'deployed-card'
        card.rotation.x = -.16
        card.position.set(0, 1.02, .05)
        group.add(card)
      }
    })

    for (let index = 0; index < 3; index += 1) {
      const beam = new THREE.Mesh(
        new THREE.CylinderGeometry(.025, .025, .58, 8),
        new THREE.MeshBasicMaterial({ color: 0x72bfe8, transparent: true, opacity: .48 }),
      )
      beam.rotation.z = Math.PI / 2
      beam.position.set(-2.2 + index * 2.2, .38, .2)
      scene.add(beam)
    }

    const energyGeometry = new THREE.BufferGeometry()
    const particleCount = 90
    const points = new Float32Array(particleCount * 3)
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 6 + Math.random() * 7
      const angle = Math.random() * Math.PI * 2
      points[index * 3] = Math.cos(angle) * radius
      points[index * 3 + 1] = Math.random() * 8
      points[index * 3 + 2] = Math.sin(angle) * radius - 2
    }
    energyGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
    const particles = new THREE.Points(energyGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: .09, transparent: true, opacity: .72 }))
    scene.add(particles)

    const targetSlot = [...slots.entries()].find(([slot]) => target?.toLowerCase().includes(slot))?.[1]
    const pointer = new THREE.Vector2()
    const pointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width - .5) * 2
      pointer.y = ((event.clientY - rect.top) / rect.height - .5) * 2
    }
    host.addEventListener('pointermove', pointerMove)

    let frame = 0
    let stopped = false
    const startedAt = performance.now()
    const eventStart = 0
    const render = () => {
      if (stopped) return
      const time = (performance.now() - startedAt) / 1000
      examiner.position.y = .05 + Math.sin(time * 1.8) * .13
      examiner.rotation.y = Math.sin(time * .8) * .1
      examiner.rotation.z = Math.sin(time * 1.15) * .018
      const coachLight = examiner.getObjectByName('coach-light') as THREE.Mesh | undefined
      if (coachLight) (coachLight.material as THREE.MeshStandardMaterial).emissiveIntensity = .18 + (Math.sin(time * 3.2) + 1) * .18
      platformRing.rotation.z = time * .045
      particles.rotation.y = time * .012
      clouds.forEach((cloud, index) => { cloud.position.x += Math.sin(time * .32 + index) * .0015 })
      slots.forEach((slot) => {
        const beacon = slot.getObjectByName('beacon') as THREE.Mesh | undefined
        if (beacon) beacon.scale.setScalar(1 + Math.sin(time * 2.6 + slot.position.x) * .14)
        const deployed = slot.getObjectByName('deployed-card')
        if (deployed) deployed.position.y = 1.02 + Math.sin(time * 2.2 + slot.position.x) * .08
      })
      if (targetSlot) {
        const scale = 1 + Math.sin(time * 5.5) * .055
        targetSlot.scale.set(scale, 1, scale)
      }
      const eventAge = time - eventStart
      if (eventKey > 0 && eventAge < 1.2) {
        const wave = Math.sin(Math.min(1, eventAge / 1.2) * Math.PI)
        cyanLight.intensity = 12 + wave * 24
        camera.position.z = cameraPositions[mode][2] - wave * .45
      }
      camera.position.x += (cameraPositions[mode][0] + pointer.x * .24 - camera.position.x) * .025
      camera.position.y += (cameraPositions[mode][1] - pointer.y * .12 - camera.position.y) * .025
      camera.lookAt(0, .25, -.4)
      renderer.render(scene, camera)
      frame = requestAnimationFrame(render)
    }

    const resize = () => {
      const width = Math.max(host.clientWidth, 1)
      const height = Math.max(host.clientHeight, 1)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()
    render()

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      host.removeEventListener('pointermove', pointerMove)
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points) {
          object.geometry.dispose()
          const objectMaterial = object.material
          if (Array.isArray(objectMaterial)) objectMaterial.forEach((item) => item.dispose())
          else objectMaterial.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [activeSlots.join(','), eventKey, mode, result, target])

  return <div ref={hostRef} className={`arena-3d ${className} ${failed ? 'webgl-failed' : ''}`} aria-hidden="true">
    {failed && <span>3D ARENA OFFLINE</span>}
  </div>
}
