import React, { useEffect, useRef, useState } from 'react';
import {
  Terminal,
  Globe,
  Users,
  Archive,
  Copy,
  Check,
  Loader2,
  Shield,
  Ban,
  UserX,
  Backpack,
} from 'lucide-react';
import { ConsoleLine, PlayerItem } from '../data/mockData';

interface RightPanelsProps {
  logs: ConsoleLine[];
  onSendCommand: (cmd: string) => void;
  players: PlayerItem[];
  onModeratePlayer: (player: PlayerItem, action: 'Kick' | 'Ban' | 'OP' | 'Inv') => void;
  onNotify: (msg: string) => void;
  onLogAction: (msg: string, level?: 'INFO' | 'WARN') => void;
  backupCount: number;
  onBackupCreated: () => void;
}

const PixelAvatar: React.FC<{ colors: [string, string, string] }> = ({ colors }) => (
  <svg viewBox="0 0 8 8" className="h-7 w-7 rounded-md shrink-0 border border-slate-200" shapeRendering="crispEdges">
    <rect width="8" height="8" fill={colors[0]} />
    <rect x="0" y="0" width="8" height="2" fill={colors[2]} />
    <rect x="1" y="3" width="2" height="1" fill="#1e293b" />
    <rect x="5" y="3" width="2" height="1" fill="#1e293b" />
    <rect x="3" y="5" width="2" height="1" fill={colors[1]} />
  </svg>
);

