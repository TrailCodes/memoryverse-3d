import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/cannon'
import { OrbitControls, Environment, ContactShadows, Stars } from '@react-three/drei'
import { Suspense } from 'react'
import { useStore } from './store/useStore'
import MemoryVerse from './components/3d/MemoryVerse'
import Dashboard from './components/ui/Dashboard'

function App() {
  const gravity = useStore((state) => state.gravity)

  return (
    <div className="w-screen h-screen bg-dark-bg text-white overflow-hidden relative">
      <Dashboard />
      
      <div className="absolute inset-0 z-0">
        <Canvas camera={{ position: [15, 10, 20], fov: 45 }}>
          <color attach="background" args={['#0d1117']} />
          <fog attach="fog" args={['#0d1117', 20, 60]} />
          
          <Suspense fallback={null}>
            <Environment preset="night" />
            <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
            <ambientLight intensity={0.4} />
            <spotLight position={[20, 30, 10]} intensity={2.5} penumbra={1} castShadow />
            <directionalLight position={[-10, 10, -5]} intensity={1} color="#58a6ff" />

            <Physics gravity={gravity} iterations={10}>
              <OrbitControls makeDefault minDistance={10} maxDistance={50} maxPolarAngle={Math.PI / 2 + 0.1} />
              <MemoryVerse />
              
              <ContactShadows position={[0, -5.5, 0]} opacity={0.4} scale={40} blur={2} far={10} color="#58a6ff" />
            </Physics>
          </Suspense>
        </Canvas>
      </div>
    </div>
  )
}

export default App
