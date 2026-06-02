import React, { useState, useEffect } from "react";
import { 
  Bike, 
  DollarSign, 
  Wrench, 
  ShieldCheck, 
  Coins, 
  Calculator, 
  Plus, 
  Trash2, 
  Save, 
  Calendar, 
  FileText, 
  TrendingUp, 
  AlertCircle,
  TrendingDown
} from "lucide-react";
import { Motorcycle, TributeRecord, UserAccount } from "../types";

// Translation helper for month names
const MONTHS_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
];

interface BusinessManagementProps {
  motorcycles: Motorcycle[];
  onUpdateMotorcycles: (motorcycles: Motorcycle[]) => void;
  tributes: TributeRecord[];
  onUpdateTributes: (tributes: TributeRecord[]) => void;
  users: UserAccount[];
}

export default function BusinessManagement({
  motorcycles,
  onUpdateMotorcycles,
  tributes,
  onUpdateTributes,
  users
}: BusinessManagementProps) {
  // Temporary edit states for motorcycle cards
  const [motosEdit, setMotosEdit] = useState<Record<string, {
    purchaseValue: string;
    ipvaVal: string;
    maintenanceVal: string;
    insuranceVal: string;
    additionalPayments: string;
  }>>({});

  // Success indicator for each motorcycle save
  const [saveSuccessMap, setSaveSuccessMap] = useState<Record<string, boolean>>({});

  // Tribute card parameters
  const [selectedTributeId, setSelectedTributeId] = useState<string>("");
  const [tributeYear, setTributeYear] = useState<number>(new Date().getFullYear());
  const [tributeMonth, setTributeMonth] = useState<number>(new Date().getMonth() + 1);
  
  // Tribute numerical fields to edit
  const [fieldReceita, setFieldReceita] = useState<string>("0");
  const [fieldContador, setFieldContador] = useState<string>("0");
  const [fieldSeguros, setFieldSeguros] = useState<string>("0");
  const [fieldTributos, setFieldTributos] = useState<string>("0");
  const [fieldSalario, setFieldSalario] = useState<string>("0");
  const [fieldPlacasMultasPecas, setFieldPlacasMultasPecas] = useState<string>("0");
  const [fieldArly, setFieldArly] = useState<string>("0");
  const [fieldInvestimento, setFieldInvestimento] = useState<string>("0");
  const [fieldExtras, setFieldExtras] = useState<string>("0");

  const [tributeSuccessMsg, setTributeSuccessMsg] = useState<string>("");

  // Initialize selected tribute on mount or tributes list change
  useEffect(() => {
    if (tributes.length > 0 && !selectedTributeId) {
      // Pick first or latest month
      const sorted = [...tributes].sort((a,b) => b.id.localeCompare(a.id));
      handleSelectTribute(sorted[0]);
    }
  }, [tributes]);

  // Load tribute record values for editing
  const handleSelectTribute = (record: TributeRecord) => {
    setSelectedTributeId(record.id);
    setTributeYear(record.year);
    setTributeMonth(record.month);
    setFieldReceita(String(record.receita));
    setFieldContador(String(record.contador));
    setFieldSeguros(String(record.seguros));
    setFieldTributos(String(record.tributos));
    setFieldSalario(String(record.salario));
    setFieldPlacasMultasPecas(String(record.placasMultasPecas));
    setFieldArly(String(record.arly));
    setFieldInvestimento(String(record.investimento));
    setFieldExtras(String(record.extras));
    setTributeSuccessMsg("");
  };

  // Helper to format currency
  const formatBRL = (value: number) => {
    return value.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  };

  // Safe numerical parser supporting cents/commas and dot formatting
  const parseVal = (str: string): number => {
    if (!str) return 0;
    let clean = str.replace(',', '.');
    const dotIndex = clean.lastIndexOf('.');
    if (dotIndex !== -1) {
      const beforeLast = clean.substring(0, dotIndex).replace(/\./g, '');
      const afterLast = clean.substring(dotIndex);
      clean = beforeLast + afterLast;
    }
    clean = clean.replace(/[^0-9.-]/g, "");
    const val = parseFloat(clean);
    return isNaN(val) ? 0 : val;
  };

  // Calculate total paid (rents + entries + additional manual payments) for all contracts of a specific bike (whether active or canceled)
  const getBikeTotalPaid = (bike: Motorcycle) => {
    let tenantPaid = 0;
    if (users) {
      // Find all users who are or were linked to this bike:
      // 1. Current or retained reservedByCpf
      const bikeReservedCpfClean = bike.reservedByCpf ? bike.reservedByCpf.replace(/\D/g, "") : "";
      
      // 2. Or had historic entries containing the bike's plate (clean matching)
      const bikePlateClean = bike.plate ? bike.plate.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
      
      const associatedUsers = users.filter(u => {
        const userCpfClean = u.cpf.replace(/\D/g, "");
        if (bikeReservedCpfClean && userCpfClean === bikeReservedCpfClean) {
          return true;
        }
        
        if (bikePlateClean && u.entries) {
          return u.entries.some(entry => {
            const descClean = entry.description ? entry.description.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
            return descClean.includes(bikePlateClean);
          });
        }
        return false;
      });
      
      // Now sum up payments for all uniquely identified associated users
      associatedUsers.forEach(tenant => {
        // Rent installments paid
        if (tenant.installments) {
          tenant.installments.forEach(inst => {
            if (inst.status === "Pago" && inst.paidValue) {
              tenantPaid += inst.paidValue;
            }
          });
        }
        // Entry fees paid
        if (tenant.entries) {
          tenant.entries.forEach(entry => {
            tenantPaid += entry.value;
          });
        }
      });
    }
    return tenantPaid + (bike.additionalPayments || 0);
  };

  // Initialize input state for a bike card when focused or active
  const getBikeEditValues = (id: string, bike: Motorcycle) => {
    if (motosEdit[id]) {
      return motosEdit[id];
    }
    return {
      purchaseValue: String(bike.purchaseValue ?? 0),
      ipvaVal: String(bike.ipvaVal ?? 0),
      maintenanceVal: String(bike.maintenanceVal ?? 0),
      insuranceVal: String(bike.insuranceVal ?? 0),
      additionalPayments: String(bike.additionalPayments ?? 0)
    };
  };

  // Update input text locally
  const handleBikeFieldChange = (id: string, field: string, val: string) => {
    const current = motorcycles.find(m => m.id === id);
    if (!current) return;
    const existing = getBikeEditValues(id, current);
    
    setMotosEdit(prev => ({
      ...prev,
      [id]: {
        ...existing,
        [field]: val
      }
    }));
  };

  // Save the updated bike values to local state and App DB
  const handleSaveBike = (id: string) => {
    const current = motorcycles.find(m => m.id === id);
    if (!current) return;

    const edits = getBikeEditValues(id, current);

    const updatedMotos = motorcycles.map(m => {
      if (m.id === id) {
        return {
          ...m,
          purchaseValue: parseVal(edits.purchaseValue),
          ipvaVal: parseVal(edits.ipvaVal),
          maintenanceVal: parseVal(edits.maintenanceVal),
          insuranceVal: parseVal(edits.insuranceVal),
          additionalPayments: parseVal(edits.additionalPayments)
        };
      }
      return m;
    });

    onUpdateMotorcycles(updatedMotos);

    // Show inline card success animation feedback
    setSaveSuccessMap(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setSaveSuccessMap(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  // Add tribute record (Save or edit monthly card)
  const handleSaveTributeSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const formattedId = `${tributeYear}-${String(tributeMonth).padStart(2, "0")}`;

    const newRecord: TributeRecord = {
      id: formattedId,
      year: tributeYear,
      month: tributeMonth,
      receita: parseVal(fieldReceita),
      contador: parseVal(fieldContador),
      seguros: parseVal(fieldSeguros),
      tributos: parseVal(fieldTributos),
      salario: parseVal(fieldSalario),
      placasMultasPecas: parseVal(fieldPlacasMultasPecas),
      arly: parseVal(fieldArly),
      investimento: parseVal(fieldInvestimento),
      extras: parseVal(fieldExtras)
    };

    let updatedTributes: TributeRecord[];
    const exists = tributes.some(t => t.id === formattedId);

    if (exists) {
      updatedTributes = tributes.map(t => t.id === formattedId ? newRecord : t);
      setTributeSuccessMsg(`Registro de ${MONTHS_NAMES[tributeMonth-1]}/${tributeYear} atualizado!`);
    } else {
      updatedTributes = [newRecord, ...tributes];
      setTributeSuccessMsg(`Registro de ${MONTHS_NAMES[tributeMonth-1]}/${tributeYear} inserido com sucesso!`);
    }

    onUpdateTributes(updatedTributes);
    setSelectedTributeId(formattedId);
    
    setTimeout(() => setTributeSuccessMsg(""), 3000);
  };

  // Remove monthly record
  const handleDeleteTribute = (id: string, month: number, year: number) => {
    const updated = tributes.filter(t => t.id !== id);
    onUpdateTributes(updated);
    if (selectedTributeId === id) {
      setSelectedTributeId("");
    }
    setTributeSuccessMsg(`Mes ${MONTHS_NAMES[month-1]}/${year} apagado!`);
    setTimeout(() => setTributeSuccessMsg(""), 3000);
  };

  // Reset tribute form to set new month
  const handlePrepareNewMonth = () => {
    setSelectedTributeId("");
    setFieldReceita("0");
    setFieldContador("0");
    setFieldSeguros("0");
    setFieldTributos("0");
    setFieldSalario("0");
    setFieldPlacasMultasPecas("0");
    setFieldArly("0");
    setFieldInvestimento("0");
    setFieldExtras("0");
    setTributeSuccessMsg("");
  };

  // Fleet Totals Consolidation
  const totalPurchase = motorcycles.reduce((acc, m) => acc + (m.purchaseValue || 0), 0);
  const totalIpva = motorcycles.reduce((acc, m) => acc + (m.ipvaVal || 0), 0);
  const totalMaintenance = motorcycles.reduce((acc, m) => acc + (m.maintenanceVal || 0), 0);
  const totalInsurance = motorcycles.reduce((acc, m) => acc + (m.insuranceVal || 0), 0);
  const totalPayments = motorcycles.reduce((acc, m) => acc + getBikeTotalPaid(m), 0);
  const totalLiquid = totalPayments - (totalIpva + totalMaintenance + totalInsurance) - totalPurchase;

  // Sorting of tribute list month-by-month helper
  const sortedTributes = [...tributes].sort((a,b) => b.id.localeCompare(a.id));

  // Current calculated monthly Profit (Tributos)
  const calcSumExpenses = () => {
    return (
      parseVal(fieldContador) +
      parseVal(fieldSeguros) +
      parseVal(fieldTributos) +
      parseVal(fieldSalario) +
      parseVal(fieldPlacasMultasPecas) +
      parseVal(fieldArly) +
      parseVal(fieldInvestimento) +
      parseVal(fieldExtras)
    );
  };
  const calcLucro = parseVal(fieldReceita) - calcSumExpenses();

  return (
    <div className="space-y-8 pb-12 select-none">
      
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl relative overflow-hidden">
        <div className="absolute w-36 h-12 bg-orange-500/5 rounded-full filter blur-xl top-4 right-4 pointer-events-none" />
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">PAINEL DE PLANEJAMENTO INTEGRADO</span>
          <h1 className="text-xl md:text-2xl font-display font-black text-white tracking-tight">
             Gestão de Frota, <span className="text-orange-500">Tributação & Lucros</span>
          </h1>
          <p className="text-xs text-zinc-400">
             Controle o valor real, IPVA, contratos de custos por moto, e acompanhe o balanço financeiro mês a mês.
          </p>
        </div>
      </div>

      {/* --- SEÇÃO 1: CONSOLIDAÇÃO DO VALOR REAL DE TODAS AS MOTAS (SOMATÓRIO AUTOMÁTICO) --- */}
      <div className="bg-gradient-to-br from-zinc-950 to-zinc-900 border border-zinc-900 p-6 rounded-2xl shadow-lg space-y-4">
        <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
          <TrendingUp className="w-5 h-5 text-orange-500" />
          <div>
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">Valor Real Consolidado da Frota</h2>
            <p className="text-[11px] text-zinc-500">Calculado a partir do somatório automático de todas as motos cadastradas</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="bg-black/30 border border-zinc-900/60 p-4 rounded-xl space-y-1 text-center sm:text-left">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Total Recebido</span>
            <span className="text-base font-extrabold text-emerald-400 font-mono block">{formatBRL(totalPayments)}</span>
          </div>

          <div className="bg-black/30 border border-zinc-900/60 p-4 rounded-xl space-y-1 text-center sm:text-left">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Investido (Compra)</span>
            <span className="text-base font-extrabold text-white font-mono block">{formatBRL(totalPurchase)}</span>
          </div>
          
          <div className="bg-black/30 border border-zinc-900/60 p-4 rounded-xl space-y-1 text-center sm:text-left">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Total IPVA</span>
            <span className="text-base font-extrabold text-orange-500/80 font-mono block">{formatBRL(totalIpva)}</span>
          </div>

          <div className="bg-black/30 border border-zinc-900/60 p-4 rounded-xl space-y-1 text-center sm:text-left">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Total Manutenção</span>
            <span className="text-base font-extrabold text-orange-500/80 font-mono block">{formatBRL(totalMaintenance)}</span>
          </div>

          <div className="bg-black/30 border border-zinc-900/60 p-4 rounded-xl space-y-1 text-center sm:text-left">
            <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Total Seguro</span>
            <span className="text-base font-extrabold text-orange-500/80 font-mono block">{formatBRL(totalInsurance)}</span>
          </div>

          <div className="bg-black/35 border border-zinc-900 p-4 rounded-xl space-y-1 col-span-2 lg:col-span-1 text-center sm:text-left">
            <span className={`text-[9px] font-mono uppercase tracking-widest block font-bold ${totalLiquid >= 0 ? 'text-emerald-555' : 'text-red-400'}`}>
              {totalLiquid >= 0 ? 'Lucro Líquido Real' : 'Déficit Líquido Real'}
            </span>
            <span className={`text-base font-black font-mono block ${totalLiquid >= 0 ? 'text-emerald-400' : 'text-red-500'}`}>{formatBRL(totalLiquid)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        
        {/* --- SEÇÃO 2: CARDS DETALHADOS POR MOTO (EDITÁVEIS INLINE) --- */}
        <div className="xl:col-span-7 space-y-5">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-base font-display font-medium text-white tracking-tight">Custos por Motocicleta</h2>
              <p className="text-[11px] text-zinc-500">Valores editáveis para o cálculo do valor líquido por veículo</p>
            </div>
            <span className="px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[10px] font-mono text-zinc-400 font-bold uppercase">
              {motorcycles.length} motos
            </span>
          </div>

          {motorcycles.length === 0 ? (
            <div className="bg-zinc-950 p-8 rounded-2xl border border-zinc-900 text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-xs text-zinc-400">Nenhum veículo cadastrado na frota corporativa.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {motorcycles.map(bike => {
                const edits = getBikeEditValues(bike.id, bike);
                
                // Real-time calculation of total received
                const bikePurchase = parseVal(edits.purchaseValue);
                const bikeIpva = parseVal(edits.ipvaVal);
                const bikeMaint = parseVal(edits.maintenanceVal);
                const bikeIns = parseVal(edits.insuranceVal);
                const bikeManualPayments = parseVal(edits.additionalPayments);
                
                // Calculate rent faturamento from system (Billings/Cobranças) - ONLY for current active contract
                let tenantSystemPaid = 0;
                const isContractActive = bike.contractStatus === "Ativo";
                if (isContractActive && bike.reservedByCpf && users) {
                  const targetCpf = bike.reservedByCpf.replace(/\D/g, "");
                  const tenant = users.find(u => u.cpf.replace(/\D/g, "") === targetCpf);
                  if (tenant) {
                    if (tenant.installments) {
                      tenant.installments.forEach(inst => {
                        if (inst.status === "Pago" && inst.paidValue) {
                          tenantSystemPaid += inst.paidValue;
                        }
                      });
                    }
                    if (tenant.entries) {
                      tenant.entries.forEach(entry => {
                        tenantSystemPaid += entry.value;
                      });
                    }
                  }
                }
                const bikeTotalPaid = tenantSystemPaid + bikeManualPayments;
                const bikeLiquid = bikeTotalPaid - (bikeIpva + bikeMaint + bikeIns) - bikePurchase;

                return (
                  <div 
                    key={bike.id} 
                    className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 transition-all rounded-xl p-4 flex flex-col justify-between space-y-4"
                  >
                    {/* Bike card header path */}
                    <div>
                      <div className="flex items-start justify-between border-b border-zinc-900/60 pb-2">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-mono text-orange-500 font-bold uppercase tracking-wider block bg-orange-500/5 border border-orange-500/10 px-1.5 py-0.5 rounded w-max">
                            {bike.plate || "SEM PLACA"}
                          </span>
                          <h4 className="text-xs font-bold text-white truncate leading-tight pt-1">
                            {bike.brand} {bike.model}
                          </h4>
                          <span className="text-[10px] font-mono text-zinc-500 block">Ano: {bike.year}</span>
                        </div>
                        <Bike className="w-4 h-4 text-zinc-700" />
                      </div>

                      {/* Display renter name if active */}
                      <div className="pt-2 text-[10px] font-mono text-zinc-500 flex flex-col gap-0.5">
                        <div>
                          <span>Locatário: </span>
                          <strong className={(isContractActive && bike.reservedByName) ? "text-orange-450" : "text-zinc-650"}>
                            {(isContractActive && bike.reservedByName) ? bike.reservedByName : "Sem Vínculo Ativo"}
                          </strong>
                        </div>
                        <div className="flex justify-between text-[9px] text-zinc-450 mt-1">
                          <span>Pago na Fatura:</span>
                          <span className="font-bold text-emerald-400">{formatBRL(tenantSystemPaid)}</span>
                        </div>
                      </div>

                      {/* Inputs space grid */}
                      <div className="grid grid-cols-2 gap-2 pt-3">
                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-zinc-500 font-bold uppercase block">Vl. Compra</label>
                          <div className="relative">
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">R$</span>
                            <input 
                              type="text" 
                              value={edits.purchaseValue}
                              onChange={(e) => handleBikeFieldChange(bike.id, "purchaseValue", e.target.value)}
                              className="w-full h-8 bg-zinc-900 border border-zinc-900 text-white rounded text-[10px] font-mono pl-5 pr-1 outline-none focus:border-orange-500/50"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-zinc-500 font-bold uppercase block">IPVA</label>
                          <div className="relative">
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">R$</span>
                            <input 
                              type="text" 
                              value={edits.ipvaVal}
                              onChange={(e) => handleBikeFieldChange(bike.id, "ipvaVal", e.target.value)}
                              className="w-full h-8 bg-zinc-900 border border-zinc-900 text-white rounded text-[10px] font-mono pl-5 pr-1 outline-none focus:border-orange-500/50"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-zinc-500 font-bold uppercase block">Manutenção</label>
                          <div className="relative">
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">R$</span>
                            <input 
                              type="text" 
                              value={edits.maintenanceVal}
                              onChange={(e) => handleBikeFieldChange(bike.id, "maintenanceVal", e.target.value)}
                              className="w-full h-8 bg-zinc-900 border border-zinc-900 text-white rounded text-[10px] font-mono pl-5 pr-1 outline-none focus:border-orange-500/50"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[8px] font-mono text-zinc-500 font-bold uppercase block">Seguro</label>
                          <div className="relative">
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">R$</span>
                            <input 
                              type="text" 
                              value={edits.insuranceVal}
                              onChange={(e) => handleBikeFieldChange(bike.id, "insuranceVal", e.target.value)}
                              className="w-full h-8 bg-zinc-900 border border-zinc-900 text-white rounded text-[10px] font-mono pl-5 pr-1 outline-none focus:border-orange-500/50"
                            />
                          </div>
                        </div>

                        <div className="col-span-2 space-y-1">
                          <label className="text-[8px] font-mono text-zinc-500 font-bold uppercase block">Ajustes / Manuais Recebidos</label>
                          <div className="relative">
                            <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[9px] text-zinc-600 font-mono">R$</span>
                            <input 
                              type="text" 
                              value={edits.additionalPayments}
                              placeholder="Outras receitas registradas"
                              onChange={(e) => handleBikeFieldChange(bike.id, "additionalPayments", e.target.value)}
                              className="w-full h-8 bg-zinc-900 border border-zinc-900 text-white rounded text-[10px] font-mono pl-5 pr-1 outline-none focus:border-orange-500/50"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Calculated Liquid Value and save path */}
                    <div className="border-t border-zinc-900/60 pt-3 flex items-center justify-between bg-zinc-950/40">
                      <div>
                        <span className={`text-[8px] font-mono font-bold uppercase tracking-wider block ${bikeLiquid >= 0 ? "text-emerald-500" : "text-red-500"}`}>
                          {bikeLiquid >= 0 ? "Lucro Real" : "Déficit / Prejuízo Real"}
                        </span>
                        <span className={`text-xs font-bold font-mono ${bikeLiquid >= 0 ? "text-emerald-400" : "text-red-500"}`}>
                          {formatBRL(bikeLiquid)}
                        </span>
                      </div>

                      <button
                        onClick={() => handleSaveBike(bike.id)}
                        className={`h-7 px-2.5 rounded-lg text-[9px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all ${
                          saveSuccessMap[bike.id]
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : "bg-orange-500 hover:bg-orange-400 text-black shadow"
                        }`}
                      >
                        <Save className="w-3 h-3" /> {saveSuccessMap[bike.id] ? "Salvo!" : "Salvar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* --- SEÇÃO 3: PAINEL DE CONTROLE DE TRIBUTOS MENSAL (EDITÁVEL) --- */}
        <div className="xl:col-span-5 space-y-6">
          
          {/* Main Tribute Card form */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 md:p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="w-4 h-4 text-orange-500" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">Tributos & Balanço Mensal</h3>
              </div>
              <button
                onClick={handlePrepareNewMonth}
                className="py-1 px-2 border border-zinc-800 hover:border-orange-500 text-zinc-400 hover:text-white rounded-[7px] text-[9px] font-mono font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer transition-all"
              >
                <Plus className="w-3 h-3" /> Novo Mês
              </button>
            </div>

            {/* Dynamic Status message */}
            {tributeSuccessMsg && (
              <div className="p-3 bg-emerald-500/5 text-emerald-400 border border-emerald-500/15 rounded-xl text-[11px] flex items-center gap-2 font-mono">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>{tributeSuccessMsg}</span>
              </div>
            )}

            <form onSubmit={handleSaveTributeSubmit} className="space-y-4">
              
              {/* Year and Month controls */}
              <div className="grid grid-cols-2 gap-3 bg-zinc-900/10 p-3 border border-zinc-900 rounded-xl">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Mês</label>
                  <select 
                    value={tributeMonth}
                    onChange={(e) => setTributeMonth(parseInt(e.target.value))}
                    disabled={!!selectedTributeId}
                    className="w-full h-9 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-lg text-xs px-2.5 outline-none font-semibold cursor-pointer"
                  >
                    {MONTHS_NAMES.map((m, idx) => (
                      <option key={idx} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Ano</label>
                  <select 
                    value={tributeYear}
                    onChange={(e) => setTributeYear(parseInt(e.target.value))}
                    disabled={!!selectedTributeId}
                    className="w-full h-9 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-lg text-xs px-2.5 outline-none font-semibold cursor-pointer"
                  >
                    {[2024, 2025, 2026, 2027, 2028, 2029].map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Editable cost fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                
                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Receita Bruta</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldReceita}
                      onChange={(e) => setFieldReceita(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Contador</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldContador}
                      onChange={(e) => setFieldContador(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Seguros</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldSeguros}
                      onChange={(e) => setFieldSeguros(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Tributos / Impostos</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldTributos}
                      onChange={(e) => setFieldTributos(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Salários & Pró-labore</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldSalario}
                      onChange={(e) => setFieldSalario(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Placas, Multas & Peças</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldPlacasMultasPecas}
                      onChange={(e) => setFieldPlacasMultasPecas(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Arly</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldArly}
                      onChange={(e) => setFieldArly(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Investimento</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldInvestimento}
                      onChange={(e) => setFieldInvestimento(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Extras / Despesas Diversas</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-zinc-500">R$</span>
                    <input 
                      type="text" 
                      value={fieldExtras}
                      onChange={(e) => setFieldExtras(e.target.value)}
                      className="w-full h-10 bg-zinc-900/30 border border-zinc-900 focus:border-orange-500 text-white rounded-xl pl-8 pr-3 text-xs outline-none transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Automatic Profit card result */}
              <div className="bg-zinc-900/40 p-4 border border-zinc-900 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-extrabold">Lucro Líquido Real</span>
                  <div className="text-[11px] font-mono text-zinc-500">
                    Previsão para {MONTHS_NAMES[tributeMonth-1]}/{tributeYear}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-base font-black font-mono block ${calcLucro >= 0 ? "text-emerald-400" : "text-red-500"}`}>
                    {formatBRL(calcLucro)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-11 bg-orange-500 hover:bg-orange-400 text-black font-black text-xs rounded-xl flex items-center justify-center gap-2 uppercase tracking-wider transition-all shadow-md shadow-orange-500/5 cursor-pointer border border-transparent"
              >
                <Save className="w-4 h-4" /> {selectedTributeId ? "Atualizar Valores do Mês" : "Gravar Balanço do Mês"}
              </button>
            </form>
          </div>

          {/* --- CONFIRA MÊS A MÊS --- */}
          <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 md:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-orange-500" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Histórico Mês a Mês</h3>
            </div>

            {tributes.length === 0 ? (
              <div className="p-6 text-center text-xs text-zinc-600 bg-zinc-900/10 border border-zinc-900 rounded-xl">
                Nenhum balanço mensal registrado ainda. Insira valores acima e salve.
              </div>
            ) : (
              <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
                {sortedTributes.map(rec => {
                  const mExpenses = rec.contador + rec.seguros + rec.tributos + rec.salario + rec.placasMultasPecas + rec.arly + rec.investimento + rec.extras;
                  const mLucro = rec.receita - mExpenses;
                  const isCurrentSelected = selectedTributeId === rec.id;

                  return (
                    <div 
                      key={rec.id}
                      onClick={() => handleSelectTribute(rec)}
                      className={`p-3.5 border rounded-xl flex items-center justify-between cursor-pointer transition-all hover:translate-x-0.5 ${
                        isCurrentSelected 
                          ? "bg-orange-500/5 border-orange-500 text-white" 
                          : "bg-zinc-900/20 border-zinc-900 text-zinc-300 hover:bg-zinc-900/40 hover:border-zinc-800"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">
                            {MONTHS_NAMES[rec.month-1]} / {rec.year}
                          </span>
                          {isCurrentSelected && (
                            <span className="bg-orange-500 text-black text-[7px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded">Ativo</span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-500">
                          <span>Rec: <span className="text-zinc-300">{formatBRL(rec.receita)}</span></span>
                          <span>Desp: <span className="text-zinc-400">{formatBRL(mExpenses)}</span></span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-[8px] font-mono text-zinc-500 block uppercase font-bold">Lucro</span>
                          <span className={`text-xs font-bold font-mono ${mLucro >= 0 ? "text-emerald-400" : "text-red-500"}`}>
                            {formatBRL(mLucro)}
                          </span>
                        </div>
                        
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTribute(rec.id, rec.month, rec.year);
                          }}
                          className="p-1.5 rounded-lg bg-zinc-900 hover:bg-red-500/10 text-zinc-600 hover:text-red-400 transition-all border border-[#1b1b22]"
                          title="Excluir Mês"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
}
