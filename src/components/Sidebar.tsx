import React from 'react';
import {
  LayoutDashboard,
  Terminal,
  Activity,
  BarChart3,
  FolderOpen,
  Puzzle,
  Users,
  Archive,
  Clock,
  Database,
  Network,
  FileCog,
  Sliders,
  Globe,
  KeyRound,
  ShieldCheck,
  ScrollText,
  ChevronDown,
  X,
} from 'lucide-react';
import { INSTANCES, InstanceOption } from '../data/mockData';

interface SidebarProps {
  activeNav: string;
  onSelectNav: (id: string) => void;
  selectedInstance: InstanceOption;
  onSelectInstance: (inst: InstanceOption) => void;
  pluginCount: number;
  onlinePlayersCount: number;
  backupCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  onSelectNav,
  selectedInstance,
  onSelectInstance,
  pluginCount,
  onlinePlayersCount,
  backupCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false);

  const navGroups: {
    label: string;
    items: {
      id: string;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      dot?: boolean;
      tag?: string;
      badge?: string;
    }[];
  }[] = [
    {
      label: 'PANEL PRINCIPAL',
      items: [
        { id: 'dashboard', label: 'Panel de Control', icon: LayoutDashboard },
        { id: 'console', label: 'Consola en Vivo', icon: Terminal, dot: true },
        { id: 'metrics', label: 'Rendimiento y Métricas', icon: Activity, tag: 'nuevo' },
        { id: 'history', label: 'Estadísticas Históricas', icon: BarChart3 },
      ],
    },
    {
      label: 'ADMINISTRACIÓN',
      items: [
        { id: 'files', label: 'Administrador de Archivos', icon: FolderOpen },
        { id: 'mods', label: 'Mods & Plugins', icon: Puzzle, badge: String(pluginCount) },
        { id: 'players', label: 'Jugadores en Línea', icon: Users, badge: `${onlinePlayersCount}/10` },
        { id: 'chunky', label: 'Chunky Pregen', icon: Globe, tag: 'mapa' },
        { id: 'backups', label: 'Copias de Seguridad / Backups', icon: Archive, badge: String(backupCount) },
        { id: 'schedules', label: 'Tareas Programadas', icon: Clock },
        { id: 'database', label: 'Base de Datos / MySQL', icon: Database },
        { id: 'network', label: 'Red & Puertos', icon: Network },
      ],
    },
    {
      label: 'SERVIDOR & CONFIGURACIÓN',
      items: [
        { id: 'properties', label: 'Configuración (.properties)', icon: FileCog },
        { id: 'engine', label: 'Configuración del Motor (Paper/Spigot)', icon: Sliders },
        { id: 'worlds', label: 'Editor de Mundos / Dimensiones', icon: Globe },
        { id: 'sftp', label: 'Acceso SFTP / SSH', icon: KeyRound },
        { id: 'permissions', label: 'Permisos y Roles (LuckPerms)', icon: ShieldCheck },
        { id: 'audit', label: 'Auditoría & Logs', icon: ScrollText },
      ],
    },
  ];

  const content = (
    <aside className="flex h-full w-[260px] flex-col bg-[#0F172A] text-slate-400 select-none border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500 font-bold text-white text-sm shadow-sm shadow-emerald-500/30">
            CS
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[14px] font-bold tracking-tight text-white">Crafty Studio</span>
              <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                OS
              </span>
            </div>
            <div className="text-[11px] text-slate-400">API v2 • Enlazado</div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          aria-label="Cerrar menú"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Instance Selector */}
      <div className="px-3 pb-3 relative">
        <button
          onClick={() => setDropdownOpen((o) => !o)}
          className="flex w-full items-center justify-between rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-2 text-left transition hover:border-slate-600"
        >
          <div className="min-w-0">
            <div className="truncate text-[12px] font-medium text-slate-100 font-mono">
              {selectedInstance.label}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              En línea
            </div>
          </div>
          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
        </button>

        {dropdownOpen && (
          <div className="absolute left-3 right-3 top-full z-30 mt-1 rounded-lg border border-slate-700 bg-slate-800 p-1 shadow-xl">
            {INSTANCES.map((inst) => (
              <button
                key={inst.id}
                onClick={() => {
                  onSelectInstance(inst);
                  setDropdownOpen(false);
                }}
                className={`flex w-full flex-col rounded-md px-2.5 py-2 text-left text-xs transition ${
                  inst.id === selectedInstance.id
                    ? 'bg-blue-600/20 text-white'
                    : 'text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                <span className="font-mono font-medium">{inst.label}</span>
                <span className="text-[10px] text-slate-400">{inst.engine} • {inst.java}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 pb-4 space-y-4">
        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-500">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onSelectNav(item.id);
                      onCloseMobile();
                    }}
                    className={`group flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition ${
                      isActive
                        ? 'bg-slate-800 text-white border-l-2 border-blue-500 pl-2'
                        : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.dot && <span className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />}
                    {item.tag && (
                      <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                        {item.tag}
                      </span>
                    )}
                    {item.badge && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold font-mono ${
                          isActive ? 'bg-slate-700 text-white' : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Admin Profile */}
      <div className="border-t border-slate-800 p-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white ring-2 ring-slate-700">
            HA
          </div>
          <div className="min-w-0">
            <div className="text-[10px] text-slate-500">Administrador:</div>
            <div className="truncate text-[12px] font-semibold text-slate-200">
              Hayber Adrián Garzón Torres
            </div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              En línea
            </div>
          </div>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">{content}</div>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onCloseMobile} />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
