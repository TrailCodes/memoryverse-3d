import { useStore } from '../../store/useStore'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

function Arrow({ start, end, active, color, pointingDown }) {
  const arrowRef = useRef()
  const vecStart = new THREE.Vector3(...start)
  const vecEnd = new THREE.Vector3(...end)
  const dir = new THREE.Vector3().subVectors(vecEnd, vecStart)
  const length = dir.length()
  
  // Position the arrow center halfway
  const position = new THREE.Vector3().addVectors(vecStart, vecEnd).multiplyScalar(0.5)
  // Arrow material animation
  const materialRef = useRef()

  useFrame((state) => {
    if (materialRef.current) {
      const targetEmissive = active ? 2.0 : 0.1
      materialRef.current.emissiveIntensity = THREE.MathUtils.lerp(materialRef.current.emissiveIntensity, targetEmissive, 0.1)
      
      if (active) {
        // Simple bobbing animation when active
        arrowRef.current.position.y = position.y + Math.sin(state.clock.elapsedTime * 10) * 0.1
      }
    }
  })

  return (
    <group ref={arrowRef} position={position}>
      {/* Shaft */}
      <mesh position={[0, 0, 0]}>
        <cylinderGeometry args={[0.05, 0.05, length - 0.6, 8]} />
        <meshStandardMaterial ref={materialRef} color="#fff" emissive={color} emissiveIntensity={0.1} />
      </mesh>
      {/* Head */}
      <mesh position={[0, pointingDown ? -(length / 2) + 0.3 : (length / 2) - 0.3, 0]} rotation={[pointingDown ? Math.PI : 0, 0, 0]}>
        <coneGeometry args={[0.3, 0.6, 16]} />
        <meshStandardMaterial color="#fff" emissive={color} emissiveIntensity={active ? 2.0 : 0.1} />
      </mesh>
    </group>
  )
}

export default function FlowArrows() {
  const memoryLayers = useStore(state => state.memoryLayers)
  const dataPackets = useStore(state => state.dataPackets)
  const currentMicroStep = useStore(state => state.currentMicroStep)

  // We have 6 layers. Draw arrows between layer i and i+1
  const pairs = []
  for (let i = 0; i < memoryLayers.length - 1; i++) {
    pairs.push({ top: memoryLayers[i], bottom: memoryLayers[i+1] })
  }

  // Determine if there is activity flowing down or up
  // Simplified: if currentMicroStep === 'MEMORY', highlight the path to target.
  // Or check if a data packet exists and is targeting someone.
  const isAnyTransferActive = dataPackets.length > 0 || currentMicroStep === 'MEMORY' || currentMicroStep === 'WRITEBACK'

  return (
    <group>
      {/* Downward Bus (Left side) */}
      {pairs.map((pair, i) => {
        // Arrow is active if a packet is bound for a layer >= bottom index
        const isActive = isAnyTransferActive && dataPackets.some(p => {
           const targetLayer = memoryLayers.find(m => m.id === p.targetId)
           return targetLayer && targetLayer.index >= pair.bottom.index
        })

        // Draw arrow from top's left edge to bottom's left edge
        // The max width is storage (11.5). Let's use X = -6.5 for all down arrows to make a straight bus.
        const xOffset = -6.5
        const start = [xOffset, pair.top.position[1] - 0.5, 0]
        const end = [xOffset, pair.bottom.position[1] + 0.5, 0]

        return (
          <Arrow 
            key={`down-${i}`} 
            start={start} 
            end={end} 
            active={isActive} 
            color="#58a6ff" 
            pointingDown={true} 
          />
        )
      })}

      {/* Upward Bus (Right side) */}
      {pairs.map((pair, i) => {
        // Active when there's an active packet hitting and returning, or arbitrary for visual flair.
        // For visual appeal, if physics bounce is happening, we might just highlight it. Let's make it pulse if any transfer is active.
        const xOffset = 6.5
        const start = [xOffset, pair.bottom.position[1] + 0.5, 0]
        const end = [xOffset, pair.top.position[1] - 0.5, 0]
        
        // Let's highlight up arrows slowly as a background "return" line or when hits occur
        const isActive = useStore(state => state.metrics.hits) % 2 !== 0 && isAnyTransferActive

        return (
          <Arrow 
            key={`up-${i}`} 
            start={start} 
            end={end} 
            active={isActive || isAnyTransferActive} 
            color="#7ee787" 
            pointingDown={false} 
          />
        )
      })}
    </group>
  )
}
