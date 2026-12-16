import React, { useEffect, useState } from 'react';
import { Backpack, Shield, UserX, Ban, RefreshCw, Clock, Skull, Sword, Pickaxe, Hammer, Sparkles } from 'lucide-react';

export interface ServerPlayer {
  uuid: string;
  name: string;
  isOp: boolean;
  expiresOn?: string;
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

  const selectPlayer = async (p: ServerPlayer) => {
    setSelected(p);
    setLoadingDetails(true);
    setDetails(null);
    try {
      const res = await fetch(`/api/player-details?uuid=${encodeURIComponent(p.uuid)}`);
      const data = await res.json();
      if (data?.ok) setDetails(data);
    } catch {
      // ignore
    } finally {
      setLoadingDetails(false);
    }
  };

  useEffect(() => {
    loadPlayers();
  }, []);

  const onlineSet = new Set(onlineNames.map((n) => n.toLowerCase()));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between pb-3">
          <h2 className="text-[15px] font-bold text-slate-900">
            Jugadores Registrados ({list.length})
          </h2>
          <button
            onClick={loadPlayers}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Actualizar
          </button>
        </div>

        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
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
                  <div className="text-[10.5px] font-mono text-slate-500 truncate">{p.uuid}</div>
                </div>
                <span className="text-[11px] font-medium text-slate-500">
                  {isOnline ? 'En línea' : 'Desconectado'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {!selected ? (
          <div className="py-12 text-center text-sm text-slate-500">
            Selecciona un jugador para ver sus estadísticas e inventario.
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
                  onClick={() => {
                    onSendCommand(`invsee ${selected.name}`);
                    onNotify(`Ejecuta /invsee ${selected.name} dentro del juego para abrir su inventario en vivo`);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                >
                  <Backpack className="h-3.5 w-3.5" /> /invsee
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

            <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 text-xs text-blue-900">
              <strong>Inventario en tiempo real dentro del juego:</strong> usa <code>/invsee {selected.name}</code> o{' '}
              <code>/enderchest {selected.name}</code> siendo OP para ver y editar su inventario y armadura.
            </div>

            {loadingDetails ? (
              <div className="py-8 text-center text-xs text-slate-500">Cargando estadísticas reales desde world/stats/...</div>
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
            ) : (
              <div className="text-xs text-slate-500">Sin estadísticas disponibles para este jugador.</div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
