import { useStore } from '../../store/useStore'
import MemoryBank from './MemoryBank'
import DataPacket from './DataPacket'
import FlowArrows from './FlowArrows'

export default function MemoryVerse() {
  const memoryLayers = useStore(state => state.memoryLayers)
  const dataPackets = useStore(state => state.dataPackets)

  return (
    <group>
      <FlowArrows />
      {memoryLayers.map((layer) => (
        <MemoryBank key={layer.id} layer={layer} />
      ))}
      {dataPackets.map((packet) => (
        <DataPacket key={packet.id} packet={packet} />
      ))}
    </group>
  )
}
