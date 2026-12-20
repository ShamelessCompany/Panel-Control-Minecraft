import React, { useEffect, useState } from 'react';
import { Backpack, Shield, UserX, Ban, RefreshCw, Clock, Skull, Sword, Pickaxe, Hammer, Sparkles, Package } from 'lucide-react';

export interface ServerPlayer {
  uuid: string;
  name: string;
  isOp: boolean;
  expiresOn?: string;
}

interface InvItem {
  slot: number;
  id: string;
  count: number;
}

interface PlayerDetails {
  summary: {
    playHours: number;
    deaths: number;
    mobKills: number;
    playerKills: number;
    walkKm: number;
    jumps: number;
  };
  topMined: { id: string; count: number }[];
  topCrafted: { id: string; count: number }[];
  topUsed: { id: string; count: number }[];
  topKilled: { id: string; count: number }[];
}

interface PlayersInspectorProps {
  onlineNames: string[];
  onSendCommand: (cmd: string) => void;
  onNotify: (msg: string) => void;
}

function prettyItemName(id: string) {
  const short = id.includes(':') ? id.split(':')[1] : id;
  return short.replace(/_/g, ' ');
}

function itemBadgeColor(id: string) {
  if (/netherite|dragonsteel|epic|legendary/i.test(id)) return 'border-purple-300 bg-purple-50 text-purple-900';
  if (/diamond|sapphire|ruby/i.test(id)) return 'border-cyan-300 bg-cyan-50 text-cyan-900';
  if (/gold|brass|coin|numismatics/i.test(id)) return 'border-amber-300 bg-amber-50 text-amber-900';
  if (/iron|steel|create:/i.test(id)) return 'border-slate-300 bg-slate-100 text-slate-900';
  return 'border-slate-200 bg-white text-slate-800';
}

const SlotCell: React.FC<{ item?: InvItem; label?: string }> = ({ item, label }) => (
  <div
    title={item ? `${item.id} x${item.count}` : label || 'Vacío'}
    className={`relative flex h-12 flex-col items-center justify-center rounded-md border px-1 text-center transition ${
      item ? itemBadgeColor(item.id) : 'border-slate-200/80 bg-slate-50/70 text-slate-300'
    }`}
  >
    {item ? (
      <>
        <span className="line-clamp-2 text-[9.5px] font-semibold leading-tight capitalize">
          {prettyItemName(item.id)}
        </span>
        {item.count > 1 && (
          <span className="absolute bottom-0.5 right-1 rounded bg-slate-900/80 px-1 text-[9px] font-bold text-white">
            {item.count}
          </span>
        )}
      </>
    ) : (
      <span className="text-[9px] font-medium">{label || '—'}</span>
    )}
  </div>
);

