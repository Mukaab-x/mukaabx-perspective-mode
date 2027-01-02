import { useLayoutEffect, useMemo, useRef } from 'react'
import { Object3D, type InstancedMesh } from 'three'
import { COURTYARD_ELEVATIONS } from '../constants'
import type { BrandMaterialSet } from '../utils/materials'

interface CourtyardGroundProps {
  readonly materials: BrandMaterialSet
}

export function CourtyardGround({ materials }: CourtyardGroundProps) {
  const paversRef = useRef<InstancedMesh>(null)
  const bollardRef = useRef<InstancedMesh>(null)

  const paverMatrices = useMemo(() => {
    const list: Array<{ x: number; z: number; sx: number; sz: number }> = []
    for (let z = -20; z <= 20; z += 4.0) {
      if (Math.abs(z) < 7.2) continue
      list.push({ x: -2.2, z, sx: 1.5, sz: 2.6 })
      list.push({ x: 2.2, z, sx: 1.5, sz: 2.6 })
    }
    for (let x = -9.0; x <= 9.0; x += 3.0) {
      if (Math.abs(x) < 6.8) continue
      list.push({ x, z: -2.1, sx: 2.2, sz: 1.4 })
      list.push({ x, z: 2.1, sx: 2.2, sz: 1.4 })
    }
    return list
  }, [])

  const bollardPositions = useMemo(() => {
    const pts: Array<[number, number, number]> = []
    for (const z of [-16, -12, 12, 16]) {
      pts.push([-4.2, COURTYARD_ELEVATIONS.plaza, z])
      pts.push([4.2, COURTYARD_ELEVATIONS.plaza, z])
    }
    for (const z of [-16, -8, 8, 16]) {
      pts.push([13.2, COURTYARD_ELEVATIONS.projectsDeck, z])
      pts.push([-13.2, COURTYARD_ELEVATIONS.servicesDeck, z])
    }
    return pts
  }, [])

  useLayoutEffect(() => {
    const dummy = new Object3D()
    if (paversRef.current) {
      paverMatrices.forEach((p, i) => {
        dummy.position.set(p.x, COURTYARD_ELEVATIONS.plaza + 0.03, p.z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(p.sx, 0.06, p.sz)
        dummy.updateMatrix()
        paversRef.current!.setMatrixAt(i, dummy.matrix)
      })
      paversRef.current.instanceMatrix.needsUpdate = true
    }

    if (bollardRef.current) {
      bollardPositions.forEach(([x, y, z], i) => {
        dummy.position.set(x, y + 0.42, z)
        dummy.rotation.set(0, 0, 0)
        dummy.scale.set(1, 1, 1)
        dummy.updateMatrix()
        bollardRef.current!.setMatrixAt(i, dummy.matrix)
      })
      bollardRef.current.instanceMatrix.needsUpdate = true
    }
  }, [paverMatrices, bollardPositions])

  return (
    <group name="courtyard-ground">
      {/* Horizon ground blending into atmospheric Fog (#EEF3F8) */}
      <mesh
        position={[0, COURTYARD_ELEVATIONS.outerGround - 0.1, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={materials.fogStone}
        receiveShadow
      >
        <planeGeometry args={[260, 260]} />
      </mesh>

      {/* Expansive Navy campus base */}
      <mesh
        position={[0, (COURTYARD_ELEVATIONS.outerGround + COURTYARD_ELEVATIONS.lowerApron) / 2, 0]}
        material={materials.navyMatte}
        receiveShadow
      >
        <boxGeometry args={[76, COURTYARD_ELEVATIONS.lowerApron - COURTYARD_ELEVATIONS.outerGround, 76]} />
      </mesh>

      <mesh
        position={[0, COURTYARD_ELEVATIONS.lowerApron + 0.02, 0]}
        material={materials.blueFacade}
        receiveShadow
      >
        <boxGeometry args={[72, 0.08, 72]} />
      </mesh>

      {/* Main central courtyard slab */}
      <mesh
        position={[0, -0.14, 0]}
        material={materials.navyMatte}
        receiveShadow
        castShadow
      >
        <boxGeometry args={[62, 0.28, 60]} />
      </mesh>

      {/* Crisp White architectural inner courtyard walkways */}
      <mesh position={[0, 0.005, 0]} material={materials.whiteCeramic} receiveShadow>
        <boxGeometry args={[22, 0.03, 44]} />
      </mesh>
      <mesh position={[0, 0.005, 0]} material={materials.whiteCeramic} receiveShadow>
        <boxGeometry args={[28, 0.03, 18]} />
      </mesh>

      {/* Geometric diamond inlay around Central HQ */}
      <mesh
        position={[0, 0.025, 0]}
        rotation={[0, Math.PI / 4, 0]}
        material={materials.navyStructural}
        receiveShadow
      >
        <boxGeometry args={[14.8, 0.03, 14.8]} />
      </mesh>
      <mesh
        position={[0, 0.04, 0]}
        rotation={[0, Math.PI / 4, 0]}
        material={materials.mintDeck}
        receiveShadow
      >
        <boxGeometry args={[12.8, 0.03, 12.8]} />
      </mesh>

      {/* Embedded Light Green leading-line spine strips */}
      <mesh position={[0, 0.032, 14.5]} material={materials.lightGreenStrip}>
        <boxGeometry args={[0.28, 0.02, 15]} />
      </mesh>
      <mesh position={[0, 0.032, -14.5]} material={materials.lightGreenStrip}>
        <boxGeometry args={[0.28, 0.02, 15]} />
      </mesh>
      <mesh position={[-8.8, 0.032, 0]} material={materials.lightGreenStrip}>
        <boxGeometry args={[5.5, 0.02, 0.26]} />
      </mesh>
      <mesh position={[8.8, 0.032, 0]} material={materials.lightGreenStrip}>
        <boxGeometry args={[5.5, 0.02, 0.26]} />
      </mesh>

      {/* === SOUTH ARRIVAL TERRACE (y = 0.25) === */}
      <group name="arrival-terrace">
        <mesh
          position={[0, COURTYARD_ELEVATIONS.arrivalTerrace / 2, 24.0]}
          material={materials.navyStructural}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[19, COURTYARD_ELEVATIONS.arrivalTerrace, 9.2]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.arrivalTerrace + 0.015, 24.0]}
          material={materials.whiteCeramic}
          receiveShadow
        >
          <boxGeometry args={[17.2, 0.03, 7.6]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.arrivalTerrace / 2 - 0.02, 18.0]}
          rotation={[-0.083, 0, 0]}
          material={materials.fogStone}
          receiveShadow
        >
          <boxGeometry args={[9.0, 0.08, 3.05]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.arrivalTerrace + 0.025, 19.45]}
          material={materials.lightGreenEmissive}
        >
          <boxGeometry args={[9.1, 0.03, 0.14]} />
        </mesh>
      </group>

      {/* === WEST SERVICES TERRACE (y = 0.35, spans x: -12.6 to -29.5, z: -21 to +21) === */}
      <group name="services-terrace">
        <mesh
          position={[-21.0, COURTYARD_ELEVATIONS.servicesDeck / 2, 0]}
          material={materials.navyMatte}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[17.0, COURTYARD_ELEVATIONS.servicesDeck, 42]} />
        </mesh>
        <mesh
          position={[-21.0, COURTYARD_ELEVATIONS.servicesDeck + 0.015, 0]}
          material={materials.whiteCeramic}
          receiveShadow
        >
          <boxGeometry args={[15.6, 0.03, 40.4]} />
        </mesh>
        <mesh
          position={[-12.56, COURTYARD_ELEVATIONS.servicesDeck - 0.08, 0]}
          material={materials.greenAccent}
        >
          <boxGeometry args={[0.08, 0.14, 41]} />
        </mesh>
        {/* Wide sloped ramp connecting central plaza to Services Wing */}
        <mesh
          position={[-11.1, COURTYARD_ELEVATIONS.servicesDeck / 2 - 0.02, 0]}
          rotation={[0, 0, -0.116]}
          material={materials.fogStone}
          receiveShadow
        >
          <boxGeometry args={[3.05, 0.08, 10.4]} />
        </mesh>
      </group>

      {/* === EAST PROJECTS GALLERY MINT TERRACE (y = 0.35, spans x: +12.6 to +29.5, z: -21 to +21) === */}
      <group name="projects-terrace">
        <mesh
          position={[21.0, COURTYARD_ELEVATIONS.projectsDeck / 2, 0]}
          material={materials.navyStructural}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[17.0, COURTYARD_ELEVATIONS.projectsDeck, 42]} />
        </mesh>
        <mesh
          position={[21.0, COURTYARD_ELEVATIONS.projectsDeck + 0.018, 0]}
          material={materials.mintDeck}
          receiveShadow
        >
          <boxGeometry args={[15.6, 0.036, 40.4]} />
        </mesh>
        <mesh
          position={[12.56, COURTYARD_ELEVATIONS.projectsDeck - 0.08, 0]}
          material={materials.lightGreenStrip}
        >
          <boxGeometry args={[0.08, 0.14, 41]} />
        </mesh>
        {/* Wide sloped ramp from central plaza */}
        <mesh
          position={[11.1, COURTYARD_ELEVATIONS.projectsDeck / 2 - 0.02, 0]}
          rotation={[0, 0, 0.116]}
          material={materials.whiteCeramic}
          receiveShadow
        >
          <boxGeometry args={[3.05, 0.08, 10.4]} />
        </mesh>
      </group>

      {/* === NORTH VISTA TERRACE (y = 0.50) === */}
      <group name="north-terrace">
        <mesh
          position={[0, COURTYARD_ELEVATIONS.northVista / 2, -24.0]}
          material={materials.navyMatte}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[20, COURTYARD_ELEVATIONS.northVista, 9.2]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.northVista + 0.018, -24.0]}
          material={materials.blueFacade}
          receiveShadow
        >
          <boxGeometry args={[18.2, 0.036, 7.6]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.northVista + 0.038, -24.0]}
          material={materials.whiteCeramic}
          receiveShadow
        >
          <boxGeometry args={[13.6, 0.025, 5.8]} />
        </mesh>
        <mesh
          position={[0, COURTYARD_ELEVATIONS.northVista / 2 - 0.02, -18.0]}
          rotation={[0.165, 0, 0]}
          material={materials.whiteCeramic}
          receiveShadow
        >
          <boxGeometry args={[10.4, 0.08, 3.05]} />
        </mesh>
      </group>

      {/* Perimeter framing corners */}
      <PerimeterFrames materials={materials} />

      <instancedMesh
        ref={paversRef}
        args={[undefined, undefined, paverMatrices.length]}
        material={materials.blueFacade}
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>

      <instancedMesh
        ref={bollardRef}
        args={[undefined, undefined, bollardPositions.length]}
        material={materials.navyStructural}
        castShadow
      >
        <boxGeometry args={[0.2, 0.84, 0.2]} />
      </instancedMesh>
    </group>
  )
}

