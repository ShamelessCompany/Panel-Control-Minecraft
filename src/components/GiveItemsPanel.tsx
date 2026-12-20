import React, { useEffect, useState } from 'react';
import { Gift, Sparkles, Sword, Wrench, Coins, Shield, RefreshCw, Send, Trash2 } from 'lucide-react';
import { ServerPlayer } from './PlayersInspector';

interface GiveItemsPanelProps {
  onSendCommand: (cmd: string) => void;
  onNotify: (msg: string) => void;
}

const PRESET_ITEMS: { label: string; id: string; nbt?: string; cat: string }[] = [
  { label: 'Elytras', id: 'minecraft:elytra', cat: 'Exploración' },
  { label: 'Poción Visión Nocturna (1h)', id: 'minecraft:potion', nbt: '{CustomPotionEffects:[{Id:16b,Amplifier:0b,Duration:72000}],CustomPotionColor:2039713}', cat: 'Exploración' },
  { label: 'Orb of Origin', id: 'origins:orb_of_origin', cat: 'RPG' },
  { label: 'Totem de Inmortalidad', id: 'minecraft:totem_of_undying', cat: 'Combate' },
  { label: 'Manzana Dorada Encantada', id: 'minecraft:enchanted_golden_apple', cat: 'Combate' },
  { label: 'Lightning Dragonsteel Axe (Efi 200)', id: 'iceandfire:dragonsteel_lightning_axe', nbt: '{Unbreakable:1b,Enchantments:[{id:"minecraft:efficiency",lvl:200s}]}', cat: 'Herramientas' },
  { label: 'Lightning Dragonsteel Pickaxe (Efi 200)', id: 'iceandfire:dragonsteel_lightning_pickaxe', nbt: '{Unbreakable:1b,Enchantments:[{id:"minecraft:efficiency",lvl:200s}]}', cat: 'Herramientas' },
  { label: 'Lightning Dragonsteel Shovel', id: 'iceandfire:dragonsteel_lightning_shovel', nbt: '{Unbreakable:1b}', cat: 'Herramientas' },
  { label: 'Comet Spear (Lanza de Cometa)', id: 'soulsweapons:comet_spear', nbt: '{Unbreakable:1b}', cat: 'Combate' },
  { label: 'Moneda Sprocket (Numismatics)', id: 'numismatics:sprocket', cat: 'Economía' },
  { label: 'Moneda Cog (Numismatics)', id: 'numismatics:cog', cat: 'Economía' },
  { label: 'Lingote de Netherite', id: 'minecraft:netherite_ingot', cat: 'Materiales' },
  { label: 'Diamante', id: 'minecraft:diamond', cat: 'Materiales' },
  { label: 'Convalaria (Lily of the Valley)', id: 'minecraft:lily_of_the_valley', cat: 'Construcción' },
  { label: 'Orquídea Azul (Blue Orchid)', id: 'minecraft:blue_orchid', cat: 'Construcción' },
  { label: 'Propágulo de Mangle', id: 'minecraft:mangrove_propagule', cat: 'Construcción' },
];

