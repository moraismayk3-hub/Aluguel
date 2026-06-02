import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  Search, 
  MapPin, 
  DollarSign, 
  AlertTriangle, 
  Calendar, 
  User, 
  CheckCircle, 
  Clock, 
  Plus, 
  Trash2, 
  Barcode, 
  ArrowLeft, 
  AlertCircle, 
  Check, 
  Copy, 
  X,
  FileText
} from "lucide-react";
import { FineRecord, Motorcycle, UserAccount } from "../types";

interface FinesManagerProps {
  fines: FineRecord[];
  motorcycles: Motorcycle[];
  users: UserAccount[];
  currentUser: UserAccount | null;
  onSaveFines: (fines: FineRecord[]) => void;
}

export default function FinesManager({ 
  fines = [], 
  motorcycles = [], 
  users = [], 
  currentUser, 
  onSaveFines 
}: FinesManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBikeId, setSelectedBikeId] = useState<string | null>(null);
  
  // States for adding a fine
  const [showAddForm, setShowAddForm] = useState(false);
  const [fineDate, setFineDate] = useState("");
  const [fineTime, setFineTime] = useState("");
  const [fineCost, setFineCost] = useState("");
  const [fineLocation, setFineLocation] = useState("");
  const [fineInfraction, setFineInfraction] = useState("");
  const [fineDescription, setFineDescription] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // States for manager editing barcode directly
  const [editingBarcodeFineId, setEditingBarcodeFineId] = useState<string | null>(null);
  const [barcodeInput, setBarcodeInput] = useState("");

  // Copy-paste indicator
  const [copiedFineId, setCopiedFineId] = useState<string | null>(null);

  const isGestor = currentUser?.role === "gestor";
  const isLocatario = currentUser?.role === "locatario";

  // State to handle inline delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Helper to normalize strings for comparison (like CPFs)
  const normalizeCpf = (cpf?: string) => {
    if (!cpf) return "";
    return cpf.replace(/\D/g, "");
  };

  // Clean form values
  const resetForm = () => {
    setFineDate("");
    setFineTime("");
    setFineCost("");
    setFineLocation("");
    setFineInfraction("");
    setFineDescription("");
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Check if current user is locatario and get their motorcycle(s)
  const myBikes = isLocatario && currentUser 
    ? motorcycles.filter(m => normalizeCpf(m.reservedByCpf) === normalizeCpf(currentUser.cpf))
    : [];

  // Auto-select first motorcycle for locatario on load so they see fines immediately
  useEffect(() => {
    if (isLocatario && myBikes.length > 0 && !selectedBikeId) {
      setSelectedBikeId(myBikes[0].id);
    }
  }, [isLocatario, myBikes, selectedBikeId]);

  // Filter motorcycles to display cards
  const bikesToDisplay = isGestor 
    ? motorcycles.filter(m => 
        m.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (m.plate && m.plate.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (m.reservedByName && m.reservedByName.toLowerCase().includes(searchTerm.toLowerCase()))
      )
    : myBikes;

  const currentFocusedBike = motorcycles.find(m => m.id === selectedBikeId);

  // Fines related to selected/focused motorcycle
  const focusedBikeFines = fines.filter(f => {
    if (!currentFocusedBike) return false;
    const fPlate = f.bikePlate.replace(/\s/g, "").toUpperCase();
    const mPlate = currentFocusedBike.plate?.replace(/\s/g, "").toUpperCase() || "";
    return fPlate === mPlate && mPlate !== "";
  });

  // Handle adding a fine (Gestor only)
  const handleCreateFineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentFocusedBike) return;
    if (!fineDate || !fineCost || !fineInfraction || !fineLocation) {
      setErrorMsg("Por favor, preencha todos os campos obrigatórios (Data, Valor, Local e Enquadramento).");
      return;
    }

    const value = parseFloat(fineCost.replace(',', '.'));
    if (isNaN(value) || value <= 0) {
      setErrorMsg("O valor da multa deve ser um número válido maior que zero.");
      return;
    }

    const newFine: FineRecord = {
      id: `MUL-${Math.floor(10000 + Math.random() * 90000)}`,
      bikePlate: currentFocusedBike.plate?.toUpperCase().trim() || "SEM-PLACA",
      driverName: currentFocusedBike.reservedByName || "Gestão MMotos (Sem Condutor Ativo)",
      driverCpf: currentFocusedBike.reservedByCpf || "---",
      infraction: fineInfraction.trim(),
      location: fineLocation.trim(),
      date: fineDate,
      time: fineTime || undefined,
      cost: value,
      points: fineInfraction.toLowerCase().includes("leve") ? 3 : fineInfraction.toLowerCase().includes("média") ? 4 : fineInfraction.toLowerCase().includes("grave") ? 5 : 7,
      status: "Pendente",
      description: fineDescription.trim() || undefined
    };

    const updatedFines = [newFine, ...fines];
    onSaveFines(updatedFines);
    setSuccessMsg("Bela jogada! Multa cadastrada com sucesso e vinculada ao condutor responsável.");
    resetForm();
    setShowAddForm(false);
  };

  // Delete a fine (Gestor only)
  const handleDeleteFine = (fineId: string) => {
    const updated = fines.filter(f => f.id !== fineId);
    onSaveFines(updated);
  };

  // Directly mark as paid / Dar Baixa (Gestor only)
  const handleMarkAsPaid = (fineId: string) => {
    const updated = fines.map(f => {
      if (f.id === fineId) {
        return { ...f, status: "Pago" as const };
      }
      return f;
    });
    onSaveFines(updated);
  };

  // Set Barcode / Código de Barras (Gestor only)
  const handleSaveBarcode = (fineId: string) => {
    const updated = fines.map(f => {
      if (f.id === fineId) {
        return { 
          ...f, 
          barcode: barcodeInput.trim() || undefined,
          // If barcode is supplied, we can keep status as Pendente or whatever it was
        };
      }
      return f;
    });
    onSaveFines(updated);
    setEditingBarcodeFineId(null);
    setBarcodeInput("");
  };

  // Request Code of Barcode (Locatario only) - constraints: Mon-Fri 07:00 to 15:00
  const handleRequestBarcode = (fineId: string) => {
    const now = new Date();
    const currentDay = now.getDay(); // 0: Sunday, 1: Mon, ..., 6: Sat
    const currentHour = now.getHours(); // 0 to 23
    
    // Check business day (Monday to Friday: 1 to 5)
    const isBusinessDay = currentDay >= 1 && currentDay <= 5;
    // Check time (from 07:00 to 15:00, meaning 7h00 to 14h59. 15h00 is past)
    const isBusinessHours = currentHour >= 7 && currentHour < 15;

    if (!isBusinessDay || !isBusinessHours) {
      alert(
        `Horário indisponível para solicitação!\n\nAs solicitações de código de barras de multas só podem ser realizadas em dias úteis (segunda a sexta-feira), das 07:00 às 15:00.\n\nHora atual: ${now.toLocaleTimeString("pt-BR")}`
      );
      return;
    }

    const updated = fines.map(f => {
      if (f.id === fineId) {
        return { 
          ...f, 
          barcodeRequested: true,
          requestedBarcodeAt: now.toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' }) + " em " + now.toLocaleDateString("pt-BR")
        };
      }
      return f;
    });
    onSaveFines(updated);
    alert("Solicitação enviada com sucesso! O gestor irá disponibilizar o código de barras em instantes no painel.");
  };

  // Inform Payment (Locatario only)
  const handleInformPayment = (fineId: string) => {
    const updated = fines.map(f => {
      if (f.id === fineId) {
        return { ...f, status: "Aguardando Confirmação" as const };
      }
      return f;
    });
    onSaveFines(updated);
    alert("Notificação de pagamento enviada! O gestor irá conferir o valor e dará baixa no sistema.");
  };

  // Copy to clipboard helper
  const handleCopyText = (text: string, fineId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFineId(fineId);
    setTimeout(() => setCopiedFineId(null), 2000);
  };

  // Total Statistics across displayed/all fines
  const totalPendingFinesCost = fines
    .filter(f => f.status === "Pendente" || f.status === "Aguardando Confirmação")
    .reduce((acc, current) => acc + current.cost, 0);

  const totalAwaitingConfirmationCount = fines.filter(f => f.status === "Aguardando Confirmação").length;

  return (
    <div className="space-y-6">
      
      {/* Dynamic Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-extrabold uppercase tracking-widest block">GERENCIAMENTO COESIVO</span>
          <h1 className="text-xl md:text-2xl font-display font-black text-white tracking-tight flex items-center gap-2">
             <ShieldAlert className="w-6 h-6 text-orange-500" /> Painel de <span className="text-orange-500">Multas & Infrações</span>
          </h1>
          <p className="text-xs text-zinc-400">
            {isGestor 
              ? "Gerencie multas recebidas, vincule-as às motos e locatários e monitore o fluxo de cobranças." 
              : "Verifique multas vinculadas à sua moto e solicite códigos de barras para pagamentos rápidos."}
          </p>
        </div>

        {isGestor && (
          <div className="flex flex-wrap gap-3">
            <div className="bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-805 flex flex-col justify-center">
              <span className="text-[9px] font-mono text-zinc-500">SALDO PENDENTE GERAL</span>
              <span className="text-xs font-mono font-bold text-red-400">
                R$ {totalPendingFinesCost.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            {totalAwaitingConfirmationCount > 0 && (
              <div className="bg-orange-500/10 px-3 py-1.5 rounded-lg border border-orange-500/20 flex items-center gap-2 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                <span className="text-[10px] font-mono text-orange-400 font-extrabold uppercase">
                  {totalAwaitingConfirmationCount} PAGAMENTO(S) PARA AUDITAR
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {isLocatario && myBikes.length === 0 && (
        <div className="bg-zinc-950 border border-zinc-900 p-8 rounded-2xl text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 mx-auto flex items-center justify-center text-amber-500">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h4 className="text-white font-bold text-sm">Nenhuma Motocicleta Vinculada</h4>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            Não encontramos nenhum veículo ativo registrado no seu CPF ({currentUser?.cpf}) na nossa base atualmente. Se você já assinou o contrato, por favor, aguarde o vínculo operacional do gestor ou converse conosco via suporte.
          </p>
        </div>
      )}

      {/* Main Container Layout */}
      {(isGestor || (isLocatario && myBikes.length > 0)) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* LEFT PANEL: The responsive motorcycle cards */}
          <div className={`${selectedBikeId ? "lg:col-span-5" : "lg:col-span-12"} space-y-4 transition-all duration-300`}>
            
            {/* Search filter for Gestor */}
            {isGestor && (
              <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex items-center gap-3">
                <Search className="w-4 h-4 text-zinc-500 shrink-0" />
                <input 
                  type="text" 
                  placeholder="Pesquisar placa da moto, modelo ou locatário..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-transparent text-xs text-white placeholder-zinc-500 outline-none"
                />
                {searchTerm && (
                  <button onClick={() => setSearchTerm("")} className="text-zinc-500 hover:text-white">
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            <div className="text-xs font-mono text-zinc-500 pl-1 uppercase tracking-wider font-extrabold flex items-center justify-between">
              <span>{isGestor ? "Selecione uma motocicleta para auditar multas" : "Sua Motocicleta Cadastrada"}</span>
              <span>{bikesToDisplay.length} {bikesToDisplay.length === 1 ? "moto" : "motos"}</span>
            </div>

            {/* Grid display of motorcycle cards */}
            <div className={`grid grid-cols-1 ${selectedBikeId ? "grid-cols-1" : "sm:grid-cols-2 lg:grid-cols-3"} gap-4`}>
              {bikesToDisplay.map((bike) => {
                const isSelected = selectedBikeId === bike.id;
                
                // Calculate fines counts
                const bikePlateClean = (bike.plate || "").replace(/\s/g, "").toUpperCase();
                const bikeTotalFines = fines.filter(f => f.bikePlate.replace(/\s/g, "").toUpperCase() === bikePlateClean);
                const pendingCount = bikeTotalFines.filter(f => f.status === "Pendente").length;
                const paidCount = bikeTotalFines.filter(f => f.status === "Pago").length;
                const toAuditCount = bikeTotalFines.filter(f => f.status === "Aguardando Confirmação").length;

                return (
                  <div
                    key={bike.id}
                    id={`bike-card-${bike.id}`}
                    onClick={() => {
                      setSelectedBikeId(isSelected ? null : bike.id);
                      resetForm();
                      setEditingBarcodeFineId(null);
                    }}
                    className={`p-5 rounded-2xl border transition-all cursor-pointer select-none relative overflow-hidden flex flex-col justify-between h-48 ${
                      isSelected 
                        ? "bg-zinc-900 border-orange-500 ring-1 ring-orange-500/30" 
                        : "bg-zinc-950 hover:bg-zinc-900/55 border-zinc-900 hover:border-zinc-800"
                    }`}
                  >
                    {/* Background glow for selected card */}
                    {isSelected && (
                      <div className="absolute right-0 top-0 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl pointer-events-none" />
                    )}

                    {/* Card Header: Model and Plate */}
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="space-y-0.5">
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider block font-bold">{bike.brand}</span>
                          <h3 className="text-sm font-black text-white leading-tight">{bike.model}</h3>
                        </div>
                        {/* Status badge */}
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                          bike.status === 'Alugada' 
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : bike.status === 'Reservado'
                              ? "bg-sky-500/10 text-sky-400 border border-sky-500/20"
                              : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}>
                          {bike.status}
                        </span>
                      </div>

                      {/* Plate Styled precisely as Mercosul plaque */}
                      <div className="inline-flex flex-col border border-zinc-800 rounded bg-white overflow-hidden shadow-sm uppercase shrink-0 mt-1">
                        <div className="bg-blue-600 text-white font-mono text-[6px] font-bold tracking-widest px-4 py-0.5 text-center leading-none">
                          BRASIL
                        </div>
                        <div className="px-3.5 py-0.5 font-mono text-black font-extrabold text-[13px] tracking-widest text-center leading-none">
                          {bike.plate || "SEM PLACA"}
                        </div>
                      </div>
                    </div>

                    {/* Lessee relationship info */}
                    <div className="pt-2 border-t border-zinc-900 flex items-center justify-between mt-auto">
                      <div className="flex items-center gap-2 truncate pr-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 shrink-0">
                          <User className="w-3.5 h-3.5" />
                        </div>
                        <div className="truncate">
                          {bike.reservedByName ? (
                            <>
                              <span className="text-[11px] font-semibold text-zinc-200 block truncate leading-tight">
                                {bike.reservedByName}
                              </span>
                              <span className="text-[9px] text-zinc-500 font-mono tracking-tighter">
                                CPF {bike.reservedByCpf}
                              </span>
                            </>
                          ) : (
                            <span className="text-[10px] italic text-zinc-500 block">Sem locatário vinculado</span>
                          )}
                        </div>
                      </div>

                      {/* Fines mini stats badges */}
                      <div className="flex items-center gap-1 shrink-0 font-mono text-[9px] font-bold">
                        {toAuditCount > 0 && (
                          <span className="px-1 py-0.5 bg-orange-500/10 text-orange-400 border border-orange-500/20 rounded mr-0.5 animate-pulse" title="Pagamentos aguardando baixa">
                            {toAuditCount}⚡
                          </span>
                        )}
                        {pendingCount > 0 ? (
                          <span className="px-1.5 py-0.5 bg-red-500/10 text-red-500 border border-red-500/20 rounded" title="Multas pendentes">
                            {pendingCount} P
                          </span>
                        ) : bikeTotalFines.length > 0 ? (
                          <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded" title="Tudo pago">
                            ✓ OK
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 bg-zinc-900 text-zinc-600 rounded">
                            0
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* RIGHT PANEL: Selected Card Fine Records History & Inputs */}
          {selectedBikeId && currentFocusedBike && (
            <div className="lg:col-span-7 space-y-6 bg-zinc-950 p-5 md:p-6 rounded-2xl border border-zinc-900 shadow-xl animate-in slide-in-from-right duration-200">
              
              {/* Header inside selected view */}
              <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => {
                      setSelectedBikeId(null);
                      resetForm();
                      setEditingBarcodeFineId(null);
                    }}
                    className="p-1 px-2.5 rounded bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-white transition-all text-xs font-mono font-bold flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Voltar
                  </button>
                  <div className="space-y-0.5 hidden sm:block">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold leading-none">VEÍCULO SELECIONADO</span>
                    <h2 className="text-xs font-bold text-white line-clamp-1">{currentFocusedBike.model} ({currentFocusedBike.plate})</h2>
                  </div>
                </div>

                {isGestor && (
                  <button
                    onClick={() => {
                      setErrorMsg("");
                      setSuccessMsg("");
                      setShowAddForm(!showAddForm);
                    }}
                    className="px-3 py-1.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-[10px] rounded-lg cursor-pointer uppercase tracking-wider flex items-center gap-1.5"
                  >
                    {showAddForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />} 
                    {showAddForm ? "Fechar Form" : "Lançar Multa"}
                  </button>
                )}
              </div>

              {/* Add fine form slide down (Gestor only) */}
              {showAddForm && isGestor && (
                <form onSubmit={handleCreateFineSubmit} className="p-4 bg-zinc-900/40 border border-zinc-900 rounded-xl space-y-4 animate-in slide-in-from-top duration-200">
                  <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
                    <span className="text-[10px] font-mono text-orange-500 font-extrabold uppercase flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-orange-500" /> Cadastrar Autuação DETRAN
                    </span>
                    <span className="text-[9px] font-mono text-zinc-500">MOTO: {currentFocusedBike.plate}</span>
                  </div>

                  {errorMsg && <div className="text-[10px] bg-red-950/20 text-red-405 border border-red-500/10 p-2 rounded text-red-400 font-mono">⚠ {errorMsg}</div>}
                  {successMsg && <div className="text-[10px] bg-emerald-950/20 text-emerald-405 border border-emerald-500/10 p-2 rounded text-emerald-400 font-mono">✓ {successMsg}</div>}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Data da Infração</label>
                      <input 
                        type="date" 
                        required
                        value={fineDate}
                        onChange={(e) => setFineDate(e.target.value)}
                        className="w-full h-9 bg-zinc-900 border border-zinc-800 text-white rounded-lg px-2 text-xs outline-none focus:border-orange-500"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Hora da Infração</label>
                      <input 
                        type="time" 
                        placeholder="Ex: 14:30"
                        value={fineTime}
                        onChange={(e) => setFineTime(e.target.value)}
                        className="w-full h-9 bg-zinc-900 border border-zinc-800 text-white rounded-lg px-2 text-xs outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Valor Cobrado (R$)</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: 130,16"
                        value={fineCost}
                        onChange={(e) => setFineCost(e.target.value)}
                        className="w-full h-9 bg-zinc-900 border border-zinc-800 text-white rounded-lg px-2 text-xs outline-none focus:border-orange-500 font-mono"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Enquadramento / Tipo</label>
                      <input 
                        type="text" 
                        required
                        placeholder="Ex: Velocidade Média de Radar"
                        value={fineInfraction}
                        onChange={(e) => setFineInfraction(e.target.value)}
                        className="w-full h-9 bg-zinc-900 border border-zinc-800 text-white rounded-lg px-2 text-xs outline-none focus:border-orange-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Local da Infração</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: Rodovia Ayrton Senna, KM 19 Leste"
                      value={fineLocation}
                      onChange={(e) => setFineLocation(e.target.value)}
                      className="w-full h-9 bg-zinc-900 border border-zinc-800 text-white rounded-lg px-2 text-xs outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono text-zinc-400 font-bold uppercase">Descrição Adicional / Observações</label>
                    <textarea 
                      placeholder="Ex: O condutor poderá pagar com 20% de desconto até vencimento, porém deve restituir o valor cheio da empresa..."
                      value={fineDescription}
                      onChange={(e) => setFineDescription(e.target.value)}
                      rows={2}
                      className="w-full p-2 bg-zinc-900 border border-zinc-800 text-white rounded-lg text-xs outline-none focus:border-orange-500"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                    <button 
                      type="button" 
                      onClick={() => { resetForm(); setShowAddForm(false); }}
                      className="px-3 py-1.5 text-zinc-400 hover:text-white font-mono text-[10px]"
                    >
                      Cancelar
                    </button>
                    <button 
                      type="submit" 
                      className="px-3 py-1.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-[10px] rounded-lg tracking-wider"
                    >
                      Gravar Cobrança
                    </button>
                  </div>
                </form>
              )}

              {/* Fines list or Empty state */}
              <div className="space-y-4">
                <div className="text-xs font-mono text-zinc-500 uppercase tracking-widest pl-1 font-bold">
                  Histórico de Multas da Moto ({focusedBikeFines.length})
                </div>

                {focusedBikeFines.length === 0 ? (
                  <div className="p-8 border border-zinc-900 bg-zinc-900/10 rounded-xl text-center space-y-2">
                    <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto" />
                    <h5 className="text-zinc-200 font-bold text-xs uppercase">
                      NÃO HÁ MULTAS REGISTRADAS EM SUA MOTO
                    </h5>
                    <p className="text-[11px] text-zinc-500 max-w-xs mx-auto">
                      Excelente! Sua motocicleta não possui nenhuma infração de trânsito em aberto ou processada no nosso histórico de gerenciamento.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
                    {focusedBikeFines.map((fine) => {
                      const isEditingThisBarcode = editingBarcodeFineId === fine.id;

                      return (
                        <div 
                          key={fine.id} 
                          className="p-4 rounded-xl border border-zinc-900 bg-zinc-900/20 relative space-y-3"
                        >
                          {/* Top Row: Date, ID, Status */}
                          <div className="flex items-start justify-between">
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-mono text-zinc-500 font-bold leading-none">{fine.id} • {fine.date} {fine.time && `às ${fine.time}`}</span>
                              <h4 className="text-xs font-bold text-white leading-snug">{fine.infraction}</h4>
                            </div>

                            <div className="flex flex-col items-end gap-1 shrink-0">
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black font-mono uppercase tracking-wider border ${
                                fine.status === "Pago"
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25"
                                  : fine.status === "Aguardando Confirmação"
                                    ? "bg-amber-500/15 text-amber-500 border-amber-500/25 animate-pulse"
                                    : "bg-red-500/15 text-red-500 border-red-500/25"
                              }`}>
                                {fine.status}
                              </span>
                              
                              <span className="text-xs font-mono font-black text-red-400">
                                R$ {fine.cost.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </span>
                            </div>
                          </div>

                          {/* Location with map pin */}
                          <div className="flex items-start gap-1.5 text-[10px] text-zinc-400 leading-snug">
                            <MapPin className="w-3.5 h-3.5 text-zinc-650 shrink-0 mt-0.5" />
                            <span>{fine.location}</span>
                          </div>

                          {/* Driver identification banner */}
                          <div className="p-2 bg-zinc-900/50 rounded border border-zinc-900 text-[10px] text-zinc-400 flex items-center justify-between">
                            <span className="truncate pr-2">
                              Motorista: <strong className="text-zinc-200">{fine.driverName}</strong> ({fine.driverCpf})
                            </span>
                            {fine.points && (
                              <span className="text-[9px] font-mono font-bold text-[#f97316] shrink-0 bg-orange-500/10 px-1 rounded uppercase">
                                +{fine.points} Pontos
                              </span>
                            )}
                          </div>

                          {fine.description && (
                            <p className="text-[10px] text-zinc-500 italic font-mono bg-zinc-950 p-2 rounded">
                              Obs: {fine.description}
                            </p>
                          )}

                          {/* Barcode section */}
                          <div className="pt-2 border-t border-zinc-900 flex flex-col gap-1.5">
                            <div className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest font-bold flex items-center gap-1">
                              <Barcode className="w-3.5 h-3.5 text-zinc-500" /> Código de Barras do Boleto
                            </div>

                            {isEditingThisBarcode && isGestor ? (
                              <div className="flex gap-2">
                                <input 
                                  type="text" 
                                  placeholder="Digite ou cole a linha digitável do boleto..."
                                  value={barcodeInput}
                                  onChange={(e) => setBarcodeInput(e.target.value)}
                                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white rounded px-2 py-1 outline-none font-mono"
                                />
                                <button 
                                  onClick={() => handleSaveBarcode(fine.id)}
                                  className="p-1 px-3 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[10px] rounded cursor-pointer uppercase flex items-center justify-center shrink-0"
                                >
                                  Gravar
                                </button>
                                <button 
                                  onClick={() => { setEditingBarcodeFineId(null); setBarcodeInput(""); }}
                                  className="p-1 px-2.5 bg-zinc-800 hover:bg-zinc-750 text-zinc-400 text-[10px] rounded cursor-pointer flex items-center justify-center shrink-0"
                                >
                                  X
                                </button>
                              </div>
                            ) : (
                              <div className="flex flex-wrap items-center justify-between bg-zinc-905 p-2 bg-zinc-900/10 border border-zinc-900/60 rounded gap-2">
                                <div className="font-mono text-xs text-zinc-300 break-all select-all flex-1">
                                  {fine.barcode ? (
                                    <span className="text-emerald-400 tracking-wider font-extrabold">{fine.barcode}</span>
                                  ) : (
                                    <span className="text-zinc-600 italic">Nenhum boleto anexado pelo gestor ainda.</span>
                                  )}
                                </div>
                                
                                {fine.barcode && (
                                  <button
                                    onClick={() => handleCopyText(fine.barcode!, fine.id)}
                                    className="p-1 px-2.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white rounded text-[9px] font-mono font-bold flex items-center gap-1 shrink-0"
                                    title="Copiar linha digitável"
                                  >
                                    {copiedFineId === fine.id ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-400" /> Copiado!
                                      </>
                                    ) : (
                                      <>
                                        <Copy className="w-3 h-3 text-zinc-400" /> Copiar Código
                                      </>
                                    )}
                                  </button>
                                )}
                              </div>
                            )}

                            {/* Show requested logs if barcode was requested */}
                            {fine.barcodeRequested && !fine.barcode && (
                              <div className="text-[10px] text-orange-400 bg-orange-500/5 p-2 rounded border border-orange-500/10 font-mono flex items-center gap-1.5">
                                <Clock className="w-3.5 h-3.5 animate-spin" /> Solicitação de código efetuada às {fine.requestedBarcodeAt}. O gestor está anexando a guia.
                              </div>
                            )}
                          </div>

                          {/* Interactive action row based on roles */}
                          <div className="pt-2 border-t border-zinc-905 flex flex-wrap gap-2 justify-end">
                            {/* Gestor Actions */}
                            {isGestor && (
                              <>
                                <button
                                  onClick={() => {
                                    setEditingBarcodeFineId(fine.id);
                                    setBarcodeInput(fine.barcode || "");
                                  }}
                                  className="px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white font-bold text-[10px] cursor-pointer"
                                >
                                  {fine.barcode ? "Atualizar Boleto" : "Inserir Boleto / Código"}
                                </button>
                                
                                {fine.status === "Aguardando Confirmação" && (
                                  <button
                                    onClick={() => handleMarkAsPaid(fine.id)}
                                    className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[10px] cursor-pointer flex items-center gap-1 animate-pulse"
                                    title="Locatário informou que pagou o boleto. Confirme o recebimento."
                                  >
                                    <Check className="w-3 h-3" /> Dar Baixa (Confirmar)
                                  </button>
                                )}

                                {fine.status === "Pendente" && (
                                  <button
                                    onClick={() => handleMarkAsPaid(fine.id)}
                                    className="px-2.5 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-[10px]"
                                  >
                                    Marcar Pago
                                  </button>
                                )}

                                {confirmDeleteId === fine.id ? (
                                  <div className="flex items-center gap-1 ml-auto">
                                    <button
                                      onClick={() => {
                                        handleDeleteFine(fine.id);
                                        setConfirmDeleteId(null);
                                      }}
                                      className="px-2 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-extrabold text-[9px] uppercase tracking-wider"
                                    >
                                      Sim, Apagar
                                    </button>
                                    <button
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-[9px] uppercase tracking-wider"
                                    >
                                      Não
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setConfirmDeleteId(fine.id)}
                                    className="p-1.5 rounded bg-red-950/20 hover:bg-red-500 text-red-500 hover:text-black hover:scale-105 transition-all text-xs cursor-pointer ml-auto"
                                    title="Excluir Multa"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </>
                            )}

                            {/* Locatario Actions */}
                            {isLocatario && (
                              <>
                                {fine.status === "Pendente" && !fine.barcodeRequested && !fine.barcode && (
                                  <button
                                    onClick={() => handleRequestBarcode(fine.id)}
                                    className="px-3 py-1 bg-orange-500 hover:bg-orange-400 text-black font-black text-[10px] rounded uppercase tracking-wider flex items-center gap-1"
                                    title="Solicitar entre 7:00h e 15:00h em dias úteis"
                                  >
                                    <Barcode className="w-3.5 h-3.5" /> Solicitar Código de Barras (07h às 15h)
                                  </button>
                                )}

                                {fine.status === "Pendente" && fine.barcodeRequested && !fine.barcode && (
                                  <span className="text-[10px] font-mono text-zinc-500 italic p-1">Código de barras solicitado</span>
                                )}

                                {fine.status === "Pendente" && fine.barcode && (
                                  <button
                                    onClick={() => handleInformPayment(fine.id)}
                                    className="px-3 py-1 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-[10px] rounded uppercase tracking-wider flex items-center gap-1"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Já paguei! Informar Pagamento
                                  </button>
                                )}

                                {fine.status === "Aguardando Confirmação" && (
                                  <div className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2.5 py-1 rounded border border-emerald-500/10 flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" /> Pagamento informado. Aguardando baixa pelo Gestor.
                                  </div>
                                )}

                                {fine.status === "Pago" && (
                                  <div className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Liquidado com Sucesso!
                                  </div>
                                )}
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Informative timing card for Lessees */}
              {isLocatario && (
                <div className="p-3 bg-zinc-900/40 rounded-xl border border-zinc-900 text-[10px] text-zinc-400 space-y-1 font-mono">
                  <p className="font-bold text-zinc-300">📌 Regras Importantes de Multas:</p>
                  <p>• Solicitações de código de barras podem ser feitas exclusivamente nos dias úteis (Segunda a Sexta), das <strong className="text-orange-400">07:00 às 15:00</strong>.</p>
                  <p>• Após efetuar o pagamento do boleto, clique no botão "Já paguei! Informar Pagamento" para notificar a diretoria a dar a devida baixa.</p>
                </div>
              )}
            </div>
          )}

        </div>
      )}

    </div>
  );
}
