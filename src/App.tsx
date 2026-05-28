/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { 
  Search, 
  UserPlus, 
  Phone, 
  MapPin, 
  Check, 
  Users, 
  History, 
  X, 
  ArrowLeft,
  AlertCircle,
  Hash
} from "lucide-react";
import { Client, Attendance, Category, Product } from "./types";
import { Header } from "./components/Header";
import { ClientForm } from "./components/ClientForm";
import { OrderForm } from "./components/OrderForm";
import { HistoryTimeline } from "./components/HistoryTimeline";
import { sanitizePhone, formatPhone, SAMPLE_CLIENTS } from "./utils";
import { ReceiptModal } from "./components/ReceiptModal";
import { MenuManager } from "./components/MenuManager";
import { ClientCatalogModal } from "./components/ClientCatalogModal";

export default function App() {
  // --- Core State ---
  const [clients, setClients] = useState<Client[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [isEditingClient, setIsEditingClient] = useState(false);
  const [isAddingNewClient, setIsAddingNewClient] = useState(false);
  
  // Core state for active thermal receipt coupon
  const [activeReceipt, setActiveReceipt] = useState<{ attendance: Attendance; client: Client } | null>(null);
  
  // Custom toast notification state for action feedbacks
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" } | null>(null);

  // --- Menu Cardápio / Products & Category States ---
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isClientCatalogOpen, setIsClientCatalogOpen] = useState(false);

  // --- Initialize and Persist Data ---
  useEffect(() => {
    // 1. Clients Loader
    const rawData = localStorage.getItem("gestor_clientes");
    if (rawData) {
      try {
        const parsed = JSON.parse(rawData);
        if (Array.isArray(parsed)) {
          setClients(parsed);
        } else {
          setClients(SAMPLE_CLIENTS);
        }
      } catch {
        setClients(SAMPLE_CLIENTS);
      }
    } else {
      setClients(SAMPLE_CLIENTS);
      localStorage.setItem("gestor_clientes", JSON.stringify(SAMPLE_CLIENTS));
    }

    // 2. Menu Catalog Lookups Loader
    const DEFAULT_CATEGORIES: Category[] = [
      { id: "cat-1", prefix: "PI", name: "Pizzas" },
      { id: "cat-2", prefix: "BE", name: "Bebidas" },
      { id: "cat-3", prefix: "LA", name: "Lanches" },
      { id: "cat-4", prefix: "SO", name: "Sobremesas" }
    ];

    const DEFAULT_PRODUCTS: Product[] = [
      { id: "prod-1", categoryId: "cat-1", code: "33", name: "Pizza de Calabresa", price: 45.00 },
      { id: "prod-2", categoryId: "cat-1", code: "34", name: "Pizza de Muçarela", price: 42.00 },
      { id: "prod-3", categoryId: "cat-2", code: "10", name: "Coca-Cola 2L", price: 12.00 },
      { id: "prod-4", categoryId: "cat-3", code: "01", name: "X-Burger Especial com Fritas", price: 28.50 },
      { id: "prod-5", categoryId: "cat-4", code: "05", name: "Pudim de Leite Condensado", price: 15.00 }
    ];

    const rawCats = localStorage.getItem("gestor_categorias");
    if (rawCats) {
      try {
        const parsed = JSON.parse(rawCats);
        if (Array.isArray(parsed)) {
          setCategories(parsed);
        } else {
          setCategories(DEFAULT_CATEGORIES);
        }
      } catch {
        setCategories(DEFAULT_CATEGORIES);
      }
    } else {
      setCategories(DEFAULT_CATEGORIES);
      localStorage.setItem("gestor_categorias", JSON.stringify(DEFAULT_CATEGORIES));
    }

    const rawProds = localStorage.getItem("gestor_produtos");
    if (rawProds) {
      try {
        const parsed = JSON.parse(rawProds);
        if (Array.isArray(parsed)) {
          setProducts(parsed);
        } else {
          setProducts(DEFAULT_PRODUCTS);
        }
      } catch {
        setProducts(DEFAULT_PRODUCTS);
      }
    } else {
      setProducts(DEFAULT_PRODUCTS);
      localStorage.setItem("gestor_produtos", JSON.stringify(DEFAULT_PRODUCTS));
    }
  }, []);

  // Sync state changes to localStorage
  const saveClientsToDatabase = (updatedClients: Client[]) => {
    setClients(updatedClients);
    localStorage.setItem("gestor_clientes", JSON.stringify(updatedClients));
  };

  // --- Toast/Notification Trigger ---
  const triggerToast = (message: string, type: "success" | "info" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // --- Computed client selection ---
  const selectedClient = useMemo(() => {
    if (!selectedClientId) return null;
    return clients.find(c => c.id === selectedClientId) || null;
  }, [selectedClientId, clients]);

  // Clean version of active search query
  const sanitizedQuery = useMemo(() => sanitizePhone(searchQuery), [searchQuery]);

  // Try to find an exact phone matcher in local database
  useEffect(() => {
    const queryDigits = sanitizePhone(searchQuery);
    if (queryDigits.length >= 8) {
      const match = clients.find(c => sanitizePhone(c.phone) === queryDigits);
      if (match) {
        setSelectedClientId(match.id);
        setIsAddingNewClient(false);
        setIsEditingClient(false);
      }
    }
  }, [searchQuery, clients]);

  // Partial match list based on current active search (checks name or phone digits)
  const searchSuggestions = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const term = searchQuery.toLowerCase().trim();
    const queryDigits = sanitizePhone(term);

    return clients.filter(c => {
      // Suggest if name has characters or sanitized phone has digits
      const phoneDigits = sanitizePhone(c.phone);
      return (
        c.name.toLowerCase().includes(term) ||
        (queryDigits && phoneDigits.includes(queryDigits))
      );
    }).slice(0, 5); // Limit suggestions to top 5 for neatness
  }, [searchQuery, clients]);

  // --- Handlers ---
  
  // Backup import merged with current data
  const handleImportDatabase = (imported: Client[]) => {
    // Basic deduplication & formatting safeguard
    const cleanImported = imported.map(client => ({
      ...client,
      phone: sanitizePhone(client.phone),
      attendances: client.attendances || [],
      updatedAt: client.updatedAt || new Date().toISOString()
    }));
    saveClientsToDatabase(cleanImported);
    setSelectedClientId(null);
    setSearchQuery("");
  };

  // Create or edit Client Details
  const handleSaveClientDetails = (data: { name: string; phone: string; address: string }) => {
    if (isEditingClient && selectedClient) {
      // Edit mode
      const updated = clients.map(c => {
        if (c.id === selectedClient.id) {
          return {
            ...c,
            name: data.name,
            phone: data.phone,
            address: data.address,
            updatedAt: new Date().toISOString()
          };
        }
        return c;
      });
      saveClientsToDatabase(updated);
      setIsEditingClient(false);
      triggerToast("Cadastro atualizado com sucesso!");
    } else {
      // Creation mode
      const newId = `client-${Date.now()}`;
      const newClient: Client = {
        id: newId,
        name: data.name,
        phone: data.phone,
         address: data.address,
        attendances: [],
        updatedAt: new Date().toISOString()
      };
      
      const updated = [newClient, ...clients];
      saveClientsToDatabase(updated);
      setSelectedClientId(newId);
      setIsAddingNewClient(false);
       setSearchQuery(""); // clear search querying after selecting
      triggerToast("Cliente cadastrado com sucesso!");
    }
  };

  // Delete a Client and their entire history
  const handleDeleteClient = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (!client) return;
    
    const updated = clients.filter(c => c.id !== clientId);
    saveClientsToDatabase(updated);
    if (selectedClientId === clientId) {
      setSelectedClientId(null);
    }
    triggerToast("Cadastro removido com sucesso!");
  };

  // Add Attendance/Order to selected client
  const handleAddOrder = (orderData: { order: string; quantity: number; notes: string; price?: number; totalPrice?: number }) => {
    if (!selectedClient) return;

    const newAttendance: Attendance = {
      id: `att-${Date.now()}`,
      createdAt: new Date().toISOString(),
      order: orderData.order,
      quantity: orderData.quantity,
      notes: orderData.notes || undefined,
      price: orderData.price,
      totalPrice: orderData.totalPrice
    };

    const updated = clients.map(c => {
      if (c.id === selectedClient.id) {
        return {
          ...c,
          attendances: [...(c.attendances || []), newAttendance],
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveClientsToDatabase(updated);
    
    // Automatically load visual comanda receipt right after adding to log
    setActiveReceipt({
      attendance: newAttendance,
      client: selectedClient
    });

    triggerToast("Atendimento registrado e comanda gerada!");
  };

  // Delete specific Attendance from History
  const handleDeleteAttendance = (attendanceId: string) => {
    if (!selectedClient) return;

    const updated = clients.map(c => {
      if (c.id === selectedClient.id) {
        return {
          ...c,
          attendances: c.attendances.filter(a => a.id !== attendanceId),
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveClientsToDatabase(updated);
    triggerToast("Pedido removido com sucesso!");
  };

  // Edit/Update historic attendance
  const handleUpdateAttendance = (
    attendanceId: string, 
    updatedOrder: string, 
    updatedQty: number, 
    updatedNotes: string,
    updatedPrice?: number,
    updatedTotalPrice?: number
  ) => {
    if (!selectedClient) return;

    const updated = clients.map(c => {
      if (c.id === selectedClient.id) {
        return {
          ...c,
          attendances: c.attendances.map(a => {
            if (a.id === attendanceId) {
              return {
                ...a,
                order: updatedOrder,
                quantity: updatedQty,
                notes: updatedNotes || undefined,
                price: updatedPrice,
                totalPrice: updatedTotalPrice
              };
            }
            return a;
          }),
          updatedAt: new Date().toISOString()
        };
      }
      return c;
    });

    saveClientsToDatabase(updated);
    triggerToast("Pedido atualizado!");
  };

  const handlePhoneInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = sanitizePhone(raw);
    
    // Only set formatted phone input
    if (digits.length <= 11) {
      setSearchQuery(formatPhone(digits));
    } else {
      setSearchQuery(raw);
    }
  };

  return (
    <div id="application-container" className="min-h-screen bg-[#0A0A0A] flex flex-col font-sans antialiased text-[#E5E5E5]">
      
      {/* Header with DB stats & backup */}
      <Header 
        clients={clients} 
        onImport={handleImportDatabase} 
        onOpenMenuManager={() => setIsMenuOpen(true)} 
        onOpenClientCatalog={() => setIsClientCatalogOpen(true)}
      />

      {/* Main Layout Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 space-y-6">
        
        {/* Search Bar - Center Focused and Prominent */}
        <div id="search-section" className="bg-[#141414] rounded-xl border border-[#262626] p-4 md:p-6 shadow-sm transition-all focus-within:border-blue-500/50">
          <label htmlFor="main-phone-search" className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
            Pesquisa Rápida por Telefone
          </label>
          
          <div className="flex flex-col md:flex-row items-stretch gap-3">
            {/* Main Phone Search Input */}
            <div className="relative flex-1 rounded-lg">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                <Search size={18} className="stroke-2" />
              </div>
              <input
                id="main-phone-search"
                type="text"
                placeholder="Cole ou digite o telefone do cliente (Ex: 11999999999)"
                value={searchQuery}
                onChange={handlePhoneInputChange}
                className="block w-full pl-11 pr-4 py-3.5 text-base md:text-sm bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-hidden rounded-xl transition-all font-mono font-medium text-white tracking-wide placeholder-slate-500"
              />
              {searchQuery && (
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedClientId(null);
                    setIsAddingNewClient(false);
                    setIsEditingClient(false);
                  }}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Quick Register Trigger */}
            <button
              id="btn-trigger-register-manual"
              type="button"
              onClick={() => {
                setSelectedClientId(null);
                setIsAddingNewClient(true);
                setIsEditingClient(false);
              }}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-blue-400 hover:text-white bg-blue-950/40 hover:bg-blue-600 rounded-xl transition-all duration-200 cursor-pointer border border-blue-900/40 shadow-2xs"
            >
              <UserPlus size={16} />
              <span>Novo Cliente</span>
            </button>
          </div>

          {/* Quick partial search Suggestions dropdown */}
          {searchSuggestions.length > 0 && !selectedClient && !isAddingNewClient && (
            <div className="mt-3 border border-[#262626] rounded-xl bg-[#141414] shadow-md overflow-hidden animate-fade-in divide-y divide-[#262626]">
              <div className="px-4 py-2 bg-[#1C1C1C] text-[10px] uppercase font-bold tracking-widest text-slate-450">
                Sugestões Encontradas
              </div>
              {searchSuggestions.map(s => (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedClientId(s.id);
                    setSearchQuery("");
                  }}
                  className="w-full text-left px-4 py-3 hover:bg-[#1E1E1E] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-xs text-white block truncate">{s.name}</span>
                    <span className="font-mono text-[10px] text-slate-400 flex items-center gap-1 mt-1">
                      <Phone size={10} className="text-slate-500" /> {formatPhone(s.phone)}
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-blue-400 bg-blue-950/40 border border-blue-900/40 px-2.5 py-1 rounded-md shrink-0">
                    Selecionar
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* If the user type a valid size phone, and no client is matched */}
          {sanitizedQuery.length >= 8 && !selectedClient && !isAddingNewClient && (
            <div className="mt-4 p-4 bg-blue-950/20 rounded-xl border border-blue-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
              <div className="flex items-start gap-2.5">
                <AlertCircle size={18} className="text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-white">Telefone não cadastrado</h4>
                  <p className="text-[11px] text-slate-400 font-medium font-sans">Nenhum cliente possui o número <strong className="font-mono text-blue-400">{searchQuery}</strong>.</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsAddingNewClient(true);
                  setIsEditingClient(false);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-lg shadow-sm cursor-pointer transition-colors"
              >
                <UserPlus size={14} />
                <span>Registrar este Cliente</span>
              </button>
            </div>
          )}
        </div>

        {/* Dynamic Display Grid */}
        {selectedClient && !isAddingNewClient && !isEditingClient ? (
          /* WHENEVER CUSTOMER IS SELECTED: Render OrderForm larger (col-span-8) and history timeline (col-span-4) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
            {/* LARGE LEFT AREA: OrderForm (Col duration span 8 - larger) */}
            <div className="lg:col-span-8 space-y-6">
              <OrderForm
                client={selectedClient}
                categories={categories}
                products={products}
                onAddOrder={handleAddOrder}
                onEditClientClick={() => setIsEditingClient(true)}
              />
            </div>

            {/* RIGHT AREA: History of current Client (Col duration span 4) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="flex justify-between items-center mb-1">
                <button
                  onClick={() => {
                    setSelectedClientId(null);
                    setSearchQuery("");
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>Voltar ao Início</span>
                </button>
              </div>
              <HistoryTimeline
                attendances={selectedClient.attendances || []}
                onDeleteAttendance={handleDeleteAttendance}
                onUpdateAttendance={handleUpdateAttendance}
                onReprintReceipt={(att) => setActiveReceipt({ attendance: att, client: selectedClient })}
              />
            </div>
          </div>
        ) : (
          /* WHENEVER NO CLIENT IS SELECTED OR IN REGISTRATION FLOW */
          <div className="max-w-3xl mx-auto w-full space-y-6 animate-fade-in">
            {isAddingNewClient || isEditingClient ? (
              <div className="space-y-4">
                <button
                  onClick={() => {
                    setIsAddingNewClient(false);
                    setIsEditingClient(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft size={14} className="stroke-2" />
                  <span>Voltar ao painel de busca</span>
                </button>
                <ClientForm
                  initialPhone={sanitizedQuery}
                  clientToEdit={isEditingClient ? selectedClient : null}
                  onSave={handleSaveClientDetails}
                  onCancel={() => {
                    setIsAddingNewClient(false);
                    setIsEditingClient(false);
                  }}
                />
              </div>
            ) : (
              <div className="bg-[#141414] rounded-xl border border-[#262626] p-8 shadow-sm text-center space-y-6">
                <div className="h-14 w-14 bg-blue-950/30 text-blue-400 border border-blue-900/40 rounded-full flex items-center justify-center mx-auto shadow-xs">
                  <Hash size={24} className="stroke-2" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="font-display font-medium text-white text-base">Pronto para Atendimento</h3>
                  <p className="text-slate-400 text-xs max-w-lg mx-auto leading-relaxed">
                    Você pode pesquisar um cliente digitando o telefone no campo de busca acima. 
                    Se preferir, use as ações rápidas abaixo para começar:
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md mx-auto pt-2">
                  <button
                    onClick={() => setIsClientCatalogOpen(true)}
                    className="flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-md shadow-blue-900/10 cursor-pointer"
                  >
                    <Users size={16} />
                    <span>Catálogo de Clientes</span>
                  </button>

                  <button
                    onClick={() => {
                      setSelectedClientId(null);
                      setIsAddingNewClient(true);
                      setIsEditingClient(false);
                    }}
                    className="flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#333333] rounded-xl transition-all cursor-pointer"
                  >
                    <UserPlus size={16} className="text-blue-400" />
                    <span>Novo Cadastro</span>
                  </button>
                </div>

                <div className="pt-6 border-t border-[#262626] text-left max-w-md mx-auto">
                  <span className="block font-bold text-blue-400 uppercase tracking-wider text-[9px] mb-2 font-mono">Como usar o painel inteligente:</span>
                  <div className="text-[11px] text-slate-400 space-y-2 leading-relaxed">
                    <p>• <strong>Telefone Salvo:</strong> Ao digitar um telefone já registrado, ele abre os controles de pedidos imediatamente.</p>
                    <p>• <strong>Novo WhatsApp:</strong> Digite um telefone inédito e clique em <i>"Registrar este Cliente"</i> para salvar em segundos.</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </main>

      {/* Thermal Receipt Print Dialog Modal */}
      {activeReceipt && (
        <ReceiptModal
          attendance={activeReceipt.attendance}
          client={activeReceipt.client}
          onClose={() => setActiveReceipt(null)}
        />
      )}

      {/* Product & Code Cardápio manager overlay drawer */}
      {isMenuOpen && (
        <MenuManager
          categories={categories}
          products={products}
          onSaveCategories={(updated) => {
            setCategories(updated);
            localStorage.setItem("gestor_categorias", JSON.stringify(updated));
          }}
          onSaveProducts={(updated) => {
            setProducts(updated);
            localStorage.setItem("gestor_produtos", JSON.stringify(updated));
          }}
          onClose={() => setIsMenuOpen(false)}
        />
      )}

      {/* Client Catalog overlay drawer modal */}
      {isClientCatalogOpen && (
        <ClientCatalogModal
          clients={clients}
          onSelectClient={(client) => {
            setSelectedClientId(client.id);
            setSearchQuery("");
            setIsAddingNewClient(false);
            setIsEditingClient(false);
          }}
          onDeleteClient={handleDeleteClient}
          onClose={() => setIsClientCatalogOpen(false)}
        />
      )}

      {/* Floating Action Notifications Block */}
      {toast && (
        <div 
          id="action-toast-notification" 
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 bg-[#1F1F1F] border border-[#262626] text-white rounded-xl shadow-xl animate-fade-in text-xs font-semibold"
        >
          <span className="flex h-2 w-2 rounded-full bg-blue-400"></span>
          <span>{toast.message}</span>
        </div>
      )}

      {/* Footer styled as professional system utility summary */}
      <footer className="py-6 border-t border-[#262626] bg-[#0F0F0F] mt-12 text-slate-400 text-[11px] font-medium">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Status do Sistema: Ativo</span>
          </div>
          <div>
            <span>Gestor de Clientes local • Salvo automaticamente no navegador</span>
          </div>
          <div className="text-slate-500 font-mono">
            <span>v1.2.0-stable</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
