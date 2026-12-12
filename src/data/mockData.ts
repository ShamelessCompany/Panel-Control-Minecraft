export type PowerState = 'online' | 'starting' | 'restarting' | 'stopping' | 'offline';

export interface PluginItem {
  id: string;
  initials: string;
  iconBg: string;
  iconText: string;
  name: string;
  author: string;
  version: string;
  latestVersion?: string;
  active: boolean;
  category: 'Rendimiento' | 'Permisos' | 'Seguridad' | 'Herramientas' | 'Generación' | 'Mapa 3D';
  categoryStyle: string;
  compatible: string;
  description: string;
  hasUpdate?: boolean;
  dependencies?: string[];
}

export interface FileEntry {
  id: string;
  name: string;
  isDir: boolean;
  size: string;
  permissions: string;
  modified: string;
}

export interface ConsoleLine {
  id: string;
  time: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'CMD';
  message: string;
}

export interface PlayerItem {
  id: string;
  name: string;
  ping: number;
  coords: string;
  avatarColors: [string, string, string];
  isOp?: boolean;
}

export interface InstanceOption {
  id: string;
  label: string;
  title: string;
  engine: string;
  java: string;
  world: string;
  ip: string;
  sftp: string;
  ping: number;
}

export const INSTANCES: InstanceOption[] = [
  {
    id: 'srv-94f2a',
    label: 'srv-94f2a (Survival Paper)',
    title: 'Survival Paper 1.21.4',
    engine: 'PaperMC #184',
    java: 'Java 21 (Temurin)',
    world: 'srv-94f2a_world',
    ip: 'play.obsidian-craft.net:25565',
    sftp: 'srv-94f2a.crafty.io:2222',
    ping: 16,
  },
  {
    id: 'srv-270c4',
    label: 'srv-270c4 (Otherworld Forge)',
    title: 'Otherworld D&D 1.20.1',
    engine: 'Forge 47.4.20',
    java: 'Java 17 (OpenJDK)',
    world: 'otherworld_main',
    ip: 'otherworld.obsidian-craft.net:25566',
    sftp: 'srv-270c4.crafty.io:2222',
    ping: 24,
  },
];

export const INITIAL_PLUGINS: PluginItem[] = [
  {
    id: 'spark',
    initials: 'SP',
    iconBg: 'bg-amber-50 border-amber-200',
    iconText: 'text-amber-700',
    name: 'Spark Profiler',
    author: 'lucko',
    version: 'v1.10.109',
    active: true,
    category: 'Rendimiento',
    categoryStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200/70',
    compatible: '1.21.4',
    description: 'Perfilador de CPU, memoria, TPS y MSPT en tiempo real.',
    dependencies: ['Paper API 1.21+'],
  },
  {
    id: 'luckperms',
    initials: 'LU',
    iconBg: 'bg-emerald-50 border-emerald-200',
    iconText: 'text-emerald-700',
    name: 'LuckPerms',
    author: 'Luck',
    version: 'v5.4.145',
    latestVersion: 'v5.4.150',
    active: true,
    category: 'Permisos',
    categoryStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    compatible: '1.21.4',
    description: 'Sistema avanzado de permisos, rangos y grupos con editor web.',
    hasUpdate: true,
    dependencies: ['Vault (opcional)'],
  },
  {
    id: 'coreprotect',
    initials: 'CO',
    iconBg: 'bg-rose-50 border-rose-200',
    iconText: 'text-rose-700',
    name: 'CoreProtect',
    author: 'Intelli',
    version: 'v22.4',
    active: true,
    category: 'Seguridad',
    categoryStyle: 'bg-rose-50 text-rose-700 border-rose-200/70',
    compatible: '1.21.4',
    description: 'Registro de bloques, anti-griefing y rollback instantáneo.',
    dependencies: ['MySQL / SQLite'],
  },
  {
    id: 'worldedit',
    initials: 'WO',
    iconBg: 'bg-violet-50 border-violet-200',
    iconText: 'text-violet-700',
    name: 'WorldEdit',
    author: 'EngineHub',
    version: 'v7.3.8',
    latestVersion: 'v7.3.9',
    active: true,
    category: 'Herramientas',
    categoryStyle: 'bg-amber-50 text-amber-700 border-amber-200/70',
    compatible: '1.21.4',
    description: 'Edición masiva de terreno, esquemáticas y brochas de construcción.',
    hasUpdate: true,
    dependencies: ['Paper API 1.21+'],
  },
  {
    id: 'chunky',
    initials: 'CH',
    iconBg: 'bg-sky-50 border-sky-200',
    iconText: 'text-sky-700',
    name: 'Chunky Pregen',
    author: 'pop4959',
    version: 'v1.4.23',
    active: true,
    category: 'Generación',
    categoryStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    compatible: '1.21.4',
    description: 'Pre-generación rápida de chunks para eliminar tirones al explorar.',
    dependencies: ['Ninguna'],
  },
  {
    id: 'bluemap',
    initials: 'BL',
    iconBg: 'bg-blue-50 border-blue-200',
    iconText: 'text-blue-700',
    name: 'BlueMap 3D',
    author: 'BlueColored',
    version: 'v5.4',
    active: false,
    category: 'Mapa 3D',
    categoryStyle: 'bg-sky-50 text-sky-700 border-sky-200/70',
    compatible: '1.21.4',
    description: 'Renderizador web 3D interactivo de todos los mundos.',
    dependencies: ['Puerto web 8100'],
  },
];

