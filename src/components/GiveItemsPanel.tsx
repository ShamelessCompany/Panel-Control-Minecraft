import React, { useEffect, useMemo, useState } from 'react';
import { Gift, Sparkles, Search, RefreshCw, Send, Trash2, ShieldCheck, Package } from 'lucide-react';
import { ServerPlayer } from './PlayersInspector';
import modItemsRaw from '../data/modItems.json';

interface CatalogItem {
  id: string;
  name: string;
  mod: string;
  icon: boolean;
  nbt?: string;
}

interface GiveItemsPanelProps {
  onSendCommand: (cmd: string) => void;
  onNotify: (msg: string) => void;
}

const POPULAR_ITEMS: CatalogItem[] = [
  { id: 'minecraft:elytra', name: 'Elytras', mod: 'minecraft', icon: false },
  { id: 'minecraft:potion', name: 'Poción Visión Nocturna (1h)', mod: 'minecraft', icon: false, nbt: '{CustomPotionEffects:[{Id:16b,Amplifier:0b,Duration:72000}],CustomPotionColor:2039713}' },
  { id: 'origins:orb_of_origin', name: 'Orb of Origin', mod: 'origins', icon: true },
  { id: 'minecraft:totem_of_undying', name: 'Totem de Inmortalidad', mod: 'minecraft', icon: false },
  { id: 'minecraft:enchanted_golden_apple', name: 'Manzana Dorada Encantada', mod: 'minecraft', icon: false },
  { id: 'iceandfire:dragonsteel_lightning_axe', name: 'Hacha Dragón Rayo (Efi 200)', mod: 'iceandfire', icon: true, nbt: '{Unbreakable:1b,Enchantments:[{id:"minecraft:efficiency",lvl:200s}]}' },
  { id: 'iceandfire:dragonsteel_lightning_pickaxe', name: 'Pico Dragón Rayo (Efi 200)', mod: 'iceandfire', icon: true, nbt: '{Unbreakable:1b,Enchantments:[{id:"minecraft:efficiency",lvl:200s}]}' },
  { id: 'iceandfire:dragonsteel_lightning_shovel', name: 'Pala Dragón Rayo (Irrompible)', mod: 'iceandfire', icon: true, nbt: '{Unbreakable:1b}' },
  { id: 'soulsweapons:comet_spear', name: 'Lanza de Cometa (Irrompible)', mod: 'soulsweapons', icon: true, nbt: '{Unbreakable:1b}' },
  { id: 'numismatics:sprocket', name: 'Moneda Sprocket', mod: 'numismatics', icon: true },
  { id: 'numismatics:cog', name: 'Moneda Cog', mod: 'numismatics', icon: true },
  { id: 'numismatics:sun', name: 'Moneda Sun', mod: 'numismatics', icon: true },
  { id: 'minecraft:netherite_ingot', name: 'Lingote de Netherite', mod: 'minecraft', icon: false },
  { id: 'minecraft:diamond', name: 'Diamante', mod: 'minecraft', icon: false },
  { id: 'minecraft:nether_star', name: 'Estrella del Nether', mod: 'minecraft', icon: false },
  { id: 'minecraft:lily_of_the_valley', name: 'Convalaria', mod: 'minecraft', icon: false },
  { id: 'minecraft:blue_orchid', name: 'Orquídea Azul', mod: 'minecraft', icon: false },
  { id: 'minecraft:mangrove_propagule', name: 'Propágulo de Mangle', mod: 'minecraft', icon: false },
];

const ALL_ITEMS = modItemsRaw as CatalogItem[];

const MOD_LABELS: Record<string, string> = {
  popular: '⭐ Populares',
  all: 'Todos',
  create: 'Create',
  iceandfire: 'Ice & Fire',
  irons_spellbooks: "Iron's Spells",
  cataclysm: 'Cataclysm',
  simplyswords: 'Simply Swords',
  relics: 'Relics',
  ars_nouveau: 'Ars Nouveau',
  numismatics: 'Numismatics',
  endrem: 'End Remastered',
  knightquest: 'Knight Quest',
  stalwart_dungeons: 'Stalwart Dungeons',
  minecolonies: 'MineColonies',
  aether: 'The Aether',
  origins: 'Origins',
  soulsweapons: 'Soulslike',
  apotheosis: 'Apotheosis',
  waystones: 'Waystones',
  sophisticatedbackpacks: 'Backpacks',
};

