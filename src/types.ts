/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Attendance {
  id: string;
  createdAt: string; // ISO format string
  order: string;       // Descrição do pedido
  quantity: number;    // Quantidade do pedido
  notes?: string;      // Observações adicionais
  price?: number;      // Preço unitário (opcional)
  totalPrice?: number; // Preço total (opcional)
}

export interface Client {
  id: string;          // Formato UUID ou timestamp
  name: string;        // Nome do cliente
  phone: string;       // Telefone limpo (apenas números, ex: 11999999999)
  address: string;     // Endereço completo
  attendances: Attendance[];
  updatedAt: string;   // ISO format string para ordenação recente
}

export interface Category {
  id: string;
  prefix: string;      // ex: "PI"
  name: string;        // ex: "Pizzas"
}

export interface Product {
  id: string;
  categoryId: string;  // Vinculado a Category
  code: string;        // ex: "33"
  name: string;        // ex: "Pizza de Calabresa"
  price: number;       // ex: 45.00
}
