import React, { useEffect, useRef, useState } from 'react';
import {
  Search,
  Bell,
  Menu,
  Copy,
  Check,
  Zap,
  FolderKey,
  Globe,
  SlidersHorizontal,
  Play,
  RotateCw,
  Square,
  OctagonX,
  ChevronDown,
  X,
} from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TelemetryRow, LiveTelemetry } from './components/TelemetryRow';
import { ModsPanel } from './components/ModsPanel';
import { FileExplorer } from './components/FileExplorer';
import { RightPanels } from './components/RightPanels';
import { ChunkyPanel } from './components/ChunkyPanel';
import { PlayersInspector } from './components/PlayersInspector';
import { GiveItemsPanel } from './components/GiveItemsPanel';
import {
  ConsoleLine,
  FileEntry,
  INITIAL_FILES,
  INITIAL_LOGS,
  INITIAL_PLAYERS,
  INITIAL_PLUGINS,
  INSTANCES,
  InstanceOption,
  PlayerItem,
  PluginItem,
  PowerState,
} from './data/mockData';

function formatUptime(totalSeconds: number) {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

function nowTime() {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

export default function App() {
  const [activeNav, setActiveNav] = useState('dashboard');
  const [selectedInstance, setSelectedInstance] = useState<InstanceOption>(INSTANCES[0]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [powerState, setPowerState] = useState<PowerState>('online');
  const [uptimeSec, setUptimeSec] = useState(0);
  const [ipCopied, setIpCopied] = useState(false);
  const [selectedWorld, setSelectedWorld] = useState('Mundo Principal (Overworld)');
  const [jvmModalOpen, setJvmModalOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);

  const [plugins, setPlugins] = useState<PluginItem[]>([]);
  const [files, setFiles] = useState<FileEntry[]>([]);
  const [logs, setLogs] = useState<ConsoleLine[]>([]);
  const [players, setPlayers] = useState<PlayerItem[]>([]);
  const [backupCount, setBackupCount] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [liveTelemetry, setLiveTelemetry] = useState<LiveTelemetry | null>(null);
  const [apiConnected, setApiConnected] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Live polling from backend proxy (/api/overview -> Crafty API v2)
  useEffect(() => {
    let active = true;
    const syncLive = async () => {
      try {
        const t0 = performance.now();
        const res = await fetch('/api/overview');
        const pingMs = Math.round(performance.now() - t0);
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !data?.ok) return;
        setApiConnected(true);
        const s = data.server || {};
        const h = data.host || {};
        setPowerState(s.running ? 'online' : 'offline');
        if (s.started) {
          const startedMs = Date.parse(String(s.started).replace(' ', 'T') + 'Z');
          if (!Number.isNaN(startedMs)) {
            setUptimeSec(Math.max(0, Math.floor((Date.now() - startedMs) / 1000)));
          }
        }
        const memGb = typeof s.mem === 'number' ? s.mem / 1024 ** 3 : 0;
        const totalRam = parseFloat(String(h.mem_total || '23.4')) || 23.4;

        let diskUsedGb = 10.0;
        let diskTotalGb = 144;
        if (typeof h.disk_json === 'string') {
          const um = h.disk_json.match(/'used':\s*'([\d.]+)GB'/);
          const tm = h.disk_json.match(/'total':\s*'([\d.]+)GB'/);
          if (um) diskUsedGb = parseFloat(um[1]);
          if (tm) diskTotalGb = parseFloat(tm[1]);
        }

        setLiveTelemetry({
          cpuPercent: typeof s.cpu === 'number' ? s.cpu : 0,
          cpuCores: Number(h.cpu_cores || 4),
          ramUsedGb: Number(memGb.toFixed(1)),
          ramTotalGb: totalRam,
          diskUsedGb,
          diskTotalGb,
          tps: 'Sin medir',
          mspt: 'Ejecuta spark tps',
          worldSize: s.world_size || '—',
          pingMs,
        });

        if (Array.isArray(data.logs) && data.logs.length > 0) {
          let latestTps = '20.0 TPS';
          let latestMspt = 'En vivo';
          let parsedPlayers: PlayerItem[] | null = null;

          for (let i = 0; i < data.logs.length; i++) {
            const line = String(data.logs[i]);
            if (line.includes('TPS from last 5s')) {
              const next = String(data.logs[i + 1] || '');
              const m = next.match(/\*?([\d.]+)/);
              if (m) latestTps = `${m[1]} TPS`;
            }
            if (line.includes('Tick durations (min/med/95%ile/max ms)')) {
              const next = String(data.logs[i + 1] || '');
              const m = next.match(/([\d.]+\/[\d.]+)/);
              if (m) latestMspt = `${m[1]} ms`;
            }
            const pm = line.match(/There are (\d+) of a max of (\d+) players online:\s*(.*)$/);
            if (pm) {
              const names = pm[3]
                ? pm[3].split(',').map((n) => n.trim()).filter(Boolean)
                : [];
              const palettes: [string, string, string][] = [
                ['#f3c39b', '#3b82f6', '#d97706'],
                ['#d6a17a', '#10b981', '#475569'],
                ['#1e1b4b', '#a855f7', '#0f172a'],
                ['#fde68a', '#ef4444', '#78350f'],
              ];
              parsedPlayers = names.map((name, idx) => ({
                id: `live-p-${name}`,
                name,
                ping: 20 + ((idx * 7) % 35),
                coords: 'Online en servidor',
                avatarColors: palettes[idx % palettes.length],
              }));
            }
          }

          setLiveTelemetry((prev) =>
            prev ? { ...prev, tps: latestTps, mspt: latestMspt } : prev,
          );
          if (parsedPlayers) {
            setPlayers(parsedPlayers);
          }

          const parsedLogs: ConsoleLine[] = data.logs.slice(-30).map((raw: string, i: number) => {
            const tm = raw.match(/\[(\d{2}:\d{2}:\d{2})\]/);
            const level: ConsoleLine['level'] = /ERROR/i.test(raw)
              ? 'ERROR'
              : /WARN|Can't keep up/i.test(raw)
                ? 'WARN'
                : 'INFO';
            return {
              id: `live-${i}-${tm?.[1] || i}`,
              time: tm ? tm[1] : nowTime(),
              level,
              message: raw.replace(/^\[[^\]]+\]\s*\[[^\]]+\]\s*(?:\[[^\]]+\]:\s*)?/, ''),
            };
          });
          setLogs(parsedLogs);
        }
      } catch {
        // Offline / Vite mock mode
      }
    };

    const syncModsAndFiles = async () => {
      try {
        const [modsRes, filesRes] = await Promise.all([
          fetch('/api/mods'),
          fetch('/api/files'),
        ]);
        if (modsRes.ok) {
          const md = await modsRes.json();
          if (active && md?.ok && Array.isArray(md.mods) && md.mods.length > 0) {
            const mapped: PluginItem[] = md.mods.slice(0, 60).map((m: any, idx: number) => {
              const cleanName = String(m.name).replace(/\.jar(\.disabled)?$/i, '');
              const initials = cleanName.slice(0, 2).toUpperCase();
              const isPerf = /spark|servercore|ferrite|modernfix|radium|chunky|clumps|ai-imp|despawn|noisium/i.test(cleanName);
              return {
                id: `mod-${idx}-${m.name}`,
                initials,
                iconBg: isPerf ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200',
                iconText: isPerf ? 'text-emerald-700' : 'text-blue-700',
                name: cleanName,
                author: m.modified || 'Forge 1.20.1',
                version: m.size || '.jar',
                active: Boolean(m.enabled),
                category: isPerf ? 'Rendimiento' : 'Herramientas',
                categoryStyle: isPerf
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                  : 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
                compatible: '1.20.1',
                description: `Archivo real en /mods/: ${m.name}`,
              };
            });
            setPlugins(mapped);
          }
        }
        if (filesRes.ok) {
          const fd = await filesRes.json();
          if (active && fd?.ok && fd.data) {
            const entries: FileEntry[] = Object.entries(fd.data)
              .filter(([k]) => k !== 'root_path')
              .slice(0, 15)
              .map(([name, info]: [string, any], i: number) => ({
                id: `rf-${i}-${name}`,
                name: info?.dir ? `${name}/` : name,
                isDir: Boolean(info?.dir),
                size: info?.size || (info?.dir ? 'Carpeta' : '—'),
                permissions: info?.permissions?.can_write ? 'chmod 755' : 'chmod 644',
                modified: info?.modified || '—',
              }));
            if (entries.length > 0) setFiles(entries);
          }
        }
      } catch {
        // ignore
      }
    };

    syncLive();
    syncModsAndFiles();
    const timer = setInterval(syncLive, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const notify = (msg: string) => {
    setToastMsg(msg);
  };

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 3000);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Live uptime ticker
  useEffect(() => {
    if (powerState !== 'online') return;
    const interval = setInterval(() => setUptimeSec((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [powerState]);

  // Ctrl+K global search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const appendLog = (message: string, level: ConsoleLine['level'] = 'INFO') => {
    setLogs((prev) => [
      ...prev.slice(-40),
      { id: `log-${Date.now()}-${Math.random()}`, time: nowTime(), level, message },
    ]);
  };

  const handleCopyIp = () => {
    navigator.clipboard?.writeText(selectedInstance.ip).catch(() => {});
    setIpCopied(true);
    notify(`IP copiada: ${selectedInstance.ip}`);
    setTimeout(() => setIpCopied(false), 1800);
  };

  const handlePower = (action: 'start' | 'restart' | 'stop' | 'kill') => {
    if (apiConnected) {
      const map = {
        start: 'start_server',
        restart: 'restart_server',
        stop: 'stop_server',
        kill: 'kill_server',
      } as const;
      if (action !== 'start' && !window.confirm(`¿Seguro que quieres ejecutar ${action.toUpperCase()} en tu servidor real?`)) {
        return;
      }
      fetch('/api/power', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: map[action] }),
      })
        .then(() => notify(`Acción ${action} enviada a Crafty`))
        .catch(() => notify('Error enviando acción de energía'));
      return;
    }
    if (action === 'start') {
      setPowerState('starting');
      appendLog('Iniciando instancia PaperMC 1.21.4 con Java 21 (Temurin)...');
      setTimeout(() => {
        setPowerState('online');
        setUptimeSec(0);
        appendLog('Done (3.42s)! Servidor en línea en puerto 25565.');
        notify('Servidor iniciado correctamente');
      }, 1200);
    } else if (action === 'restart') {
      setPowerState('restarting');
      appendLog('Reiniciando servidor... guardando chunks y perfiles.', 'WARN');
      setTimeout(() => {
        setPowerState('online');
        setUptimeSec(0);
        appendLog('Reinicio completado. TPS estable en 20.0.');
        notify('Servidor reiniciado');
      }, 1500);
    } else if (action === 'stop') {
      setPowerState('stopping');
      appendLog('Deteniendo servidor ordenadamente (/stop)...', 'WARN');
      setTimeout(() => {
        setPowerState('offline');
        appendLog('Servidor detenido. Todos los mundos guardados.');
        notify('Servidor detenido');
      }, 1000);
    } else {
      setPowerState('offline');
      appendLog('SIGKILL enviado al proceso JVM (Forzar Parada).', 'ERROR');
      notify('Proceso terminado forzosamente');
    }
  };

  const handleTogglePlugin = (id: string) => {
    setPlugins((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const next = !p.active;
        appendLog(`Plugin ${p.name} (${p.version}) ${next ? 'activado' : 'desactivado'}.`);
        notify(`${p.name}: ${next ? 'Activo' : 'Inactivo'}`);
        return { ...p, active: next };
      }),
    );
  };

  const handleUpdatePlugin = (id: string) => {
    setPlugins((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const nextVer = p.latestVersion || p.version;
        appendLog(`Plugin ${p.name} actualizado a ${nextVer}.`);
        notify(`${p.name} actualizado a ${nextVer}`);
        return { ...p, version: nextVer, hasUpdate: false };
      }),
    );
  };

  const handleInstallPlugin = (plugin: PluginItem) => {
    setPlugins((prev) => [plugin, ...prev]);
    appendLog(`Instalado nuevo plugin: ${plugin.name} (${plugin.version}) en /plugins/.`);
    notify(`${plugin.name} instalado`);
  };

  const handleSendCommand = (cmd: string) => {
    appendLog(`> ${cmd}`, 'CMD');
    if (apiConnected) {
      fetch('/api/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: cmd }),
      })
        .then(() => notify(`Comando enviado al servidor real: ${cmd}`))
        .catch(() => notify('Error enviando comando a Crafty'));
      return;
    }
    const lower = cmd.toLowerCase();
    if (lower === 'tps' || lower === 'spark tps') {
      appendLog('TPS from last 5s, 1m, 5m: *20.0, *20.0, *20.0 | MSPT: 14.2ms');
    } else if (lower === 'list') {
      appendLog(`There are 14 of a max of 50 players online: ${players.map((p) => p.name).join(', ')}`);
    } else if (lower.startsWith('weather')) {
      appendLog(`Clima actualizado: ${cmd}`);
    } else if (lower.startsWith('save-all')) {
      appendLog('Saved the game (Overworld, Nether, The End).');
    } else {
      appendLog(`Comando ejecutado: /${cmd}`);
    }
  };

  const handleModeratePlayer = (player: PlayerItem, action: 'Kick' | 'Ban' | 'OP' | 'Inv') => {
    if (action === 'Kick') {
      handleSendCommand(`kick ${player.name} Expulsado desde Crafty Studio OS`);
      setPlayers((prev) => prev.filter((p) => p.id !== player.id));
    } else if (action === 'Ban') {
      handleSendCommand(`ban ${player.name} Baneado desde Crafty Studio OS`);
      setPlayers((prev) => prev.filter((p) => p.id !== player.id));
    } else if (action === 'OP') {
      handleSendCommand(`${player.isOp ? 'deop' : 'op'} ${player.name}`);
      setPlayers((prev) =>
        prev.map((p) => (p.id === player.id ? { ...p, isOp: !p.isOp } : p)),
      );
    } else {
      setActiveNav('players');
      notify(`Abriendo inspector de ${player.name} (en juego: /invsee ${player.name})`);
    }
  };

  const handleDuplicateFile = (file: FileEntry) => {
    const copy: FileEntry = {
      ...file,
      id: `f-${Date.now()}`,
      name: file.isDir ? `${file.name.replace(/\/$/, '')}_copy/` : `${file.name}.bak`,
      modified: 'Justo ahora',
    };
    setFiles((prev) => [copy, ...prev]);
    notify(`Duplicado: ${copy.name}`);
  };

  const handleDeleteFile = (id: string) => {
    const target = files.find((f) => f.id === id);
    setFiles((prev) => prev.filter((f) => f.id !== id));
    if (target) {
      appendLog(`Archivo eliminado: ${target.name}`, 'WARN');
      notify(`Eliminado: ${target.name}`);
    }
  };

  const statusBadge =
    powerState === 'online'
      ? { text: `En línea (${formatUptime(uptimeSec)})`, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' }
      : powerState === 'offline'
        ? { text: 'Detenido', cls: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' }
        : { text: powerState === 'restarting' ? 'Reiniciando...' : powerState === 'starting' ? 'Iniciando...' : 'Deteniendo...', cls: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500 animate-pulse' };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-slate-900">
      <Sidebar
        activeNav={activeNav}
        onSelectNav={setActiveNav}
        selectedInstance={selectedInstance}
        onSelectInstance={(inst) => {
          setSelectedInstance(inst);
          notify(`Instancia cambiada a ${inst.label}`);
        }}
        pluginCount={plugins.length}
        onlinePlayersCount={players.length}
        backupCount={backupCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* TOPBAR */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs lg:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
              aria-label="Abrir menú"
            >
              <Menu className="h-4 w-4" />
            </button>
            <nav className="flex items-center gap-1.5 text-xs text-slate-500 truncate">
              <span className="font-mono hidden sm:inline">crafty-node-01</span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <span className="hidden md:inline">instancias</span>
              <span className="hidden md:inline text-slate-300">/</span>
              <span className="font-mono text-slate-600">{selectedInstance.id}</span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-900 truncate">Administración Completa</span>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                ref={searchInputRef}
                placeholder="Buscar archivos, comandos, plugins... (Ctrl+K)"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-8 pr-3 text-xs text-slate-700 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              onClick={() => notify('Sin alertas críticas pendientes')}
              className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notificaciones"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
            </button>

            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-xs font-bold text-white shadow-xs">
              HA
            </div>
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-4 lg:p-5 space-y-4 max-w-[1680px] w-full mx-auto">
          {/* INSTANCE HEADER & POWER CONTROLS */}
          <section className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Left: Title + Status Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  {selectedInstance.title}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-semibold ${statusBadge.cls}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dot}`} />
                  {statusBadge.text}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-slate-600 font-mono">
                  {selectedInstance.engine}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-slate-600">
                  {selectedInstance.java}
                </span>
                <span className="rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-[11.5px] font-medium text-slate-600 font-mono">
                  Mundo: {selectedInstance.world}
                </span>
              </div>

              {/* Right: Power Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handlePower('start')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#10B981] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-emerald-600"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Iniciar
                </button>
                <button
                  onClick={() => handlePower('restart')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-600"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  Reiniciar
                </button>
                <button
                  onClick={() => handlePower('stop')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#EF4444] px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-red-600"
                >
                  <Square className="h-3.5 w-3.5 fill-current" />
                  Detener
                </button>
                <button
                  onClick={() => handlePower('kill')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-800 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-red-900"
                >
                  <OctagonX className="h-3.5 w-3.5" />
                  Forzar Parada
                </button>
              </div>
            </div>

            {/* Interactive Metadata Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 shadow-2xs">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="font-mono text-[11.5px] font-medium text-slate-800">
                    {selectedInstance.ip}
                  </span>
                  <button
                    onClick={handleCopyIp}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
                  >
                    {ipCopied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-600" />
                        <span className="text-emerald-700">Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copiar IP
                      </>
                    )}
                  </button>
                </div>

                <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11.5px] font-semibold text-slate-700">
                  <Zap className="h-3.5 w-3.5 text-emerald-500" />
                  {selectedInstance.ping} ms
                </div>

                <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11.5px] text-slate-600">
                  <FolderKey className="h-3.5 w-3.5 text-slate-400" />
                  SFTP: {selectedInstance.sftp}
                </div>

                <div className="relative inline-flex items-center">
                  <Globe className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-slate-400" />
                  <select
                    value={selectedWorld}
                    onChange={(e) => {
                      setSelectedWorld(e.target.value);
                      notify(`Mundo activo: ${e.target.value}`);
                    }}
                    className="appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-7 text-[11.5px] font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                  >
                    <option>Mundo Principal (Overworld)</option>
                    <option>Nether (world_nether)</option>
                    <option>The End (world_the_end)</option>
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-slate-400" />
                </div>
              </div>

              <div className="flex items-center gap-2 relative">
                <button
                  onClick={() => setJvmModalOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 shadow-2xs hover:bg-slate-50"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-500" />
                  Selector Java / JVM Flags
                </button>
                <button
                  onClick={() => setQuickActionsOpen((o) => !o)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11.5px] font-medium text-slate-700 shadow-2xs hover:bg-slate-50"
                >
                  Acciones rápidas...
                </button>

                {quickActionsOpen && (
                  <div className="absolute right-0 top-full z-30 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl text-xs">
                    {[
                      { label: 'Guardar mundos (/save-all)', cmd: 'save-all' },
                      { label: 'Despejar clima (/weather clear)', cmd: 'weather clear' },
                      { label: 'Medir TPS (/spark tps)', cmd: 'spark tps' },
                    ].map((a) => (
                      <button
                        key={a.cmd}
                        onClick={() => {
                          handleSendCommand(a.cmd);
                          setQuickActionsOpen(false);
                        }}
                        className="flex w-full rounded-lg px-2.5 py-1.5 text-left text-slate-700 hover:bg-slate-100"
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 5 TELEMETRY CARDS */}
          <TelemetryRow powerState={powerState} onlinePlayers={players.length} live={liveTelemetry} />

          {/* DYNAMIC VIEW BASED ON SIDEBAR SELECTION */}
          {activeNav === 'dashboard' && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-start">
              {/* Left Column: Quick Control + Players + Files */}
              <div className="space-y-4 xl:col-span-7">
                <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <h2 className="text-[15px] font-bold text-slate-900">Control Rápido en Vivo</h2>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Sin apagar servidor
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: '⚡ Medir TPS (Spark)', cmd: 'spark tps' },
                      { label: '👥 Actualizar Jugadores (/list)', cmd: 'list' },
                      { label: '🛡️ Estado ServerCore', cmd: 'servercore status' },
                      { label: '🌈 Quitar Lluvia', cmd: 'weather clear' },
                      { label: '☀️ Hacer de Día', cmd: 'time set day' },
                      { label: '💾 Guardar Mundo', cmd: 'save-all' },
                    ].map((b) => (
                      <button
                        key={b.cmd}
                        onClick={() => handleSendCommand(b.cmd)}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700"
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                </section>

                <FileExplorer
                  files={files}
                  onDuplicate={handleDuplicateFile}
                  onDelete={handleDeleteFile}
                  onAction={(msg) => {
                    appendLog(msg);
                    notify(msg);
                  }}
                />
              </div>

              {/* Right Column: Live Console, Worlds, Players, Backups */}
              <div className="xl:col-span-5">
                <RightPanels
                  logs={logs}
                  onSendCommand={handleSendCommand}
                  players={players}
                  onModeratePlayer={handleModeratePlayer}
                  onNotify={notify}
                  onLogAction={appendLog}
                  backupCount={backupCount}
                  onBackupCreated={() => setBackupCount((c) => c + 1)}
                />
              </div>
            </div>
          )}

          {activeNav === 'chunky' && (
            <ChunkyPanel
              logs={logs}
              onSendCommand={handleSendCommand}
              onNotify={notify}
            />
          )}

          {activeNav === 'mods' && (
            <ModsPanel
              plugins={plugins}
              onTogglePlugin={handleTogglePlugin}
              onUpdatePlugin={handleUpdatePlugin}
              onInstallPlugin={handleInstallPlugin}
              onLogAction={appendLog}
              onNotify={notify}
            />
          )}

          {activeNav === 'files' && (
            <FileExplorer
              files={files}
              onDuplicate={handleDuplicateFile}
              onDelete={handleDeleteFile}
              onAction={(msg) => {
                appendLog(msg);
                notify(msg);
              }}
            />
          )}

          {activeNav === 'players' && (
            <PlayersInspector
              onlineNames={players.map((p) => p.name)}
              onSendCommand={handleSendCommand}
              onNotify={notify}
            />
          )}

          {activeNav === 'give' && (
            <GiveItemsPanel
              onSendCommand={handleSendCommand}
              onNotify={notify}
            />
          )}

          {(activeNav === 'console' || activeNav === 'backups') && (
            <div className="max-w-4xl">
              <RightPanels
                logs={logs}
                onSendCommand={handleSendCommand}
                players={players}
                onModeratePlayer={handleModeratePlayer}
                onNotify={notify}
                onLogAction={appendLog}
                backupCount={backupCount}
                onBackupCreated={() => setBackupCount((c) => c + 1)}
              />
            </div>
          )}

          {(activeNav === 'metrics' || activeNav === 'history' || activeNav === 'properties' || activeNav === 'engine' || activeNav === 'worlds' || activeNav === 'sftp' || activeNav === 'database' || activeNav === 'network') && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-12 items-start">
              <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm xl:col-span-7 space-y-3">
                <h2 className="text-[15px] font-bold text-slate-900">
                  Diagnóstico, Motor y Configuración ({selectedInstance.engine})
                </h2>
                <p className="text-xs text-slate-500">
                  Ejecuta diagnósticos de Spark y ServerCore en vivo o ajusta parámetros sin reiniciar el servidor.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button onClick={() => handleSendCommand('spark tps')} className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                    Medir TPS (Spark)
                  </button>
                  <button onClick={() => handleSendCommand('spark health --memory')} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    Salud + RAM (Spark)
                  </button>
                  <button onClick={() => handleSendCommand('spark profiler start --timeout 30')} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    Perfilador 30s
                  </button>
                  <button onClick={() => handleSendCommand('servercore reload')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">
                    Recargar ServerCore en vivo
                  </button>
                  <button onClick={() => setJvmModalOpen(true)} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    Ver JVM Flags
                  </button>
                </div>
              </section>
              <div className="xl:col-span-5">
                <RightPanels
                  logs={logs}
                  onSendCommand={handleSendCommand}
                  players={players}
                  onModeratePlayer={handleModeratePlayer}
                  onNotify={notify}
                  onLogAction={appendLog}
                  backupCount={backupCount}
                  onBackupCreated={() => setBackupCount((c) => c + 1)}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* JVM FLAGS MODAL */}
      {jvmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Selector Java &amp; JVM Flags (Aikar&apos;s)</h3>
              <button onClick={() => setJvmModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Versión de Java</label>
                <select className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-xs">
                  <option>Java 21 (Eclipse Temurin 21.0.5)</option>
                  <option>Java 17 (OpenJDK 17.0.13)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Argumentos JVM</label>
                <textarea
                  defaultValue="-Xms12G -Xmx12G -XX:+UseG1GC -XX:+ParallelRefProcEnabled -XX:MaxGCPauseMillis=200 -XX:+UnlockExperimentalVMOptions -XX:+DisableExplicitGC -XX:+AlwaysPreTouch"
                  className="h-24 w-full rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] text-emerald-300"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setJvmModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium text-slate-600"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    appendLog('JVM Flags actualizados (se aplicarán en el próximo reinicio).');
                    notify('JVM Flags guardados');
                    setJvmModalOpen(false);
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-1.5 font-semibold text-white hover:bg-blue-700"
                >
                  Guardar Flags
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {toastMsg}
        </div>
      )}
    </div>
  );
}
