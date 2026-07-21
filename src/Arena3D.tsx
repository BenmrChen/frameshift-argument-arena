import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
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

type SceneController = {
  update: (activeSlots: SlotType[], eventKey: number, target?: string) => void
}

type AnimationItem = {
  object: THREE.Object3D
  kind: 'spin' | 'counter-spin' | 'bob' | 'pulse' | 'sway'
  speed?: number
  amount?: number
  phase?: number
  baseY?: number
  baseRotation?: number
}

type BuildAnimation = {
  object: THREE.Object3D
  startedAt: number
  baseY: number
}

const assetUrls = {
  bridge: '/assets/kenney/nature/bridge_woodRound.glb',
  flower: '/assets/kenney/nature/flower_yellowB.glb',
  bush: '/assets/kenney/nature/plant_bushDetailed.glb',
  rock: '/assets/kenney/nature/rock_largeB.glb',
  mushrooms: '/assets/kenney/nature/mushroom_redGroup.glb',
  tree: '/assets/kenney/nature/tree_detailed.glb',
  pine: '/assets/kenney/nature/tree_pineTallA_detailed.glb',
  fenceGate: '/assets/kenney/fantasy-town/fence-gate.glb',
  fountain: '/assets/kenney/fantasy-town/fountain-round-detail.glb',
  hedgeGate: '/assets/kenney/fantasy-town/hedge-large-gate.glb',
  lantern: '/assets/kenney/fantasy-town/lantern.glb',
  stairs: '/assets/kenney/fantasy-town/stairs-wide-stone-handrail.glb',
  crookedTree: '/assets/kenney/fantasy-town/tree-crooked.glb',
  watermill: '/assets/kenney/fantasy-town/watermill-wide.glb',
  wheel: '/assets/kenney/fantasy-town/wheel.glb',
  windmill: '/assets/kenney/fantasy-town/windmill.glb',
  alien: '/assets/kenney/space/alien.glb',
  astronaut: '/assets/kenney/space/astronautA.glb',
  gate: '/assets/kenney/space/gate_complex.glb',
  observatory: '/assets/kenney/space/hangar_roundGlass.glb',
  generator: '/assets/kenney/space/machine_generatorLarge.glb',
  relay: '/assets/kenney/space/machine_wireless.glb',
  crystals: '/assets/kenney/space/rock_crystalsLargeA.glb',
  dish: '/assets/kenney/space/satelliteDish_detailed.glb',
  flag: '/assets/kenney/prototype/flag.glb',
  shield: '/assets/kenney/prototype/weapon-shield.glb',
} as const

type AssetKey = keyof typeof assetUrls
type AssetLibrary = Map<AssetKey, THREE.Object3D>
let assetLibraryPromise: Promise<AssetLibrary> | null = null

const slotColors: Record<Exclude<SlotType, 'rebuttal'>, number> = {
  claim: 0x56aaf2,
  reason: 0x4cc779,
  evidence: 0xffbd43,
  warrant: 0x9574e8,
  boundary: 0x31c4b3,
}

const slotPositions: Record<Exclude<SlotType, 'rebuttal'>, [number, number, number]> = {
  claim: [-4.05, .52, .15],
  reason: [-1.42, .52, .15],
  evidence: [1.42, .52, .15],
  warrant: [4.05, .52, .15],
  boundary: [0, .52, 2.85],
}

const monumentSlots = Object.keys(slotPositions) as Array<Exclude<SlotType, 'rebuttal'>>

function toyMaterial(color: number, options: Partial<THREE.MeshStandardMaterialParameters> = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: .68,
    metalness: .02,
    ...options,
  })
}

function mesh(
  geometry: THREE.BufferGeometry,
  color: number,
  position: [number, number, number] = [0, 0, 0],
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
) {
  const object = new THREE.Mesh(geometry, toyMaterial(color, options))
  object.position.set(...position)
  object.castShadow = true
  object.receiveShadow = true
  object.userData.owned = true
  return object
}

function prepareModel(object: THREE.Object3D, tint?: number, tintAmount = 0) {
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    child.castShadow = true
    child.receiveShadow = true
    if (Array.isArray(child.material)) {
      child.material = child.material.map((material) => material.clone())
    } else {
      child.material = child.material.clone()
    }
    const materials = Array.isArray(child.material) ? child.material : [child.material]
    materials.forEach((material) => {
      if (material instanceof THREE.MeshStandardMaterial) {
        material.roughness = Math.max(.52, material.roughness)
        material.metalness = Math.min(.18, material.metalness)
        if (tint !== undefined && tintAmount > 0) material.color.lerp(new THREE.Color(tint), tintAmount)
      }
    })
  })
}