export const GiveItemsPanel: React.FC<GiveItemsPanelProps> = ({ onSendCommand, onNotify }) => {
  const [players, setPlayers] = useState<ServerPlayer[]>([]);
  const [target, setTarget] = useState('Tayganador');
  const [itemId, setItemId] = useState('minecraft:diamond');
  const [count, setCount] = useState(1);
  const [unbreakable, setUnbreakable] = useState(false);
  const [effLevel, setEffLevel] = useState(0);
  const [customNbt, setCustomNbt] = useState('');
  const [xpAmount, setXpAmount] = useState(10);
  const [search, setSearch] = useState('');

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

  const buildNbt = () => {
    if (customNbt.trim()) return customNbt.trim();
    const parts: string[] = [];
    if (unbreakable) parts.push('Unbreakable:1b');
    if (effLevel > 0) parts.push(`Enchantments:[{id:"minecraft:efficiency",lvl:${effLevel}s}]`);
    return parts.length > 0 ? `{${parts.join(',')}}` : '';
  };

  const handleGive = (e: React.FormEvent) => {
    e.preventDefault();
    if (!target.trim() || !itemId.trim()) return;
    const nbt = buildNbt();
    const cmd = `give ${target.trim()} ${itemId.trim()}${nbt} ${Math.max(1, count)}`;
    onSendCommand(cmd);
    onNotify(`Entregado ${itemId.trim()} x${count} a ${target.trim()}`);
  };

  const filteredPresets = PRESET_ITEMS.filter(
    (p) =>
      p.label.toLowerCase().includes(search.toLowerCase()) ||
      p.id.toLowerCase().includes(search.toLowerCase()) ||
      p.cat.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Quick Give Form + XP + Gamemode */}
      <div className="lg:col-span-5 space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900">
              <Gift className="h-4 w-4 text-blue-600" /> Entregar Ítem a Jugador
            </h2>
            <button
              type="button"
              onClick={loadPlayers}
              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100"
            >
              <RefreshCw className="h-3 w-3" />
            </button>
          </div>

          <form onSubmit={handleGive} className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Jugador</label>
              <div className="flex gap-2">
                <select
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-800"
                >
                  {players.map((p) => (
                    <option key={p.uuid} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                  {players.length === 0 && <option value="Tayganador">Tayganador</option>}
                </select>
                <input
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="o escribe nombre"
                  className="w-36 rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">ID del Ítem</label>
                <input
                  value={itemId}
                  onChange={(e) => {
                    setItemId(e.target.value);
                    setCustomNbt('');
                  }}
                  placeholder="minecraft:diamond"
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 font-mono text-xs text-slate-800"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cantidad</label>
                <input
                  type="number"
                  min={1}
                  max={64}
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value) || 1)}
                  className="w-full rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-800"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
              <label className="inline-flex items-center gap-1.5 font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={unbreakable}
                  onChange={(e) => {
                    setUnbreakable(e.target.checked);
                    setCustomNbt('');
                  }}
                />
                Irrompible
              </label>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-600">Eficiencia:</span>
                <input
                  type="number"
                  min={0}
                  max={255}
                  value={effLevel}
                  onChange={(e) => {
                    setEffLevel(Number(e.target.value) || 0);
                    setCustomNbt('');
                  }}
                  className="w-16 rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-700"
              >
                <Send className="h-3.5 w-3.5" /> Entregar Ítem
              </button>
              <button
                type="button"
                onClick={() => {
                  onSendCommand(`clear ${target.trim()} ${itemId.trim()}`);
                  onNotify(`Limpiado ${itemId.trim()} de ${target.trim()}`);
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                title="Quitar este ítem al jugador"
              >
                <Trash2 className="h-3.5 w-3.5" /> Quitar
              </button>
            </div>
          </form>
        </section>

        {/* XP & Gamemode Card */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <h3 className="flex items-center gap-2 text-[14px] font-bold text-slate-900">
            <Sparkles className="h-4 w-4 text-emerald-600" /> Niveles de XP y Modo de Juego ({target})
          </h3>

          <div className="flex items-center gap-2">
            <input
              type="number"
              min={1}
              max={1000}
              value={xpAmount}
              onChange={(e) => setXpAmount(Number(e.target.value) || 1)}
              className="w-20 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-800"
            />
            <button
              onClick={() => onSendCommand(`xp add ${target} ${xpAmount} levels`)}
              className="flex-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              +{xpAmount} Niveles
            </button>
            <button
              onClick={() => onSendCommand(`xp add ${target} -${xpAmount} levels`)}
              className="flex-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              -{xpAmount} Niveles
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            <button
              onClick={() => onSendCommand(`gamemode survival ${target}`)}
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Survival
            </button>
            <button
              onClick={() => onSendCommand(`gamemode creative ${target}`)}
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-700"
            >
              Creativo
            </button>
            <button
              onClick={() => onSendCommand(`gamemode spectator ${target}`)}
              className="rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Espectador
            </button>
          </div>
        </section>
      </div>

      {/* Right: One-Click Popular Items */}
      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[15px] font-bold text-slate-900">
            <Wrench className="h-4 w-4 text-amber-600" /> Catálogo Rápido (1 Clic)
          </h2>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar ítem rápido..."
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 w-52"
          />
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {filteredPresets.map((p) => (
            <div
              key={p.label}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 p-2.5"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{p.label}</div>
                <div className="text-[10px] font-mono text-slate-500 truncate">{p.id}</div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => {
                    setItemId(p.id);
                    setCustomNbt(p.nbt || '');
                    onNotify(`Seleccionado: ${p.label}`);
                  }}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100"
                >
                  Cargar
                </button>
                <button
                  onClick={() => {
                    onSendCommand(`give ${target} ${p.id}${p.nbt || ''} 1`);
                    onNotify(`Entregado ${p.label} a ${target}`);
                  }}
                  className="rounded bg-blue-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-blue-700"
                >
                  Dar 1
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
