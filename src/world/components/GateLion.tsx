import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, MeshStandardMaterial, type Group, type Mesh } from 'three'

const box = new BoxGeometry(1, 1, 1)
const fur = new MeshStandardMaterial({ color: '#e0a84e' })
const mane = new MeshStandardMaterial({ color: '#8a4b1f' })
const cream = new MeshStandardMaterial({ color: '#f4dfae' })
const black = new MeshStandardMaterial({ color: '#17130f' })
const red = new MeshStandardMaterial({ color: '#c8252c' })
const white = new MeshStandardMaterial({ color: '#f6f4f0' })

/** Sitting lion cub in a red shemagh that waves with one hand. */
export function GateLion() {
  const head = useRef<Group>(null)
  const arm = useRef<Group>(null)
  const tail = useRef<Group>(null)
  const eyes = useRef<Array<Mesh | null>>([])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const waving = t % 5 < 3
    if (arm.current) arm.current.rotation.z = waving ? -2.5 + Math.sin(t * 9) * 0.35 : -0.15
    if (head.current) head.current.rotation.z = Math.sin(t * 0.9) * 0.14
    if (tail.current) tail.current.rotation.z = Math.sin(t * 2.5) * 0.4
    const open = t % 3.4 < 0.14 ? 0.015 : 0.09
    eyes.current.forEach((mesh) => { if (mesh) mesh.scale.y = open })
  })

  return (
    <group position={[-4.6, 0, 1.6]} rotation={[0, 0.35, 0]} scale={1.35}>
      <mesh geometry={box} material={fur} position={[0, 0.45, -0.05]} scale={[0.56, 0.7, 0.5]} />
      <mesh geometry={box} material={cream} position={[0, 0.42, 0.21]} scale={[0.32, 0.46, 0.04]} />
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh geometry={box} material={fur} position={[side * 0.3, 0.16, 0]} scale={[0.22, 0.32, 0.5]} />
          <mesh geometry={box} material={cream} position={[side * 0.28, 0.07, 0.32]} scale={[0.24, 0.14, 0.2]} />
        </group>
      ))}
      {/* Resting left arm */}
      <mesh geometry={box} material={fur} position={[0.33, 0.52, 0.14]} scale={[0.16, 0.46, 0.18]} />
      <mesh geometry={box} material={cream} position={[0.33, 0.26, 0.17]} scale={[0.19, 0.16, 0.22]} />
      {/* Waving right arm, pivoting at the shoulder */}
      <group ref={arm} position={[-0.34, 0.7, 0.16]}>
        <mesh geometry={box} material={fur} position={[0, -0.23, 0]} scale={[0.16, 0.46, 0.18]} />
        <mesh geometry={box} material={cream} position={[0, -0.5, 0]} scale={[0.21, 0.18, 0.22]} />
      </group>
      <group ref={tail} position={[0.1, 0.18, -0.32]}>
        <mesh geometry={box} material={fur} position={[0.14, 0.2, -0.05]} rotation={[0, 0, -0.6]} scale={[0.1, 0.55, 0.1]} />
        <mesh geometry={box} material={mane} position={[0.31, 0.43, -0.05]} scale={[0.17, 0.17, 0.17]} />
      </group>
      <group ref={head} position={[0, 1.1, 0.06]}>
        <mesh geometry={box} material={mane} position={[0, -0.02, -0.04]} scale={[0.78, 0.7, 0.34]} />
        <mesh geometry={box} material={fur} position={[0, 0, 0.1]} scale={[0.54, 0.48, 0.3]} />
        <mesh geometry={box} material={cream} position={[0, -0.11, 0.28]} scale={[0.3, 0.19, 0.1]} />
        <mesh geometry={box} material={black} position={[0, -0.04, 0.34]} scale={[0.12, 0.08, 0.04]} />
        {[-1, 1].map((side, i) => (
          <mesh key={side} ref={(node) => { eyes.current[i] = node }} geometry={box} material={black} position={[side * 0.14, 0.07, 0.26]} scale={[0.08, 0.09, 0.02]} />
        ))}
        {/* Red shemagh with white checks and a black agal */}
        <mesh geometry={box} material={red} position={[0, 0.38, -0.02]} scale={[0.84, 0.2, 0.56]} />
        <mesh geometry={box} material={red} position={[0, -0.02, -0.26]} scale={[0.86, 0.84, 0.1]} />
        {[-1, 1].map((side) => (
          <mesh key={side} geometry={box} material={red} position={[side * 0.43, 0.02, 0.02]} scale={[0.09, 0.72, 0.42]} />
        ))}
        {[-0.3, -0.1, 0.1, 0.3].map((x, n) => (
          <mesh key={x} geometry={box} material={white} position={[x, 0.34 + (n % 2) * 0.08, 0.265]} scale={[0.07, 0.06, 0.02]} />
        ))}
        {[0.46, 0.53].map((y) => (
          <mesh key={y} geometry={box} material={black} position={[0, y, -0.02]} scale={[0.66, 0.045, 0.5]} />
        ))}
      </group>
    </group>
  )
}
