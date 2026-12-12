import React, { useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Settings,
  RefreshCw,
  FileText,
  Check,
  Upload,
  History,
  GitBranch,
  Download,
  X,
} from 'lucide-react';
import { CATALOG_PLUGINS, PluginItem } from '../data/mockData';

interface ModsPanelProps {
  plugins: PluginItem[];
  onTogglePlugin: (id: string) => void;
  onUpdatePlugin: (id: string) => void;
  onInstallPlugin: (plugin: PluginItem) => void;
  onLogAction: (msg: string, level?: 'INFO' | 'WARN') => void;
  onNotify: (msg: string) => void;
}

type ModTab = 'installed' | 'catalog' | 'updates' | 'upload' | 'history' | 'deps';

export const ModsPanel: React.FC<ModsPanelProps> = ({
  plugins,
  onTogglePlugin,
  onUpdatePlugin,
  onInstallPlugin,
  onLogAction,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<ModTab>('installed');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<string>('Todos');
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const [configPlugin, setConfigPlugin] = useState<PluginItem | null>(null);
  const [newModName, setNewModName] = useState('');
  const [newModAuthor, setNewModAuthor] = useState('');
  const [newModCategory, setNewModCategory] = useState<PluginItem['category']>('Herramientas');

  const activeCount = plugins.filter((p) => p.active).length;
  const inactiveCount = plugins.length - activeCount;
  const updatesCount = plugins.filter((p) => p.hasUpdate).length;

  const filteredPlugins = useMemo(() => {
    return plugins.filter((p) => {
      const matchesSearch =
        !search.trim() ||
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.author.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());

      if (!matchesSearch) return false;
      if (filter === 'Activos') return p.active;
      if (filter === 'Inactivos') return !p.active;
      if (filter === 'Rendimiento') return p.category === 'Rendimiento';
      if (filter === 'Herramientas') return p.category === 'Herramientas';
      return true;
    });
  }, [plugins, search, filter]);

  const tabs: { id: ModTab; label: string }[] = [
    { id: 'installed', label: `Instalados (${plugins.length})` },
    { id: 'catalog', label: 'Catálogo de Plugins' },
    { id: 'updates', label: `Actualizaciones (${updatesCount})` },
    { id: 'upload', label: 'Subir Archivo .jar' },
    { id: 'history', label: 'Historial de Cambios' },
    { id: 'deps', label: 'Dependencias' },
  ];

  const handleManualInstall = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newModName.trim()) return;
    const initials = newModName
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    const item: PluginItem = {
      id: `custom-${Date.now()}`,
      initials: initials || 'PL',
      iconBg: 'bg-blue-50 border-blue-200',
      iconText: 'text-blue-700',
      name: newModName.trim(),
      author: newModAuthor.trim() || 'Comunidad',
      version: 'v1.0.0',
      active: true,
      category: newModCategory,
      categoryStyle: 'bg-blue-50 text-blue-700 border-blue-200/70',
      compatible: '1.21.4',
      description: 'Plugin instalado manualmente desde Crafty Studio OS.',
    };
    onInstallPlugin(item);
    setNewModName('');
    setNewModAuthor('');
    setInstallModalOpen(false);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <h2 className="text-[15px] font-bold text-slate-900">Administración de Mods &amp; Plugins</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 font-mono">
          Paper 1.21.4 • API v2
        </span>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-5 overflow-x-auto border-b border-slate-200 text-[12.5px]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`whitespace-nowrap pb-2.5 font-medium transition border-b-2 -mb-[1px] ${
              activeTab === t.id
                ? 'border-blue-600 text-slate-900 font-semibold'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB: INSTALADOS */}
      {activeTab === 'installed' && (
        <div className="pt-3.5">
          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pb-4">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[180px] max-w-[230px]">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar mod o autor..."
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/80 py-1.5 pl-8 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { key: 'Todos', label: 'Todos' },
                  { key: 'Activos', label: `Activos (${activeCount})` },
                  { key: 'Inactivos', label: `Inactivos (${inactiveCount})` },
                  { key: 'Rendimiento', label: 'Rendimiento' },
                  { key: 'Herramientas', label: 'Herramientas' },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    onClick={() => setFilter(pill.key)}
                    className={`rounded-lg border px-2.5 py-1 text-[11.5px] font-medium transition ${
                      filter === pill.key
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={() => setInstallModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Instalar Mod / Plugin
            </button>
          </div>

          {/* 3-Column Plugin Grid */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {filteredPlugins.map((plugin) => (
              <div
                key={plugin.id}
                className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                  plugin.active
                    ? 'border-slate-200 bg-white hover:border-slate-300 shadow-xs'
                    : 'border-slate-200/80 bg-slate-50/60 opacity-90'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border text-xs font-bold font-mono ${plugin.iconBg} ${plugin.iconText}`}
                      >
                        {plugin.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-bold text-slate-900">
                          {plugin.name}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">{plugin.version}</div>
                      </div>
                    </div>

                    {/* Toggle Switch */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[11px] font-semibold ${
                          plugin.active ? 'text-emerald-600' : 'text-slate-400'
                        }`}
                      >
                        {plugin.active ? 'Activo' : 'Inactivo'}
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={plugin.active}
                        onClick={() => onTogglePlugin(plugin.id)}
                        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                          plugin.active ? 'bg-emerald-500' : 'bg-slate-300'
                        }`}
                      >
                        <span
                          className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${
                            plugin.active ? 'translate-x-4.5' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Category + Compatible */}
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${plugin.categoryStyle}`}
                    >
                      {plugin.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                      <Check className="h-3 w-3 text-emerald-500" />
                      Compatible {plugin.compatible}
                    </span>
                  </div>
                </div>

                {/* 3 Bottom Action Buttons */}
                <div className="mt-3.5 grid grid-cols-3 gap-1.5 border-t border-slate-100 pt-2.5">
                  <button
                    onClick={() => setConfigPlugin(plugin)}
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <Settings className="h-3 w-3 text-slate-400" />
                    Configurar
                  </button>
                  <button
                    onClick={() => onUpdatePlugin(plugin.id)}
                    className={`inline-flex items-center justify-center gap-1 rounded-md border px-1.5 py-1 text-[11px] font-medium transition ${
                      plugin.hasUpdate
                        ? 'border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className="h-3 w-3" />
                    Actualizar
                  </button>
                  <button
                    onClick={() => {
                      onLogAction(`[${plugin.name}] Log cargado: estado ${plugin.active ? 'ENABLED' : 'DISABLED'} (${plugin.version})`);
                      onNotify(`Log de ${plugin.name} enviado a la consola`);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-1 text-[11px] font-medium text-slate-700 transition hover:bg-slate-50"
                  >
                    <FileText className="h-3 w-3 text-slate-400" />
                    Ver Log
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredPlugins.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-200 py-8 text-center text-xs text-slate-500">
              No se encontraron plugins con ese filtro.
            </div>
          )}
        </div>
      )}

      {/* TAB: CATALOGO */}
      {activeTab === 'catalog' && (
        <div className="pt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {CATALOG_PLUGINS.map((c) => {
            const already = plugins.some((p) => p.id === c.id);
            return (
              <div key={c.id} className="rounded-xl border border-slate-200 p-3.5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2.5">
                    <div className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold font-mono ${c.iconBg} ${c.iconText}`}>
                      {c.initials}
                    </div>
                    <div>
                      <div className="text-[13px] font-bold text-slate-900">{c.name}</div>
                      <div className="text-[11px] text-slate-500">por {c.author} • {c.version}</div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs text-slate-600">{c.description}</p>
                </div>
                <button
                  disabled={already}
                  onClick={() => onInstallPlugin({ ...c, active: true })}
                  className={`mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition ${
                    already
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  <Download className="h-3.5 w-3.5" />
                  {already ? 'Ya instalado' : 'Instalar ahora'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB: ACTUALIZACIONES */}
      {activeTab === 'updates' && (
        <div className="pt-4 space-y-2.5">
          {plugins.filter((p) => p.hasUpdate).length === 0 ? (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-800">
              ✓ Todos tus plugins están en su última versión compatible con Paper 1.21.4.
            </div>
          ) : (
            plugins
              .filter((p) => p.hasUpdate)
              .map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{p.name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      {p.version} → <span className="text-emerald-600 font-semibold">{p.latestVersion}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => onUpdatePlugin(p.id)}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                  >
                    Actualizar
                  </button>
                </div>
              ))
          )}
        </div>
      )}

      {/* TAB: SUBIR JAR */}
      {activeTab === 'upload' && (
        <div className="pt-4">
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 p-8 text-center">
            <Upload className="h-7 w-7 text-blue-600 mb-2" />
            <div className="text-xs font-semibold text-slate-800">
              Arrastra tu archivo <span className="font-mono">.jar</span> aquí o haz clic para subir
            </div>
            <p className="mt-1 text-[11px] text-slate-500">
              Se colocará automáticamente en <span className="font-mono">/plugins/</span> con permisos <span className="font-mono">chmod 644</span>
            </p>
            <button
              onClick={() => setInstallModalOpen(true)}
              className="mt-3 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Simular subida de .jar
            </button>
          </div>
        </div>
      )}

      {/* TAB: HISTORIAL */}
      {activeTab === 'history' && (
        <div className="pt-4 space-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5">
            <History className="h-4 w-4 text-blue-600 shrink-0" />
            <span><strong>Spark Profiler</strong> actualizado a <span className="font-mono">v1.10.109</span> — Hace 3 horas</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 p-2.5">
            <History className="h-4 w-4 text-amber-500 shrink-0" />
            <span><strong>BlueMap 3D</strong> desactivado para optimizar CPU — Ayer 22:15</span>
          </div>
        </div>
      )}

      {/* TAB: DEPENDENCIAS */}
      {activeTab === 'deps' && (
        <div className="pt-4 space-y-2 text-xs">
          {plugins.map((p) => (
            <div key={p.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-2.5">
              <span className="font-semibold text-slate-800 flex items-center gap-2">
                <GitBranch className="h-3.5 w-3.5 text-slate-400" />
                {p.name}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {(p.dependencies || ['Paper API 1.21+']).join(', ')}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* MODAL: INSTALAR MOD / PLUGIN */}
      {installModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">Instalar Nuevo Mod / Plugin</h3>
              <button onClick={() => setInstallModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleManualInstall} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nombre del Plugin / Mod</label>
                <input
                  required
                  value={newModName}
                  onChange={(e) => setNewModName(e.target.value)}
                  placeholder="Ej: EssentialsX, ViaVersion..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Autor</label>
                  <input
                    value={newModAuthor}
                    onChange={(e) => setNewModAuthor(e.target.value)}
                    placeholder="Ej: lucko"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Categoría</label>
                  <select
                    value={newModCategory}
                    onChange={(e) => setNewModCategory(e.target.value as PluginItem['category'])}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                  >
                    <option value="Rendimiento">Rendimiento</option>
                    <option value="Herramientas">Herramientas</option>
                    <option value="Permisos">Permisos</option>
                    <option value="Seguridad">Seguridad</option>
                    <option value="Generación">Generación</option>
                    <option value="Mapa 3D">Mapa 3D</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setInstallModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  Instalar en /plugins/
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: CONFIGURAR PLUGIN */}
      {configPlugin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">
                Configurar {configPlugin.name} ({configPlugin.version})
              </h3>
              <button onClick={() => setConfigPlugin(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500">{configPlugin.description}</p>
            <textarea
              defaultValue={`# plugins/${configPlugin.id}/config.yml\nenabled: ${configPlugin.active}\nasync-processing: true\nmetrics: true\n`}
              className="mt-3 h-32 w-full rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-emerald-300 focus:outline-none"
            />
            <div className="mt-3 flex justify-end gap-2">
              <button
                onClick={() => setConfigPlugin(null)}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600"
              >
                Cerrar
              </button>
              <button
                onClick={() => {
                  onLogAction(`Configuración de ${configPlugin.name} guardada y recargada.`);
                  onNotify(`Configuración de ${configPlugin.name} guardada`);
                  setConfigPlugin(null);
                }}
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Guardar cambios
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
