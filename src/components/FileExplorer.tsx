import React from 'react';
import { Folder, FileCode2, Clock, Pencil, Download, Trash2, Copy } from 'lucide-react';
import { FileEntry } from '../data/mockData';

interface FileExplorerProps {
  files: FileEntry[];
  onDuplicate: (file: FileEntry) => void;
  onDelete: (id: string) => void;
  onAction: (msg: string) => void;
}

export const FileExplorer: React.FC<FileExplorerProps> = ({
  files,
  onDuplicate,
  onDelete,
  onAction,
}) => {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <h2 className="text-[15px] font-bold text-slate-900">
          Explorador de Archivos &amp; Tareas Programadas
        </h2>
        <button
          onClick={() => onAction('Abriendo programador de tareas (Cron: Backup diario 04:00 AM)')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-xs transition hover:bg-slate-50"
        >
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          Tareas Programadas
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 text-[11.5px] font-semibold text-slate-500">
              <th className="py-2 pr-3">Nombre</th>
              <th className="py-2 px-3">Tamaño</th>
              <th className="py-2 px-3">Permisos</th>
              <th className="py-2 px-3">Último Modificado</th>
              <th className="py-2 pl-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[12.5px]">
            {files.map((file) => (
              <tr key={file.id} className="group transition hover:bg-slate-50/80">
                <td className="py-2.5 pr-3 font-medium text-slate-800">
                  <div className="flex items-center gap-2">
                    {file.isDir ? (
                      <Folder className="h-4 w-4 text-slate-400 shrink-0" />
                    ) : (
                      <FileCode2 className="h-4 w-4 text-blue-500 shrink-0" />
                    )}
                    <span className="font-mono text-[12px]">{file.name}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3 text-slate-600 font-mono text-[12px]">{file.size}</td>
                <td className="py-2.5 px-3">
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                    {file.permissions}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-slate-500 text-[12px]">{file.modified}</td>
                <td className="py-2.5 pl-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      title="Editar"
                      onClick={() => onAction(`Editando ${file.name}`)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      title="Descargar"
                      onClick={() => onAction(`Descargando ${file.name}...`)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-blue-600"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                    <button
                      title="Eliminar"
                      onClick={() => onDelete(file.id)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      title="Duplicar"
                      onClick={() => onDuplicate(file)}
                      className="rounded-md p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
