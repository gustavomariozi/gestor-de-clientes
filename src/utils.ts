/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Client } from "./types";

/**
 * Clean phone string, removing all non-digits
 */
export function sanitizePhone(phone: string): string {
  return phone.replace(/\D/g, "");
}

/**
 * Format phone string to Brazilian standard (11) 99999-9999 or (11) 9999-9999
 */
export function formatPhone(phone: string): string {
  const digits = sanitizePhone(phone);
  
  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 6) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  }
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
}

/**
 * Sample clients to populate database on first load
 */
export const SAMPLE_CLIENTS: Client[] = [
  {
    id: "sample-1",
    name: "Carlos Eduardo Silva",
    phone: "11988887777",
    address: "Rua Amélia Rodrigues, 142, Apto 42 - Vila Mariana, São Paulo - SP",
    updatedAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), // 2 hours ago
    attendances: [
      {
        id: "att-1",
        createdAt: new Date(Date.now() - 3600 * 1000 * 48).toISOString(), // 2 days ago
        order: "Pizza Grande Meio Calabresa / Meio Quatro Queijos + Refrigerante Guaraná 2L",
        quantity: 1,
        notes: "Entregar sem cebola na parte de calabresa. Troco para R$ 100,00."
      },
      {
        id: "att-2",
        createdAt: new Date(Date.now() - 3600 * 1000 * 2).toISOString(), // 2 hours ago
        order: "Porção de Batata Frita Grande com Queijo e Bacon",
        quantity: 2,
        notes: "Pedir para o motoboy buzinar ao chegar pois a campainha está quebrada."
      }
    ]
  },
  {
    id: "sample-2",
    name: "Mariana Oliveira Costa",
    phone: "21977776666",
    address: "Avenida Atlântica, 1024, Bloco B - Copacabana, Rio de Janeiro - RJ",
    updatedAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(), // 1 day ago
    attendances: [
      {
        id: "att-3",
        createdAt: new Date(Date.now() - 3600 * 1000 * 24).toISOString(),
        order: "Açaí na Tigela 500ml com Leite em Pó, Banana e Mel",
        quantity: 1,
        notes: "Enviar colher descartável adicional."
      }
    ]
  },
  {
    id: "sample-3",
    name: "Ana Beatriz Santos",
    phone: "31966665555",
    address: "Rua da Bahia, 850 - Lourdes, Belo Horizonte - MG",
    updatedAt: new Date(Date.now() - 3600 * 1000 * 120).toISOString(), // 5 days ago
    attendances: [
      {
        id: "att-4",
        createdAt: new Date(Date.now() - 3600 * 1000 * 120).toISOString(),
        order: "Hambúrguer Duplo Cheddar Bacon + Batata Rústica Pequena",
        quantity: 1,
        notes: "Ponto da carne bem passado."
      }
    ]
  }
];
