import React, { useState } from "react";
import { 
  Boxes, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  Minus, 
  ShieldAlert, 
  RotateCcw,
  Tag,
  Eye,
  Activity
} from "lucide-react";
import { Part } from "../types";

interface PartsInventoryProps {
  inventory: Part[];
  onSaveState: (inventory: Part[]) => void;
}

export default function PartsInventory({ inventory, onSaveState }: PartsInventoryProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingPart, setEditingPart] = useState<Part | null>(null);
  
  // Search and categorization
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Todas");

  // Form states
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [qty, setQty] = useState<number>(0);
  const [minQty, setMinQty] = useState<number>(0);
  const [price, setPrice] = useState<number>(0);
  const [priceStr, setPriceStr] = useState<string>("0");
  const [category, setCategory] = useState("Fluídos");

  // Category tags
  const categoriesList = ["Todas", "Fluídos", "Filtros", "Freios", "Transmissão", "Elétrica", "Motor", "Estética", "Outros"];

  const filteredParts = inventory.filter(p => {
    const matchesCategory = categoryFilter === "Todas" || p.category === categoryFilter;
    const matchesQuery = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.code.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  const handleAddNewPart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !code) {
      alert("Por favor, informe o nome e código da peça!");
      return;
    }

    const newId = `part-${inventory.length + 1}`;
    const newPart: Part = {
      id: newId,
      name,
      code,
      qty,
      minQty,
      price,
      category
    };

    onSaveState([newPart, ...inventory]);
    resetForm();
    setShowAddModal(false);
  };

  const handleUpdatePart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPart) return;

    const updatedPart: Part = {
      ...editingPart,
      name,
      code,
      qty,
      minQty,
      price,
      category
    };

    const updatedList = inventory.map(item => item.id === editingPart.id ? updatedPart : item);
    onSaveState(updatedList);
    resetForm();
    setEditingPart(null);
  };

  const handleDeletePart = (id: string) => {
    if (confirm("Deseja realmente excluir esta peça do estoque?")) {
      const updatedList = inventory.filter(p => p.id !== id);
      onSaveState(updatedList);
    }
  };

  // Fast stock adjustments
  const handleStockAdj = (id: string, delta: number) => {
    const updatedList = inventory.map(p => {
      if (p.id === id) {
        const nextQty = Math.max(0, p.qty + delta);
        return { ...p, qty: nextQty };
      }
      return p;
    });
    onSaveState(updatedList);
  };

  const openEditPart = (p: Part) => {
    setEditingPart(p);
    setName(p.name);
    setCode(p.code);
    setQty(p.qty);
    setMinQty(p.minQty);
    setPrice(p.price);
    setPriceStr(String(p.price));
    setCategory(p.category);
  };

  const resetForm = () => {
    setName("");
    setCode("");
    setQty(0);
    setMinQty(0);
    setPrice(0);
    setPriceStr("0");
    setCategory("Fluídos");
  };

  return (
    <div className="space-y-6">
      {/* Header with KPI and actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Boxes className="w-5 h-5 text-orange-500" /> Estoque de Peças (Reposição)
          </h2>
          <p className="text-xs text-zinc-400">Gerencie pastilhas, lubrificantes, filtros e velas de ignição de alta rotatividade</p>
        </div>
        
        <button 
          onClick={() => { resetForm(); setShowAddModal(true); }}
          className="bg-orange-500 hover:bg-orange-400 text-black px-4 py-2.5 rounded-xl font-semibold transition-all shadow-md flex items-center justify-center gap-1.5 self-start md:self-auto text-sm"
        >
          <Plus className="w-4 h-4" /> Nova Peça no Estoque
        </button>
      </div>

      {/* Categories Filtering and Quick Search input */}
      <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-800 flex flex-col lg:flex-row gap-4 justify-between items-center">
        <div className="flex flex-wrap items-center gap-1 w-full lg:w-auto">
          {categoriesList.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all ${
                categoryFilter === cat 
                  ? 'bg-orange-500 text-black border-orange-500 font-bold' 
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-80">
          <input
            type="text"
            placeholder="Buscar por nome ou código da peça..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-orange-500 rounded-lg pl-3 pr-4 py-2 text-xs text-white placeholder-zinc-500 outline-none transition-all"
          />
        </div>
      </div>

      {/* Listing Board */}
      <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-950/80 text-[10px] font-mono text-zinc-500 border-b border-zinc-800/80">
                <th className="p-4 uppercase">Item / Descrição</th>
                <th className="p-4 uppercase">Código referência</th>
                <th className="p-4 uppercase">Categoria</th>
                <th className="p-4 uppercase text-right">Preço Unitário</th>
                <th className="p-4 uppercase text-center w-40">Quantidade</th>
                <th className="p-4 uppercase text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-xs">
              {filteredParts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-zinc-500 text-sm">
                    Nenhuma peça localizada com filtros aplicados.
                  </td>
                </tr>
              ) : (
                filteredParts.map((item) => {
                  const isLow = item.qty <= item.minQty;
                  return (
                    <tr key={item.id} className="hover:bg-zinc-900/40 transition-all">
                      {/* Name / Desc */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          {isLow && (
                            <span className="p-1 rounded bg-rose-500/10 text-rose-500" title="Abaixo do limite de segurança">
                              <ShieldAlert className="w-4 h-4" />
                            </span>
                          )}
                          <div>
                            <span className="font-semibold text-white block">{item.name}</span>
                            {isLow && (
                              <span className="text-[10px] text-rose-400 font-bold font-mono">
                                Alerta: Reposição Necessária!
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      
                      {/* Referência */}
                      <td className="p-4">
                        <span className="font-mono text-zinc-400 font-medium">
                          {item.code}
                        </span>
                      </td>

                      {/* Categoria */}
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold font-mono bg-zinc-800 text-zinc-300">
                          {item.category}
                        </span>
                      </td>

                      {/* Preço */}
                      <td className="p-4 text-right">
                        <span className="font-mono text-white text-xs font-semibold">
                          {item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                      </td>

                      {/* Qtd incremental counter layout */}
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2 bg-zinc-950 border border-zinc-800/80 rounded-lg p-1 w-32 mx-auto">
                          <button 
                            type="button"
                            onClick={() => handleStockAdj(item.id, -1)}
                            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-all"
                            title="Remover 1 Unidade"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          
                          <span className={`font-mono font-bold text-center flex-1 ${isLow ? 'text-rose-400' : 'text-zinc-100'}`}>
                            {item.qty}
                          </span>

                          <button 
                            type="button"
                            onClick={() => handleStockAdj(item.id, 1)}
                            className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-all"
                            title="Adicionar 1 Unidade"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-[9px] text-zinc-500 font-mono text-center block mt-1">Sinalização Min: {item.minQty} un</span>
                      </td>

                      {/* Ações */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            onClick={() => openEditPart(item)}
                            className="p-1.5 hover:bg-zinc-800 rounded border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white transition-all"
                            title="Editar Dados"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDeletePart(item.id)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded transition-all"
                            title="Excluir"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal create / update part */}
      {(showAddModal || editingPart) && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md p-6 space-y-5 shadow-2xl relative">
            <button 
              onClick={() => { setShowAddModal(false); setEditingPart(null); resetForm(); }}
              className="absolute right-4 top-4 p-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <Boxes className="w-5 h-5 text-orange-500" />
                {editingPart ? "Alterar Registro de Peça" : "Adicionar Item ao Estoque"}
              </h3>
              <p className="text-xs text-zinc-500">Insira as referências técnicas, preços internos e níveis de mínimo de alerta.</p>
            </div>

            <form onSubmit={editingPart ? handleUpdatePart : handleAddNewPart} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">NOME DO ITEM / PRODUTO *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Pastilha Sinterizada Cobreq GS 650"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2.5 text-xs text-white outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">CÓDIGO DE REFERÊNCIA *</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ex: COB-FD-042"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2.5 text-xs text-white outline-none font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">CATEGORIA DO ITEM *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2.5 text-xs text-white outline-none font-mono"
                  >
                    {categoriesList.filter(c => c !== "Todas").map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">QUANTIDADE</label>
                  <input
                    type="number"
                    min="0"
                    value={qty}
                    onChange={(e) => setQty(parseInt(e.target.value) || 0)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">ALERTA MÍNIMO</label>
                  <input
                    type="number"
                    min="0"
                    value={minQty}
                    onChange={(e) => setMinQty(parseInt(e.target.value) || 0)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase">VLR UNITÁRIO (R$) *</label>
                  <input
                    type="text"
                    required
                    value={priceStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPriceStr(val);
                      const clean = val.replace(',', '.');
                      setPrice(parseFloat(clean) || 0);
                    }}
                    placeholder="0,00"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-lg p-2 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-zinc-800 flex justify-end gap-3.5 animate-in fade-in zoom-in-95">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingPart(null); resetForm(); }}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold rounded-xl text-xs transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-400 text-black font-semibold rounded-xl text-xs transition-all shadow-md"
                >
                  {editingPart ? "Alterar Dados" : "Cadastrar Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
