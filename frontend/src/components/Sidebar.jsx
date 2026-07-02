import React from 'react';
import { 
  Cpu, 
  PlusCircle, 
  Trash2, 
  Edit3, 
  LayoutDashboard, 
  LogOut,
  Signal
} from 'lucide-react';

export default function Sidebar({ 
  user, 
  activePanel, 
  setActivePanel, 
  onLogout,
  deviceCount,
  onlineCount
}) {
  const menuItems = [
    {
      id: 'overview',
      label: 'System Overview',
      icon: LayoutDashboard,
      color: 'text-cyan-500 dark:text-cyan-400',
      bgColor: 'bg-cyan-500/10'
    },
    {
      id: 'add',
      label: 'Add IoT Device',
      icon: PlusCircle,
      color: 'text-emerald-500 dark:text-emerald-400',
      bgColor: 'bg-emerald-500/10'
    },
    {
      id: 'modify',
      label: 'Modify Device Data',
      icon: Edit3,
      color: 'text-amber-500 dark:text-amber-400',
      bgColor: 'bg-amber-500/10'
    },
    {
      id: 'delete',
      label: 'Decommission Device',
      icon: Trash2,
      color: 'text-rose-500 dark:text-rose-400',
      bgColor: 'bg-rose-500/10'
    }
  ];

  return (
    <aside className="w-80 flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-6 transition-all duration-300">
      {/* Brand logo */}
      <div className="flex items-center gap-3 px-2 mb-8">
        <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/25 animate-pulse">
          <Cpu className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold bg-gradient-to-r from-slate-900 via-blue-600 to-cyan-500 dark:from-white dark:via-cyan-300 dark:to-blue-400 bg-clip-text text-transparent font-heading tracking-wide">
            NEXUS IoT
          </h1>
          <span className="text-xs font-bold tracking-widest text-slate-700 dark:text-slate-500 uppercase">
            Control Center
          </span>
        </div>
      </div>

      {/* User info card */}
      <div className="mb-6 p-4 rounded-2xl glass-card flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-cyan-500/10">
          {user?.name ? user.name[0].toUpperCase() : 'U'}
        </div>
        <div className="overflow-hidden">
          <h4 className="text-sm font-black text-black dark:text-slate-200 truncate">
            {user?.name || 'Administrator'}
          </h4>
          <span className="text-xs text-slate-700 dark:text-slate-400 truncate block font-medium">
            {user?.email || 'admin@nexus.io'}
          </span>
        </div>
      </div>

      {/* Connection status */}
      <div className="mb-6 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Signal className="h-4 w-4 text-emerald-500 animate-bounce" />
          <span className="text-xs font-bold text-slate-900 dark:text-slate-400">Server Status</span>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border border-emerald-500/20">
          ONLINE
        </span>
      </div>

      {/* Navigation menu */}
      <nav className="flex-1 space-y-2">
        <span className="text-[10px] font-extrabold tracking-wider text-slate-900 dark:text-slate-500 uppercase px-2">
          Management Console
        </span>
        <ul className="space-y-1.5 pt-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePanel === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActivePanel(item.id)}
                  className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-300 font-bold text-sm cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/25 scale-[1.02]'
                      : 'text-slate-950 hover:text-black dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`p-1.5 rounded-lg ${isActive ? 'bg-white/20' : item.bgColor} transition-colors`}>
                    <Icon className={`h-4.5 w-4.5 ${isActive ? 'text-white' : item.color}`} />
                  </div>
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Stats Quick Glance */}
      {/* <div className="my-6 p-4 rounded-2xl bg-slate-50 dark:from-slate-800/20 dark:to-slate-800/40 border border-slate-200 dark:border-slate-800/40 space-y-2">
        <h5 className="text-[10px] font-extrabold tracking-wider text-slate-900 dark:text-slate-500 uppercase">
          Quick Stats
        </h5>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="p-2 bg-white dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/30">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-400">Devices</span>
            <p className="text-lg font-black text-black dark:text-slate-200">{deviceCount}</p>
          </div>
          <div className="p-2 bg-white dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/30">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-400">Active</span>
            <p className="text-lg font-black text-emerald-600 dark:text-emerald-500">{onlineCount}</p>
          </div>
        </div>
      </div> */}

      {/* Logout button */}
      <button
        onClick={onLogout}
        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-900 hover:text-rose-650 dark:text-slate-400 dark:hover:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all duration-300 font-bold text-sm cursor-pointer mt-auto border border-dashed border-slate-300 hover:border-rose-200 dark:border-slate-850 dark:hover:border-rose-950/40"
      >
        <LogOut className="h-4 w-4" />
        <span>Log Out Session</span>
      </button>
    </aside>
  );
}
