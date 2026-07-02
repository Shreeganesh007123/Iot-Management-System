import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import DeviceList from '../components/DeviceList';
import AnalyticsSummary from '../components/AnalyticsSummary';
import QrCodeGenerator from '../components/QrCodeGenerator';
import QrCodeScanner from '../components/QrCodeScanner';
import ThemeToggle from '../components/ThemeToggle';
import { 
  Wifi, 
  PlusCircle, 
  Edit3, 
  Trash2, 
  Cpu, 
  FileText, 
  CheckCircle,
  AlertTriangle,
  X 
} from 'lucide-react';

export default function Dashboard({ user, token, onLogout }) {
  const [devices, setDevices] = useState([]);
  const [activePanel, setActivePanel] = useState('overview'); // 'overview', 'add', 'modify', 'delete'
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // States for CRUD operations
  const [selectedDevice, setSelectedDevice] = useState(null); // Device being edited
  const [addForm, setAddForm] = useState({ name: '', type: 'Sensor', status: 'Online', ip_address: '192.168.1.100', description: '' });
  const [editForm, setEditForm] = useState({ name: '', type: 'Sensor', status: 'Online', ip_address: '', description: '', pairing_code: '' });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null); // device ID to delete

  // Fetch devices on load and token change
  const fetchDevices = async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/devices', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch devices');
      }
      setDevices(data);
    } catch (err) {
      console.error(err);
      setErrorMessage('Unable to synchronize data with server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [token]);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 4000);
  };

  // Add Device Handler
  const handleAddDevice = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      const response = await fetch('/api/devices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(addForm)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save device');
      }

      showSuccess(`Device '${data.name}' successfully provisioned!`);
      // Reset form
      setAddForm({ name: '', type: 'Sensor', status: 'Online', ip_address: '192.168.1.100', description: '' });
      setActivePanel('overview');
      fetchDevices();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // Edit Device Loader
  const handleSelectToEdit = (device) => {
    setSelectedDevice(device);
    setEditForm({
      name: device.name,
      type: device.type,
      status: device.status,
      ip_address: device.ip_address,
      description: device.description || '',
      pairing_code: device.pairing_code || ''
    });
  };

  // Modify Device Handler
  const handleEditDeviceSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    try {
      const response = await fetch(`/api/devices/${selectedDevice.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update device');
      }

      showSuccess(`Device details for '${data.name}' updated!`);
      setSelectedDevice(null);
      fetchDevices();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // Delete Device Handler
  const handleDeleteDevice = async (deviceId) => {
    setErrorMessage('');
    try {
      const response = await fetch(`/api/devices/${deviceId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to decommission device');
      }

      showSuccess('Device decommissioned successfully.');
      setShowDeleteConfirm(null);
      fetchDevices();
    } catch (err) {
      setErrorMessage(err.message);
    }
  };

  // QR Code Pairing Handler
  const handleQrPairDevice = async (qrPayload) => {
    setErrorMessage('');
    try {
      const response = await fetch('/api/devices/pair-qr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(qrPayload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'QR pairing refused by server');
      }

      showSuccess(`Successfully paired QR device '${data.device?.name || ''}'!`);
      fetchDevices();
    } catch (err) {
      setErrorMessage(err.message);
      throw err; // bubble error up so scanner shows rejection screen
    }
  };

  const onlineCount = devices.filter((d) => d.status === 'Online').length;

  return (
    <div className="flex h-screen w-full bg-white dark:bg-slate-950 text-black dark:text-slate-100 overflow-hidden transition-all duration-300">
      
      {/* Sidebar Panel */}
      <Sidebar 
        user={user} 
        activePanel={activePanel} 
        setActivePanel={(panel) => {
          setActivePanel(panel);
          setSelectedDevice(null); // reset selection
        }} 
        onLogout={onLogout}
        deviceCount={devices.length}
        onlineCount={onlineCount}
      />

      {/* Main Panel Area */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-slate-950/40 relative">
        
        {/* Floating Messages */}
        {successMessage && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-500 text-white shadow-xl shadow-emerald-500/20 font-semibold text-xs border border-emerald-400 animate-slide-down">
            <CheckCircle className="h-4.5 w-4.5" />
            <span>{successMessage}</span>
          </div>
        )}
        
        {errorMessage && (
          <div className="absolute top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-5 py-3 rounded-2xl bg-rose-500 text-white shadow-xl shadow-rose-500/20 font-semibold text-xs border border-rose-400 animate-slide-down">
            <AlertTriangle className="h-4.5 w-4.5" />
            <span>{errorMessage}</span>
            <button onClick={() => setErrorMessage('')} className="p-0.5 ml-2 hover:bg-white/20 rounded cursor-pointer">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* Dashboard Header */}
        <header className="h-20 border-b border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between px-8 bg-white/30 dark:bg-slate-900/30 backdrop-blur-sm select-none">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping" />
            <h2 className="text-lg font-extrabold font-heading text-black dark:text-slate-100 uppercase tracking-wide">
              {activePanel === 'overview' && 'System Analytics'}
              {activePanel === 'add' && 'Device Configuration'}
              {activePanel === 'modify' && 'Metadata Editor'}
              {activePanel === 'delete' && 'Asset Decommissioning'}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Active Server Context</p>
              <p className="text-xs font-mono font-bold text-cyan-600 dark:text-cyan-400">NodeJS Express SQL v1.0</p>
            </div>
            <ThemeToggle />
          </div>
        </header>

        {/* Dynamic Panels */}
        <main className="flex-1 overflow-y-auto p-8 space-y-6">
          <div className="flex flex-col lg:flex-row gap-6 items-start">
            
            {/* Left Action Panel (Switches components depending on activePanel) */}
            <div className="flex-1 w-full space-y-6">
              {activePanel === 'overview' && (
                <>
                  <AnalyticsSummary devices={devices} />
                  <div className="space-y-4">
                    <h3 className="text-sm font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                      Live Nodes Registry ({devices.length})
                    </h3>
                    <DeviceList 
                      devices={devices} 
                      mode="overview" 
                    />
                  </div>
                </>
              )}

              {activePanel === 'add' && (
                <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm max-w-xl">
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
                    <PlusCircle className="h-5 w-5 text-emerald-500" />
                    <h3 className="font-bold text-slate-850 dark:text-slate-100">Provision New Device</h3>
                  </div>
                  
                  <form onSubmit={handleAddDevice} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Name</label>
                        <input
                          type="text"
                          required
                          value={addForm.name}
                          onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
                          placeholder="e.g. Smart Valve"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Type</label>
                        <select
                          value={addForm.type}
                          onChange={(e) => setAddForm({ ...addForm, type: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none cursor-pointer text-slate-700 dark:text-slate-200"
                        >
                          <option value="Sensor">Sensor</option>
                          <option value="Actuator">Actuator</option>
                          <option value="Gateway">Gateway</option>
                          <option value="Camera">Camera</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Status</label>
                        <select
                          value={addForm.status}
                          onChange={(e) => setAddForm({ ...addForm, status: e.target.value })}
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none cursor-pointer text-slate-700 dark:text-slate-200"
                        >
                          <option value="Online">Online</option>
                          <option value="Offline">Offline</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">IP Address</label>
                        <input
                          type="text"
                          required
                          value={addForm.ip_address}
                          onChange={(e) => setAddForm({ ...addForm, ip_address: e.target.value })}
                          placeholder="e.g. 192.168.1.1"
                          className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none font-mono focus:ring-2 focus:ring-cyan-500"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Description</label>
                      <textarea
                        value={addForm.description}
                        onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                        rows="3"
                        placeholder="Define scope, location, or installation metadata..."
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-white font-bold rounded-xl text-xs shadow-md shadow-emerald-500/10 cursor-pointer transition-all"
                    >
                      Provision Device
                    </button>
                  </form>
                </div>
              )}

              {activePanel === 'modify' && (
                <div className="space-y-6">
                  {selectedDevice ? (
                    <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm max-w-xl animate-fade-in">
                      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">
                        <div className="flex items-center gap-2">
                          <Edit3 className="h-5 w-5 text-amber-500" />
                          <h3 className="font-bold text-slate-850 dark:text-slate-100">
                            Edit '{selectedDevice.name}'
                          </h3>
                        </div>
                        <button
                          onClick={() => setSelectedDevice(null)}
                          className="p-1 text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
                        >
                          <X className="h-5 w-5" />
                        </button>
                      </div>

                      <form onSubmit={handleEditDeviceSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Name</label>
                            <input
                              type="text"
                              required
                              value={editForm.name}
                              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Type</label>
                            <select
                              value={editForm.type}
                              onChange={(e) => setEditForm({ ...editForm, type: e.target.value })}
                              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none cursor-pointer text-slate-700 dark:text-slate-200"
                            >
                              <option value="Sensor">Sensor</option>
                              <option value="Actuator">Actuator</option>
                              <option value="Gateway">Gateway</option>
                              <option value="Camera">Camera</option>
                            </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Device Status</label>
                            <select
                              value={editForm.status}
                              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none cursor-pointer text-slate-700 dark:text-slate-200"
                            >
                              <option value="Online">Online</option>
                              <option value="Offline">Offline</option>
                              <option value="Maintenance">Maintenance</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">IP Address</label>
                            <input
                              type="text"
                              required
                              value={editForm.ip_address}
                              onChange={(e) => setEditForm({ ...editForm, ip_address: e.target.value })}
                              className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none font-mono focus:ring-2 focus:ring-cyan-500"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Description</label>
                          <textarea
                            value={editForm.description}
                            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                            rows="2"
                            className="w-full text-xs px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-cyan-500 resize-none"
                          />
                        </div>

                        <div className="flex gap-3">
                          <button
                            type="submit"
                            className="flex-1 py-2.5 bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-white font-bold rounded-xl text-xs cursor-pointer transition-all"
                          >
                            Update Details
                          </button>
                          <button
                            type="button"
                            onClick={() => setSelectedDevice(null)}
                            className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-500 dark:text-amber-400 rounded-2xl text-xs font-semibold max-w-xl flex items-center gap-2">
                        <Edit3 className="h-4 w-4" />
                        <span>Select a device card below to modify its operational registry fields.</span>
                      </div>
                      <DeviceList 
                        devices={devices} 
                        mode="modify" 
                        onEditDevice={handleSelectToEdit}
                      />
                    </div>
                  )}
                </div>
              )}

              {activePanel === 'delete' && (
                <div className="space-y-6">
                  {showDeleteConfirm ? (
                    <div className="p-6 rounded-3xl bg-rose-500/5 dark:bg-rose-950/10 border border-rose-500/20 shadow-sm max-w-xl animate-shake">
                      <div className="flex items-center gap-2.5 text-rose-500 mb-3">
                        <AlertTriangle className="h-6 w-6" />
                        <h3 className="font-extrabold text-sm uppercase tracking-wider">Decommission Asset</h3>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                        Are you sure you want to permanently delete and decommission <strong>{showDeleteConfirm.name}</strong>? 
                        This removes all logs, IP records (<span className="font-mono">{showDeleteConfirm.ip_address}</span>), and revokes active pairing access keys. This action is irreversible.
                      </p>
                      <div className="flex gap-3">
                        <button
                          onClick={() => handleDeleteDevice(showDeleteConfirm.id)}
                          className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl text-xs cursor-pointer shadow-md shadow-rose-500/10 transition-all active:scale-[0.99]"
                        >
                          Confirm & Remove
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                        >
                          Abort Operation
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-450 rounded-2xl text-xs font-semibold max-w-xl flex items-center gap-2">
                        <Trash2 className="h-4 w-4" />
                        <span>Select a device card below to trigger decommission security workflow.</span>
                      </div>
                      <DeviceList 
                        devices={devices} 
                        mode="delete" 
                        onDeleteDevice={(device) => setShowDeleteConfirm(device)}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Side Panel - Dynamic QR Tools */}
            <div className="w-full lg:w-96 space-y-6 shrink-0">
              <QrCodeGenerator />
              <QrCodeScanner onPairDevice={handleQrPairDevice} />
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
