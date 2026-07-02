import React, { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { 
  Camera, 
  CameraOff, 
  HelpCircle, 
  Wifi, 
  AlertCircle, 
  Sparkles,
  RefreshCw
} from 'lucide-react';

export default function QrCodeScanner({ onPairDevice }) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [scanError, setScanError] = useState('');
  const [pairingStatus, setPairingStatus] = useState(''); // 'idle', 'pairing', 'success', 'error'
  const scannerRef = useRef(null);

  // Play audio beep when successfully paired (using browser synth audio to avoid external dependencies!)
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, audioCtx.currentTime); // 800Hz beep
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.15); // beep duration 150ms
    } catch (e) {
      console.log('Audio Context beep failed or was blocked by browser autoplay policy');
    }
  };

  useEffect(() => {
    if (isCameraActive) {
      setScanError('');
      // Give DOM time to render container
      setTimeout(() => {
        try {
          const scanner = new Html5QrcodeScanner(
            'reader-scanner-view',
            {
              fps: 10,
              qrbox: { width: 180, height: 180 },
              aspectRatio: 1.0
            },
            /* verbose= */ false
          );

          scanner.render(
            (decodedText) => {
              // On success
              handleDecodedPayload(decodedText);
              scanner.clear().then(() => {
                setIsCameraActive(false);
              }).catch(err => console.error(err));
            },
            (errorMessage) => {
              // On error (continuous checks will throw errors, we log but ignore to prevent UI spam)
            }
          );

          scannerRef.current = scanner;
        } catch (err) {
          console.error('Failed to initialize webcam scanner:', err);
          setScanError('Could not gain camera access. Check permissions or close other apps using the webcam.');
          setIsCameraActive(false);
        }
      }, 300);
    } else {
      cleanupScanner();
    }

    return () => cleanupScanner();
  }, [isCameraActive]);

  const cleanupScanner = () => {
    if (scannerRef.current) {
      try {
        scannerRef.current.clear().catch(err => console.error('Error clearing scanner:', err));
      } catch (e) {}
      scannerRef.current = null;
    }
  };

  const handleDecodedPayload = async (text) => {
    setPairingStatus('pairing');
    playBeep();
    try {
      const deviceData = JSON.parse(text);
      if (!deviceData.pairing_code) {
        throw new Error('Payload is missing a pairing token');
      }

      await onPairDevice(deviceData);
      setPairingStatus('success');
      setTimeout(() => setPairingStatus(''), 3000);
    } catch (err) {
      console.error('Invalid QR JSON payload:', err);
      setPairingStatus('error');
      setScanError(err.message || 'Scanned data is not a valid Nexus device JSON payload.');
      setTimeout(() => setPairingStatus(''), 4000);
    }
  };

  // Instant simulator helper
  const handleSimulateScan = () => {
    // Generate a beautiful mock payload matching the schema
    const mockTypes = ['Sensor', 'Actuator', 'Camera', 'Gateway'];
    const mockSelectedType = mockTypes[Math.floor(Math.random() * mockTypes.length)];
    const mockCodeNum = Math.floor(1000 + Math.random() * 9000);
    
    const simulatedData = {
      name: `Simulated QR ${mockSelectedType} #${mockCodeNum}`,
      type: mockSelectedType,
      status: 'Online',
      ip_address: `192.168.1.${Math.floor(100 + Math.random() * 150)}`,
      description: 'Provisioned using Nex-Simulated QR Code Pairing Flow.',
      pairing_code: `DEVSIM-${mockSelectedType.toUpperCase()}-${mockCodeNum}`
    };

    handleDecodedPayload(JSON.stringify(simulatedData));
  };

  return (
    <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm flex flex-col justify-between h-full min-h-[360px]">
      <div>
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4.5 w-4.5 text-cyan-500" />
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Pairing QR Scanner
            </h4>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-500 border border-cyan-500/20">
            AUTO PAIR
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 leading-relaxed">
          Provision new devices instantly by scanning their setup QR code, or trigger our pairing simulator.
        </p>

        {/* Viewfinder/Scanner Window */}
        <div className="relative mt-4 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden aspect-square flex items-center justify-center max-w-[280px] mx-auto">
          {/* Laser scanning animations */}
          {isCameraActive && (
            <div className="absolute inset-0 z-10 pointer-events-none">
              {/* Target bracket borders */}
              <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400" />
              <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400" />
              <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400" />
              <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400" />
              {/* Pulsing scan bar */}
              <div className="absolute left-0 w-full h-1 scan-line z-20" />
            </div>
          )}

          {isCameraActive ? (
            <div id="reader-scanner-view" className="w-full h-full object-cover z-0" />
          ) : (
            <div className="text-center p-6 space-y-4">
              <div className="p-4 bg-slate-800/80 rounded-full w-fit mx-auto border border-slate-700">
                <CameraOff className="h-6 w-6 text-slate-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400">Webcam Scanner Off</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Start device camera to scan physical QR codes</p>
              </div>
            </div>
          )}

          {/* Overlays for different status states */}
          {pairingStatus === 'pairing' && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center p-4">
              <RefreshCw className="h-8 w-8 text-cyan-400 animate-spin mb-2" />
              <h5 className="text-xs font-bold text-slate-200">Processing Node Signature...</h5>
            </div>
          )}

          {pairingStatus === 'success' && (
            <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center p-4">
              <div className="h-10 w-10 bg-emerald-500 rounded-full flex items-center justify-center text-white mb-2 shadow-lg shadow-emerald-500/30 animate-bounce">
                ✓
              </div>
              <h5 className="text-xs font-extrabold text-white">DEVICE PAIRED</h5>
              <p className="text-[10px] text-emerald-400/85 mt-1 font-mono">Synchronized to central registry</p>
            </div>
          )}

          {pairingStatus === 'error' && (
            <div className="absolute inset-0 bg-rose-950/95 backdrop-blur-sm z-30 flex flex-col items-center justify-center text-center p-4">
              <AlertCircle className="h-8 w-8 text-rose-400 mb-2 animate-shake" />
              <h5 className="text-xs font-bold text-white">Pairing Rejected</h5>
              <p className="text-[9px] text-rose-300/80 mt-1 max-w-[150px] overflow-hidden truncate">
                {scanError}
              </p>
            </div>
          )}
        </div>

        {/* Error messaging */}
        {scanError && pairingStatus !== 'error' && (
          <div className="mt-3.5 p-3 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 text-[10px] leading-relaxed flex items-start gap-1.5">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>{scanError}</span>
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="mt-5 space-y-2">
        <button
          onClick={() => setIsCameraActive(!isCameraActive)}
          className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold cursor-pointer transition-all duration-300 ${
            isCameraActive
              ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/20'
              : 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white hover:opacity-95 shadow-md shadow-blue-500/10'
          }`}
        >
          <Camera className="h-4 w-4" />
          <span>{isCameraActive ? 'Disable Scanner' : 'Enable Web Camera'}</span>
        </button>

        <button
          onClick={handleSimulateScan}
          disabled={pairingStatus !== ''}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-cyan-400 border border-slate-200 dark:border-slate-700 cursor-pointer disabled:opacity-50 transition-all duration-200"
        >
          <Sparkles className="h-4 w-4 text-cyan-500 animate-pulse" />
          <span>Simulate QR Pairing</span>
        </button>
      </div>
    </div>
  );
}
