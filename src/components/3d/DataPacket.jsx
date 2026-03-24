import { useStore } from '../../store/useStore'
import { useRef, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Trail, Text } from '@react-three/drei'
import * as THREE from 'three'

export default function DataPacket({ packet }) {
  const { id, targetId, startPos, color, addr } = packet
  const removePacket = useStore(state => state.removePacket)
  const recordHit = useStore(state => state.recordHit)
  const recordMiss = useStore(state => state.recordMiss)
  const memoryLayers = useStore(state => state.memoryLayers)

  const groupRef = useRef()
  const targetLayerIndex = memoryLayers.findIndex(m => m.id === targetId)
  
  const [currentSegment, setCurrentSegment] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [statusText, setStatusText] = useState("Requesting data...")

  // Initialization timeout 
  useEffect(() => {
    if (groupRef.current) groupRef.current.position.set(...startPos)
  }, [startPos])

  useFrame((state, delta) => {
    if (!groupRef.current || isFinished) return

    // Ensure we don't go out of bounds
    const layer = memoryLayers[currentSegment]
    if (!layer) return

    const targetPos = new THREE.Vector3(0, layer.position[1] + 1, 0)
    
    // Move towards current layer (slower for clear non-tech visibility)
    groupRef.current.position.lerp(targetPos, delta * 3.5)
    
    // Floating bobbing effect
    groupRef.current.position.x = Math.sin(state.clock.elapsedTime * 8) * 0.1
    
    // Check if we reached this layer
    const dist = groupRef.current.position.distanceTo(targetPos)
    if (dist < 0.3) {
      if (layer.id === targetId) {
        // Hit! Vary the message based on speed
        setIsFinished(true)
        if (layer.index <= 3) {
           setStatusText("✅ Fast access achieved!")
        } else {
           setStatusText("✅ Data retrieved from deeper memory.")
        }
        recordHit()
        setTimeout(() => removePacket(id), 2500) // Keep on screen longer to read it
      } else {
        // Miss! Move to next segment. Update text based on depth.
        if (layer.index <= 2) {
           setStatusText("Searching in fast memory...")
        } else {
           setStatusText("Accessing deeper storage if needed...")
        }
        recordMiss()
        setCurrentSegment(prev => prev + 1)
      }
    }
  })

  return (
    <group ref={groupRef}>
      {/* Floating Status Text clearly visible for Non-Tech Users */}
      <Text
        position={[0, 1.2, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="bottom"
        outlineWidth={0.05}
        outlineColor="#000"
        fontWeight={800}
      >
        {statusText}
      </Text>
      
      {addr && (
        <Text
          position={[0, 0.8, 0]}
          fontSize={0.25}
          color="#a5d6ff"
          anchorX="center"
          anchorY="bottom"
          outlineWidth={0.03}
          outlineColor="#000"
        >
          {`Looking for: ${addr}`}
        </Text>
      )}

      <Trail width={2} color={color} length={20} decay={1.5} local={false}>
        <mesh castShadow rotation={[Math.PI / 4, Math.PI / 4, 0]}>
          {/* Changed to a larger bright Box instead of a tiny sphere */}
          <boxGeometry args={[0.8, 0.8, 0.8]} />
          <meshStandardMaterial 
            color="#fff" 
            emissive={color}
            emissiveIntensity={4}
            roughness={0.1}
            metalness={0.9}
          />
        </mesh>
      </Trail>
    </group>
  )
}