function fittedModel(
  assets: AssetLibrary,
  key: AssetKey,
  size: number,
  position: [number, number, number] = [0, 0, 0],
  rotationY = 0,
  tint?: number,
  tintAmount = 0,
) {
  const source = assets.get(key)
  if (!source) return new THREE.Group()
  const object = source.clone(true)
  prepareModel(object, tint, tintAmount)
  const initialBox = new THREE.Box3().setFromObject(object)
  const initialSize = initialBox.getSize(new THREE.Vector3())
  const maximum = Math.max(initialSize.x, initialSize.y, initialSize.z, .001)
  object.scale.setScalar(size / maximum)
  object.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(object)
  const center = box.getCenter(new THREE.Vector3())
  object.position.set(
    position[0] - center.x,
    position[1] - box.min.y,
    position[2] - center.z,
  )
  object.rotation.y = rotationY
  return object
}

async function createAssetLibrary() {
  const loader = new GLTFLoader()
  const library: AssetLibrary = new Map()
  await Promise.all((Object.entries(assetUrls) as Array<[AssetKey, string]>).map(async ([key, url]) => {
    try {
      const gltf = await loader.loadAsync(url)
      library.set(key, gltf.scene)
    } catch {
      // A missing prop should not take down the playable scene.
    }
  }))
  return library
}

function loadAssets() {
  assetLibraryPromise ??= createAssetLibrary()
  return assetLibraryPromise
}

function createSky() {
  const geometry = new THREE.SphereGeometry(55, 32, 18)
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x5fc9ef) },
      horizonColor: { value: new THREE.Color(0xdaf5ff) },
      lowerColor: { value: new THREE.Color(0xfff2cc) },
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 lowerColor;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition).y;
        vec3 color = mix(lowerColor, horizonColor, smoothstep(-0.18, 0.12, h));
        color = mix(color, topColor, smoothstep(0.05, 0.72, h));
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  })
  const sky = new THREE.Mesh(geometry, material)
  sky.userData.owned = true
  return sky
}

function createCloud(scale = 1) {
  const cloud = new THREE.Group()
  const cloudMaterial = toyMaterial(0xffffff, { roughness: .9 })
  ;[
    [-.8, 0, 0, .72], [-.15, .25, .05, .94], [.75, .02, 0, .66], [.2, -.15, .2, .82],
  ].forEach(([x, y, z, radius]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(radius, 18, 12), cloudMaterial)
    puff.position.set(x, y, z)
    puff.castShadow = true
    cloud.add(puff)
  })
  cloud.scale.setScalar(scale)
  return cloud
}

function createIsland(radius: number, depth: number, topColor = 0x76c85b, sideColor = 0xa46f4b) {
  const island = new THREE.Group()
  const side = mesh(new THREE.CylinderGeometry(radius * .95, radius * .65, depth, 14), sideColor, [0, -depth / 2, 0])
  side.geometry.rotateY(Math.PI / 14)
  island.add(side)
  const lower = mesh(new THREE.CylinderGeometry(radius * .68, radius * .18, depth * .9, 10), 0x765542, [0, -depth * 1.15, 0])
  lower.geometry.rotateY(Math.PI / 10)
  island.add(lower)
  const top = mesh(new THREE.CylinderGeometry(radius, radius * .96, .42, 18), topColor, [0, .08, 0])
  island.add(top)
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius * .91, .09, 8, 72),
    toyMaterial(0xa7e17d, { roughness: .78 }),
  )
  rim.rotation.x = Math.PI / 2
  rim.position.y = .31
  rim.castShadow = true
  rim.userData.owned = true
  island.add(rim)
  return island
}

function createPath(points: THREE.Vector3[], color = 0xf5d58a, width = .18) {
  const curve = new THREE.CatmullRomCurve3(points)
  const path = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 72, width, 8, false),
    toyMaterial(color, { roughness: .72 }),
  )
  path.castShadow = true
  path.receiveShadow = true
  path.userData.owned = true
  return path
}

function createRouteNodes(points: THREE.Vector3[], color = 0xffc94a) {
  const group = new THREE.Group()
  points.forEach((point, index) => {
    const outer = mesh(new THREE.CylinderGeometry(.32, .38, .18, 10), index === 0 ? 0xff725f : 0xffffff, [point.x, point.y, point.z])
    const inner = mesh(new THREE.CylinderGeometry(.16, .16, .2, 10), color, [point.x, point.y + .1, point.z], { emissive: color, emissiveIntensity: index === 0 ? .55 : .12 })
    group.add(outer, inner)
  })
  return group
}

