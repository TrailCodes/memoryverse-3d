import ControlPanel from './ControlPanel'
import InfoPanel from './InfoPanel'
import MetricsOverlay from './MetricsOverlay'
import ExecutionTracker from './ExecutionTracker'

export default function Dashboard() {
  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 z-10 w-full h-full">
      {/* Top half */}
      <div className="flex justify-between items-start">
        <div className="space-y-6">
          <div className="pointer-events-auto">
            <h1 className="text-4xl font-black tracking-tight text-white mb-1 drop-shadow-md">
              <span className="text-accent">Memory</span>Intelligence
            </h1>
            <p className="text-sm font-medium tracking-widest text-slate-400 uppercase">Interactive System Platform</p>
          </div>
          <MetricsOverlay />
        </div>
        
        <div className="space-y-6 flex flex-col items-end">
          <ControlPanel />
        </div>
      </div>

      {/* Bottom half */}
      <div className="flex justify-between items-end">
        <InfoPanel />
        
        <div className="flex-1 flex justify-center pb-4">
          <ExecutionTracker />
        </div>
        
        <div className="pointer-events-auto text-xs text-slate-500 font-medium text-right bg-slate-900/50 p-3 rounded-lg backdrop-blur">
          <p>Drag to rotate camera • Scroll to zoom</p>
          <p>Simulation uses synthetic micro-stepping.</p>
        </div>
      </div>
    </div>
  )
}

