import React from 'react';
import { Cpu, MemoryStick, HardDrive, TrendingUp, Wifi } from 'lucide-react';
import { PowerState } from '../data/mockData';

export interface LiveTelemetry {
  cpuPercent: number;
  cpuCores: number;
  ramUsedGb: number;
  ramTotalGb: number;
  diskUsedGb: number;
  diskTotalGb: number;
  tps: string;
  mspt: string;
  worldSize: string;
}

interface TelemetryRowProps {
  powerState: PowerState;
  onlinePlayers: number;
  live?: LiveTelemetry | null;
}

export const TelemetryRow: React.FC<TelemetryRowProps> = ({ powerState, onlinePlayers, live }) => {
  const isOnline = powerState === 'online';
  const cpuVal = live ? Math.round(live.cpuPercent) : isOnline ? 24 : 0;
  const ramUsed = live ? live.ramUsedGb : isOnline ? 6.2 : 0;
  const ramTotal = live ? live.ramTotalGb : 12.0;
  const ramPct = ramTotal > 0 ? Math.min(100, (ramUsed / ramTotal) * 100).toFixed(1) : '0.0';
  const diskUsed = live ? live.diskUsedGb : 14.8;
  const diskTotal = live ? live.diskTotalGb : 50;
  const diskPct = diskTotal > 0 ? Math.min(100, (diskUsed / diskTotal) * 100).toFixed(1) : '29.6';
  const tps = live?.tps || (isOnline ? '20.0 TPS' : '0.0 TPS');
  const mspt = live?.mspt || (isOnline ? '14.2 ms MSPT' : '—');
  const coresLabel = live ? `${live.cpuCores} Cores ARM64` : '4 Cores Xeon';

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (Math.min(100, cpuVal) / 100) * circumference;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {/* 1. CPU */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Cpu className="h-3.5 w-3.5 text-slate-400" />
              <span>CPU</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-slate-900 font-mono">
                {cpuVal}%
              </span>
              <svg viewBox="0 0 80 22" className="h-5 w-20 overflow-visible">
                <polyline
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={
                    isOnline
                      ? '0,16 10,12 20,15 30,9 40,13 50,8 60,14 70,10 80,12'
                      : '0,18 80,18'
                  }
                />
              </svg>
            </div>
            <div className="mt-1.5 text-[11px] text-slate-500 truncate">
              Uso óptimo, {coresLabel}
            </div>
          </div>

          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center">
            <svg className="h-11 w-11 -rotate-90" viewBox="0 0 42 42">
              <circle cx="21" cy="21" r={radius} fill="none" stroke="#E2E8F0" strokeWidth="3.5" />
              <circle
                cx="21"
                cy="21"
                r={radius}
                fill="none"
                stroke={cpuVal > 80 ? '#EF4444' : '#10B981'}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-slate-700 font-mono">
              {cpuVal}%
            </span>
          </div>
        </div>
      </div>

      {/* 2. RAM */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <MemoryStick className="h-3.5 w-3.5 text-slate-400" />
            <span>RAM</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="text-[16px] font-bold tracking-tight text-slate-900 font-mono">
              {ramUsed.toFixed(1)} GB / {ramTotal.toFixed(1)} GB
            </span>
            <span className="text-[11px] font-semibold text-slate-500 font-mono">{ramPct}%</span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-blue-500 transition-all duration-500"
            style={{ width: `${ramPct}%` }}
          />
        </div>
      </div>

      {/* 3. Almacenamiento / NVMe */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <HardDrive className="h-3.5 w-3.5 text-slate-400" />
            <span>Almacenamiento / NVMe</span>
          </div>
          <div className="mt-1.5 flex items-baseline justify-between gap-2">
            <span className="text-[16px] font-bold tracking-tight text-slate-900 font-mono">
              {diskUsed.toFixed(1)} GB / {diskTotal.toFixed(0)} GB
            </span>
            <span className="text-[11px] font-semibold text-slate-500 font-mono">{diskPct}%</span>
          </div>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-emerald-500" style={{ width: `${diskPct}%` }} />
        </div>
      </div>

      {/* 4. TPS & MSPT */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
            <span>TPS &amp; MSPT</span>
          </div>
          <div className="mt-1.5 text-[15px] font-bold tracking-tight text-slate-900 font-mono">
            {tps} <span className="text-slate-400 font-normal">/</span>{' '}
            <span className="text-slate-700 text-[13px]">{mspt}</span>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          {isOnline ? 'Estable, sin retrasos' : 'Instancia detenida'}
        </div>
      </div>

      {/* 5. Red / Tráfico */}
      <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Wifi className="h-3.5 w-3.5 text-slate-400" />
              <span>Red / Mundo</span>
            </div>
            <svg viewBox="0 0 56 16" className="h-4 w-14">
              <polyline
                fill="none"
                stroke="#3B82F6"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={isOnline ? '0,12 10,8 20,11 30,5 40,9 48,4 56,7' : '0,13 56,13'}
              />
            </svg>
          </div>
          <div className="mt-1.5 flex items-center gap-1.5 text-[13.5px] font-bold font-mono">
            <span className="text-emerald-600">▲ {isOnline ? '842 KB/s' : '0 KB/s'}</span>
            <span className="text-slate-300">•</span>
            <span className="text-rose-500">▼ {isOnline ? '2.1 MB/s' : '0 KB/s'}</span>
          </div>
        </div>
        <div className="mt-2 text-[11px] text-slate-500">
          {live?.worldSize ? `Mundo ${live.worldSize}` : 'Ancho de banda'}, {onlinePlayers} jugadores
        </div>
      </div>
    </div>
  );
};
