import { useRef, useState } from 'react'
import { useBox } from '@react-three/cannon'
import { Text, Edges } from '@react-three/drei'
import { useStore } from '../../store/useStore'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function MemoryBank({ layer }) {
  const { id, label, position, color } = layer
  // Increase box dimensions slightly for lower levels (index)
  const width = 4 + layer.index * 1.5
  const height = 1
  const depth = 2 + layer.index * 0.5
  const args = [width, height, depth]

  const [ref] = useBox(() => ({
    type: 'Static',
    position,
    args,
    userData: { id } // Used for collision detection
  }))

  const setSelectedNode = useStore(state => state.setSelectedNode)
  const selectedNode = useStore(state => state.selectedNode)
  const isSelected = selectedNode?.id === id
  const [hovered, setHover] = useState(false)

  const currentMicroStep = useStore(state => state.currentMicroStep)

  // Emissive color animation when hovering or selected
  const materialRef = useRef()
  useFrame((state, delta) => {
    if (materialRef.current) {
      let targetEmissive = (hovered || isSelected) ? 0.8 : 0.2
      
      // Dynamic Execution Highlighting
      if (currentMicroStep !== 'IDLE') {
        if (id === 'cpu' && ['FETCH', 'DECODE', 'EXECUTE'].includes(currentMicroStep)) {
          targetEmissive = 1.0 // CPU glows brightly while thinking
        }
        if (['l1', 'l2', 'l3', 'ram'].includes(id) && currentMicroStep === 'MEMORY') {
          targetEmissive = 0.5 // Memory glows slightly when accessed
        }
      }

      materialRef.current.emissive.lerp(new THREE.Color(color).multiplyScalar(targetEmissive), 0.1)
    }
  })

  return (
    <mesh 
      ref={ref}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto' }}
      onClick={(e) => { e.stopPropagation(); setSelectedNode(id) }}
      castShadow
      receiveShadow
    >
      <boxGeometry args={args} />
      <meshStandardMaterial 
        ref={materialRef}
        color="#111" 
        emissive={color}
        emissiveIntensity={0.2}
        roughness={0.2}
        metalness={0.8}
        transparent
        opacity={0.8}
      />
      <Edges scale={1} threshold={15} color={color} />
      
      {/* Front Face Label */}
      <Text
        position={[0, 0, depth / 2 + 0.01]}
        fontSize={0.3}
        color={color}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#000"
      >
        {label}
      </Text>
      
      {/* Top Face Info */}
      {hovered && (
        <Text
          position={[0, height / 2 + 0.05, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.2}
          color="#fff"
        >
          {layer.latency}
        </Text>
      )}
    </mesh>
  )
}
