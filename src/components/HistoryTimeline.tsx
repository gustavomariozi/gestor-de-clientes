/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { History, Calendar, Trash2, Edit2, Check, X, FileText, Printer } from "lucide-react";
import { Attendance } from "../types";

interface HistoryTimelineProps {
  attendances: Attendance[];
  onDeleteAttendance: (attendanceId: string) => void;
  onUpdateAttendance: (
    attendanceId: string, 
    updatedOrder: string, 
    updatedQty: number, 
    updatedNotes: string,
    updatedPrice?: number,
    updatedTotalPrice?: number
  ) => void;
  onReprintReceipt?: (attendance: Attendance) => void;
}

export function HistoryTimeline({ 
  attendances = [], 
  onDeleteAttendance, 
  onUpdateAttendance,
  onReprintReceipt
}: HistoryTimelineProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editOrder, setEditOrder] = useState("");
  const [editQty, setEditQty] = useState(1);
  const [editNotes, setEditNotes] = useState("");
  const [editPrice, setEditPrice] = useState("");

  const startEdit = (att: Attendance) => {
    setEditingId(att.id);
    setEditOrder(att.order);
    setEditQty(att.quantity);
    setEditNotes(att.notes || "");
    setEditPrice(att.price !== undefined ? att.price.toString() : "");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const handleUpdate = (id: string) => {
    if (!editOrder.trim()) return;
    const parsedPrice = parseFloat(editPrice.replace(",", "."));
    const priceValue = !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : undefined;
    const totalPriceValue = priceValue !== undefined ? priceValue * editQty : undefined;

    onUpdateAttendance(id, editOrder.trim(), editQty, editNotes.trim(), priceValue, totalPriceValue);
    setEditingId(null);
  };

  // Format date helper
  const formatDate = (isoStr: string) => {
    const date = new Date(isoStr);
    const now = new Date();
    
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();

    const timeOption: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };
    const timeStr = date.toLocaleTimeString('pt-BR', timeOption);

    if (isToday) {
      return `Hoje às ${timeStr}`;
    }
    if (isYesterday) {
      return `Ontem às ${timeStr}`;
    }
    
    const dateOption: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: 'numeric' };
    const dateStr = date.toLocaleDateString('pt-BR', dateOption);
    return `${dateStr} às ${timeStr}`;
  };

  // Sort attendances: newest first
  const sortedAttendances = [...attendances].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="bg-[#141414] rounded-xl border border-[#262626] p-5 md:p-6 shadow-sm text-[#E5E5E5]">
      <div className="border-b border-[#262626] pb-3 mb-5 flex items-center justify-between">
        <h3 className="font-display font-semibold text-white text-sm flex items-center gap-2">
          <History size={16} className="text-slate-400" />
          <span>Histórico de Atendimentos</span>
        </h3>
        <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#1F1F1F] text-slate-300 border border-[#333333] rounded-lg">
          {attendances.length} {attendances.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      {sortedAttendances.length === 0 ? (
        <div className="py-10 text-center">
          <div className="h-12 w-12 bg-[#1C1C1C] rounded-full flex items-center justify-center text-slate-500 mx-auto mb-3">
            <History size={20} />
          </div>
          <p className="text-slate-400 text-xs font-semibold">Nenhum atendimento recente</p>
          <p className="text-slate-500 text-[11px] mt-1.5 max-w-xs mx-auto">Registre um novo atendimento/pedido ao lado para iniciar o histórico deste cliente.</p>
        </div>
      ) : (
        <div className="relative border-l border-[#262626] ml-3 pl-5 space-y-6">
          {sortedAttendances.map((att) => {
            const isEditing = editingId === att.id;

            return (
              <div key={att.id} className="relative group/timeline-item">
                {/* Timeline node circle */}
                <div className="absolute -left-[26px] top-1.5 h-3 w-3 rounded-full bg-[#333333] group-hover/timeline-item:bg-blue-500 border border-[#0A0A0A] transition-colors"></div>

                <div className="bg-[#1C1C1C]/60 hover:bg-[#1C1C1C] border border-[#262626] rounded-lg p-4 transition-all duration-200">
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                    {/* Timestamp badge */}
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-mono font-bold">
                      <Calendar size={12} className="text-slate-500" />
                      <span>{formatDate(att.createdAt)}</span>
                    </div>

                    {/* Actions tools */}
                    {!isEditing && (
                      <div className="flex items-center gap-1.5 md:opacity-0 group-hover/timeline-item:opacity-100 transition-opacity">
                        {deleteConfirmId === att.id ? (
                          <div className="flex items-center gap-2 bg-rose-950/20 border border-rose-900/50 px-2.5 py-1 rounded-lg animate-fade-in text-[10px]">
                            <span className="text-rose-400 font-bold font-sans">Excluir?</span>
                            <button
                              onClick={() => {
                                onDeleteAttendance(att.id);
                                setDeleteConfirmId(null);
                              }}
                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 rounded text-white font-extrabold cursor-pointer text-[10px]"
                            >
                              Sim
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="px-2 py-0.5 bg-[#2a2a2a] hover:bg-[#3a3a3a] rounded text-slate-300 font-bold cursor-pointer text-[10px]"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <>
                            {onReprintReceipt && (
                              <button
                                onClick={() => onReprintReceipt(att)}
                                className="p-1 text-slate-400 hover:text-emerald-400 rounded-md hover:bg-[#1F1F1F] border border-transparent hover:border-[#333333] transition-all cursor-pointer"
                                title="Gerar e Imprimir Comanda"
                              >
                                <Printer size={12} />
                              </button>
                            )}
                            <button
                              onClick={() => startEdit(att)}
                              className="p-1 text-slate-400 hover:text-blue-400 rounded-md hover:bg-[#1F1F1F] border border-transparent hover:border-[#333333] transition-all cursor-pointer"
                              title="Editar registro do pedido"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(att.id)}
                              className="p-1 text-slate-400 hover:text-rose-400 rounded-md hover:bg-[#1F1F1F] border border-transparent hover:border-[#333333] transition-all cursor-pointer"
                              title="Excluir do histórico"
                            >
                              <Trash2 size={12} />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>

                  {isEditing ? (
                    /* Inline Editor Block */
                    <div className="space-y-3 bg-[#1F1F1F] p-3 rounded-lg border border-[#333333] shadow-3xs">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Itens do Pedido</label>
                        <input
                          type="text"
                          value={editOrder}
                          onChange={(e) => setEditOrder(e.target.value)}
                          className="w-full px-2 py-1.5 text-xs bg-[#141414] text-white border border-[#333333] rounded-md focus:border-blue-500 focus:outline-hidden font-medium"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">QTD</label>
                          <input
                            type="number"
                            min="1"
                            value={editQty}
                            onChange={(e) => setEditQty(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full px-2 py-1.5 text-xs bg-[#141414] text-white border border-[#333333] rounded-md focus:border-blue-500 focus:outline-[#1c1c1c] font-mono font-semibold"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Preço Unit. (R$)</label>
                          <input
                            type="text"
                            value={editPrice}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (/^[0-9.,]*$/.test(val)) {
                                setEditPrice(val);
                              }
                            }}
                            className="w-full px-2 py-1.5 text-xs bg-[#141414] text-white border border-[#333333] rounded-md focus:border-blue-500 focus:outline-[#1c1c1c] font-mono font-semibold"
                            placeholder="6,50"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Notas/Anotações</label>
                          <input
                            type="text"
                            value={editNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            className="w-full px-2 py-1.5 text-xs bg-[#141414] text-white border border-[#333333] rounded-md focus:border-blue-500 focus:outline-[#1c1c1c] font-medium text-ellipsis overflow-hidden"
                            placeholder="Fatiado..."
                          />
                        </div>
                      </div>

                      <div className="flex justify-end gap-1.5 pt-1">
                        <button
                          onClick={cancelEdit}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-300 bg-[#141414] hover:bg-[#262626] border border-[#333333] rounded-md cursor-pointer transition-colors"
                        >
                          <X size={10} />
                          <span>Cancelar</span>
                        </button>
                        <button
                          onClick={() => handleUpdate(att.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-md cursor-pointer transition-colors"
                        >
                          <Check size={10} />
                          <span>Salvar</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* General Timeline Display Node */
                    <div>
                      <div className="flex gap-2 items-start">
                        {/* Quantity display badge */}
                        <span className="shrink-0 flex items-center justify-center p-1 px-2 text-xs font-extrabold text-blue-400 bg-blue-950/40 border border-blue-900/30 rounded-lg font-mono">
                          {att.quantity}x
                        </span>
                        
                        <div className="text-xs font-semibold leading-relaxed text-white pt-0.5 select-text flex-1">
                          <p className="whitespace-pre-wrap leading-relaxed">{att.order}</p>
                          {(att.price !== undefined || att.totalPrice !== undefined) && (
                            <div className="mt-2 text-[10px]">
                              <span className="font-mono font-bold text-emerald-400 bg-emerald-950/20 border border-emerald-900/30 px-1.5 py-0.5 rounded-md inline-block">
                                {att.price !== undefined ? `R$ ${att.price.toFixed(2).replace(".", "/un")}` : ""}
                                {att.totalPrice !== undefined && (att.price !== undefined ? " | " : "")}
                                {att.totalPrice !== undefined && `Total do Pedido: R$ ${att.totalPrice.toFixed(2).replace(".", ",")}`}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>

                      {att.notes && (
                        <div className="mt-2.5 pt-2 border-t border-dashed border-[#262626] flex items-start gap-1 pb-0.5">
                          <FileText size={12} className="text-slate-500 mt-0.5 shrink-0" />
                          <p className="text-[11px] font-medium text-slate-400 italic select-text">
                            obs: {att.notes}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
