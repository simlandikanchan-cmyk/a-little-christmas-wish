import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import DecoratedTree3D from './DecoratedTree3D.jsx'

function radialTexture(stops, size = 128) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color))
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function moonTexture() {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const context = canvas.getContext('2d')
  context.fillStyle = '#e9dfc6'
  context.fillRect(0, 0, size, size)
  const craters = [
    [72, 78, 24, 'rgba(174, 160, 133, .45)'],
    [154, 104, 18, 'rgba(174, 160, 133, .38)'],
    [118, 174, 28, 'rgba(174, 160, 133, .34)'],
    [64, 168, 13, 'rgba(174, 160, 133, .3)'],
    [176, 186, 14, 'rgba(174, 160, 133, .28)'],
  ]
  craters.forEach(([x, y, radius, color]) => {
    context.fillStyle = color
    context.beginPath()
    context.arc(x, y, radius, 0, Math.PI * 2)
    context.fill()
  })
  context.strokeStyle = 'rgba(255, 251, 235, .5)'
  context.lineWidth = 3
  context.beginPath()
  context.arc(size / 2, size / 2, size / 2 - 8, 0, Math.PI * 2)
  context.stroke()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

function Sky() {
  const geometry = useMemo(() => new THREE.SphereGeometry(48, 32, 20), [])
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          top: { value: new THREE.Color('#101518') },
          bottom: { value: new THREE.Color('#333b2a') },
        },
        vertexShader: `
          varying vec3 vPosition;
          void main() {
            vPosition = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 top;
          uniform vec3 bottom;
          varying vec3 vPosition;
          void main() {
            float height = normalize(vPosition).y * 0.5 + 0.5;
            vec3 color = mix(bottom, top, smoothstep(0.12, 0.92, height));
            gl_FragColor = vec4(color, 1.0);
          }
        `,
      }),
    [],
  )

  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  return <mesh geometry={geometry} material={material} renderOrder={-10} />
}

