import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, Leaf, Fuel, Wind, Timer, CheckCircle2, AlertTriangle, Upload, Play, RotateCcw, RefreshCw } from 'lucide-react';
import { TrafficSignal, SignalState } from './components/TrafficSignal';
import { detectEmergencyVehicles } from './services/gemini';

const CYCLE_DURATION = 3000; // 3 seconds per light

export default function App() {
  const [signalState, setSignalState] = useState<SignalState>('RED');
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [detectedVehicle, setDetectedVehicle] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Normal Traffic Cycle Logic
  useEffect(() => {
    if (emergencyActive) return;

    const interval = setInterval(() => {
      setSignalState((prev) => {
        if (prev === 'RED') return 'YELLOW';
        if (prev === 'YELLOW') return 'GREEN';
        return 'RED';
      });
    }, CYCLE_DURATION);

    return () => clearInterval(interval);
  }, [emergencyActive]);

  const simulateDetection = (type: 'ambulance' | 'fire_truck' | 'police_car') => {
    setEmergencyActive(true);
    setDetectedVehicle(type);
    setSignalState('EMERGENCY');
    
    // Set a placeholder image based on type
    const images: Record<string, string> = {
      ambulance: 'https://images.unsplash.com/photo-1587748866724-9940242102e8?auto=format&fit=crop&w=800&q=80',
      fire_truck: 'https://images.unsplash.com/photo-1583907659441-aaee629090c7?auto=format&fit=crop&w=800&q=80',
      police_car: 'https://images.unsplash.com/photo-1566438480900-0609be27a4be?auto=format&fit=crop&w=800&q=80'
    };
    setPreviewUrl(images[type]);
  };

  const resetToNormal = () => {
    setEmergencyActive(false);
    setDetectedVehicle(null);
    setPreviewUrl(null);
    setSignalState('RED');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = reader.result as string;
        setPreviewUrl(base64);
        
        setIsProcessing(true);
        const results = await detectEmergencyVehicles(base64);
        setIsProcessing(false);

        const emergency = results.find(d => 
          ['ambulance', 'fire_truck', 'police_car'].includes(d.label) && d.confidence >= 0.6
        );

        if (emergency) {
          setEmergencyActive(true);
          setDetectedVehicle(emergency.label);
          setSignalState('EMERGENCY');
        } else {
          resetToNormal();
          setPreviewUrl(base64); // Keep the image visible even if no detection
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 p-2 rounded-lg">
              <ShieldAlert className="text-black" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">VisionTraffic AI</h1>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest">Emergency Priority System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className={`px-3 py-1 rounded-full text-xs font-bold border ${
              emergencyActive 
                ? 'bg-red-500/10 border-red-500 text-red-500 animate-pulse' 
                : 'bg-zinc-800 border-zinc-700 text-zinc-400'
            }`}>
              {emergencyActive ? 'EMERGENCY MODE ACTIVE' : 'NORMAL OPERATION'}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Simulation & Analysis */}
        <div className="lg:col-span-8 space-y-6">
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Traffic Scene Analysis
              </h2>
              <span className="text-xs text-zinc-500 font-mono uppercase">AI-Powered Detection</span>
            </div>
            
            <div className="relative w-full aspect-video bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 shadow-xl group">
              {previewUrl ? (
                <img src={previewUrl} className="w-full h-full object-cover" alt="Scene" referrerPolicy="no-referrer" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 text-zinc-500 gap-4">
                  <div className="p-6 bg-zinc-900 rounded-full border border-zinc-800">
                    <AlertTriangle size={48} className="text-zinc-700" />
                  </div>
                  <div className="text-center">
                    <p className="font-medium text-zinc-400">No Active Detection</p>
                    <p className="text-sm">Upload an image or use simulation presets below</p>
                  </div>
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center gap-4 z-10">
                  <RefreshCw size={48} className="text-emerald-500 animate-spin" />
                  <p className="text-emerald-500 font-bold uppercase tracking-widest text-sm">AI Analyzing Scene...</p>
                </div>
              )}

              {/* Controls Overlay */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 bg-black/60 backdrop-blur-md p-3 rounded-full border border-white/10">
                <label className="cursor-pointer bg-white text-black px-4 py-2 rounded-full font-semibold flex items-center gap-2 hover:bg-zinc-200 transition-all text-sm">
                  <Upload size={16} />
                  Upload Image
                  <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                </label>
                <div className="w-px h-6 bg-white/20" />
                <button 
                  onClick={() => simulateDetection('ambulance')}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
                  title="Simulate Ambulance"
                >
                  🚑
                </button>
                <button 
                  onClick={() => simulateDetection('fire_truck')}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
                  title="Simulate Fire Truck"
                >
                  🚒
                </button>
                <button 
                  onClick={() => simulateDetection('police_car')}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-white"
                  title="Simulate Police Car"
                >
                  🚓
                </button>
                <button 
                  onClick={resetToNormal}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors text-zinc-400 hover:text-white"
                  title="Reset to Normal"
                >
                  <RotateCcw size={18} />
                </button>
              </div>
            </div>
          </section>

          {/* Output Scenario Display */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Case 1: Emergency Output */}
            <AnimatePresence>
              {emergencyActive && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-6 space-y-4"
                >
                  <div className="flex items-center gap-3 text-emerald-400">
                    <span className="text-3xl">
                      {detectedVehicle === 'ambulance' ? '🚑' : detectedVehicle === 'fire_truck' ? '🚒' : '🚓'}
                    </span>
                    <h3 className="text-xl font-bold capitalize">{detectedVehicle?.replace('_', ' ')} Detected!</h3>
                  </div>
                  <div className="flex items-center gap-2 text-emerald-500 font-bold">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
                    🟢 Green Light Activated
                  </div>
                  <div className="pt-4 border-t border-emerald-500/20 space-y-3">
                    <p className="text-sm font-semibold text-emerald-400/80 uppercase tracking-wider">System Benefits:</p>
                    <ul className="space-y-2">
                      {[
                        { icon: <Leaf size={16} />, text: "Reduces noise pollution" },
                        { icon: <Fuel size={16} />, text: "Reduces wastage of fuel" },
                        { icon: <Wind size={16} />, text: "Lowers emission of gases" },
                        { icon: <Timer size={16} />, text: "Reduces waiting time" },
                      ].map((item, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm text-zinc-300">
                          <span className="text-emerald-500">{item.icon}</span>
                          {item.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Case 2: Normal Output */}
            <div className={`bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6 space-y-4 transition-opacity ${emergencyActive ? 'opacity-40' : 'opacity-100'}`}>
              <div className="flex items-center gap-3 text-zinc-400">
                <Play size={24} />
                <h3 className="text-xl font-bold">Normal Traffic Mode</h3>
              </div>
              <div className="space-y-3">
                <div className={`flex items-center justify-between p-3 rounded-xl border ${signalState === 'RED' ? 'bg-red-500/10 border-red-500/50 text-red-500' : 'bg-zinc-800/50 border-transparent text-zinc-600'}`}>
                  <span className="font-bold">🔴 Red</span>
                  <span className="font-mono text-xs">3 seconds</span>
                </div>
                <div className={`flex items-center justify-between p-3 rounded-xl border ${signalState === 'YELLOW' ? 'bg-yellow-500/10 border-yellow-500/50 text-yellow-500' : 'bg-zinc-800/50 border-transparent text-zinc-600'}`}>
                  <span className="font-bold">🟡 Yellow</span>
                  <span className="font-mono text-xs">3 seconds</span>
                </div>
                <div className={`flex items-center justify-between p-3 rounded-xl border ${signalState === 'GREEN' ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-500' : 'bg-zinc-800/50 border-transparent text-zinc-600'}`}>
                  <span className="font-bold">🟢 Green</span>
                  <span className="font-mono text-xs">3 seconds</span>
                </div>
              </div>
              <p className="text-xs text-zinc-500 text-center italic">Cycle repeats automatically until emergency detected</p>
            </div>
          </div>
        </div>

        {/* Right Column: Traffic Controller */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-zinc-900 rounded-3xl p-8 border border-zinc-800 shadow-xl flex flex-col items-center gap-8">
            <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-500">Signal Controller</h2>
            <TrafficSignal state={signalState} />
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-zinc-500">Current Phase</span>
                <span className={`font-mono font-bold ${
                  signalState === 'RED' ? 'text-red-500' :
                  signalState === 'YELLOW' ? 'text-yellow-500' :
                  'text-emerald-500'
                }`}>
                  {signalState}
                </span>
              </div>
              <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                {!emergencyActive && (
                  <motion.div 
                    key={signalState}
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: CYCLE_DURATION / 1000, ease: "linear" }}
                    className={`h-full ${
                      signalState === 'RED' ? 'bg-red-500' :
                      signalState === 'YELLOW' ? 'bg-yellow-500' :
                      'bg-emerald-500'
                    }`}
                  />
                )}
                {emergencyActive && (
                  <div className="h-full bg-emerald-500 w-full animate-pulse" />
                )}
              </div>
            </div>
          </section>

          <section className="bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-500 flex items-center gap-2">
              <AlertTriangle size={14} />
              System Status
            </h3>
            <div className="space-y-3">
              <StatusItem label="Detection Engine" status={emergencyActive ? "Prioritizing" : "Scanning"} color={emergencyActive ? "text-red-500" : "text-emerald-500"} />
              <StatusItem label="AI Model" status="Active" color="text-emerald-500" />
              <StatusItem label="Latency" status="~45ms" color="text-zinc-400" />
              <StatusItem label="Uptime" status="99.9%" color="text-zinc-400" />
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-zinc-900 text-center">
        <p className="text-zinc-600 text-sm">VisionTraffic AI • Smart City Infrastructure Module</p>
      </footer>
    </div>
  );
}

function StatusItem({ label, status, color }: { label: string, status: string, color: string }) {
  return (
    <div className="flex items-center justify-between text-xs">
      <span className="text-zinc-500">{label}</span>
      <span className={`font-mono font-bold ${color}`}>{status}</span>
    </div>
  );
}
