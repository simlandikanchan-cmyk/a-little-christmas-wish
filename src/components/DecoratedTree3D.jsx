import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'

const TREE_TIERS = [
  { y: 0.85, height: 1.35, radius: 1.12 },
  { y: 1.75, height: 1.2, radius: 0.86 },
  { y: 2.55, height: 1.02, radius: 0.62 },
  { y: 3.25, height: 0.82, radius: 0.4 },
]

function treeRadiusAt(y) {
  let radius = 0.08
  TREE_TIERS.forEach((tier) => {
    const bottom = tier.y - tier.height / 2
    const top = tier.y + tier.height / 2
    if (y >= bottom && y <= top) {
      radius = Math.max(radius, (tier.radius * (top - y)) / tier.height)
    }
  })
  return radius
}

function starGeometry() {
  const shape = new THREE.Shape()
  for (let index = 0; index < 10; index += 1) {
    const radius = index % 2 === 0 ? 0.32 : 0.14
    const angle = (index * Math.PI) / 5 + Math.PI / 2
    const x = Math.cos(angle) * radius
    const y = Math.sin(angle) * radius
    if (index === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.025,
    bevelSegments: 2,
  })
}

function heartGeometry() {
  const shape = new THREE.Shape()
  shape.moveTo(0, -0.13)
  shape.bezierCurveTo(-0.06, -0.07, -0.17, 0.01, -0.17, 0.08)
  shape.bezierCurveTo(-0.17, 0.16, -0.07, 0.2, 0, 0.1)
  shape.bezierCurveTo(0.07, 0.2, 0.17, 0.16, 0.17, 0.08)
  shape.bezierCurveTo(0.17, 0.01, 0.06, -0.07, 0, -0.13)
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  })
}

const HEART_INDICES = new Set([2, 7, 13])