function createFoundation(slot: Exclude<SlotType, 'rebuttal'>) {
  const color = slotColors[slot]
  const group = new THREE.Group()
  group.name = `foundation-${slot}`
  group.position.set(...slotPositions[slot])

  const plinth = mesh(new THREE.CylinderGeometry(1.08, 1.2, .34, 10), 0xf7e8c8, [0, 0, 0])
  const inset = mesh(new THREE.CylinderGeometry(.91, .98, .16, 10), new THREE.Color(color).lerp(new THREE.Color(0xffffff), .56).getHex(), [0, .23, 0])
  const ringMaterial = toyMaterial(color, { emissive: color, emissiveIntensity: .12 })
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.78, .075, 8, 40), ringMaterial)
  ring.name = 'focus-ring'
  ring.rotation.x = Math.PI / 2
  ring.position.y = .34
  ring.userData.owned = true
  group.add(plinth, inset, ring)

  if (slot === 'claim') {
    group.add(mesh(new THREE.CylinderGeometry(.08, .1, .75, 8), color, [0, .67, 0]))
    const pennant = mesh(new THREE.ConeGeometry(.28, .58, 3), color, [.2, .91, 0])
    pennant.rotation.z = -Math.PI / 2
    group.add(pennant)
  }
  if (slot === 'reason') {
    const socket = new THREE.Mesh(new THREE.TorusGeometry(.36, .12, 8, 18), toyMaterial(color))
    socket.position.y = .52
    socket.rotation.x = Math.PI / 2
    socket.userData.owned = true
    group.add(socket)
  }
  if (slot === 'evidence') {
    const lens = mesh(new THREE.OctahedronGeometry(.35, 0), color, [0, .72, 0], { emissive: color, emissiveIntensity: .2 })
    group.add(lens)
  }
  if (slot === 'warrant') {
    group.add(mesh(new THREE.CylinderGeometry(.12, .16, .72, 8), color, [-.43, .62, 0]))
    group.add(mesh(new THREE.CylinderGeometry(.12, .16, .72, 8), color, [.43, .62, 0]))
    const arch = new THREE.Mesh(new THREE.TorusGeometry(.44, .08, 8, 24, Math.PI), toyMaterial(color, { emissive: color, emissiveIntensity: .14 }))
    arch.rotation.z = Math.PI
    arch.position.y = .9
    arch.userData.owned = true
    group.add(arch)
  }
  if (slot === 'boundary') {
    group.add(mesh(new THREE.BoxGeometry(.18, .75, .18), color, [-.45, .65, 0]))
    group.add(mesh(new THREE.BoxGeometry(.18, .75, .18), color, [.45, .65, 0]))
    group.add(mesh(new THREE.BoxGeometry(1.05, .14, .2), color, [0, 1, 0]))
  }
  return group
}

function addGlowOrb(group: THREE.Group, color: number, position: [number, number, number], radius = .14) {
  const orb = mesh(new THREE.SphereGeometry(radius, 16, 12), color, position, { emissive: color, emissiveIntensity: .75, roughness: .3 })
  group.add(orb)
  return orb
}

function createClaimMonument(assets: AssetLibrary, animated: AnimationItem[]) {
  const group = new THREE.Group()
  const accent = slotColors.claim
  const windmill = fittedModel(assets, 'windmill', 2.8, [0, .06, 0], Math.PI * .1, accent, .08)
  group.add(windmill)
  const stairs = fittedModel(assets, 'stairs', 1.5, [0, 0, 1.05], Math.PI, accent, .06)
  group.add(stairs)
  const flag = fittedModel(assets, 'flag', 1.65, [.72, 1.2, .12], 0, accent, .5)
  group.add(flag)
  const beacon = new THREE.Mesh(new THREE.TorusGeometry(.52, .07, 8, 36), toyMaterial(accent, { emissive: accent, emissiveIntensity: .4 }))
  beacon.position.set(0, 2.55, 0)
  beacon.rotation.x = Math.PI / 2
  beacon.userData.owned = true
  group.add(beacon)
  addGlowOrb(group, accent, [0, 2.55, 0], .16)
  animated.push({ object: beacon, kind: 'spin', speed: .9 })
  return group
}

function createReasonMonument(assets: AssetLibrary, animated: AnimationItem[]) {
  const group = new THREE.Group()
  const accent = slotColors.reason
  const mill = fittedModel(assets, 'watermill', 2.55, [0, .04, -.05], -.24, accent, .07)
  group.add(mill)
  const bridge = fittedModel(assets, 'bridge', 1.55, [0, .16, 1.02], Math.PI / 2, accent, .1)
  group.add(bridge)
  const wheelA = fittedModel(assets, 'wheel', .92, [-.72, .92, .35], Math.PI / 2, accent, .28)
  const wheelB = fittedModel(assets, 'wheel', .7, [.7, 1.16, .24], Math.PI / 2, 0xffc94a, .24)
  group.add(wheelA, wheelB)
  animated.push({ object: wheelA, kind: 'spin', speed: .65 }, { object: wheelB, kind: 'counter-spin', speed: .9 })
  return group
}

