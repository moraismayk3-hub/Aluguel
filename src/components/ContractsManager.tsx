import React, { useState } from "react";
import { 
  FileText, 
  Search, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  AlertCircle,
  Key,
  Link as LinkIcon,
  UserCheck,
  Bike,
  Plus,
  Calendar,
  Lock,
  User,
  ShieldAlert,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
  QrCode,
  CreditCard,
  Percent
} from "lucide-react";
import { UserAccount, Motorcycle, FinancialTransaction, Installment } from "../types";

// Extend Motorcycle type locally if TypeScript demands, or handle safely of optional fields in rendering
interface ContractsManagerProps {
  users?: UserAccount[];
  motorcycles?: Motorcycle[];
  onUpdateUserAccount?: (updatedUser: UserAccount) => void;
  onUpdateMotorcycles?: (updatedMotorcycles: Motorcycle[]) => void;
  currentUser?: UserAccount | null;
  transactions?: FinancialTransaction[];
}

export default function ContractsManager({ 
  users = [], 
  motorcycles = [],
  onUpdateUserAccount,
  onUpdateMotorcycles,
  currentUser,
  transactions = []
}: ContractsManagerProps) {
  const isGestor = !currentUser || currentUser.role === 'gestor';
  
  // Locatario state tabs and interactive actions
  const [locatarioTab, setLocatarioTab] = useState<'ativos' | 'historico'>('ativos');
  const [copiedPixId, setCopiedPixId] = useState<string | null>(null);
  const [paymentLoadingId, setPaymentLoadingId] = useState<string | null>(null);
  const [successPaymentId, setSuccessPaymentId] = useState<string | null>(null);
  const [inspectingBike, setInspectingBike] = useState<Motorcycle | null>(null);
  const [expandedBikeId, setExpandedBikeId] = useState<string | null>(null);
  const [financialInstsTab, setFinancialInstsTab] = useState<'atuais' | 'vencidas' | 'pagas'>('atuais');
  
  const [searchTerm, setSearchTerm] = useState("");
  const [viewType, setViewType] = useState<'cards' | 'table'>('cards');

  // Modals visibility state
  const [showResetLoginModal, setShowResetLoginModal] = useState(false);
  const [showLinkBikeModal, setShowLinkBikeModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showTerminateModal, setShowTerminateModal] = useState(false);

  // Focus targets for operations
  const [selectedMotorcycle, setSelectedMotorcycle] = useState<Motorcycle | null>(null);

  // Form schemas - Reset Password Login
  const [resetSelectedUserCpf, setResetSelectedUserCpf] = useState("");

  // Form schemas - Link locatário to bike
  const [linkSelectedUserCpf, setLinkSelectedUserCpf] = useState("");
  const [linkWeeklyRate, setLinkWeeklyRate] = useState(250);
  const [linkBondValue, setLinkBondValue] = useState(600);
  const [linkWeeklyRateStr, setLinkWeeklyRateStr] = useState("250");
  const [linkBondValueStr, setLinkBondValueStr] = useState("600");
  const [linkWeeksCount, setLinkWeeksCount] = useState(24);
  const [linkStartDate, setLinkStartDate] = useState(new Date().toISOString().split("T")[0]);

  // Form schemas - Edit current contract details
  const [editClientName, setEditClientName] = useState("");
  const [editClientCpf, setEditClientCpf] = useState("");
  const [editWeeklyRate, setEditWeeklyRate] = useState(250);
  const [editBondValue, setEditBondValue] = useState(600);
  const [editWeeklyRateStr, setEditWeeklyRateStr] = useState("250");
  const [editBondValueStr, setEditBondValueStr] = useState("600");
  const [editWeeksCount, setEditWeeksCount] = useState(24);
  const [editPaidWeeks, setEditPaidWeeks] = useState(0);
  const [editStartDate, setEditStartDate] = useState("");
  const [editEndDate, setEditEndDate] = useState("");
  const [editContractStatus, setEditContractStatus] = useState<"Ativo" | "Encerrado" | "Aguardando Vínculo">("Ativo");

  // Form schemas - Terminate Contract
  const [terminationDate, setTerminationDate] = useState("");
  const [terminationReason, setTerminationReason] = useState("");
  const [confirmCheckbox, setConfirmCheckbox] = useState(false);

  // Message banners
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // RESET PASSWORD ACTION
  const handleResetLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!resetSelectedUserCpf) {
      setErrorMsg("Selecione um locatário para habilitar o acesso.");
      return;
    }

    const targetUser = users.find(u => u.cpf === resetSelectedUserCpf);
    if (!targetUser) {
      setErrorMsg("Usuário não localizado no banco de dados.");
      return;
    }

    if (onUpdateUserAccount) {
      onUpdateUserAccount({
        ...targetUser,
        password: "123456"
      });
    }

    setSuccessMsg(`✓ Sucesso! Login habilitado com senha padrão "123456" para ${targetUser.name}.`);
    setTimeout(() => {
      setShowResetLoginModal(false);
      setResetSelectedUserCpf("");
      setSuccessMsg("");
    }, 2500);
  };

  // OPEN LINK CONTRACT FOR SPECIFIC MOTORCYCLE
  const handleOpenLinkModal = (bike: Motorcycle) => {
    setErrorMsg("");
    setSuccessMsg("");
    setSelectedMotorcycle(bike);
    setLinkSelectedUserCpf("");
    setLinkWeeklyRate(bike.weeklyFee || 250);
    setLinkBondValue(bike.entryFee || 600);
    setLinkWeeklyRateStr(String(bike.weeklyFee || 250));
    setLinkBondValueStr(String(bike.entryFee || 600));
    setLinkWeeksCount(bike.weeksCount || 24);
    setLinkStartDate(new Date().toISOString().split("T")[0]);
    setShowLinkBikeModal(true);
  };

  // LINK ACTION SUBMIT (VINCULAR LOCATÁRIO)
  const handleLinkBikeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!selectedMotorcycle) return;
    if (!linkSelectedUserCpf) {
      setErrorMsg("Por favor, selecione o cliente/locatário para o vínculo.");
      return;
    }

    const targetUser = users.find(u => u.cpf === linkSelectedUserCpf);
    if (!targetUser) {
      setErrorMsg("Locatário selecionado inválido ou inexistente.");
      return;
    }

    // Calc end date based on weeksCount
    const start = new Date(linkStartDate);
    start.setDate(start.getDate() + (linkWeeksCount * 7));
    const endDateStr = start.toISOString().split("T")[0];

    const updatedBikes = motorcycles.map(m => {
      if (m.id === selectedMotorcycle.id) {
        return {
          ...m,
          status: 'Alugada' as const,
          // Store contract details inside the Motorcycle object for perfect disk persistence
          contractStatus: 'Ativo' as const,
          reservedByCpf: targetUser.cpf,
          reservedByName: targetUser.name,
          reservedByPhone: targetUser.phone,
          reservedAt: new Date().toISOString(),
          weeklyFee: linkWeeklyRate,
          entryFee: linkBondValue,
          weeksCount: linkWeeksCount,
          rentStartDate: linkStartDate,
          rentEndDate: endDateStr,
          terminationDate: undefined,
          terminationReason: undefined
        };
      }
      return m;
    });

    if (onUpdateMotorcycles) {
      onUpdateMotorcycles(updatedBikes);
    }

    setSuccessMsg(`✓ Sucesso! A moto ${selectedMotorcycle.brand} ${selectedMotorcycle.model} foi vinculada a ${targetUser.name} com sucesso.`);
    setTimeout(() => {
      setShowLinkBikeModal(false);
      setSelectedMotorcycle(null);
      setSuccessMsg("");
    }, 2800);
  };

  // OPEN EDIT CONTRACT MODAL
  const handleOpenEditModal = (bike: Motorcycle) => {
    setErrorMsg("");
    setSuccessMsg("");
    setSelectedMotorcycle(bike);
    setEditClientName(bike.reservedByName || "");
    setEditClientCpf(bike.reservedByCpf || "");
    setEditWeeklyRate(bike.weeklyFee || 250);
    setEditBondValue(bike.entryFee || 600);
    setEditWeeklyRateStr(String(bike.weeklyFee || 250));
    setEditBondValueStr(String(bike.entryFee || 600));
    setEditWeeksCount(bike.weeksCount || 24);
    setEditPaidWeeks(bike.paidWeeks || 0);
    setEditStartDate(bike.rentStartDate || new Date().toISOString().split("T")[0]);
    setEditEndDate(bike.rentEndDate || "");
    setEditContractStatus((bike as any).contractStatus || "Ativo");
    setShowEditModal(true);
  };

  // EDIT ACTION SUBMIT
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMotorcycle) return;

    const updatedBikes = motorcycles.map(m => {
      if (m.id === selectedMotorcycle.id) {
        let finalStatus = m.status;
        if (editContractStatus === "Ativo") {
          finalStatus = "Alugada" as const;
        } else if (editContractStatus === "Aguardando Vínculo") {
          finalStatus = "Disponível" as const;
        }

        return {
          ...m,
          status: finalStatus,
          contractStatus: editContractStatus,
          reservedByName: editClientName,
          reservedByCpf: editClientCpf,
          weeklyFee: editWeeklyRate,
          entryFee: editBondValue,
          weeksCount: editWeeksCount,
          paidWeeks: editPaidWeeks,
          rentStartDate: editStartDate,
          rentEndDate: editEndDate
        };
      }
      return m;
    });

    if (onUpdateMotorcycles) {
      onUpdateMotorcycles(updatedBikes);
    }

    setSuccessMsg("✓ Registro de Contrato atualizado com sucesso!");
    setTimeout(() => {
      setShowEditModal(false);
      setSelectedMotorcycle(null);
      setSuccessMsg("");
    }, 1500);
  };

  // OPEN TERMINATE CONTRACT MODAL
  const handleOpenTerminateModal = (bike: Motorcycle) => {
    setErrorMsg("");
    setSuccessMsg("");
    setSelectedMotorcycle(bike);
    setTerminationDate(new Date().toISOString().split("T")[0]);
    setTerminationReason("");
    setConfirmCheckbox(false);
    setShowTerminateModal(true);
  };

  // TERMINATE ACTION SUBMIT
  const handleTerminateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMotorcycle) return;
    
    if (!confirmCheckbox) {
      setErrorMsg("Você precisa marcar a caixa de confirmação de recebimento para prosseguir.");
      return;
    }

    const updatedBikes = motorcycles.map(m => {
      if (m.id === selectedMotorcycle.id) {
        return {
          ...m,
          status: "Disponível" as const, // The bike is freed up for another rental
          contractStatus: "Encerrado" as const, // Contract history is marked as terminated
          terminationDate: terminationDate,
          terminationReason: terminationReason
          // We keep original reservedBy details so card displays terminated info until overwritten!
        };
      }
      return m;
    });

    if (onUpdateMotorcycles) {
      onUpdateMotorcycles(updatedBikes);
    }

    setSuccessMsg(`✓ Sucesso! O contrato foi encerrado. A moto foi liberada no catálogo de veículos.`);
    setTimeout(() => {
      setShowTerminateModal(false);
      setSelectedMotorcycle(null);
      setSuccessMsg("");
    }, 2800);
  };

  // MAPPED DYNAMIC DATA DIRECTLY DERIVED FROM THE REGISTERED MOTORCYCLES PROP
  const dynamicContracts = motorcycles.map(bike => {
    // Detect standard matching states:
    let computedStatus: "Ativo" | "Encerrado" | "Aguardando Vínculo" = "Aguardando Vínculo";
    
    if ((bike as any).contractStatus) {
      computedStatus = (bike as any).contractStatus;
    } else if (bike.status === "Alugada") {
      computedStatus = "Ativo";
    }

    return {
      bikeId: bike.id,
      brand: bike.brand || "Honda",
      model: bike.model,
      plate: bike.plate || "SEM PLACA",
      weeklyRate: bike.weeklyFee || 250,
      bondValue: bike.entryFee || 600,
      installmentsCount: bike.weeksCount || 24,
      startDate: bike.rentStartDate || "---",
      endDate: bike.rentEndDate || "---",
      clientName: bike.reservedByName || "Sem Vínculo",
      clientCpf: bike.reservedByCpf || "---",
      clientPhone: bike.reservedByPhone || "---",
      status: computedStatus,
      terminationDate: (bike as any).terminationDate,
      terminationReason: (bike as any).terminationReason,
      image: bike.image,
      internalBike: bike
    };
  });

  // FILTERED RESULTS
  const filtered = dynamicContracts.filter(c => 
    c.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.plate.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.clientCpf.includes(searchTerm)
  );

  // SUMMARY COUNTERS
  const activeCount = dynamicContracts.filter(c => c.status === "Ativo").length;
  const waitingCount = dynamicContracts.filter(c => c.status === "Aguardando Vínculo").length;
  const estimatedRevenue = dynamicContracts
    .filter(c => c.status === "Ativo")
    .reduce((sum, current) => sum + current.weeklyRate, 0);

  // CUSTOM VIEW FOR LOCATARIO (CLIENT)
  if (!isGestor) {
    const cleanUserCpf = (currentUser?.cpf || "").replace(/\D/g, "");
    
    // Find complete state of the client
    const fullRecord = users.find(u => u.cpf.replace(/\D/g, "") === cleanUserCpf) || currentUser;
    
    // Find all motorcycles contracted to this user
    const clientContracts = dynamicContracts.filter(c => {
      const dbCpf = (c.clientCpf || "").replace(/\D/g, "");
      return dbCpf === cleanUserCpf;
    });

    // Categorize
    const activeContracts = clientContracts.filter(c => c.status === "Ativo");
    const terminatedContracts = clientContracts.filter(c => c.status === "Encerrado");
    // Cancelled/Awaiting are those reserved or with options
    const cancelledContracts = clientContracts.filter(c => c.status === "Aguardando Vínculo" || (c.internalBike as any).status === "Vendido");

    const activeTabContracts = locatarioTab === 'ativos' ? activeContracts : [...terminatedContracts, ...cancelledContracts];

    // Installments status count
    const rentInstallments = fullRecord?.installments || [];
    const totalInst = rentInstallments.length;
    const paidInst = rentInstallments.filter(i => i.status === 'Pago').length;
    const pendingInst = rentInstallments.filter(i => i.status === 'A Pagar').length;
    const progressPercent = totalInst > 0 ? Math.round((paidInst / totalInst) * 100) : 0;
    
    const totalAmountPaid = rentInstallments
      .filter(i => i.status === 'Pago')
      .reduce((sum, item) => sum + (item.paidValue || item.value), 0);
      
    const totalAmountPending = rentInstallments
      .filter(i => i.status === 'A Pagar')
      .reduce((sum, item) => sum + item.value, 0);

    const nextUnpaidInstallment = [...rentInstallments]
      .sort((a, b) => a.number - b.number)
      .find(i => i.status === 'A Pagar');

    // Simulator Handler to Mark Installment as Paid
    const handleSimulatePayment = (instId: string) => {
      if (onUpdateUserAccount && fullRecord) {
        setPaymentLoadingId(instId);
        
        setTimeout(() => {
          const updatedInsts = rentInstallments.map(inst => {
            if (inst.id === instId) {
              return {
                ...inst,
                status: 'Pago' as const,
                paymentDate: new Date().toISOString().split("T")[0],
                paidValue: inst.value
              };
            }
            return inst;
          });

          onUpdateUserAccount({
            ...fullRecord,
            installments: updatedInsts
          });

          setPaymentLoadingId(null);
          setSuccessPaymentId(instId);
          setTimeout(() => setSuccessPaymentId(null), 3000);
        }, 1200);
      }
    };

    const handleCopyPix = (instId: string, value: number) => {
      const pixCode = `00020101021226930014br.gov.pix.0136e053f360-ecbc-4081-bae6-mmotoskey582855f4a56c0402BR5925MMOTOS%20LTDA6009SAO%20PAULO61080542400062250521mmotos_semana_${instId}_${value}6304D1B2`;
      navigator.clipboard.writeText(pixCode);
      setCopiedPixId(instId);
      setTimeout(() => setCopiedPixId(null), 2500);
    };

    return (
      <div id="locatario-contracts-container" className="space-y-6 w-full max-w-7xl mx-auto animate-in fade-in duration-300">
        
        {/* Locatario Panel Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-3xl border border-zinc-900 shadow-xl">
          <div className="space-y-1.5">
            <span className="text-[10px] font-mono text-orange-500 font-bold block uppercase tracking-widest leading-none">
              Área do Locatário • Painel de Assinaturas
            </span>
            <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
              Meus <span className="text-orange-500">Contratos de Locação</span>
            </h1>
            <p className="text-xs text-zinc-400">
              Acompanhe seus termos vigentes, pagamentos semanais e especificações técnicas da sua motocicleta 100% integrados à administração.
            </p>
          </div>

          {/* Action Tabs */}
          <div className="flex bg-zinc-900 border border-zinc-800 p-1 rounded-xl gap-1">
            <button
              onClick={() => setLocatarioTab('ativos')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                locatarioTab === 'ativos'
                  ? 'bg-orange-500 text-black font-extrabold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" /> Ativos ({activeContracts.length})
            </button>
            <button
              onClick={() => setLocatarioTab('historico')}
              className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                locatarioTab === 'historico'
                  ? 'bg-orange-500 text-black font-extrabold shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Clock className="w-3.5 h-3.5" /> Histórico ({terminatedContracts.length + cancelledContracts.length})
            </button>
          </div>
        </div>

        {/* Informações de Pagamento e Evolução de Pagamentos */}
        {rentInstallments.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Payment Evolution Metric Card */}
            <div className="lg:col-span-2 bg-gradient-to-br from-zinc-950 to-zinc-900/45 border border-zinc-900 p-6 rounded-3xl shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-zinc-500 font-bold block uppercase tracking-wider">Evolução do Contrato Financeiro</span>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Percent className="w-4 h-4 text-orange-500" /> Progresso da Quitação
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-mono text-zinc-500 block">QUITAÇÃO ATUAL</span>
                  <span className="text-xl font-bold font-mono text-orange-500">{progressPercent}%</span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="w-full bg-zinc-900 rounded-full h-3 border border-zinc-950 overflow-hidden relative">
                  <div 
                    className="bg-gradient-to-r from-orange-600 to-orange-400 h-full rounded-full transition-all duration-500 shadow-inner"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                  <span>{paidInst} semanas pagas</span>
                  <span>{pendingInst} semanas restantes</span>
                  <span>Total: {totalInst}</span>
                </div>
              </div>

              {/* Key financial figures */}
              <div className="grid grid-cols-3 gap-4 border-t border-zinc-900/60 pt-5">
                <div className="bg-zinc-950/40 p-3 rounded-2xl border border-zinc-900 text-center">
                  <span className="text-[8px] font-mono text-zinc-500 font-bold block uppercase tracking-wide mb-1">TOTAL INVESTIDO</span>
                  <span className="text-sm font-extrabold font-mono text-emerald-400">R$ {totalAmountPaid.toLocaleString('pt-BR')}</span>
                </div>
                <div className="bg-zinc-950/40 p-3 rounded-2xl border border-zinc-900 text-center">
                  <span className="text-[8px] font-mono text-zinc-500 font-bold block uppercase tracking-wide mb-1">SALDO APORTAR</span>
                  <span className="text-sm font-extrabold font-mono text-zinc-300">R$ {totalAmountPending.toLocaleString('pt-BR')}</span>
                </div>
                <div className="bg-zinc-950/40 p-3 rounded-2xl border border-zinc-900 text-center">
                  <span className="text-[8px] font-mono text-zinc-500 font-bold block uppercase tracking-wide mb-1">TAXA SEMANAL</span>
                  <span className="text-sm font-extrabold font-mono text-[#00E5FF]">
                    R$ {rentInstallments[0]?.value || 150}
                  </span>
                </div>
              </div>
            </div>

            {/* Next Invoice Sidebar Panel */}
            <div className="bg-zinc-950 border border-zinc-900 p-6 rounded-3xl shadow-xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-2 pb-2.5 border-b border-zinc-900">
                  <div className="p-2 bg-orange-500/10 border border-orange-500/20 text-orange-500 rounded-xl">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-widest leading-none mb-1">PRÓXIMO VENCIMENTO</span>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Fatura Semanal Rápida</h4>
                  </div>
                </div>

                {nextUnpaidInstallment ? (
                  <div className="space-y-3.5 pt-1.5">
                    <div className="flex justify-between items-center text-xs font-mono bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
                      <div>
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">SEMANA REFERÊNCIA</span>
                        <strong className="text-white text-xs">Parcela #{nextUnpaidInstallment.number}</strong>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-mono text-zinc-500 block uppercase">VENCIMENTO</span>
                        <strong className="text-orange-500 text-xs font-mono">{nextUnpaidInstallment.dueDate}</strong>
                      </div>
                    </div>

                    <div className="text-center py-2">
                      <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block mb-0.5">VALOR COBRANÇA</span>
                      <span className="text-2xl font-mono font-extrabold text-white">R$ {nextUnpaidInstallment.value.toLocaleString('pt-BR')}</span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleCopyPix(nextUnpaidInstallment.id, nextUnpaidInstallment.value)}
                        className="px-4 py-3 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all uppercase font-mono tracking-wider border border-zinc-800"
                      >
                        {copiedPixId === nextUnpaidInstallment.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" /> Copiado com Sucesso!
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Copiar Código Pix Copia e Cola
                          </>
                        )}
                      </button>

                      {/* Simulator Direct Baixa */}
                      <button
                        onClick={() => handleSimulatePayment(nextUnpaidInstallment.id)}
                        disabled={paymentLoadingId === nextUnpaidInstallment.id}
                        className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all uppercase tracking-wider font-mono active:scale-[0.98] disabled:opacity-50"
                      >
                        {paymentLoadingId === nextUnpaidInstallment.id ? (
                          <>
                            <Clock className="w-3.5 h-3.5 animate-spin" /> Verificando Transação...
                          </>
                        ) : successPaymentId === nextUnpaidInstallment.id ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Pago com Sucesso!
                          </>
                        ) : (
                          <>
                            <QrCode className="w-3.5 h-3.5" /> Confirmar Pagamento Simulação
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 text-center py-8 bg-zinc-900/20 border border-zinc-900 border-dashed rounded-2xl flex flex-col items-center justify-center space-y-2">
                    <CheckCircle2 className="text-emerald-500 w-8 h-8 mb-1" />
                    <span className="text-zinc-300 text-xs font-semibold">Tudo Pago! Parabéns!</span>
                    <span className="text-zinc-500 text-[10px] uppercase font-mono tracking-widest leading-relaxed">Você não possui parcelas em aberto.</span>
                  </div>
                )}
              </div>

              <div className="text-[8.5px] uppercase font-mono text-zinc-650 tracking-wider text-center pt-2.5 border-t border-zinc-900/60 leading-normal">
                ✓ Pix gerado em tempo real com conciliação imediata na MMotos.
              </div>
            </div>
          </div>
        )}

        {/* Grid Contracts and Specification Cards */}
        {activeTabContracts.length > 0 ? (
          <div className="space-y-8">
            <h2 className="text-xs font-bold font-mono text-zinc-500 uppercase tracking-widest block border-b border-zinc-900 pb-2">
              LISTA DE MOTOCICLETAS E APRECIAMENTO DE CONTRATOS ({activeTabContracts.length})
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeTabContracts.map((c, idx) => (
                <div key={idx} className="bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-xl flex flex-col justify-between group relative hover:border-zinc-800 transition-all">
                  
                  {/* Status Tag Header Overlay */}
                  <div className="absolute top-4 right-4 z-10">
                    <span className={`px-2.5 py-1 rounded-xl text-[9px] font-bold font-mono tracking-wider uppercase border border-opacity-30 ${
                      c.status === "Ativo"
                        ? "bg-emerald-500/10 text-emerald-500 border-emerald-500"
                        : c.status === "Encerrado"
                          ? "bg-red-500/10 text-red-500 border-red-500"
                          : "bg-orange-500/10 text-orange-400 border-orange-500"
                    }`}>
                      {c.status}
                    </span>
                  </div>

                  {/* Bike Image Frame */}
                  <div className="h-44 bg-zinc-900/60 relative overflow-hidden flex items-center justify-center">
                    {c.image ? (
                      <img 
                        src={c.image} 
                        alt={c.model}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-1.5 text-zinc-600">
                        <Bike className="w-10 h-10" />
                        <span className="text-[10px] font-mono">Sem foto disponível</span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Card Content body */}
                  <div className="p-5 space-y-4">
                    {/* Model and Plate Header */}
                    <div>
                      <span className="text-[9px] font-mono text-[#f97316] font-bold uppercase block mb-1">
                        {c.brand}
                      </span>
                      <h3 className="text-base font-bold text-white tracking-tight font-display truncate">
                        {c.model}
                      </h3>
                      
                      <div className="flex items-center gap-2.5 mt-2.5">
                        <span className="px-2 py-0.5 rounded-lg bg-zinc-900 border border-zinc-850 text-[10px] font-mono text-orange-500 font-extrabold uppercase">
                          {c.plate}
                        </span>
                        <span className="text-zinc-500 text-xs font-mono">•</span>
                        <span className="text-zinc-400 text-xs font-mono">Ano {c.internalBike?.year || 2024}</span>
                        <span className="text-zinc-500 text-xs font-mono">•</span>
                        <span className="text-zinc-400 text-xs font-mono">
                          {c.internalBike?.km ? `${c.internalBike.km.toLocaleString('pt-BR')} km` : 'KM não informado'}
                        </span>
                      </div>
                    </div>

                    {/* Especificações Técnicas da Moto */}
                    <div className="bg-zinc-900/30 border border-zinc-900 rounded-2xl p-3.5 space-y-2.5 text-xs font-mono">
                      <span className="text-[8px] text-zinc-500 font-bold block uppercase tracking-widest leading-none mb-1">
                        MOTO • ESPECIFICAÇÕES TÉCNICAS
                      </span>
                      
                      <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-[11px]">
                        <div className="flex justify-between items-center pr-2 border-r border-zinc-900">
                          <span className="text-zinc-500 text-[10px]">CILINDRADAS:</span>
                          <strong className="text-zinc-300">160 cc</strong>
                        </div>
                        <div className="flex justify-between items-center pl-2">
                          <span className="text-zinc-500 text-[10px]">COMBUSTÍVEL:</span>
                          <strong className="text-zinc-300">Flex</strong>
                        </div>
                        <div className="flex justify-between items-center pr-2 border-r border-zinc-900 pt-1.5 border-t border-zinc-900/50">
                          <span className="text-zinc-500 text-[10px]">PARTIDA:</span>
                          <strong className="text-zinc-300">Elétrica</strong>
                        </div>
                        <div className="flex justify-between items-center pl-2 pt-1.5 border-t border-zinc-900/50">
                          <span className="text-zinc-500 text-[10px]">REFRIGERAÇÃO:</span>
                          <strong className="text-zinc-300">A Ar</strong>
                        </div>
                      </div>

                      <div className="pt-2 text-[10px] leading-relaxed text-zinc-405 italic text-zinc-500 border-t border-zinc-900">
                        "Revisada a cada 3.000 Km. Seguro de terceiros incluso livre de franquias em peças originais."
                      </div>
                    </div>

                    {/* Contract Details values */}
                    <div className="pt-3.5 border-t border-zinc-900/60 grid grid-cols-2 gap-3 text-xs font-mono">
                      <div>
                        <span className="text-[8px] text-zinc-500 font-bold uppercase block mb-1">VIGÊNCIA INICIAL</span>
                        <span className="font-bold text-zinc-300 text-[11px] block">{c.startDate}</span>
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 font-bold uppercase block mb-1">VIGÊNCIA FINAL</span>
                        <span className="font-bold text-zinc-300 text-[11px] block">{c.endDate}</span>
                      </div>
                      <div className="col-span-2 pt-1">
                        <span className="text-[8px] text-zinc-500 font-bold uppercase block mb-1">CONTRATO DE ADESÃO</span>
                        <span className="font-bold text-[#00E5FF] text-[11px] block">Plano de {c.installmentsCount} parcelas semanais</span>
                      </div>
                    </div>

                    {/* Terminated Info Panel If Applicable */}
                    {c.status === "Encerrado" && c.terminationDate && (
                      <div className="p-3 bg-red-950/10 border border-red-950/20 rounded-xl space-y-1 mt-2">
                        <span className="text-[8px] font-mono font-bold block uppercase tracking-widest text-red-500">⚠ CONTRATO ENCERRADO</span>
                        <p className="text-[10px] font-mono leading-tight text-zinc-400">Entrega real do veículo em: <strong className="text-red-400">{c.terminationDate}</strong></p>
                        <p className="text-[10.5px] font-sans leading-normal text-zinc-550 italic">" {c.terminationReason || "Nenhum termo de baixa cadastrado."} "</p>
                      </div>
                    )}
                  </div>

                  {/* Card actions footer buttons */}
                  <div className="px-5 pb-5 pt-3.5 border-t border-zinc-900/60 flex items-center justify-between gap-3 text-xs">
                    <button
                      onClick={() => alert(`Visualizando minuta técnica certificada do contrato de adesão da moto ${c.brand} ${c.model} (${c.plate}). Assinado eletronicamente com chave operada via CPF no dia ${c.startDate}.`)}
                      className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-350 hover:text-white border border-zinc-850 font-bold text-[10px] uppercase font-mono rounded-xl transition-all cursor-pointer flex-1 text-center"
                    >
                      Minuta Contrato PDF
                    </button>
                    <button
                      onClick={() => setInspectingBike(c.internalBike)}
                      className="px-3.5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-[10px] uppercase font-mono rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 shadow-lg shadow-orange-500/5 select-none"
                    >
                      <Sparkles className="w-3.5 h-3.5" /> Ficha Completa
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="py-16 text-center bg-zinc-950 rounded-3xl border border-zinc-900 border-dashed flex flex-col items-center justify-center space-y-4 max-w-xl mx-auto">
            <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 border border-orange-500/20">
              <FileText className="w-7 h-7" />
            </div>
            <div className="space-y-1 text-center px-4">
              <h3 className="font-semibold text-white text-sm uppercase font-mono">Nenhum Contrato Localizado</h3>
              <p className="text-zinc-500 text-xs leading-relaxed max-w-md">
                Você ainda não possui nenhum contrato registrado ou veículo vinculado com o CPF <strong>{fullRecord?.cpf || "não informado"}</strong> no banco de dados. 
              </p>
            </div>
            <button
              onClick={() => setLocatarioTab('historico')}
              className="px-5 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold text-xs uppercase font-mono tracking-wider rounded-xl cursor-pointer active:scale-95 transition-all shadow-lg"
            >
              Consultar Histórico
            </button>
          </div>
        )}

        {/* Ledger list of installments (Evolução de Pagamento Completa) */}
        {rentInstallments.length > 0 && (
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl space-y-4">
            <div className="p-5 border-b border-zinc-900 bg-zinc-950 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[8px] font-mono text-orange-500 font-bold block uppercase tracking-wide">RASTREAMENTO INTEGRAL DE COBRANÇAS</span>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                  Histórico de Carnê & Evolução de Pagamentos
                </h3>
              </div>
              <span className="px-3 py-1 bg-zinc-900 border border-zinc-850 rounded-lg text-emerald-400 font-mono text-xs font-bold uppercase">
                {paidInst} de {totalInst} parcelas pagas
              </span>
            </div>

            <div className="p-5 font-mono">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...rentInstallments]
                  .sort((a, b) => a.number - b.number)
                  .map((inst, idx) => (
                    <div 
                      key={idx} 
                      className={`p-4 rounded-2xl border transition-all ${
                        inst.status === 'Pago'
                          ? 'bg-emerald-500/5 border-emerald-500/10 group hover:border-emerald-500/30'
                          : 'bg-zinc-900/30 border-zinc-900 hover:border-zinc-800'
                      }`}
                    >
                      <div className="flex justify-between items-center mb-3">
                        <span className="text-[10px] font-mono font-bold text-zinc-500 uppercase">
                          PARCELA #{inst.number}
                        </span>
                        
                        <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold font-mono tracking-wider uppercase border border-opacity-30 ${
                          inst.status === 'Pago'
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500'
                            : 'bg-orange-500/10 text-orange-400 border-orange-500 animate-pulse'
                        }`}>
                          {inst.status === 'Pago' ? 'Paga' : 'A Pagar'}
                        </span>
                      </div>

                      <div className="space-y-1.5 font-mono text-xs mb-4">
                        <div className="flex justify-between">
                          <span className="text-zinc-500 text-[10px]">VALOR:</span>
                          <strong className={inst.status === 'Pago' ? 'text-emerald-400' : 'text-white'}>R$ {inst.value.toLocaleString('pt-BR')}</strong>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500 text-[10px]">VENCIMENTO:</span>
                          <strong className="text-zinc-350">{inst.dueDate}</strong>
                        </div>
                        {inst.status === 'Pago' && inst.paymentDate && (
                          <div className="flex justify-between text-[11px] text-emerald-500 border-t border-emerald-500/10 pt-1.5 mt-1.5 select-none">
                            <span>PAGO EM:</span>
                            <strong>{inst.paymentDate}</strong>
                          </div>
                        )}
                      </div>

                      {inst.status === 'A Pagar' && (
                        <div className="flex gap-2 text-[10px] uppercase font-mono font-bold">
                          <button
                            onClick={() => handleCopyPix(inst.id, inst.value)}
                            className="bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white p-2 rounded-xl border border-zinc-800 transition-all flex item-center justify-center flex-1"
                            title="Copiar Código PIX"
                          >
                            {copiedPixId === inst.id ? <Check className="w-3.5 h-3.5 text-emerald-450" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                          
                          <button
                            onClick={() => handleSimulatePayment(inst.id)}
                            disabled={paymentLoadingId === inst.id}
                            className="bg-emerald-500 hover:bg-emerald-450 text-black px-2.5 py-1.5 rounded-xl transition-all cursor-pointer flex-grow text-center text-[9px] uppercase tracking-wide flex items-center justify-center gap-1 active:scale-95"
                          >
                            {paymentLoadingId === inst.id ? (
                              <Clock className="w-3 h-3 animate-spin" />
                            ) : (
                              'Simular Pago'
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* MODAL: BIKE SPECS INSPECTION */}
        {inspectingBike && (
          <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200">
              <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                  <Bike className="w-4 h-4 text-orange-500 animate-pulse" /> Ficha Completa da Motocicleta
                </h3>
                <button 
                  type="button" 
                  onClick={() => setInspectingBike(null)} 
                  className="text-zinc-500 hover:text-zinc-300 font-mono text-sm leading-none p-1 cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {inspectingBike.image && (
                <div className="w-full h-48 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-850">
                  <img 
                    src={inspectingBike.image} 
                    alt={inspectingBike.model} 
                    className="w-full h-full object-cover" 
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Marca</span>
                  <strong className="text-white text-sm">{inspectingBike.brand}</strong>
                </div>
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Modelo</span>
                  <strong className="text-white text-sm">{inspectingBike.model}</strong>
                </div>
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Placa</span>
                  <strong className="text-orange-500 text-sm font-bold">{inspectingBike.plate || "SEM PLACA"}</strong>
                </div>
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Ano</span>
                  <strong className="text-white text-sm">{inspectingBike.year}</strong>
                </div>
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Quilometragem</span>
                  <strong className="text-white text-sm">{inspectingBike.km?.toLocaleString('pt-BR') || 0} km</strong>
                </div>
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-950 space-y-1">
                  <span className="text-[8px] text-zinc-500 uppercase block">Estimativa FIPE</span>
                  <strong className="text-emerald-400 text-sm">R$ {inspectingBike.price?.toLocaleString('pt-BR') || 0}</strong>
                </div>
              </div>

              <div className="bg-zinc-900/30 p-4 rounded-xl border border-zinc-900 space-y-1.5 text-xs">
                <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">ESPECIFICAÇÕES ADICIONAIS</span>
                <p className="text-zinc-404 text-zinc-400 leading-normal font-sans">
                  {inspectingBike.description || "Veículo de frota premium reservado aos locatários de alta fidelidade MMOTOS. Manutenções automáticas pré-pagas inclusas a cada período contratado."}
                </p>
              </div>

              <div className="pt-2 border-t border-zinc-900 flex justify-end text-xs font-mono uppercase">
                <button
                  type="button"
                  onClick={() => setInspectingBike(null)}
                  className="px-5 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-extrabold rounded-xl cursor-pointer"
                >
                  Fechar Ficha
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 w-full max-w-7xl mx-auto">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-3xl border border-zinc-900 shadow-xl">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-widest block font-bold">SISTEMA INTEGRADO DE CONTRATOS</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
             Contratos por <span className="text-orange-500">Frota Cadastrada</span>
          </h1>
          <p className="text-xs text-zinc-400">
             Gestão integrada. Cada motocicleta possui um card exclusivo. Visualize pendências de vínculo ou feche aluguéis na hora.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              setErrorMsg("");
              setSuccessMsg("");
              setShowResetLoginModal(true);
            }}
            className="whitespace-nowrap px-4 py-2.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 border border-zinc-850 hover:border-zinc-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider font-mono shadow-md"
            title="Habilitar ou Resetar Senha de acesso do Locatário para 123456"
          >
            <Key className="w-3.5 h-3.5 text-orange-500 animate-pulse" /> Habilitar Acesso Locatário
          </button>
        </div>
      </div>

      {/* Grid Summary Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">CONTRATOS ATIVOS</span>
            <p className="text-2xl font-bold text-white font-display">
              {activeCount} <span className="text-xs text-emerald-400 font-sans font-normal">Motos Alugadas</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-450">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">AGUARDANDO VÍNCULO</span>
            <p className="text-2xl font-bold text-white font-display">
              {waitingCount} <span className="text-xs text-orange-400 font-sans font-normal">Disponíveis</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-450">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-zinc-950 border border-zinc-900 p-4 rounded-2xl flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">RECEITA GESTÃO FROTA</span>
            <p className="text-2xl font-bold text-white font-display">
              R$ {estimatedRevenue} <span className="text-xs text-zinc-500 font-sans font-normal">/semaneira</span>
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Database Table & Cards Container */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-zinc-900 bg-zinc-950 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input 
              type="text" 
              placeholder="Pesquisar por locatário, modelo, placa ou CPF..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 bg-zinc-900/30 border border-zinc-950 focus:border-orange-500 text-white rounded-xl pl-9 pr-4 text-xs outline-none transition-all placeholder-zinc-500 font-mono"
            />
          </div>

          {/* Toggle View Mode */}
          <div className="flex bg-zinc-900/50 p-1 border border-zinc-950 rounded-xl gap-1 w-full sm:w-auto">
            <button
              onClick={() => setViewType('cards')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                viewType === 'cards'
                  ? 'bg-orange-500 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              📄 Cards de Frota
            </button>
            <button
              onClick={() => setViewType('table')}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                viewType === 'table'
                  ? 'bg-orange-500 text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              📊 Tabela Geral
            </button>
          </div>
        </div>

        {viewType === 'cards' ? (
          <div className="p-5 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 bg-zinc-950/20">
            {filtered.map((c, idx) => (
              <div 
                key={idx} 
                className={`border rounded-3xl p-5 flex flex-col justify-between transition-all bg-zinc-950/60 duration-200 hover:border-zinc-800 ${
                  c.status === "Ativo"
                    ? "border-emerald-500/20 shadow-[0_4px_24px_-10px_rgba(16,185,129,0.06)]"
                    : c.status === "Encerrado"
                      ? "border-zinc-850 opacity-80 grayscale-[10%]"
                      : "border-orange-500/20 shadow-[0_4px_24px_-10px_rgba(245,158,11,0.06)]"
                }`}
              >
                <div>
                  {/* Card Header: Plate and status indicator */}
                  <div className="pb-3 border-b border-zinc-900/60 flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-850 flex items-center justify-center text-orange-500 shadow-inner">
                        <Bike className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="text-[8px] text-zinc-500 font-mono tracking-widest font-bold block uppercase leading-none">VEÍCULO</span>
                        <span className="text-xs font-extrabold text-white font-mono uppercase">{c.plate}</span>
                      </div>
                    </div>

                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-bold font-mono tracking-wide uppercase border ${
                      c.status === "Ativo"
                        ? "bg-emerald-500/10 text-emerald-450 border-emerald-500/20"
                        : c.status === "Encerrado"
                          ? "bg-red-500/10 text-red-400 border-red-500/20"
                          : "bg-orange-500/10 text-orange-400 border-orange-500/20"
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        c.status === "Ativo"
                          ? "bg-emerald-400 shadow-[0_0_8px_#10B981]"
                          : c.status === "Encerrado"
                            ? "bg-red-500 shadow-[0_0_8px_#EF4444]"
                            : "bg-orange-400 animate-pulse"
                      }`} />
                      {c.status}
                    </span>
                  </div>

                  {/* rented motorcycle specification */}
                  <div className="py-4 space-y-2">
                    <span className="text-[8px] font-mono text-zinc-550 font-bold uppercase tracking-widest block">ESPECIFICAÇÕES DA FREQUÊNCIA</span>
                    <div className="flex items-center gap-3 bg-zinc-900/40 border border-zinc-900 p-2.5 rounded-xl">
                      {c.image ? (
                        <img 
                          src={c.image} 
                          alt={c.model} 
                          className="w-12 h-12 rounded-lg object-contain bg-zinc-950 p-1 border border-zinc-850"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-850 flex items-center justify-center text-zinc-500 text-xs">No Img</div>
                      )}
                      <div>
                        <span className="font-extrabold text-white block text-sm leading-tight">{c.brand} {c.model}</span>
                        <span className="text-[9px] text-zinc-500 font-mono block mt-1 uppercase">MMOTOS ID: {c.bikeId}</span>
                      </div>
                    </div>
                  </div>

                  {/* Lease / Client Details box */}
                  {c.status === "Aguardando Vínculo" ? (
                    <div className="py-4 border-t border-zinc-900/30">
                      <div className="bg-orange-500/5 border border-orange-500/10 p-4 rounded-2xl text-center space-y-2">
                        <Clock className="w-5 h-5 text-orange-500/80 mx-auto" />
                        <span className="text-[11px] font-bold text-zinc-200 block uppercase font-mono tracking-wide">Sem Contrato Ativo</span>
                        <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                          Motocicleta disponível em estoque. Aguardando o gestor realizar o vínculo e emitir o contrato de aluguel.
                        </p>
                      </div>
                      
                      <div className="mt-4 grid grid-cols-2 gap-3 font-mono text-[10px] text-zinc-400 border-t border-zinc-900/30 pt-3">
                        <div>
                          Taxa Sugerida: <strong className="text-zinc-200">R$ {c.weeklyRate}/sem</strong>
                        </div>
                        <div>
                          Caução: <strong className="text-zinc-200">R$ {c.bondValue}</strong>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Client Info */}
                      <div className="py-3 border-t border-zinc-900/30 space-y-1.5">
                        <span className="text-[8px] font-mono text-zinc-550 font-bold uppercase tracking-widest block">LOCATÁRIO VINCULADO</span>
                        <div className="bg-zinc-900/20 border border-zinc-950 p-3 rounded-xl space-y-1">
                          <span className="font-extrabold text-zinc-200 block text-xs">{c.clientName}</span>
                          <p className="text-[10px] font-mono text-zinc-450">
                            CPF: {c.clientCpf} {c.clientPhone !== "---" && `| Tel: ${c.clientPhone}`}
                          </p>
                        </div>
                      </div>

                      {/* Financial & installments count details */}
                      <div className="py-3.5 grid grid-cols-2 gap-4 border-t border-zinc-900/30 font-mono text-xs">
                        <div>
                          <span className="text-[8px] text-zinc-500 font-bold uppercase block leading-none tracking-widest mb-1.5">TAXA SEMANAL</span>
                          <span className="font-extrabold text-emerald-400 text-sm">R$ {c.weeklyRate}</span>
                        </div>
                        <div>
                          <span className="text-[8px] text-zinc-500 font-bold uppercase block leading-none tracking-widest mb-1.5">CAUÇÃO PAGO</span>
                          <span className="font-extrabold text-zinc-300 text-sm font-mono">R$ {c.bondValue}</span>
                        </div>
                        <div className="col-span-2 bg-zinc-900/30 p-2.5 rounded-xl border border-zinc-950">
                          <span className="text-[8px] text-zinc-500 font-bold uppercase block leading-none tracking-widest mb-1.5">PERÍODO ACORDADO</span>
                          <span className="font-extrabold text-[#00E5FF] text-[11px] block">{c.installmentsCount} parcelas semanais</span>
                        </div>
                      </div>

                      {/* Period Timeline */}
                      <div className="py-3 border-t border-zinc-900/30 space-y-1.5 text-xs font-mono">
                        <div className="flex justify-between text-[10px]">
                          <div>
                            <span className="text-[8px] text-zinc-500 tracking-wider font-bold block uppercase leading-none mb-1">INÍCIO</span>
                            <span className="text-zinc-300 font-bold bg-zinc-900/40 px-2 py-0.5 rounded border border-zinc-950">{c.startDate}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[8px] text-zinc-500 tracking-wider font-bold block uppercase leading-none mb-1">PREVISÃO FINAL</span>
                            <span className="text-orange-400 font-bold bg-zinc-900/40 px-2 py-0.5 rounded border border-zinc-950">{c.endDate}</span>
                          </div>
                        </div>

                        {c.status === "Encerrado" && c.terminationDate && (
                          <div className="mt-3 p-3 bg-red-950/10 border border-red-500/25 text-red-400 rounded-xl space-y-1">
                            <span className="text-[8px] font-mono font-bold block uppercase tracking-widest text-red-500">⚠ CONTRATO BAIXADO / ENCERRADO</span>
                            <p className="text-[10px] font-mono leading-tight">Data de Baixa: <strong className="text-white">{c.terminationDate}</strong></p>
                            <p className="text-[10px] font-sans leading-relaxed text-zinc-400 italic">" {c.terminationReason || "Nenhum motivo registrado"} "</p>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Operations footer buttons */}
                <div className="pt-3.5 border-t border-zinc-900/60 flex items-center gap-2 mt-auto">
                  {isGestor && (
                    <>
                      {c.status === "Aguardando Vínculo" ? (
                        <button
                          onClick={() => handleOpenLinkModal(c.internalBike)}
                          className="flex-1 py-2 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold font-mono text-[10px] uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-lg shadow-orange-500/5"
                        >
                          <LinkIcon className="w-3.5 h-3.5" /> Vincular Locatário
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleOpenEditModal(c.internalBike)}
                            className="flex-1 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-mono text-[10px] uppercase font-bold border border-zinc-850 hover:border-zinc-800 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                            title="Modificar dados cadastrais do contrato ou parcelas"
                          >
                            ✏ Editar
                          </button>
                          
                          {c.status === "Ativo" ? (
                            <button
                              onClick={() => handleOpenTerminateModal(c.internalBike)}
                              className="flex-1 py-2 bg-red-500/10 hover:bg-red-500 hover:text-black hover:border-red-500 text-red-500 border border-red-500/20 rounded-xl transition-all font-mono text-[10px] uppercase font-bold cursor-pointer inline-flex items-center justify-center gap-1"
                            >
                              ⏹ Encerrar
                            </button>
                          ) : (
                            // Terminated can be re-linked
                            <button
                              onClick={() => handleOpenLinkModal(c.internalBike)}
                              className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-orange-500 border border-orange-500/20 font-extrabold font-mono text-[10px] uppercase rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1"
                            >
                              <LinkIcon className="w-3.5 h-3.5" /> Re-Vincular
                            </button>
                          )}
                        </>
                      )}
                    </>
                  )}
                  
                  <button
                    onClick={() => alert(`Visualizando minuta completa do contrato da moto ${c.brand} ${c.model} (${c.plate}). Documento PDF certificado digitalmente com validade jurídica federal.`)}
                    className="py-2 px-3 bg-zinc-950 hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300 font-mono text-[10px] border border-zinc-850 rounded-xl transition-all cursor-pointer"
                  >
                    PDF
                  </button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-full py-16 text-center bg-zinc-950 rounded-3xl border border-zinc-900 border-dashed">
                <p className="text-zinc-500 text-xs font-mono">Nenhuma motocicleta cadastrado ou contrato localizado para busca.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-[9px] font-mono text-zinc-500 uppercase tracking-widest bg-zinc-900/10">
                  <th className="p-4 font-bold">Moto ID</th>
                  <th className="p-4 font-bold">Modelo / Placa</th>
                  <th className="p-4 font-bold">Locatário Beneficiário</th>
                  <th className="p-4 font-bold text-center">Taxa Semanal</th>
                  <th className="p-4 font-bold text-center">Valor Caução</th>
                  <th className="p-4 font-bold text-center">Semanas</th>
                  <th className="p-4 font-bold text-center">Vigência</th>
                  <th className="p-4 font-bold text-center">Status</th>
                  <th className="p-4 font-bold text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-xs">
                {filtered.map((c, idx) => (
                  <tr key={idx} className="hover:bg-zinc-900/20 transition-all">
                    <td className="p-4 font-mono text-zinc-400">#{c.bikeId}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-zinc-200 block">{c.brand} {c.model}</span>
                        <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-[9px] font-mono text-orange-500 font-bold uppercase">{c.plate}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      {c.status === "Aguardando Vínculo" ? (
                        <span className="text-zinc-650 font-mono italic text-[11px]">---</span>
                      ) : (
                        <div>
                          <span className="font-semibold text-zinc-200 block leading-none mb-1">{c.clientName}</span>
                          <span className="text-[10px] text-zinc-500 font-mono">CPF: {c.clientCpf}</span>
                        </div>
                      )}
                    </td>
                    <td className="p-4 text-center font-mono font-semibold text-emerald-400">
                      {c.status === "Aguardando Vínculo" ? "---" : `R$ ${c.weeklyRate}`}
                    </td>
                    <td className="p-4 text-center font-mono text-zinc-400">
                      {c.status === "Aguardando Vínculo" ? "---" : `R$ ${c.bondValue}`}
                    </td>
                    <td className="p-4 text-center font-mono text-zinc-400">
                      {c.status === "Aguardando Vínculo" ? "---" : c.installmentsCount}
                    </td>
                    <td className="p-4 text-center text-[10px] font-mono text-zinc-450">
                      {c.status === "Aguardando Vínculo" ? "Disponível" : `${c.startDate} a ${c.endDate}`}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-bold font-mono tracking-wider uppercase border border-opacity-30 ${
                        c.status === "Ativo"
                          ? "bg-emerald-500/10 text-emerald-500 border-emerald-500"
                          : c.status === "Encerrado"
                            ? "bg-red-500/10 text-red-500 border-red-500"
                            : "bg-orange-500/10 text-orange-400 border-orange-500"
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        {isGestor && (
                          <>
                            {c.status === "Aguardando Vínculo" ? (
                              <button
                                onClick={() => handleOpenLinkModal(c.internalBike)}
                                className="px-2 py-1 rounded bg-orange-500 text-black font-semibold font-mono text-[10px]"
                              >
                                Vincular
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleOpenEditModal(c.internalBike)}
                                  className="px-2 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-350 hover:text-white font-mono text-[10px] border border-zinc-800 cursor-pointer"
                                  title="Editar contrato"
                                >
                                  Editar
                                </button>
                                {c.status === "Ativo" && (
                                  <button
                                    onClick={() => handleOpenTerminateModal(c.internalBike)}
                                    className="px-2 py-1 rounded bg-red-650 hover:bg-red-550 text-white font-mono text-[10px] cursor-pointer"
                                    title="Encerrar contrato"
                                  >
                                    Encerrar
                                  </button>
                                )}
                              </>
                            )}
                          </>
                        )}
                        <button
                          onClick={() => alert(`Visualizando minuta para a moto ${c.plate}.`)}
                          className="px-2 py-1 rounded bg-zinc-950 hover:bg-zinc-900 border border-zinc-850 text-zinc-500 hover:text-zinc-300 font-mono text-[10px] cursor-pointer"
                        >
                          PDF
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 4. MODALS CONTAINER */}

      {/* MODAL: RESET PASSWORD LOCATÁRIO */}
      {showResetLoginModal && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <form 
            onSubmit={handleResetLoginSubmit} 
            className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                <Key className="w-4 h-4 text-orange-500" /> Habilitar Login 123456
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowResetLoginModal(false);
                  setResetSelectedUserCpf("");
                }} 
                className="text-zinc-500 hover:text-zinc-300 font-mono text-sm leading-none p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/20 text-red-400 border border-red-500/10 rounded-xl text-xs font-mono">
                ⚠ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 rounded-xl text-xs font-mono">
                {successMsg}
              </div>
            )}

            <div className="space-y-4">
              <p className="text-xs text-zinc-400 leading-relaxed font-sans">
                Selecione o locatário abaixo para habilitar o login no sistema ou redefinir sua senha padrão para <strong className="text-orange-400 font-mono">123456</strong>.
              </p>

              <div className="space-y-1.5 font-mono text-xs">
                <label className="text-[10px] text-zinc-500 font-bold uppercase block">Selecione o Locatário</label>
                <select
                  required
                  value={resetSelectedUserCpf}
                  onChange={(e) => setResetSelectedUserCpf(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3 outline-none cursor-pointer font-mono text-xs"
                >
                  <option value="">-- Selecione o Locatário --</option>
                  {users.filter(u => u.role === 'locatario').map(u => (
                    <option key={u.cpf} value={u.cpf}>
                      {u.name} (CPF: {u.cpf})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowResetLoginModal(false);
                  setResetSelectedUserCpf("");
                }}
                className="px-4 py-2.5 text-zinc-550 hover:text-zinc-300 font-bold text-xs uppercase cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl cursor-pointer uppercase tracking-wider font-mono"
              >
                Habilitar Acesso
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: LINK MOTORCYCLE CONTRACT TO TENANT (VINCULAR LOCATÁRIO) */}
      {showLinkBikeModal && selectedMotorcycle && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <form 
            onSubmit={handleLinkBikeSubmit} 
            className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
                <LinkIcon className="w-4 h-4 text-orange-500" /> Vincular Locatário-Contrato
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowLinkBikeModal(false);
                  setSelectedMotorcycle(null);
                }} 
                className="text-zinc-500 hover:text-zinc-300 font-mono text-sm leading-none p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-zinc-900/30 p-3 rounded-xl border border-zinc-900 flex items-center gap-2">
              <div className="p-2 bg-orange-500/15 text-orange-500 rounded">
                <Bike className="w-5 h-5" />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-zinc-200">MOTO: {selectedMotorcycle.brand} {selectedMotorcycle.model}</p>
                <p className="font-mono text-[10px] text-zinc-500">PLACA: {selectedMotorcycle.plate || "SEM PLACA"}</p>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/20 text-red-400 border border-red-500/10 rounded-xl text-xs font-mono">
                ⚠ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 rounded-xl text-xs font-mono">
                {successMsg}
              </div>
            )}

            <div className="space-y-4 text-xs">
              {/* Select Tenant */}
              <div className="space-y-1.5 font-mono">
                <label className="text-[10px] text-zinc-500 font-bold uppercase block">1. Selecionar Locatário Registrado</label>
                <select
                  required
                  value={linkSelectedUserCpf}
                  onChange={(e) => setLinkSelectedUserCpf(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer text-xs"
                >
                  <option value="">-- Escolher Cliente --</option>
                  {users.filter(u => u.role === 'locatario').map(u => (
                    <option key={u.cpf} value={u.cpf}>
                      {u.name} (CPF {u.cpf})
                    </option>
                  ))}
                </select>
              </div>

              {/* Weekly Fee & Bond values */}
              <div className="grid grid-cols-2 gap-4 font-mono">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Valor da Semana</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={linkWeeklyRateStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLinkWeeklyRateStr(val);
                      const clean = val.replace(',', '.');
                      setLinkWeeklyRate(parseFloat(clean) || 0);
                    }}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Valor Caução (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={linkBondValueStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLinkBondValueStr(val);
                      const clean = val.replace(',', '.');
                      setLinkBondValue(parseFloat(clean) || 0);
                    }}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>
              </div>

              {/* Installments quantity and Start Date */}
              <div className="grid grid-cols-2 gap-4 font-mono">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Parcelas dadas (Semanas)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={linkWeeksCount}
                    onChange={(e) => setLinkWeeksCount(parseInt(e.target.value) || 24)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">Data de Início</label>
                  <input
                    type="date"
                    required
                    value={linkStartDate}
                    onChange={(e) => setLinkStartDate(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2 text-xs font-mono uppercase">
              <button
                type="button"
                onClick={() => {
                  setShowLinkBikeModal(false);
                  setSelectedMotorcycle(null);
                }}
                className="px-4 py-2.5 text-zinc-500 hover:text-zinc-300 font-extrabold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl cursor-pointer"
              >
                Gerar Vínculo Contratual
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT ACTIVE CONTRACT REGISTER */}
      {showEditModal && selectedMotorcycle && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <form 
            onSubmit={handleEditSubmit} 
            className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                ✏ Editar Detalhes Contratuais
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowEditModal(false);
                  setSelectedMotorcycle(null);
                }} 
                className="text-zinc-500 hover:text-zinc-300 font-mono text-sm leading-none p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-red-950/20 text-red-400 border border-red-500/10 rounded-xl text-xs font-mono">
                ⚠ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-3 bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 rounded-xl text-xs font-mono">
                ✓ {successMsg}
              </div>
            )}

            <div className="space-y-4 text-xs font-mono">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Nome Locatário</label>
                  <input
                    type="text"
                    required
                    value={editClientName}
                    onChange={(e) => setEditClientName(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">CPF do Locatário</label>
                  <input
                    type="text"
                    required
                    value={editClientCpf}
                    onChange={(e) => setEditClientCpf(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Taxa Semanal (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={editWeeklyRateStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditWeeklyRateStr(val);
                      const clean = val.replace(',', '.');
                      setEditWeeklyRate(parseFloat(clean) || 0);
                    }}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Caução R$</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={editBondValueStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditBondValueStr(val);
                      const clean = val.replace(',', '.');
                      setEditBondValue(parseFloat(clean) || 0);
                    }}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 bg-zinc-900/30 p-4 rounded-2xl border border-zinc-900">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-orange-400 font-bold uppercase block">Semanas Totais</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editWeeksCount}
                    onChange={(e) => setEditWeeksCount(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none font-extrabold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-emerald-400 font-bold uppercase block">Semanas Pagas</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={editPaidWeeks}
                    onChange={(e) => setEditPaidWeeks(Math.max(0, parseInt(e.target.value) || 0))}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none font-extrabold"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Semanas a Pagar</label>
                  <div className="w-full h-11 bg-zinc-900/60 border border-zinc-850 text-zinc-400 rounded-xl px-3 flex items-center font-extrabold font-mono">
                    {Math.max(0, editWeeksCount - editPaidWeeks)}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Data de Início</label>
                  <input
                    type="text"
                    required
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] text-zinc-500 font-bold uppercase block">Fim Previsto</label>
                  <input
                    type="text"
                    required
                    value={editEndDate}
                    onChange={(e) => setEditEndDate(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[9px] text-zinc-500 font-bold uppercase block">Situação do Contrato</label>
                <select
                  value={editContractStatus}
                  onChange={(e) => setEditContractStatus(e.target.value as any)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white focus:border-orange-500 rounded-xl px-3 outline-none cursor-pointer"
                >
                  <option value="Ativo">Ativo (Em Vigência)</option>
                  <option value="Aguardando Vínculo">Aguardando Vínculo (Disponível)</option>
                  <option value="Encerrado">Encerrado / Baixado</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2 text-xs font-mono uppercase">
              <button
                type="button"
                onClick={() => {
                  setShowEditModal(false);
                  setSelectedMotorcycle(null);
                }}
                className="px-4 py-2.5 text-zinc-500 hover:text-zinc-300 font-bold cursor-pointer"
              >
                Descartar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl cursor-pointer"
              >
                Salvar Alterações
              </button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: TERMINATE CONTRACT */}
      {showTerminateModal && selectedMotorcycle && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <form 
            onSubmit={handleTerminateSubmit} 
            className="bg-zinc-950 border border-red-500/20 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-200"
          >
            <div className="border-b border-zinc-900 pb-3 flex items-center justify-between">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono text-red-500">
                <AlertCircle className="w-5 h-5" /> Baixa & Encerramento de Contrato
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setErrorMsg("");
                  setSuccessMsg("");
                  setShowTerminateModal(false);
                  setSelectedMotorcycle(null);
                }} 
                className="text-zinc-500 hover:text-zinc-300 font-mono text-sm leading-none p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {errorMsg && (
              <div className="p-2.5 bg-red-950/20 text-red-400 border border-red-500/10 rounded-xl text-xs font-mono">
                ⚠ {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="p-2.5 bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 rounded-xl text-xs font-mono">
                ✓ {successMsg}
              </div>
            )}

            <div className="space-y-4 text-xs">
              <div className="bg-red-500/5 p-3 rounded-xl border border-red-500/10 text-zinc-400 leading-relaxed font-sans text-[11px] space-y-1 block">
                <strong className="text-red-400 block uppercase font-mono tracking-wider text-[9px]">Aviso Importante:</strong>
                Ao encerrar o contrato de <strong className="text-white font-semibold">{selectedMotorcycle.reservedByName}</strong>, a motocicleta correspondente <strong className="text-white font-semibold">{selectedMotorcycle.brand} {selectedMotorcycle.model} ({selectedMotorcycle.plate || "SEM PLACA"})</strong> será desvinculada e constará como <span className="text-orange-400 font-mono">"Disponível"</span> no estoque de locação da MMOTOS.
              </div>

              {/* End-date Selector */}
              <div className="space-y-1.5 font-mono">
                <label className="text-[10px] text-zinc-400 font-bold uppercase block">1. Data da entrega real do veículo</label>
                <input
                  type="date"
                  required
                  value={terminationDate}
                  onChange={(e) => setTerminationDate(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-800 text-white rounded-xl px-3 outline-none cursor-pointer text-xs"
                />
              </div>

              {/* Termination Reason textarea */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">2. Observações ou Motivo de Baixa</label>
                <textarea
                  required
                  rows={3}
                  value={terminationReason}
                  placeholder="Ex: Devolução ao final do prazo normal de 24 semanas. Veículo inspecionado e sem avarias."
                  onChange={(e) => setTerminationReason(e.target.value)}
                  className="w-full bg-zinc-900/40 border border-zinc-800 text-white rounded-xl p-3 outline-none text-xs placeholder-zinc-600 font-sans"
                />
              </div>

              {/* Final user declaration check */}
              <label className="flex items-start gap-2.5 p-3.5 bg-zinc-900/50 rounded-xl border border-zinc-900 cursor-pointer selection:bg-transparent">
                <input
                  type="checkbox"
                  checked={confirmCheckbox}
                  onChange={(e) => setConfirmCheckbox(e.target.checked)}
                  className="mt-0.5 rounded text-orange-500 focus:ring-orange-500 bg-zinc-950 border-zinc-800 cursor-pointer"
                />
                <span className="text-zinc-400 leading-tight font-sans text-[11px]">
                  Confirmo que o veículo foi vistoriado fisicamente, as pendências financeiras foram revisadas, e desejo **concluir o encerramento do contrato** e liberar a moto no estoque.
                </span>
              </label>
            </div>

            <div className="pt-4 border-t border-zinc-900 flex justify-end gap-2 text-xs font-mono uppercase">
              <button
                type="button"
                onClick={() => {
                  setShowTerminateModal(false);
                  setSelectedMotorcycle(null);
                }}
                className="px-4 py-2.5 text-zinc-500 hover:text-zinc-300 font-bold cursor-pointer"
              >
                Voltar
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 bg-red-650 hover:bg-red-550 text-white font-extrabold rounded-xl cursor-pointer shadow-lg shadow-red-650/10"
              >
                Confirmar Término
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
