/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { X, Users, Search, Phone, MapPin, Trash2, ChevronRight, FileText } from "lucide-react";
import { Client } from "../types";
import { formatPhone } from "../utils";

interface ClientCatalogModalProps {
  clients: Client[];
  onSelectClient: (client: Client) => void;
  onDeleteClient: (clientId: string) => void;
  onClose: () => void;
}

export function ClientCatalogModal({
  clients = [],
  onSelectClient,
  onDeleteClient,
  onClose
}: ClientCatalogModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Filter clients by name, phone or address
  const filteredClients = clients.filter((c) => {
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;
    return (
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.address.toLowerCase().includes(term)
    );
  });

  // Sort: newest first
  const sortedClients = [...filteredClients].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  return (
    <div id="client-catalog-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-3xl bg-[#141414] border border-[#262626] rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-6 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <Users size={20} className="text-blue-500" />
            <h3 className="font-display font-medium text-white text-base">
              Catálogo Geral de Clientes
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-450 hover:text-white rounded-lg hover:bg-[#1E1E1E] transition-colors cursor-pointer"
            title="Fechar Catálogo"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search & Statistics Bar */}
        <div className="p-4 md:px-6 border-b border-[#262626] bg-[#0E0E0E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md shadow-3xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Search size={14} />
            </div>
            <input
              type="text"
              placeholder="Buscar cliente por nome, telefone ou endereço de entrega..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-9 pr-3 py-2 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-hidden rounded-lg transition-all text-white placeholder-slate-500 font-medium"
            />
          </div>
          <span className="font-mono text-xs font-bold px-3 py-1 bg-[#1A1A1A] text-slate-300 border border-[#2D2D2D] rounded-lg self-start sm:self-auto shrink-0">
            {clients.length} {clients.length === 1 ? "cliente" : "clientes"} cadastrados
          </span>
        </div>

        {/* Scrollable Client List Body */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 custom-scrollbar bg-[#111111]">
          {sortedClients.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-slate-400 text-xs font-semibold">Nenhum cliente encontrado</p>
              <p className="text-slate-500 text-[10px] mt-1.5">
                {searchTerm ? "Tente buscar por termos diferentes ou confira o telefone digitado." : "Cadastre o primeiro cliente na tela inicial em Novo Cliente!"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedClients.map((client) => {
                const lastAttendance = client.attendances && client.attendances.length > 0
                  ? client.attendances[client.attendances.length - 1]
                  : null;

                return (
                  <div
                    key={client.id}
                    className="group border border-[#262626] hover:border-blue-500/50 bg-[#171717] hover:bg-[#1C1C1C] rounded-xl p-4 transition-all duration-250 flex flex-col justify-between gap-3 h-[180px]"
                  >
                    {/* Header of Card */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-display font-medium text-white text-sm truncate group-hover:text-blue-400 transition-colors">
                          {client.name}
                        </h4>
                      </div>

                      <div className="flex flex-col gap-1.5 mt-2.5 text-[11px] text-slate-400">
                        <span className="font-mono font-semibold flex items-center gap-1.5">
                          <Phone size={11} className="text-slate-550 shrink-0" />
                          {formatPhone(client.phone)}
                        </span>
                        <span className="flex items-start gap-1.5 font-medium leading-relaxed max-w-full">
                          <MapPin size={11} className="text-slate-555 shrink-0 mt-0.5" />
                          <span className="truncate" title={client.address}>{client.address}</span>
                        </span>
                      </div>

                      {/* Last order preview block */}
                      {lastAttendance && (
                        <div className="mt-2.5 bg-[#121212] border border-[#222222] rounded-lg p-2 flex items-center gap-1.5 max-w-full">
                          <FileText size={10} className="text-blue-400 shrink-0" />
                          <span className="text-[10px] text-slate-450 truncate">
                            Último: <strong className="text-slate-350">{lastAttendance.quantity}x {lastAttendance.order}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Bottom row actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-[#262626]/60 shrink-0">
                      <div>
                        {confirmDeleteId === client.id ? (
                          <div className="flex items-center gap-1.5 bg-rose-950/20 border border-rose-900/50 px-2 py-0.5 rounded-lg animate-fade-in text-[10px]">
                            <span className="text-rose-400 font-bold font-sans">Apagar?</span>
                            <button
                              onClick={() => {
                                onDeleteClient(client.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-500 rounded text-white font-extrabold cursor-pointer"
                            >
                              Sim
                            </button>
                            <button
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-1.5 py-0.5 bg-[#262626] rounded text-slate-300 font-semibold cursor-pointer"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => setConfirmDeleteId(client.id)}
                            className="p-1 px-1.5 text-slate-500 hover:text-rose-450 rounded hover:bg-[#201012] transition-colors cursor-pointer"
                            title="Remover Cliente"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>

                      <button
                        onClick={() => {
                          onSelectClient(client);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold text-blue-450 bg-blue-950/40 border border-blue-900/40 hover:bg-blue-600 hover:border-blue-600 hover:text-white rounded-lg transition-all cursor-pointer"
                      >
                        <span>Selecionar Cliente</span>
                        <ChevronRight size={11} className="stroke-3" />
                      </button>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-[#262626] bg-[#1a1a1a] rounded-b-2xl flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-[#262626] hover:bg-[#333333] border border-[#333333] rounded-lg transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>

      </div>
    </div>
  );
}