function createEvidenceMonument(assets: AssetLibrary, animated: AnimationItem[]) {
  const group = new THREE.Group()
  const accent = slotColors.evidence
  group.add(fittedModel(assets, 'observatory', 2.25, [0, .03, 0], 0, accent, .06))
  const dish = fittedModel(assets, 'dish', 1.35, [.12, 1.25, -.02], -.5, accent, .14)
  group.add(dish)
  group.add(fittedModel(assets, 'crystals', .9, [-.72, .12, .68], .3, accent, .12))
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(.75, .035, 8, 48), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .8 }))
  orbit.position.y = 2.18
  orbit.rotation.x = 1.08
  orbit.userData.owned = true
  group.add(orbit)
  ;[-1, 1].forEach((side) => addGlowOrb(group, side < 0 ? 0x58b8ff : accent, [side * .64, 2.18, side * .16], .11))
  animated.push({ object: dish, kind: 'sway', speed: .7, amount: .22, baseRotation: dish.rotation.y }, { object: orbit, kind: 'spin', speed: .7 })
  return group
}

function createWarrantMonument(assets: AssetLibrary, animated: AnimationItem[]) {
  const group = new THREE.Group()
  const accent = slotColors.warrant
  const bridge = fittedModel(assets, 'bridge', 2.25, [0, .08, .38], Math.PI / 2, accent, .16)
  group.add(bridge)
  group.add(fittedModel(assets, 'generator', 1.25, [-.78, .1, -.28], .1, accent, .2))
  group.add(fittedModel(assets, 'generator', 1.25, [.78, .1, -.28], -.1, accent, .2))
  const relayA = fittedModel(assets, 'relay', .95, [-.76, .95, -.3], 0, accent, .26)
  const relayB = fittedModel(assets, 'relay', .95, [.76, .95, -.3], Math.PI, accent, .26)
  group.add(relayA, relayB)
  const arc = new THREE.Mesh(new THREE.TorusGeometry(.78, .055, 8, 42, Math.PI), new THREE.MeshBasicMaterial({ color: 0xc9b9ff, transparent: true, opacity: .92 }))
  arc.position.set(0, 1.72, -.28)
  arc.rotation.z = Math.PI
  arc.userData.owned = true
  group.add(arc)
  addGlowOrb(group, accent, [0, 1.72, -.28], .13)
  animated.push({ object: arc, kind: 'pulse', speed: 2.2, amount: .16 })
  return group
}

function createBoundaryMonument(assets: AssetLibrary, animated: AnimationItem[]) {
  const group = new THREE.Group()
  const accent = slotColors.boundary
  group.add(fittedModel(assets, 'gate', 2.2, [0, .02, 0], 0, accent, .18))
  group.add(fittedModel(assets, 'hedgeGate', 1.9, [0, .04, .52], Math.PI, accent, .08))
  const shield = fittedModel(assets, 'shield', .82, [0, 1.48, .18], 0, accent, .5)
  group.add(shield)
  group.add(fittedModel(assets, 'fenceGate', 1.2, [0, .04, 1], Math.PI, accent, .14))
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.52, .045, 8, 36), new THREE.MeshBasicMaterial({ color: accent, transparent: true, opacity: .75 }))
  halo.position.set(0, 1.58, .17)
  halo.userData.owned = true
  group.add(halo)
  animated.push({ object: shield, kind: 'bob', speed: 1.5, amount: .08, baseY: shield.position.y }, { object: halo, kind: 'pulse', speed: 1.8, amount: .12 })
  return group
}

function createMonument(slot: Exclude<SlotType, 'rebuttal'>, assets: AssetLibrary, animated: AnimationItem[]) {
  const monument = {
    claim: createClaimMonument,
    reason: createReasonMonument,
    evidence: createEvidenceMonument,
    warrant: createWarrantMonument,
    boundary: createBoundaryMonument,
  }[slot](assets, animated)
  monument.name = `monument-${slot}`
  monument.position.set(slotPositions[slot][0], .83, slotPositions[slot][2])
  monument.scale.setScalar(.84)
  return monument
}

function turnIntoBuildMaquette<T extends THREE.Object3D>(object: T, color: number): T {
  object.name = `${object.name}-maquette`
  const accent = new THREE.Color(color)
  const warmClay = new THREE.Color(0xfff2cf).lerp(accent, .34)
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const maquetteMaterial = (material: THREE.Material) => {
      const clone = material.clone()
      clone.transparent = false
      clone.opacity = 1
      clone.depthWrite = true
      clone.depthTest = true
      if (clone instanceof THREE.MeshStandardMaterial) {
        clone.color.lerp(warmClay, .76)
        clone.emissive.copy(accent)
        clone.emissiveIntensity = .035
        clone.roughness = .88
        clone.metalness = 0
      }
      if (clone instanceof THREE.MeshBasicMaterial) clone.color.copy(warmClay)
      return clone
    }
    child.material = Array.isArray(child.material)
      ? child.material.map(maquetteMaterial)
      : maquetteMaterial(child.material)
    child.castShadow = true
    child.receiveShadow = true
    child.renderOrder = 0
  })
  return object
}