const ItemSprite: React.FC<{ item: CatalogItem }> = ({ item }) => {
  const [failed, setFailed] = useState(false);
  const short = item.id.includes(':') ? item.id.split(':')[1] : item.id;
  const src = item.icon
    ? `/item-icons/${item.mod}/${short}.png`
    : item.mod === 'minecraft'
      ? `https://minecraft-api.vercel.app/images/items/${short}.png`
      : '';

  if (!src || failed) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800/80 text-[11px] font-bold uppercase text-sky-300">
        {short.slice(0, 2)}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={item.name}
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ imageRendering: 'pixelated' }}
      className="h-10 w-10 shrink-0 rounded-lg border border-slate-700/70 bg-slate-900/60 object-contain p-1"
    />
  );
};

export const GiveItemsPanel: React.FC<GiveItemsPanelProps> = ({ onSendCommand, onNotify }) => {
  const [players, setPlayers] = useState<ServerPlayer[]>([]);
  const [target, setTarget] = useState('Tayganador');
  const [count, setCount] = useState(1);
  const [unbreakable, setUnbreakable] = useState(false);
  const [effLevel, setEffLevel] = useState(0);

  const [selectedMod, setSelectedMod] = useState<string>('popular');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(60);

  const [customId, setCustomId] = useState('minecraft:diamond');
  const [xpAmount, setXpAmount] = useState(10);

  const loadPlayers = async () => {
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data?.ok && Array.isArray(data.players) && data.players.length > 0) {
        setPlayers(data.players);
        if (!data.players.some((p: ServerPlayer) => p.name === target)) {
          setTarget(data.players[0].name);
        }
      }
    } catch {}
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const availableMods = useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of ALL_ITEMS) {
      counts.set(it.mod, (counts.get(it.mod) || 0) + 1);
    }
    return ['popular', 'all', ...Array.from(counts.keys()).filter((m) => (counts.get(m) || 0) >= 4).sort()];
  }, []);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const base =
      selectedMod === 'popular' && !q
        ? POPULAR_ITEMS
        : selectedMod === 'all' || q
          ? [...POPULAR_ITEMS, ...ALL_ITEMS]
          : ALL_ITEMS.filter((i) => i.mod === selectedMod);

    if (!q) return base;
    const seen = new Set<string>();
    return base.filter((i) => {
      if (seen.has(i.id)) return false;
      const hit =
        i.name.toLowerCase().includes(q) ||
        i.id.toLowerCase().includes(q) ||
        i.mod.toLowerCase().includes(q);
      if (hit) seen.add(i.id);
      return hit;
    });
  }, [selectedMod, search]);

  const giveItem = (item: { id: string; name: string; nbt?: string }) => {
    let nbt = item.nbt || '';
    if (!nbt && (unbreakable || effLevel > 0)) {
      const parts: string[] = [];
      if (unbreakable) parts.push('Unbreakable:1b');
      if (effLevel > 0) parts.push(`Enchantments:[{id:"minecraft:efficiency",lvl:${effLevel}s}]`);
      nbt = `{${parts.join(',')}}`;
    }
    const qty = Math.max(1, Math.min(64, count));
    onSendCommand(`give ${target} ${item.id}${nbt} ${qty}`);
    onNotify(`Entregado ${item.name} x${qty} a ${target}`);
  };

  return (
    <div className="space-y-4">
      {/* Top Bar: Target Player + Quantity + XP + Gamemode */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-12 items-end">
          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
              Jugador Destino
            </label>
            <div className="flex gap-1.5">
              <select
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-900"
              >
                {players.map((p) => (
                  <option key={p.uuid} value={p.name}>
                    {p.name}
                  </option>
                ))}
                {players.length === 0 && <option value="Tayganador">Tayganador</option>}
              </select>
              <button
                type="button"
                onClick={loadPlayers}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 text-slate-600 hover:bg-slate-100"
                title="Actualizar jugadores"
              >
                <RefreshCw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
              Cantidad y Extras
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 16, 64].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCount(n)}
                  className={`rounded-lg border px-2.5 py-2 text-xs font-bold transition ${
                    count === n
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  x{n}
                </button>
              ))}
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={unbreakable}
                  onChange={(e) => setUnbreakable(e.target.checked)}
                />
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                Irrompible
              </label>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
              Niveles de XP ({target})
            </label>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={1}
                max={1000}
                value={xpAmount}
                onChange={(e) => setXpAmount(Number(e.target.value) || 1)}
                className="w-16 rounded-lg border border-slate-200 px-2 py-2 text-xs font-bold text-slate-800"
              />
              <button
                type="button"
                onClick={() => onSendCommand(`xp add ${target} ${xpAmount} levels`)}
                className="flex-1 rounded-lg bg-emerald-600 px-2.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                +{xpAmount} Lvl
              </button>
              <button
                type="button"
                onClick={() => onSendCommand(`xp add ${target} -${xpAmount} levels`)}
                className="flex-1 rounded-lg bg-amber-600 px-2.5 py-2 text-xs font-semibold text-white hover:bg-amber-700"
              >
                -{xpAmount} Lvl
              </button>
            </div>
          </div>

          <div className="lg:col-span-3">
            <label className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
              Modo de Juego
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => onSendCommand(`gamemode survival ${target}`)}
                className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Survival
              </button>
              <button
                type="button"
                onClick={() => onSendCommand(`gamemode creative ${target}`)}
                className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
              >
                Creativo
              </button>
              <button
                type="button"
                onClick={() => onSendCommand(`gamemode spectator ${target}`)}
                className="rounded-lg border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Espectador
              </button>
            </div>
          </div>
        </div>

        {/* Manual ID / Clear Bar */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <div className="flex flex-1 min-w-[220px] items-center gap-2">
            <Gift className="h-4 w-4 text-blue-600 shrink-0" />
            <input
              value={customId}
              onChange={(e) => setCustomId(e.target.value)}
              placeholder="ID manual (ej. create:mechanical_press)"
              className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 font-mono text-xs text-slate-800"
            />
          </div>
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-slate-500">Eficiencia:</span>
            <input
              type="number"
              min={0}
              max={255}
              value={effLevel}
              onChange={(e) => setEffLevel(Number(e.target.value) || 0)}
              className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 font-mono text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() => giveItem({ id: customId.trim(), name: customId.trim() })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Send className="h-3.5 w-3.5" /> Entregar ID
          </button>
          <button
            type="button"
            onClick={() => {
              onSendCommand(`clear ${target} ${customId.trim()}`);
              onNotify(`Quitado ${customId.trim()} a ${target}`);
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-3.5 w-3.5" /> Quitar
          </button>
        </div>
      </section>

      {/* JEI-style Visual Catalog with Images & Mod Tabs */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900">
            <Package className="h-4 w-4 text-amber-600" />
            Catálogo Visual de Ítems ({filteredItems.length})
          </h2>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setLimit(60);
              }}
              placeholder="Buscar en 5,500+ ítems (ej. sword, press, dragon)..."
              className="w-full rounded-lg border border-slate-200 pl-8 pr-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Mod Filter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {availableMods.map((mod) => (
            <button
              key={mod}
              type="button"
              onClick={() => {
                setSelectedMod(mod);
                setLimit(60);
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                selectedMod === mod
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {MOD_LABELS[mod] || mod}
            </button>
          ))}
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
          {filteredItems.slice(0, limit).map((item) => (
            <div
              key={`${item.id}-${item.name}`}
              className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 transition hover:border-blue-300 hover:bg-blue-50/30"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <ItemSprite item={item} />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 leading-snug break-words">
                    {item.name}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 truncate">
                    {item.id}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => giveItem(item)}
                className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white shadow-2xs transition hover:bg-blue-700"
              >
                Dar
              </button>
            </div>
          ))}
        </div>

        {filteredItems.length > limit && (
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setLimit((l) => l + 60)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Mostrar más ({filteredItems.length - limit} restantes)
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
