import { Environment, Lightformer } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import {
  BackSide,
  Color,
  ShaderMaterial,
  type Group,
} from 'three'
import { BRAND_HEX } from '../constants'

export function CourtyardLighting() {
  return (
    <>
      {/* Exact atmospheric brand fog blending cleanly into the sky dome horizon */}
      <color attach="background" args={[BRAND_HEX.fog]} />
      <fog attach="fog" args={[BRAND_HEX.fog, 44, 114]} />

      {/* Stylized brand gradient sky dome + floating architectural sky elements */}
      <BrandSkyDome />

      {/* Cool sky bounce paired with deep brand-blue ground bounce */}
      <hemisphereLight args={[BRAND_HEX.fog, BRAND_HEX.blue, 1.05]} />

      {/* Primary directional architectural sunlight — neutral white */}
      <directionalLight
        position={[26, 38, 22]}
        intensity={1.95}
        color={BRAND_HEX.white}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={5}
        shadow-camera-far={105}
        shadow-bias={-0.0003}
        shadow-normalBias={0.04}
      />

      {/* Subtle brand-blue architectural rim light for depth on navy edges */}
      <directionalLight
        position={[-28, 16, -24]}
        intensity={0.58}
        color={BRAND_HEX.blue}
      />

      {/* Very soft brand-mint uplight bounce inside the central atrium */}
      <pointLight
        position={[0, 4.8, 0]}
        intensity={15}
        distance={24}
        decay={2}
        color={BRAND_HEX.mint}
      />

      {/* Procedural studio/sky lightformers strictly in official brand colors */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.4}
          position={[0, 14, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[32, 32, 1]}
          color={BRAND_HEX.white}
        />
        <Lightformer
          form="ring"
          intensity={0.95}
          position={[0, 8, -14]}
          scale={18}
          color={BRAND_HEX.fog}
        />
        <Lightformer
          form="rect"
          intensity={0.78}
          position={[-16, 4, 0]}
          rotation={[0, Math.PI / 2, 0]}
          scale={[24, 10, 1]}
          color={BRAND_HEX.blue}
        />
        <Lightformer
          form="rect"
          intensity={0.58}
          position={[16, 4, 0]}
          rotation={[0, -Math.PI / 2, 0]}
          scale={[24, 10, 1]}
          color={BRAND_HEX.mint}
        />
        <Lightformer
          form="rect"
          intensity={0.6}
          position={[0, -8, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[40, 40, 1]}
          color={BRAND_HEX.navy}
        />
      </Environment>
    </>
  )
}

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldDirection;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldDirection = normalize(worldPosition.xyz);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uHorizonColor;
  uniform vec3 uMidColor;
  uniform vec3 uZenithColor;
  uniform vec3 uAccentColor;
  varying vec3 vWorldDirection;

  void main() {
    float h = clamp(vWorldDirection.y, 0.0, 1.0);

    // Horizon (#EEF3F8) -> Blue (#1F4E8C) -> subtle Navy (#012652) zenith
    float tMid = smoothstep(0.02, 0.56, h);
    float tZenith = smoothstep(0.45, 0.96, h);
    vec3 sky = mix(uHorizonColor, uMidColor, tMid);
    sky = mix(sky, uZenithColor, tZenith * 0.72);

    // Delicate atmospheric glow band near the horizon using Mint (#E7F3EB)
    float band = exp(-pow((h - 0.07) * 9.0, 2.0)) * 0.22;
    sky = mix(sky, uAccentColor, band);

    gl_FragColor = vec4(sky, 1.0);
  }
`

interface CloudSlabDef {
  readonly angle: number
  readonly radius: number
  readonly height: number
  readonly scale: readonly [number, number, number]
  readonly drift: number
  readonly useFogColor: boolean
}

const SKY_CLOUDS: ReadonlyArray<CloudSlabDef> = [
  { angle: 0.2, radius: 66, height: 24, scale: [14, 1.1, 4.6], drift: 0.02, useFogColor: false },
  { angle: 0.85, radius: 74, height: 29, scale: [18, 1.3, 5.4], drift: 0.015, useFogColor: true },
  { angle: 1.65, radius: 62, height: 22, scale: [11, 0.95, 3.8], drift: 0.025, useFogColor: false },
  { angle: 2.35, radius: 78, height: 32, scale: [20, 1.4, 5.8], drift: 0.012, useFogColor: true },
  { angle: 3.2, radius: 68, height: 26, scale: [15, 1.1, 4.2], drift: 0.018, useFogColor: false },
  { angle: 4.1, radius: 72, height: 28, scale: [16, 1.2, 5.0], drift: 0.014, useFogColor: false },
  { angle: 5.0, radius: 64, height: 23, scale: [12, 1.0, 4.0], drift: 0.022, useFogColor: true },
  { angle: 5.65, radius: 76, height: 31, scale: [17, 1.35, 5.2], drift: 0.016, useFogColor: false },
]

function BrandSkyDome() {
  const cloudsRef = useRef<Group>(null)
  const ringUpperRef = useRef<Group>(null)
  const ringLowerRef = useRef<Group>(null)

  const skyMaterial = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader: SKY_VERTEX_SHADER,
        fragmentShader: SKY_FRAGMENT_SHADER,
        side: BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          uHorizonColor: { value: new Color(BRAND_HEX.fog) },
          uMidColor: { value: new Color(BRAND_HEX.blue) },
          uZenithColor: { value: new Color(BRAND_HEX.navy) },
          uAccentColor: { value: new Color(BRAND_HEX.mint) },
        },
      }),
    [],
  )

  useEffect(() => {
    return () => {
      skyMaterial.dispose()
    }
  }, [skyMaterial])

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05)
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += dt * 0.016
    }
    if (ringUpperRef.current) {
      ringUpperRef.current.rotation.y -= dt * 0.028
    }
    if (ringLowerRef.current) {
      ringLowerRef.current.rotation.y += dt * 0.022
    }
  })

  return (
    <group name="brand-sky-dome">
      {/* Large gradient dome enclosing the entire courtyard */}
      <mesh material={skyMaterial} renderOrder={-10}>
        <sphereGeometry args={[128, 32, 24]} />
      </mesh>

      {/* High-altitude stylized halo rings for a crisp, memorable game-world sky */}
      <group ref={ringUpperRef} position={[0, 44, 0]} rotation={[0.16, 0, -0.09]}>
        <mesh>
          <torusGeometry args={[46, 0.28, 12, 96]} />
          <meshBasicMaterial
            color={BRAND_HEX.fog}
            transparent
            opacity={0.34}
            fog={false}
          />
        </mesh>
        {/* Subtle orbiting cube marker on the upper sky ring */}
        <mesh position={[46, 0, 0]} rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          <boxGeometry args={[1.4, 1.4, 1.4]} />
          <meshBasicMaterial
            color={BRAND_HEX.lightGreen}
            transparent
            opacity={0.62}
            fog={false}
          />
        </mesh>
      </group>

      <group ref={ringLowerRef} position={[0, 32, 0]} rotation={[-0.1, 0.5, 0.14]}>
        <mesh>
          <torusGeometry args={[56, 0.22, 10, 96]} />
          <meshBasicMaterial
            color={BRAND_HEX.mint}
            transparent
            opacity={0.28}
            fog={false}
          />
        </mesh>
      </group>

      {/* Minimalist drifting geometric cloud-slabs strictly in White & Fog */}
      <group ref={cloudsRef}>
        {SKY_CLOUDS.map((cloud, idx) => {
          const x = Math.cos(cloud.angle) * cloud.radius
          const z = Math.sin(cloud.angle) * cloud.radius
          return (
            <group
              key={idx}
              position={[x, cloud.height, z]}
              rotation={[0, -cloud.angle + Math.PI / 2, 0]}
            >
              {/* Primary horizontal architectural cloud slab */}
              <mesh scale={[cloud.scale[0], cloud.scale[1], cloud.scale[2]]}>
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial
                  color={cloud.useFogColor ? BRAND_HEX.fog : BRAND_HEX.white}
                  transparent
                  opacity={cloud.useFogColor ? 0.52 : 0.66}
                  fog={false}
                />
              </mesh>
              {/* Stepped companion slab for layered silhouette */}
              <mesh
                position={[cloud.scale[0] * 0.18, cloud.scale[1] * 0.72, -0.4]}
                scale={[cloud.scale[0] * 0.58, cloud.scale[1] * 0.78, cloud.scale[2] * 0.76]}
              >
                <boxGeometry args={[1, 1, 1]} />
                <meshBasicMaterial
                  color={BRAND_HEX.white}
                  transparent
                  opacity={0.44}
                  fog={false}
                />
              </mesh>
            </group>
          )
        })}
      </group>
    </group>
  )
}
