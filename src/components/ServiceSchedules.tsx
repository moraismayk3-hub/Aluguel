import React, { useState, useMemo } from "react";
import { 
  Wrench, 
  Plus, 
  Search, 
  Calendar, 
  User, 
  DollarSign, 
  Bike, 
  Clock, 
  Activity, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  AlertTriangle,
  FileText,
  Settings,
  ShieldCheck,
  ClipboardList,
  X
} from "lucide-react";
import { ServiceSchedule, Part, Motorcycle } from "../types";

interface ServiceSchedulesProps {
  services: ServiceSchedule[];
  inventory: Part[];
  onSaveState: (services: ServiceSchedule[], inventory?: Part[]) => void;
  user?: { name: string; cpf: string; role: 'gestor' | 'locatario'; phone?: string } | null;
  motorcycles?: Motorcycle[];
}

export default function ServiceSchedules({ 
  services = [], 
  inventory = [], 
  onSaveState, 
  user, 
  motorcycles = [] 
}: ServiceSchedulesProps) {
  const isLocatario = user?.role === 'locatario';
  const isGestor = user?.role === 'gestor';

  // Find all tenant's linked motorcycles under active contract matching CPF
  const myBikes = useMemo(() => {
    if (!user || user.role !== 'locatario') return [];
    const normalizedCpf = user.cpf.replace(/\D/g, "");
    return motorcycles.filter(m => {
      const reservedCpf = m.reservedByCpf?.replace(/\D/g, "");
      return reservedCpf && reservedCpf === normalizedCpf && m.contractStatus === "Ativo";
    });
  }, [user, motorcycles]);

  // Keep myBike as reference to first bike for backwards compatibility
  const myBike = myBikes[0] || null;

  // Expand motorcycle cards accordion
  const [expandedBikeId, setExpandedBikeId] = useState<string | null>(null);
  
  // Search state (by model, brand, or plate)
  const [searchQuery, setSearchQuery] = useState("");

  // Modal active state
  const [showMaintModal, setShowMaintModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // New Maintenance Form inputs
  const [maintBikeId, setMaintBikeId] = useState("");
  const [maintType, setMaintType] = useState("Troca de Óleo");
  const [maintDesc, setMaintDesc] = useState("");
  const [maintDate, setMaintDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [maintKm, setMaintKm] = useState("");
  const [maintCost, setMaintCost] = useState("");

  // Preset the form when opening
  const handleOpenNewMaintenance = (bikeId?: string) => {
    setErrorMsg("");
    setSuccessMsg("");
    setMaintDesc("");
    setMaintDate(new Date().toISOString().split("T")[0]);
    setMaintKm("");
    setMaintCost("");
    setMaintType("Troca de Óleo");

    if (isLocatario) {
      if (myBikes.length === 0) {
        setErrorMsg("Atenção: Você não possui nenhuma motocicleta em contrato ativo no momento.");
        setMaintBikeId("");
      } else {
        const isOneOfMine = bikeId && myBikes.some(b => b.id === bikeId);
        setMaintBikeId(isOneOfMine ? bikeId : myBikes[0].id);
      }
    } else if (bikeId) {
      setMaintBikeId(bikeId);
    } else if (motorcycles.length > 0) {
      setMaintBikeId(motorcycles[0].id);
    } else {
      setMaintBikeId("");
    }
    setShowMaintModal(true);
  };

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const targetBikeId = maintBikeId;
    
    if (isLocatario) {
      const isMine = myBikes.some(b => b.id === targetBikeId);
      if (!isMine) {
        setErrorMsg("Erro: Você só pode registrar manutenções para as suas próprias motocicletas vinculadas.");
        return;
      }
    }

    const bike = motorcycles.find(m => m.id === targetBikeId);

    if (!bike) {
      setErrorMsg("Selecione uma motocicleta válida.");
      return;
    }

    if (!maintType) {
      setErrorMsg("Informe o tipo de manutenção realizada.");
      return;
    }

    const kmNum = parseInt(maintKm) || 0;
    const costNum = parseFloat(maintCost.replace(',', '.')) || 0;

    if (costNum < 0) {
      setErrorMsg("O custo da manutenção não pode ser menor do que zero.");
      return;
    }

    // Build the ServiceSchedule representing this completed maintenance entry 
    const isOwnerLocatario = isLocatario;
    const newMaint: ServiceSchedule = {
      id: `maint-${Date.now()}`,
      clientName: isOwnerLocatario ? (user?.name || "Locatário") : (bike.reservedByName || "Manutenção Interna Gestor"),
      clientPhone: isOwnerLocatario ? (user?.phone || "") : (bike.reservedByPhone || ""),
      bikeModel: `${bike.brand} ${bike.model}`,
      bikePlate: bike.plate || "SEM PLACA",
      description: maintDesc || `Manutenção de rotina: ${maintType}`,
      checklist: [],
      partsValue: 0,
      laborValue: costNum,
      totalValue: costNum, // total cost
      status: "Concluido", // immediately logged as completed
      date: maintDate,
      notes: isOwnerLocatario ? "Lançado no portal pelo Locatário" : "Lançado no painel pelo Gestor",
      partsUsed: [],
      maintenanceType: maintType,
      km: kmNum || bike.km,
      createdByRole: isOwnerLocatario ? 'locatario' : 'gestor',
      bikeId: bike.id
    };

    const updatedServices = [newMaint, ...services];
    onSaveState(updatedServices);

    setSuccessMsg("Manutenção registrada com sucesso na base de dados!");
    
    // Auto collapse modal
    setTimeout(() => {
      setShowMaintModal(false);
      setErrorMsg("");
      setSuccessMsg("");
      // Automatically expand this bike card history to view the new entry
      setExpandedBikeId(bike.id);
    }, 1500);
  };

  // Filter motorcycles list based on search bar
  const filteredBikes = useMemo(() => {
    const baseList = isGestor ? motorcycles : myBikes;
    return baseList.filter(bike => {
      const query = searchQuery.toLowerCase();
      // Gestor sees all. Locatario sees matches and their linked bike.
      const matchesSearch = 
        bike.model.toLowerCase().includes(query) ||
        bike.brand.toLowerCase().includes(query) ||
        (bike.plate && bike.plate.toLowerCase().includes(query));
      return matchesSearch;
    });
  }, [motorcycles, myBikes, searchQuery, isGestor]);

  // Group services by bikeId for fast rendering inside catalog cards
  const maintenanceListsByBike = useMemo(() => {
    const map: Record<string, ServiceSchedule[]> = {};
    services.forEach(srv => {
      if (srv.bikeId) {
        if (!map[srv.bikeId]) map[srv.bikeId] = [];
        map[srv.bikeId].push(srv);
      } else if (srv.bikePlate) {
        // Fallback match on plate
        const matchedBike = motorcycles.find(m => m.plate && m.plate.toLowerCase() === srv.bikePlate.toLowerCase());
        if (matchedBike) {
          if (!map[matchedBike.id]) map[matchedBike.id] = [];
          map[matchedBike.id].push(srv);
        }
      }
    });
    return map;
  }, [services, motorcycles]);

  const maintenanceTypesList = [
    "Troca de Óleo",
    "Pastilha de Freio",
    "Kit Relação (Corrente/Pinhão/Coroa)",
    "Pneumáticos (Dianteiro/Traseiro)",
    "Bateria e Parte Elétrica",
    "Filtros (Combustível/Óleo/Ar)",
    "Revisão Preventiva Geral",
    "Suspensão / Amortecedores",
    "Cabo (Embreagem/Acelerador)",
    "Outros Reparos"
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-orange-500" /> Histórico & Lançamentos de Manutenção
          </h2>
          <p className="text-xs text-zinc-400">
            {isLocatario 
              ? "Acompanhe as manutenções da frota em tempo real e registre reparos rápidos da sua moto."
              : "Gerenciamento completo de reparos por motocicleta, histórico por placa e faturamento de custos."}
          </p>
        </div>

        <button 
          onClick={() => handleOpenNewMaintenance()}
          className="bg-orange-500 hover:bg-orange-400 text-black px-4 py-2.5 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-1.5 self-start md:self-auto text-sm cursor-pointer select-none"
        >
          <Plus className="w-4 h-4" /> Nova Manutenção
        </button>
      </div>

      {/* Info Alert for active linked motorcycles to the locator */}
      {isLocatario && (
        <div className="p-4 bg-zinc-950 border border-zinc-900 rounded-2xl space-y-3">
          <span className="text-[9px] font-mono tracking-widest text-orange-400 font-bold block">SUA(S) MOTOCICLETA(S) ATIVA(S)</span>
          {myBikes.length > 0 ? (
            <div className="space-y-3">
              {myBikes.map(bike => (
                <div key={bike.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-2.5 bg-zinc-900/50 rounded-xl border border-zinc-900">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                    <span className="text-sm font-bold text-white font-display">{bike.brand} {bike.model}</span>
                    <span className="text-xs font-mono bg-zinc-950 text-amber-400 border border-zinc-850 px-1.5 py-0.5 rounded">
                      {bike.plate || "SEM PLACA"}
                    </span>
                  </div>
                  <button
                    onClick={() => handleOpenNewMaintenance(bike.id)}
                    className="py-2 px-3.5 bg-zinc-950 hover:bg-zinc-900 text-orange-400 hover:text-orange-300 font-mono font-bold text-[11px] uppercase rounded-xl border border-orange-800 transition-all cursor-pointer"
                  >
                    🛠 Lançar Manutenção
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Nenhuma motocicleta vinculada ao seu CPF no momento.</p>
          )}
        </div>
      )}

      {/* Filter and stats segment */}
      <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800 flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Pesquisar por modelo, marca ou placa de moto..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-orange-500 rounded-lg pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 outline-none transition-all"
          />
        </div>

        <span className="text-[11px] font-mono text-zinc-500">
          Mostrando <strong className="text-white">{filteredBikes.length}</strong> de {motorcycles.length} motocicletas cadastradas 
        </span>
      </div>

      {/* Grid of registered motorcycles as Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredBikes.length === 0 ? (
          <div className="col-span-full bg-zinc-900/10 border border-zinc-850 rounded-2xl p-12 text-center text-zinc-500 font-light text-xs">
            Nenhuma motocicleta localizada para o filtro de pesquisa informado.
          </div>
        ) : (
          filteredBikes.map(bike => {
            const isMyBikeCard = myBike?.id === bike.id;
            const bikeMaintHistory = maintenanceListsByBike[bike.id] || [];
            const isExpanded = expandedBikeId === bike.id;

            return (
              <div 
                key={bike.id}
                className={`bg-zinc-950 rounded-2xl border transition-all ${
                  isMyBikeCard 
                    ? 'border-orange-500/30 ring-1 ring-orange-500/10' 
                    : 'border-zinc-900 hover:border-zinc-800'
                }`}
              >
                {/* Card Header information */}
                <div 
                  onClick={() => setExpandedBikeId(isExpanded ? null : bike.id)}
                  className="p-5 flex items-start gap-4 cursor-pointer select-none"
                >
                  <div className="p-3 bg-zinc-900 border border-zinc-800/80 rounded-xl text-orange-500">
                    <Bike className="w-5 h-5" />
                  </div>

                  <div className="flex-1 space-y-1.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-display font-black text-white text-sm tracking-tight truncate">
                        {bike.brand} {bike.model}
                      </h3>
                      {isMyBikeCard && (
                        <span className="text-[8px] font-mono font-bold tracking-widest text-[#f97316] uppercase bg-orange-500/10 px-1.5 py-0.5 rounded border border-orange-500/20">
                          Sua Moto
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-zinc-400">
                      <span>Placa: <strong className="text-amber-400">{bike.plate || "SEM PLACA"}</strong></span>
                      <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                      <span>Ano: <strong>{bike.year}</strong></span>
                      <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                      <span>KM: <strong>{bike.km?.toLocaleString('pt-BR')}</strong></span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold uppercase tracking-wider ${
                        bike.status === 'Disponível' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                        bike.status === 'Em breve' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                        bike.status === 'Reservado' ? 'bg-[#f43f5e]/10 text-red-400 border border-red-500/10' :
                        'bg-zinc-800 text-zinc-400'
                      }`}>
                        {bike.status}
                      </span>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        ({bikeMaintHistory.length} manutenções registradas)
                      </span>
                    </div>
                  </div>

                  <div className="p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-500 hover:text-zinc-300">
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </div>

                {/* Expanded Section showing maintenance list timeline */}
                {isExpanded && (
                  <div className="border-t border-zinc-900/60 p-5 bg-zinc-950/40 rounded-b-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-[10px] font-mono tracking-wider font-extrabold text-zinc-400 uppercase flex items-center gap-1.5">
                        <ClipboardList className="w-3.5 h-3.5 text-zinc-400" /> Registro de Atividades de Oficina
                      </h4>

                      {/* Launch Maintenance button specifically on this card */}
                      {(isGestor || isMyBikeCard) ? (
                        <button
                          onClick={() => handleOpenNewMaintenance(bike.id)}
                          className="text-[9px] font-mono font-bold tracking-tight text-orange-500 hover:text-orange-400 bg-transparent border-0 cursor-pointer outline-none select-none uppercase"
                        >
                          + Registrar Manutenção
                        </button>
                      ) : (
                        <span className="text-[8px] font-mono text-zinc-500" title="Apenas o Gestor ou o Locatário vinculado a esta moto podem lançar manutenções.">
                          Apenas leitura
                        </span>
                      )}
                    </div>

                    {bikeMaintHistory.length === 0 ? (
                      <div className="bg-zinc-900/10 border border-zinc-900 rounded-xl p-6 text-center text-zinc-500 text-[10.5px]">
                        Nenhum registro de manutenção adicionado a esta motocicleta.
                      </div>
                    ) : (
                      <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                        {bikeMaintHistory.map(srv => {
                          const isLocatarioRecord = srv.createdByRole === 'locatario';
                          return (
                            <div 
                              key={srv.id}
                              className="bg-zinc-900/40 border border-zinc-900 hover:border-zinc-850 p-4 rounded-xl space-y-2 text-left"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5">
                                  <span className="text-[11px] font-bold text-white block">
                                    {srv.maintenanceType || "Outros Reparos"}
                                  </span>
                                  <span className="text-[9.5px] font-mono text-zinc-500 flex items-center gap-1">
                                    <Calendar className="w-3 h-3 text-zinc-500" /> {srv.date}
                                    <span className="w-1 h-1 rounded-full bg-zinc-800"></span>
                                    KM da Moto: {srv.km ? `${srv.km.toLocaleString('pt-BR')} km` : 'Não especificado'}
                                  </span>
                                </div>

                                <div className="text-right">
                                  <span className="text-xs font-mono font-extrabold text-orange-500">
                                    {srv.totalValue ? srv.totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 0,00"}
                                  </span>
                                  <span className={`block text-[8px] font-mono font-bold text-right uppercase tracking-wider ${
                                    isLocatarioRecord ? 'text-cyan-500' : 'text-zinc-500'
                                  }`}>
                                    Registrado por: {isLocatarioRecord ? 'Locatário' : 'Gestor'}
                                  </span>
                                </div>
                              </div>

                              <p className="text-[11px] text-zinc-400 font-light leading-relaxed">
                                {srv.description}
                              </p>

                              {srv.notes && (
                                <span className="block text-[8px] font-mono font-bold text-zinc-500 bg-zinc-950/60 p-1 rounded border border-zinc-850 w-fit">
                                  Observação: {srv.notes}
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* ELEGANT DIALOG MODAL: LANÇAR NOVA MANUTENÇÃO */}
      {showMaintModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative space-y-5">
            {/* Collapse button */}
            <button
              onClick={() => setShowMaintModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-zinc-900 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[9px] font-mono text-orange-400 tracking-[0.2em] uppercase font-bold block">
                REGISTRO OPERACIONAL
              </span>
              <h3 className="text-base font-bold text-white font-display">
                Lançar Registro de Manutenção
              </h3>
              <p className="text-[11px] text-zinc-500">
                Lançamentos afetarão o fluxo de caixa de apuração em tempo real.
              </p>
            </div>

            {/* Error notifications */}
            {errorMsg && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-[10.5px] font-mono leading-relaxed">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Success notifications */}
            {successMsg && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[10.5px] font-mono leading-relaxed">
                ✓ {successMsg}
              </div>
            )}

            <form onSubmit={handleSaveMaintenance} className="space-y-4 text-left">
              {/* SELECT MOTORCYCLE (Disabled/Hidden context for locatario) */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                  Motocicleta
                </label>
                {isLocatario ? (
                  myBikes.length <= 1 ? (
                    <div className="bg-zinc-900 border border-zinc-800 p-2.5 rounded-xl text-xs text-white flex items-center justify-between">
                      <span className="font-bold">
                        {myBikes[0] ? `${myBikes[0].brand} ${myBikes[0].model}` : "Sem moto vinculada"}
                      </span>
                      <span className="text-[10px] font-mono text-amber-500 font-bold">
                        {myBikes[0]?.plate || "SEM PLACA"}
                      </span>
                    </div>
                  ) : (
                    <select
                      value={maintBikeId}
                      onChange={(e) => setMaintBikeId(e.target.value)}
                      className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none font-sans font-bold"
                    >
                      {myBikes.map(m => (
                        <option key={m.id} value={m.id}>
                          {m.brand} {m.model} ({m.plate || "Sem Placa"})
                        </option>
                      ))}
                    </select>
                  )
                ) : (
                  <select
                    value={maintBikeId}
                    onChange={(e) => setMaintBikeId(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none font-sans font-bold"
                  >
                    {motorcycles.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.brand} {m.model} ({m.plate || "Sem Placa"})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* MAINTENANCE TYPE */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                  Tipo de Manutenção
                </label>
                <select
                  value={maintType}
                  onChange={(e) => setMaintType(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-3 py-2.5 text-xs text-white outline-none font-semibold"
                >
                  {maintenanceTypesList.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              {/* ROW DATE AND KM */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                    Data KM
                  </label>
                  <input
                    type="date"
                    required
                    value={maintDate}
                    onChange={(e) => setMaintDate(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono h-10"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                    KM Atual
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="Ex: 14500"
                    value={maintKm}
                    onChange={(e) => setMaintKm(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-3 py-2 text-xs text-white outline-none font-mono h-10"
                  />
                </div>
              </div>

              {/* DESCRIPTION EXPANSION */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                  Descrição dos Serviços Realizados
                </label>
                <textarea
                  placeholder="Ex: Troca de óleo mineral Yamalube, verificação de folga da embreagem..."
                  value={maintDesc}
                  onChange={(e) => setMaintDesc(e.target.value)}
                  rows={2}
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-3 text-xs text-white outline-none leading-relaxed"
                />
              </div>

              {/* COST IN R$ */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-orange-500 font-extrabold uppercase tracking-wide block">
                  Custo Total em R$
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500 text-xs font-mono font-bold">R$</span>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 85,00"
                    value={maintCost}
                    onChange={(e) => setMaintCost(e.target.value)}
                    className="w-full h-11 bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl pl-9 pr-4 text-xs font-mono text-white outline-none"
                  />
                </div>
              </div>

              {/* Submitting button */}
              <button
                type="submit"
                disabled={isLocatario && !myBike}
                className={`w-full py-3 text-black font-extrabold text-xs rounded-xl shadow-lg cursor-pointer uppercase tracking-wider transition-all select-none ${
                  isLocatario && !myBike 
                    ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    : 'bg-orange-500 hover:bg-orange-400'
                }`}
              >
                Gravar Lançamento
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
