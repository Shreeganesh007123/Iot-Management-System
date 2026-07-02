import React from 'react';
import { 
  Server, 
  Wifi, 
  WifiOff, 
  Wrench, 
  Activity, 
  TrendingUp 
} from 'lucide-react';

export default function AnalyticsSummary({ devices }) {
  const total = devices.length;
  const online = devices.filter((d) => d.status === 'Online').length;
  const offline = devices.filter((d) => d.status === 'Offline').length;
  const maintenance = devices.filter((d) => d.status === 'Maintenance').length;

  const onlinePercentage = total > 0 ? Math.round((online / total) * 100) : 0;
  const offlinePercentage = total > 0 ? Math.round((offline / total) * 100) : 0;
  const maintPercentage = total > 0 ? Math.round((maintenance / total) * 100) : 0;

  // Custom SVG Area Chart Data Points (Simulating 7 days activity)
  const chartPoints = [24, 38, 30, 48, 55, 62, 70]; // Active requests / bandwidth
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  
  // Convert points to SVG polyline / area coordinates
  // Width: 500, Height: 120
  const maxVal = 80;
  const svgWidth = 500;
  const svgHeight = 120;
  const xSpacing = svgWidth / (chartPoints.length - 1);
  
  const pointsString = chartPoints.map((val, idx) => {
    const x = idx * xSpacing;
    const y = svgHeight - (val / maxVal) * (svgHeight - 20) - 10;
    return `${x},${y}`;
  }).join(' ');

  const areaPointsString = `0,${svgHeight} ` + pointsString + ` ${svgWidth},${svgHeight}`;

  return (
    <div className="space-y-6">
      {/* Cards Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Devices */}
        <div className="p-4 rounded-2xl glass-panel shadow-sm border border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Total Nodes
            </span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1">
              {total}
            </h3>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-500 dark:text-blue-400 rounded-xl">
            <Server className="h-6 w-6" />
          </div>
        </div>

        {/* Online Devices */}
        <div className="p-4 rounded-2xl glass-panel shadow-sm border border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Active
            </span>
            <h3 className="text-2xl font-black text-emerald-500 dark:text-emerald-400 mt-1">
              {online}
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
              {onlinePercentage}% efficiency
            </span>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 dark:text-emerald-400 rounded-xl">
            <Wifi className="h-6 w-6" />
          </div>
        </div>

        {/* Offline Devices */}
        <div className="p-4 rounded-2xl glass-panel shadow-sm border border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Offline
            </span>
            <h3 className="text-2xl font-black text-rose-500 dark:text-rose-400 mt-1">
              {offline}
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
              {offlinePercentage}% inactive
            </span>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-500 dark:text-rose-400 rounded-xl">
            <WifiOff className="h-6 w-6" />
          </div>
        </div>

        {/* Maintenance */}
        <div className="p-4 rounded-2xl glass-panel shadow-sm border border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Service
            </span>
            <h3 className="text-2xl font-black text-amber-500 dark:text-amber-400 mt-1">
              {maintenance}
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">
              {maintPercentage}% in repair
            </span>
          </div>
          <div className="p-3 bg-amber-500/10 text-amber-500 dark:text-amber-400 rounded-xl">
            <Wrench className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Charts Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Network Area Chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-cyan-500" />
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                System Telemetry (Network Requests/s)
              </h4>
            </div>
            <div className="flex items-center gap-1 text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <TrendingUp className="h-3 w-3" />
              <span>+12.4% WEEKLY</span>
            </div>
          </div>

          {/* SVG Chart */}
          <div className="w-full relative pt-2">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto overflow-visible">
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.3" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              
              {/* Grid Lines */}
              <line x1="0" y1="10" x2={svgWidth} y2="10" stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" y1="60" x2={svgWidth} y2="60" stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeDasharray="4 4" strokeWidth="1" />
              <line x1="0" y1="110" x2={svgWidth} y2="110" stroke="currentColor" className="text-slate-100 dark:text-slate-800/60" strokeDasharray="4 4" strokeWidth="1" />
              
              {/* Fill Area */}
              <polygon points={areaPointsString} fill="url(#chartGradient)" />
              
              {/* Line */}
              <polyline
                fill="none"
                stroke="#06b6d4"
                strokeWidth="2.5"
                points={pointsString}
                className="drop-shadow-[0_4px_6px_rgba(6,182,212,0.3)]"
              />
              
              {/* Data points */}
              {chartPoints.map((val, idx) => {
                const x = idx * xSpacing;
                const y = svgHeight - (val / maxVal) * (svgHeight - 20) - 10;
                return (
                  <g key={idx} className="group/dot cursor-pointer">
                    <circle
                      cx={x}
                      cy={y}
                      r="4.5"
                      fill="#06b6d4"
                      className="transition-all duration-200 stroke-white dark:stroke-slate-950 stroke-2 hover:r-6"
                    />
                    {/* Tooltip on hover */}
                    <title>{`${val} req/s (${days[idx]})`}</title>
                  </g>
                );
              })}
            </svg>

            {/* Labels */}
            <div className="flex justify-between text-[10px] text-slate-400 dark:text-slate-500 font-bold pt-3 px-1 border-t border-slate-100 dark:border-slate-850">
              {days.map((day, idx) => (
                <span key={day}>{day}</span>
              ))}
            </div>
          </div>
        </div>

        {/* Device Distribution Gauge */}
        <div className="p-6 rounded-3xl glass-panel border border-slate-200/50 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
          <div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 mb-4">
              Status Distribution
            </h4>
            
            {/* ProgressBar stack */}
            <div className="h-6 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden flex border border-slate-200/20">
              {online > 0 && (
                <div 
                  style={{ width: `${onlinePercentage}%` }} 
                  className="bg-emerald-500 h-full cursor-pointer hover:opacity-90 transition-opacity" 
                  title={`Online: ${onlinePercentage}%`}
                />
              )}
              {maintenance > 0 && (
                <div 
                  style={{ width: `${maintPercentage}%` }} 
                  className="bg-amber-500 h-full cursor-pointer hover:opacity-90 transition-opacity" 
                  title={`Maintenance: ${maintPercentage}%`}
                />
              )}
              {offline > 0 && (
                <div 
                  style={{ width: `${offlinePercentage}%` }} 
                  className="bg-rose-500 h-full cursor-pointer hover:opacity-90 transition-opacity" 
                  title={`Offline: ${offlinePercentage}%`}
                />
              )}
            </div>

            {/* Progress indicators description */}
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-450 font-medium">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span>Online Nodes</span>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{onlinePercentage}%</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-450 font-medium">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  <span>Maintenance Mode</span>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{maintPercentage}%</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-slate-600 dark:text-slate-450 font-medium">
                  <span className="h-2 w-2 rounded-full bg-rose-500" />
                  <span>Offline Devices</span>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{offlinePercentage}%</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800/60 text-[11px] font-semibold text-slate-400 dark:text-slate-500 flex items-center justify-between">
            <span>Overall Availability</span>
            <span className="text-emerald-500 font-bold">{onlinePercentage}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