function createCoach(assets: AssetLibrary, animated: AnimationItem[], large = false) {
  const coach = new THREE.Group()
  coach.name = 'coach-nova'
  const astronaut = fittedModel(assets, 'astronaut', large ? 3.25 : 2.35, [0, 0, 0], Math.PI, 0xffd157, .14)
  coach.add(astronaut)
  const backpack = mesh(new THREE.SphereGeometry(.36, 18, 12), 0x8b6dde, [0, 1.05, -.44], { emissive: 0x8b6dde, emissiveIntensity: .12 })
  backpack.scale.set(1.1, .8, .45)
  coach.add(backpack)
  const halo = new THREE.Mesh(new THREE.TorusGeometry(.56, .055, 8, 42), new THREE.MeshBasicMaterial({ color: 0xffc94a, transparent: true, opacity: .9 }))
  halo.position.y = large ? 2.92 : 2.18
  halo.rotation.x = Math.PI / 2
  halo.userData.owned = true
  coach.add(halo)
  const questionOrb = addGlowOrb(coach, 0xff725f, [large ? .9 : .72, large ? 2.42 : 1.8, .12], large ? .17 : .13)
  animated.push(
    { object: coach, kind: 'bob', speed: 1.15, amount: large ? .13 : .09, baseY: coach.position.y },
    { object: halo, kind: 'spin', speed: .7 },
    { object: questionOrb, kind: 'pulse', speed: 2.4, amount: .16 },
  )
  return coach
}

function scatterProps(parent: THREE.Group, assets: AssetLibrary, animated: AnimationItem[], count = 12, radius = 6.4) {
  const choices: AssetKey[] = ['tree', 'pine', 'bush', 'rock', 'flower', 'mushrooms', 'crookedTree', 'lantern']
  for (let index = 0; index < count; index += 1) {
    const angle = (index / count) * Math.PI * 2 + (index % 3) * .17
    const distance = radius * (.72 + (index % 4) * .07)
    const key = choices[index % choices.length]
    const size = key === 'tree' || key === 'pine' || key === 'crookedTree' ? 1.4 + (index % 3) * .22 : .55 + (index % 2) * .2
    const prop = fittedModel(assets, key, size, [Math.cos(angle) * distance, .32, Math.sin(angle) * distance], -angle + Math.PI / 2)
    parent.add(prop)
    if (key === 'lantern') animated.push({ object: prop, kind: 'pulse', speed: 1.8, amount: .04 })
  }
}

function buildHomeWorld(root: THREE.Group, assets: AssetLibrary, animated: AnimationItem[]) {
  const central = createIsland(5.4, 1.8)
  central.position.set(0, -.15, -1.5)
  root.add(central)
  const left = createIsland(3.15, 1.55, 0x62bd62, 0x8d6148)
  left.position.set(-6.15, .48, -3.7)
  left.rotation.y = -.24
  root.add(left)
  const right = createIsland(3.25, 1.65, 0x8ccb5d, 0xa66b4b)
  right.position.set(6.05, .1, -4.2)
  right.rotation.y = .18
  root.add(right)
  const front = createIsland(2.45, 1.35, 0x73cfa4, 0x8b654c)
  front.position.set(5.2, -.35, 2.45)
  root.add(front)

  const routePoints = [
    new THREE.Vector3(-6.2, .93, -3.5),
    new THREE.Vector3(-3.5, .55, -2.3),
    new THREE.Vector3(-1.1, .35, -1.5),
    new THREE.Vector3(1.8, .35, -1.8),
    new THREE.Vector3(5.7, .55, -4),
  ]
  root.add(createPath(routePoints, 0xffd36d, .14))
  root.add(createRouteNodes(routePoints))

  const claim = createClaimMonument(assets, animated)
  claim.position.set(-6.05, 1.02, -3.82)
  claim.scale.setScalar(1.05)
  root.add(claim)
  const evidence = createEvidenceMonument(assets, animated)
  evidence.position.set(6.08, .57, -4.15)
  evidence.scale.setScalar(1.12)
  root.add(evidence)
  const reason = createReasonMonument(assets, animated)
  reason.position.set(-1.05, .35, -1.4)
  reason.scale.setScalar(1.05)
  root.add(reason)
  const boundary = createBoundaryMonument(assets, animated)
  boundary.position.set(5.22, .18, 2.35)
  boundary.scale.setScalar(.96)
  root.add(boundary)

  const coach = createCoach(assets, animated, true)
  coach.position.set(2.7, .35, -1.05)
  coach.rotation.y = -.22
  root.add(coach)
  const companion = fittedModel(assets, 'alien', 1.05, [4.05, .35, -.82], Math.PI, 0x44c98b, .08)
  root.add(companion)
  animated.push({ object: companion, kind: 'bob', speed: 1.65, amount: .1, baseY: companion.position.y, phase: 1.2 })

  ;[
    [-8, 1.05, -4.8, 'pine', 1.8], [-4.25, .35, -1.4, 'tree', 1.55], [.9, .35, -4.4, 'tree', 1.75],
    [3.7, .35, -3.2, 'bush', .75], [7.7, .6, -4.9, 'crookedTree', 1.55], [5.8, .16, 2.9, 'tree', 1.35],
  ].forEach(([x, y, z, key, size]) => root.add(fittedModel(assets, key as AssetKey, size as number, [x as number, y as number, z as number], (x as number) * .12)))

  return coach
}

