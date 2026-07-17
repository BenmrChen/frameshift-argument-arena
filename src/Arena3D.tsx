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
  claim: 0x58b9ff,
  reason: 0x78e59a,
  evidence: 0xffbe46,
  warrant: 0xc095ff,
  boundary: 0x42ddcf,
}

const slotPositions: Record<Exclude<SlotType, 'rebuttal'>, [number, number, number]> = {
  claim: [-3.3, .18, .2],
  reason: [-1.1, .18, .2],
  evidence: [1.1, .18, .2],
  warrant: [3.3, .18, .2],
  boundary: [0, .18, 2.35],
}

function material(color: number, emissive = color, intensity = .12) {
  return new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: intensity, metalness: .72, roughness: .28 })
}

function edgedBox(size: [number, number, number], color: number, opacity = 1) {
  const group = new THREE.Group()
  const geometry = new THREE.BoxGeometry(...size)
  const surface = material(0x071a20, color, .2)
  surface.transparent = opacity < 1
  surface.opacity = opacity
  const box = new THREE.Mesh(geometry, surface)
  box.castShadow = true
  box.receiveShadow = true
  group.add(box)
  const edgeMaterial = new THREE.LineBasicMaterial({ color, transparent: true, opacity: .85 })
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), edgeMaterial))
  return group
}