export const PlayersInspector: React.FC<PlayersInspectorProps> = ({
  onlineNames,
  onSendCommand,
  onNotify,
}) => {
  const [list, setList] = useState<ServerPlayer[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<ServerPlayer | null>(null);
  const [details, setDetails] = useState<PlayerDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [invData, setInvData] = useState<{
    online: boolean;
    xpLevel: number | null;
    inventory: InvItem[];
    enderItems: InvItem[];
    message?: string;
  } | null>(null);
  const [loadingInv, setLoadingInv] = useState(false);

  const loadPlayers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/players');
      const data = await res.json();
      if (data?.ok && Array.isArray(data.players)) {
        setList(data.players);
        if (!selected && data.players.length > 0) {
          selectPlayer(data.players[0]);
        }
      }
    } catch {
      onNotify('No se pudo cargar la lista de jugadores');
    } finally {
      setLoading(false);
    }
  };

  const loadLiveInventory = async (name: string) => {
    setLoadingInv(true);
    try {
      const res = await fetch(`/api/player-inventory?name=${encodeURIComponent(name)}`);
      const data = await res.json();
      if (data?.ok) {
        setInvData({
          online: Boolean(data.online),
          xpLevel: typeof data.xpLevel === 'number' ? data.xpLevel : null,
          inventory: Array.isArray(data.inventory) ? data.inventory : [],
          enderItems: Array.isArray(data.enderItems) ? data.enderItems : [],
          message: data.message,
        });
      }
    } catch {
      onNotify('Error consultando inventario en vivo');
    } finally {
      setLoadingInv(false);
    }
  };

  const selectPlayer = async (p: ServerPlayer) => {
    setSelected(p);
    setLoadingDetails(true);
    setDetails(null);
    setInvData(null);
    try {
      const res = await fetch(`/api/player-details?uuid=${encodeURIComponent(p.uuid)}`);
      const data = await res.json();
      if (data?.ok) setDetails(data);
    } catch {
      // ignore
    } finally {
      setLoadingDetails(false);
    }
    loadLiveInventory(p.name);
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const onlineSet = new Set(onlineNames.map((n) => n.toLowerCase()));
  const bySlot = new Map<number, InvItem>();
  for (const it of invData?.inventory || []) bySlot.set(it.slot, it);
  const enderBySlot = new Map<number, InvItem>();
  for (const it of invData?.enderItems || []) enderBySlot.set(it.slot, it);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <section className="lg:col-span-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-[15px] font-bold text-slate-900">
            Jugadores ({list.length})
          </h2>
          <button
            onClick={loadPlayers}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
          {list.map((p) => {
            const isOnline = onlineSet.has(p.name.toLowerCase());
            const isSel = selected?.uuid === p.uuid;
            return (
              <button
                key={p.uuid}
                onClick={() => selectPlayer(p)}
                className={`w-full text-left flex items-center justify-between gap-2 rounded-lg border px-3 py-2 transition ${
                  isSel
                    ? 'border-blue-400 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                    <span className="font-semibold text-sm text-slate-900 truncate">{p.name}</span>
                    {p.isOp && (
                      <span className="rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
                        OP
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono text-slate-500 truncate">{p.uuid}</div>
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  {isOnline ? 'En línea' : 'Offline'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="lg:col-span-8 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {!selected ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Selecciona un jugador para ver su inventario y estadísticas.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">{selected.name}</h3>
                <p className="text-xs font-mono text-slate-500">{selected.uuid}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  onClick={() => loadLiveInventory(selected.name)}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Backpack className={`h-3.5 w-3.5 ${loadingInv ? 'animate-spin' : ''}`} />
                  Leer Inventario en Vivo
                </button>
                <button
                  onClick={() => onSendCommand(`${selected.isOp ? 'deop' : 'op'} ${selected.name}`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50"
                >
                  <Shield className="h-3.5 w-3.5" /> {selected.isOp ? 'Quitar OP' : 'Dar OP'}
                </button>
                <button
                  onClick={() => onSendCommand(`kick ${selected.name}`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-50"
                >
                  <UserX className="h-3.5 w-3.5" /> Kick
                </button>
                <button
                  onClick={() => onSendCommand(`ban ${selected.name}`)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                >
                  <Ban className="h-3.5 w-3.5" /> Ban
                </button>
              </div>
            </div>

            {/* LIVE INVENTORY GRID */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <Package className="h-4 w-4 text-blue-600" />
                  Inventario en Tiempo Real ({invData?.inventory.length ?? 0} ítems)
                  {invData?.xpLevel !== null && invData?.xpLevel !== undefined && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-[10.5px] font-bold text-emerald-800">
                      Nivel {invData.xpLevel}
                    </span>
                  )}
                </h4>
                <span className="text-[11px] font-mono text-slate-500">
                  En juego: <code>/invsee {selected.name}</code>
                </span>
              </div>

              {loadingInv ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  Consultando inventario en vivo del servidor...
                </div>
              ) : invData && !invData.online ? (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  {invData.message}
                </div>
              ) : invData ? (
                <div className="space-y-3">
                  <div>
                    <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                      Armadura y Mano Secundaria
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      <SlotCell item={bySlot.get(103)} label="Casco" />
                      <SlotCell item={bySlot.get(102)} label="Pechera" />
                      <SlotCell item={bySlot.get(101)} label="Pantalón" />
                      <SlotCell item={bySlot.get(100)} label="Botas" />
                      <SlotCell item={bySlot.get(-106)} label="Offhand" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                      Mochila / Inventario (27 slots)
                    </div>
                    <div className="grid grid-cols-9 gap-1">
                      {Array.from({ length: 27 }, (_, i) => i + 9).map((slot) => (
                        <SlotCell key={slot} item={bySlot.get(slot)} />
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500">
                      Barra Rápida (Hotbar)
                    </div>
                    <div className="grid grid-cols-9 gap-1">
                      {Array.from({ length: 9 }, (_, i) => i).map((slot) => (
                        <SlotCell key={slot} item={bySlot.get(slot)} />
                      ))}
                    </div>
                  </div>

                  {invData.enderItems.length > 0 && (
                    <div>
                      <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-wide text-purple-600">
                        Ender Chest ({invData.enderItems.length} ítems)
                      </div>
                      <div className="grid grid-cols-9 gap-1">
                        {Array.from({ length: 27 }, (_, i) => i).map((slot) => (
                          <SlotCell key={slot} item={enderBySlot.get(slot)} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>

            {loadingDetails ? (
              <div className="py-4 text-center text-xs text-slate-500">Cargando estadísticas...</div>
            ) : details ? (
              <>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500"><Clock className="h-3.5 w-3.5" /> Tiempo</div>
                    <div className="mt-1 text-base font-bold text-slate-900">{details.summary.playHours} h</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500"><Skull className="h-3.5 w-3.5" /> Muertes</div>
                    <div className="mt-1 text-base font-bold text-slate-900">{details.summary.deaths}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500"><Sword className="h-3.5 w-3.5" /> Mobs</div>
                    <div className="mt-1 text-base font-bold text-slate-900">{details.summary.mobKills}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500"><Sparkles className="h-3.5 w-3.5" /> Distancia</div>
                    <div className="mt-1 text-base font-bold text-slate-900">{details.summary.walkKm} km</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 p-3">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Hammer className="h-3.5 w-3.5 text-blue-600" /> Top Ítems Crafteados
                    </h4>
                    <div className="space-y-1 text-xs">
                      {details.topCrafted.length === 0 && <div className="text-slate-400">Sin datos aún</div>}
                      {details.topCrafted.map((it) => (
                        <div key={it.id} className="flex justify-between font-mono text-[11px]">
                          <span className="truncate text-slate-700">{it.id}</span>
                          <span className="font-bold text-slate-900">{it.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 p-3">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <Pickaxe className="h-3.5 w-3.5 text-amber-600" /> Top Bloques Picados
                    </h4>
                    <div className="space-y-1 text-xs">
                      {details.topMined.length === 0 && <div className="text-slate-400">Sin datos aún</div>}
                      {details.topMined.map((it) => (
                        <div key={it.id} className="flex justify-between font-mono text-[11px]">
                          <span className="truncate text-slate-700">{it.id}</span>
                          <span className="font-bold text-slate-900">{it.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
};