function buildWorkshopWorld(root: THREE.Group, assets: AssetLibrary, animated: AnimationItem[]) {
  const island = createIsland(8.4, 2.05, 0x78c95b, 0x97664a)
  island.position.y = -.28
  root.add(island)

  const plaza = mesh(new THREE.CylinderGeometry(6.75, 6.95, .34, 18), 0xf5d89a, [0, .22, .35])
  root.add(plaza)
  const slate = mesh(new THREE.BoxGeometry(10.9, .28, 5.35), 0x294463, [0, .5, .62], { roughness: .82 })
  slate.rotation.y = 0
  root.add(slate)
  const border = new THREE.Mesh(new THREE.BoxGeometry(11.35, .25, 5.8), toyMaterial(0xfff2cf, { roughness: .7 }))
  border.position.set(0, .38, .62)
  border.castShadow = true
  border.receiveShadow = true
  border.userData.owned = true
  root.add(border)
  root.remove(slate)
  root.add(border, slate)

  const connectionPoints = [slotPositions.claim, slotPositions.reason, slotPositions.evidence, slotPositions.warrant]
  for (let index = 0; index < connectionPoints.length - 1; index += 1) {
    const from = connectionPoints[index]
    const to = connectionPoints[index + 1]
    const connection = createPath([
      new THREE.Vector3(from[0] + .8, .88, from[2]),
      new THREE.Vector3((from[0] + to[0]) / 2, .94, from[2]),
      new THREE.Vector3(to[0] - .8, .88, to[2]),
    ], 0x6fd7f0, .045)
    connection.name = `connection-${index}`
    root.add(connection)
    animated.push({ object: connection, kind: 'pulse', speed: 1.6, amount: .035, phase: index * .4 })
  }
  const boundaryPath = createPath([
    new THREE.Vector3(1.2, .88, .2),
    new THREE.Vector3(.72, .95, 1.55),
    new THREE.Vector3(0, .88, 2.28),
  ], 0x5cd4c5, .045)
  root.add(boundaryPath)

  const foundations = new Map<Exclude<SlotType, 'rebuttal'>, THREE.Group>()
  const maquettes = new Map<Exclude<SlotType, 'rebuttal'>, THREE.Group>()
  monumentSlots.forEach((slot) => {
    const foundation = createFoundation(slot)
    foundations.set(slot, foundation)
    root.add(foundation)
    const maquette = turnIntoBuildMaquette(createMonument(slot, assets, animated), slotColors[slot])
    maquette.scale.setScalar(.72)
    maquette.position.y = .78
    maquettes.set(slot, maquette)
    root.add(maquette)
  })

  const coach = createCoach(assets, animated)
  coach.position.set(-5.75, .58, -3.62)
  coach.rotation.y = .25
  root.add(coach)
  const companion = fittedModel(assets, 'alien', 1.0, [-4.75, .55, -3.72], Math.PI, 0x43c88a, .08)
  root.add(companion)
  animated.push({ object: companion, kind: 'bob', speed: 1.6, amount: .08, baseY: companion.position.y, phase: .8 })

  const academy = fittedModel(assets, 'observatory', 2.7, [4.95, .52, -4.15], -.35, 0x54aef4, .06)
  root.add(academy)
  const windmill = fittedModel(assets, 'windmill', 2.8, [6.55, .52, -2.9], -.4)
  root.add(windmill)
  const gate = fittedModel(assets, 'gate', 2.4, [0, .52, -4.85], 0, 0x31c4b3, .08)
  root.add(gate)
  const fountain = fittedModel(assets, 'fountain', 1.45, [-6.3, .52, -1.65], 0)
  root.add(fountain)
  scatterProps(root, assets, animated, 18, 7.25)
  return { foundations, maquettes, coach }
}

