import React, { useState } from 'react';
import { Compass, Play, Pause, RotateCcw, Square, Activity, Settings2 } from 'lucide-react';
import { ConsoleLine } from '../data/mockData';

interface ChunkyPanelProps {
  logs: ConsoleLine[];
  onSendCommand: (cmd: string) => void;
  onNotify: (msg: string) => void;
}

export const ChunkyPanel: React.FC<ChunkyPanelProps> = ({ logs, onSendCommand, onNotify }) => {
  const [world, setWorld] = useState('minecraft:overworld');
  const [shape, setShape] = useState<'square' | 'circle'>('square');
  const [centerX, setCenterX] = useState('0');
  const [centerZ, setCenterZ] = useState('0');
  const [radius, setRadius] = useState('2500');

  const chunkyLogs = logs.filter((l) => /chunky|pregen|task/i.test(l.message));

  const runSequence = async (cmds: string[], label: string) => {
    for (const c of cmds) {
      onSendCommand(c);
      await new Promise((r) => setTimeout(r, 400));
    }
    onNotify(label);
  };

  const handleConfigureAndStart = () => {
    runSequence(
      [
        `chunky world ${world}`,
        `chunky shape ${shape}`,
        `chunky center ${centerX || 0} ${centerZ || 0}`,
        `chunky radius ${radius || 2500}`,
        'chunky start',
      ],
      `Chunky iniciado: ${world} (radio ${radius})`,
    );
  };

  const handleConfigureOnly = () => {
    runSequence(
      [
        `chunky world ${world}`,
        `chunky shape ${shape}`,
        `chunky center ${centerX || 0} ${centerZ || 0}`,
        `chunky radius ${radius || 2500}`,
      ],
      `Chunky configurado (${world}, radio ${radius})`,
    );
  };

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold text-slate-100">Gestor de Pre-Generación (Chunky)</h2>
              <p className="text-xs text-slate-400">
                Pre-genera chunks de forma controlada para eliminar tirones al explorar.
              </p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
            Conectado en vivo
          </span>
        </div>

        {/* Form Grid */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-[11.5px] font-medium text-slate-400 mb-1">Dimensión / Mundo</label>
            <select
              value={world}
              onChange={(e) => setWorld(e.target.value)}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="minecraft:overworld">Overworld (minecraft:overworld)</option>
              <option value="minecraft:the_nether">Nether (minecraft:the_nether)</option>
              <option value="minecraft:the_end">The End (minecraft:the_end)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-400 mb-1">Forma del Área</label>
            <select
              value={shape}
              onChange={(e) => setShape(e.target.value as 'square' | 'circle')}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            >
              <option value="square">Cuadrado (square)</option>
              <option value="circle">Círculo (circle)</option>
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-400 mb-1">Centro (X / Z)</label>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="number"
                value={centerX}
                onChange={(e) => setCenterX(e.target.value)}
                placeholder="X"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              />
              <input
                type="number"
                value={centerZ}
                onChange={(e) => setCenterZ(e.target.value)}
                placeholder="Z"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-slate-400 mb-1">Radio (bloques)</label>
            <input
              type="number"
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              min={250}
              max={25000}
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-slate-100 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Presets */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-400">Radios rápidos:</span>
          {['1000', '2500', '5000', '7500', '10000'].map((r) => (
            <button
              key={r}
              onClick={() => setRadius(r)}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium transition ${
                radius === r
                  ? 'border-blue-500 bg-blue-600/20 text-blue-300'
                  : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {r} bloques
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="mt-4 flex flex-wrap items-center gap-2 pt-4 border-t border-slate-800">
          <button
            onClick={handleConfigureAndStart}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Configurar e Iniciar
          </button>
          <button
            onClick={handleConfigureOnly}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Solo Configurar
          </button>
          <button
            onClick={() => onSendCommand('chunky pause')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600/90 px-3 py-2 text-xs font-semibold text-white hover:bg-amber-500"
          >
            <Pause className="h-3.5 w-3.5" />
            Pausar
          </button>
          <button
            onClick={() => onSendCommand('chunky continue')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-500"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Continuar
          </button>
          <button
            onClick={() => onSendCommand('chunky cancel')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600/90 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-500"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Cancelar
          </button>
          <button
            onClick={() => onSendCommand('chunky progress')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700"
          >
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            Ver Progreso
          </button>
          <button
            onClick={() => onSendCommand('chunky quiet 15')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-700"
          >
            Log cada 15s
          </button>
        </div>
      </section>

      {/* Chunky Progress Log */}
      <section className="rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-sm">
        <div className="flex items-center justify-between pb-2.5">
          <h3 className="text-xs font-bold text-slate-200">Progreso y Logs de Chunky en Vivo</h3>
          <span className="text-[11px] text-slate-400">Se actualiza cada 10s</span>
        </div>
        <div className="h-44 overflow-y-auto rounded-lg bg-slate-950 p-3 font-mono text-[11px] text-slate-300 space-y-1 border border-slate-800">
          {chunkyLogs.length === 0 ? (
            <div className="text-slate-500">
              Sin actividad reciente de Chunky en los últimos logs. Pulsa &quot;Ver Progreso&quot; o &quot;Configurar e Iniciar&quot;.
            </div>
          ) : (
            chunkyLogs.map((l) => (
              <div key={l.id} className="text-emerald-300">
                <span className="text-slate-500">[{l.time}]:</span> {l.message}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
