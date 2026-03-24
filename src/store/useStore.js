import { create } from 'zustand'

const memoryLayers = [
  { id: 'cpu', label: 'CPU Registers', latency: '0.5 ns', size: 'Bytes', speed: 'Ultra Fast', index: 0, position: [0, 8, 0], color: '#ff7b72',
    description: 'The brain of the computer that actually does the math and runs the programs.',
    importance: 'Holds the exact pieces of data the computer is working on right at this exact microsecond.' },
  { id: 'l1', label: 'L1 Cache', latency: '1 ns', size: '32-128 KB', speed: 'Very Fast', index: 1, position: [0, 5.5, 0], color: '#d2a8ff',
    description: 'A tiny, extremely fast memory built directly inside the CPU chip.',
    importance: 'Saves time by keeping the most commonly used data right next to the processor.' },
  { id: 'l2', label: 'L2 Cache', latency: '3-10 ns', size: '256 KB - 2 MB', speed: 'Fast', index: 2, position: [0, 3, 0], color: '#a5d6ff',
    description: 'Slightly larger but slower cache memory right outside the main CPU core.',
    importance: 'Acts as a backup to the L1 Cache. If data is not in L1, it checks here before going to main memory.' },
  { id: 'l3', label: 'L3 Cache', latency: '10-20 ns', size: '4 MB - 64 MB', speed: 'Moderate', index: 3, position: [0, 0.5, 0], color: '#79c0ff',
    description: 'A large shared pool of fast memory for all CPU cores.',
    importance: 'The last line of defense before the CPU has to wait a long time for RAM to fetch data.' },
  { id: 'ram', label: 'Main Memory (RAM)', latency: '50-100 ns', size: '8 GB - 128 GB', speed: 'Slow', index: 4, position: [0, -2, 0], color: '#7ee787',
    description: 'The main workspace of the computer. Holds all currently running apps and open files.',
    importance: 'Much bigger than Cache, but quite slow. Everything you are doing right now lives here.' },
  { id: 'storage', label: 'Disk Storage', latency: '5-10 ms', size: '1 TB - 100 TB', speed: 'Very Slow', index: 5, position: [0, -5, 0], color: '#f2cc60',
    description: 'The permanent filing cabinet (SSD or Hard Drive) where all your files, games, and OS are saved.',
    importance: 'Keeps data safe even when the computer is turned off. It is huge, but very, very slow to read from.' },
]

export const MICRO_STEPS = ['IDLE', 'FETCH', 'DECODE', 'MEMORY', 'EXECUTE', 'WRITEBACK']

// Detailed mapping mock structure
const initialMemoryMap = {
  cpu: { 'R0': 0, 'R1': 0, 'PC': 1000 },
  l1: { lines: Array(4).fill().map((_, i) => ({ valid: 0, tag: null, data: '0x00000000' })) },
  l2: { lines: Array(8).fill().map((_, i) => ({ valid: 0, tag: null, data: '0x00000000' })) },
  ram: {
    stack: { '0x7FFF': 0 },
    heap: { '0x1000': 10, '0x1004': 20, '0x1008': 30 }
  }
}

const samplePrograms = {
  'array_sum': [
    { id: 1, op: 'LOAD', reg: 'R0', addr: '0x1000', expectedHitTarget: 'l1' },
    { id: 2, op: 'LOAD', reg: 'R1', addr: '0x1004', expectedHitTarget: 'l2' },
    { id: 3, op: 'ADD', dest: 'R0', src1: 'R0', src2: 'R1' },
    { id: 4, op: 'STORE', reg: 'R0', addr: '0x1008', expectedHitTarget: 'ram' },
  ],
  'cache_thrash': [
    { id: 1, op: 'LOAD', reg: 'R0', addr: '0x2000', expectedHitTarget: 'ram' },
    { id: 2, op: 'LOAD', reg: 'R1', addr: '0x4000', expectedHitTarget: 'storage' },
  ]
}

