import React, { useState } from "react";
import { 
  Share2, 
  Gift, 
  Sparkles, 
  UserCheck, 
  Award,
  Clock,
  CheckCircle2,
  Phone,
  Fuel,
  UserPlus,
  ArrowRight,
  User,
  Check,
  AlertTriangle,
  Flame,
  Search,
  MessageSquare
} from "lucide-react";
import { Referral, UserAccount, Motorcycle } from "../types";

interface ReferralsTrackerProps {
  referrals: Referral[];
  onUpdateReferrals: (referrals: Referral[]) => void;
  user: UserAccount;
  motorcycles: Motorcycle[];
  users: UserAccount[];
}

export default function ReferralsTracker({
  referrals = [],
  onUpdateReferrals,
  user,
  motorcycles = [],
  users = []
}: ReferralsTrackerProps) {
  
  // Renter Form state
  const [referredName, setReferredName] = useState("");
  const [referredCpf, setReferredCpf] = useState("");
  const [referredPhone, setReferredPhone] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Search/Filter state for Manager role
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Todos" | "Pendente" | "Efetivada" | "Prêmio Entregue">("Todos");

  // Format Helpers
  const formatCPF = (val: string) => {
    const digits = val.replace(/\D/g, "");
    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
  };

  const formatPhone = (val: string) => {
    const digits = val.replace(/\D/g, "");
    if (digits.length <= 2) return digits;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  };

  // Check if a client (by CPF) has a registered account and is linked to a motorcycle
  const checkRentalStatus = (cpf: string) => {
    const cleanCpfRef = cpf.replace(/\D/g, "");
    if (!cleanCpfRef) return { registered: false, renting: false, plate: "", model: "" };

    // Search and compare clean CPFs
    const matchedUser = users.find(u => u.cpf && u.cpf.replace(/\D/g, "") === cleanCpfRef);
    const matchedBike = motorcycles.find(m => m.reservedByCpf && m.reservedByCpf.replace(/\D/g, "") === cleanCpfRef);

    return {
      registered: !!matchedUser,
      renting: !!matchedBike,
      plate: matchedBike?.plate || "",
      model: matchedBike ? `${matchedBike.brand} ${matchedBike.model}` : ""
    };
  };

  // Submit new referral by locatário
  const handleSubmitReferral = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanCpf = referredCpf.replace(/\D/g, "");
    if (cleanCpf.length !== 11) {
      setErrorMsg("O CPF fornecido precisa ter exatamente 11 dígitos.");
      return;
    }

    const cleanPhone = referredPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMsg("O número de WhatsApp fornecido é inválido.");
      return;
    }

    // Check if CPF belongs to the referrer themselves
    const referrerCleanCpf = user.cpf.replace(/\D/g, "");
    if (cleanCpf === referrerCleanCpf) {
      setErrorMsg("Não é possível indicar a si próprio.");
      return;
    }

    // Check if this CPF has already been indicated
    const alreadyIndicated = referrals.some(r => r.referredCpf.replace(/\D/g, "") === cleanCpf);
    if (alreadyIndicated) {
      setErrorMsg("Este CPF já foi indicado no sistema.");
      return;
    }

    const newReferral: Referral = {
      id: "ref_" + Date.now(),
      referrerCpf: user.cpf,
      referrerName: user.name,
      referredName: referredName.trim(),
      referredCpf: formatCPF(cleanCpf),
      referredPhone: formatPhone(cleanPhone),
      status: "Pendente",
      date: new Date().toISOString().split("T")[0]
    };

    const nextReferrals = [newReferral, ...referrals];
    onUpdateReferrals(nextReferrals);

    setReferredName("");
    setReferredCpf("");
    setReferredPhone("");
    setSuccessMsg("🎉 Indicação registrada com sucesso! Acompanhe o progresso nesta tela.");
  };

  // Update referral status by Manager
  const handleUpdateStatus = (refId: string, newStatus: "Pendente" | "Efetivada" | "Prêmio Entregue") => {
    const updated = referrals.map(r => r.id === refId ? { ...r, status: newStatus } : r);
    onUpdateReferrals(updated);
  };

  // Filter and enrich referrals
  const enrichedReferrals = referrals.map(ref => {
    const statusInfo = checkRentalStatus(ref.referredCpf);
    
    // Auto-escalate status in visual display if the criteria is met (renting) but status is still Pending
    let displayStatus = ref.status;
    if (ref.status === "Pendente" && statusInfo.renting) {
      displayStatus = "Efetivada";
    }

    return {
      ...ref,
      displayStatus,
      ...statusInfo
    };
  });

  // Filter referrals based on manager selection
  const filteredReferralsList = enrichedReferrals.filter(ref => {
    // Search query match
    const searchClean = searchTerm.toLowerCase();
    const matchesSearch = 
      ref.referredName.toLowerCase().includes(searchClean) ||
      ref.referredCpf.includes(searchClean) ||
      ref.referrerName.toLowerCase().includes(searchClean) ||
      ref.referrerCpf.includes(searchClean);

    if (!matchesSearch) return false;

    // Status Filter match
    if (statusFilter === "Todos") return true;
    return ref.displayStatus === statusFilter;
  });

  // Count items for statistics cards
  const referralsCount = enrichedReferrals.length;
  const pendingCount = enrichedReferrals.filter(r => r.displayStatus === "Pendente").length;
  const convertedCount = enrichedReferrals.filter(r => r.displayStatus === "Efetivada" || r.displayStatus === "Prêmio Entregue").length;
  const pendingRewardCount = enrichedReferrals.filter(r => r.displayStatus === "Efetivada").length;

  const userRole = user.role;

  // Render RENTER View (Locatário)
  if (userRole === "locatario") {
    // Filter referrals made by this user
    const rCleanCpf = user.cpf.replace(/\D/g, "");
    const myReferrals = enrichedReferrals.filter(ref => ref.referrerCpf.replace(/\D/g, "") === rCleanCpf);

    return (
      <div className="space-y-6">
        {/* Banner with visual styling */}
        <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl relative overflow-hidden group">
          <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none transform translate-x-4 -translate-y-4">
            <Gift className="w-64 h-64 text-orange-500" />
          </div>
          <div className="space-y-1 relative z-10">
            <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">PROGRAMA MOTOAMIGO MMOTOS</span>
            <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
              Indicação <span className="text-orange-500">Premiada</span>
            </h1>
            <p className="text-xs text-zinc-400">
              Indique novos locatários para a frota MMotos e ganhe prêmios exclusivos combustível direto na sua moto!
            </p>
          </div>
        </div>

        {/* 10 Litros Fuel Alert Hero Box */}
        <div className="bg-gradient-to-r from-orange-500/10 via-zinc-950 to-zinc-950 border border-orange-500/20 rounded-2xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-lg">
          <div className="absolute -left-12 -bottom-12 opacity-5 pointer-events-none">
            <Fuel className="w-48 h-48 text-orange-500" />
          </div>

          <div className="flex items-start gap-4 z-10 max-w-2xl">
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
              <Fuel className="w-6 h-6 text-orange-500 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                INDIQUE UM AMIGO E GANHE <span className="text-orange-500">10 LITROS DE COMBUSTÍVEL</span>!
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Cada novo locatário que fechar o aluguel utilizando o seu CPF como padrinho garante a você <strong className="text-orange-400">10 litros de combustível</strong> direto no tanque, ou o valor aproximado descontado no abatimento semanal do seu boleto!
              </p>
              <div className="flex items-center gap-1.5 pt-1.5">
                <span className="bg-orange-500/10 border border-orange-500/20 text-[9px] font-mono font-bold text-orange-400 uppercase px-2 py-0.5 rounded-md">
                  Obs: Válido apenas se efetivada a locação.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Referral Submission Form (Left Side) */}
          <div className="lg:col-span-5 bg-zinc-950 border border-zinc-900 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-900 pb-3">
              <UserPlus className="w-4 h-4 text-orange-500 animate-pulse" />
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                NOVA INDICAÇÃO
              </h3>
            </div>

            <form onSubmit={handleSubmitReferral} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] text-zinc-500 font-bold uppercase block">Nome do Futuro Cliente</label>
                <input
                  type="text"
                  required
                  value={referredName}
                  onChange={(e) => setReferredName(e.target.value)}
                  placeholder="Nome completo do indicado"
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-850 text-white rounded-xl px-3 text-xs outline-none focus:border-orange-500 transition-all font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">CPF do Indicado</label>
                  <input
                    type="text"
                    required
                    maxLength={14}
                    value={referredCpf}
                    onChange={(e) => setReferredCpf(formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 text-white rounded-xl px-3 text-xs outline-none focus:border-orange-500 transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-500 font-bold uppercase block">WhatsApp do Indicado</label>
                  <input
                    type="text"
                    required
                    maxLength={15}
                    value={referredPhone}
                    onChange={(e) => setReferredPhone(formatPhone(e.target.value))}
                    placeholder="(00) 00000-0000"
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 text-white rounded-xl px-3 text-xs outline-none focus:border-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2 text-[11px] text-red-400">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex items-start gap-2 text-[11px] text-emerald-400 font-medium">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{successMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full h-11 bg-orange-500 text-black font-extrabold text-xs rounded-xl tracking-wider select-none cursor-pointer hover:bg-orange-450 transition-all uppercase flex items-center justify-center gap-2 group shadow-md shadow-orange-500/15"
              >
                <span>Enviar Indicação</span>
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" />
              </button>
            </form>
          </div>

          {/* My referrals Progress (Right Side) */}
          <div className="lg:col-span-17 bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-sm flex flex-col min-h-[360px]">
            <div className="p-4 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-zinc-400 tracking-wider">
                MINHAS INDICAÇÕES REGISTRADAS
              </h3>
              <span className="text-[10px] text-orange-500 font-mono font-bold">
                {myReferrals.length} {myReferrals.length === 1 ? 'amigo indicado' : 'amigos indicados'}
              </span>
            </div>

            {myReferrals.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-500 space-y-2">
                <Gift className="w-10 h-10 text-zinc-750 stroke-1" />
                <h4 className="text-xs font-bold text-zinc-400">Nenhuma indicação cadastrada ainda</h4>
                <p className="text-[11px] text-zinc-500 max-w-xs leading-relaxed">
                  Insira o CPF e CPF do seu amigo ao lado para iniciar e registrar no painel da MMotos.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-900 overflow-visible max-h-[460px] overflow-y-auto [scrollbar-width:thin]">
                {myReferrals.map((r) => {
                  return (
                    <div key={r.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-900/10 transition-all">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-xs font-bold text-white">{r.referredName}</strong>
                          <span className="text-[9px] font-mono text-zinc-500">Indicado em {r.date}</span>
                        </div>
                        <div className="flex items-center gap-x-4 gap-y-1 flex-wrap text-[10px] text-zinc-400 font-mono">
                          <span>CPF: {r.referredCpf}</span>
                          <span>WhatsApp: {r.referredPhone}</span>
                        </div>
                        
                        {r.renting && (
                          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/5 border border-emerald-500/10 text-[9px] text-emerald-400 font-mono font-semibold w-max mt-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                            <span>Locação Realizada com Sucesso! Moto {r.plate} ({r.model})</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center sm:text-right shrink-0">
                        {r.displayStatus === "Pendente" && (
                          <div className="flex items-center gap-1.5 bg-zinc-900 px-3 py-1.5 rounded-xl border border-zinc-850">
                            <Clock className="w-3.5 h-3.5 text-orange-450 animate-pulse" />
                            <span className="text-[10px] font-mono font-bold text-orange-400 uppercase">Aguardando Locação</span>
                          </div>
                        )}

                        {r.displayStatus === "Efetivada" && (
                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-1.5 bg-[#00E5FF]/10 px-3 py-1.5 rounded-xl border border-[#00E5FF]/20">
                              <Sparkles className="w-3.5 h-3.5 text-[#00E5FF] animate-bounce" />
                              <span className="text-[10px] font-mono font-bold text-[#00E5FF] uppercase">Efetivada! Aguarde Entrega</span>
                            </div>
                            <span className="text-[9px] font-mono text-[#00E5FF]/80 max-w-xs block leading-tight">Ganhou 10 Litros de Combustível!</span>
                          </div>
                        )}

                        {r.displayStatus === "Prêmio Entregue" && (
                          <div className="flex flex-col items-end gap-1">
                            <div className="flex items-center gap-1.5 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Prêmio Entregue!</span>
                            </div>
                            <span className="text-[9px] font-mono text-zinc-500">Agradecemos a sua parceria!</span>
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
    );
  }

  // Render MANAGER View (Gestor)
  // Check for newly active contracts that haven't had prizes claimed
  const pendingRewardReferrals = enrichedReferrals.filter(ref => ref.displayStatus === "Efetivada");

  return (
    <div className="space-y-6">
      {/* Banner */}
      <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 opacity-[0.03] pointer-events-none transform translate-x-4 -translate-y-4">
          <Share2 className="w-64 h-64 text-orange-500" />
        </div>
        <div className="space-y-1 relative z-10">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">PAINEL DE CONTROLADORES MMOTOS</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
             Indicação Premiada <span className="text-orange-500">Frota</span>
          </h1>
          <p className="text-xs text-zinc-400">
             Controle indicações de amigos registradas pelos locatários ativos e coordene a liberação e contatos de prêmios (10 listros de combustível).
          </p>
        </div>
      </div>

      {/* Referral Action Alert Banner if any referral is newly eligible (contract active but state is Pending / Efetivada) */}
      {pendingRewardReferrals.length > 0 && (
        <div className="bg-gradient-to-r from-orange-500/10 via-zinc-950 to-zinc-950 border border-orange-500/20 rounded-2xl p-5 relative overflow-hidden shadow-lg space-y-3.5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-orange-500 animate-bounce" />
            </div>
            <div className="space-y-0.5">
              <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                PRÊMIO PRONTO PARA LIBERAÇÃO! ({pendingRewardReferrals.length})
              </h3>
              <p className="text-xs text-zinc-300">
                Os seguintes novos motoristas indicados já realizaram o cadastro e estão vinculados a uma motocicleta. Entre em contato com o padrinho para entregar os 10 litros de combustível ou abater no boleto semanal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
            {pendingRewardReferrals.map((r) => {
              const padrinho = users.find(u => u.cpf.replace(/\D/g, "") === r.referrerCpf.replace(/\D/g, ""));
              return (
                <div key={r.id} className="bg-zinc-950/70 border border-zinc-900 rounded-xl p-3 flex flex-col justify-between gap-3">
                  <div className="space-y-1 text-xs">
                    <p className="text-zinc-400 font-mono text-[10px]">
                      Padrinho: <strong className="text-white font-sans text-xs">{r.referrerName}</strong> (CPF: {r.referrerCpf})
                    </p>
                    <div className="border-t border-zinc-900/50 my-1 pt-1"></div>
                    <p className="font-semibold text-orange-450">
                      Amigo: {r.referredName} (CPF: {r.referredCpf})
                    </p>
                    <p className="text-[10px] text-zinc-500 font-mono">
                      Moto Vinculada: {r.model} (Placa: <strong className="text-[#00E5FF] font-mono">{r.plate}</strong>)
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1 border-t border-zinc-900/40">
                    <button
                      onClick={() => {
                        const win = window.open(`https://wa.me/55${r.referredPhone.replace(/\D/g, "")}`, '_blank');
                        if (win) win.focus();
                      }}
                      className="px-2.5 py-1.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 border border-zinc-850 rounded-lg text-[9px] font-mono font-extrabold uppercase tracking-widest flex items-center gap-1 pointer-events-auto cursor-pointer"
                    >
                      <Phone className="w-3 h-3 text-emerald-400" /> WhatsApp Padrinho
                    </button>
                    
                    <button
                      onClick={() => handleUpdateStatus(r.id, "Prêmio Entregue")}
                      className="px-2.5 py-1.5 bg-orange-500 hover:bg-orange-450 text-black rounded-lg text-[9px] font-mono font-extrabold uppercase tracking-widest flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" /> Registrar Entrega de Prêmio
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Summary Scoreboxes */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-zinc-950 border border-zinc-900/60 p-4 rounded-xl space-y-1.5">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Total Indicações</span>
          <span className="text-lg font-extrabold text-white font-mono block">{referralsCount}</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900/60 p-4 rounded-xl space-y-1.5">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Aguardando Locação</span>
          <span className="text-lg font-extrabold text-orange-400 font-mono block">{pendingCount}</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900/60 p-4 rounded-xl space-y-1.5">
          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">Aptos a Receber</span>
          <span className="text-lg font-extrabold text-[#00E5FF] font-mono block">{pendingRewardCount}</span>
        </div>

        <div className="bg-zinc-950 border border-zinc-900/80 p-4 rounded-xl space-y-1.5">
          <span className="text-[9px] font-mono text-emerald-500 uppercase tracking-widest block font-bold">Prêmios Entregues</span>
          <span className="text-lg font-extrabold text-emerald-400 font-mono block">
             {enrichedReferrals.filter(r => r.displayStatus === "Prêmio Entregue").length}
          </span>
        </div>
      </div>

      {/* Filter Toolbar (Manager) */}
      <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-900 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-650" />
          <input 
            type="text" 
            placeholder="Buscar por nome, CPF do padrinho ou indicado..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full h-10 bg-zinc-900/60 border border-zinc-850 text-white rounded-xl pl-9 pr-4 text-xs outline-none focus:border-orange-500 transition-all font-medium"
          />
        </div>

        {/* Status Pills */}
        <div className="flex gap-1 overflow-x-auto pb-1 md:pb-0 [scrollbar-width:none]">
          {(["Todos", "Pendente", "Efetivada", "Prêmio Entregue"] as const).map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`h-8 px-3 rounded-lg text-[10px] font-mono font-bold uppercase border transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? "bg-orange-500 text-black border-orange-500 font-extrabold"
                  : "bg-zinc-950 text-zinc-400 border-zinc-850 hover:text-white"
              }`}
            >
              {st === "Todos" ? "Todos" : st === "Pendente" ? "Aguardando" : st === "Efetivada" ? "Efetivados" : "Entregues"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Referrals List (Manager) */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-md">
        <div className="p-4 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
          <h4 className="text-xs font-mono text-zinc-400 tracking-wider font-bold">CONTROLE GERAL DE INDICAÇÕES</h4>
          <span className="text-[10px] text-orange-500 font-mono font-bold">FROTA MMOTOS</span>
        </div>

        {filteredReferralsList.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 space-y-2">
            <Share2 className="w-10 h-10 text-zinc-750 mx-auto stroke-1" />
            <h4 className="text-xs font-bold text-zinc-400">Nenhum registro de indicação encontrado</h4>
            <p className="text-[11px] text-zinc-500 max-w-sm mx-auto leading-relaxed">
              Mude os filtros de status acima ou digite outra expressão de busca para visualizar as indicações.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-900 text-[9px] font-mono text-zinc-500 uppercase tracking-widest bg-zinc-900/10">
                  <th className="p-4 font-bold">Quem Indicou (Padrinho)</th>
                  <th className="p-4 font-bold">Cliente Indicado (Amigo)</th>
                  <th className="p-4 font-bold text-center">Status no Sistema</th>
                  <th className="p-4 font-bold text-center">Data</th>
                  <th className="p-4 font-bold text-center">Prêmio (10L Fuel)</th>
                  <th className="p-4 font-bold text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 text-xs text-zinc-300">
                {filteredReferralsList.map((r) => {
                  return (
                    <tr key={r.id} className="hover:bg-zinc-900/10 transition-all">
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-white block">{r.referrerName}</span>
                          <span className="text-[9px] text-zinc-550 font-mono block">CPF: {r.referrerCpf}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="space-y-0.5">
                          <span className="font-bold text-zinc-200 block">{r.referredName}</span>
                          <span className="text-[9px] text-zinc-500 font-mono block">CPF: {r.referredCpf} | Tel: {r.referredPhone}</span>
                        </div>
                      </td>
                      <td className="p-4 text-center">
                        {r.renting ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-[10px] text-emerald-400 font-bold border border-emerald-500/25">
                            <span>Locação Efetuada ({r.plate})</span>
                          </div>
                        ) : r.registered ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#00E5FF]/15 text-[10px] text-[#00E5FF] font-bold border border-[#00E5FF]/25">
                            <span>Cadastrado (Aguardando Moto)</span>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-zinc-900 text-[10px] text-zinc-500 font-bold border border-zinc-850">
                            <span>Não Iniciado</span>
                          </div>
                        )}
                      </td>
                      <td className="p-4 text-center font-mono text-zinc-500">{r.date}</td>
                      <td className="p-4 text-center">
                        {r.displayStatus === "Pendente" && (
                          <span className="inline-flex px-2 py-0.5 rounded bg-zinc-900 text-[9px] font-mono text-zinc-500 uppercase font-medium">
                            Aguardando
                          </span>
                        )}
                        {r.displayStatus === "Efetivada" && (
                          <span className="inline-flex px-2 py-0.5 rounded bg-[#00E5FF]/10 text-[9px] font-mono text-[#00E5FF] uppercase font-bold border border-[#00E5FF]/25 animate-pulse">
                            Pendente de Pagamento
                          </span>
                        )}
                        {r.displayStatus === "Prêmio Entregue" && (
                          <span className="inline-flex px-2 py-0.5 rounded bg-emerald-500/10 text-[9px] font-mono text-emerald-400 uppercase font-bold border border-emerald-500/25">
                            Prêmio Pago
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-1.5">
                          {r.displayStatus === "Efetivada" && (
                            <button
                              onClick={() => handleUpdateStatus(r.id, "Prêmio Entregue")}
                              className="px-2.5 py-1.5 bg-orange-500 hover:bg-orange-450 text-black font-extrabold text-[9px] rounded-lg uppercase font-mono tracking-widest cursor-pointer select-none"
                              title="Confirmar que o padrinho já recebeu o seu prêmio (10 litros de gasolina ou desconto correspondente)"
                            >
                              Pagar Prêmio
                            </button>
                          )}
                          
                          {/* Toggle status manually if desired */}
                          <button
                            onClick={() => {
                              const action = r.displayStatus === "Prêmio Entregue" ? "Pendente" : "Prêmio Entregue";
                              handleUpdateStatus(r.id, action);
                            }}
                            className="px-2 py-1 bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white rounded-lg text-[10px] font-mono font-medium cursor-pointer"
                          >
                            {r.displayStatus === "Prêmio Entregue" ? "Desfazer Pagamento" : "Marcar Pago"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
