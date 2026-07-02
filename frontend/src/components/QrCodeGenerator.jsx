import React, { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { RefreshCw, QrCode, Cpu, ShieldCheck } from 'lucide-react';

export default function QrCodeGenerator() {
  const [name, setName] = useState('Smart Office Sensor');
  const [type, setType] = useState('Sensor');
  const [status, setStatus] = useState('Online');
  const [ipAddress, setIpAddress] = useState('192.168.1.150');
  const [description, setDescription] = useState('QR configured office environment monitoring sensor.');
  const [pairingCode, setPairingCode] = useState('');

  // Generate random pairing code on mount or regenerate
  const generateRandomCode = () => {
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    const code = `DEVQR-${type.toUpperCase()}-${randomNum}`;
    setPairingCode(code);
  };

  useEffect(() => {
    generateRandomCode();
  }, [type]);

  const randomizeDevice = () => {
    const names = ['Lobby Sensor Node', 'Hydro Actuator valve', 'CCTV Gate Cam', 'HQ Edge Gateway', 'Server Rack Thermostat'];
    const types = ['Sensor', 'Actuator', 'Camera', 'Gateway', 'Sensor'];
    const ips = ['192.168.1.182', '192.168.1.99', '192.168.1.201', '192.168.1.2', '192.168.1.75'];
    const descriptions = [
      'Scans office lobby and registers motion events.',
      'Controls flow rate for primary cooling pipes.',
      'CCTV Camera monitoring main external fence line.',
      'Relays message brokers to cloud networks.',
      'Measures exhaust heat index on Server Node C.'
    ];

    const idx = Math.floor(Math.random() * names.length);
    setName(names[idx]);
    setType(types[idx]);
    setIpAddress(ips[idx]);
    setDescription(descriptions[idx]);
    // pairing code will be updated by generateRandomCode due to type change or we manually trigger it:
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setPairingCode(`DEVQR-${types[idx].toUpperCase()}-${randomNum}`);
  };

  // Compile JSON payload to embed in QR
  const qrPayload = JSON.stringify({
    name,
    type,
    status,
    ip_address: ipAddress,
    description,
    pairing_code: pairingCode
  });

  return (
    <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm flex flex-col gap-5">
      {/* Configuration Form */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="h-4.5 w-4.5 text-cyan-500" />
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
              Provisioning QR Code
            </h4>
          </div>
          <button
            onClick={randomizeDevice}
            className="flex items-center gap-1.5 text-xs text-cyan-500 hover:text-cyan-600 font-bold bg-cyan-500/10 hover:bg-cyan-500/15 border border-cyan-500/20 px-2.5 py-1.5 rounded-xl cursor-pointer transition-all duration-200"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Randomize</span>
          </button>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Device Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:text-slate-200"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Device Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:text-slate-200 cursor-pointer"
            >
              <option value="Sensor">Sensor</option>
              <option value="Actuator">Actuator</option>
              <option value="Gateway">Gateway</option>
              <option value="Camera">Camera</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">IP Address</label>
            <input
              type="text"
              value={ipAddress}
              onChange={(e) => setIpAddress(e.target.value)}
              className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:text-slate-200 font-mono"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Pairing Token</label>
            <div className="flex gap-1">
              <input
                type="text"
                value={pairingCode}
                readOnly
                className="w-full text-xs px-2.5 py-2 bg-slate-100 dark:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none font-mono text-cyan-600 dark:text-cyan-400 font-bold"
              />
              <button
                onClick={generateRandomCode}
                className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200/50 dark:border-slate-700/50 rounded-xl cursor-pointer"
                title="Regenerate Pairing Token"
              >
                <RefreshCw className="h-3 w-3 text-slate-600 dark:text-cyan-400" />
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Device Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows="2"
            className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500 dark:text-slate-200 resize-none"
          />
        </div>
      </div>

      {/* QR Rendering and Scanner Hint */}
      <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/60 rounded-2xl w-full max-w-[280px] mx-auto relative group">
        {/* QR Border Glow */}
        <div className="absolute inset-0 border border-cyan-500/10 rounded-2xl group-hover:border-cyan-500/30 dark:group-hover:border-cyan-400/20 transition-colors" />

        {/* Dynamic QR SVG */}
        <div className="p-3 bg-white rounded-xl shadow-md border border-slate-200/20">
          <QRCodeSVG
            value={qrPayload}
            size={135}
            level="H"
            includeMargin={true}
            className="dark:filter-none"
          />
        </div>

        {/* Serial Meta */}
        <div className="mt-3.5 text-center">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block uppercase tracking-wider">
            Pairing Code QR
          </span>
          <p className="text-[11px] font-mono font-bold text-cyan-600 dark:text-cyan-400 mt-0.5 truncate max-w-[180px]">
            {pairingCode}
          </p>
        </div>

        <div className="mt-2 text-[10px] text-slate-400 dark:text-slate-500 flex items-center gap-1">
          <ShieldCheck className="h-3 w-3 text-emerald-500" />
          <span>Config Payload Ready</span>
        </div>
      </div>
    </div>
  );
}