export const useStore = create((set, get) => ({
  memoryLayers,
  selectedNode: null,
  gravity: [0, -9.81, 0],
  simulationSpeed: 1,
  mode: 'Standard',
  
  // Execution Engine
  currentMicroStep: 'IDLE',
  currentInstructionIndex: 0,
  activeProgram: samplePrograms['array_sum'],
  memoryMap: JSON.parse(JSON.stringify(initialMemoryMap)),
  executionHistory: [],
  isPlaying: false,

  dataPackets: [], 
  metrics: { hits: 0, misses: 0, activeTransfers: 0, throughputList: [] },
  
  setSelectedNode: (id) => set({ selectedNode: memoryLayers.find(m => m.id === id) || null }),
  setGravity: (gravity) => set({ gravity }),
  setMode: (mode) => {
    let g = [0, -9.81, 0]
    if (mode === 'ZeroG') g = [0, 0, 0]
    if (mode === 'Reduced') g = [0, -2, 0]
    set({ mode, gravity: g })
  },
  
  setProgram: (programKey) => {
    set({
      activeProgram: samplePrograms[programKey],
      currentInstructionIndex: 0,
      currentMicroStep: 'IDLE',
      executionHistory: [],
      memoryMap: JSON.parse(JSON.stringify(initialMemoryMap)),
      dataPackets: [],
      metrics: { hits: 0, misses: 0, activeTransfers: 0, throughputList: [] },
      isPlaying: false
    })
  },

  setIsPlaying: (playing) => set({ isPlaying: playing }),

  // Micro-step Logic
  stepForward: () => {
    const state = get()
    if (state.currentInstructionIndex >= state.activeProgram.length) {
      set({ isPlaying: false, currentMicroStep: 'IDLE' })
      return
    }

    // Save history
    const historySnapshot = {
      index: state.currentInstructionIndex,
      step: state.currentMicroStep,
      memoryMap: JSON.parse(JSON.stringify(state.memoryMap)),
      metrics: { ...state.metrics }
    }

    let nextStep = state.currentMicroStep
    let nextIndex = state.currentInstructionIndex
    const instruction = state.activeProgram[nextIndex]

    if (nextStep === 'IDLE' || nextStep === 'WRITEBACK') {
      nextStep = 'FETCH'
    } else {
      const stepIdx = MICRO_STEPS.indexOf(nextStep)
      if (stepIdx < MICRO_STEPS.length - 1) {
        nextStep = MICRO_STEPS[stepIdx + 1]
      }
      
      if (nextStep === 'WRITEBACK') {
        // Execute Logic Changes logic (simplified mapping mock)
        if (instruction.op === 'LOAD') {
          get().requestData(instruction.expectedHitTarget, instruction.addr)
        }
      }

      if (nextStep === 'WRITEBACK' && instruction.op !== 'LOAD') {
        const memCopy = JSON.parse(JSON.stringify(state.memoryMap))
        if (instruction.op === 'ADD') memCopy.cpu['R0'] = 30
        if (instruction.op === 'STORE') memCopy.ram.heap[instruction.addr] = 30
        set({ memoryMap: memCopy })
      }
    }

    if (state.currentMicroStep === 'WRITEBACK') {
      nextIndex++
      if (nextIndex >= state.activeProgram.length) {
         set({ isPlaying: false, currentMicroStep: 'IDLE' })
         return
      }
    }

    set(s => ({
      currentMicroStep: nextStep,
      currentInstructionIndex: nextIndex,
      executionHistory: [...s.executionHistory, historySnapshot]
    }))
  },

  stepBackward: () => {
    const state = get()
    if (state.executionHistory.length === 0) return
    const prev = state.executionHistory[state.executionHistory.length - 1]
    
    set(s => ({
      currentMicroStep: prev.step,
      currentInstructionIndex: prev.index,
      memoryMap: prev.memoryMap,
      metrics: prev.metrics,
      executionHistory: s.executionHistory.slice(0, -1),
      dataPackets: [] // Clear packets to avoid ghost packets
    }))
  },
  
  // Data Packets physics simulation
  requestData: (targetId, addr) => {
    const id = Date.now() + Math.random()
    // color packet blue for Read, red for Write (based on presence of addr, simplifying)
    const color = '#58a6ff'
    const packet = { id, targetId, status: 'moving', startPos: [((Math.random() - 0.5) * 2), 8.5, 0], color, addr }
    
    set(state => ({ 
      dataPackets: [...state.dataPackets, packet], 
      metrics: { ...state.metrics, activeTransfers: state.metrics.activeTransfers + 1 } 
    }))
  },
  
  removePacket: (id) => set(state => ({
    dataPackets: state.dataPackets.filter(p => p.id !== id),
    metrics: { ...state.metrics, activeTransfers: Math.max(0, state.metrics.activeTransfers - 1) }
  })),

  recordHit: () => set(state => {
    const newThroughput = [...state.metrics.throughputList, { time: Date.now(), hits: state.metrics.hits + 1 }].slice(-10)
    return { metrics: { ...state.metrics, hits: state.metrics.hits + 1, throughputList: newThroughput } }
  }),
  
  recordMiss: () => set(state => ({ metrics: { ...state.metrics, misses: state.metrics.misses + 1 } }))
}))
