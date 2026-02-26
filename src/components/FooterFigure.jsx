import React, { useRef, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

// Shared mouse state
const mouse = { x: 0, y: 0 }

function Model({ url }) {
    const { scene } = useGLTF(url)
    const { viewport } = useThree()
    const group = useRef()

    // Store all relevant bones we want to rotate (head, neck, upper spine) to make the movement look natural but localized
    const bonesRef = useRef([])

    useEffect(() => {
        const bonesToTrack = []
        scene.traverse((child) => {
            if (child.isMesh) {
                // Adjust opacity based on user feedback (more transparent)
                child.material.transparent = true
                child.material.opacity = 0.4
            }
            if (child.isBone) {
                const name = (child.name || '').toLowerCase()
                // Grab the head, neck, and upper spine bones (ignoring duplicates like head_a)
                if (name === 'head' || name === 'neck' || name === 'spine3') {
                    // Store the bone reference along with its initial resting rotation
                    bonesToTrack.push({
                        bone: child,
                        baseRotation: child.rotation.clone()
                    })
                }
            }
        })
        bonesRef.current = bonesToTrack
    }, [scene])

    useFrame((_, delta) => {
        // Subtle offset based on mouse position
        // When mouse is right (positive), rotate positive Y to look right (viewer's right)
        const offsetY = mouse.x * 0.6
        // When mouse is up (positive), rotate positive X to look up
        const offsetX = mouse.y * 0.3

        bonesRef.current.forEach(({ bone, baseRotation }) => {
            // Apply the offset on top of the bone's original resting rotation
            const targetY = baseRotation.y + offsetY
            const targetX = baseRotation.x + offsetX

            bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, targetY, delta * 5)
            bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, targetX, delta * 5)
        })
    })

    // Scale the model so it feels grand and takes up horizontal space
    const scale = Math.max(viewport.width * 1.2, viewport.height * 1.2)

    // Anchor exactly at the bottom border (-viewport.height / 2).
    // The offset multiplier (0.8) drastically pushes the body down out of view,
    // leaving only the collarbone/shoulders pointing up.
    const posY = -(viewport.height / 2) - (scale * 0.8)

    return (
        <primitive
            ref={group}
            object={scene}
            scale={scale}
            position={[0, posY, 0]}
            rotation={[0, Math.PI, 0]}
        />
    )
}

export default function FooterFigure() {
    useEffect(() => {
        const handleMove = (e) => {
            mouse.x = (e.clientX / window.innerWidth) * 2 - 1
            mouse.y = -((e.clientY / window.innerHeight) * 2 - 1)
        }
        window.addEventListener('mousemove', handleMove)
        return () => window.removeEventListener('mousemove', handleMove)
    }, [])

    return (
        <Canvas
            camera={{ position: [0, 0, 10], fov: 45 }}
            style={{ width: '100%', height: '100%', pointerEvents: 'none' }}
            gl={{ antialias: true, alpha: true }}
        >
            <ambientLight intensity={2.5} color="#ffffff" />
            <directionalLight position={[3, 6, 4]} intensity={2.0} color="#ffffff" />
            <directionalLight position={[-3, 3, -2]} intensity={1.0} color="#ffffff" />
            <React.Suspense fallback={null}>
                <Model url="/assets/2df021c4c28359598c4e762329abc4ffabbe87b6.glb" />
            </React.Suspense>
        </Canvas>
    )
}

useGLTF.preload("/assets/2df021c4c28359598c4e762329abc4ffabbe87b6.glb")
