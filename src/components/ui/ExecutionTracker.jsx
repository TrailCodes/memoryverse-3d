import { useStore, MICRO_STEPS } from '../../store/useStore'
import { Cpu, ChevronRight } from 'lucide-react'

export default function ExecutionTracker() {
  const { currentMicroStep, activeProgram, currentInstructionIndex } = useStore()
  
  const currentInstruction = activeProgram[currentInstructionIndex]

  return (
    <div className="bg-panel-bg backdrop-blur-md border border-slate-700 p-4 rounded-xl shadow-2xl pointer-events-auto flex flex-col gap-3 min-w-[500px]">
      
      <div className="flex justify-between items-center border-b border-slate-700 pb-2">
        <div className="flex items-center gap-2 text-accent">
          <Cpu size={18} />
          <h2 className="text-sm font-semibold tracking-wide uppercase">Instruction Pipeline</h2>
        </div>
        
        {currentInstruction && (
          <div className="text-xs font-mono bg-slate-800 px-3 py-1 rounded text-slate-300">
            [PC: {(1000 + currentInstructionIndex * 4).toString(16).toUpperCase()}] 
            <span className="text-white font-bold ml-2">
              {currentInstruction.op} {currentInstruction.reg || currentInstruction.dest} {currentInstruction.addr || ''}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-2 relative">
        {/* Background connecting line */}
        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-slate-700 -z-10 -translate-y-1/2 rounded" />

        {MICRO_STEPS.map((step, index) => {
          if (step === 'IDLE') return null
          
          const isActive = currentMicroStep === step
          const isPast = MICRO_STEPS.indexOf(currentMicroStep) > index
            
          return (
            <div key={step} className="flex flex-col items-center gap-2 bg-panel-bg">
              <div 
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300 
                  ${isActive ? 'bg-accent text-slate-900 border-accent shadow-[0_0_15px_rgba(88,166,255,0.6)] scale-110' : 
                    isPast ? 'bg-slate-700 text-slate-300 border-slate-500' : 'bg-slate-800 text-slate-500 border-slate-700'}`}
              >
                {index}
              </div>
              <span className={`text-[10px] uppercase font-semibold tracking-wider ${isActive ? 'text-accent' : isPast ? 'text-slate-300' : 'text-slate-500'}`}>
                {step}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