function Stars({ texture }) {
  const geometry = useMemo(() => {
    const count = 340
    const positions = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const radius = 30 + Math.random() * 12
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.48
      positions[index * 3] = Math.sin(phi) * Math.cos(theta) * radius
      positions[index * 3 + 1] = Math.cos(phi) * radius
      positions[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius
    }
    const result = new THREE.BufferGeometry()
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return result
  }, [])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <points geometry={geometry}>
      <pointsMaterial
        map={texture}
        color="#fff2ce"
        size={0.24}
        transparent
        opacity={0.9}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function Moon({ glow, map }) {
  return (
    <group position={[7.5, 5.2, -12]}>
      <mesh>
        <sphereGeometry args={[0.95, 32, 24]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      <sprite scale={[8, 8, 1]}>
        <spriteMaterial
          map={glow}
          color="#ffd99b"
          transparent
          opacity={0.6}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>
    </group>
  )
}

function Snow({ texture, reducedMotion }) {
  const ref = useRef(null)
  const data = useMemo(() => {
    const count = window.innerWidth < 700 ? 150 : 260
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 26
      positions[index * 3 + 1] = Math.random() * 12 - 1
      positions[index * 3 + 2] = (Math.random() - 0.5) * 16
      speeds[index] = 0.55 + Math.random() * 0.95
      phases[index] = Math.random() * Math.PI * 2
    }
    return { count, positions, speeds, phases }
  }, [])

  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry()
    result.setAttribute('position', new THREE.BufferAttribute(data.positions, 3))
    return result
  }, [data.positions])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    if (reducedMotion) return
    const positions = ref.current?.geometry.attributes.position.array
    if (!positions) return
    for (let index = 0; index < data.count; index += 1) {
      const offset = index * 3
      positions[offset + 1] -= data.speeds[index] * delta
      positions[offset] += Math.sin(state.clock.elapsedTime * 0.7 + data.phases[index]) * 0.0016
      if (positions[offset + 1] < -1) {
        positions[offset + 1] = 11
        positions[offset] = (Math.random() - 0.5) * 26
        positions[offset + 2] = (Math.random() - 0.5) * 16
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        map={texture}
        color="#f7f2e2"
        size={0.095}
        transparent
        opacity={0.9}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function createPineGeometry() {
  const parts = []
  const layers = [
    { y: 0.55, height: 1.18, radius: 0.92 },
    { y: 1.3, height: 1.0, radius: 0.68 },
    { y: 1.95, height: 0.82, radius: 0.44 },
  ]
  layers.forEach((layer) => {
    const geometry = new THREE.ConeGeometry(layer.radius, layer.height, 7)
    geometry.translate(0, layer.y, 0)
    parts.push(geometry)
  })
  return mergeGeometries(parts, false)
}

function PineForest() {
  const ref = useRef(null)
  const geometry = useMemo(createPineGeometry, [])
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#2c4537', roughness: 0.96, flatShading: true }),
    [],
  )
  const trees = useMemo(
    () => [
      { x: -7.6, z: 3.6, scale: 1.9, rotation: 0.4 },
      { x: -5.7, z: 1.2, scale: 1.22, rotation: 1.1 },
      { x: -9.2, z: -1.4, scale: 2.1, rotation: 0.2 },
      { x: -4.2, z: -4.6, scale: 1.5, rotation: 0.9 },
      { x: -1.1, z: -5.6, scale: 1.3, rotation: 1.4 },
      { x: 2.4, z: -5.1, scale: 1.6, rotation: 0.6 },
      { x: 6.2, z: -3.6, scale: 1.45, rotation: 1.2 },
      { x: 9.4, z: 0.6, scale: 2.0, rotation: 0.7 },
      { x: 7.1, z: 2.7, scale: 1.25, rotation: 0.3 },
      { x: -9.8, z: 2.2, scale: 1.7, rotation: 1.0 },
      { x: -0.6, z: 4.2, scale: 0.92, rotation: 0.5 },
    ],
    [],
  )

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const dummy = new THREE.Object3D()
    trees.forEach((tree, index) => {
      dummy.position.set(tree.x, 0, tree.z)
      dummy.rotation.set(0, tree.rotation, 0)
      dummy.scale.setScalar(tree.scale)
      dummy.updateMatrix()
      mesh.setMatrixAt(index, dummy.matrix)
      const color = new THREE.Color().setHSL(0.31 + Math.random() * 0.035, 0.34, 0.11 + Math.random() * 0.075)
      mesh.setColorAt(index, color)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [trees])

  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  return (
    <instancedMesh ref={ref} geometry={geometry} material={material} count={trees.length} frustumCulled={false} />
  )
}

function SnowGround({ glow }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[20, 64]} />
        <meshStandardMaterial color="#d6cdb4" roughness={1} metalness={0} />
      </mesh>
      <mesh position={[0, 0.12, 2.2]} scale={[3.6, 0.5, 2.4]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#e2dac5" roughness={1} />
      </mesh>
      <mesh position={[-4.6, 0.1, -1.5]} scale={[4.2, 0.42, 2.8]}>
        <sphereGeometry args={[1, 24, 12]} />
        <meshStandardMaterial color="#dcd3bd" roughness={1} />
      </mesh>
      <mesh position={[3.9, 0.045, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshBasicMaterial
          map={glow}
          color="#ffb45e"
          transparent
          opacity={0.18}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}

function Cottage({ glow }) {
  const { size } = useThree()
  const isMobile = size.width / size.height < 0.9
  const x = isMobile ? 1.9 : 3.9
  const z = isMobile ? 1.1 : 1.8
  const scale = isMobile ? 0.82 : 1

  return (
    <group position={[x, 0, z]} scale={[scale, scale, scale]}>
      <RoundedBox args={[4.4, 0.9, 3.4]} radius={0.08} smoothness={2} position={[0, 0.45, 0]}>
        <meshStandardMaterial color="#6b4a35" roughness={0.92} />
      </RoundedBox>
      <RoundedBox args={[3.9, 2.5, 2.9]} radius={0.06} smoothness={2} position={[0, 2.0, 0]}>
        <meshStandardMaterial color="#d9cab0" roughness={0.96} />
      </RoundedBox>

      <mesh position={[0, 3.9, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.25, 2.1, 4]} />
        <meshStandardMaterial color="#4b6149" roughness={0.9} flatShading />
      </mesh>
      <mesh position={[0, 4.55, 0]} rotation={[0, Math.PI / 4, 0]}>
        <coneGeometry args={[3.3, 1.2, 4]} />
        <meshStandardMaterial color="#ece6d4" roughness={0.95} flatShading />
      </mesh>

      <RoundedBox args={[0.72, 1.7, 0.72]} radius={0.05} smoothness={2} position={[1.2, 4.45, 0.7]}>
        <meshStandardMaterial color="#5b4031" roughness={0.9} />
      </RoundedBox>

      <RoundedBox args={[1.0, 1.9, 0.18]} radius={0.08} smoothness={2} position={[0, 1.92, 1.47]}>
        <meshStandardMaterial color="#593b2b" roughness={0.82} />
      </RoundedBox>
      <mesh position={[0, 2.82, 1.56]}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#ffcf7a" toneMapped={false} />
      </mesh>

      {[-1.16, 1.16].map((windowX) => (
        <group key={windowX} position={[windowX, 2.12, 0]}>
          <RoundedBox args={[1.52, 1.68, 0.16]} radius={0.06} smoothness={2} position={[0, 0, 1.43]}>
            <meshStandardMaterial color="#4b382c" roughness={0.9} />
          </RoundedBox>
          <mesh position={[0, 0, 1.59]}>
            <planeGeometry args={[1.14, 1.3]} />
            <meshBasicMaterial color="#ffcf7a" toneMapped={false} />
          </mesh>
          <mesh position={[0, 0.67, 1.61]}>
            <planeGeometry args={[1.14, 0.08]} />
            <meshBasicMaterial color="#4b382c" />
          </mesh>
          <mesh position={[0.57, 0, 1.61]}>
            <planeGeometry args={[0.08, 1.3]} />
            <meshBasicMaterial color="#4b382c" />
          </mesh>
          <sprite position={[0, 0, 1.1]} scale={[2.6, 2.6, 1]}>
            <spriteMaterial
              map={glow}
              color="#ffb95e"
              transparent
              opacity={0.42}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </sprite>
        </group>
      ))}

      <group position={[0, 2.96, 2.34]}>
        {Array.from({ length: 13 }, (_, index) => {
          const x = -1.62 + index * 0.27
          const sag = 0.13 * (1 - Math.pow(x / 1.62, 2))
          return (
            <group key={index} position={[x, -sag, 0]}>
              <mesh>
                <sphereGeometry args={[0.055, 8, 8]} />
                <meshBasicMaterial color={index % 3 === 0 ? '#ff9d66' : '#ffda8a'} toneMapped={false} />
              </mesh>
              {index % 2 === 0 && (
                <sprite scale={[0.42, 0.42, 1]}>
                  <spriteMaterial
                    map={glow}
                    color="#ffc46b"
                    transparent
                    opacity={0.42}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                  />
                </sprite>
              )}
            </group>
          )
        })}
      </group>

      <group position={[0, 2.25, 1.6]}>
        <mesh>
          <torusGeometry args={[0.22, 0.055, 8, 20]} />
          <meshStandardMaterial color="#2c5640" roughness={0.9} />
        </mesh>
        {[0, 1, 2, 3].map((index) => {
          const angle = index * (Math.PI / 2) + 0.4
          return (
            <mesh key={index} position={[Math.cos(angle) * 0.22, Math.sin(angle) * 0.22, 0.05]}>
              <sphereGeometry args={[0.035, 8, 8]} />
              <meshStandardMaterial color="#b44648" roughness={0.5} emissive="#5c1b1b" emissiveIntensity={0.3} />
            </mesh>
          )
        })}
      </group>

      <pointLight color="#ffb45e" intensity={16} distance={12} decay={2} position={[0, 2.4, 3.2]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 1.0]}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial
          map={glow}
          color="#ffb45e"
          transparent
          opacity={0.16}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}


function CameraRig({ reducedMotion }) {
  const { camera, size } = useThree()
  const pointerTarget = useRef(new THREE.Vector2())
  const pointer = useRef(new THREE.Vector2())
  const desired = useRef(new THREE.Vector3())
  const settled = useRef(new THREE.Vector3(0, 2.1, 10))
  const target = useRef(new THREE.Vector3(0, 1.35, 0))

  useEffect(() => {
    const handleMove = (event) => {
      pointerTarget.current.set(
        (event.clientX / window.innerWidth) * 2 - 1,
        -((event.clientY / window.innerHeight) * 2 - 1),
      )
    }
    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [])

  useEffect(() => {
    settled.current.set(0, size.height > size.width ? 2.35 : 2.1, size.height > size.width ? 12.2 : 9.4)
    desired.current.copy(settled.current)
    camera.position.copy(settled.current)
  }, [camera, size])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    pointer.current.lerp(pointerTarget.current, 1 - Math.pow(0.0015, delta))
    const isPortrait = size.height > size.width
    const driftX = reducedMotion ? 0 : Math.sin(t * 0.11) * 0.22
    const driftY = reducedMotion ? 0 : Math.sin(t * 0.08) * 0.1
    desired.current.set(
      driftX + pointer.current.x * 0.45,
      (isPortrait ? 2.35 : 2.1) + driftY + pointer.current.y * 0.22,
      isPortrait ? 12.2 : 9.4,
    )
    settled.current.lerp(desired.current, 1 - Math.pow(0.0015, delta))
    camera.position.copy(settled.current)
    camera.lookAt(target.current)
  })

  return null
}

function Scene({ reducedMotion, glow, starTexture, moonMap, snowTexture }) {
  return (
    <>
      <color attach="background" args={['#151712']} />
      <fog attach="fog" args={['#151712', 16, 38]} />
      <Sky />
      <Stars texture={starTexture} />
      <Moon glow={glow} map={moonMap} />
      <ambientLight intensity={0.34} color="#d6bd9a" />
      <hemisphereLight args={['#e2c9a3', '#3b3526', 0.75]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.18} color="#ffe2b8" />
      <SnowGround glow={glow} />
      <PineForest />
      <Cottage glow={glow} />
      <DecoratedTree3D glow={glow} reducedMotion={reducedMotion} />
      <Snow texture={snowTexture} reducedMotion={reducedMotion} />
      <CameraRig reducedMotion={reducedMotion} />
    </>
  )
}

export default function OpeningScene3D({ onReady, reducedMotion }) {
  const containerRef = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const element = containerRef.current
    if (!element || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    onReady()
  }, [onReady])

  const textures = useMemo(() => {
    const glow = radialTexture([
      [0, 'rgba(255, 246, 214, 1)'],
      [0.18, 'rgba(255, 214, 140, 0.72)'],
      [0.48, 'rgba(255, 184, 94, 0.22)'],
      [1, 'rgba(255, 170, 80, 0)'],
    ])
    const star = radialTexture([
      [0, 'rgba(255, 250, 230, 1)'],
      [0.35, 'rgba(255, 244, 210, 0.9)'],
      [1, 'rgba(255, 235, 190, 0)'],
    ])
    const moon = moonTexture()
    const snow = radialTexture([
      [0, 'rgba(255, 255, 255, 1)'],
      [0.45, 'rgba(255, 255, 255, 0.95)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ])
    return { glow, star, moon, snow }
  }, [])

  useEffect(() => () => {
    Object.values(textures).forEach((texture) => texture.dispose())
  }, [textures])

  return (
    <div ref={containerRef} className="opening__canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.1, 10], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        onCreated={() => onReady()}
      >
        <Scene
          reducedMotion={reducedMotion}
          glow={textures.glow}
          starTexture={textures.star}
          moonMap={textures.moon}
          snowTexture={textures.snow}
        />
      </Canvas>
    </div>
  )
}
