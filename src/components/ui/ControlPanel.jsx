import { useStore } from '../../store/useStore'
import { Play, Pause, StepForward, StepBack, SkipBack, Zap, Activity } from 'lucide-react'
import { useEffect } from 'react'

export default function ControlPanel() {
  const { 
    mode, setMode, 
    stepForward, stepBackward, 
    isPlaying, setIsPlaying,
    setProgram 
  } = useStore()

  // Auto-play loop
  useEffect(() => {
    if (!isPlaying) return
    const interval = setInterval(() => stepForward(), 1000)
    return () => clearInterval(interval)
  }, [isPlaying, stepForward])

  return (
    <div className="bg-panel-bg backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl w-80 pointer-events-auto">
      <h2 className="text-lg font-semibold mb-4 text-accent border-b border-slate-700 pb-2 flex items-center gap-2">
        <Activity size={18} /> Simulation Controls
      </h2>
      
      {/* Playback Controls */}
      <div className="mb-6 bg-slate-800/50 p-3 rounded-lg border border-slate-700">
        <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider text-center">Execution Playback</label>
        <div className="flex justify-center gap-3">
          <button onClick={() => setProgram('array_sum')} className="p-2 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 transition" title="Reset Simulation">
            <SkipBack size={18} />
          </button>
          <button onClick={stepBackward} className="p-2 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 transition" title="Step Backward">
            <StepBack size={18} />
          </button>
          <button onClick={() => setIsPlaying(!isPlaying)} className={`p-2 rounded transition ${isPlaying ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-green-500/20 text-green-500 hover:bg-green-500/30'}`}>
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          </button>
          <button onClick={() => { setIsPlaying(false); stepForward() }} className="p-2 bg-slate-700 hover:bg-slate-600 rounded text-slate-300 transition" title="Step Forward">
            <StepForward size={18} />
          </button>
        </div>
      </div>

      {/* Scenarios */}
      <div className="mb-6">
        <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Scenario Workload</label>
        <div className="grid gap-2">
          <button onClick={() => setProgram('array_sum')} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-sm transition-colors text-left flex justify-between items-center text-slate-300">
            <span>Linear Array Traversal</span>
          </button>
          <button onClick={() => setProgram('cache_thrash')} className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded text-sm transition-colors text-left flex justify-between items-center text-slate-300">
            <span>Cache Thrashing Demo</span>
          </button>
        </div>
      </div>

      {/* Physics */}
      <div>
        <label className="block text-xs text-slate-400 mb-2 uppercase tracking-wider">Physics Gravity Mode</label>
        <div className="flex bg-slate-800 rounded-lg p-1">
          {['Standard', 'Reduced', 'ZeroG'].map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-1.5 text-xs rounded-md transition-all ${mode === m ? 'bg-accent text-slate-900 font-medium tracking-wide' : 'text-slate-400 hover:text-white'}`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      
    </div>
  )
}
