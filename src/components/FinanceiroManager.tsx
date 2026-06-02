import React, { useState, useMemo } from "react";
import { 
  Bike, 
  CreditCard, 
  Copy, 
  Check, 
  Lock, 
  AlertCircle, 
  Calendar, 
  DollarSign, 
  ChevronRight, 
  ShieldAlert,
  ArrowLeft
} from "lucide-react";
import { UserAccount, Motorcycle, Installment } from "../types";

interface FinanceiroManagerProps {
  currentUser: UserAccount | null;
  users: UserAccount[];
  motorcycles: Motorcycle[];
  setView: (view: string) => void;
  onUpdateUserAccount: (updatedUser: UserAccount) => void;
}

export default function FinanceiroManager({ 
  currentUser, 
  users, 
  motorcycles, 
  setView,
  onUpdateUserAccount
}: FinanceiroManagerProps) {
  
  const [activeBikeId, setActiveBikeId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'success' | 'refused'; text: string } | null>(null);

  // Retrieve the full record of this user to ensure we read financeTotal, financePaid, and installments correctly
  const fullRecord = useMemo(() => {
    if (!currentUser) return null;
    return users.find(u => u.cpf.replace(/\D/g, "") === currentUser.cpf.replace(/\D/g, "")) || currentUser;
  }, [currentUser, users]);

  // Find linked motorcycles of this user (by CPF matching)
  const myBikes = useMemo(() => {
    if (!fullRecord) return [];
    const normalizedCpf = fullRecord.cpf.replace(/\D/g, "");
    return motorcycles.filter(m => {
      const reservedCpf = (m.reservedByCpf || "").replace(/\D/g, "");
      return reservedCpf && reservedCpf === normalizedCpf;
    });
  }, [fullRecord, motorcycles]);

  // Auto-select the first motorcycle if none is active
  React.useEffect(() => {
    if (myBikes.length > 0 && !activeBikeId) {
      setActiveBikeId(myBikes[0].id);
    }
  }, [myBikes, activeBikeId]);

  // Read progress metrics
  const totalCount = fullRecord?.financeTotal ?? 96;
  const paidCount = fullRecord?.financePaid ?? 16;
  const pendingCount = Math.max(0, totalCount - paidCount);

  // Read or dynamically build the full installments array
  const installments = useMemo(() => {
    if (!fullRecord) return [];
    
    const dbInstallments = fullRecord.installments || [];
    if (dbInstallments.length > 0) {
      return dbInstallments;
    }

    // Default generation fallback if database has none
    const result: Installment[] = [];
    const baseDate = new Date();
    // Set start date 16 weeks ago
    baseDate.setDate(baseDate.getDate() - (paidCount * 7));

    for (let i = 1; i <= totalCount; i++) {
      const dueDate = new Date(baseDate);
      dueDate.setDate(baseDate.getDate() + ((i - 1) * 7));
      const dateStr = dueDate.toISOString().split('T')[0];

      result.push({
        id: `inst-auto-${i}-${Math.random().toString(36).substr(2, 4)}`,
        number: i,
        dueDate: dateStr,
        value: 150.00,
        status: i <= paidCount ? 'Pago' : 'A Pagar',
        pixCopyPaste: `00020101021226550014br.gov.bcb.text2533moraismayk3@gmail.com (MMotos Parcela #${i})52040000530398654006150.005802BR5906MMOTOS6009SAO PAULO62070503***6304`,
      });
    }
    return result;
  }, [fullRecord, totalCount, paidCount]);

  // Identify today's date boundary
  const todayStr = useMemo(() => {
    return new Date().toISOString().split('T')[0];
  }, []);

  // Split and analyze installments lists
  const sortedInsts = useMemo(() => {
    return [...installments].sort((a, b) => a.number - b.number);
  }, [installments]);

  // List of unpaid installments
  const unpaidInsts = useMemo(() => {
    return sortedInsts.filter(i => i.status === 'A Pagar');
  }, [sortedInsts]);

  // Determine if there are overdue ones among unpaid installments
  // An installment is overdue if dueDate < today
  const overdueInsts = useMemo(() => {
    return unpaidInsts.filter(i => i.dueDate < todayStr);
  }, [unpaidInsts, todayStr]);

  // The single most overdue installment (earliest dueDate among overdue group)
  const mostOverdue = useMemo(() => {
    if (overdueInsts.length === 0) return null;
    return [...overdueInsts].sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  }, [overdueInsts]);

  // Current active installment if there is no overdue one (the next unpaid one)
  const currentUnpaid = useMemo(() => {
    if (unpaidInsts.length === 0) return null;
    // If we have an overdue one, then the most overdue acts as the one that MUST be chosen/copied.
    // Otherwise, the very next unpaid is the current active installment.
    return unpaidInsts[0];
  }, [unpaidInsts]);

  // Format date safely for display (DD/MM/YYYY)
  const formatDateStr = (dateStr: string) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length !== 3) return dateStr;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  // Callback to handle copying with strict security verification
  const handleCopyPix = (inst: Installment) => {
    // 1. Paid installments do not need PIX copying
    if (inst.status === 'Pago') return;

    // 2. Validate copy blocking logic
    // Are there any overdue installments?
    if (overdueInsts.length > 0) {
      const allowedId = mostOverdue?.id;
      if (inst.id !== allowedId) {
        // Violates copying block constraints! This click must be strictly refused.
        setFeedbackMsg({
          type: 'refused',
          text: `Cópia Bloqueada: Você possui parcelas vencidas em aberto! Efetue primeiro o pagamento da Parcela #${mostOverdue?.number} que venceu em ${formatDateStr(mostOverdue?.dueDate || "")}.`
        });
        setTimeout(() => setFeedbackMsg(null), 5000);
        return;
      }
    } else {
      // No overdue installments, but we can only copy the current upcoming unpaid installment (currentUnpaid)
      if (currentUnpaid && inst.id !== currentUnpaid.id && inst.number > currentUnpaid.number) {
        setFeedbackMsg({
          type: 'refused',
          text: `Cópia Bloqueada: Efetue o pagamento da Parcela Atual #${currentUnpaid.number} antes de antecipar as parcelas futuras.`
        });
        setTimeout(() => setFeedbackMsg(null), 4000);
        return;
      }
    }

    // Copying approved safely!
    const pixCode = inst.pixCopyPaste || `00020101021226550014br.gov.bcb.text2533moraismayk3@gmail.com (MMotos Parcela #${inst.number})52040000530398654006150.005802BR5906MMOTOS6009SAO PAULO62070503***6304`;
    navigator.clipboard.writeText(pixCode);
    setCopiedId(inst.id);
    setFeedbackMsg({
      type: 'success',
      text: `✓ Chave PIX Copia e Cola da Parcela #${inst.number} copiada para a área de transferência!`
    });
    setTimeout(() => {
      setCopiedId(null);
      setFeedbackMsg(null);
    }, 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full max-w-4xl mx-auto py-2">
      
      {/* Header element */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950 p-5 rounded-3xl border border-zinc-900 shadow-xl">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setView("dashboard")}
            className="p-2 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl transition-all cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <span className="text-[10px] font-mono text-orange-500 font-extrabold tracking-widest block uppercase">PAINEL FINANCEIRO DE LOCAÇÃO</span>
            <h2 className="text-lg font-display font-black text-white flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-orange-500" /> Minhas Parcelas & Evolução
            </h2>
          </div>
        </div>

        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-2xl px-4 py-2 font-mono flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-zinc-300">Total: <strong>{totalCount}</strong> | Pagas: <strong className="text-emerald-400">{paidCount}</strong> | A pagar: <strong className="text-orange-400">{pendingCount}</strong></span>
        </div>
      </div>

      {feedbackMsg && (
        <div className={`p-4 border rounded-2xl text-xs font-mono font-bold animate-in slide-in-from-top-3 duration-200 shadow-xl flex items-start gap-2.5 ${
          feedbackMsg.type === 'success' 
            ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-400' 
            : 'bg-red-950/20 border-red-500/20 text-red-450'
        }`}>
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Linked bikes cards container */}
      <div className="space-y-3">
        <h3 className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider font-extrabold flex items-center gap-1">
          <Bike className="w-4 h-4 text-orange-500" /> 
          {myBikes.length > 1 ? "Minhas Motocicletas Vinculadas" : "Minha Motocicleta Vinculada"}
        </h3>

        {myBikes.length === 0 ? (
          <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-[24px] text-center space-y-3 shadow-lg">
            <div className="h-12 w-12 rounded-full bg-zinc-900/80 border border-zinc-800 flex items-center justify-center text-zinc-500 mx-auto">
              <Bike className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-white">Nenhuma Motocicleta Vinculada no Momento</p>
              <p className="text-xs text-zinc-500 max-w-md mx-auto">Acesse o Catálogo de Motos para fazer sua reserva, assinar o contrato e disponibilizar suas cobranças.</p>
            </div>
            <button
              onClick={() => setView("catalog")}
              className="min-h-[44px] px-5 py-2 bg-orange-555 hover:bg-orange-500 text-black font-mono font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer shadow-md transition-all active:scale-95"
            >
              Ir ao Catálogo de Motos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myBikes.map(bike => {
              const isActive = activeBikeId === bike.id;
              return (
                <div 
                  key={bike.id}
                  onClick={() => setActiveBikeId(bike.id)}
                  className={`bg-zinc-950 border p-4.5 rounded-[24px] shadow-lg transition-all flex items-center gap-4 cursor-pointer relative overflow-hidden select-none min-h-[110px] ${
                    isActive 
                      ? 'border-orange-500/40 bg-gradient-to-br from-zinc-950 via-zinc-950 to-orange-500/5 ring-1 ring-orange-500/20' 
                      : 'border-zinc-900 hover:border-zinc-800 hover:bg-zinc-900/10'
                  }`}
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full filter blur-xl pointer-events-none"></div>

                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-850 flex-shrink-0 flex items-center justify-center">
                    <img 
                      src={bike.image || "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=300&auto=format&fit=crop"} 
                      alt={bike.model} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=300&auto=format&fit=crop";
                      }}
                    />
                  </div>

                  <div className="space-y-1.5 flex-1 min-w-0">
                    <h4 className="text-xs font-black text-white uppercase tracking-wide truncate">{bike.brand} {bike.model}</h4>
                    <div className="flex flex-wrap gap-2 items-center font-mono text-[9px] text-zinc-400">
                      <span className="bg-zinc-900 px-1.5 py-0.5 rounded border border-zinc-800 text-[#00E5FF] font-black uppercase tracking-tight">PLACA: {bike.plate || "S/P"}</span>
                      <span>•</span>
                      <span>Ano: {bike.year}</span>
                      <span>•</span>
                      <span>KM: {bike.km ? bike.km.toLocaleString('pt-BR') : 0}</span>
                    </div>
                    {/* Badge resembling picture design style */}
                    <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-zinc-900/90 border border-zinc-850/80 font-mono text-[9px] font-bold text-zinc-400">
                      <span>Total: {totalCount}</span>
                      <span>|</span>
                      <span className="text-emerald-400">Pagas: {paidCount}</span>
                      <span>|</span>
                      <span className="text-orange-400">A pagar: {pendingCount}</span>
                    </div>
                  </div>

                  <ChevronRight className={`w-5 h-5 text-zinc-650 flex-shrink-0 transition-all ${isActive ? 'translate-x-1 text-orange-500' : ''}`} />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {activeBikeId && (
        <div className="bg-zinc-950 border border-zinc-900 rounded-[24px] p-5 md:p-6 space-y-6 shadow-xl animate-in fade-in duration-300">
          
          {/* Contracts overall timeline view matching the layout guidelines */}
          <div className="space-y-3 pb-5 border-b border-zinc-900">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-zinc-400 font-bold uppercase tracking-wider text-[9px]">Evolução do Contrato de Locação</span>
              <span className="font-extrabold text-emerald-400">
                {paidCount} de {totalCount} parcelas ({Math.round((paidCount / totalCount) * 100 || 0)}% pago)
              </span>
            </div>
            <div className="w-full bg-zinc-900 rounded-full h-3 overflow-hidden border border-zinc-850/40">
              <div 
                className="bg-gradient-to-r from-orange-500 via-[#00E5FF] to-emerald-400 h-3 transition-all duration-500 rounded-full" 
                style={{ width: `${(paidCount / totalCount) * 100 || 0}%` }}
              />
            </div>
          </div>

          {/* Overdue alert indicator bar if active */}
          {overdueInsts.length > 0 && (
            <div className="bg-red-950/10 border border-red-900/20 rounded-2xl p-4 flex gap-3 items-start animate-pulse">
              <ShieldAlert className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-bold text-red-400 font-mono uppercase tracking-wide">Regularização de Pendência Obrigatória</h4>
                <p className="text-[11px] text-zinc-400 leading-snug">
                  Você possui <strong>{overdueInsts.length}</strong> parcelas vencidas em atraso. Por diretriz de segurança, seu acesso de cópia das chaves das parcelas atuais e futuras está <strong>bloqueado</strong>. Efetue imediatamente o pagamento da parcela mais antiga em aberto para continuar.
                </p>
              </div>
            </div>
          )}

          {/* Lists of categorized installments */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-extrabold text-zinc-500 uppercase tracking-widest block">Lista Detalhada de Cobranças</span>
              <span className="text-[9px] font-mono text-zinc-550 italic">Ordene por data de vencimento</span>
            </div>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {sortedInsts.map((inst, index) => {
                const isPaid = inst.status === 'Pago';
                const instDateClean = inst.dueDate;
                
                // Determine category of unpaid installment
                const isOverdue = !isPaid && instDateClean < todayStr;
                const isCurrent = !isPaid && (inst.id === currentUnpaid?.id);
                const isFuture = !isPaid && inst.number > (currentUnpaid?.number ?? 0);

                // Is copying allowed for this specific installment card?
                let isCopyAllowed = false;
                if (!isPaid) {
                  if (overdueInsts.length > 0) {
                    // Overdue exists! Only the single most overdue can be copied.
                    isCopyAllowed = inst.id === mostOverdue?.id;
                  } else {
                    // No overdue. Only the single next upcoming unpaid can be copied.
                    isCopyAllowed = inst.id === currentUnpaid?.id;
                  }
                }

                return (
                  <div 
                    key={inst.id || index}
                    className={`p-4 rounded-[20px] border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isPaid 
                        ? 'bg-emerald-950/5 border-emerald-900/10 opacity-70' 
                        : isOverdue
                          ? 'bg-red-500/5 border-red-500/15 shadow-[0_0_12px_rgba(239,68,68,0.03)] ring-1 ring-red-500/5'
                          : isCurrent
                            ? 'bg-orange-500/5 border-orange-500/25 ring-1 ring-orange-500/10 shadow-[0_0_15px_rgba(249,115,22,0.04)] animate-in fade-in'
                            : 'bg-zinc-950/40 border-zinc-900 opacity-60'
                    }`}
                  >
                    
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-xl font-mono font-black text-xs flex items-center justify-center border ${
                        isPaid 
                          ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/30'
                          : isOverdue
                            ? 'bg-red-950 text-red-400 border-red-900/30 animate-pulse'
                            : isCurrent
                              ? 'bg-orange-950 text-orange-450 border-orange-900/30 font-black'
                              : 'bg-zinc-900 text-zinc-550 border-zinc-850'
                      }`}>
                        #{inst.number}
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-white text-xs">Parcela #{inst.number}</span>
                          {isPaid && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 tracking-wider">
                              RECEBIDA
                            </span>
                          )}
                          {isOverdue && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black bg-red-550/20 border border-red-550/35 text-red-400 tracking-wider">
                              VENCIDA / EM ATRASO
                            </span>
                          )}
                          {isCurrent && !isOverdue && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-black bg-orange-500 text-black tracking-widest animate-pulse">
                              ATUAL / COPIAR CHAVE
                            </span>
                          )}
                          {isFuture && (
                            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-semibold bg-zinc-900 text-zinc-500 border border-zinc-800">
                              AGUARDANDO
                            </span>
                          )}
                        </div>

                        <p className="text-[10px] text-zinc-400 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-500" />
                          Vencimento: <strong className="text-zinc-200">{formatDateStr(inst.dueDate)}</strong>
                        </p>

                        {inst.qrCodeImage && !isPaid && (
                          <div className="mt-3 p-2 bg-white rounded-2xl inline-block border border-zinc-200 shadow-[0_4px_16px_rgba(0,0,0,0.1)]">
                            <img 
                              src={inst.qrCodeImage} 
                              alt="QR Code" 
                              className="w-28 h-28 object-contain rounded-md mx-auto"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[8px] text-zinc-500 font-mono text-center block mt-1 font-bold">Escaneie o QR Code para pagar</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-900/55">
                      <div className="text-left sm:text-right font-mono">
                        <span className="text-[9px] text-zinc-550 block font-sans">Valor da parcela</span>
                        <span className="text-[13px] font-extrabold text-white">
                          {Number(inst.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                        </span>
                      </div>

                      {isPaid ? (
                        <div className="h-8 px-3 rounded-lg border border-emerald-500/10 bg-emerald-950/20 text-emerald-400 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                          ✓ Pago
                        </div>
                      ) : isCopyAllowed ? (
                        <button
                          type="button"
                          onClick={() => handleCopyPix(inst)}
                          className="h-8.5 px-3.5 bg-gradient-to-r from-orange-555 to-orange-500 hover:from-orange-500 hover:to-orange-400 text-black font-mono font-black text-[10px] uppercase tracking-wider rounded-lg shadow-md hover:shadow-orange-500/10 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          {copiedId === inst.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 stroke-[3px]" /> Copiado
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 stroke-[2.5px]" /> Copiar PIX
                            </>
                          )}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleCopyPix(inst)}
                          className="h-8.5 px-3 bg-zinc-900 border border-zinc-800 text-zinc-500 hover:text-red-400 text-[9px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                          title="Pagamento bloqueado. Regularize sua parcela vencida mais antiga primeiro!"
                        >
                          <Lock className="w-3 h-3" /> Bloqueado
                        </button>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