export function Arena3D({ mode, activeSlots = [], target, eventKey = 0, result, className = '' }: Arena3DProps) {
  const hostRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<SceneController | null>(null)
  const [failed, setFailed] = useState(false)
  const [retryKey, setRetryKey] = useState(0)
  const locale = document.documentElement.lang === 'zh-TW' ? 'zh-TW' : 'en'

  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    setFailed(false)
    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch {
      setFailed(true)
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65))
    renderer.setSize(host.clientWidth, host.clientHeight, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.02
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.setAttribute('aria-hidden', 'true')
    host.appendChild(renderer.domElement)
    let stopped = false
    let frame = 0
    const failScene = () => {
      if (stopped) return
      stopped = true
      cancelAnimationFrame(frame)
      renderer.domElement.hidden = true
      setFailed(true)
    }
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      failScene()
    }
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost)

    const scene = new THREE.Scene()
    scene.fog = new THREE.Fog(0xbdeafa, 18, 44)
    scene.add(createSky())
    const camera = new THREE.PerspectiveCamera(mode === 'home' ? 35 : 38, 1, .1, 90)
    const baseCamera = mode === 'home'
      ? new THREE.Vector3(11.8, 8.2, 17.5)
      : mode === 'result'
        ? new THREE.Vector3(0, 9.4, 14.6)
        : new THREE.Vector3(0, 9.1, 14.2)
    const lookAt = mode === 'home' ? new THREE.Vector3(0, .3, -1.5) : new THREE.Vector3(0, .65, .15)
    camera.position.copy(baseCamera)
    camera.lookAt(lookAt)

    scene.add(new THREE.HemisphereLight(0xebfaff, 0x69884b, 1.9))
    const sun = new THREE.DirectionalLight(0xfff1c4, 3.1)
    sun.position.set(-8, 14, 9)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -14
    sun.shadow.camera.right = 14
    sun.shadow.camera.top = 14
    sun.shadow.camera.bottom = -14
    sun.shadow.camera.near = .5
    sun.shadow.camera.far = 42
    sun.shadow.bias = -.00035
    scene.add(sun)
    const fill = new THREE.DirectionalLight(0x74c9ff, 1.05)
    fill.position.set(9, 5, 2)
    scene.add(fill)
    const warm = new THREE.PointLight(result === 'crack' ? 0xff6f61 : 0xffc94a, result === 'crack' ? 10 : 6, 18, 2)
    warm.position.set(0, 4.5, -4)
    scene.add(warm)

    const ocean = new THREE.Mesh(
      new THREE.CircleGeometry(38, 96),
      new THREE.MeshPhysicalMaterial({ color: 0x45c6e5, roughness: .32, metalness: .03, transparent: true, opacity: .9 }),
    )
    ocean.rotation.x = -Math.PI / 2
    ocean.position.y = -3.15
    ocean.receiveShadow = true
    ocean.userData.owned = true
    scene.add(ocean)

    const clouds: THREE.Group[] = []
    ;[
      [-10, 7.2, -12, 1.25], [8, 8.1, -16, 1.6], [-2, 10.4, -22, 1.8], [14, 5.4, -8, .9],
    ].forEach(([x, y, z, scale]) => {
      const cloud = createCloud(scale)
      cloud.position.set(x, y, z)
      scene.add(cloud)
      clouds.push(cloud)
    })

    const root = new THREE.Group()
    scene.add(root)
    const animated: AnimationItem[] = []
    const builds: BuildAnimation[] = []
    const monuments = new Map<Exclude<SlotType, 'rebuttal'>, THREE.Group>()
    let foundations = new Map<Exclude<SlotType, 'rebuttal'>, THREE.Group>()
    let maquettes = new Map<Exclude<SlotType, 'rebuttal'>, THREE.Group>()
    let coach: THREE.Group | null = null
    let assets: AssetLibrary | null = null
    let ready = false
    let desiredSlots = activeSlots
    let desiredTarget = target
    let desiredEvent = eventKey
    let lastEvent = -1

    const syncState = () => {
      if (!ready || !assets || mode === 'home') return
      const desired = new Set(desiredSlots)
      monumentSlots.forEach((slot) => {
        const existing = monuments.get(slot)
        const maquette = maquettes.get(slot)
        if (maquette) maquette.visible = !desired.has(slot)
        if (desired.has(slot) && !existing) {
          const monument = createMonument(slot, assets as AssetLibrary, animated)
          root.add(monument)
          monuments.set(slot, monument)
          if (!reducedMotion && desiredEvent !== lastEvent) {
            const baseY = monument.position.y
            monument.scale.setScalar(.01)
            monument.position.y = baseY - .55
            builds.push({ object: monument, startedAt: performance.now(), baseY })
          }
        }
        if (!desired.has(slot) && existing) {
          root.remove(existing)
          monuments.delete(slot)
        }
      })
      lastEvent = desiredEvent
      const targetName = desiredTarget?.toLowerCase() ?? ''
      foundations.forEach((foundation, slot) => {
        const ring = foundation.getObjectByName('focus-ring') as THREE.Mesh | undefined
        if (!ring || !(ring.material instanceof THREE.MeshStandardMaterial)) return
        const isTarget = targetName.includes(slot)
        ring.material.emissiveIntensity = isTarget ? .95 : .12
        ring.material.opacity = 1
        foundation.userData.targeted = isTarget
      })
    }

    controllerRef.current = {
      update: (nextSlots, nextEvent, nextTarget) => {
        desiredSlots = nextSlots
        desiredEvent = nextEvent
        desiredTarget = nextTarget
        syncState()
      },
    }

    void loadAssets().then((library) => {
      if (stopped) return
      assets = library
      if (mode === 'home') {
        coach = buildHomeWorld(root, library, animated)
      } else {
        const workshop = buildWorkshopWorld(root, library, animated)
        foundations = workshop.foundations
        maquettes = workshop.maquettes
        coach = workshop.coach
      }
      ready = true
      syncState()
    })

    const pointer = new THREE.Vector2()
    const pointerMove = (event: PointerEvent) => {
      pointer.x = event.clientX / Math.max(window.innerWidth, 1) - .5
      pointer.y = event.clientY / Math.max(window.innerHeight, 1) - .5
    }
    window.addEventListener('pointermove', pointerMove, { passive: true })

    const startedAt = performance.now()
    const render = () => {
      if (stopped) return
      const time = (performance.now() - startedAt) / 1000
      if (!reducedMotion) {
        animated.forEach((item) => {
          const speed = item.speed ?? 1
          const amount = item.amount ?? .1
          const phase = item.phase ?? 0
          if (item.kind === 'spin') item.object.rotation.y += .008 * speed
          if (item.kind === 'counter-spin') item.object.rotation.y -= .008 * speed
          if (item.kind === 'bob') item.object.position.y = (item.baseY ?? 0) + Math.sin(time * speed + phase) * amount
          if (item.kind === 'sway') item.object.rotation.y = (item.baseRotation ?? 0) + Math.sin(time * speed + phase) * amount
          if (item.kind === 'pulse') {
            const scale = 1 + Math.sin(time * speed + phase) * amount
            item.object.scale.setScalar(scale)
          }
        })
        builds.forEach((build) => {
          const progress = Math.min(1, (performance.now() - build.startedAt) / 820)
          const ease = 1 - Math.pow(1 - progress, 3)
          const bounce = Math.sin(progress * Math.PI) * .08
          build.object.scale.setScalar(Math.max(.01, ease + bounce) * .84)
          build.object.position.y = build.baseY - (1 - ease) * .55
        })
        clouds.forEach((cloud, index) => { cloud.position.x += Math.sin(time * .12 + index) * .0012 })
        ocean.material.opacity = .87 + Math.sin(time * .45) * .025
      }

      foundations.forEach((foundation) => {
        if (!foundation.userData.targeted) return
        const ring = foundation.getObjectByName('focus-ring')
        if (ring) {
          const scale = reducedMotion ? 1 : 1 + Math.sin(time * 4.2) * .12
          ring.scale.setScalar(scale)
        }
      })

      if (coach && result === 'success' && !reducedMotion) coach.rotation.z = Math.sin(time * 4) * .045
      const orbit = mode === 'home' && !reducedMotion ? Math.sin(time * .13) * .38 : 0
      const targetX = baseCamera.x + orbit + pointer.x * (mode === 'home' ? 1.05 : .55)
      const targetY = baseCamera.y - pointer.y * .4
      camera.position.x += (targetX - camera.position.x) * .025
      camera.position.y += (targetY - camera.position.y) * .025
      camera.lookAt(lookAt)
      try {
        renderer.render(scene, camera)
      } catch {
        failScene()
        return
      }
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
      controllerRef.current = null
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('pointermove', pointerMove)
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost)
      scene.traverse((object) => {
        if (!(object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Points)) return
        if (object.userData.owned) object.geometry.dispose()
        const objectMaterial = object.material
        if (Array.isArray(objectMaterial)) objectMaterial.forEach((item) => item.dispose())
        else objectMaterial.dispose()
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [mode, result, retryKey])

  useEffect(() => {
    controllerRef.current?.update(activeSlots, eventKey, target)
  }, [activeSlots.join(','), eventKey, target])

  return <div ref={hostRef} className={`arena-3d ${className} ${failed ? 'webgl-failed' : ''}`} aria-hidden={failed ? undefined : true}>
    {failed && <div className="arena-rescue">
      <div className="rescue-diorama" aria-hidden="true"><span className="rescue-sun" /><span className="rescue-cloud cloud-one" /><span className="rescue-cloud cloud-two" /><span className="rescue-island"><i /><i /><b>N</b></span></div>
      <div className="rescue-message" aria-live="polite"><span>N</span><div><strong>{locale === 'en' ? 'The 3D world is taking a break.' : '3D 世界暫時休息中。'}</strong><p>{locale === 'en' ? 'The learning board still works. Keep building in 2D, or retry the scene.' : '學習棋盤仍可正常遊玩；你可以繼續建造，或重試場景。'}</p></div><button type="button" onClick={() => setRetryKey((value) => value + 1)}>{locale === 'en' ? 'Retry 3D' : '重試 3D 場景'}</button></div>
    </div>}
  </div>
}
