/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { User, Phone, MapPin, Check, X, ShieldAlert } from "lucide-react";
import { Client } from "../types";
import { formatPhone, sanitizePhone } from "../utils";

interface ClientFormProps {
  initialPhone?: string;
  clientToEdit?: Client | null;
  onSave: (clientData: { name: string; phone: string; address: string }) => void;
  onCancel?: () => void;
}

export function ClientForm({ initialPhone = "", clientToEdit = null, onSave, onCancel }: ClientFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (clientToEdit) {
      setName(clientToEdit.name);
      setPhone(formatPhone(clientToEdit.phone));
      setAddress(clientToEdit.address);
    } else {
      setName("");
      setPhone(formatPhone(initialPhone));
      setAddress("");
    }
    setError("");
  }, [clientToEdit, initialPhone]);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value;
    const digits = sanitizePhone(rawVal);
    // Limit to 11 digits (Brazilian area code + mobile number)
    if (digits.length <= 11) {
      setPhone(formatPhone(digits));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanName = name.trim();
    const cleanPhone = sanitizePhone(phone);
    const cleanAddress = address.trim();

    if (!cleanName) {
      setError("Por favor, preencha o nome do cliente.");
      return;
    }
    if (cleanPhone.length < 10) {
      setError("O telefone informado deve ter pelo menos 10 dígitos (DDD + Número).");
      return;
    }
    if (!cleanAddress) {
      setError("Por favor, preencha o endereço de entrega completo.");
      return;
    }

    onSave({
      name: cleanName,
      phone: cleanPhone,
      address: cleanAddress
    });
  };

  return (
    <form id="client-registration-form" onSubmit={handleSubmit} className="bg-[#141414] rounded-xl border border-[#262626] p-5 md:p-6 shadow-sm transition-all text-[#E5E5E5]">
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-[#262626]">
        <h3 className="font-display font-semibold text-white text-base">
          {clientToEdit ? "Editar Cadastro do Cliente" : "Cadastrar Novo Cliente"}
        </h3>
        {onCancel && (
          <button 
            type="button" 
            onClick={onCancel}
            className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-rose-950/80 border border-rose-800 rounded-lg text-rose-200 text-xs font-semibold flex items-start gap-2 animate-fade-in">
          <ShieldAlert size={16} className="shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="space-y-4">
        {/* Name Field */}
        <div>
          <label htmlFor="client-name" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Nome Completo do Cliente
          </label>
          <div className="relative rounded-lg shadow-2xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <User size={16} />
            </div>
            <input
              type="text"
              id="client-name"
              required
              placeholder="Ex: João da Silva Santos"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 text-sm bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-hidden rounded-lg transition-all text-white placeholder-slate-500 font-medium"
            />
          </div>
        </div>

        {/* Telephone Field */}
        <div>
          <label htmlFor="client-phone" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Telefone para Contato (WhatsApp)
          </label>
          <div className="relative rounded-lg shadow-2xs">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <Phone size={16} />
            </div>
            <input
              type="text"
              id="client-phone"
              required
              placeholder="Ex: (11) 99999-9999"
              value={phone}
              onChange={handlePhoneChange}
              className="block w-full pl-10 pr-3 py-2.5 text-sm bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-hidden rounded-lg transition-all text-white placeholder-slate-500 font-mono font-medium"
            />
          </div>
        </div>

        {/* Address Field */}
        <div>
          <label htmlFor="client-address" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
            Endereço Completo de Entrega
          </label>
          <div className="relative rounded-lg shadow-2xs">
            <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none text-slate-500">
              <MapPin size={16} className="mt-0.5" />
            </div>
            <textarea
              id="client-address"
              required
              rows={3}
              placeholder="Rua, número, complemento - Bairro, Cidade - UF"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 text-sm bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-hidden rounded-lg transition-all text-white placeholder-slate-500 font-medium resize-none"
            />
          </div>
          <p className="mt-1 text-[10px] text-slate-500">
            Dica: inclua referências ou complementos para facilitar a entrega.
          </p>
        </div>
      </div>

      {/* Buttons */}
      <div className="mt-6 flex items-center gap-3 justify-end border-t border-[#262626] pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-[#1F1F1F] hover:bg-[#262626] rounded-lg border border-[#333333] transition-colors duration-200 shadow-2xs cursor-pointer"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-lg shadow-lg shadow-blue-900/20 transition-all duration-200 cursor-pointer"
        >
          <Check size={14} className="stroke-3" />
          <span>{clientToEdit ? "Salvar Alterações" : "Cadastrar Cliente"}</span>
        </button>
      </div>
    </form>
  );
}
