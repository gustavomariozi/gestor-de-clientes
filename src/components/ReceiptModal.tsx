/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from "react";
import { Printer, X, FileText, MapPin, Phone, User, Calendar, Check } from "lucide-react";
import { Attendance, Client } from "../types";

interface ReceiptModalProps {
  attendance: Attendance;
  client: Client;
  onClose: () => void;
}

export function ReceiptModal({ attendance, client, onClose }: ReceiptModalProps) {
  const [isInIframe, setIsInIframe] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  // Prevent body scrolling when modal is open and auto-detect iframe environment
  useEffect(() => {
    document.body.style.overflow = "hidden";
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const formatDate = (isoStr: string) => {
    const date = new Date(isoStr);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatPhone = (phoneStr: string) => {
    const cleaned = phoneStr.replace(/\D/g, "");
    if (cleaned.length === 11) {
      return `(${cleaned.substring(0, 2)}) ${cleaned.substring(2, 7)}-${cleaned.substring(7)}`;
    }
    if (cleaned.length === 10) {
      return `(${cleaned.substring(0, 2)}) ${cleaned.substring(2, 6)}-${cleaned.substring(6)}`;
    }
    return phoneStr;
  };

  const handleCopyText = () => {
    const formattedDate = formatDate(attendance.createdAt);
    const formattedPhone = formatPhone(client.phone);
    
    // Build a clean, beautifully spaced text representation of the ticket suitable for copying / WhatsApp / external utility apps
    let text = `=== COMANDA DE PEDIDO ===\n`;
    text += `Data/Hora: ${formattedDate}\n`;
    text += `--------------------------------\n`;
    text += `CLIENTE: ${client.name}\n`;
    text += `CONTATO: ${formattedPhone}\n`;
    text += `ENDEREÇO: ${client.address}\n`;
    text += `--------------------------------\n\n`;
    text += `${attendance.order}\n\n`;
    text += `--------------------------------\n`;
    if (attendance.totalPrice !== undefined) {
      text += `TOTAL DO PEDIDO: R$ ${attendance.totalPrice.toFixed(2).replace(".", ",")}\n`;
      text += `--------------------------------\n`;
    }
    if (attendance.notes) {
      text += `OBSERVAÇÕES: *${attendance.notes}*\n`;
      text += `--------------------------------\n`;
    }
    text += `Obrigado pelo seu pedido!`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      // Fallback
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error("Falha ao copiar cupom: ", err);
      }
      document.body.removeChild(textarea);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
      
      {/* Outer Modal Container */}
      <div className="relative w-full max-w-md bg-[#141414] border border-[#262626] rounded-2xl shadow-xl flex flex-col max-h-[95vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <h3 className="font-display font-semibold text-white text-sm">
              Comanda Pronta para Impressão
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 px-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
            title="Fechar Visualização"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 md:p-6 flex flex-col items-center bg-[#0d0d0d] custom-scrollbar">
          
          {/* Helpful iframe Printing Guide alert block */}
          {isInIframe && (
            <div className="w-full max-w-[340px] mb-4 p-3.5 bg-blue-950/25 border border-blue-900/60 rounded-xl text-blue-200 text-xs leading-relaxed space-y-2 font-sans animate-fade-in shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-blue-400">
                <span className="flex h-2 w-2 rounded-full bg-blue-400 animate-pulse"></span>
                <span>Impressão em Janela Segura</span>
              </div>
              <p>
                O navegador impede a abertura do menu de impressão diretamente dentro da janela de simulação do Google AI Studio.
              </p>
              <p className="font-semibold text-white">
                👉 Para imprimir, por favor clique no botão <span className="text-yellow-400 font-bold">"Abrir em nova aba"</span> no topo direito do AI Studio. Na aba limpa, a impressão direta funcionará perfeitamente!
              </p>
              <div className="pt-1 mt-1 border-t border-blue-900/40 text-[10px] text-slate-400">
                <span className="text-[9px] uppercase font-bold text-blue-400 bg-blue-950/50 px-1.5 py-0.5 border border-blue-900/40 rounded mr-1.5 inline-block">
                  Atalho rápido
                </span>
                Você também pode usar o botão <strong className="text-slate-300">"Copiar Texto"</strong> abaixo para enviar no WhatsApp ou colar onde preferir.
              </div>
            </div>
          )}

          {/* Outer receipt paper look styling */}
          <div 
            id="printable-receipt"
            className="w-full max-w-[290px] bg-[#fbfbf9] text-black p-5 shadow-lg border-t-4 border-dashed border-[#d1d1cf] relative flex flex-col font-mono text-[12px] select-text select-all"
            style={{ 
              backgroundImage: "radial-gradient(ellipse at bottom, transparent 60%, #141414 62%)",
              backgroundSize: "12px 12px",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "bottom",
              paddingBottom: "24px"
            }}
          >
            {/* Header store placeholder info */}
            <div className="text-center space-y-1 mb-4 pb-3 border-b border-dashed border-gray-400">
              <h2 className="font-sans font-bold text-sm tracking-wider uppercase text-black">
                === COMANDA DE PEDIDO ===
              </h2>
              <p className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">
                Via Cozinha & Entrega
              </p>
              <div className="text-[9px] text-gray-600 flex items-center justify-center gap-1 mt-1">
                <Calendar size={10} />
                <span>{formatDate(attendance.createdAt)}</span>
              </div>
            </div>

            {/* Client Section */}
            <div className="space-y-1.5 mb-4 pb-2 border-b border-dashed border-gray-400">
              <div className="flex items-center gap-1 font-bold text-black uppercase text-[10px]">
                <User size={11} className="shrink-0" />
                <span>Cliente:</span>
              </div>
              <p className="font-sans font-bold text-[13px] text-gray-900 leading-tight pl-1">
                {client.name}
              </p>
              
              <div className="flex items-center gap-1 font-bold text-black uppercase text-[10px] mt-2.5">
                <Phone size={11} className="shrink-0" />
                <span>Contato / WhatsApp:</span>
              </div>
              <p className="font-bold text-[11px] text-gray-800 leading-tight pl-1">
                {formatPhone(client.phone)}
              </p>

              <div className="flex items-center gap-1 font-bold text-black uppercase text-[10px] mt-2.5">
                <MapPin size={11} className="shrink-0" />
                <span>Endereço de Entrega:</span>
              </div>
              <p className="font-sans font-medium text-[11px] text-gray-800 leading-relaxed pl-1 whitespace-pre-wrap">
                {client.address}
              </p>
            </div>

            {/* Order Items Divider */}
            <div className="text-center font-bold tracking-widest text-gray-500 mb-2">
              - - - - - - - - - - - - - - -
            </div>

            {/* Core Order Item and Qty */}
            <div className="mb-4">
              <div className="text-[10px] uppercase font-bold text-gray-500 mb-1">
                Descrição dos Itens
              </div>
              <div className="flex items-start gap-2.5 py-1">
                {attendance.order.includes("\n") ? (
                  <span className="shrink-0 text-slate-500 font-bold text-xs pt-1 select-none">
                    •
                  </span>
                ) : (
                  <span className="shrink-0 px-2 py-1 bg-black text-white font-extrabold text-[14px] leading-none rounded-sm">
                    {attendance.quantity}x
                  </span>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-sans font-bold text-black leading-snug pt-0.5 whitespace-pre-wrap">
                    {attendance.order}
                  </p>
                  {attendance.price !== undefined && (
                    <p className="text-[10px] font-mono font-bold text-gray-700 mt-1">
                      Unitário: R$ {attendance.price.toFixed(2).replace(".", ",")}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Core Price Total block if defined */}
            {attendance.totalPrice !== undefined && (
              <div className="border-t border-dashed border-gray-400 py-2.5 my-2 flex justify-between items-center bg-gray-100 px-2 rounded">
                <span className="text-[10px] uppercase font-bold text-gray-750">TOTAL DO PEDIDO:</span>
                <span className="text-[14px] font-extrabold text-black font-mono">
                  R$ {attendance.totalPrice.toFixed(2).replace(".", ",")}
                </span>
              </div>
            )}

            {/* Notes Section if exists */}
            {attendance.notes && (
              <div className="bg-gray-100 p-2 border border-gray-300 rounded-sm mb-4">
                <div className="text-[9px] uppercase font-bold text-gray-600 flex items-center gap-1 mb-1">
                  <FileText size={10} className="shrink-0" />
                  <span>Observações:</span>
                </div>
                <p className="font-medium text-[11px] text-gray-800 leading-snug italic">
                  "{attendance.notes}"
                </p>
              </div>
            )}

            {/* Bottom Footer block */}
            <div className="mt-auto text-center pt-3 border-t border-dashed border-gray-400 space-y-1">
              <p className="text-[9px] text-gray-500 font-sans">
                Obrigado pelo seu pedido!
              </p>
              <p className="text-[8px] font-sans font-bold uppercase tracking-wider text-gray-450">
                Impresso via Gestor de Clientes
              </p>
            </div>

          </div>
          
        </div>

        {/* Modal Action Footer buttons */}
        <div className="p-4 border-t border-[#262626] bg-[#1a1a1a] rounded-b-2xl flex flex-wrap gap-2 items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#262626] hover:bg-[#333333] border border-[#333333] rounded-lg transition-colors cursor-pointer"
          >
            Voltar
          </button>
          
          <div className="flex flex-wrap gap-2 items-center">
            <button
              onClick={handleCopyText}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-extrabold rounded-lg border transition-all duration-200 cursor-pointer ${
                copied 
                  ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-400"
                  : "bg-[#1E1E1E] hover:bg-[#282828] text-slate-300 border-[#333333] hover:border-[#444]"
              }`}
            >
              {copied ? <Check size={13} className="stroke-3 text-emerald-400" /> : <FileText size={13} className="text-blue-400" />}
              <span>{copied ? "Comanda Copiada!" : "Copiar Texto"}</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-lg shadow-lg shadow-blue-900/10 transition-all duration-200 cursor-pointer"
            >
              <Printer size={13} />
              <span>Imprimir Cupom</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
