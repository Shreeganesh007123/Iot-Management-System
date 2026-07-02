import React, { useState } from 'react';
import { 
  Search, 
  Cpu, 
  Wifi, 
  WifiOff, 
  AlertTriangle,
  Trash2,
  Edit,
  Tag,
  Network,
  Calendar
} from 'lucide-react';

export default function DeviceList({ 
  devices, 
  mode, 
  onEditDevice, 
  onDeleteDevice 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Device types list
  const deviceTypes = ['All', 'Sensor', 'Actuator', 'Gateway', 'Camera'];
  const statusTypes = ['All', 'Online', 'Offline', 'Maintenance'];

  // Status styling map
  const statusStyles = {
    Online: {
      bg: 'bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 border-emerald-500/20',
      dot: 'bg-emerald-500',
      shadow: 'shadow-emerald-500/20'
    },
    Offline: {
      bg: 'bg-rose-500/10 text-rose-500 dark:text-rose-400 border-rose-500/20',
      dot: 'bg-rose-500',
      shadow: 'shadow-rose-500/20'
    },
    Maintenance: {
      bg: 'bg-amber-500/10 text-amber-500 dark:text-amber-400 border-amber-500/20',
      dot: 'bg-amber-500',
      shadow: 'shadow-amber-500/20'
    }
  };

  // Device type icon map
  const typeIcons = {
    Sensor: Cpu,
    Actuator: Network,
    Gateway: Network,
    Camera: Tag
  };

  // Filtered devices
  const filteredDevices = devices.filter((device) => {
    const matchesSearch = 
      device.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.ip_address.includes(searchQuery) ||
      (device.pairing_code && device.pairing_code.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (device.description && device.description.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesType = typeFilter === 'All' || device.type === typeFilter;
    const matchesStatus = statusFilter === 'All' || device.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Search and Filters Bar */}
      <div className="p-4 rounded-2xl glass-panel flex flex-col md:flex-row gap-4 items-center justify-between shadow-sm">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-900 dark:text-slate-400" />
          <input
            type="text"
            placeholder="Search name, IP, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-800/50 text-black dark:text-slate-100 rounded-xl border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:focus:ring-cyan-400 focus:border-transparent transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center justify-end">
          {/* Type Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
            <span className="text-xs text-slate-900 dark:text-slate-400 px-1 font-semibold">Type:</span>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs bg-transparent border-none text-black dark:text-slate-350 focus:outline-none font-bold cursor-pointer"
            >
              {deviceTypes.map((type) => (
                <option key={type} value={type} className="bg-white dark:bg-slate-900 text-black dark:text-white">{type}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/50 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
            <span className="text-xs text-slate-900 dark:text-slate-400 px-1 font-semibold">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs bg-transparent border-none text-black dark:text-slate-350 focus:outline-none font-bold cursor-pointer"
            >
              {statusTypes.map((status) => (
                <option key={status} value={status} className="bg-white dark:bg-slate-900 text-black dark:text-white">{status}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Devices */}
      {filteredDevices.length === 0 ? (
        <div className="text-center py-16 p-8 rounded-3xl border border-dashed border-slate-300 dark:border-slate-800 bg-white/30 dark:bg-slate-900/10 backdrop-blur-sm">
          <AlertTriangle className="h-10 w-10 text-slate-400 dark:text-slate-700 mx-auto mb-3" />
          <h3 className="font-bold text-lg text-black dark:text-slate-300">No Devices Found</h3>
          <p className="text-sm text-slate-900 dark:text-slate-450 mt-1 max-w-sm mx-auto">
            Try adjusting your search criteria or register a new IoT node using the options in the sidebar.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredDevices.map((device) => {
            const statusStyle = statusStyles[device.status] || statusStyles.Offline;
            const Icon = typeIcons[device.type] || Cpu;

            return (
              <div
                key={device.id}
                onClick={() => {
                  if (mode === 'modify') onEditDevice(device);
                  else if (mode === 'delete') onDeleteDevice(device);
                }}
                className={`relative group p-5 rounded-2xl glass-card border border-slate-200/60 dark:border-slate-800/40 hover:shadow-xl hover:shadow-slate-100 dark:hover:shadow-black/20 flex flex-col justify-between overflow-hidden cursor-pointer ${
                  mode === 'delete' ? 'hover:border-rose-500/50 hover:bg-rose-500/[0.02]' : ''
                } ${
                  mode === 'modify' ? 'hover:border-amber-500/50 hover:bg-amber-500/[0.02]' : ''
                }`}
              >
                {/* Visual Glow Effect */}
                <div className={`absolute top-0 right-0 w-24 h-24 rounded-full bg-gradient-to-br from-cyan-500/10 to-blue-500/0 dark:from-cyan-500/5 blur-xl group-hover:scale-125 transition-transform duration-500`} />
                
                {/* Header Information */}
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/40 dark:border-slate-700/50 text-slate-900 dark:text-cyan-400 group-hover:scale-110 transition-transform">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold tracking-wider text-slate-900 dark:text-slate-400 uppercase">
                          {device.type}
                        </span>
                        <h3 className="font-bold text-black dark:text-slate-100 group-hover:text-cyan-600 dark:group-hover:text-cyan-400 transition-colors line-clamp-1">
                          {device.name}
                        </h3>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${statusStyle.bg}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot} ${statusStyle.shadow} animate-pulse`} />
                      <span className="text-[10px] tracking-wider uppercase">{device.status}</span>
                    </div>
                  </div>

                  {/* Device Metadata */}
                  <p className="text-xs text-slate-900 dark:text-slate-400 line-clamp-2 leading-relaxed min-h-[2.5rem]">
                    {device.description || 'No description provided.'}
                  </p>
                </div>

                {/* Footer Details */}
                <div className="mt-4 pt-4 border-t border-slate-200/40 dark:border-slate-800/40 flex flex-wrap items-center justify-between text-[11px] text-slate-900 dark:text-slate-400 font-bold gap-2">
                  <div className="flex items-center gap-1">
                    <Network className="h-3.5 w-3.5 text-slate-800 dark:text-slate-600" />
                    <span className="font-mono">{device.ip_address}</span>
                  </div>
                  
                  {device.pairing_code && (
                    <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 rounded border border-slate-200/40 dark:border-slate-700/50">
                      <span className="font-mono text-cyan-600 dark:text-cyan-400 text-[10px]">
                        {device.pairing_code}
                      </span>
                    </div>
                  )}
                </div>

                {/* Mode Overlay / Icons */}
                {mode === 'delete' && (
                  <div className="absolute inset-0 bg-rose-500/5 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="bg-rose-500 text-white p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <Trash2 className="h-6 w-6" />
                    </div>
                  </div>
                )}

                {mode === 'modify' && (
                  <div className="absolute inset-0 bg-amber-500/5 backdrop-blur-[1px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <div className="bg-amber-500 text-white p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                      <Edit className="h-6 w-6" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
