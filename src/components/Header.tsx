/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef } from "react";
import { 
  Users, 
  Download, 
  Upload, 
  FileText, 
  Check, 
  AlertTriangle,
  Tag
} from "lucide-react";
import { Client } from "../types";

interface HeaderProps {
  clients: Client[];
  onImport: (importedClients: Client[]) => void;
  onOpenMenuManager: () => void;
  onOpenClientCatalog: () => void;
}

export function Header({ clients, onImport, onOpenMenuManager, onOpenClientCatalog }: HeaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showNotification, setShowNotification] = React.useState<{type: "success" | "error", message: string} | null>(null);

  const handleExport = () => {
    try {
      const dataStr = JSON.stringify(clients, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `backup-clientes-${new Date().toISOString().slice(0,10)}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      triggerNotification("success", "Backup baixado com sucesso!");
    } catch {
      triggerNotification("error", "Erro ao exportar os dados.");
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (Array.isArray(parsed) && parsed.every(c => c.id && c.name && c.phone)) {
            onImport(parsed);
            triggerNotification("success", "Dados importados com sucesso!");
          } else {
            triggerNotification("error", "O arquivo de backup é inválido ou está mal formatado.");
          }
        } catch {
          triggerNotification("error", "Erro ao ler o arquivo de backup de dados.");
        }
      };
    }
  };

  const triggerNotification = (type: "success" | "error", message: string) => {
    setShowNotification({ type, message });
    setTimeout(() => {
      setShowNotification(null);
    }, 4000);
  };

  const totalOrders = clients.reduce((sum, c) => sum + (c.attendances?.length || 0), 0);

  return (
    <header id="app-header" className="bg-[#0F0F0F] border-b border-[#262626] sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo and Title */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-900/30">
              <Users size={22} className="stroke-2" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-white tracking-tight">
                GESTOR DE <span className="text-blue-500">CLIENTES</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium">
                Atendimento Rápido & Histórico de Pedidos
              </p>
            </div>
          </div>

          {/* Quick Metrics and Actions */}
          <div className="flex flex-wrap items-center gap-4">
            
            {/* Simple Metrics */}
            <div className="flex items-center gap-4 py-1.5 px-3 bg-[#141414] border border-[#262626] rounded-lg">
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Clientes</span>
                <span className="font-mono font-bold text-white text-sm">{clients.length}</span>
              </div>
              <div className="h-6 w-[1px] bg-[#262626]"></div>
              <div className="text-xs">
                <span className="text-slate-400 block font-medium">Atendimentos</span>
                <span className="font-mono font-bold text-white text-sm">{totalOrders}</span>
              </div>
            </div>

            {/* Import / Export Controls */}
            <div className="flex items-center gap-2">
              <button
                id="btn-open-client-catalog"
                onClick={onOpenClientCatalog}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F5F5] bg-[#1F1F1F] hover:bg-[#262626] rounded-lg border border-[#333333] transition-colors duration-200 shadow-2xs cursor-pointer mr-0.5"
                title="Visualizar catálogo geral de clientes cadastrados"
              >
                <Users size={13} className="text-blue-400" />
                <span>Clientes</span>
              </button>

              <button
                id="btn-open-menu-manager"
                onClick={onOpenMenuManager}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F5F5] bg-[#1F1F1F] hover:bg-[#262626] rounded-lg border border-[#333333] transition-colors duration-200 shadow-2xs cursor-pointer mr-0.5"
                title="Gerenciar catálogo de produtos, categorias e códigos"
              >
                <Tag size={13} className="text-blue-450" />
                <span>Cardápio</span>
              </button>

              <button
                id="btn-export-backup"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F5F5] bg-[#1F1F1F] hover:bg-[#262626] rounded-lg border border-[#333333] transition-colors duration-200 shadow-2xs cursor-pointer"
                title="Salvar backup completo em seu computador"
              >
                <Download size={14} className="text-blue-400" />
                <span>Exportar</span>
              </button>

              <button
                id="btn-trigger-import"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#F5F5F5] bg-[#1F1F1F] hover:bg-[#262626] rounded-lg border border-[#333333] transition-colors duration-200 shadow-2xs cursor-pointer"
                title="Carregar backup de arquivo JSON anterior"
              >
                <Upload size={14} className="text-blue-400" />
                <span>Importar</span>
              </button>
              
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImport}
                accept=".json"
                className="hidden"
              />
            </div>

          </div>
        </div>
      </div>

      {/* Persistent Beautiful Notifications block */}
      {showNotification && (
        <div 
          id="header-notification-toast" 
          className={`fixed top-18 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border transition-all duration-300 ${
            showNotification.type === "success" 
              ? "bg-emerald-950/90 border-emerald-800 text-emerald-200" 
              : "bg-rose-950/90 border-rose-800 text-rose-250"
          }`}
        >
          {showNotification.type === "success" ? <Check size={16} /> : <AlertTriangle size={16} />}
          <span className="text-xs font-semibold">{showNotification.message}</span>
        </div>
      )}
    </header>
  );
}