export default function DecoratedTree3D({ glow, reducedMotion, position: overridePosition, scale: overrideScale }) {
  const { size } = useThree()
  const isPortrait = size.width / size.height < 0.9
  const position = overridePosition ?? (isPortrait ? [-1.9, 0, -0.6] : [-3.4, 0, 1.2])
  const scale = overrideScale ?? (isPortrait ? 0.72 : 1)

  const lights = useMemo(() => {
    const count = 84
    const palette = ['#ffd27d', '#fff0c4', '#ffad66', '#e75b5b', '#ffd27d']
    const items = []
    for (let index = 0; index < count; index += 1) {
      const t = index / (count - 1)
      const y = 0.52 + t * 2.98
      const angle = t * Math.PI * 2 * 5.5
      const radius = treeRadiusAt(y) + 0.06
      items.push({
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        color: palette[index % palette.length],
        phase: index * 0.63,
      })
    }
    return items
  }, [])

  const ornaments = useMemo(() => {
    const palette = ['#a83d42', '#d8ad5d', '#f0e2c4', '#8f3f47']
    const items = []
    for (let index = 0; index < 18; index += 1) {
      const t = (index + 0.5) / 18
      const y = 0.62 + t * 2.72
      const angle = index * 2.39996
      const radius = treeRadiusAt(y) * 0.94
      items.push({
        x: Math.cos(angle) * radius,
        y,
        z: Math.sin(angle) * radius,
        color: palette[index % palette.length],
      })
    }
    return items
  }, [])

  const gifts = useMemo(
    () => [
      { position: [-0.78, 0.24, 0.7], size: [0.48, 0.48, 0.48], color: '#9a4448', ribbon: '#e6c987', rotation: 0.18 },
      { position: [0.72, 0.2, 0.64], size: [0.4, 0.4, 0.4], color: '#e8dcc4', ribbon: '#a04a48', rotation: -0.22 },
      { position: [-0.34, 0.16, 1.02], size: [0.32, 0.32, 0.32], color: '#335d47', ribbon: '#d9b76e', rotation: 0.35 },
      { position: [0.42, 0.28, 0.08], size: [0.56, 0.56, 0.42], color: '#c69e5c', ribbon: '#f0e5cd', rotation: -0.1 },
    ],
    [],
  )

  const bulbRef = useRef(null)
  const ornamentRef = useRef(null)
  const heartsRef = useRef(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const topper = useMemo(starGeometry, [])
  const hearts = useMemo(heartGeometry, [])

  useLayoutEffect(() => {
    const bulbs = bulbRef.current
    const baubles = ornamentRef.current
    if (!bulbs || !baubles) return
    lights.forEach((light, index) => {
      dummy.position.set(light.x, light.y, light.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(1)
      dummy.updateMatrix()
      bulbs.setMatrixAt(index, dummy.matrix)
      bulbs.setColorAt(index, new THREE.Color(light.color))
    })
    bulbs.instanceMatrix.needsUpdate = true
    if (bulbs.instanceColor) bulbs.instanceColor.needsUpdate = true

    ornaments.forEach((ornament, index) => {
      dummy.position.set(ornament.x, ornament.y, ornament.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(HEART_INDICES.has(index) ? 0 : 1)
      dummy.updateMatrix()
      baubles.setMatrixAt(index, dummy.matrix)
      baubles.setColorAt(index, new THREE.Color(ornament.color))
    })
    baubles.instanceMatrix.needsUpdate = true
    if (baubles.instanceColor) baubles.instanceColor.needsUpdate = true
  }, [dummy, lights, ornaments])

  useFrame((state) => {
    if (reducedMotion) return
    const bulbs = bulbRef.current
    if (!bulbs) return
    const t = state.clock.elapsedTime
    lights.forEach((light, index) => {
      dummy.position.set(light.x, light.y, light.z)
      dummy.rotation.set(0, 0, 0)
      dummy.scale.setScalar(0.78 + Math.sin(t * 2.6 + light.phase) * 0.28)
      dummy.updateMatrix()
      bulbs.setMatrixAt(index, dummy.matrix)
    })
    bulbs.instanceMatrix.needsUpdate = true
    if (heartsRef.current) {
      heartsRef.current.children.forEach((heart, index) => {
        heart.rotation.y = Math.sin(t * 1.1 + index * 1.3) * 0.35
        heart.rotation.z = Math.sin(t * 0.9 + index) * 0.08
      })
    }
  })

  useEffect(() => () => {
    topper.dispose()
    hearts.dispose()
  }, [topper, hearts])

  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.13, 0.17, 0.48, 8]} />
        <meshStandardMaterial color="#5b4031" roughness={0.95} />
      </mesh>

      {TREE_TIERS.map((tier) => (
        <group key={tier.y}>
          <mesh position={[0, tier.y, 0]}>
            <coneGeometry args={[tier.radius, tier.height, 9]} />
            <meshStandardMaterial color="#254534" roughness={0.92} flatShading />
          </mesh>
          <mesh position={[0, tier.y + tier.height * 0.29, 0]}>
            <coneGeometry args={[tier.radius * 0.46, tier.height * 0.42, 9]} />
            <meshStandardMaterial color="#e3ebe4" roughness={1} flatShading />
          </mesh>
        </group>
      ))}

      <instancedMesh ref={ornamentRef} args={[undefined, undefined, ornaments.length]} frustumCulled={false}>
        <sphereGeometry args={[0.09, 12, 10]} />
        <meshStandardMaterial color="#ffffff" metalness={0.42} roughness={0.32} />
      </instancedMesh>

      <group ref={heartsRef}>
        {ornaments
          .map((ornament, index) => ({ ornament, index }))
          .filter(({ index }) => HEART_INDICES.has(index))
          .map(({ ornament, index }) => (
            <mesh
              key={index}
              geometry={hearts}
              position={[ornament.x, ornament.y, ornament.z]}
              scale={[1.05, 1.05, 1.05]}
            >
              <meshStandardMaterial
                color="#c96c70"
                emissive="#8c3d43"
                emissiveIntensity={0.35}
                metalness={0.3}
                roughness={0.35}
              />
            </mesh>
          ))}
      </group>

      <instancedMesh ref={bulbRef} args={[undefined, undefined, lights.length]} frustumCulled={false}>
        <sphereGeometry args={[0.048, 8, 8]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>

      {lights
        .filter((_, index) => index % 6 === 0)
        .map((light) => (
          <sprite key={light.phase} position={[light.x, light.y, light.z]} scale={[0.62, 0.62, 1]}>
            <spriteMaterial
              map={glow}
              color={light.color}
              transparent
              opacity={0.5}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        ))}

      <group position={[0, 3.92, 0]}>
        <mesh geometry={topper}>
          <meshStandardMaterial
            color="#f6d47f"
            emissive="#d99b3c"
            emissiveIntensity={0.7}
            metalness={0.5}
            roughness={0.3}
          />
        </mesh>
        <sprite scale={[1.7, 1.7, 1]}>
          <spriteMaterial
            map={glow}
            color="#ffd686"
            transparent
            opacity={0.62}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      </group>

      <pointLight color="#ffc46b" intensity={14} distance={9} decay={2} position={[0, 2.4, 0.9]} />

      {gifts.map((gift) => (
        <group key={gift.color + gift.position[0]} position={gift.position} rotation={[0, gift.rotation, 0]}>
          <RoundedBox args={gift.size} radius={0.03} smoothness={2}>
            <meshStandardMaterial color={gift.color} roughness={0.78} />
          </RoundedBox>
          <mesh position={[0, 0, gift.size[2] / 2 + 0.012]}>
            <boxGeometry args={[0.075, gift.size[1] * 1.01, 0.02]} />
            <meshStandardMaterial color={gift.ribbon} roughness={0.55} metalness={0.2} />
          </mesh>
          <mesh position={[0, gift.size[1] / 2 + 0.012, 0]}>
            <boxGeometry args={[0.075, 0.02, gift.size[2] * 1.01]} />
            <meshStandardMaterial color={gift.ribbon} roughness={0.55} metalness={0.2} />
          </mesh>
          <mesh position={[0, gift.size[1] / 2 + 0.012, 0]}>
            <boxGeometry args={[gift.size[0] * 1.01, 0.02, 0.075]} />
            <meshStandardMaterial color={gift.ribbon} roughness={0.55} metalness={0.2} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