function PerimeterFrames({ materials }: { readonly materials: BrandMaterialSet }) {
  const cornerCoords: Array<[number, number, number]> = [
    [-30, 0, -29],
    [30, 0, -29],
    [-30, 0, 29],
    [30, 0, 29],
  ]

  return (
    <group name="perimeter-frames">
      {cornerCoords.map(([x, , z], idx) => {
        const sx = Math.sign(x)
        const sz = Math.sign(z)
        return (
          <group key={idx} position={[x, 0, z]}>
            <mesh position={[0, 1.4, 0]} material={materials.navyMatte} castShadow receiveShadow>
              <boxGeometry args={[3.4, 2.8, 3.4]} />
            </mesh>
            <mesh position={[-sx * 0.45, 3.05, -sz * 0.45]} material={materials.whiteCeramic} castShadow>
              <boxGeometry args={[2.2, 0.4, 2.2]} />
            </mesh>
            <mesh position={[0, 2.85, 0]} material={materials.lightGreenStrip}>
              <boxGeometry args={[3.5, 0.08, 3.5]} />
            </mesh>
            <mesh position={[-sx * 6.5, 0.65, 0]} material={materials.navyStructural} castShadow receiveShadow>
              <boxGeometry args={[10.0, 1.3, 1.1]} />
            </mesh>
            <mesh position={[-sx * 6.5, 1.35, 0]} material={materials.blueFacade} receiveShadow>
              <boxGeometry args={[9.8, 0.12, 1.25]} />
            </mesh>
            <mesh position={[0, 0.65, -sz * 6.5]} material={materials.navyStructural} castShadow receiveShadow>
              <boxGeometry args={[1.1, 1.3, 10.0]} />
            </mesh>
            <mesh position={[0, 1.35, -sz * 6.5]} material={materials.blueFacade} receiveShadow>
              <boxGeometry args={[1.25, 0.12, 9.8]} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