export const CATALOG_PLUGINS: Omit<PluginItem, 'active'>[] = [
  {
    id: 'essentialsx',
    initials: 'EX',
    iconBg: 'bg-blue-50 border-blue-200',
    iconText: 'text-blue-700',
    name: 'EssentialsX',
    author: 'EssentialsX Team',
    version: 'v2.21.0',
    category: 'Herramientas',
    categoryStyle: 'bg-amber-50 text-amber-700 border-amber-200/70',
    compatible: '1.21.4',
    description: 'Comandos esenciales: /tpa, /home, /warp, economía y kits.',
  },
  {
    id: 'vault',
    initials: 'VA',
    iconBg: 'bg-emerald-50 border-emerald-200',
    iconText: 'text-emerald-700',
    name: 'Vault',
    author: 'MilkBowl',
    version: 'v1.7.3',
    category: 'Permisos',
    categoryStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    compatible: '1.21.4',
    description: 'Puente estándar de permisos, chat y economía para plugins.',
  },
  {
    id: 'simplevoice',
    initials: 'SV',
    iconBg: 'bg-indigo-50 border-indigo-200',
    iconText: 'text-indigo-700',
    name: 'Simple Voice Chat',
    author: 'henkelmax',
    version: 'v2.5.26',
    category: 'Herramientas',
    categoryStyle: 'bg-amber-50 text-amber-700 border-amber-200/70',
    compatible: '1.21.4',
    description: 'Chat de voz por proximidad con soporte UDP nativo.',
  },
];

export const INITIAL_FILES: FileEntry[] = [
  { id: 'f1', name: 'plugins/', isDir: true, size: '4.3 KB', permissions: 'chmod 644', modified: '15 de marzo 2025' },
  { id: 'f2', name: 'world/', isDir: true, size: '5.3 KB', permissions: 'chmod 644', modified: '25 de enero 2025' },
  { id: 'f3', name: 'world_nether/', isDir: true, size: '4.3 KB', permissions: 'chmod 755', modified: '23 de agosto 2025' },
  { id: 'f4', name: 'world_the_end/', isDir: true, size: '1.8 KB', permissions: 'chmod 755', modified: '18 de marzo 2025' },
  { id: 'f5', name: 'server.properties', isDir: false, size: '1.4 KB', permissions: 'chmod 644', modified: 'Hace 12 min' },
  { id: 'f6', name: 'paper-world-defaults.yml', isDir: false, size: '18.2 KB', permissions: 'chmod 644', modified: 'Hace 2 horas' },
];

export const INITIAL_LOGS: ConsoleLine[] = [
  { id: 'l1', time: '13:24:10', level: 'INFO', message: 'Player Alex joined the game' },
  { id: 'l2', time: '13:24:22', level: 'INFO', message: 'SurvivalPaper TPS: 20.0 | RAM: 6.2GB' },
  { id: 'l3', time: '13:25:01', level: 'WARN', message: 'Chunky pregen task completed' },
  { id: 'l4', time: '13:26:15', level: 'ERROR', message: 'Failed to reach auth server (retrying)...' },
];

export const INITIAL_PLAYERS: PlayerItem[] = [
  { id: 'p1', name: 'Alex', ping: 14, coords: 'X: -120 Z: 432', avatarColors: ['#f3c39b', '#3b82f6', '#d97706'], isOp: true },
  { id: 'p2', name: 'CraftyGuy', ping: 22, coords: 'X: -120 Z: 432', avatarColors: ['#d6a17a', '#10b981', '#475569'] },
  { id: 'p3', name: 'EnderPro', ping: 18, coords: 'X: -120 Z: 432', avatarColors: ['#1e1b4b', '#a855f7', '#0f172a'] },
  { id: 'p4', name: 'BlockMiner...', ping: 18, coords: 'X: -120 Z: 432', avatarColors: ['#fde68a', '#ef4444', '#78350f'] },
];
