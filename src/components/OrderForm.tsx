/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { ShoppingBag, Plus, Minus, FileText, Check, MapPin, Edit3, Search, X, Tag, Trash2 } from "lucide-react";
import { Client, Category, Product } from "../types";
import { formatPhone } from "../utils";

interface OrderFormProps {
  client: Client;
  categories: Category[];
  products: Product[];
  onAddOrder: (orderData: { order: string; quantity: number; notes: string; price?: number; totalPrice?: number }) => void;
  onEditClientClick: () => void;
}

interface BasketItem {
  id: string;
  name: string;
  code?: string;
  quantity: number;
  price: number;
  notes?: string;
}

export function OrderForm({ client, categories, products, onAddOrder, onEditClientClick }: OrderFormProps) {
  const [order, setOrder] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [itemNotes, setItemNotes] = useState("");
  const [error, setError] = useState("");
  const [priceInput, setPriceInput] = useState("");
  
  // Basket State for Multi-Item Orders
  const [basket, setBasket] = useState<BasketItem[]>([]);

  // Fast product code lookup states
  const [lookupQuery, setLookupQuery] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedProductCode, setSelectedProductCode] = useState("");

  // Pizza Meio a Meio states
  const [isMeioAMeio, setIsMeioAMeio] = useState(false);
  const [flavor1, setFlavor1] = useState<Product | null>(null);
  const [flavor1Query, setFlavor1Query] = useState("");
  const [flavor2, setFlavor2] = useState<Product | null>(null);
  const [flavor2Query, setFlavor2Query] = useState("");

  const handleIncrement = () => setQuantity(q => q + 1);
  const handleDecrement = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  // Compute lookup suggestions
  const lookupSuggestions = useMemo(() => {
    const q = lookupQuery.toLowerCase().trim();
    if (!q) return [];

    return products.filter((prod) => {
      const cat = categories.find((c) => c.id === prod.categoryId);
      const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q) ||
        fullCode.startsWith(q) ||
        fullCode.includes(q)
      );
    }).slice(0, 5); // top 5
  }, [lookupQuery, products, categories]);

  // General pizza list filter
  const pizzaCatalog = useMemo(() => {
    return products.filter((prod) => {
      const cat = categories.find((c) => c.id === prod.categoryId);
      const categoryName = cat?.name.toLowerCase() || "";
      const prefix = cat?.prefix?.toLowerCase() || "";
      return (
        categoryName.includes("pizza") ||
        prefix === "pi" ||
        prod.name.toLowerCase().includes("pizza")
      );
    });
  }, [products, categories]);

  // Auto suggestions for flavor 1
  const flavor1Suggestions = useMemo(() => {
    const q = flavor1Query.toLowerCase().trim();
    if (!q) return [];
    const list = pizzaCatalog.length > 0 ? pizzaCatalog : products;
    return list.filter((prod) => {
      const cat = categories.find((c) => c.id === prod.categoryId);
      const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q) ||
        fullCode.startsWith(q) ||
        fullCode.includes(q)
      );
    }).slice(0, 5);
  }, [flavor1Query, pizzaCatalog, products, categories]);

  // Auto suggestions for flavor 2
  const flavor2Suggestions = useMemo(() => {
    const q = flavor2Query.toLowerCase().trim();
    if (!q) return [];
    const list = pizzaCatalog.length > 0 ? pizzaCatalog : products;
    return list.filter((prod) => {
      const cat = categories.find((c) => c.id === prod.categoryId);
      const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
      return (
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q) ||
        fullCode.startsWith(q) ||
        fullCode.includes(q)
      );
    }).slice(0, 5);
  }, [flavor2Query, pizzaCatalog, products, categories]);

  const handleSelectProduct = (prod: Product, cat?: Category) => {
    setSelectedProduct(prod);
    const fullCode = cat ? `${cat.prefix}${prod.code}` : prod.code;
    setSelectedProductCode(fullCode);
    setOrder(prod.name);
    setPriceInput(prod.price.toString());
    setLookupQuery(""); // Clear lookup search
  };

  const handleDeselectProduct = () => {
    setSelectedProduct(null);
    setSelectedProductCode("");
    setOrder("");
    setPriceInput("");
  };

  const handleClearLookup = () => {
    setLookupQuery("");
  };

  const handleLookupKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault(); // Stop standard form submission
      const q = lookupQuery.toLowerCase().trim();
      if (!q) return;

      if (lookupSuggestions.length > 0) {
        // Look for exact code match if possible amongst suggestions
        let chosen = lookupSuggestions.find((prod) => {
          const cat = categories.find((c) => c.id === prod.categoryId);
          const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
          return fullCode === q || prod.code.toLowerCase() === q;
        });

        if (!chosen) {
          chosen = lookupSuggestions[0];
        }

        const cat = categories.find((c) => c.id === chosen.categoryId);
        const fullCode = cat ? `${cat.prefix}${chosen.code}` : chosen.code;

        // Directly add this item to the basket with the defined quantity & reset the input!
        const newItem: BasketItem = {
          id: `basket-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name: chosen.name,
          code: fullCode,
          quantity: quantity,
          price: chosen.price,
          notes: itemNotes.trim() || undefined
        };

        setBasket(prev => [...prev, newItem]);
        
        // Reset inputs
        setOrder("");
        setQuantity(1);
        setPriceInput("");
        setItemNotes("");
        setSelectedProduct(null);
        setSelectedProductCode("");
        setLookupQuery("");
        setError("");
      } else {
        setError(`Nenhum item correspondente ao termo "${lookupQuery}" foi encontrado.`);
      }
    }
  };

  const handleFlavor1KeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = flavor1Query.toLowerCase().trim();
      if (!q) return;

      if (flavor1Suggestions.length > 0) {
        let chosen = flavor1Suggestions.find((prod) => {
          const cat = categories.find((c) => c.id === prod.categoryId);
          const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
          return fullCode === q || prod.code.toLowerCase() === q;
        });

        if (!chosen) {
          chosen = flavor1Suggestions[0];
        }

        setFlavor1(chosen);
        setFlavor1Query("");
        // Instantly focus flavor 2 select
        setTimeout(() => {
          document.getElementById("flavor-2-select")?.focus();
        }, 50);
      }
    }
  };

  const handleFlavor2KeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const q = flavor2Query.toLowerCase().trim();
      if (!q) return;

      if (flavor2Suggestions.length > 0) {
        let chosen = flavor2Suggestions.find((prod) => {
          const cat = categories.find((c) => c.id === prod.categoryId);
          const fullCode = cat ? `${cat.prefix}${prod.code}`.toLowerCase() : "";
          return fullCode === q || prod.code.toLowerCase() === q;
        });

        if (!chosen) {
          chosen = flavor2Suggestions[0];
        }

        setFlavor2(chosen);
        setFlavor2Query("");
      }
    }
  };

  // Add currently entered item to the shopping basket
  const handleAddToBasket = () => {
    setError("");

    if (isMeioAMeio) {
      if (!flavor1 || !flavor2) {
        setError("Por favor, selecione ambos os sabores (Metade 1 e Metade 2) para montar a pizza meio a meio.");
        return;
      }

      const calculatedPrice = Math.max(flavor1.price, flavor2.price);
      
      const formatFlavorName = (name: string) => {
        let clean = name.trim();
        if (clean.toLowerCase().startsWith("pizza de ")) {
          clean = clean.substring(9);
        } else if (clean.toLowerCase().startsWith("pizza ")) {
          clean = clean.substring(6);
        }
        return clean.toUpperCase();
      };

      const name1 = formatFlavorName(flavor1.name);
      const name2 = formatFlavorName(flavor2.name);
      const combinedName = `PIZZA MEIO A MEIO:\n   • METADE: ${name1}\n   • METADE: ${name2}`;

      const cat1 = categories.find(c => c.id === flavor1.categoryId);
      const fullCode1 = cat1 ? `${cat1.prefix}${flavor1.code}` : flavor1.code;
      const cat2 = categories.find(c => c.id === flavor2.categoryId);
      const fullCode2 = cat2 ? `${cat2.prefix}${flavor2.code}` : flavor2.code;
      const combinedCode = `${fullCode1}/${fullCode2}`;

      const newItem: BasketItem = {
        id: `basket-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        name: combinedName,
        code: combinedCode,
        quantity,
        price: calculatedPrice,
        notes: itemNotes.trim() || undefined
      };

      setBasket(prev => [...prev, newItem]);

      // Reset meio a meio inputs
      setFlavor1(null);
      setFlavor1Query("");
      setFlavor2(null);
      setFlavor2Query("");
      setQuantity(1);
      setItemNotes("");
      return;
    }

    const cleanOrder = order.trim();
    if (!cleanOrder) {
      setError("Por favor, digite o nome do item ou selecione um produto no buscador antes de adicionar.");
      return;
    }

    const parsedPrice = parseFloat(priceInput.replace(",", "."));
    const priceValue = !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;

    const newItem: BasketItem = {
      id: `basket-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: cleanOrder,
      code: selectedProductCode || undefined,
      quantity,
      price: priceValue,
      notes: itemNotes.trim() || undefined
    };

    setBasket(prev => [...prev, newItem]);

    // Reset item inputs so user can directly select or type other items (Soda, Water, Pizza, etc.)
    setOrder("");
    setQuantity(1);
    setPriceInput("");
    setItemNotes("");
    setSelectedProduct(null);
    setSelectedProductCode("");
    setLookupQuery("");
  };

  // Submits the whole basket to history
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    let currentBasket = [...basket];

    if (isMeioAMeio) {
      if (flavor1 && flavor2) {
        const calculatedPrice = Math.max(flavor1.price, flavor2.price);
        const formatFlavorName = (name: string) => {
          let clean = name.trim();
          if (clean.toLowerCase().startsWith("pizza de ")) {
            clean = clean.substring(9);
          } else if (clean.toLowerCase().startsWith("pizza ")) {
            clean = clean.substring(6);
          }
          return clean.toUpperCase();
        };
        const name1 = formatFlavorName(flavor1.name);
        const name2 = formatFlavorName(flavor2.name);
        const combinedName = `PIZZA MEIO A MEIO:\n   • METADE: ${name1}\n   • METADE: ${name2}`;

        const cat1 = categories.find(c => c.id === flavor1.categoryId);
        const fullCode1 = cat1 ? `${cat1.prefix}${flavor1.code}` : flavor1.code;
        const cat2 = categories.find(c => c.id === flavor2.categoryId);
        const fullCode2 = cat2 ? `${cat2.prefix}${flavor2.code}` : flavor2.code;
        const combinedCode = `${fullCode1}/${fullCode2}`;

        const tempItem: BasketItem = {
          id: `basket-temp-${Date.now()}`,
          name: combinedName,
          code: combinedCode,
          quantity,
          price: calculatedPrice,
          notes: itemNotes.trim() || undefined
        };
        currentBasket.push(tempItem);
      }
    } else {
      const cleanOrder = order.trim();
      if (cleanOrder) {
        const parsedPrice = parseFloat(priceInput.replace(",", "."));
        const priceValue = !isNaN(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0;
        
        const tempItem: BasketItem = {
          id: `basket-temp-${Date.now()}`,
          name: cleanOrder,
          code: selectedProductCode || undefined,
          quantity,
          price: priceValue,
          notes: itemNotes.trim() || undefined
        };
        currentBasket.push(tempItem);
      }
    }

    if (currentBasket.length === 0) {
      if (isMeioAMeio && (!flavor1 || !flavor2)) {
        setError("Selecione ambos os sabores ou adicione itens à sacola antes de registrar o pedido.");
      } else {
        setError("Adicione pelo menos um item à sacola para poder registrar o pedido.");
      }
      return;
    }

    // Compile nice multiline list of items showing unit price & total of each with spacious double newlines
    const compiledOrderDescription = currentBasket.map(item => {
      const notesStr = item.notes ? `\n   ↳ Obs: ${item.notes}` : "";
      const unitPriceFormatted = item.price.toFixed(2).replace(".", ",");
      const subtotalFormatted = (item.price * item.quantity).toFixed(2).replace(".", ",");
      return `${item.quantity}X ${item.name.toUpperCase()}${notesStr}\n   (R$ ${unitPriceFormatted} un | Subtotal: R$ ${subtotalFormatted})`;
    }).join("\n\n");

    const totalQty = currentBasket.reduce((sum, item) => sum + item.quantity, 0);
    const totalOrderPrice = currentBasket.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    onAddOrder({
      order: compiledOrderDescription,
      quantity: totalQty,
      notes: notes.trim(),
      price: undefined, // Individual prices are documented inline in the multiline descriptor
      totalPrice: totalOrderPrice
    });

    // Reset entirely
    setBasket([]);
    setOrder("");
    setQuantity(1);
    setNotes("");
    setItemNotes("");
    setPriceInput("");
    setSelectedProduct(null);
    setSelectedProductCode("");
    setLookupQuery("");
    setFlavor1(null);
    setFlavor1Query("");
    setFlavor2(null);
    setFlavor2Query("");
  };

  return (
    <div className="bg-[#141414] rounded-xl border border-[#262626] p-5 md:p-6 shadow-sm text-[#E5E5E5] font-sans">
      
      {/* Target Client Profile Card inside order form */}
      <div className="bg-[#1C1C1C] border border-[#262626] rounded-xl p-4 mb-5 relative group">
        <div className="flex justify-between items-start">
          <div>
            <span className="inline-block text-[10px] uppercase font-bold tracking-widest text-[#3B82F6] bg-blue-950/40 border border-blue-900/35 px-2.5 py-0.5 rounded-full mb-1.5 font-sans">
              Cliente Selecionado
            </span>
            <h4 id="selected-client-display-name" className="font-display font-bold text-white text-base">
              {client.name}
            </h4>
            <p className="font-mono text-xs font-semibold text-slate-400 mt-1">
              📞 {formatPhone(client.phone)}
            </p>
          </div>
          
          <button
            id="btn-edit-selected-client"
            type="button"
            onClick={onEditClientClick}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white bg-[#1F1F1F] border border-[#333333] hover:border-blue-500/50 rounded-lg transition-all duration-200 cursor-pointer shadow-3xs font-sans"
            title="Editar cadastro do cliente"
          >
            <Edit3 size={12} className="text-blue-400" />
            <span>Editar</span>
          </button>
        </div>

        <div className="mt-3 pt-3 border-t border-[#262626] flex items-start gap-1.5 text-slate-300">
          <MapPin size={14} className="text-slate-500 shrink-0 mt-0.5" />
          <p className="text-xs font-medium leading-relaxed font-sans">
            <span className="text-slate-500 font-semibold block uppercase tracking-wider text-[9px] mb-1">Endereço de Entrega</span>
            {client.address}
          </p>
        </div>
      </div>

      {/* Actual Order Entry Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="border-b border-[#262626] pb-2">
          <h3 className="font-display font-semibold text-white text-sm flex items-center gap-2">
            <ShoppingBag size={16} className="text-blue-500" />
            <span>Montar e Lançar Pedidos</span>
          </h3>
        </div>

        {error && (
          <div className="p-3 bg-rose-950/80 border border-rose-850 rounded-lg text-rose-200 text-xs font-semibold animate-fade-in font-sans">
            {error}
          </div>
        )}

        {/* Input Mode Selector Tab */}
        <div className="flex bg-[#121212] p-1 border border-[#262626] rounded-xl">
          <button
            type="button"
            onClick={() => {
              setIsMeioAMeio(false);
              setError("");
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              !isMeioAMeio
                ? "bg-blue-600 text-white shadow-md font-extrabold"
                : "text-slate-400 hover:text-white hover:bg-[#1C1C1C]"
            }`}
          >
            <span>🥤 Item Individual</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsMeioAMeio(true);
              setError("");
            }}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              isMeioAMeio
                ? "bg-blue-600 text-white shadow-md font-extrabold"
                : "text-slate-400 hover:text-white hover:bg-[#1C1C1C]"
            }`}
          >
            <span>🍕 Pizza Meio a Meio</span>
          </button>
        </div>

        {/* Toggle Mode Content */}
        {!isMeioAMeio ? (
          /* SINGLE ITEM INPUT FLOW */
          <div className="space-y-4 animate-fade-in">
            {/* Dynamic Product Code Lookup Tool */}
            <div className="relative">
              <label htmlFor="product-code-lookup" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex justify-between items-center font-sans">
                <span>Atalho: Buscar Produto do Cardápio</span>
                <span className="font-mono text-[9px] text-blue-400 normal-case bg-blue-950/30 px-1.5 py-0.5 border border-blue-900/35 rounded-md">Código ou Nome</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Search size={14} />
                </div>
                <input
                  type="text"
                  id="product-code-lookup"
                  placeholder="Digite código ou descrição (Ex: PI33 ou Pizza)..."
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  onKeyDown={handleLookupKeyDown}
                  className="block w-full pl-9 pr-8 py-2 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 rounded-lg text-white font-medium placeholder-slate-500 transition-all focus:outline-hidden font-sans"
                />
                {lookupQuery && (
                  <button
                    type="button"
                    onClick={handleClearLookup}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Core Autocomplete List Overlay */}
              {lookupSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-[#171717] border border-[#262626] rounded-lg shadow-xl divide-y divide-[#262626] max-h-48 overflow-y-auto custom-scrollbar">
                  {lookupSuggestions.map((prod) => {
                    const cat = categories.find(c => c.id === prod.categoryId);
                    const fullCode = cat ? `${cat.prefix}${prod.code}` : prod.code;
                    return (
                      <button
                        key={prod.id}
                        type="button"
                        onClick={() => handleSelectProduct(prod, cat)}
                        className="w-full text-left p-2.5 hover:bg-[#1E1E1E] transition-colors flex justify-between items-center text-xs cursor-pointer"
                      >
                        <div>
                          <span className="font-mono font-bold text-blue-400 bg-blue-950/30 px-1.5 py-0.5 border border-blue-900/40 rounded mr-2 shrink-0">
                            {fullCode}
                          </span>
                          <span className="text-white font-medium font-sans">{prod.name}</span>
                        </div>
                        <span className="text-emerald-400 font-bold font-mono">
                          R$ {prod.price.toFixed(2).replace(".", ",")}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Linked product alert display */}
            {selectedProduct && (
              <div className="p-3 bg-emerald-950/10 border border-emerald-900/35 rounded-lg flex items-center justify-between text-xs animate-fade-in font-sans">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 rounded-full bg-emerald-400 shrink-0"></span>
                  <div>
                    <p className="font-medium text-white font-sans">
                      Produto Aplicado: <strong className="font-mono font-bold text-emerald-400">[{selectedProductCode}] {selectedProduct.name}</strong>
                    </p>
                    <p className="text-[10px] text-slate-450 font-mono mt-0.5 font-semibold">
                      Preço do Cardápio: R$ {selectedProduct.price.toFixed(2).replace(".", ",")}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleDeselectProduct}
                  className="text-slate-500 hover:text-rose-450 p-1 cursor-pointer"
                  title="Desvincular produto"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Order Items Description (Manual or populated) */}
            <div>
              <label htmlFor="order-description" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
                Descrição do Item Atual
              </label>
              <input
                type="text"
                id="order-description"
                placeholder="Nome do produto (Ex: Pizza de Calabresa, Coca-Cola 2L)..."
                value={order}
                onChange={(e) => {
                  setOrder(e.target.value);
                  // if user changes the name manually, unlink the product lock
                  if (selectedProduct && e.target.value !== selectedProduct.name) {
                    setSelectedProduct(null);
                    setSelectedProductCode("");
                  }
                }}
                className="block w-full px-3 py-2.5 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-[#1c1c1c] rounded-lg transition-all text-white placeholder-slate-500 font-semibold font-sans"
              />
            </div>
          </div>
        ) : (
          /* PIZZA MEIO A MEIO INPUT FLOW */
          <div className="space-y-4 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Sabor 1 Metade 1 */}
              <div className="relative">
                <label htmlFor="flavor-1-select" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
                  Sabor 1 (Lado Esquerdo)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Search size={13} />
                  </div>
                  <input
                    type="text"
                    id="flavor-1-select"
                    placeholder="Buscar sabor 1..."
                    value={flavor1 ? flavor1.name : flavor1Query}
                    onChange={(e) => {
                      if (flavor1) setFlavor1(null);
                      setFlavor1Query(e.target.value);
                    }}
                    onKeyDown={handleFlavor1KeyDown}
                    className="block w-full pl-9 pr-8 py-2.5 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 rounded-lg text-white font-semibold placeholder-slate-500 transition-all focus:outline-hidden font-sans"
                  />
                  {flavor1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setFlavor1(null);
                        setFlavor1Query("");
                      }}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Sabor 1 Suggestions Dropdown */}
                {flavor1Suggestions.length > 0 && !flavor1 && (
                  <div className="absolute z-20 w-full mt-1 bg-[#171717] border border-[#262626] rounded-lg shadow-xl divide-y divide-[#262626] max-h-48 overflow-y-auto custom-scrollbar">
                    {flavor1Suggestions.map((prod) => {
                      const cat = categories.find(c => c.id === prod.categoryId);
                      const fullCode = cat ? `${cat.prefix}${prod.code}` : prod.code;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setFlavor1(prod);
                            setFlavor1Query("");
                          }}
                          className="w-full text-left p-2 hover:bg-[#1E1E1E] transition-colors flex justify-between items-center text-xs cursor-pointer animate-fade-in"
                        >
                          <div>
                            <span className="font-mono font-bold text-blue-400 bg-blue-950/30 px-1 py-0.5 border border-blue-900/40 rounded mr-1.5 shrink-0 text-[10px]">
                              {fullCode}
                            </span>
                            <span className="text-white font-medium font-sans">{prod.name}</span>
                          </div>
                          <span className="text-emerald-400 font-bold font-mono text-[11px]">
                            R$ {prod.price.toFixed(2).replace(".", ",")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Sabor 2 Metade 2 */}
              <div className="relative">
                <label htmlFor="flavor-2-select" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
                  Sabor 2 (Lado Direito)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Search size={13} />
                  </div>
                  <input
                    type="text"
                    id="flavor-2-select"
                    placeholder="Buscar sabor 2..."
                    value={flavor2 ? flavor2.name : flavor2Query}
                    onChange={(e) => {
                      if (flavor2) setFlavor2(null);
                      setFlavor2Query(e.target.value);
                    }}
                    onKeyDown={handleFlavor2KeyDown}
                    className="block w-full pl-9 pr-8 py-2.5 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 rounded-lg text-white font-semibold placeholder-slate-500 transition-all focus:outline-hidden font-sans"
                  />
                  {flavor2 && (
                    <button
                      type="button"
                      onClick={() => {
                        setFlavor2(null);
                        setFlavor2Query("");
                      }}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {/* Sabor 2 Suggestions Dropdown */}
                {flavor2Suggestions.length > 0 && !flavor2 && (
                  <div className="absolute z-20 w-full mt-1 bg-[#171717] border border-[#262626] rounded-lg shadow-xl divide-y divide-[#262626] max-h-48 overflow-y-auto custom-scrollbar">
                    {flavor2Suggestions.map((prod) => {
                      const cat = categories.find(c => c.id === prod.categoryId);
                      const fullCode = cat ? `${cat.prefix}${prod.code}` : prod.code;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => {
                            setFlavor2(prod);
                            setFlavor2Query("");
                          }}
                          className="w-full text-left p-2 hover:bg-[#1E1E1E] transition-colors flex justify-between items-center text-xs cursor-pointer animate-fade-in"
                        >
                          <div>
                            <span className="font-mono font-bold text-blue-400 bg-blue-950/30 px-1 py-0.5 border border-blue-900/40 rounded mr-1.5 shrink-0 text-[10px]">
                              {fullCode}
                            </span>
                            <span className="text-white font-medium font-sans">{prod.name}</span>
                          </div>
                          <span className="text-emerald-400 font-bold font-mono text-[11px]">
                            R$ {prod.price.toFixed(2).replace(".", ",")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>

            {/* Split Pizza Dynamic Graphic Preview */}
            <div className="bg-[#121212] border border-[#222] rounded-xl p-4 flex flex-col items-center justify-center gap-2.5 animate-fade-in relative overflow-hidden">
              <div className="absolute top-2 right-2 flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse"></span>
                <span className="font-mono text-[9px] font-bold text-slate-500 uppercase tracking-widest">Calculadora Pizza ½ / ½</span>
              </div>
              
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center py-2">
                {/* Dynamically styled Pizza split visualizer */}
                <div className="w-20 h-20 rounded-full border-4 border-amber-700/80 bg-stone-900 flex overflow-hidden shadow-lg shadow-black/50 hover:scale-105 transition-transform shrink-0">
                  {/* Left half - Sabor 1 */}
                  <div className={`w-1/2 h-full border-r border-amber-800/40 transition-colors flex flex-col items-center justify-center p-1 text-center ${
                    flavor1 ? "bg-amber-950/40 hover:bg-amber-950/65" : "bg-zinc-950/60"
                  }`}>
                    <span className="text-[9px] uppercase font-bold text-amber-500 select-none">Esq</span>
                    <span className="mt-0.5 text-[8px] font-semibold text-slate-300 line-clamp-2 leading-none font-sans">
                      {flavor1 ? flavor1.name.replace(/^Pizza (de )?/i, "") : "Sabor 1..."}
                    </span>
                  </div>

                  {/* Right half - Sabor 2 */}
                  <div className={`w-1/2 h-full transition-colors flex flex-col items-center justify-center p-1 text-center ${
                    flavor2 ? "bg-orange-950/40 hover:bg-orange-950/65" : "bg-zinc-950/60"
                  }`}>
                    <span className="text-[9px] uppercase font-bold text-orange-400 select-none">Dir</span>
                    <span className="mt-0.5 text-[8px] font-semibold text-slate-300 line-clamp-2 leading-none font-sans">
                      {flavor2 ? flavor2.name.replace(/^Pizza (de )?/i, "") : "Sabor 2..."}
                    </span>
                  </div>
                </div>

                {/* Price Explanation Block */}
                <div className="flex-1 max-w-[220px] text-center sm:text-left space-y-1">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest font-sans">Preço Unitário Cobrado</span>
                  {flavor1 && flavor2 ? (
                    <div className="space-y-1">
                      <div className="text-xl font-extrabold font-mono text-emerald-400">
                        R$ {Math.max(flavor1.price, flavor2.price).toFixed(2).replace(".", ",")}
                      </div>
                      <span className="inline-block text-[9px] font-extrabold font-sans text-amber-400 bg-amber-950/50 border border-amber-900/40 px-2 py-0.5 rounded-md leading-none">
                        Maior valor: {Math.max(flavor1.price, flavor2.price) === flavor1.price ? 'Metade 1' : 'Metade 2'}
                      </span>
                    </div>
                  ) : (
                    <p className="text-[10px] text-slate-500 font-semibold italic leading-snug font-sans flex items-center justify-center sm:justify-start">
                      Dica: busque por código de pizza (Ex: 33) ou ingredientes acima.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Grid for Quantity & Price */}
        <div className={`grid grid-cols-1 ${!isMeioAMeio ? 'sm:grid-cols-2' : ''} gap-4`}>
          {/* Quantity Stepper Selector */}
          <div>
            <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
              Quantidade do Item
            </label>
            <div className="flex items-center gap-2">
              <div className="flex items-center border border-[#333333] bg-[#1F1F1F] rounded-lg h-11 w-28 shrink-0">
                <button
                  type="button"
                  onClick={handleDecrement}
                  className="w-9 h-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#262626] rounded-l-lg transition-colors cursor-pointer"
                  aria-label="Diminuir quantidade"
                >
                  <Minus size={14} className="stroke-3" />
                </button>
                
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-10 h-full text-center bg-transparent border-none text-white font-semibold font-mono text-xs focus:outline-hidden"
                />

                <button
                  type="button"
                  onClick={handleIncrement}
                  className="w-9 h-full flex items-center justify-center text-slate-400 hover:text-white hover:bg-[#262626] rounded-r-lg transition-colors cursor-pointer"
                  aria-label="Aumentar quantidade"
                >
                  <Plus size={14} className="stroke-3" />
                </button>
              </div>

              {/* Quick selectors for fast clicks */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {[1, 2, 3, 5].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuantity(num)}
                    className={`px-2 py-1.5 text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                      quantity === num
                        ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                        : "bg-[#1F1F1F] text-slate-300 border-[#333333] hover:bg-[#262626]"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Price Unitary field */}
          {!isMeioAMeio && (
            <div>
              <label htmlFor="price-unit" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
                Preço Unitário (R$)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-bold font-mono text-xs">
                  R$
                </span>
                <input
                  type="text"
                  id="price-unit"
                  placeholder="Ex: 45,00 ou deixe 0"
                  value={priceInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    // Allow digits, commas, and dots
                    if (/^[0-9.,]*$/.test(val)) {
                      setPriceInput(val);
                    }
                  }}
                  className="block w-full pl-8 pr-3 h-11 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 rounded-lg text-white font-semibold font-mono focus:outline-hidden"
                />
              </div>
            </div>
          )}
        </div>

        {/* Item observations */}
        <div>
          <label htmlFor="item-notes" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
            Observação deste Item (Sem Cebola, Bife bem passado, etc.) (Opcional)
          </label>
          <input
            type="text"
            id="item-notes"
            placeholder="Ex: sem cebola, com gelo e limão, bem gelado..."
            value={itemNotes}
            onChange={(e) => setItemNotes(e.target.value)}
            className="block w-full px-3 py-2.5 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-[#1c1c1c] rounded-lg transition-all text-white placeholder-slate-500 font-medium font-sans"
          />
        </div>

        {/* Action Button: Add Item to Basket */}
        <button
          type="button"
          onClick={handleAddToBasket}
          className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#1F1F1F] hover:bg-[#282828] text-blue-400 hover:text-blue-300 border border-[#2D2D2D]/80 hover:border-blue-500/30 text-[11px] font-bold uppercase tracking-wider rounded-lg transition-all duration-150 cursor-pointer shadow-3xs"
        >
          <Plus size={14} className="stroke-3 text-blue-400" />
          <span>Adicionar este Item à Sacola</span>
        </button>

        {/* Visual Basket Area rendering when there are multiple items inside */}
        {basket.length > 0 && (
          <div className="bg-[#191919] border border-[#232323] rounded-xl p-4 space-y-3 animate-fade-in font-sans my-4">
            <div className="flex items-center justify-between border-b border-[#262626] pb-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                <ShoppingBag size={13} className="text-blue-500" />
                <span>Sacola de Itens ({basket.length})</span>
              </h4>
              <button
                type="button"
                onClick={() => setBasket([])}
                className="text-[9px] text-rose-400 hover:text-rose-300 font-bold tracking-widest uppercase transition-colors cursor-pointer"
              >
                Limpar Sacola
              </button>
            </div>

            <div className="divide-y divide-[#222222] max-h-48 overflow-y-auto custom-scrollbar pr-1">
              {basket.map((item) => {
                const itemTotal = item.price * item.quantity;
                return (
                  <div key={item.id} className="py-2.5 flex items-center justify-between text-xs font-sans">
                    <div className="flex items-start gap-2.5 max-w-[70%]">
                      <span className="font-extrabold text-blue-400 bg-blue-950/40 px-1.5 py-0.5 border border-blue-900/35 rounded-md font-mono text-[10px] h-fit">
                        {item.quantity}x
                      </span>
                      <div>
                        <p className="text-white font-semibold whitespace-pre-wrap">
                          {item.name} {item.code && <span className="text-[10px] text-slate-500 font-mono font-bold">[{item.code}]</span>}
                        </p>
                        {item.price > 0 && (
                          <p className="text-[10px] text-slate-500 font-mono font-semibold mt-0.5">
                            Unitário: R$ {item.price.toFixed(2).replace(".", ",")}
                          </p>
                        )}
                        {item.notes && (
                          <p className="text-[10px] text-amber-400 font-semibold font-sans mt-0.5 bg-amber-950/20 border border-amber-900/30 px-1.5 py-0.5 rounded-md inline-block">
                            ↳ Obs: {item.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span className="text-slate-300 font-bold font-mono">
                        R$ {itemTotal.toFixed(2).replace(".", ",")}
                      </span>
                      <button
                        type="button"
                        onClick={() => setBasket(basket.filter(i => i.id !== item.id))}
                        className="p-1 text-slate-500 hover:text-rose-400 rounded-md hover:bg-[#201012] transition-colors cursor-pointer"
                        title="Remover item da sacola"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* General Bag Total Summary Section */}
            <div className="pt-2.5 border-t border-[#262626] flex justify-between items-center bg-blue-950/15 px-3 py-2.5 rounded-lg border border-blue-900/10">
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wide font-sans">Total da Sacola:</span>
              <span className="text-emerald-400 font-extrabold font-mono text-xs sm:text-sm">
                R$ {basket.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2).replace(".", ",")}
              </span>
            </div>
          </div>
        )}

        {/* Observações / Notes */}
        <div>
          <label htmlFor="order-notes" className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 font-sans">
            Observações ou Instruções do Pedido Completo (Opcional)
          </label>
          <div className="relative rounded-lg shadow-2xs font-sans">
            <div className="absolute inset-y-0 left-0 pl-3 pt-3 flex items-start pointer-events-none text-slate-500">
              <FileText size={16} className="mt-0.5" />
            </div>
            <textarea
              id="order-notes"
              rows={2}
              placeholder="Ex: Troco para R$ 100,00, sem cebola, pizza meio a meio..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 text-xs bg-[#1F1F1F] hover:bg-[#232323] focus:bg-[#1F1F1F] border border-[#333333] focus:border-blue-500 focus:outline-[#1c1c1c] rounded-lg transition-all text-white placeholder-slate-500 font-medium resize-none leading-relaxed font-sans"
            />
          </div>
        </div>

        {/* Master Register Order submit button */}
        <button
          id="btn-register-order"
          type="submit"
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider rounded-lg shadow-md hover:shadow-lg hover:shadow-emerald-900/35 transition-all duration-200 cursor-pointer border border-transparent font-sans"
        >
          <Check size={16} className="stroke-3" />
          <span>
            {basket.length > 0
              ? `Lançar Pedido Completo (R$ ${basket.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2).replace(".", ",")})`
              : "Confirmar e Lançar Pedido Agora"
            }
          </span>
        </button>
      </form>
    </div>
  );
}