export const RightPanels: React.FC<RightPanelsProps> = ({
  logs,
  onSendCommand,
  players,
  onModeratePlayer,
  onNotify,
  onLogAction,
  backupCount,
  onBackupCreated,
}) => {
  const [cmd, setCmd] = useState('');
  const logEndRef = useRef<HTMLDivElement>(null);

  // Worlds & Gamerules state
  const [gamerules, setGamerules] = useState({
    PvP: true,
    MobGriefing: true,
    DoDaylightCycle: true,
  });
  const [netherLoaded, setNetherLoaded] = useState(true);
  const [endLoaded, setEndLoaded] = useState(true);
  const [seedCopied, setSeedCopied] = useState(false);

  // Backups state
  const [creatingBackup, setCreatingBackup] = useState(false);
  const [lastBackupText, setLastBackupText] = useState('Hace 2 horas (942 MB)');

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleCmdSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmd.trim()) return;
    onSendCommand(cmd.trim());
    setCmd('');
  };

  const toggleGamerule = (key: keyof typeof gamerules) => {
    setGamerules((prev) => {
      const next = !prev[key];
      const mcRule = key === 'PvP' ? null : key === 'MobGriefing' ? 'mobGriefing' : 'doDaylightCycle';
      if (mcRule) {
        onSendCommand(`gamerule ${mcRule} ${next}`);
      } else {
        onLogAction(`Gamerule ${key} actualizada a ${next}`);
      }
      return { ...prev, [key]: next };
    });
  };

  const handleCopySeed = () => {
    navigator.clipboard?.writeText('49832749').catch(() => {});
    setSeedCopied(true);
    onNotify('Seed 49832749 copiada al portapapeles');
    setTimeout(() => setSeedCopied(false), 1800);
  };

  const handleCreateBackup = async () => {
    if (creatingBackup) return;
    setCreatingBackup(true);
    try {
      const res = await fetch('/api/backup', { method: 'POST' });
      if (!res.ok) throw new Error('Error Crafty backup');
      setLastBackupText('Backup enviado a Crafty ahora mismo');
      onBackupCreated();
      onLogAction('Backup real iniciado en Crafty Controller.');
      onNotify('Backup real iniciado en Crafty');
    } catch {
      onNotify('No se pudo iniciar backup en Crafty');
    } finally {
      setCreatingBackup(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Mini Consola en Vivo */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center justify-between pb-2.5">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900">
            <Terminal className="h-4 w-4 text-slate-600" />
            Mini Consola en Vivo
          </h3>
          <span className="flex items-center gap-1 text-[10.5px] font-medium text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Live
          </span>
        </div>

        <div className="rounded-lg bg-[#0F172A] p-3 font-mono text-[11px] leading-relaxed text-slate-200">
          <div className="h-36 overflow-y-auto space-y-1 pr-1">
            {logs.map((line) => (
              <div
                key={line.id}
                className={
                  line.level === 'ERROR'
                    ? 'text-rose-400'
                    : line.level === 'WARN'
                      ? 'text-amber-400'
                      : line.level === 'CMD'
                        ? 'text-sky-400'
                        : 'text-slate-200'
                }
              >
                <span className="text-slate-500">[{line.time} {line.level}]:</span> {line.message}
              </div>
            ))}
            <div ref={logEndRef} />
          </div>

          <form onSubmit={handleCmdSubmit} className="mt-2.5 flex items-center gap-1.5 border-t border-slate-800 pt-2">
            <span className="text-emerald-400 font-bold">&gt;</span>
            <input
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              placeholder="Enviar comando..."
              className="flex-1 bg-transparent text-[11.5px] text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:bg-blue-600 hover:text-white"
            >
              Enviar
            </button>
          </form>
        </div>
      </section>

      {/* 2. Mundos & Dimensiones */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center gap-1.5 pb-2.5">
          <Globe className="h-4 w-4 text-slate-600" />
          <h3 className="text-[13.5px] font-bold text-slate-900">Mundos &amp; Dimensiones</h3>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {/* Overworld */}
          <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Overworld</span>
              <span className="text-[11px] font-mono text-slate-500">1.2 GB</span>
            </div>
            <button
              onClick={handleCopySeed}
              className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-mono text-slate-500 hover:text-blue-600"
            >
              Seed: 49832749
              {seedCopied ? <Check className="h-3 w-3 text-emerald-500" /> : <Copy className="h-3 w-3" />}
            </button>
            <div className="mt-2 pt-2 border-t border-slate-200/80 space-y-1.5">
              <div className="text-[10.5px] font-semibold text-slate-500">Gamerules:</div>
              {(['PvP', 'MobGriefing', 'DoDaylightCycle'] as const).map((rule) => (
                <div key={rule} className="flex items-center justify-between text-[11px] text-slate-700">
                  <span>{rule}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={gamerules[rule]}
                    onClick={() => toggleGamerule(rule)}
                    className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                      gamerules[rule] ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                        gamerules[rule] ? 'translate-x-3.5' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Nether & End */}
          <div className="flex flex-col gap-2.5">
            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">Nether</span>
                <span className="text-[11px] font-mono text-slate-500">430 MB</span>
              </div>
              <div className="mt-1 text-[10.5px] font-mono text-slate-500">Seed: 49832749</div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                <span>{netherLoaded ? 'Cargado' : 'Descargado'}</span>
                <button
                  type="button"
                  onClick={() => {
                    setNetherLoaded((v) => !v);
                    onLogAction(`Dimensión Nether ${!netherLoaded ? 'cargada' : 'descargada'}`);
                  }}
                  className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                    netherLoaded ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      netherLoaded ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/60 p-2.5 flex-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">The End</span>
                <span className="text-[11px] font-mono text-slate-500">180 MB</span>
              </div>
              <div className="mt-1 text-[10.5px] font-mono text-slate-500">Seed: 49832749</div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600">
                <span>Load/Unload</span>
                <button
                  type="button"
                  onClick={() => {
                    setEndLoaded((v) => !v);
                    onLogAction(`Dimensión The End ${!endLoaded ? 'cargada' : 'descargada'}`);
                  }}
                  className={`relative inline-flex h-4 w-7 items-center rounded-full transition-colors ${
                    endLoaded ? 'bg-emerald-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
                      endLoaded ? 'translate-x-3.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Jugadores en Línea */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center justify-between pb-2.5">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900">
            <Users className="h-4 w-4 text-slate-600" />
            Jugadores en Línea ({players.length}/10)
          </h3>
          <button
            onClick={() => onSendCommand('list')}
            className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-medium text-slate-600 hover:bg-slate-100"
          >
            ↻ /list
          </button>
        </div>

        <div className="space-y-2">
          {players.length === 0 && (
            <div className="rounded-lg border border-dashed border-slate-200 p-3 text-center text-[11.5px] text-slate-500">
              Pulsa <strong>↻ /list</strong> para consultar los jugadores conectados en tiempo real.
            </div>
          )}
          {players.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/60 px-2.5 py-1.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                <PixelAvatar colors={p.avatarColors} />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-slate-900">{p.name}</span>
                    <span className="text-[10.5px] font-mono font-semibold text-emerald-600">
                      {p.ping}ms
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">{p.coords}</div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => onModeratePlayer(p, 'Kick')}
                  title="Kick"
                  className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700 hover:bg-amber-50 hover:text-amber-700 hover:border-amber-200"
                >
                  <UserX className="h-3 w-3" /> Kick
                </button>
                <button
                  onClick={() => onModeratePlayer(p, 'Ban')}
                  title="Ban"
                  className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200"
                >
                  <Ban className="h-3 w-3" /> Ban
                </button>
                <button
                  onClick={() => onModeratePlayer(p, 'OP')}
                  title="OP"
                  className={`inline-flex items-center gap-0.5 rounded border px-1.5 py-0.5 text-[10.5px] font-medium ${
                    p.isOp
                      ? 'border-blue-200 bg-blue-50 text-blue-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-blue-50'
                  }`}
                >
                  <Shield className="h-3 w-3" /> OP
                </button>
                <button
                  onClick={() => onModeratePlayer(p, 'Inv')}
                  title="Ver Inventario"
                  className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10.5px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Backpack className="h-3 w-3" /> Inv
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Copias de Seguridad (Backups) */}
      <section className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-sm">
        <div className="flex items-center justify-between pb-2">
          <h3 className="flex items-center gap-1.5 text-[13.5px] font-bold text-slate-900">
            <Archive className="h-4 w-4 text-slate-600" />
            Copias de Seguridad (Backups)
          </h3>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-mono font-semibold text-slate-600">
            {backupCount} / 10
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11.5px] text-slate-500">Último backup: {lastBackupText}</span>
          <button
            onClick={handleCreateBackup}
            disabled={creatingBackup}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-semibold text-slate-800 shadow-xs transition hover:bg-slate-50 disabled:opacity-60"
          >
            {creatingBackup && <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />}
            {creatingBackup ? 'Creando...' : 'Crear Backup Ahora'}
          </button>
        </div>

        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all duration-500"
            style={{ width: `${Math.min(100, backupCount * 10)}%` }}
          />
        </div>
      </section>
    </div>
  );
};
