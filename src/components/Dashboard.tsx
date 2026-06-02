import React, { useState, useEffect } from "react";
import { 
  Wrench, 
  Bike, 
  CircleAlert, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CircleCheck, 
  ShieldAlert, 
  Cpu,
  ChevronLeft,
  ChevronRight,
  Calendar,
  AlertOctagon,
  ArrowUpRight,
  TrendingDown,
  Activity,
  Edit2,
  X,
  Check
} from "lucide-react";
import { ServiceSchedule, Motorcycle, Part, FinancialTransaction } from "../types";

// Helper for local storage persistent editing
const getStoredVal = (key: string, defaultValue: any) => {
  try {
    const sav = localStorage.getItem(`mmotos_dash_${key}`);
    if (sav !== null) return JSON.parse(sav);
  } catch (e) {
    console.error("Error reading localStorage", e);
  }
  return defaultValue;
};

const setStoredVal = (key: string, value: any) => {
  try {
    localStorage.setItem(`mmotos_dash_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error("Error writing localStorage", e);
  }
};

interface DashboardProps {
  services: ServiceSchedule[];
  motorcycles: Motorcycle[];
  inventory: Part[];
  transactions: FinancialTransaction[];
  setView: (view: string) => void;
}

export default function Dashboard({ services, motorcycles, inventory, transactions, setView }: DashboardProps) {
  // Calculations
  const activeServices = services.filter(s => s.status !== 'Entregue');
  
  // Interactive month indices
  const [faturamentoMonthIdx, setFaturamentoMonthIdx] = useState(4); // Default to Maio (index 4)
  const [apuracaoMonthIdx, setApuracaoMonthIdx] = useState(4); // Default to Maio (index 4)

  const MONTHS = [
    "Janeiro 2026",
    "Fevereiro 2026",
    "Março 2026",
    "Abril 2026",
    "Maio 2026",
    "Junho 2026",
    "Julho 2026",
    "Agosto 2026",
    "Setembro 2026",
    "Outubro 2026",
    "Novembro 2026",
    "Dezembro 2026"
  ];

  // Editable states with storage fallback
  const [valTotalMotos, setValTotalMotos] = useState(() => getStoredVal("totalMotos", 13));
  const [valMotosAlugadas, setValMotosAlugadas] = useState(() => getStoredVal("motosAlugadas", 11));
  const [valMotosDisponiveis, setValMotosDisponiveis] = useState(() => getStoredVal("motosDisponiveis", 1));
  const [valMotosManutencao, setValMotosManutencao] = useState(() => getStoredVal("motosManutencao", 1));

  const [faturamentos, setFaturamentos] = useState<{[key: number]: number}>(() => getStoredVal("faturamentos", {
    0: 38600, 1: 41250, 2: 45800, 3: 49320, 4: 9693.77, 5: 56120, 6: 58900, 7: 57300, 8: 61400, 9: 64950, 10: 68200, 11: 75600
  }));

  const [apuracoes, setApuracoes] = useState<{[key: number]: number}>(() => getStoredVal("apuracoes", {
    0: 24400, 1: 26100, 2: 29400, 3: 30820, 4: 6573.77, 5: 35720, 6: 37400, 7: 36200, 8: 39200, 9: 41850, 10: 43700, 11: 47800
  }));

  const [valWeeklyReceita, setValWeeklyReceita] = useState(() => getStoredVal("weeklyReceita", 1422.57));
  const [valAtrasoValor, setValAtrasoValor] = useState(() => getStoredVal("atrasoValor", 712.03));
  const [valAtrasoLocatarios, setValAtrasoLocatarios] = useState(() => getStoredVal("atrasoLocatarios", 11));
  const [valAcumulosCount, setValAcumulosCount] = useState(() => getStoredVal("acumulosCount", 3));
  const [valAcumulosDetails, setValAcumulosDetails] = useState(() => getStoredVal("acumulosDetails", "alertas ativos detectados"));

  // Editing UI Control State
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [tempVal1, setTempVal1] = useState("");
  const [tempVal2, setTempVal2] = useState("");
  const [tempValText, setTempValText] = useState("");

  // Dynamically sync dashboard stats when the motorcycles catalog changes
  useEffect(() => {
    if (motorcycles && motorcycles.length > 0) {
      const actualTotal = motorcycles.length;
      const actualAlugadas = motorcycles.filter(m => m.status === 'Alugada').length;
      const actualManutencao = motorcycles.filter(m => m.status === 'Em breve').length;
      // "deduzir no card de motos disponiveis tambem as motos no card de manutenção" -> deducting actualManutencao count
      const actualDisponiveisBase = motorcycles.filter(m => m.status === 'Disponível').length;
      const actualDisponiveis = Math.max(0, actualDisponiveisBase - actualManutencao);

      setValTotalMotos(actualTotal);
      setValMotosAlugadas(actualAlugadas);
      setValMotosDisponiveis(actualDisponiveis);
      setValMotosManutencao(actualManutencao);

      setStoredVal("totalMotos", actualTotal);
      setStoredVal("motosAlugadas", actualAlugadas);
      setStoredVal("motosDisponiveis", actualDisponiveis);
      setStoredVal("motosManutencao", actualManutencao);
    }
  }, [motorcycles]);

  // Month navigation handlers
  const prevMonthFaturamento = () => {
    setFaturamentoMonthIdx(prev => (prev === 0 ? 11 : prev - 1));
  };
  const nextMonthFaturamento = () => {
    setFaturamentoMonthIdx(prev => (prev === 11 ? 0 : prev + 1));
  };

  const prevMonthApuracao = () => {
    setApuracaoMonthIdx(prev => (prev === 0 ? 11 : prev - 1));
  };
  const nextMonthApuracao = () => {
    setApuracaoMonthIdx(prev => (prev === 11 ? 0 : prev + 1));
  };

  // Helper calculations for displaying
  const getMonthlyFaturamento = (idx: number) => {
    return faturamentos[idx] !== undefined ? faturamentos[idx] : 9693.77;
  };

  const getMonthlyApuracao = (idx: number) => {
    const baseVal = apuracoes[idx] !== undefined ? apuracoes[idx] : 6573.77;
    let maintExpenses = 0;
    if (services && services.length > 0) {
      services.forEach(srv => {
        if (srv.createdByRole !== 'locatario' && srv.date) {
          try {
            const parts = srv.date.split("-");
            if (parts.length >= 2) {
              const year = parseInt(parts[0]);
              const month = parseInt(parts[1]) - 1;
              if (year === 2026 && month === idx) {
                maintExpenses += srv.totalValue || srv.laborValue || 0;
              }
            }
          } catch (e) {
            console.error(e);
          }
        }
      });
    }
    return Math.max(0, baseVal - maintExpenses);
  };

  // Trigger modal config on click
  const openEditor = (cardId: string) => {
    setEditingCard(cardId);
    if (cardId === "total_motos") {
      setTempVal1(valTotalMotos.toString());
    } else if (cardId === "motos_alugadas") {
      setTempVal1(valMotosAlugadas.toString());
    } else if (cardId === "motos_disponiveis") {
      setTempVal1(valMotosDisponiveis.toString());
    } else if (cardId === "motos_manutencao") {
      setTempVal1(valMotosManutencao.toString());
    } else if (cardId === "faturamento_mes") {
      setTempVal1(getMonthlyFaturamento(faturamentoMonthIdx).toString());
    } else if (cardId === "faturamento_semana") {
      setTempVal1(valWeeklyReceita.toString());
    } else if (cardId === "atraso") {
      setTempVal1(valAtrasoValor.toString());
      setTempVal2(valAtrasoLocatarios.toString());
    } else if (cardId === "acumulos") {
      setTempVal1(valAcumulosCount.toString());
      setTempValText(valAcumulosDetails);
    } else if (cardId === "apuracao") {
      setTempVal1(getMonthlyApuracao(apuracaoMonthIdx).toString());
    }
  };

  const saveEditedValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    if (editingCard === "total_motos") {
      const num = parseInt(tempVal1) || 0;
      setValTotalMotos(num);
      setStoredVal("totalMotos", num);
    } else if (editingCard === "motos_alugadas") {
      const num = parseInt(tempVal1) || 0;
      setValMotosAlugadas(num);
      setStoredVal("motosAlugadas", num);
    } else if (editingCard === "motos_disponiveis") {
      const num = parseInt(tempVal1) || 0;
      setValMotosDisponiveis(num);
      setStoredVal("motosDisponiveis", num);
    } else if (editingCard === "motos_manutencao") {
      const num = parseInt(tempVal1) || 0;
      setValMotosManutencao(num);
      setStoredVal("motosManutencao", num);
    } else if (editingCard === "faturamento_mes") {
      const num = parseFloat(tempVal1) || 0;
      const updated = { ...faturamentos, [faturamentoMonthIdx]: num };
      setFaturamentos(updated);
      setStoredVal("faturamentos", updated);
    } else if (editingCard === "faturamento_semana") {
      const num = parseFloat(tempVal1) || 0;
      setValWeeklyReceita(num);
      setStoredVal("weeklyReceita", num);
    } else if (editingCard === "atraso") {
      const val = parseFloat(tempVal1) || 0;
      const count = parseInt(tempVal2) || 0;
      setValAtrasoValor(val);
      setValAtrasoLocatarios(count);
      setStoredVal("atrasoValor", val);
      setStoredVal("atrasoLocatarios", count);
    } else if (editingCard === "acumulos") {
      const count = parseInt(tempVal1) || 0;
      setValAcumulosCount(count);
      setValAcumulosDetails(tempValText);
      setStoredVal("acumulosCount", count);
      setStoredVal("acumulosDetails", tempValText);
    } else if (editingCard === "apuracao") {
      const num = parseFloat(tempVal1) || 0;
      const updated = { ...apuracoes, [apuracaoMonthIdx]: num };
      setApuracoes(updated);
      setStoredVal("apuracoes", updated);
    }

    setEditingCard(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h2 className="text-xl font-display font-bold text-white uppercase tracking-tight">Painel Corporativo</h2>
          <p className="text-xs text-zinc-500">Clique em qualquer um dos cards abaixo para editar seus valores instantaneamente.</p>
        </div>
      </div>

      {/* Corporate Dashboard Cards Grid (9 Cards requested by the user) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        
        {/* Card 1: Total de motos */}
        <div 
          onClick={() => openEditor("total_motos")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-orange-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-orange-500" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-zinc-500 tracking-wider uppercase block">Inventário Geral</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Total de Motos</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500">
              <Bike className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-3xl font-bold font-display text-white">{valTotalMotos}</span>
            <span className="text-[10px] font-mono text-zinc-400 group-hover:text-orange-400 transition-colors">motos prontas em frota ✎</span>
          </div>
        </div>

        {/* Card 2: Motos alugadas */}
        <div 
          onClick={() => openEditor("motos_alugadas")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-cyan-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-cyan-500 tracking-wider uppercase block">Operação Comercial</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Motos Alugadas</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-3xl font-bold font-display text-white">{valMotosAlugadas}</span>
            <span className="text-[10px] font-mono text-cyan-400 group-hover:text-cyan-300 transition-colors">
              Ativas em contrato ({valTotalMotos > 0 ? Math.round((valMotosAlugadas / valTotalMotos) * 100) : 0}%) ✎
            </span>
          </div>
        </div>

        {/* Card 3: Motos disponíveis */}
        <div 
          onClick={() => openEditor("motos_disponiveis")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-emerald-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-emerald-500 tracking-wider uppercase block">Estoque Disponível</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Disponíveis</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CircleCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-3xl font-bold font-display text-white">{valMotosDisponiveis}</span>
            <span className="text-[10px] font-mono text-emerald-500 group-hover:text-emerald-300 transition-colors">livres para entrega ✎</span>
          </div>
        </div>

        {/* Card 4: Motos em preparação */}
        <div 
          onClick={() => openEditor("motos_manutencao")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-amber-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-amber-500 tracking-wider uppercase block">Suporte Técnico</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Em breve</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-3xl font-bold font-display text-white">{valMotosManutencao}</span>
            <span className="text-[10px] font-mono text-amber-500 group-hover:text-amber-400 transition-colors">motos em breve / lançamento ✎</span>
          </div>
        </div>

        {/* Card 5: Faturamento do mês (With Month-by-Month dynamic selection) */}
        <div 
          className="bg-zinc-950 p-5 rounded-2xl border border-orange-500/10 hover:border-orange-500/40 hover:bg-zinc-900/5 transition-all flex flex-col justify-between h-[155px] shadow-md relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={() => openEditor("faturamento_mes")} className="p-1 hover:bg-zinc-905 bg-zinc-900 rounded border border-zinc-800 cursor-pointer" title="Editar valor">
              <Edit2 className="w-3.5 h-3.5 text-orange-400" />
            </button>
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-orange-500 tracking-wider uppercase block">Apuração Mensal</span>
              <h3 className="text-sm font-semibold text-white tracking-wide font-sans">Faturamento do Mês</h3>
            </div>
            {/* Interactive Month Switcher Controls */}
            <div className="flex items-center bg-zinc-900 border border-zinc-850 rounded-lg p-0.5 shadow-sm z-10">
              <button 
                onClick={prevMonthFaturamento}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Mês Anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9px] font-mono font-bold text-zinc-300 px-1.5 min-w-[65px] text-center">
                {MONTHS[faturamentoMonthIdx].split(" ")[0]}
              </span>
              <button 
                onClick={nextMonthFaturamento}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Próximo Mês"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div onClick={() => openEditor("faturamento_mes")} className="flex items-baseline justify-between mt-auto cursor-pointer">
            <span className="text-2xl font-bold font-display text-white">
              {getMonthlyFaturamento(faturamentoMonthIdx).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
            <span className="text-[9px] font-mono text-orange-400 hover:text-orange-300 transition-colors flex items-center gap-0.5">
              Editar ✎
            </span>
          </div>
        </div>

        {/* Card 6: Faturamento da semana */}
        <div 
          onClick={() => openEditor("faturamento_semana")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-[#00E5FF]/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-[#00E5FF]" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-[#00E5FF] tracking-wider uppercase block">Relatório Rápido</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Faturamento da Semana</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[#00E5FF]">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-2xl font-bold font-display text-white">
              {valWeeklyReceita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
            <span className="text-[9px] font-mono text-zinc-500 group-hover:text-[#00E5FF] transition-colors">Semana ativa • Editar ✎</span>
          </div>
        </div>

        {/* Card 7: Pagamentos em atraso */}
        <div 
          onClick={() => openEditor("atraso")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-red-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-red-400" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-red-500 tracking-wider uppercase block">Controle de Inadimplência</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Pagamentos em Atraso</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 animate-pulse">
              <AlertOctagon className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-2xl font-bold font-display text-red-500">
              {valAtrasoValor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
            <span className="text-[9px] font-mono text-zinc-400 font-bold bg-zinc-900 px-2 py-0.5 rounded-full group-hover:text-red-400 transition-colors">
              {valAtrasoLocatarios} locatários ✎
            </span>
          </div>
        </div>

        {/* Card 8: Alertas de acúmulo */}
        <div 
          onClick={() => openEditor("acumulos")}
          className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 hover:border-orange-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between h-[155px] shadow-sm relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Edit2 className="w-3.5 h-3.5 text-orange-400" />
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-orange-500 tracking-wider uppercase block">Gargalo / Backlogs</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Alertas de Acúmulo</h3>
            </div>
            <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between mt-auto">
            <span className="text-2xl font-bold font-display text-zinc-200">{valAcumulosCount} Acúmulos</span>
            <span className="text-[9.5px] font-mono text-zinc-500 group-hover:text-orange-400 transition-colors">{valAcumulosDetails} ✎</span>
          </div>
        </div>

        {/* Card 9: Apuração do mês (With Month-by-Month dynamic selection) */}
        <div 
          className="bg-zinc-950 p-5 rounded-2xl border border-emerald-500/10 hover:border-emerald-500/40 hover:bg-zinc-900/5 transition-all flex flex-col justify-between h-[155px] shadow-md relative overflow-hidden group select-none"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button onClick={() => openEditor("apuracao")} className="p-1 hover:bg-zinc-905 bg-zinc-900 rounded border border-zinc-800 cursor-pointer" title="Editar valor">
              <Edit2 className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono text-emerald-500 tracking-wider uppercase block">Resultado Líquido</span>
              <h3 className="text-sm font-semibold text-white tracking-wide">Apuração Líquido</h3>
            </div>
            {/* Interactive Month Switcher Controls */}
            <div className="flex items-center bg-zinc-900 border border-zinc-850 rounded-lg p-0.5 shadow-sm z-10">
              <button 
                onClick={prevMonthApuracao}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Mês Anterior"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="text-[9px] font-mono font-bold text-zinc-300 px-1.5 min-w-[65px] text-center">
                {MONTHS[apuracaoMonthIdx].split(" ")[0]}
              </span>
              <button 
                onClick={nextMonthApuracao}
                className="p-1 hover:bg-zinc-800 rounded text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Próximo Mês"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          
          <div onClick={() => openEditor("apuracao")} className="flex items-baseline justify-between mt-auto cursor-pointer">
            <span className="text-2xl font-bold font-display text-emerald-400">
              {getMonthlyApuracao(apuracaoMonthIdx).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
            <span className="text-[9px] font-mono text-emerald-500/90 font-bold bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 group-hover:bg-emerald-500/10 transition-colors">
              Margem de lucro {getMonthlyFaturamento(apuracaoMonthIdx) > 0 ? Math.round((getMonthlyApuracao(apuracaoMonthIdx) / getMonthlyFaturamento(apuracaoMonthIdx)) * 100) : 0}% ✎
            </span>
          </div>
        </div>

      </div>

      {/* Dynamic 24-Hour Active Reservations Section (requested by the user) */}
      {motorcycles.some(m => m.status === 'Reservado') && (
        <div className="bg-zinc-950 p-6 rounded-2xl border border-red-500/30 shadow-lg space-y-4 animate-pulse duration-[2000ms]">
          <div className="flex items-center gap-2 text-red-500">
            <span className="w-2.5 h-2.5 rounded-full bg-red-550 animate-ping inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block -ml-3.5"></span>
            <h3 className="text-sm font-bold font-mono tracking-wider uppercase">RESERVAS ATIVAS (24H COUTDOWN DETECTADA)</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {motorcycles.filter(m => m.status === 'Reservado').map(m => (
              <div key={m.id} className="bg-zinc-900/60 p-4 rounded-xl border border-red-500/20 space-y-3">
                <div className="flex justify-between items-start border-b border-zinc-805 pb-2">
                  <div>
                    <span className="text-[9px] font-mono text-red-400 font-extrabold uppercase bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                      Moto Reservada
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1.5">{m.brand} {m.model} ({m.year})</h4>
                  </div>
                  <span className="text-[10px] font-mono text-zinc-500 bg-zinc-950 px-2 py-1 rounded border border-zinc-900">
                    ID: {m.id}
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Nome do Locatário:</span>
                    <span className="text-white font-semibold">{m.reservedByName || "Não informado"}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Contato / Telefone:</span>
                    <span className="text-red-450 font-mono font-bold">{m.reservedByPhone || "Não informado"}</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>CPF:</span>
                    <span className="text-zinc-300 font-mono text-[11px]">{m.reservedByCpf || "Não informado"}</span>
                  </div>
                  {m.reservedAt && (
                    <div className="flex items-center justify-between text-zinc-500 text-[10px] pt-1">
                      <span>Data/Hora da Reserva:</span>
                      <span>{m.reservedAt}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Elegant Modal Backdrop and Form for Editing */}
      {editingCard && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-md p-6 shadow-2xl space-y-5 animate-scale-up">
            <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-widest block">ADMIN EDIT</span>
                <h3 className="text-base font-bold text-white font-display">
                  {editingCard === "total_motos" && "Editar Total de Motos"}
                  {editingCard === "motos_alugadas" && "Editar Motos Alugadas"}
                  {editingCard === "motos_disponiveis" && "Editar Motos Disponíveis"}
                  {editingCard === "motos_manutencao" && "Editar Em breve"}
                  {editingCard === "faturamento_mes" && `Editar Faturamento - ${MONTHS[faturamentoMonthIdx]}`}
                  {editingCard === "faturamento_semana" && "Editar Faturamento Semanal"}
                  {editingCard === "atraso" && "Editar Pagamentos em Atraso"}
                  {editingCard === "acumulos" && "Editar Alertas de Acúmulo"}
                  {editingCard === "apuracao" && `Editar Apuração - ${MONTHS[apuracaoMonthIdx]}`}
                </h3>
              </div>
              <button 
                onClick={() => setEditingCard(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-900 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={saveEditedValue} className="space-y-4">
              {/* Card-specific input fields */}
              {(editingCard === "total_motos" || editingCard === "motos_alugadas" || editingCard === "motos_disponiveis" || editingCard === "motos_manutencao") && (
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Quantidade de Motocicletas</label>
                  <input
                    type="number"
                    value={tempVal1}
                    onChange={(e) => setTempVal1(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-4 py-3 text-white font-display font-medium text-lg leading-none outline-none transition-all"
                    placeholder="Ex: 13"
                    autoFocus
                    required
                    min="0"
                  />
                </div>
              )}

              {editingCard === "faturamento_mes" && (
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Faturamento Técnico (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tempVal1}
                    onChange={(e) => setTempVal1(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-4 py-3 text-white font-display font-medium text-lg leading-none outline-none transition-all"
                    placeholder="Ex: 9693.77"
                    autoFocus
                    required
                  />
                </div>
              )}

              {editingCard === "faturamento_semana" && (
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Valor Semanal (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tempVal1}
                    onChange={(e) => setTempVal1(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-[#00E5FF] rounded-xl px-4 py-3 text-white font-display font-medium text-lg leading-none outline-none transition-all"
                    placeholder="Ex: 1422.57"
                    autoFocus
                    required
                  />
                </div>
              )}

              {editingCard === "atraso" && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Valor Total Inadimplente (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={tempVal1}
                      onChange={(e) => setTempVal1(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl px-4 py-3 text-white font-display font-medium text-base outline-none transition-all"
                      placeholder="Ex: 712.03"
                      autoFocus
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Quantidade de Locatários com Débito</label>
                    <input
                      type="number"
                      value={tempVal2}
                      onChange={(e) => setTempVal2(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-red-500 rounded-xl px-4 py-3 text-white font-display font-medium text-base outline-none transition-all"
                      placeholder="Ex: 11"
                      required
                      min="0"
                    />
                  </div>
                </div>
              )}

              {editingCard === "acumulos" && (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Quantidade de Acúmulos</label>
                    <input
                      type="number"
                      value={tempVal1}
                      onChange={(e) => setTempVal1(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-4 py-3 text-white font-display font-medium text-base outline-none transition-all"
                      placeholder="Ex: 3"
                      autoFocus
                      required
                      min="0"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Descrição dos Alertas</label>
                    <input
                      type="text"
                      value={tempValText}
                      onChange={(e) => setTempValText(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-4 py-3 text-white text-xs outline-none transition-all"
                      placeholder="Ex: alertas ativos detectados"
                      required
                    />
                  </div>
                </div>
              )}

              {editingCard === "apuracao" && (
                <div className="space-y-2">
                  <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">Resultado Líquido do Mês (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tempVal1}
                    onChange={(e) => setTempVal1(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl px-4 py-3 text-white font-display font-medium text-lg leading-none outline-none transition-all"
                    placeholder="Ex: 6573.77"
                    autoFocus
                    required
                  />
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingCard(null)}
                  className="w-1/2 py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-bold uppercase rounded-xl transition-colors cursor-pointer text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold uppercase rounded-xl transition-colors cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  <Check className="w-4 h-4 shrink-0" /> Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
