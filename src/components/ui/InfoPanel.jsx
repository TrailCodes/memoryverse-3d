import { useStore } from '../../store/useStore'
import { Info, Cpu, HardDrive, Database, LayoutTemplate } from 'lucide-react'

export default function InfoPanel() {
  const selectedNode = useStore(state => state.selectedNode)
  const memoryMap = useStore(state => state.memoryMap)

  if (!selectedNode) {
    return (
      <div className="bg-panel-bg backdrop-blur-md border border-slate-700/50 p-4 rounded-xl shadow-xl w-80 pointer-events-auto text-center opacity-70">
        <Info className="mx-auto mb-2 opacity-50 text-slate-400" size={24} />
        <p className="text-slate-400 text-sm">Select a memory component to inspect its data structure.</p>
      </div>
    )
  }

  const getIcon = () => {
    if (selectedNode.id === 'cpu') return <Cpu size={28} color={selectedNode.color} />
    if (selectedNode.id === 'storage') return <HardDrive size={28} color={selectedNode.color} />
    return <Database size={28} color={selectedNode.color} />
  }

  return (
    <div className="bg-panel-bg backdrop-blur-md border border-slate-700 p-5 rounded-xl shadow-2xl w-80 pointer-events-auto flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center gap-3 pb-3 border-b border-slate-700">
        {getIcon()}
        <div>
          <h2 className="text-lg font-bold text-white leading-tight" style={{ color: selectedNode.color }}>{selectedNode.label}</h2>
          <div className="text-xs text-slate-400 uppercase tracking-widest">{selectedNode.speed}</div>
        </div>
      </div>

      {/* Detail Inspector replacing technical hex with simple text for non-tech users */}
      <div className="overflow-y-auto max-h-64 custom-scrollbar pr-2 space-y-4 pt-2">
        <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 shadow-inner">
          <h3 className="text-xs text-accent uppercase tracking-wider mb-1 font-bold">What it does</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{selectedNode.description}</p>
        </div>

        <div className="bg-slate-800/80 p-3 rounded-lg border border-slate-700 shadow-inner">
          <h3 className="text-xs text-accent uppercase tracking-wider mb-1 font-bold">Why it is important</h3>
          <p className="text-sm text-slate-300 leading-relaxed">{selectedNode.importance}</p>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <div className="bg-slate-900/50 p-2 rounded border border-slate-800 text-center flex flex-col items-center justify-center">
             <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Speed Index</div>
             <div className="text-sm font-semibold text-white">{selectedNode.speed}</div>
          </div>
          <div className="bg-slate-900/50 p-2 rounded border border-slate-800 text-center flex flex-col items-center justify-center">
             <div className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Cost per byte</div>
             <div className="text-sm font-semibold text-white">{selectedNode.id === 'storage' ? 'Cheapest' : selectedNode.id === 'cpu' ? 'Most Expensive' : 'Moderate'}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
