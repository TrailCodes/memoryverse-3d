import { useStore } from '../../store/useStore'
import { Activity, Target, XCircle } from 'lucide-react'
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts'

export default function MetricsOverlay() {
  const { metrics } = useStore()
  
  const total = metrics.hits + metrics.misses
  const hitRatio = total === 0 ? 0 : Math.round((metrics.hits / total) * 100)

  return (
    <div className="bg-panel-bg backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl flex flex-col gap-4 pointer-events-auto min-w-[300px]">
      
      <div className="flex gap-6 justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-green-500/20 text-green-400 rounded-lg">
            <Target size={18} />
          </div>
          <div>
            <div className="text-[10px] tracking-wider text-slate-400 font-bold uppercase">Hits</div>
            <div className="text-xl font-bold text-white leading-none">{metrics.hits}</div>
          </div>
        </div>

        <div className="w-px bg-slate-700" />

        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-500/20 text-red-400 rounded-lg">
            <XCircle size={18} />
          </div>
          <div>
            <div className="text-[10px] tracking-wider text-slate-400 font-bold uppercase">Misses</div>
            <div className="text-xl font-bold text-white leading-none">{metrics.misses}</div>
          </div>
        </div>
        
        <div className="w-px bg-slate-700" />

        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-500/20 text-blue-400 rounded-lg">
            <Activity size={18} />
          </div>
          <div>
            <div className="text-[10px] tracking-wider text-slate-400 font-bold uppercase">Ratio</div>
            <div className="text-xl font-bold text-white leading-none">{hitRatio}%</div>
          </div>
        </div>
      </div>

      <div className="h-20 w-full mt-2 border-t border-slate-700 pt-3 relative">
        <div className="absolute top-2 left-0 text-[10px] text-slate-500 uppercase tracking-wider">Throughput</div>
        {metrics.throughputList.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={metrics.throughputList}>
              <Line type="monotone" dataKey="hits" stroke="#58a6ff" strokeWidth={2} dot={false} isAnimationActive={false} />
              <YAxis domain={['auto', 'auto']} hide />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-slate-600">Waiting for data...</div>
        )}
      </div>

      {/* Insight Layer */}
      <div className="mt-2 pt-3 border-t border-slate-700">
        <div className="text-[10px] uppercase text-slate-400 font-bold mb-1 tracking-widest">System Insight</div>
        <div className={`text-sm font-medium ${hitRatio >= 50 || total === 0 ? 'text-green-400' : 'text-amber-400'}`}>
          {total === 0 ? 'Awaiting execution commands...' : hitRatio >= 50 ? 'System operating efficiently' : 'Experiencing memory delays'}
        </div>
      </div>

    </div>
  )
}
