import React, { useState } from "react";
import { 
  CreditCard, 
  User, 
  Bike, 
  Calendar, 
  Plus, 
  Trash2, 
  Sparkles, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Coins, 
  Search, 
  Copy, 
  Check, 
  TrendingUp, 
  DollarSign, 
  Info,
  CalendarCheck,
  ChevronRight,
  UserX,
  FileText
} from "lucide-react";
import { FinancialTransaction, UserAccount, Motorcycle, Installment, Entry, ServiceSchedule } from "../types";

interface FinancialsProps {
  transactions: FinancialTransaction[];
  onSaveState: (transactions: FinancialTransaction[]) => void;
  users: UserAccount[];
  motorcycles: Motorcycle[];
  onUpdateUserAccount: (updatedUser: UserAccount) => void;
  services?: ServiceSchedule[];
}

export default function Financials({ 
  transactions, 
  onSaveState, 
  users = [], 
  motorcycles = [],
  onUpdateUserAccount,
  services = []
}: FinancialsProps) {
  // Filters and general interface modes
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserAccount | null>(null);

  // State for Month-by-Month "Apuração Líquido" navigation
  const [apurYear, setApurYear] = useState(new Date().getFullYear());
  const [apurMonth, setApurMonth] = useState(new Date().getMonth()); // 0 to 11

  // Portuguese month labels
  const PORTUGUESE_MONTHS = [
    "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
    "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
  ];

  const handlePrevMonth = () => {
    setApurMonth(prev => {
      if (prev === 0) {
        setApurYear(y => y - 1);
        return 11;
      }
      return prev - 1;
    });
  };

  const handleNextMonth = () => {
    setApurMonth(prev => {
      if (prev === 11) {
        setApurYear(y => y + 1);
        return 0;
      }
      return prev + 1;
    });
  };
  
  // Modal visibility states
  const [showAddEntryModal, setShowAddEntryModal] = useState(false);
  
  // Add Entry Form state
  const [entryUserCpf, setEntryUserCpf] = useState("");
  const [entryValue, setEntryValue] = useState<number>(0);
  const [entryValueStr, setEntryValueStr] = useState<string>("0");
  const [entryDate, setEntryDate] = useState(new Date().toISOString().split("T")[0]);
  const [entryDescription, setEntryDescription] = useState("Taxa de Entrada / Caução de Moto");

  // Installment Management Modal Form
  const [instNumber, setInstNumber] = useState<number>(1);
  const [instDueDate, setInstDueDate] = useState("");
  const [instValue, setInstValue] = useState<number>(0);
  const [instValueStr, setInstValueStr] = useState<string>("0");
  const [instPix, setInstPix] = useState("");
  const [instQrCode, setInstQrCode] = useState("");

  // Pay Installment Mode states
  const [payingInstallmentId, setPayingInstallmentId] = useState<string | null>(null);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentValue, setPaymentValue] = useState<number>(0);
  const [paymentValueStr, setPaymentValueStr] = useState<string>("0");
  const [isDelayedPay, setIsDelayedPay] = useState(false);
  const [calculatedFine, setCalculatedFine] = useState(0);
  const [calculatedInterest, setCalculatedInterest] = useState(0);
  const [calculatedTotal, setCalculatedTotal] = useState(0);
  const [delayDaysCount, setDelayDaysCount] = useState(0);

  // Clipboard notify
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Inline actions safety confirm states (avoid blocking window.confirm in WebViews/iFrames)
  const [deletingInstallmentId, setDeletingInstallmentId] = useState<string | null>(null);
  const [deletingEntryId, setDeletingEntryId] = useState<string | null>(null);
  const [revertingInstallmentId, setRevertingInstallmentId] = useState<string | null>(null);

  // Helper local date parser (avoiding TZ offset issues)
  const parseLocalDate = (dateStr: string) => {
    if (!dateStr) return new Date();
    const [year, month, day] = dateStr.split("-").map(Number);
    return new Date(year, month - 1, day);
  };

  // Helper date formatter (PT-BR)
  const formatDateBR = (dateStr: string) => {
    if (!dateStr) return "---";
    const [year, month, day] = dateStr.split("-");
    return `${day}/${month}/${year}`;
  };

  // Check if a date string is within the current week (Sunday to Sunday)
  const isDateInCurrentWeek = (dateStr: string) => {
    try {
      if (!dateStr) return false;
      const targetDate = parseLocalDate(dateStr);
      targetDate.setHours(0, 0, 0, 0);

      const today = new Date();
      const currentDayOfWeek = today.getDay(); // 0: Sunday, 1: Monday, ... 6: Saturday
      
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - currentDayOfWeek);
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 7);
      endOfWeek.setHours(23, 59, 59, 999);

      return targetDate >= startOfWeek && targetDate <= endOfWeek;
    } catch (e) {
      return false;
    }
  };

  // Check if a date string is within the current calendar month (01 to 31)
  const isDateInCurrentMonth = (dateStr: string) => {
    try {
      if (!dateStr) return false;
      const targetDate = parseLocalDate(dateStr);
      const today = new Date();
      return targetDate.getFullYear() === today.getFullYear() && targetDate.getMonth() === today.getMonth();
    } catch (e) {
      return false;
    }
  };

  // Calculate late fees automatically
  const handleCalculateLateFees = (dueDateStr: string, payDateStr: string, originalVal: number) => {
    const dueDate = parseLocalDate(dueDateStr);
    const payDate = parseLocalDate(payDateStr);
    
    // Normalize hours to treat exact days
    dueDate.setHours(0, 0, 0, 0);
    payDate.setHours(0, 0, 0, 0);

    const timeDiff = payDate.getTime() - dueDate.getTime();
    const daysDelayed = Math.floor(timeDiff / (1000 * 3600 * 24));

    if (daysDelayed > 0) {
      const fine = 10.0; // R$ 10,00 de multa
      const interestRateMonthly = 0.01; // 1% ao mês
      const dailyInterest = (originalVal * interestRateMonthly) / 30; // juros pro-rata
      const interest = dailyInterest * daysDelayed;
      const totalDue = originalVal + fine + interest;

      return {
        delayed: true,
        daysDelayed,
        fine,
        interest,
        totalDue
      };
    }

    return {
      delayed: false,
      daysDelayed: 0,
      fine: 0,
      interest: 0,
      totalDue: originalVal
    };
  };

  // When payment date or installment targets changes, trigger calculation
  const triggerPaymentCalculator = (inst: Installment, payDate: string) => {
    const calc = handleCalculateLateFees(inst.dueDate, payDate, inst.value);
    setIsDelayedPay(calc.delayed);
    setDelayDaysCount(calc.daysDelayed);
    setCalculatedFine(calc.fine);
    setCalculatedInterest(calc.interest);
    setCalculatedTotal(calc.totalDue);
    // Suggest the exact calculated total value as default payment
    const totalVal = parseFloat(calc.totalDue.toFixed(2));
    setPaymentValue(totalVal);
    setPaymentValueStr(String(totalVal));
  };

  // Active user list filtrada de locatários
  const locatarios = users.filter(u => u.role === "locatario");

  // Filtragem livre de locatários
  const filteredLocatarios = locatarios.filter(l => {
    const clientName = l.name.toLowerCase();
    const clientCpf = l.cpf;
    const bike = motorcycles.find(m => m.reservedByCpf === l.cpf);
    const bikeModel = bike ? `${bike.brand} ${bike.model}`.toLowerCase() : "";
    const bikePlate = bike ? bike.plate?.toLowerCase() || "" : "";

    return clientName.includes(searchTerm.toLowerCase()) || 
           clientCpf.includes(searchTerm) || 
           bikeModel.includes(searchTerm.toLowerCase()) ||
           bikePlate.includes(searchTerm.toLowerCase());
  });

  // Calculate global statistics dynamically using loops
  let weekFaturamento = 0;
  let monthFaturamento = 0;
  let totalPaymentsReceived = 0;

  locatarios.forEach(user => {
    // 1. Sum up valid paid installments
    if (user.installments) {
      user.installments.forEach(inst => {
        if (inst.status === "Pago" && inst.paymentDate && inst.paidValue) {
          totalPaymentsReceived += inst.paidValue;
          
          if (isDateInCurrentWeek(inst.paymentDate)) {
            weekFaturamento += inst.paidValue;
          }
          if (isDateInCurrentMonth(inst.paymentDate)) {
            monthFaturamento += inst.paidValue;
          }
        }
      });
    }

    // 2. Sum up entries
    if (user.entries) {
      user.entries.forEach(entry => {
        totalPaymentsReceived += entry.value;

        if (isDateInCurrentWeek(entry.date)) {
          weekFaturamento += entry.value;
        }
        if (isDateInCurrentMonth(entry.date)) {
          monthFaturamento += entry.value;
        }
      });
    }
  });

  // Calculate Month-by-Month Apuração Líquido
  let selectedMonthRevenue = 0;
  let selectedMonthMaintenanceExpenses = 0;

  locatarios.forEach(user => {
    if (user.installments) {
      user.installments.forEach(inst => {
        if (inst.status === "Pago" && inst.paymentDate && inst.paidValue) {
          try {
            const d = new Date(inst.paymentDate + "T12:00:00");
            if (d.getFullYear() === apurYear && d.getMonth() === apurMonth) {
              selectedMonthRevenue += inst.paidValue;
            }
          } catch (_) {}
        }
      });
    }
    if (user.entries) {
      user.entries.forEach(entry => {
        try {
          const d = new Date(entry.date + "T12:00:00");
          if (d.getFullYear() === apurYear && d.getMonth() === apurMonth) {
            selectedMonthRevenue += entry.value;
          }
        } catch (_) {}
      });
    }
  });

  services.forEach(srv => {
    if (srv.createdByRole !== "locatario") {
      try {
        const d = new Date(srv.date + "T12:00:50");
        if (d.getFullYear() === apurYear && d.getMonth() === apurMonth) {
          selectedMonthMaintenanceExpenses += srv.totalValue;
        }
      } catch (_) {}
    }
  });

  const selectedMonthNet = selectedMonthRevenue - selectedMonthMaintenanceExpenses;

  // Handle entry submission
  const handleAddEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryUserCpf) {
      alert("Selecione um locatário!");
      return;
    }
    if (entryValue <= 0) {
      alert("Informe um valor de entrada válido!");
      return;
    }

    const targetUser = users.find(u => u.cpf === entryUserCpf);
    if (!targetUser) {
      alert("Locatário não encontrado.");
      return;
    }

    const newEntry: Entry = {
      id: `entry-${Date.now()}`,
      value: entryValue,
      date: entryDate,
      description: entryDescription
    };

    const updatedUser: UserAccount = {
      ...targetUser,
      entries: [...(targetUser.entries || []), newEntry]
    };

    onUpdateUserAccount(updatedUser);
    
    // Reset state & close
    setEntryValue(0);
    setEntryValueStr("0");
    setEntryUserCpf("");
    setShowAddEntryModal(false);

    // If currently inspecting the targets, update inspect user
    if (selectedUser && selectedUser.cpf === targetUser.cpf) {
      setSelectedUser(updatedUser);
    }
  };

  // Delete an Entry from a user
  const handleDeleteEntry = (user: UserAccount, entryId: string) => {
    const updatedUser: UserAccount = {
      ...user,
      entries: (user.entries || []).filter(e => e.id !== entryId)
    };
    onUpdateUserAccount(updatedUser);
    if (selectedUser && selectedUser.cpf === user.cpf) {
      setSelectedUser(updatedUser);
    }
  };

  // Update an Entry value for a user
  const handleUpdateEntryValue = (user: UserAccount, entryId: string, newValue: number) => {
    const updatedUser: UserAccount = {
      ...user,
      entries: (user.entries || []).map(e => e.id === entryId ? { ...e, value: newValue } : e)
    };
    onUpdateUserAccount(updatedUser);
    if (selectedUser && selectedUser.cpf === user.cpf) {
      setSelectedUser(updatedUser);
    }
  };

  // Add Installment to User
  const handleAddInstallment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (instValue <= 0) {
      alert("Por favor, digite um valor válido para a parcela.");
      return;
    }
    if (!instDueDate) {
      alert("Por favor, selecione uma data de vencimento.");
      return;
    }

    const newInstallment: Installment = {
      id: `inst-${Date.now()}`,
      number: instNumber,
      dueDate: instDueDate,
      value: instValue,
      pixCopyPaste: instPix,
      qrCodeImage: instQrCode || undefined,
      status: 'A Pagar'
    };

    const updatedUser: UserAccount = {
      ...selectedUser,
      installments: [...(selectedUser.installments || []), newInstallment]
    };

    onUpdateUserAccount(updatedUser);
    setSelectedUser(updatedUser);

    // Suggest next installment state logically
    setInstNumber(prev => prev + 1);
    
    // Add 1 week (7 days) for the next due date automatically for faster bulk entry
    try {
      const currentDue = parseLocalDate(instDueDate);
      currentDue.setDate(currentDue.getDate() + 7);
      setInstDueDate(currentDue.toISOString().split("T")[0]);
    } catch (_) {}
    
    // Keep value but clear PIX copypaste and QR Code
    setInstPix("");
    setInstQrCode("");
  };

  // Delete Installment
  const handleDeleteInstallment = (user: UserAccount, instId: string) => {
    const updatedUser: UserAccount = {
      ...user,
      installments: (user.installments || []).filter(i => i.id !== instId)
    };
    onUpdateUserAccount(updatedUser);
    setSelectedUser(updatedUser);
  };

  // Toggle block/unblock installment
  const handleToggleBlockInstallment = (user: UserAccount, instId: string) => {
    const updatedUser: UserAccount = {
      ...user,
      installments: (user.installments || []).map(i => {
        if (i.id === instId) {
          return { ...i, blocked: !i.blocked };
        }
        return i;
      })
    };
    onUpdateUserAccount(updatedUser);
    setSelectedUser(updatedUser);
  };

  // Open pay interface
  const startPayWorkflow = (inst: Installment) => {
    setPayingInstallmentId(inst.id);
    const todayStr = new Date().toISOString().split("T")[0];
    setPaymentDate(todayStr);
    triggerPaymentCalculator(inst, todayStr);
  };

  // Submit active payment
  const handleSavePayment = (user: UserAccount, inst: Installment) => {
    if (paymentValue <= 0) {
      alert("O valor pago deve ser maior do que zero.");
      return;
    }

    const updatedInstallments = (user.installments || []).map(i => {
      if (i.id === inst.id) {
        return {
          ...i,
          status: 'Pago' as const,
          paymentDate: paymentDate,
          paidValue: paymentValue,
          delayFine: isDelayedPay ? calculatedFine : undefined,
          delayInterest: isDelayedPay ? calculatedInterest : undefined
        };
      }
      return i;
    });

    const updatedUser: UserAccount = {
      ...user,
      installments: updatedInstallments
    };

    onUpdateUserAccount(updatedUser);
    setSelectedUser(updatedUser);

    // Close pay editor states
    setPayingInstallmentId(null);
  };

  // Reverter pagamento de parcela de volta para 'A Pagar'
  const handleRevertPayment = (user: UserAccount, inst: Installment) => {
    const updatedInstallments = (user.installments || []).map(i => {
      if (i.id === inst.id) {
        return {
          ...i,
          status: 'A Pagar' as const,
          paymentDate: undefined,
          paidValue: undefined,
          delayFine: undefined,
          delayInterest: undefined
        };
      }
      return i;
    });

    const updatedUser: UserAccount = {
      ...user,
      installments: updatedInstallments
    };

    onUpdateUserAccount(updatedUser);
    setSelectedUser(updatedUser);
  };

  const copyToClipboard = (text: string, id: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto">
      {/* 1. Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 bg-zinc-950 p-6 rounded-3xl border border-zinc-900 shadow-xl">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-widest block">ADMINISTRAÇÃO FINANCEIRA DE COBRANÇAS</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
            Controle de <span className="text-orange-500">Cobranças & Faturamento</span>
          </h1>
          <p className="text-xs text-zinc-400">
            Gerencie parcelas semanais, cole chaves PIX copia e cola, calcule multas automáticas e registre taxas de caução de entrada.
          </p>
        </div>

        <button
          onClick={() => {
            const todayStr = new Date().toISOString().split("T")[0];
            setEntryDate(todayStr);
            setEntryValue(0);
            setEntryUserCpf("");
            setShowAddEntryModal(true);
          }}
          className="whitespace-nowrap px-5 py-3 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider font-mono shadow-lg shadow-orange-500/10 self-start lg:self-auto h-11"
        >
          <Plus className="w-4 h-4 text-black stroke-[3px]" /> Adicionar Entrada
        </button>
      </div>

      {/* 2. Advanced Faturamento Summaries Indicators (Sunday-to-Sunday and 01-31 of Month) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Semana stats banner */}
        <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full filter blur-xl group-hover:bg-emerald-500/10 transition-all pointer-events-none"></div>
          <div className="space-y-1.5 z-10">
            <span className="text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">FATURAMENTO DA SEMANA</span>
            <p className="text-2xl font-bold text-white font-display">
              R$ {weekFaturamento.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono">Contado de Domingo a Domingo</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CalendarCheck className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Mes stats banner */}
        <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#00E5FF]/5 rounded-full filter blur-xl group-hover:bg-[#00E5FF]/10 transition-all pointer-events-none"></div>
          <div className="space-y-1.5 z-10">
            <span className="text-[9px] font-mono text-[#00E5FF] font-bold uppercase tracking-wider block">FATURAMENTO DO MÊS</span>
            <p className="text-2xl font-bold text-white font-display">
              R$ {monthFaturamento.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono">Apuração do dia 01 ao dia 31</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-[#00E5FF]/10 border border-[#00E5FF]/20 flex items-center justify-center text-[#00E5FF]">
            <TrendingUp className="w-5.5 h-5.5" />
          </div>
        </div>

        {/* Acumulado geral stats banner */}
        <div className="bg-zinc-950 border border-zinc-900 p-5 rounded-2xl flex items-center justify-between shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full filter blur-xl group-hover:bg-orange-500/10 transition-all pointer-events-none"></div>
          <div className="space-y-1.5 z-10">
            <span className="text-[9px] font-mono text-orange-400 font-bold uppercase tracking-wider block">TOTAL ARRECADADO HISTÓRICO</span>
            <p className="text-2xl font-bold text-white font-display">
              R$ {totalPaymentsReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono">Soma de recebidos + entradas</p>
          </div>
          <div className="w-11 h-11 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
            <Coins className="w-5.5 h-5.5" />
          </div>
        </div>
      </div>

      {/* Interactive Month-by-Month Apuração Líquido card */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 relative overflow-hidden group shadow-xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 z-10 relative">
          
          {/* Month Navigator controls */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-wider block">ANÁLISE FINANCEIRA RETROATIVA</span>
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5 font-display">
              Apuração Líquida Mensal
            </h3>
            <div className="flex items-center gap-1 mt-3 bg-zinc-900 border border-zinc-800 p-1.5 rounded-xl w-fit">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-all cursor-pointer"
                title="Mês Anterior"
              >
                <ChevronRight className="w-4 h-4 rotate-180" />
              </button>
              
              <span className="px-4 text-xs font-mono font-extrabold text-[#00E5FF] min-w-[130px] text-center uppercase tracking-wide">
                {PORTUGUESE_MONTHS[apurMonth]} / {apurYear}
              </span>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-all cursor-pointer"
                title="Próximo Mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Breakdown stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 lg:gap-10 grow max-w-3xl">
            {/* Receita Bruta */}
            <div className="bg-zinc-900/40 p-3.5 rounded-xl border border-zinc-90 w-full space-y-1">
              <span className="text-[9px] font-mono text-zinc-450 font-bold block uppercase tracking-wider">Faturamento (Bruto)</span>
              <p className="text-base font-bold text-emerald-400 font-mono">
                + R$ {selectedMonthRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[9px] text-zinc-550 font-mono leading-none">Receitas + Entradas deste mês</p>
            </div>

            {/* Despesas de Manutenção */}
            <div className="bg-zinc-900/40 p-3.5 rounded-xl border border-zinc-90 w-full space-y-1">
              <span className="text-[9px] font-mono text-zinc-455 font-bold block uppercase tracking-wider">Contas de Manutenção</span>
              <p className="text-base font-bold text-rose-500 font-mono">
                - R$ {selectedMonthMaintenanceExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[9px] text-zinc-550 font-mono leading-none">Lançadas por gestores</p>
            </div>

            {/* Apuração Líquida */}
            <div className="bg-zinc-900/40 p-3.5 rounded-xl border border-[#00E5FF]/20 w-full space-y-1">
              <span className="text-[9px] font-mono text-[#00E5FF] font-bold block uppercase tracking-wider">Apuração Líquido</span>
              <p className={`text-lg font-extrabold font-mono ${selectedMonthNet >= 0 ? "text-cyan-400" : "text-rose-500 font-black animate-pulse"}`}>
                R$ {selectedMonthNet.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[9px] text-zinc-550 font-mono leading-none">Lucro líquido operacional do mês</p>
            </div>
          </div>

        </div>
      </div>

      {/* 3. Main Dashboard Filters & Cards lists */}
      <div className="space-y-4">
        {/* Search input bar */}
        <div className="relative max-w-md w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Pesquisar locatário ou placa de moto vinculada..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-11 bg-zinc-950 border border-zinc-900 focus:border-orange-500 text-white rounded-2xl pl-10.5 pr-4 text-xs outline-none transition-all placeholder-zinc-550 font-mono"
          />
        </div>

        {/* Dynamic Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredLocatarios.map((loc, idx) => {
            // Find linked bike properties
            const valBike = motorcycles.find(m => m.reservedByCpf === loc.cpf);
            const insts = loc.installments || [];
            const activeUnpaidCount = insts.filter(i => i.status === "A Pagar").length;
            const entriesCount = (loc.entries || []).length;

            return (
              <div 
                key={idx} 
                className="bg-zinc-950 border border-zinc-900 hover:border-zinc-800 rounded-3xl p-5 flex flex-col justify-between transition-all duration-200 shadow-lg relative group"
              >
                <div>
                  {/* Header: User initials & status indicators badge */}
                  <div className="flex items-start justify-between pb-3.5 border-b border-zinc-900/60">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-850 flex items-center justify-center text-orange-500 font-bold text-sm font-mono shadow-inner leading-none">
                        {loc.name?.[0]?.toUpperCase() || "L"}
                      </div>
                      <div>
                        <h4 className="font-extrabold text-white text-xs leading-tight line-clamp-1">{loc.name}</h4>
                        <p className="text-[10px] text-zinc-505 font-mono mt-0.5">CPF: {loc.cpf}</p>
                      </div>
                    </div>

                    {activeUnpaidCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full text-[8.5px] font-bold font-mono tracking-wider bg-orange-500/10 text-orange-400 border border-orange-500/15 uppercase">
                        {activeUnpaidCount} a pagar
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[8.5px] font-bold font-mono tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 uppercase">
                        Em dia
                      </span>
                    )}
                  </div>

                  {/* Bike Vinculada Specification details */}
                  <div className="py-4 space-y-3">
                    <span className="text-[8px] font-mono font-bold text-zinc-550 uppercase tracking-widest block leading-none">MOTOCICLETA VINCULADA</span>
                    
                    {valBike ? (
                      <div className="bg-zinc-900/40 border border-zinc-900 p-3 rounded-2xl flex items-center gap-3">
                        {valBike.image ? (
                          <img 
                            src={valBike.image} 
                            alt={valBike.model} 
                            className="w-11 h-11 rounded-xl object-contain bg-zinc-950 border border-zinc-850 p-1"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-600 text-[10px]">No-Img</div>
                        )}
                        <div className="truncate">
                          <p className="text-white text-xs font-extrabold leading-tight truncate">{valBike.brand} {valBike.model}</p>
                          <span className="inline-block mt-1 font-mono text-[9px] bg-zinc-950 border border-zinc-850 text-orange-500 font-bold px-1.5 py-0.5 rounded uppercase">
                            {valBike.plate}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="p-3 bg-zinc-900/20 border border-zinc-900 border-dashed rounded-2xl text-center">
                        <span className="text-[10px] text-zinc-550 font-mono italic">Sem moto ativa vinculada</span>
                      </div>
                    )}
                  </div>
                   {/* Summary of parcels count */}
                  <div className="grid grid-cols-4 gap-1.5 pt-3.5 border-t border-zinc-900/40 text-[10px] font-mono">
                    <div className="bg-zinc-900/30 p-1.5 rounded-xl border border-zinc-900/40 text-center">
                      <span className="text-[7.5px] text-zinc-500 uppercase font-bold block">Total</span>
                      <strong className="text-white font-extrabold">{insts.length}</strong>
                    </div>
                    <div className="bg-emerald-500/5 p-1.5 rounded-xl border border-emerald-500/10 text-center">
                      <span className="text-[7.5px] text-emerald-500 uppercase font-bold block">Pagas</span>
                      <strong className="text-emerald-400 font-extrabold">{insts.filter(i => i.status === "Pago").length}</strong>
                    </div>
                    <div className="bg-orange-500/5 p-1.5 rounded-xl border border-orange-500/10 text-center">
                      <span className="text-[7.5px] text-orange-400 uppercase font-bold block">A Pagar</span>
                      <strong className="text-orange-400 font-extrabold">{insts.filter(i => i.status === "A Pagar").length}</strong>
                    </div>
                    <div className="bg-[#00E5FF]/5 p-1.5 rounded-xl border border-[#00E5FF]/10 text-center">
                      <span className="text-[7.5px] text-[#00E5FF] uppercase font-bold block">Entradas</span>
                      <strong className="text-[#00E5FF] font-extrabold">{entriesCount}</strong>
                    </div>
                  </div>

                  {/* Evolução Progresso bar */}
                  <div className="pt-2 text-[10px] font-mono space-y-1">
                    <div className="flex items-center justify-between text-[8px] text-zinc-500">
                      <span>EVOLUÇÃO PAGAMENTOS:</span>
                      <span className="font-extrabold text-[#00E5FF]">
                        {insts.filter(i => i.status === "Pago").length} de {insts.length} ({Math.round((insts.filter(i => i.status === "Pago").length / insts.length) * 100 || 0)}%)
                      </span>
                    </div>
                    <div className="w-full bg-zinc-950 rounded-full h-1.5 overflow-hidden border border-zinc-900">
                      <div 
                        className="bg-gradient-to-r from-orange-500 to-emerald-400 h-1.5 transition-all"
                        style={{ width: `${(insts.filter(i => i.status === "Pago").length / insts.length) * 100 || 0}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Act / Manage Button */}
                <div className="pt-4 border-t border-zinc-900/60 mt-4">
                  <button
                    onClick={() => {
                      setSelectedUser(loc);
                      // Pre-fill next instalment counts intelligently
                      setInstNumber(insts.length + 1);
                      setInstDueDate(new Date().toISOString().split("T")[0]);
                      const fee = valBike?.weeklyFee || 250;
                      setInstValue(fee);
                      setInstValueStr(String(fee));
                      setInstPix("");
                    }}
                    className="w-full py-2.5 bg-zinc-900 hover:bg-orange-500 hover:text-black text-zinc-300 border border-zinc-850 hover:border-orange-500 rounded-xl transition-all font-mono font-bold text-[10px] uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 group-hover:shadow-md"
                  >
                    Gerenciar Cobranças <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredLocatarios.length === 0 && (
            <div className="col-span-full py-16 text-center bg-zinc-950 border border-zinc-900 rounded-3xl border-dashed">
              <UserX className="w-6 h-6 text-zinc-650 mx-auto mb-2" />
              <p className="text-zinc-500 text-xs font-mono">Nenhum locatário localizado no sistema com os critérios digitados.</p>
            </div>
          )}
        </div>
      </div>

      {/* 4. MODALS CONTAINER */}

      {/* MODAL: ADD ENTRY (VALOR DE ENTRADA / CAUÇÃO) */}
      {showAddEntryModal && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <form 
            onSubmit={handleAddEntry} 
            className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                <Coins className="w-4 h-4 text-orange-500" /> Registrar Entrada de Moto
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAddEntryModal(false)}
                className="text-zinc-550 hover:text-zinc-350 font-mono text-sm leading-none p-1.5 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
              Utilize esta opção para cadastrar taxas de adesão, cauções iniciais ou valores de sinal pagos pelo locatário. Isso é contabilizado como faturamento livre.
            </p>

            <div className="space-y-4 text-xs font-mono">
              {/* Select Tenant */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-500 font-bold uppercase block">1. Selecionar Locatário</label>
                <select
                  required
                  value={entryUserCpf}
                  onChange={(e) => setEntryUserCpf(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer"
                >
                  <option value="">-- Escolher Locatário Beneficiário --</option>
                  {locatarios.map(l => {
                    const bike = motorcycles.find(m => m.reservedByCpf === l.cpf);
                    const bikeText = bike ? ` (${bike.plate})` : " (Sem veículo)";
                    return (
                      <option key={l.cpf} value={l.cpf}>
                        {l.name} - CPF: {l.cpf}{bikeText}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Value and Date */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Valor Recebido (R$)</label>
                  <input
                    type="text"
                    required
                    value={entryValueStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEntryValueStr(val);
                      const clean = val.replace(',', '.');
                      setEntryValue(parseFloat(clean) || 0);
                    }}
                    placeholder="Ex: 600,00"
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Data do Recebimento</label>
                  <input
                    type="date"
                    required
                    value={entryDate}
                    onChange={(e) => setEntryDate(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer"
                  />
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-500 font-bold uppercase block">Descrição do Lançamento</label>
                <input
                  type="text"
                  required
                  value={entryDescription}
                  onChange={(e) => setEntryDescription(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2 font-mono text-xs uppercase font-extrabold">
              <button
                type="button"
                onClick={() => setShowAddEntryModal(false)}
                className="px-4 py-2.5 text-zinc-500 hover:text-zinc-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black rounded-xl cursor-pointer"
              >
                Registrar Entrada
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: DETAILED INDUAL CLIENT MANAGEMENT (TUDO EM UMA TELA SÓ POR CLIENTE) */}
      {selectedUser && (
        <div className="fixed inset-0 z-45 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-4xl my-8 shadow-2xl relative animate-in zoom-in-95 duration-200 overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500">
                  <CreditCard className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider font-mono">
                    Cobranças de: {selectedUser.name}
                  </h3>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                    CPF: {selectedUser.cpf} {selectedUser.phone && `| Tel: ${selectedUser.phone}`}
                  </p>
                </div>
              </div>
              <button 
                type="button" 
                onClick={() => setSelectedUser(null)}
                className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Scrollable Core Area */}
            <div className="p-5 overflow-y-auto space-y-6 [scrollbar-width:thin] flex-1">
              
              {/* Linked motorcycle card banner */}
              {(() => {
                const linkedVehicles = motorcycles.filter(m => m.reservedByCpf === selectedUser.cpf);
                if (linkedVehicles.length === 0) {
                  return (
                    <div className="bg-zinc-900/10 p-4 rounded-2xl border border-zinc-900 text-center">
                      <p className="text-xs text-zinc-500 font-mono">NENHUM VEÍCULO VINCULADO NO MOMENTO</p>
                    </div>
                  );
                }
                return (
                  <div className="space-y-3">
                    <span className="text-[10px] font-mono font-bold text-zinc-400 block uppercase tracking-widest px-1">
                      VEÍCULOS VINCULADOS ({linkedVehicles.length})
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {linkedVehicles.map(b => (
                        <div key={b.id} className="bg-zinc-900/30 p-4 rounded-2xl border border-zinc-900 flex flex-col justify-between gap-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-zinc-950 rounded-xl border border-zinc-850 text-orange-500 shrink-0">
                                <Bike className="w-4 h-4" />
                              </div>
                              <div>
                                <p className="text-white text-xs font-bold font-sans">{b.brand} {b.model}</p>
                                <span className="text-[9px] text-zinc-500 font-mono block">Ano: {b.year}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-900/40 pt-2.5 font-mono text-[10px] text-zinc-400">
                            <div>
                              Placa: <strong className="text-orange-500 uppercase text-xs">{b.plate || "S/PLACA"}</strong>
                            </div>
                            <div>
                              Plano: <strong className="text-emerald-400">R$ {b.weeklyFee || 250}/sem</strong>
                            </div>
                            <div>
                              Caução: <strong className="text-zinc-200">R$ {b.entryFee || 350}</strong>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* 4.A: Lanzamiento de Parcela Form */}
                <div className="lg:col-span-5 space-y-4 bg-zinc-950 p-4 rounded-2xl border border-zinc-900">
                  <div className="border-b border-zinc-900 pb-2">
                    <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">CADASTRO DE PARCELA</span>
                    <p className="text-[10px] text-zinc-450 mt-1">Gere as parcelas do contrato individualmente abaixo para aparecer na fatura do locatário.</p>
                  </div>

                  <form onSubmit={handleAddInstallment} className="space-y-3 font-mono text-xs">
                    {/* Parcela Number */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase block">Parcela Nº</label>
                      <input
                        type="number"
                        min={1}
                        required
                        value={instNumber || ""}
                        onChange={(e) => setInstNumber(parseInt(e.target.value) || 1)}
                        className="w-full h-10 bg-zinc-900/30 border border-zinc-850 text-white rounded-xl px-3 outline-none focus:border-orange-500"
                      />
                    </div>

                    {/* Vencimento and Valor */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 font-bold uppercase block">Data Vencimento</label>
                        <input
                          type="date"
                          required
                          value={instDueDate}
                          onChange={(e) => setInstDueDate(e.target.value)}
                          className="w-full h-10 bg-zinc-900/30 border border-zinc-850 text-white rounded-xl px-3 outline-none cursor-pointer focus:border-orange-500"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[9px] text-zinc-500 font-bold uppercase block">Valor (R$)</label>
                        <input
                          type="text"
                          required
                          value={instValueStr}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInstValueStr(val);
                            const clean = val.replace(',', '.');
                            setInstValue(parseFloat(clean) || 0);
                          }}
                          placeholder="Ex: 250,00"
                          className="w-full h-10 bg-zinc-900/30 border border-zinc-850 text-white rounded-xl px-3 outline-none focus:border-orange-500"
                        />
                      </div>
                    </div>

                    {/* PIX Copy and paste link/hash */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase block">Chave PIX Copia e Cola (Hash)</label>
                      <textarea
                        rows={3.5}
                        placeholder="Cole aqui o código PIX copia e cola gerado no seu banco..."
                        value={instPix}
                        onChange={(e) => setInstPix(e.target.value)}
                        className="w-full bg-zinc-900/30 border border-zinc-850 text-white rounded-xl p-3 outline-none focus:border-orange-500 text-[10px] font-mono leading-normal resize-none"
                      />
                    </div>

                    {/* QR Code / Imagem de Cobrança */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-zinc-500 font-bold uppercase block">Ou Anexe Imagem do QR Code</label>
                      <div 
                        onPaste={(e) => {
                          const items = e.clipboardData?.items;
                          if (!items) return;
                          for (let i = 0; i < items.length; i++) {
                            if (items[i].type.indexOf("image") !== -1) {
                              const file = items[i].getAsFile();
                              if (file) {
                                const reader = new FileReader();
                                reader.onload = (event) => {
                                  if (event.target?.result) {
                                    setInstQrCode(event.target.result as string);
                                  }
                                };
                                reader.readAsDataURL(file);
                                e.preventDefault();
                                break;
                              }
                            }
                          }
                        }}
                        className="bg-zinc-900/30 border-2 border-dashed border-zinc-850 hover:border-orange-500/50 rounded-xl p-3 text-center transition-all cursor-pointer relative flex flex-col items-center justify-center min-h-[70px]"
                        onClick={() => {
                          document.getElementById("inst-qr-picker")?.click();
                        }}
                      >
                        <input 
                          id="inst-qr-picker"
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files.length > 0) {
                              const file = e.target.files[0];
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                if (event.target?.result) {
                                  setInstQrCode(event.target.result as string);
                                }
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />

                        {instQrCode ? (
                          <div className="relative group w-full">
                            <img 
                              src={instQrCode} 
                              alt="QR Code" 
                              className="h-16 mx-auto rounded object-contain border border-zinc-800"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInstQrCode("");
                              }}
                              className="absolute -top-1.5 -right-1.5 bg-red-650 hover:bg-red-500 text-white rounded-full p-1 text-[8px] font-bold font-mono transition-colors"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="text-[10px] text-zinc-400 font-medium font-mono block">Arraste, Cole (Ctrl+V) ou clique para enviar QR Code</span>
                            <span className="text-[8px] text-zinc-550 block font-mono">Útil para anexar a imagem do PIX QR Code</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-[10px] tracking-wider uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5 text-black stroke-[3px]" /> Lançar Parcela
                    </button>
                  </form>
                </div>

                {/* 4.B: Listado de parcelas e Cobranças Atuais */}
                <div className="lg:col-span-7 space-y-4">
                  
                  {/* Entries Section */}
                  {(selectedUser.entries || []).length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Entradas de Veículo Realizadas</h4>
                      <div className="space-y-2">
                        {(selectedUser.entries || []).map((entry) => (
                          <div 
                            key={entry.id}
                            className="bg-zinc-900/30 border border-zinc-900 p-3.5 rounded-2xl flex items-center justify-between text-xs font-mono"
                          >
                            <div className="space-y-1.5 flex-1">
                              <label className="text-[8px] text-zinc-500 font-bold block uppercase tracking-wider">Valor de Entrada (Editável)</label>
                              <div className="flex items-center gap-1.5 bg-zinc-950 px-3 py-1.5 rounded-xl border border-zinc-900 w-36">
                                <span className="text-[10px] text-zinc-500 font-medium">R$</span>
                                <input 
                                  type="text"
                                  value={entry.value}
                                  onChange={(e) => {
                                    const clean = e.target.value.replace(',', '.');
                                    const val = parseFloat(clean) || 0;
                                    handleUpdateEntryValue(selectedUser, entry.id, val);
                                  }}
                                  className="w-full bg-transparent text-[#00E5FF] font-extrabold font-mono text-xs outline-none"
                                />
                              </div>
                              <div className="text-[10px] text-zinc-500">
                                Pago em: {formatDateBR(entry.date)} {entry.description && `| ${entry.description}`}
                              </div>
                            </div>
                            {deletingEntryId === entry.id ? (
                              <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-150">
                                <button
                                  type="button"
                                  onClick={() => {
                                    handleDeleteEntry(selectedUser, entry.id);
                                    setDeletingEntryId(null);
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-red-650 hover:bg-red-500 text-white font-extrabold text-[10px] cursor-pointer transition-all"
                                >
                                  Confirmar Excluir
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeletingEntryId(null)}
                                  className="px-2 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 text-zinc-400 text-[10px] font-bold cursor-pointer transition-all"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setDeletingEntryId(entry.id)}
                                className="p-2 rounded-xl bg-zinc-950 hover:bg-red-500/10 text-zinc-550 hover:text-red-400 border border-zinc-900 hover:border-red-500/20 cursor-pointer transition-all shrink-0"
                                title="Excluir Entrada"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Installments Section list */}
                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider">Parcelas de Cobrança Cadastradas</h4>
                    
                    {(selectedUser.installments || []).length === 0 ? (
                      <div className="py-8 bg-zinc-900/10 border border-zinc-905 border-dashed rounded-2xl text-center">
                        <p className="text-zinc-500 text-xs font-mono">Nenhuma parcela cobrada cadastrada ainda para este locatário.</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {/* Sort user installments by number */}
                        {[...(selectedUser.installments || [])]
                          .sort((a, b) => a.number - b.number)
                          .map((inst) => {
                            const isPaid = inst.status === "Pago";
                            const isInspectingPay = payingInstallmentId === inst.id;

                            return (
                              <div 
                                key={inst.id}
                                className={`border rounded-2xl p-4 transition-all ${
                                  isPaid 
                                    ? "bg-emerald-500/5 border-emerald-500/20" 
                                    : "bg-zinc-900/40 border-zinc-900 hover:border-zinc-800"
                                }`}
                              >
                                {/* Installment info line */}
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-900/40">
                                  <div className="flex items-center gap-2">
                                    <span className="w-6 h-6 rounded bg-zinc-950 border border-zinc-850 text-zinc-400 flex items-center justify-center font-mono font-black text-[10px]">
                                      #{inst.number}
                                    </span>
                                    <div>
                                      <span className="text-white font-extrabold text-xs block">Parcela #{inst.number}</span>
                                      <span className="text-[10px] text-zinc-500 font-mono mt-0.5">
                                        Vence em: <strong className="text-zinc-300">{formatDateBR(inst.dueDate)}</strong>
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 text-xs">
                                    <span className="font-extrabold font-mono text-zinc-200">
                                      Valor Nominal: R$ {inst.value}
                                    </span>
                                    
                                    {inst.blocked && (
                                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold font-mono uppercase tracking-wider border bg-red-500/10 text-red-500 border-red-500/20">
                                        Bloqueada 🔒
                                      </span>
                                    )}
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold font-mono uppercase tracking-wider border ${
                                      isPaid 
                                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                                        : inst.blocked
                                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                                          : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                                    }`}>
                                      {inst.status}
                                    </span>
                                  </div>
                                </div>

                                {/* Body action and outputs */}
                                <div className="pt-3 space-y-3 text-xs font-mono">
                                  
                                  {/* PIX section if exists and not paid */}
                                  {inst.pixCopyPaste && !isPaid && (
                                    <div className="bg-zinc-950/80 p-2.5 rounded-xl border border-zinc-900 flex items-center justify-between gap-3">
                                      <div className="flex items-center gap-2 truncate">
                                        <Info className="w-3.5 h-3.5 text-[#00E5FF] shrink-0" />
                                        <span className="text-[10px] text-zinc-400 truncate" title={inst.pixCopyPaste}>PIX Copia e Cola Cadastrado</span>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => copyToClipboard(inst.pixCopyPaste || "", inst.id)}
                                        className="h-7 px-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 rounded-lg text-[9px] font-bold text-zinc-300 flex items-center gap-1 hover:text-white cursor-pointer transition-all"
                                      >
                                        {copiedId === inst.id ? (
                                          <>
                                            <Check className="w-3 h-3 text-emerald-400" /> Copiado!
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="w-3 h-3 text-orange-500" /> Copiar PIX
                                          </>
                                        )}
                                      </button>
                                    </div>
                                  )}

                                  {/* QR Code image if present */}
                                  {inst.qrCodeImage && (
                                    <div className="bg-zinc-950 p-3 border border-zinc-900 rounded-xl flex items-center gap-3 w-fit">
                                      <img 
                                        src={inst.qrCodeImage} 
                                        alt="Cobranca QR" 
                                        className="w-14 h-14 object-contain rounded bg-white p-0.5 shrink-0"
                                        referrerPolicy="no-referrer"
                                      />
                                      <div className="text-left font-sans">
                                        <span className="text-[9px] text-[#00E5FF] font-mono block uppercase">QR Code Registrado</span>
                                        <span className="text-[9px] text-zinc-500 block leading-tight">Disponível para leitura rápida</span>
                                      </div>
                                    </div>
                                  )}

                                  {/* Payment summary logs if PAID */}
                                  {isPaid && (
                                    <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/10 space-y-1.5 text-[11px] leading-relaxed">
                                      <p className="text-zinc-200">
                                        ✓ Recebido em: <strong className="text-white">{formatDateBR(inst.paymentDate || "")}</strong>
                                      </p>
                                      <p className="text-zinc-200">
                                        ✓ Valor Total Pago: <strong className="text-emerald-400">R$ {inst.paidValue?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                                      </p>
                                      
                                      {/* Interest logs */}
                                      {((inst.delayFine || 0) > 0 || (inst.delayInterest || 0) > 0) && (
                                        <div className="mt-2 pt-2 border-t border-emerald-950 text-[10px] text-emerald-400 flex flex-wrap gap-3">
                                          <span>Atrasado (Multa de R$ 10,00 aplicada)</span>
                                          {inst.delayInterest && inst.delayInterest > 0 && (
                                            <span>Juros cobrados: R$ {inst.delayInterest.toFixed(2)} (1% a.m.)</span>
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  )}

                                  {/* Dynamic PAY ACTION EDITOR */}
                                  {isInspectingPay && (
                                    <div className="p-4 bg-zinc-950/65 border border-orange-500/20 rounded-2xl space-y-4 animate-in slide-in-from-top-1">
                                      <div className="border-b border-zinc-900 pb-1.5 flex items-center justify-between">
                                        <span className="text-[10px] text-orange-400 font-bold block uppercase tracking-wide">Confirmar Recebimento da Parcela</span>
                                        <button 
                                          type="button" 
                                          onClick={() => setPayingInstallmentId(null)} 
                                          className="text-zinc-500 hover:text-zinc-300 text-[10px]"
                                        >
                                          Cancelar
                                        </button>
                                      </div>

                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {/* Input date of payment */}
                                        <div className="space-y-1.5">
                                          <label className="text-[9px] text-zinc-500 font-bold uppercase block">Data do Pagamento</label>
                                          <input
                                            type="date"
                                            required
                                            value={paymentDate}
                                            onChange={(e) => {
                                              setPaymentDate(e.target.value);
                                              triggerPaymentCalculator(inst, e.target.value);
                                            }}
                                            className="w-full h-10 bg-zinc-900 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer"
                                          />
                                        </div>

                                        {/* Input value of payment */}
                                        <div className="space-y-1.5">
                                          <label className="text-[9px] text-zinc-500 font-bold uppercase block">Valor Pago (R$)</label>
                                          <input
                                            type="text"
                                            required
                                            value={paymentValueStr}
                                            onChange={(e) => {
                                              const val = e.target.value;
                                              setPaymentValueStr(val);
                                              const clean = val.replace(',', '.');
                                              setPaymentValue(parseFloat(clean) || 0);
                                            }}
                                            className="w-full h-10 bg-zinc-900 border border-orange-500/30 text-white rounded-xl px-3 outline-none text-emerald-450 font-bold"
                                            title="Pode ser editado livremente ou utilizar a sugestão de cálculo abaixo"
                                          />
                                        </div>
                                      </div>

                                      {/* Late fees calculation panel alerts */}
                                      {isDelayedPay && (
                                        <div className="p-3 bg-rose-500/5 text-rose-400 border border-rose-500/15 rounded-xl text-[10.5px] leading-relaxed space-y-1.5">
                                          <div className="font-extrabold flex items-center gap-1.5 uppercase tracking-wide text-[9.5px]">
                                            <AlertTriangle className="w-3.5 h-3.5" /> Pago com Atraso de {delayDaysCount} dias!
                                          </div>
                                          <p>
                                            O sistema calculou automaticamente as multas conforme diretivas de publicação:
                                          </p>
                                          <ul className="list-disc list-inside space-y-0.5 font-mono text-[10px] text-zinc-350">
                                            <li>Multa fixa de atraso: <strong className="text-white">R$ 10,00</strong></li>
                                            <li>Juros pro-rata de 1% a.m.: <strong className="text-white">R$ {calculatedInterest.toFixed(2)}</strong></li>
                                            <li>Sugerido recalculado: <strong className="text-emerald-400">R$ {calculatedTotal.toFixed(2)}</strong></li>
                                          </ul>
                                        </div>
                                      )}

                                      {/* Submit button save payment */}
                                      <button
                                        type="button"
                                        onClick={() => handleSavePayment(selectedUser, inst)}
                                        className="w-full h-10 bg-emerald-500 hover:bg-emerald-400 text-black text-[10.5px] uppercase tracking-wider font-extrabold rounded-xl transition-all h-10 cursor-pointer text-center"
                                      >
                                        ✓ Consolidar Parcela como Paga
                                      </button>
                                    </div>
                                  )}

                                  {/* Controls Footer */}
                                  {!isInspectingPay && (
                                    <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-zinc-900/30 text-[10px]">
                                      {deletingInstallmentId === inst.id ? (
                                        <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-100">
                                          <button
                                            type="button"
                                            onClick={() => {
                                              handleDeleteInstallment(selectedUser, inst.id);
                                              setDeletingInstallmentId(null);
                                            }}
                                            className="px-2.5 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-[9.5px] font-extrabold cursor-pointer transition-all"
                                          >
                                            Confirmar Excluir Parcela
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setDeletingInstallmentId(null)}
                                            className="px-2 py-1.5 bg-zinc-900 text-zinc-400 rounded-lg text-[9.5px] font-bold cursor-pointer transition-all"
                                          >
                                            Não
                                          </button>
                                        </div>
                                      ) : (
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => handleToggleBlockInstallment(selectedUser, inst.id)}
                                            className={`px-3 py-1.5 rounded-lg border text-[9.5px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                                              inst.blocked
                                                ? "bg-red-500/15 border-red-500/30 text-red-400 hover:bg-red-500/25"
                                                : "bg-zinc-900 border-zinc-805 hover:border-zinc-700 text-zinc-400 hover:text-white"
                                            }`}
                                            title={inst.blocked ? "Desbloquear cobrança para este usuário" : "Bloquear cobrança para este usuário"}
                                          >
                                            {inst.blocked ? "🔓 Desbloquear" : "🔒 Bloquear"}
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => setDeletingInstallmentId(inst.id)}
                                            className="px-3 py-1.5 rounded-lg border border-zinc-900 hover:border-red-500/20 text-zinc-550 hover:text-red-400 transition-all cursor-pointer inline-flex items-center gap-1"
                                            title="Excluir Parcela permanentemente"
                                          >
                                            <Trash2 className="w-3 h-3" /> Excluir
                                          </button>
                                        </div>
                                      )}

                                      {isPaid ? (
                                        revertingInstallmentId === inst.id ? (
                                          <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-100">
                                            <button
                                              type="button"
                                              onClick={() => {
                                                handleRevertPayment(selectedUser, inst);
                                                setRevertingInstallmentId(null);
                                              }}
                                              className="px-2.5 py-1.5 bg-amber-600 hover:bg-amber-500 text-black rounded-lg text-[9.5px] font-extrabold cursor-pointer transition-all"
                                            >
                                              Confirmar Reverter para Aberto
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => setRevertingInstallmentId(null)}
                                              className="px-2 py-1.5 bg-zinc-900 text-zinc-400 rounded-lg text-[9.5px] font-bold cursor-pointer transition-all"
                                            >
                                              Não
                                            </button>
                                          </div>
                                        ) : (
                                          <button
                                            type="button"
                                            onClick={() => setRevertingInstallmentId(inst.id)}
                                            className="px-3.5 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-zinc-400 transition-all cursor-pointer font-bold border border-zinc-850"
                                          >
                                            Reverter para A Pagar
                                          </button>
                                        )
                                      ) : (
                                        <button
                                          type="button"
                                          onClick={() => startPayWorkflow(inst)}
                                          className="px-4 py-1.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-lg transition-all cursor-pointer uppercase font-mono tracking-wider"
                                        >
                                          Confirmar Pagamento
                                        </button>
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

                </div>

              </div>
            </div>

            {/* Modal Bottom Footer bar */}
            <div className="p-4 border-t border-zinc-900 bg-zinc-950 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-850 text-white font-mono font-bold text-xs uppercase cursor-pointer rounded-xl border border-zinc-850"
              >
                Concluir Detalhes
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
