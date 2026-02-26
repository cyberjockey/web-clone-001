import React, { useRef, useMemo, useEffect, useCallback, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'

// Shared interaction state
const state = {
    scroll: 0,
    mouse: { x: 0, y: 0 },
    isHovering: false,
}

function ImageCard({ url, position, rotation, width, height, radius, onClick, index, loaderHidden }) {
    const texture = useTexture(url)

    // Create a curved plane matching the cylinder's radius
    const geom = useMemo(() => {
        const thetaLength = width / radius
        const g = new THREE.CylinderGeometry(radius, radius, height, 16, 1, true, -thetaLength / 2, thetaLength)
        // Translate so its pivot mimics a simple plane at (0,0,0) instead of the cylinder's center
        g.translate(0, 0, -radius)
        return g
    }, [width, height, radius])

    const meshRef = useRef()
    const worldPos = useMemo(() => new THREE.Vector3(), [])

    useFrame((_, delta) => {
        if (!meshRef.current) return
        meshRef.current.getWorldPosition(worldPos)

        // Shade images: bright at the front (Z > 0), dark at the back (Z < 0)
        const fade = THREE.MathUtils.clamp((worldPos.z + radius) / (radius * 1.5), 0.1, 1.0)
        meshRef.current.material.color.setScalar(fade)

        // Setup initial fade-in from 0 to 0.95 with stagger
        // Assumes 60fps, scale delay by index. Since useFrame fires rapidly, use a time tracker.
    })

    const timeRef = useRef(0)
    useFrame((state, delta) => {
        if (!meshRef.current) return
        if (!loaderHidden) return
        timeRef.current += delta

        const delay = index * 0.03
        if (timeRef.current > delay) {
            if (meshRef.current.material.opacity < 1.0) {
                meshRef.current.material.opacity += delta * 1.5
            }
        }
    })

    return (
        <mesh
            ref={meshRef}
            position={position}
            rotation={rotation}
            onClick={(e) => { e.stopPropagation(); onClick && onClick(url); }}
            onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
            onPointerOut={(e) => { e.stopPropagation(); document.body.style.cursor = 'auto'; }}
            material-transparent={true}
        >
            <primitive object={geom} attach="geometry" />
            <meshBasicMaterial
                map={texture}
                side={THREE.DoubleSide}
                transparent={true}
                depthWrite={false}
                opacity={0.0} // Will be animated
            />
        </mesh>
    )
}

function HelixSpiral({ images, onItemClick, loaderHidden }) {
    const group = useRef()

    // Layout constants
    const TOTAL = images.length   // 58
    const TURNS = 3.0             // more loops = tighter/denser appearance
    const RADIUS = 4.2            // slightly tighter radius
    const TOTAL_HEIGHT = 7.0      // reduced height = tighter image spacing
    const IMG_W = 1.45
    const IMG_H = 2.05

    const items = useMemo(() => {
        return images.map((img, i) => {
            const t = i / (TOTAL - 1)
            const angle = t * TURNS * Math.PI * 2  // 0 → TURNS×2π

            const x = Math.sin(angle) * RADIUS
            const z = Math.cos(angle) * RADIUS
            const y = (t - 0.5) * TOTAL_HEIGHT

            return {
                url: img.asset.replace('https://cdn.sanity.io/images', '/sanity-images'),
                position: new THREE.Vector3(x, y, z),
                // Face outward from cylinder axis
                rotation: new THREE.Euler(0, angle, 0),
            }
        })
    }, [images])

    const lerpRotY = useRef(0)
    const lerpTiltX = useRef(0)
    const lerpScroll = useRef(0)
    const mountAnim = useRef(0) // 0 to 1

    useFrame((_, delta) => {
        if (!group.current) return
        const dt = Math.min(delta, 0.05)

        // Read scroll natively every frame to guarantee smooth sync with Lenis
        state.scroll = window.scrollY

        // Mount Animation (fade in / slide up)
        if (loaderHidden) {
            mountAnim.current = THREE.MathUtils.lerp(mountAnim.current, 1, dt * 2)
        }

        const baseSpeed = state.isHovering
            ? 0.05 + state.mouse.x * 0.15
            : 0.05

        lerpRotY.current += baseSpeed * dt

        const targetTilt = state.isHovering ? -state.mouse.y * 0.2 : 0
        lerpTiltX.current = THREE.MathUtils.lerp(lerpTiltX.current, targetTilt, dt * 3)
        // Interpolate raw scroll value
        lerpScroll.current = THREE.MathUtils.lerp(lerpScroll.current, state.scroll, dt * 5)

        // 1 pixel of scroll = strongly rotating the spiral
        const scrollRotation = lerpScroll.current * 0.015

        group.current.rotation.y = lerpRotY.current + scrollRotation
        group.current.rotation.x = lerpTiltX.current

        // User requested 1.5x sizing overall, animate scale in from 1.0 to 1.5
        const currentScale = 1.0 + (mountAnim.current * 0.5)
        group.current.scale.set(currentScale, currentScale, currentScale)

        // Shift up dramatically as user scrolls down
        const targetPosY = -5.5 + (lerpScroll.current * 0.015)
        const initialPosY = -18.0
        group.current.position.y = THREE.MathUtils.lerp(initialPosY, targetPosY, mountAnim.current)
    })

    return (
        <group ref={group}>
            <Suspense fallback={null}>
                {items.map((item, i) => (
                    <ImageCard
                        key={i}
                        url={item.url}
                        position={item.position.toArray()}
                        rotation={[item.rotation.x, item.rotation.y, item.rotation.z]}
                        width={IMG_W}
                        height={IMG_H}
                        radius={RADIUS}
                        onClick={onItemClick}
                        index={i}
                        loaderHidden={loaderHidden}
                    />
                ))}
            </Suspense>
        </group>
    )
}

export default function HeroCylinder({ images, onItemClick, loaderHidden }) {
    if (!images || images.length === 0) return null

    const wrapRef = useRef(null)

    const onMouseMove = useCallback((e) => {
        if (!wrapRef.current) return
        const r = wrapRef.current.getBoundingClientRect()
        state.mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1
        state.mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1
    }, [])

    return (
        <div
            ref={wrapRef}
            style={{
                position: 'sticky',
                top: 0,
                width: '100%',
                height: '100vh',
                zIndex: 10001,
                cursor: 'none',
                touchAction: 'pan-y',
            }}
            onMouseMove={onMouseMove}
            onMouseEnter={() => { state.isHovering = true }}
            onMouseLeave={() => { state.isHovering = false }}
        >
            <Canvas
                camera={{ position: [0, 2.5, 13], fov: 55 }}
                style={{ width: '100%', height: '100%', touchAction: 'pan-y' }}
                gl={{ antialias: true, alpha: true }}
            >
                <ambientLight intensity={1.4} />
                <Suspense fallback={null}>
                    <HelixSpiral images={images} onItemClick={onItemClick} loaderHidden={loaderHidden} />
                </Suspense>
            </Canvas>
        </div>
    )
}