function buildExaminer() {
  const examiner = new THREE.Group()
  examiner.name = 'examiner'

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.7, 1.9, 6), material(0x101c25, 0xff4f48, .08))
  torso.position.y = 1.05
  torso.castShadow = true
  examiner.add(torso)

  const collar = new THREE.Mesh(new THREE.TorusGeometry(1.06, .12, 8, 6), material(0x2b3039, 0xff665c, .45))
  collar.rotation.x = Math.PI / 2
  collar.position.y = 1.92
  examiner.add(collar)

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(.9, 0), material(0x111923, 0xff544d, .16))
  head.scale.set(.83, 1.05, .76)
  head.position.y = 2.72
  head.castShadow = true
  examiner.add(head)

  const visor = new THREE.Mesh(new THREE.BoxGeometry(1.05, .16, .12), material(0xff897f, 0xff3b32, 2.8))
  visor.name = 'examiner-visor'
  visor.position.set(0, 2.83, .69)
  examiner.add(visor)

  for (let index = -1; index <= 1; index += 1) {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(.16, .95 + (index === 0 ? .35 : 0), 4), material(0x5d1f28, 0xff5048, .72))
    crest.position.set(index * .34, 3.73 + (index === 0 ? .18 : 0), 0)
    examiner.add(crest)
  }

  const leftShoulder = new THREE.Mesh(new THREE.BoxGeometry(1.45, .34, 1), material(0x151f29, 0xff6257, .1))
  leftShoulder.rotation.z = -.18
  leftShoulder.position.set(-1.35, 1.55, 0)
  leftShoulder.castShadow = true
  examiner.add(leftShoulder)
  const rightShoulder = leftShoulder.clone()
  rightShoulder.rotation.z = .18
  rightShoulder.position.x = 1.35
  examiner.add(rightShoulder)

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, .035, 8, 64),
    new THREE.MeshBasicMaterial({ color: 0xff665d, transparent: true, opacity: .48 }),
  )
  halo.rotation.x = Math.PI / 2
  halo.position.y = 2.35
  examiner.add(halo)
  return examiner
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
    scene.fog = new THREE.FogExp2(mode === 'result' ? 0x061b19 : 0x031219, .038)
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100)
    const cameraPositions: Record<ArenaMode, [number, number, number]> = {
      home: [7.8, 5.2, 11.5],
      preview: [0, 7.3, 11.5],
      build: [0, 7.7, 10.4],
      result: [0, 7.8, 10.8],
      repair: [0, 7.2, 10.2],
    }
    camera.position.set(...cameraPositions[mode])
    camera.lookAt(0, .25, -.4)

    scene.add(new THREE.HemisphereLight(0x8eeeff, 0x061016, 1.45))
    const keyLight = new THREE.DirectionalLight(0xffd38c, 3.4)
    keyLight.position.set(5, 10, 7)
    keyLight.castShadow = true
    keyLight.shadow.mapSize.set(1024, 1024)
    keyLight.shadow.camera.left = -10
    keyLight.shadow.camera.right = 10
    keyLight.shadow.camera.top = 10
    keyLight.shadow.camera.bottom = -10
    scene.add(keyLight)
    const cyanLight = new THREE.PointLight(0x45f3dc, 18, 18, 2)
    cyanLight.position.set(-4, 3, 2)
    scene.add(cyanLight)
    const enemyLight = new THREE.PointLight(result === 'success' ? 0x51f3c8 : 0xff544d, 22, 14, 2)
    enemyLight.position.set(0, 3.5, -5)
    scene.add(enemyLight)

    const floor = new THREE.Mesh(new THREE.CircleGeometry(13, 72), material(0x05131a, 0x083b43, .06))
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -.31
    floor.receiveShadow = true
    scene.add(floor)
    const grid = new THREE.GridHelper(24, 28, 0x2eccc0, 0x16454a)
    grid.position.y = -.29
    const gridMaterials = Array.isArray(grid.material) ? grid.material : [grid.material]
    gridMaterials.forEach((item) => { item.transparent = true; item.opacity = .28 })
    scene.add(grid)

    const platform = new THREE.Mesh(new THREE.CylinderGeometry(6.15, 6.7, .62, 8), material(0x071b22, 0x36d5c8, .16))
    platform.position.y = -.02
    platform.receiveShadow = true
    platform.castShadow = true
    scene.add(platform)
    const platformRing = new THREE.Mesh(new THREE.TorusGeometry(5.9, .045, 8, 96), new THREE.MeshBasicMaterial({ color: 0x58f4df, transparent: true, opacity: .72 }))
    platformRing.rotation.x = Math.PI / 2
    platformRing.position.y = .31
    scene.add(platformRing)

    for (let x = -10; x <= 10; x += 4) {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(.42, 3.8 + Math.abs(x % 3), .42), material(0x07151c, x < 0 ? 0x2bc5c0 : 0xff9d4c, .18))
      tower.position.set(x, 1.6, -8 - Math.abs(x) * .14)
      tower.castShadow = true
      scene.add(tower)
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(.26), new THREE.MeshBasicMaterial({ color: x < 0 ? 0x58f4df : 0xffb252 }))
      cap.position.set(x, tower.position.y + tower.geometry.parameters.height / 2 + .28, tower.position.z)
      scene.add(cap)
    }

    const examiner = buildExaminer()
    examiner.position.set(0, -.1, -6.15)
    examiner.scale.setScalar(mode === 'home' ? 1.08 : .86)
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
        new THREE.MeshBasicMaterial({ color: 0x53eedb, transparent: true, opacity: .55 }),
      )
      beam.rotation.z = Math.PI / 2
      beam.position.set(-2.2 + index * 2.2, .38, .2)
      scene.add(beam)
    }

    const energyGeometry = new THREE.BufferGeometry()
    const particleCount = 180
    const points = new Float32Array(particleCount * 3)
    for (let index = 0; index < particleCount; index += 1) {
      const radius = 7 + Math.random() * 6
      const angle = Math.random() * Math.PI * 2
      points[index * 3] = Math.cos(angle) * radius
      points[index * 3 + 1] = Math.random() * 8
      points[index * 3 + 2] = Math.sin(angle) * radius - 2
    }
    energyGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3))
    const particles = new THREE.Points(energyGeometry, new THREE.PointsMaterial({ color: 0x87fff2, size: .045, transparent: true, opacity: .65 }))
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
      examiner.position.y = -.1 + Math.sin(time * 1.3) * .09
      examiner.rotation.y = Math.sin(time * .55) * .055
      const visor = examiner.getObjectByName('examiner-visor') as THREE.Mesh | undefined
      if (visor) (visor.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.2 + Math.sin(time * 4) * .7
      platformRing.rotation.z = time * .055
      particles.rotation.y = time * .018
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
        cyanLight.intensity = 18 + wave * 55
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
