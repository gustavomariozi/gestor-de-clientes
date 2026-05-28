/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { X, Tag, Plus, Trash2, Edit2, Search, DollarSign, Layers } from "lucide-react";
import { Category, Product } from "../types";

interface MenuManagerProps {
  categories: Category[];
  products: Product[];
  onSaveCategories: (updated: Category[]) => void;
  onSaveProducts: (updated: Product[]) => void;
  onClose: () => void;
}

export function MenuManager({
  categories,
  products,
  onSaveCategories,
  onSaveProducts,
  onClose
}: MenuManagerProps) {
  const [activeTab, setActiveTab] = useState<"products" | "categories">("products");
  
  // Product filter
  const [prodSearch, setProdSearch] = useState("");
  
  // States for new Category form
  const [catPrefix, setCatPrefix] = useState("");
  const [catName, setCatName] = useState("");
  const [catError, setCatError] = useState("");

  // States for new Product form
  const [prodCategoryId, setProdCategoryId] = useState(categories[0]?.id || "");
  const [prodCode, setProdCode] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodError, setProdError] = useState("");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [catDeleteConfirmId, setCatDeleteConfirmId] = useState<string | null>(null);
  const [prodDeleteConfirmId, setProdDeleteConfirmId] = useState<string | null>(null);

  // Auto-set category id when categories change and none is selected
  React.useEffect(() => {
    if (!prodCategoryId && categories.length > 0) {
      setProdCategoryId(categories[0].id);
    }
  }, [categories, prodCategoryId]);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    setCatError("");

    const prefix = catPrefix.trim().toUpperCase();
    const name = catName.trim();

    if (!prefix || !name) {
      setCatError("Todos os campos são obrigatórios.");
      return;
    }

    if (prefix.length < 1 || prefix.length > 4) {
      setCatError("O código prefixo deve ter de 1 a 4 letras (Ex: PI).");
      return;
    }

    if (categories.some(c => c.prefix === prefix)) {
      setCatError(`Já existe uma categoria com o prefixo "${prefix}".`);
      return;
    }

    const newCategory: Category = {
      id: `cat-${Date.now()}`,
      prefix,
      name
    };

    onSaveCategories([...categories, newCategory]);
    setCatPrefix("");
    setCatName("");
  };

  const confirmDeleteCategory = (catId: string) => {
    const updated = categories.filter(c => c.id !== catId);
    onSaveCategories(updated);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProdError("");

    const code = prodCode.trim();
    const name = prodName.trim();
    const price = parseFloat(prodPrice);

    if (!prodCategoryId) {
      setProdError("Cadastre ou selecione uma categoria primeiro.");
      return;
    }

    if (!code || !name || isNaN(price) || price < 0) {
      setProdError("Informe todos os campos com valores válidos.");
      return;
    }

    const selectedCat = categories.find(c => c.id === prodCategoryId);
    if (!selectedCat) {
      setProdError("Categoria inválida.");
      return;
    }

    // Check code duplication in the same category
    const isDuplicate = products.some(p => 
      p.categoryId === prodCategoryId && 
      p.code.toLowerCase() === code.toLowerCase() && 
      p.id !== editingProductId
    );

    if (isDuplicate) {
      setProdError(`O código "${code}" já está em uso na categoria "${selectedCat.name}".`);
      return;
    }

    if (editingProductId) {
      // Edit
      const updated = products.map(p => {
        if (p.id === editingProductId) {
          return { ...p, categoryId: prodCategoryId, code, name, price };
        }
        return p;
      });
      onSaveProducts(updated);
      setEditingProductId(null);
    } else {
      // Create
      const newProduct: Product = {
        id: `prod-${Date.now()}`,
        categoryId: prodCategoryId,
        code,
        name,
        price
      };
      onSaveProducts([...products, newProduct]);
    }

    // Reset states
    setProdCode("");
    setProdName("");
    setProdPrice("");
  };

  const handleEditProduct = (prod: Product) => {
    setEditingProductId(prod.id);
    setProdCategoryId(prod.categoryId);
    setProdCode(prod.code);
    setProdName(prod.name);
    setProdPrice(prod.price.toString());
  };

  const handleCancelEditProduct = () => {
    setEditingProductId(null);
    setProdCode("");
    setProdName("");
    setProdPrice("");
    setProdError("");
  };

  const confirmDeleteProduct = (prodId: string) => {
    const updated = products.filter(p => p.id !== prodId);
    onSaveProducts(updated);
    if (editingProductId === prodId) {
      handleCancelEditProduct();
    }
  };

  // Build lookups
  const categoryMap = useMemo(() => {
    const map: Record<string, Category> = {};
    categories.forEach(c => {
      map[c.id] = c;
    });
    return map;
  }, [categories]);

  // Filter products
  const filteredProducts = useMemo(() => {
    const search = prodSearch.toLowerCase().trim();
    return products.filter(p => {
      const cat = categoryMap[p.categoryId];
      const fullCode = cat ? `${cat.prefix}${p.code}`.toLowerCase() : "";
      return (
        p.name.toLowerCase().includes(search) ||
        p.code.toLowerCase().includes(search) ||
        fullCode.includes(search) ||
        (cat && cat.name.toLowerCase().includes(search))
      );
    });
  }, [products, prodSearch, categoryMap]);

  return (
    <div id="menu-manager-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xs animate-fade-in">
      <div className="relative w-full max-w-3xl bg-[#141414] border border-[#262626] rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 md:px-6 border-b border-[#262626]">
          <div className="flex items-center gap-2">
            <Tag size={20} className="text-blue-500" />
            <h3 className="font-display font-bold text-white text-base">
              Cardápio de Produtos & Códigos
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-450 hover:text-white rounded-lg hover:bg-[#1E1E1E] transition-colors cursor-pointer"
            title="Fechar Gerenciador"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-[#262626] bg-[#0E0E0E] px-4">
          <button
            id="tab-products"
            onClick={() => setActiveTab("products")}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "products"
                ? "border-blue-500 text-white"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <span>Produtos ({products.length})</span>
          </button>
          
          <button
            id="tab-categories"
            onClick={() => setActiveTab("categories")}
            className={`py-3 px-4 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
              activeTab === "categories"
                ? "border-blue-500 text-white"
                : "border-transparent text-slate-400 hover:text-white"
            }`}
          >
            <span>Categorias ({categories.length})</span>
          </button>
        </div>

        {/* Body content */}
        <div className="flex-grow overflow-y-auto p-4 md:p-6 custom-scrollbar bg-[#111111]">
          {activeTab === "products" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              
              {/* Product Form */}
              <div className="lg:col-span-5 bg-[#171717] p-4 rounded-xl border border-[#262626] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#262626] pb-2">
                  {editingProductId ? "Editar Produto" : "Cadastrar Produto"}
                </h4>

                {prodError && (
                  <div className="p-2.5 bg-rose-950/80 border border-rose-800 rounded-lg text-rose-200 text-xs font-semibold">
                    {prodError}
                  </div>
                )}

                <form onSubmit={handleSaveProduct} className="space-y-4">
                  {/* Category select */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Categoria
                    </label>
                    <select
                      value={prodCategoryId}
                      onChange={(e) => setProdCategoryId(e.target.value)}
                      className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] cursor-pointer rounded-lg text-white focus:outline-hidden focus:border-blue-500"
                    >
                      {categories.length === 0 && (
                        <option value="">Nenhuma Categoria Cadastrada</option>
                      )}
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name} ({cat.prefix})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Code and Price in adjacent columns */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1" title="Apenas números ou letras para complementar o prefixo">
                        Nº Código
                      </label>
                      <input
                        type="text"
                        placeholder="Ex: 33"
                        required
                        value={prodCode}
                        onChange={(e) => setProdCode(e.target.value)}
                        className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] rounded-lg text-white font-mono focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                        Preço Unitário (R$)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="Ex: 45.00"
                        required
                        value={prodPrice}
                        onChange={(e) => setProdPrice(e.target.value)}
                        className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] rounded-lg text-white font-mono focus:outline-hidden focus:border-blue-500"
                      />
                    </div>
                  </div>

                  {/* Helper calculation info */}
                  {prodCategoryId && prodCode && (
                    <div className="text-[10px] text-blue-400 font-mono bg-blue-950/20 p-2 border border-blue-900/35 rounded-md">
                      Código final do PDV: <strong className="text-white font-bold">{categories.find(c => c.id === prodCategoryId)?.prefix}{prodCode.trim()}</strong>
                    </div>
                  )}

                  {/* Name field */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Nome do Produto / Descrição
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Pizza de Calabresa GG"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] rounded-lg text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  {/* Submit and Cancel Buttons */}
                  <div className="flex gap-2 justify-end pt-2">
                    {editingProductId && (
                      <button
                        type="button"
                        onClick={handleCancelEditProduct}
                        className="px-3 py-2 text-[11px] font-bold text-slate-300 hover:text-white bg-[#1F1F1F] border border-[#333333] rounded-lg cursor-pointer"
                      >
                        Cancelar
                      </button>
                    )}
                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-[11px] font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-lg cursor-pointer transition-colors shadow-sm"
                    >
                      <Plus size={14} />
                      <span>{editingProductId ? "Salvar" : "Adicionar"}</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* Products Table/List */}
              <div className="lg:col-span-7 space-y-4">
                
                {/* Search bar inside products */}
                <div className="relative shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                    <Search size={13} />
                  </div>
                  <input
                    type="text"
                    placeholder="Filtrar por nome, categoria ou código..."
                    value={prodSearch}
                    onChange={(e) => setProdSearch(e.target.value)}
                    className="block w-full pl-9 pr-3 py-1.5 text-xs bg-[#171717] border border-[#262626] rounded-xl text-white placeholder-slate-500 focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                {/* Listing Container */}
                <div className="bg-[#171717] border border-[#262626] rounded-xl overflow-hidden">
                  {filteredProducts.length === 0 ? (
                    <div className="py-12 text-center">
                      <p className="text-slate-400 text-xs font-semibold">Nenhum produto cadastrado</p>
                      <p className="text-slate-500 text-[10px] mt-1">Crie um novo produto no painel ao lado no formato de código.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#262626] max-h-[380px] overflow-y-auto custom-scrollbar">
                      {filteredProducts.map((p) => {
                        const cat = categoryMap[p.categoryId];
                        const fullCode = cat ? `${cat.prefix}${p.code}` : `??${p.code}`;
                        return (
                          <div key={p.id} className="p-3 hover:bg-[#1E1E1E] flex justify-between items-center transition-colors">
                            <div className="min-w-0 pr-3">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-mono text-xs font-extrabold bg-blue-950/50 text-blue-400 border border-blue-900/40 px-1.5 py-0.5 rounded-md shrink-0">
                                  {fullCode}
                                </span>
                                <span className="text-[11px] font-sans font-bold text-white truncate">
                                  {p.name}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                <span>{cat ? cat.name : "Sem categoria"}</span>
                                <span className="text-slate-600">•</span>
                                <span className="text-emerald-400 font-bold">R$ {p.price.toFixed(2).replace(".", ",")}</span>
                              </div>
                            </div>

                            {prodDeleteConfirmId === p.id ? (
                              <div className="flex items-center gap-1.5 bg-rose-950/20 border border-rose-900/50 px-2 py-1 rounded-lg animate-fade-in text-[10px] shrink-0">
                                <span className="text-rose-400 font-bold font-sans">Excluir?</span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    confirmDeleteProduct(p.id);
                                    setProdDeleteConfirmId(null);
                                  }}
                                  className="px-1.5 py-0.5 bg-rose-600 hover:bg-rose-500 rounded text-white font-extrabold cursor-pointer text-[10px]"
                                >
                                  Sim
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setProdDeleteConfirmId(null)}
                                  className="px-1.5 py-0.5 bg-[#2a2a2a] hover:bg-[#3a3a3a] rounded text-slate-300 font-bold cursor-pointer text-[10px]"
                                >
                                  Não
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleEditProduct(p)}
                                  className="p-1 px-1.5 text-slate-400 hover:text-blue-400 hover:bg-[#1C1C1C] rounded border border-transparent hover:border-[#333333] transition-all cursor-pointer"
                                  title="Editar"
                                >
                                  <Edit2 size={12} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setProdError("");
                                    setProdDeleteConfirmId(p.id);
                                  }}
                                  className="p-1 px-1.5 text-slate-400 hover:text-rose-400 hover:bg-[#1C1C1C] rounded border border-transparent hover:border-[#333333] transition-all cursor-pointer"
                                  title="Excluir"
                                >
                                  <Trash2 size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>

            </div>
          )}

          {activeTab === "categories" && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
              
              {/* Category creation Form */}
              <div className="md:col-span-5 bg-[#171717] p-4 rounded-xl border border-[#262626] space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#262626] pb-2">
                  Nova Categoria
                </h4>

                {catError && (
                  <div className="p-2.5 bg-rose-950/80 border border-rose-800 rounded-lg text-rose-200 text-xs font-semibold">
                    {catError}
                  </div>
                )}

                <form onSubmit={handleAddCategory} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Prefixo de Pesquisa (Ex: PI, BE, LA)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: PI"
                      maxLength={4}
                      required
                      value={catPrefix}
                      onChange={(e) => setCatPrefix(e.target.value)}
                      className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] rounded-lg text-white font-mono uppercase focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Nome da Categoria
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Pizzas"
                      required
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      className="block w-full py-2 px-3 text-xs bg-[#1F1F1F] border border-[#333333] rounded-lg text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-4 text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 active:bg-blue-700 rounded-lg cursor-pointer transition-colors"
                  >
                    <Plus size={14} />
                    <span>Adicionar Categoria</span>
                  </button>
                </form>
              </div>

              {/* Categories Listing */}
              <div className="md:col-span-7 bg-[#171717] rounded-xl border border-[#262626] overflow-hidden">
                <div className="px-4 py-3 bg-[#1F1F1F] border-b border-[#262626] flex items-center justify-between">
                  <div className="text-xs font-bold text-white uppercase flex items-center gap-1.5">
                    <Layers size={14} className="text-blue-400" />
                    <span>Categorias Ativas</span>
                  </div>
                </div>
                {categories.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-xs">
                    Nenhuma categoria registrada.
                  </div>
                ) : (
                  <div className="divide-y divide-[#262626] max-h-[350px] overflow-y-auto custom-scrollbar">
                    {categories.map((cat) => (
                      <div key={cat.id} className="p-3.5 hover:bg-[#1E1E1E] flex items-center justify-between transition-colors">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-xs bg-[#262626] text-white px-2 py-0.5 border border-[#333333] rounded-md">
                              {cat.prefix}
                            </span>
                            <span className="text-xs font-bold text-white">
                              {cat.name}
                            </span>
                          </div>
                        </div>
                        {catDeleteConfirmId === cat.id ? (
                          <div className="flex items-center gap-1.5 bg-rose-950/20 border border-rose-900/50 px-2.5 py-1 rounded-lg animate-fade-in text-[10px] shrink-0">
                            <span className="text-rose-400 font-bold font-sans">Excluir?</span>
                            <button
                              type="button"
                              onClick={() => {
                                confirmDeleteCategory(cat.id);
                                setCatDeleteConfirmId(null);
                              }}
                              className="px-2 py-0.5 bg-rose-600 hover:bg-rose-500 rounded text-white font-extrabold cursor-pointer text-[10px]"
                            >
                              Sim
                            </button>
                            <button
                              type="button"
                              onClick={() => setCatDeleteConfirmId(null)}
                              className="px-2 py-0.5 bg-[#2a2a2a] hover:bg-[#3a3a3a] rounded text-slate-300 font-bold cursor-pointer text-[10px]"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setCatError("");
                              // Check if contains products first
                              const count = products.filter(p => p.categoryId === cat.id).length;
                              if (count > 0) {
                                setCatError(`A categoria "${cat.name}" possui ${count} produto(s) vinculado(s). Remova-os antes de excluí-la.`);
                                return;
                              }
                              setCatDeleteConfirmId(cat.id);
                            }}
                            className="p-1 px-1.5 text-slate-400 hover:text-rose-450 hover:bg-[#201012] hover:border-rose-950 rounded border border-transparent transition-all cursor-pointer"
                            title="Remover Categoria"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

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
