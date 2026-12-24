import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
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

function Sky() {
  const geometry = useMemo(() => new THREE.SphereGeometry(46, 32, 20), [])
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
            gl_FragColor = vec4(mix(bottom, top, smoothstep(0.1, 0.9, height)), 1.0);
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

function Stars({ texture, reducedMotion }) {
  const materialRef = useRef(null)
  const geometry = useMemo(() => {
    const count = 300
    const positions = new Float32Array(count * 3)
    for (let index = 0; index < count; index += 1) {
      const radius = 26 + Math.random() * 14
      const theta = Math.random() * Math.PI * 2
      const phi = Math.random() * Math.PI * 0.55
      positions[index * 3] = Math.sin(phi) * Math.cos(theta) * radius
      positions[index * 3 + 1] = Math.cos(phi) * radius
      positions[index * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius
    }
    const result = new THREE.BufferGeometry()
    result.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return result
  }, [])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state) => {
    if (reducedMotion || !materialRef.current) return
    materialRef.current.opacity = 0.72 + Math.sin(state.clock.elapsedTime * 0.9) * 0.16
  })

  return (
    <points geometry={geometry}>
      <pointsMaterial
        ref={materialRef}
        map={texture}
        color="#fff2ce"
        size={0.26}
        transparent
        opacity={0.85}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function Snow({ texture, reducedMotion }) {
  const ref = useRef(null)
  const data = useMemo(() => {
    const count = 190
    const positions = new Float32Array(count * 3)
    const speeds = new Float32Array(count)
    const phases = new Float32Array(count)
    for (let index = 0; index < count; index += 1) {
      positions[index * 3] = (Math.random() - 0.5) * 24
      positions[index * 3 + 1] = Math.random() * 13 - 3
      positions[index * 3 + 2] = (Math.random() - 0.5) * 14
      speeds[index] = 0.45 + Math.random() * 0.85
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
      positions[offset] += Math.sin(state.clock.elapsedTime * 0.65 + data.phases[index]) * 0.0016
      if (positions[offset + 1] < -3) {
        positions[offset + 1] = 10
        positions[offset] = (Math.random() - 0.5) * 24
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial
        map={texture}
        color="#f7f2e2"
        size={0.1}
        transparent
        opacity={0.88}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

function Bokeh({ texture, reducedMotion }) {
  const groupRef = useRef(null)
  const items = useMemo(() => {
    const palette = ['#ffd27d', '#fff0c4', '#ffb478', '#f3a7a4']
    return Array.from({ length: 34 }, (_, index) => ({
      x: (Math.random() - 0.5) * 14,
      y: Math.random() * 11 - 3,
      z: (Math.random() - 0.5) * 7 - 1,
      scale: 0.32 + Math.random() * 0.68,
      speed: 0.16 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
      color: palette[index % palette.length],
    }))
  }, [])

  useFrame((state, delta) => {
    if (reducedMotion) return
    const group = groupRef.current
    if (!group) return
    group.children.forEach((sprite, index) => {
      const item = items[index]
      sprite.position.y += item.speed * delta
      sprite.position.x += Math.sin(state.clock.elapsedTime * 0.5 + item.phase) * 0.0025
      if (sprite.position.y > 8.5) {
        sprite.position.y = -3
        sprite.position.x = (Math.random() - 0.5) * 14
      }
    })
  })

  return (
    <group ref={groupRef}>
      {items.map((item, index) => (
        <sprite key={index} position={[item.x, item.y, item.z]} scale={[item.scale, item.scale, 1]}>
          <spriteMaterial
            map={texture}
            color={item.color}
            transparent
            opacity={0.46}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  )
}

function CameraRig({ reducedMotion }) {
  const { camera, size } = useThree()
  const pointerTarget = useRef(new THREE.Vector2())
  const pointer = useRef(new THREE.Vector2())
  const desired = useRef(new THREE.Vector3())
  const target = useRef(new THREE.Vector3(0, 1.6, 0))

  useEffect(() => {
    target.current.set(0, size.height > size.width ? 2 : 1.6, 0)
  }, [size])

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
    const isPortrait = size.height > size.width
    camera.position.set(0, isPortrait ? 2.8 : 2.2, isPortrait ? 12.2 : 9.2)
    camera.lookAt(target.current)
  }, [camera, size])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    pointer.current.lerp(pointerTarget.current, 1 - Math.pow(0.002, delta))
    const isPortrait = size.height > size.width
    const driftX = reducedMotion ? 0 : Math.sin(t * 0.14) * 0.18
    const driftY = reducedMotion ? 0 : Math.sin(t * 0.1) * 0.08
    desired.current.set(
      driftX + pointer.current.x * 0.4,
      (isPortrait ? 2.8 : 2.2) + driftY + pointer.current.y * 0.18,
      isPortrait ? 12.2 : 9.2,
    )
    camera.position.lerp(desired.current, 1 - Math.pow(0.002, delta))
    camera.lookAt(target.current)
  })

  return null
}

function Scene({ reducedMotion, glow, starTexture, snowTexture }) {
  const { size } = useThree()
  const isPortrait = size.width / size.height < 0.9
  const treeX = isPortrait ? 0 : 2.6
  const treeY = isPortrait ? -2.1 : 0
  const treeZ = isPortrait ? -1 : 0.2
  const treeScale = isPortrait ? 0.72 : 0.95

  return (
    <>
      <color attach="background" args={['#151712']} />
      <fog attach="fog" args={['#151712', 14, 36]} />
      <Sky />
      <Stars texture={starTexture} reducedMotion={reducedMotion} />
      <ambientLight intensity={0.36} color="#d6bd9a" />
      <hemisphereLight args={['#e2c9a3', '#3b3526', 0.72]} />
      <directionalLight position={[-6, 8, 6]} intensity={1.12} color="#ffe2b8" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, treeY, 0]}>
        <circleGeometry args={[20, 64]} />
        <meshStandardMaterial color="#d6cdb4" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[treeX, treeY + 0.05, treeZ]}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial
          map={glow}
          color="#ffb45e"
          transparent
          opacity={0.2}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <DecoratedTree3D
        glow={glow}
        reducedMotion={reducedMotion}
        position={[treeX, treeY, treeZ]}
        scale={treeScale}
      />
      <Bokeh texture={starTexture} reducedMotion={reducedMotion} />
      <Snow texture={snowTexture} reducedMotion={reducedMotion} />
      <CameraRig reducedMotion={reducedMotion} />
    </>
  )
}

export default function FinalScene3D({ reducedMotion }) {
  const containerRef = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const element = containerRef.current
    if (!element || typeof IntersectionObserver === 'undefined') return undefined
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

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
    const snow = radialTexture([
      [0, 'rgba(255, 255, 255, 1)'],
      [0.45, 'rgba(255, 255, 255, 0.95)'],
      [1, 'rgba(255, 255, 255, 0)'],
    ])
    return { glow, star, snow }
  }, [])

  useEffect(() => () => {
    Object.values(textures).forEach((texture) => texture.dispose())
  }, [textures])

  return (
    <div ref={containerRef} className="final-scene__canvas" aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 2.2, 9.2], fov: 50, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
      >
        <Scene
          reducedMotion={reducedMotion}
          glow={textures.glow}
          starTexture={textures.star}
          snowTexture={textures.snow}
        />
      </Canvas>
    </div>
  )
}
