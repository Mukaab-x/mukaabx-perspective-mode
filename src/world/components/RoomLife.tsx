import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BoxGeometry, type Group } from 'three'
import { INTERACTIVE_ZONES } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'

const box = new BoxGeometry(1, 1, 1)
const ROOMS = Object.values(INTERACTIVE_ZONES).filter((z) => z.id !== 'hq' && z.id !== 'contact')

/** Plant, floor lamp, wall shelf and a small helper drone in every glass room. */
export function RoomLife({ materials }: { readonly materials: BrandMaterialSet }) {
  const drones = useRef<Array<Group | null>>([])
  useFrame(({ clock }) => {
    drones.current.forEach((drone, i) => {
      if (!drone) return
      const t = clock.elapsedTime * 0.6 + i * 1.7
      drone.position.set(Math.sin(t) * 1.6, 3.5 + Math.sin(t * 2.3) * 0.15, Math.cos(t) * 1.4)
      drone.rotation.y = t
    })
  })

  return (
    <>
      {ROOMS.map((zone, i) => {
        const [x, y, z] = zone.center
        const back = x < 0 ? -1 : 1
        return (
          <group key={zone.id} position={[x, y, z]}>
            <group position={[back * 3.1, 0, 2.3]}>
              <mesh geometry={box} material={materials.whiteCeramic} position={[0, 0.25, 0]} scale={[0.5, 0.5, 0.5]} />
              <mesh geometry={box} material={materials.foliageDark} position={[0, 0.8, 0]} scale={[0.65, 0.6, 0.65]} />
              <mesh geometry={box} material={materials.foliageLight} position={[0, 1.25, 0]} scale={[0.4, 0.35, 0.4]} />
            </group>
            <group position={[back * 3.1, 0, -2.3]}>
              <mesh geometry={box} material={materials.navyStructural} position={[0, 0.9, 0]} scale={[0.08, 1.8, 0.08]} />
              <mesh geometry={box} material={materials.whiteEmissive} position={[0, 1.9, 0]} scale={[0.4, 0.3, 0.4]} />
            </group>
            <group position={[back * 3.4, 2.6, 0]}>
              <mesh geometry={box} material={materials.navyStructural} scale={[0.35, 0.08, 2]} />
              {[-0.6, 0, 0.6].map((dz, n) => (
                <mesh key={dz} geometry={box} material={n === 1 ? materials.lightGreenEmissive : materials.whiteCeramic} position={[0, 0.22 + n * 0.03, dz]} scale={[0.22, 0.36 + n * 0.06, 0.3]} />
              ))}
            </group>
            <group ref={(node) => { drones.current[i] = node }}>
              <mesh geometry={box} material={materials.whiteCeramic} scale={[0.34, 0.2, 0.34]} />
              <mesh geometry={box} material={materials.lightGreenEmissive} position={[0, 0, 0.18]} scale={[0.18, 0.06, 0.02]} />
              <mesh geometry={box} material={materials.navyStructural} position={[0, 0.14, 0]} scale={[0.6, 0.03, 0.08]} />
            </group>
          </group>
        )
      })}
    </>
  )
}
