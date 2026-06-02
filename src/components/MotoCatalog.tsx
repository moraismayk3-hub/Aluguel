import React, { useState, useRef, useEffect } from "react";
import { 
  Bike, 
  Plus, 
  Trash2, 
  Edit3, 
  X, 
  TrendingUp, 
  Calendar, 
  ExternalLink,
  MapPin,
  Tag,
  Upload,
  FileText,
  FileCheck,
  Check,
  Trash,
  RefreshCw,
  AlertTriangle
} from "lucide-react";
import { Motorcycle, UserAccount, Installment, Entry } from "../types";

interface MotoCatalogProps {
  motorcycles: Motorcycle[];
  onSaveState: (motorcycles: Motorcycle[]) => void;
  user?: { 
    name: string; 
    cpf: string; 
    role: 'gestor' | 'locatario'; 
    phone?: string;
    cnh?: string;
    address?: string;
    email?: string;
  } | null;
  onUpdateUser?: (updatedUserData: {
    name: string;
    cpf: string;
    role: 'gestor' | 'locatario';
    phone?: string;
    cnh?: string;
    address?: string;
    email?: string;
  }) => void;
  users?: UserAccount[];
  onUpdateUserAccount?: (updatedUser: UserAccount) => void;
}

export default function MotoCatalog({ 
  motorcycles, 
  onSaveState, 
  user, 
  onUpdateUser,
  users = [],
  onUpdateUserAccount
}: MotoCatalogProps) {
  const isLocatario = user?.role === 'locatario';
  const isGestor = user?.role === 'gestor';
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBike, setEditingBike] = useState<Motorcycle | null>(null);
  const [reservationBikeName, setReservationBikeName] = useState<string | null>(null);
  
  // Custom reservation and registration states
  const [selectedBikeForDetails, setSelectedBikeForDetails] = useState<Motorcycle | null>(null);
  const [profileCnh, setProfileCnh] = useState(user?.cnh || "");
  const [profileAddress, setProfileAddress] = useState(user?.address || "");
  const [profileEmail, setProfileEmail] = useState(user?.email || "");
  const [saveProfileError, setSaveProfileError] = useState("");
  const [saveProfileSuccess, setSaveProfileSuccess] = useState("");

  // Estados adicionais para Vínculo de Locatários + Geração de Cobranças
  const [linkBike, setLinkBike] = useState<Motorcycle | null>(null);
  const [linkClientCpf, setLinkClientCpf] = useState("");
  const [linkStartDate, setLinkStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [formCpf, setFormCpf] = useState("");

  useEffect(() => {
    if (user) {
      setProfileCnh(user.cnh || "");
      setProfileAddress(user.address || "");
      setProfileEmail(user.email || "");
    }
  }, [user]);

  const isProfileComplete = !!(user?.cnh && user?.address && user?.email);

  const handleCompleteProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveProfileError("");
    setSaveProfileSuccess("");
    
    if (!profileCnh.trim() || !profileAddress.trim() || !profileEmail.trim()) {
      setSaveProfileError("Por favor, preencha todos os campos regulamentares.");
      return;
    }
    
    if (onUpdateUser && user) {
      onUpdateUser({
        ...user,
        cnh: profileCnh.trim(),
        address: profileAddress.trim(),
        email: profileEmail.trim()
      });
      setSaveProfileSuccess("Cadastro atualizado! Liberando possibilidade de reservas...");
      setTimeout(() => {
        setSaveProfileSuccess("");
      }, 2500);
    } else {
      setSaveProfileError("Mecanismo de cadastro indisponível no momento.");
    }
  };

  const handleReserveBike = () => {
    if (!selectedBikeForDetails || !user) return;
    
    if (!isProfileComplete) {
      setSaveProfileError("Você precisa completar o seu cadastro regulamentar primeiro!");
      return;
    }
    
    const updatedBikes = motorcycles.map(m => {
      if (m.id === selectedBikeForDetails.id) {
        return {
          ...m,
          status: 'Reservado' as const,
          reservedByCpf: user.cpf,
          reservedByName: user.name,
          reservedByPhone: user.phone || "(não informado)",
          reservedAt: new Date().toLocaleString("pt-BR")
        };
      }
      return m;
    });
    
    onSaveState(updatedBikes);
    setSelectedBikeForDetails(null);
  };
  
  // Interactive month indices and filters
  const [brandFilter, setBrandFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");

  // Form State
  const [model, setModel] = useState("");
  const [brand, setBrand] = useState("");
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [price, setPrice] = useState<number>(0);
  const [km, setKm] = useState<number>(0);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [status, setStatus] = useState<Motorcycle['status']>("Disponível");
  const [plate, setPlate] = useState("");

  // Requested customizable contract and lease options
  const [entryFee, setEntryFee] = useState<number>(350);
  const [weeklyFee, setWeeklyFee] = useState<number>(150);
  const [entryFeeStr, setEntryFeeStr] = useState<string>("350");
  const [weeklyFeeStr, setWeeklyFeeStr] = useState<string>("150");
  const [weeksCount, setWeeksCount] = useState<number>(12);
  const [contractText, setContractText] = useState("");

  // File loading states
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState("");

  // Signature states for Tenant role
  const [signBike, setSignBike] = useState<Motorcycle | null>(null);
  const [isContractScrolledBottom, setIsContractScrolledBottom] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Deduce brands list
  const brandsList = ["Todas", ...Array.from(new Set(motorcycles.map(m => m.brand)))];

  const filteredBikes = motorcycles.filter(m => {
    const matchesBrand = brandFilter === "Todas" || m.brand === brandFilter;
    if (isLocatario) {
      return matchesBrand && (
        m.status === 'Disponível' || 
        m.status === 'Em breve' || 
        (m.status === 'Reservado' && m.reservedByCpf === user?.cpf) ||
        (m.status === 'Alugada' && m.reservedByCpf === user?.cpf)
      );
    }
    const matchesStatus = statusFilter === "Todos" || m.status === statusFilter;
    return matchesBrand && matchesStatus;
  });

  // Handle Drag-and-Drop and Paste file features
  const handleFileLoad = (file: File) => {
    if (!file) return;
    if (!file.type.match('image/jpeg') && !file.type.match('image/png') && file.type !== 'application/pdf') {
      setFileError("Por favor, cole ou selecione apenas arquivos do tipo JPEG, PNG ou PDF.");
      return;
    }

    setFileLoading(true);
    setFileError("");
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setImage(event.target.result as string);
      }
      setFileLoading(false);
    };
    reader.onerror = () => {
      setFileError("Falha ao processar o arquivo.");
      setFileLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handlePasteImage = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf("image") !== -1 || items[i].type === "application/pdf") {
        const file = items[i].getAsFile();
        if (file) {
          handleFileLoad(file);
          e.preventDefault();
          break;
        }
      }
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropFile = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileLoad(e.dataTransfer.files[0]);
    }
  };

  const handleAddNewBike = (e: React.FormEvent) => {
    e.preventDefault();
    if (!model || !brand) {
      alert("Por favor, preencha o modelo e a marca da moto!");
      return;
    }

    const defaultImages = [
      "https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1609630875171-b1321377ee65?q=80&w=600&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1599819811279-d5ad9cccf838?q=80&w=600&auto=format&fit=crop"
    ];
    const randomImg = defaultImages[Math.floor(Math.random() * defaultImages.length)];

    const templateContract = `TERMO DE ADESÃO E CONTRATO DE LOCAÇÃO DE MOTOCICLETA - MMOTOS

CLÁUSULA 1 - DO OBJETO E CONSERVAÇÃO
O Locador cede em locação o veículo especificado para o Locatário. O veículo é entregue em perfeitas condições mecânicas e estéticas, devendo ser devolvido no mesmo estado.

CLÁUSULA 2 - DAS PARCELAS FINANCEIRAS
O Locatário compromete-se a pagar o Valor de Entrada de R$ ${entryFee || 350.00} e a taxa semanal fixa de R$ ${weeklyFee || 150.00} durante todo o prazo acordado de ${weeksCount || 12} semanas.

CLÁUSULA 3 - DEVERES DO LOCATÁRIO
É de responsabilidade exclusiva do condutor manter os óleos lubrificantes em nível correto, abastecimento e guiar com respeito aos regulamentos estaduais de trânsito.

CLÁUSULA 4 - DA CESSÃO DE DIREITOS
O contrato é estritamente pessoal e intransferível, não podendo o condutor emprestar ou sublocar a motocicleta a terceiros sob consequência de cancelamento imediato e apreensão preventiva do bem.`;

    const newId = `moto-${motorcycles.length + 1}`;
    const newMoto: Motorcycle = {
      id: newId,
      model,
      brand,
      year,
      price,
      km,
      description,
      image: image.trim() || randomImg,
      status: status === 'Alugada' ? 'Alugada' : status,
      entryFee: entryFee || 350,
      weeklyFee: weeklyFee || 150,
      weeksCount: weeksCount || 12,
      contractText: contractText.trim() || templateContract,
      plate: plate.toUpperCase().trim()
    };

    if (status === 'Alugada' && formCpf) {
      const currentList = [newMoto, ...motorcycles];
      onSaveState(currentList);
      vincularMotoClienteECobrancas(newMoto, formCpf, new Date().toISOString().split("T")[0]);
    } else {
      onSaveState([newMoto, ...motorcycles]);
    }

    resetForm();
    setShowAddModal(false);
  };

  const handleUpdateBike = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBike) return;

    const templateContract = `TERMO DE ADESÃO E CONTRATO DE LOCAÇÃO DE MOTOCICLETA - MMOTOS

CLÁUSULA 1 - DO OBJETO E CONSERVAÇÃO
O Locador cede em locação o veículo especificado para o Locatário. O veículo é entregue em perfeitas condições mecânicas e estéticas, devendo ser devolvido no mesmo estado.

CLÁUSULA 2 - DAS PARCELAS FINANCEIRAS
O Locatário compromete-se a pagar o Valor de Entrada de R$ ${entryFee || 350.00} e a taxa semanal fixa de R$ ${weeklyFee || 150.00} durante todo o prazo acordado de ${weeksCount || 12} semanas.

CLÁUSULA 3 - DEVERES DO LOCATÁRIO
É de responsabilidade exclusiva do condutor manter os óleos lubrificantes em nível correto, abastecimento e guiar com respeito aos regulamentos estaduais de trânsito.

CLÁUSULA 4 - DA CESSÃO DE DIREITOS
O contrato é estritamente pessoal e intransferível, não podendo o condutor emprestar ou sublocar a motocicleta a terceiros sob consequência de cancelamento imediato e apreensão preventiva do bem.`;

    const updatedMoto: Motorcycle = {
      ...editingBike,
      model,
      brand,
      year,
      price,
      km,
      description,
      image,
      status,
      entryFee: entryFee || 350,
      weeklyFee: weeklyFee || 150,
      weeksCount: weeksCount || 12,
      contractText: contractText.trim() || templateContract,
      plate: plate.toUpperCase().trim()
    };

    if (status === 'Alugada' && formCpf && editingBike.reservedByCpf !== formCpf) {
      vincularMotoClienteECobrancas(updatedMoto, formCpf, new Date().toISOString().split("T")[0]);
    } else {
      const updatedList = motorcycles.map(m => m.id === editingBike.id ? updatedMoto : m);
      onSaveState(updatedList);
    }

    resetForm();
    setEditingBike(null);
  };

  const handleDeleteBike = (id: string) => {
    if (confirm("Deseja realmente remover esta motocicleta do catálogo?")) {
      const updatedList = motorcycles.filter(m => m.id !== id);
      onSaveState(updatedList);
    }
  };

  const vincularMotoClienteECobrancas = (moto: Motorcycle, clienteCpf: string, dataInicio: string) => {
    if (!users || !onUpdateUserAccount) {
      alert("Armazenamento ou callback de usuários não inicializado.");
      return;
    }
    const locatarioObj = users.find(u => u.cpf === clienteCpf);
    if (!locatarioObj) {
      alert("Cliente Locatário não encontrado.");
      return;
    }

    const templateEntryFee = moto.entryFee || 350;
    const templateWeeklyFee = moto.weeklyFee || 150;
    const templateWeeksCount = moto.weeksCount || 12;

    // Criar entrada nas Entries do cliente
    let updatedEntries = [...(locatarioObj.entries || [])];
    if (templateEntryFee > 0) {
      const newEntry: Entry = {
        id: `entry-${Date.now()}`,
        value: templateEntryFee,
        date: dataInicio,
        description: `Taxa de Entrada / Adesão - Moto ${moto.brand} ${moto.model} (${moto.plate || 'S/P'})`
      };
      updatedEntries.push(newEntry);
    }

    // Criar parcelas (Installments)
    const updatedInstallments = [...(locatarioObj.installments || [])];
    // Não criamos mais parcelas automaticamente, conforme instrução do usuário.

    const updatedUser: UserAccount = {
      ...locatarioObj,
      entries: updatedEntries,
      installments: updatedInstallments
    };

    const updatedMoto: Motorcycle = {
      ...moto,
      status: 'Alugada' as const,
      reservedByCpf: locatarioObj.cpf,
      reservedByName: locatarioObj.name,
      reservedByPhone: locatarioObj.phone || "(não informado)",
      reservedAt: new Date().toLocaleString("pt-BR")
    };

    const nextMotorcycles = motorcycles.map(m => m.id === moto.id ? updatedMoto : m);
    onSaveState(nextMotorcycles);
    onUpdateUserAccount(updatedUser);
  };

  const triggerStatusChange = (moto: Motorcycle, newStatus: Motorcycle['status']) => {
    if (newStatus === "Alugada") {
      setLinkBike(moto);
      setLinkClientCpf("");
      setLinkStartDate(new Date().toISOString().split("T")[0]);
    } else {
      const updatedList = motorcycles.map(m => {
        if (m.id === moto.id) {
          return {
            ...m,
            status: newStatus,
            reservedByCpf: undefined,
            reservedByName: undefined,
            reservedByPhone: undefined,
            reservedAt: undefined
          };
        }
        return m;
      });
      onSaveState(updatedList);
    }
  };

  const setBikeStatus = (id: string, newStatus: Motorcycle['status']) => {
    const updatedList = motorcycles.map(m => m.id === id ? { ...m, status: newStatus } : m);
    onSaveState(updatedList);
  };

  const openEditBike = (m: Motorcycle) => {
    setEditingBike(m);
    setModel(m.model);
    setBrand(m.brand);
    setYear(m.year);
    setPrice(m.price);
    setKm(m.km);
    setDescription(m.description);
    setImage(m.image);
    setStatus(m.status);
    setEntryFee(m.entryFee || 350);
    setWeeklyFee(m.weeklyFee || 150);
    setEntryFeeStr(String(m.entryFee || 350));
    setWeeklyFeeStr(String(m.weeklyFee || 150));
    setWeeksCount(m.weeksCount || 12);
    setContractText(m.contractText || "");
    setFormCpf(m.reservedByCpf || "");
    setPlate(m.plate || "");
  };

  const resetForm = () => {
    setModel("");
    setBrand("");
    setYear(new Date().getFullYear());
    setPrice(0);
    setKm(0);
    setDescription("");
    setImage("");
    setStatus("Disponível");
    setEntryFee(350);
    setWeeklyFee(150);
    setEntryFeeStr("350");
    setWeeklyFeeStr("150");
    setWeeksCount(12);
    setContractText("");
    setFileError("");
    setFormCpf("");
    setPlate("");
  };

  // Canvas Drawing Mechanics for Mouse & Finger/Touch
  const startDrawingSig = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.strokeStyle = "#f97316"; 
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  };

  const drawSig = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    if ("touches" in e) {
      e.preventDefault(); // Lock viewport scrolling when dragging finger
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawingSig = () => {
    setIsDrawing(false);
  };

  const clearSigCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const saveSignatureAndContract = () => {
    if (!signBike || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const base64Signature = canvas.toDataURL("image/png");

    const updatedBike: Motorcycle = {
      ...signBike,
      signature: base64Signature,
      signedAt: new Date().toLocaleString("pt-BR")
    };

    const updatedList = motorcycles.map(m => m.id === signBike.id ? updatedBike : m);
    onSaveState(updatedList);
    setSignBike(null);
    setIsContractScrolledBottom(false);
    alert("Contrato assinado digitalmente com sucesso!");
  };

  // Monitor text scrolling to prevent instant signing
  const handleContractScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const scrollDifference = target.scrollHeight - target.scrollTop;
    if (scrollDifference <= target.clientHeight + 40) {
      setIsContractScrolledBottom(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Bike className="w-5 h-5 text-orange-500" /> {isLocatario ? "Showroom & Contratos de Aluguel" : "Catálogo de Motos (Showroom)"}
          </h2>
          <p className="text-xs text-zinc-405">
            {isLocatario 
              ? "Acesse seu catálogo de motos e assine seu contrato de locação com o dedo" 
              : "Gerencie frota, adicione novas motos com imagens ou PDFs e gerencie taxas contratuais"}
          </p>
        </div>
        
        {!isLocatario && (
          <button 
            onClick={() => { resetForm(); setShowAddModal(true); }}
            className="bg-orange-500 hover:bg-orange-400 text-black px-4 py-2.5 rounded-xl font-bold transition-all shadow-md flex items-center justify-center gap-1.5 self-start md:self-auto text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Cadastrar Motocicleta
          </button>
        )}
      </div>

      {/* Filter and Dashboard Indicators */}
      <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <label className="text-xs text-zinc-500 font-mono">MARCA:</label>
            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 focus:border-orange-500 rounded-lg p-1.5 text-xs text-white outline-none font-mono"
            >
              {brandsList.map(b => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2 ml-2">
            <label className="text-xs text-zinc-500 font-mono">STATUS:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-zinc-950 border border-zinc-800 focus:border-orange-500 rounded-lg p-1.5 text-xs text-white outline-none font-mono"
            >
              <option value="Todos">Todos</option>
              <option value="Disponível">Disponível</option>
              <option value="Reservado">Reservado</option>
              <option value="Alugada">Alugado</option>
              <option value="Em breve">Em breve</option>
            </select>
          </div>
        </div>

        <p className="text-xs text-zinc-500 font-mono">Frota: {filteredBikes.length} de {motorcycles.length} motos</p>
      </div>

      {/* Showroom Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBikes.map((moto) => {
          const isPdf = moto.image && moto.image.startsWith("data:application/pdf");

          return (
            <div 
              key={moto.id} 
              className="bg-zinc-950 p-1.5 rounded-2xl border border-zinc-900/80 overflow-hidden hover:border-zinc-800 transition-all flex flex-col group relative"
            >
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono tracking-wider border shadow-md uppercase ${
                  moto.status === 'Disponível' ? 'bg-emerald-500 text-black border-emerald-400' :
                  moto.status === 'Reservado' ? 'bg-amber-500 text-black border-amber-400 animate-pulse' :
                  (moto.status === 'Alugada' || moto.status === 'Vendido') ? 'bg-[#00E5FF] text-black border-[#00E5FF]' :
                  'bg-zinc-850 text-zinc-400 border-zinc-700'
                }`}>
                  {moto.status === 'Vendido' || moto.status === 'Alugada' ? 'Alugada' : moto.status}
                </span>

                {moto.signature && (
                  <span className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold font-mono text-[9px] flex items-center gap-1 shadow-md">
                    <Check className="w-3 h-3 text-emerald-400" /> CONTRATO ASSINADO
                  </span>
                )}
              </div>

              {/* Header Image or PDF Container */}
              <div className="h-44 overflow-hidden rounded-xl bg-zinc-950 relative">
                {isPdf ? (
                  <div className="w-full h-full bg-zinc-900 flex flex-col items-center justify-center p-3 text-center border border-zinc-800/50">
                    <FileText className="w-12 h-12 text-[#00E5FF] mb-1.5 animate-pulse" />
                    <span className="text-[11px] font-mono text-white font-bold block uppercase">Anexo Técnico PDF</span>
                    <button 
                      onClick={() => {
                        const openedWindow = window.open();
                        if (openedWindow) {
                          openedWindow.document.write(`<iframe src="${moto.image}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                        }
                      }}
                      className="text-[9px] text-[#00E5FF] font-semibold underline mt-1"
                    >
                      Abrir PDF Completo
                    </button>
                  </div>
                ) : (
                  <img 
                    src={moto.image} 
                    alt={moto.model}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-all duration-350"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=600&auto=format&fit=crop";
                    }}
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-85"></div>
              </div>

              {/* Card specs including the requested dynamic finances */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-mono font-black text-orange-500 tracking-widest">
                      {moto.brand}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {moto.year}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-white text-base tracking-tight leading-tight">
                    {moto.model}
                  </h3>

                  {/* License Plate view restricted based on manager or linked contract to tenant */}
                  {(isGestor || (isLocatario && moto.reservedByCpf === user?.cpf && (!!moto.signature || moto.status === 'Alugada'))) && (
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-300 bg-zinc-900/90 px-2 py-1 rounded-lg border border-zinc-800 w-fit mt-1">
                      <span className="text-[9px] text-[#f97316] font-bold uppercase tracking-wider">PLACA:</span>
                      <span className="font-black bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-850 text-amber-400 select-all uppercase">
                        {moto.plate || "Sem Placa"}
                      </span>
                    </div>
                  )}
                  
                  <div className="bg-zinc-900/45 p-3 rounded-xl border border-zinc-800/60 space-y-1">
                    <span className="text-[9px] uppercase font-mono font-bold text-orange-400 tracking-wider block">
                      Requisitos & Observações:
                    </span>
                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
                      {moto.description || "Nenhum requisito ou observação cadastrada."}
                    </p>
                  </div>

                  {/* Standard Sale Grid */}
                  <div className="pt-1">
                    <div className="bg-zinc-900/80 rounded-lg p-2 border border-zinc-800/40 font-mono text-[11px] text-zinc-350">
                      <span className="text-[8px] text-zinc-500 block">KM ATUAL</span>
                      <span className="font-extrabold text-white">{(moto.km || 0).toLocaleString('pt-BR')} KM</span>
                    </div>
                  </div>

                  {/* Requested editable dynamic financial values (valor de entrada, valor da semana, quantidade de semanas) */}
                  <div className="grid grid-cols-3 gap-1.5 text-xs pt-0.5">
                    <div className="bg-zinc-900/60 rounded-xl p-2 border border-zinc-800/30 text-[10px] font-mono text-zinc-300 text-center">
                      <span className="text-[8px] text-zinc-500 block tracking-wider uppercase font-bold">ENTRADA</span>
                      <span className="font-extrabold text-emerald-400">
                        {moto.entryFee ? moto.entryFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 350,00"}
                      </span>
                    </div>
                    <div className="bg-zinc-900/60 rounded-xl p-2 border border-zinc-800/30 text-[10px] font-mono text-zinc-300 text-center">
                      <span className="text-[8px] text-zinc-500 block tracking-wider uppercase font-bold">SEMANAL</span>
                      <span className="font-extrabold text-orange-400">
                        {moto.weeklyFee ? moto.weeklyFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 150,00"}
                      </span>
                    </div>
                    <div className="bg-zinc-900/60 rounded-xl p-2 border border-zinc-800/30 text-[10px] font-mono text-zinc-300 text-center">
                      <span className="text-[8px] text-zinc-500 block tracking-wider uppercase font-bold">PRAZO</span>
                      <span className="font-extrabold text-cyan-400">
                        {moto.weeksCount ? `${moto.weeksCount} Sem.` : "12 Sem."}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card footer buttons for tenant or gestor actions */}
                <div className="border-t border-zinc-900/80 pt-3.5 flex items-center justify-between gap-1.5">
                  {isLocatario ? (
                    <div className="w-full flex flex-col gap-2">
                      {moto.status === 'Disponível' ? (
                        <button
                          onClick={() => {
                            setSelectedBikeForDetails(moto);
                            setSaveProfileError("");
                            setSaveProfileSuccess("");
                          }}
                          className="w-full py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none uppercase tracking-wider"
                        >
                          <Bike className="w-4 h-4" /> Quero esta moto
                        </button>
                      ) : moto.status === 'Alugada' ? (
                        <div className="space-y-2">
                          <div className="bg-emerald-500/20 border border-emerald-500/40 rounded-xl p-2.5 flex items-center justify-between text-[11px] text-emerald-300 font-mono">
                            <span className="flex items-center gap-1.5 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                              SUA OPERAÇÃO ATIVA (ALUGADA)
                            </span>
                            <span className="text-[9px] bg-emerald-500 text-black px-1.5 py-0.5 rounded font-black font-mono">EM USO</span>
                          </div>
                          
                          <button
                            onClick={() => {
                              setSignBike(moto);
                            }}
                            className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none uppercase tracking-wider"
                          >
                            <FileCheck className="w-3.5 h-3.5 mr-0.5 text-emerald-400" /> Detalhes / Ver Contrato Assinado ✓
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-2.5 flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                            <span className="flex items-center gap-1.5 font-bold">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                              RESERVADO POR VOCÊ
                            </span>
                            <span className="text-[9px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/15">24h Ativo</span>
                          </div>
                          
                          <button
                            onClick={() => {
                              setSignBike(moto);
                            }}
                            className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-white font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer select-none uppercase tracking-wider"
                          >
                            <FileCheck className="w-3.5 h-3.5 mr-0.5 text-orange-500" /> Ver / Assinar Contrato ✎
                          </button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => openEditBike(moto)}
                          className="p-1.5 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded border border-zinc-850 text-[10px] font-mono font-bold flex items-center gap-1 transition-all"
                          title="Editar especificações, mídias e contrato"
                        >
                          <Edit3 className="w-3 h-3 text-orange-400" /> Editar
                        </button>
                        <button 
                          onClick={() => handleDeleteBike(moto.id)}
                          className="p-1.5 hover:bg-red-500/10 text-zinc-500 hover:text-red-400 rounded transition-all"
                          title="Remover"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        {(['Disponível', 'Reservado', 'Alugada', 'Em breve'] as const).map(st => (
                          <button
                            key={st}
                            onClick={() => triggerStatusChange(moto, st)}
                            className={`px-1.5 py-1 text-[9px] font-mono rounded font-bold transition-all border cursor-pointer ${
                              moto.status === st 
                                ? 'bg-zinc-100 text-black border-white font-bold' 
                                : 'bg-zinc-950 text-zinc-400 border-zinc-850 hover:text-zinc-200'
                            }`}
                          >
                            {st === 'Alugada' ? 'A' : st === 'Em breve' ? 'B' : st[0]}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* GESTOR: Add & Edit Motorcycle Modal */}
      {(showAddModal || editingBike) && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-xl p-6 space-y-5 shadow-2xl relative my-8 animate-in fade-in duration-200">
            <button 
              onClick={() => { setShowAddModal(false); setEditingBike(null); resetForm(); }}
              className="absolute right-4 top-4 p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-mono font-black text-orange-500 uppercase tracking-widest block mb-0.5">MMOTOS SYSTEM</span>
              <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <Bike className="w-5 h-5 text-orange-500" />
                {editingBike ? `Editar Cadastro: ${editingBike.brand} ${editingBike.model}` : "Novo Cadastro de Motocicleta"}
              </h3>
              <p className="text-xs text-zinc-500">Configure as taxas de locação, contrato digital e faça upload de imagens ou anexos em PDF.</p>
            </div>

            <form onSubmit={editingBike ? handleUpdateBike : handleAddNewBike} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">MODELO DA MOTO *</label>
                  <input
                    type="text"
                    required
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="Ex: Hornet CB 600"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">MARCA / FABRICANTE *</label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="Ex: Honda"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">ANO FABRICAÇÃO</label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(parseInt(e.target.value) || new Date().getFullYear())}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">QUILOMETRAGEM (KM)</label>
                  <input
                    type="number"
                    value={km}
                    onChange={(e) => setKm(parseInt(e.target.value) || 0)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">PLACA DA MOTO</label>
                  <input
                    type="text"
                    value={plate}
                    onChange={(e) => setPlate(e.target.value.toUpperCase())}
                    placeholder="Ex: ABC1D23"
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              {/* REQUESTED EDITABLE FINANCIAL PARAMS FOR CONTRACT (valor de entrada, valor da semana, quantidade de semanas) */}
              <div className="bg-zinc-900/30 p-4 rounded-2xl border border-zinc-900 grid grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[9.5px] font-mono text-emerald-400 font-bold uppercase block">VALOR ENTRADA (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={entryFeeStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEntryFeeStr(val);
                      const clean = val.replace(',', '.');
                      setEntryFee(parseFloat(clean) || 0);
                    }}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                    placeholder="Ex: 350,00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9.5px] font-mono text-orange-400 font-bold uppercase block">VALOR DA SEMANA (R$)</label>
                  <input
                    type="text"
                    inputMode="decimal"
                    required
                    value={weeklyFeeStr}
                    onChange={(e) => {
                      const val = e.target.value;
                      setWeeklyFeeStr(val);
                      const clean = val.replace(',', '.');
                      setWeeklyFee(parseFloat(clean) || 0);
                    }}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                    placeholder="Ex: 150,00"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9.5px] font-mono text-cyan-400 font-bold uppercase block">QTD DE SEMANAS</label>
                  <input
                    type="number"
                    required
                    value={weeksCount}
                    onChange={(e) => setWeeksCount(parseInt(e.target.value) || 0)}
                    className="w-full bg-zinc-900 border border-zinc-800 focus:border-cyan-500 rounded-xl p-2.5 text-xs text-white outline-none font-mono"
                    placeholder="Ex: 12"
                  />
                </div>
              </div>

              {/* REQUESTED DRAG, DROP AND PASTE INPUT FOR CHASSIS IMAGE OR TECHNICAL PDF SPECS */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">MIDIA DA MOTO (Colar ou Arrastar Imagem JPEG ou PDF)</label>
                
                <div 
                  onPaste={handlePasteImage}
                  onDragOver={handleDragOver}
                  onDrop={handleDropFile}
                  className="bg-zinc-900 border-2 border-dashed border-zinc-800 hover:border-orange-500/50 rounded-2xl p-6 text-center transition-all cursor-pointer relative"
                  onClick={() => {
                    document.getElementById("bike-media-picker")?.click();
                  }}
                >
                  <input 
                    id="bike-media-picker"
                    type="file"
                    accept="image/jpeg,image/png,application/pdf"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files.length > 0) {
                        handleFileLoad(e.target.files[0]);
                      }
                    }}
                  />

                  {fileLoading ? (
                    <div className="flex flex-col items-center justify-center space-y-2 py-3">
                      <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
                      <span className="text-zinc-500 font-mono text-[10px]">Lendo arquivo, aguarde...</span>
                    </div>
                  ) : image ? (
                    <div className="flex flex-col items-center justify-center space-y-2">
                      {image.startsWith("data:application/pdf") ? (
                        <div className="flex items-center gap-2 bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                          <FileText className="w-8 h-8 text-[#00E5FF]" />
                          <div className="text-left">
                            <span className="text-xs text-white font-bold block">Documento PDF Carregado!</span>
                            <span className="text-[9.5px] text-zinc-500 block">Identificado pelo sistema como anexo PDF</span>
                          </div>
                        </div>
                      ) : (
                        <div className="relative group">
                          <img 
                            src={image} 
                            alt="Preview carregada" 
                            className="h-28 mx-auto rounded-lg object-contain border border-zinc-800"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-lg">
                            <span className="text-[9px] text-white font-mono bg-zinc-950 px-2 py-1 rounded">Modificar Mídia</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <Upload className="w-8 h-8 text-zinc-500 mx-auto" />
                      <p className="text-zinc-300 font-medium">Arraste um PDF/Imagem, clique para selecionar ou cole direto (Ctrl+V)</p>
                      <p className="text-[10px] text-zinc-500 font-mono">Suporta formatos JPEG, PNG e PDF para a galeria do gestor</p>
                    </div>
                  )}

                  {fileError && (
                    <span className="text-[10px] text-rose-500 flex items-center gap-1 justify-center mt-2">
                      <AlertTriangle className="w-3.5 h-3.5" /> {fileError}
                    </span>
                  )}
                </div>
              </div>

              {/* REQUESTED EDITABLE CUSTOM CONTRACT COMPONENT */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">CONTRATO ESPECÍFICO DESTA UNIDADE</label>
                  <span className="text-[9px] text-zinc-500 font-mono">Será exibido para assinatura com o dedo do locatário</span>
                </div>
                <textarea
                  rows={4}
                  value={contractText}
                  onChange={(e) => setContractText(e.target.value)}
                  placeholder="Escreva ou cole o contrato legal detalhado desta motocicleta..."
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none leading-relaxed font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">REQUISITOS / OBSERVAÇÕES E EQUIPAMENTOS</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Suporte de celular instalado, rastreador ativo, revisões em concessionário."
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl p-2.5 text-xs text-white outline-none leading-relaxed"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">STATUS DE EXPOSIÇÃO</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Disponível', 'Reservado', 'Alugada', 'Em breve'] as const).map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(st)}
                      className={`py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer text-center ${
                        status === st 
                          ? 'bg-orange-500 text-black border-orange-500 shadow-md' 
                          : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      {st === 'Alugada' ? 'Alugada' : st}
                    </button>
                  ))}
                </div>
              </div>

              {status === 'Alugada' && (
                <div className="space-y-1.5 p-3.5 bg-orange-500/5 rounded-xl border border-orange-500/10 animate-in fade-in duration-250">
                  <label className="text-[10px] font-mono text-orange-400 font-extrabold uppercase block">Vincular Cliente Locatário *</label>
                  <select
                    required
                    value={formCpf}
                    onChange={(e) => setFormCpf(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-2.5 text-xs outline-none"
                  >
                    <option value="">-- Selecione o Cliente para Vincular e Iniciar Cobranças --</option>
                    {users.filter(u => u.role === 'locatario').map(u => (
                      <option key={u.cpf} value={u.cpf}>{u.name} (CPF: {u.cpf})</option>
                    ))}
                  </select>
                  <p className="text-[10px] text-zinc-500 font-mono">Ao salvar, o sistema vai vincular e gerar automaticamente as parcelas de cobrança e a taxa de entrada na conta do locatário correspondente.</p>
                </div>
              )}

              <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => { setShowAddModal(false); setEditingBike(null); resetForm(); }}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold rounded-xl text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl text-xs transition-all shadow-md"
                >
                  {editingBike ? "Salvar Alterações" : "Adicionar Moto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LOCATARIO: Scroll Contract and Draw Finger/Touch Signature Block Modal */}
      {signBike && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-md">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-lg p-6 space-y-5 shadow-2xl relative my-6">
            <button 
              onClick={() => { setSignBike(null); setIsContractScrolledBottom(false); }}
              className="absolute right-4 top-4 p-1 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center">
              <span className="text-[10px] font-mono text-orange-500 font-bold tracking-widest uppercase block mb-1">CESSÃO ELETRÔNICA</span>
              <h3 className="text-base font-bold text-white font-display">Contrato de Adesão & Locação</h3>
              <p className="text-xs text-zinc-500 mt-1">Unidade: {signBike.brand} {signBike.model} • Placa Física a retirar</p>
            </div>

            {/* Scrollable contract window */}
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block">1. Leia com atenção rolando todo o termo abaixo:</label>
              
              <div 
                ref={scrollContainerRef}
                onScroll={handleContractScroll}
                className="bg-zinc-900 border border-zinc-850 rounded-2xl p-4 h-56 overflow-y-auto font-mono text-[11px] text-zinc-350 leading-relaxed whitespace-pre-wrap select-none [scrollbar-width:thin]"
              >
                {signBike.contractText || `TERMO DE ADESÃO E CONTRATO DE LOCAÇÃO DE MOTOCICLETA - MMOTOS

CLÁUSULA 1 - DO OBJETO E CONSERVAÇÃO
O Locador cede em locação o veículo especificado para o Locatário. O veículo é entregue em perfeitas condições mecânicas e estéticas, devendo ser devolvido no mesmo estado.

CLÁUSULA 2 - DAS PARCELAS FINANCEIRAS
O Locatário compromete-se a pagar o Valor de Entrada de R$ ${signBike.entryFee || 350.00} e a taxa semanal fixa de R$ ${signBike.weeklyFee || 150.00} durante todo o prazo acordado do contrato.

CLÁUSULA 3 - DEVERES DO LOCATÁRIO
O condutor obriga-se a cuidar intensivamente do óleo, manter suspensões lubrificadas e o veículo segurado, não cedendo direitos a terceiros sob multa corporativa.`}
              </div>

              {!isContractScrolledBottom && !signBike.signature && (
                <p className="text-[10px] text-amber-500 font-medium animate-pulse text-center">
                  ⚠️ Role o contrato até o final para habilitar o campo de assinatura digital.
                </p>
              )}
            </div>

            {/* Drawer/Canvas Component */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block font-bold">
                  2. Assinatura do Locatário com o Dedo:
                </label>
                {signBike.signature && (
                  <span className="text-[10.5px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/10">
                    Contrato Assinado
                  </span>
                )}
              </div>

              {signBike.signature ? (
                <div className="bg-white p-3 rounded-2xl flex flex-col items-center justify-center border border-zinc-300 shadow-inner">
                  <img 
                    src={signBike.signature} 
                    alt="Assinatura realizada" 
                    className="h-24 object-contain"
                  />
                  <div className="text-[10px] text-zinc-500 text-center font-mono mt-2 pt-1 border-t border-zinc-200">
                    Assinado digitalmente por {user?.name} em {signBike.signedAt}
                  </div>
                </div>
              ) : (
                <div className={`transition-all duration-300 ${isContractScrolledBottom ? "opacity-100" : "opacity-35 pointer-events-none"}`}>
                  <div className="bg-white rounded-2xl border-2 border-zinc-800 overflow-hidden relative shadow-md">
                    <canvas
                      ref={canvasRef}
                      width={480}
                      height={140}
                      className="w-full bg-white cursor-crosshair"
                      onMouseDown={startDrawingSig}
                      onMouseMove={drawSig}
                      onMouseUp={stopDrawingSig}
                      onMouseLeave={stopDrawingSig}
                      onTouchStart={startDrawingSig}
                      onTouchMove={drawSig}
                      onTouchEnd={stopDrawingSig}
                    />
                    <div className="absolute bottom-1 right-2 pointer-events-none select-none text-[9.5px] font-bold text-zinc-400 font-mono">
                      ÁREA DE ASSINATURA ELETRÔNICA
                    </div>
                  </div>

                  <div className="flex justify-between items-center mt-2">
                    <button 
                      type="button"
                      onClick={clearSigCanvas}
                      className="text-[11px] bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white px-3 py-1.5 rounded-lg transition-colors font-mono cursor-pointer"
                    >
                      Limpar Desenho
                    </button>
                    <span className="text-[10px] text-zinc-500 font-mono">
                      Use o mouse ou desenhe com o dedo na tela
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-zinc-900 flex justify-end gap-3 font-mono">
              <button
                type="button"
                onClick={() => { setSignBike(null); setIsContractScrolledBottom(false); }}
                className="w-1/2 py-2.5 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-400 font-semibold rounded-xl text-xs transition-colors cursor-pointer text-center"
              >
                Voltar
              </button>
              
              {!signBike.signature && (
                <button
                  type="button"
                  disabled={!isContractScrolledBottom}
                  onClick={saveSignatureAndContract}
                  className={`w-1/2 py-2.5 text-center font-extrabold text-xs rounded-xl cursor-pointer select-none uppercase transition-all flex items-center justify-center gap-1.5 ${
                    isContractScrolledBottom 
                      ? "bg-orange-500 hover:bg-orange-400 text-black shadow-md glow-orange" 
                      : "bg-zinc-900 text-zinc-650 cursor-not-allowed border border-zinc-850"
                  }`}
                >
                  Confirmar Assinatura ✓
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* LOCATARIO: Motorcycle Details & Reservation Flow Modal */}
      {selectedBikeForDetails && (
        <div className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-md">
          <div className="bg-[#0b0b0d] border border-zinc-900 rounded-3xl w-full max-w-2xl p-6 md:p-8 space-y-6 shadow-2xl relative my-8 animate-in fade-in duration-200">
            
            {/* Header close */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-widest block">FICHA TÉCNICA E DETALHES DE ALUGUEL</span>
                <h3 className="text-lg md:text-xl font-bold font-display text-white">
                  Reserva: {selectedBikeForDetails.brand} {selectedBikeForDetails.model}
                </h3>
              </div>
              <button 
                onClick={() => {
                  setSelectedBikeForDetails(null);
                  setSaveProfileError("");
                  setSaveProfileSuccess("");
                }}
                className="p-2 rounded-xl text-zinc-500 hover:text-white hover:bg-zinc-900/80 transition-all cursor-pointer border border-transparent hover:border-zinc-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Specs and Details */}
              <div className="space-y-4">
                <div className="h-44 overflow-hidden rounded-2xl bg-zinc-950 relative border border-zinc-900">
                  <img 
                    src={selectedBikeForDetails.image} 
                    alt={selectedBikeForDetails.model}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=600&auto=format&fit=crop";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent"></div>
                  <span className="absolute bottom-3 left-3 bg-orange-600 text-black text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-lg">
                    {selectedBikeForDetails.status}
                  </span>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                  <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-850">
                    <span className="text-[9px] text-zinc-500 block">ANO FABRICAÇÃO</span>
                    <span className="font-bold text-white text-sm">{selectedBikeForDetails.year}</span>
                  </div>
                  <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-850">
                    <span className="text-[9px] text-zinc-500 block">KM DA UNIDADE</span>
                    <span className="font-bold text-white text-sm">{(selectedBikeForDetails.km || 0).toLocaleString('pt-BR')} KM</span>
                  </div>
                </div>

                {/* Financial overview */}
                <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-900 space-y-2.5">
                  <span className="text-[9px] font-mono tracking-widest font-extrabold text-orange-500 uppercase block">Condições Financeiras Contratuais</span>
                  
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Valor de Caução / Entrada:</span>
                    <span className="text-emerald-400 font-extrabold font-mono">
                      {selectedBikeForDetails.entryFee ? selectedBikeForDetails.entryFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 350,00"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Parcela Semanal Fixa:</span>
                    <span className="text-orange-450 font-extrabold font-mono">
                      {selectedBikeForDetails.weeklyFee ? selectedBikeForDetails.weeklyFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : "R$ 150,00"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-zinc-400">Quantidade de Semanas Mínima:</span>
                    <span className="text-cyan-400 font-extrabold font-mono">
                      {selectedBikeForDetails.weeksCount ? `${selectedBikeForDetails.weeksCount} Semanas` : "12 Semanas"}
                    </span>
                  </div>
                </div>

                {/* Requirements / Ops detail */}
                <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-900 space-y-1.5">
                  <span className="text-[9px] font-mono tracking-widest font-bold text-zinc-450 uppercase block">Observações e Exigências</span>
                  <p className="text-xs text-zinc-350 leading-relaxed whitespace-pre-wrap">
                    {selectedBikeForDetails.description || "Sem requisitos adicionais. Necessário CNH categoria A ativa para retirada presencial na oficina."}
                  </p>
                </div>
              </div>

              {/* Right Column: Reservation / Registration block */}
              <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 space-y-5 flex flex-col justify-between">
                
                <div className="space-y-4">
                  <div className="border-b border-zinc-900 pb-3">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Controle de Reserva da Unidade
                    </h4>
                    <p className="text-[10px] text-zinc-500 mt-1">
                      A reserva garante a preferência de locação por 24 horas antes do veículo ser oferecido a outro motorista.
                    </p>
                  </div>

                  {/* Status alert box */}
                  {user?.cnh && user?.address && user?.email ? (
                    /* PROFILE COMPLETED SIGN */
                    <div className="space-y-4">
                      <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2">
                        <span className="text-[9px] font-mono text-emerald-400 font-extrabold uppercase tracking-widest block flex items-center gap-1.5">
                          <Check className="w-4 h-4 text-emerald-400" /> CADASTRO COMPLETO E LIBERADO!
                        </span>
                        <p className="text-[11px] text-zinc-300 leading-normal">
                          Suas credenciais foram validadas no banco de dados operacional. Você pode reservar esta motocicleta imediatamente.
                        </p>
                      </div>

                      <div className="space-y-2 bg-zinc-900/40 p-3.5 rounded-xl border border-zinc-900 font-mono text-[11px] text-zinc-400">
                        <div className="flex justify-between">
                          <span>CNH:</span>
                          <span className="text-white font-bold">{user.cnh}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>E-mail:</span>
                          <span className="text-white font-bold truncate max-w-[150px]">{user.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Endereço:</span>
                          <span className="text-white font-bold truncate max-w-[150px]">{user.address}</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* PROFILE INCOMPLETE TRIGGER FORM */
                    <div className="space-y-4">
                      <div className="p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-500 text-[11px] font-semibold leading-relaxed flex flex-col gap-1">
                        <span>⚠ Complete seu cadastro para reservar!</span>
                        <span className="text-zinc-400 font-normal text-[10px.5]">
                          Para concluir sua reserva de 24h, precisamos das informações regulamentares abaixo:
                        </span>
                      </div>

                      {saveProfileError && (
                        <div className="p-3 bg-red-950/25 border border-red-500/15 text-red-450 rounded-xl font-mono text-[10.5px]">
                          ⚠ {saveProfileError}
                        </div>
                      )}

                      {saveProfileSuccess && (
                        <div className="p-3 bg-emerald-950/25 border border-emerald-500/15 text-emerald-400 rounded-xl font-mono text-[10.5px]">
                          ✓ {saveProfileSuccess}
                        </div>
                      )}

                      <form onSubmit={handleCompleteProfile} className="space-y-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Número da CNH</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: 12345678901 (A)"
                            value={profileCnh}
                            onChange={(e) => setProfileCnh(e.target.value)}
                            className="w-full bg-zinc-900/80 border border-zinc-800 text-xs text-white rounded-xl p-2.5 outline-none focus:border-orange-500 font-mono"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">Endereço Completo</label>
                          <input
                            type="text"
                            required
                            placeholder="Ex: Av. Paulista, 1000 - São Paulo SP"
                            value={profileAddress}
                            onChange={(e) => setProfileAddress(e.target.value)}
                            className="w-full bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-300 rounded-xl p-2.5 outline-none focus:border-orange-500"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest block font-bold">E-mail de Contato</label>
                          <input
                            type="email"
                            required
                            placeholder="Ex: joao@exemplo.com"
                            value={profileEmail}
                            onChange={(e) => setProfileEmail(e.target.value)}
                            className="w-full bg-zinc-900/80 border border-zinc-800 text-xs text-zinc-300 rounded-xl p-2.5 outline-none focus:border-orange-500 font-mono"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-2 bg-zinc-900 hover:bg-zinc-850 hover:text-orange-400 border border-zinc-800 text-zinc-300 font-bold text-xs uppercase rounded-xl transition-all cursor-pointer font-mono"
                        >
                          Salvar e Completar Cadastro ✓
                        </button>
                      </form>
                    </div>
                  )}
                </div>

                {/* Primary Booking Button */}
                <div className="pt-4 border-t border-zinc-900">
                  {user?.cnh && user?.address && user?.email ? (
                    <button
                      onClick={handleReserveBike}
                      className="w-full py-3.5 bg-gradient-to-r from-red-650 to-orange-550 hover:from-red-600 hover:to-orange-500 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-red-500/10 animate-pulse"
                    >
                      <Check className="w-4 h-4 text-white" /> Quero Reservar (24 Horas)
                    </button>
                  ) : (
                    <button
                      disabled
                      className="w-full py-3.5 bg-zinc-900 border border-zinc-850 text-zinc-650 font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 cursor-not-allowed select-none"
                    >
                      Aguardando Conclusão do Cadastro
                    </button>
                  )}
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

      {/* GESTOR: Modal de Vínculo Rápido de Locatário + Cobranças */}
      {linkBike && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 overflow-y-auto backdrop-blur-sm">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-md p-6 space-y-5 shadow-2xl relative my-8 animate-in fade-in duration-200">
            <button 
              onClick={() => setLinkBike(null)}
              className="absolute right-4 top-4 p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-mono font-black text-orange-500 uppercase tracking-widest block mb-0.5">VÍNCULO DE LOCAÇÃO</span>
              <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <Bike className="w-5 h-5 text-orange-500" />
                Vincular Cliente / Alugar Moto
              </h3>
              <p className="text-xs text-zinc-500">Configure o cliente locatário e gere automaticamente as cobranças semanais.</p>
            </div>

            <div className="p-3.5 bg-zinc-900/60 rounded-2xl border border-zinc-800 space-y-2">
              <span className="text-[9px] font-mono text-zinc-400 font-bold block uppercase tracking-wider">MOTO RECONHECIDA</span>
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-850 flex-shrink-0">
                  <img src={linkBike.image} alt={linkBike.model} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white">{linkBike.brand} {linkBike.model}</h4>
                  <p className="text-[10px] font-mono text-[#00E5FF]">Placa: {linkBike.plate || "S/P"} | {linkBike.year}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono pt-1">
                <div className="bg-zinc-950/60 p-1.5 rounded border border-zinc-900 text-center">
                  <span className="text-zinc-500 text-[8px] block font-bold">ENTRADA</span>
                  <span className="font-extrabold text-emerald-400">R$ {Number(linkBike.entryFee ?? 350).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="bg-zinc-950/60 p-1.5 rounded border border-zinc-900 text-center">
                  <span className="text-zinc-500 text-[8px] block font-bold">SEMANAL</span>
                  <span className="font-extrabold text-orange-400">R$ {Number(linkBike.weeklyFee ?? 150).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="bg-zinc-950/60 p-1.5 rounded border border-zinc-900 text-center">
                  <span className="text-zinc-500 text-[8px] block font-bold">PRAZO</span>
                  <span className="font-extrabold text-cyan-400">{linkBike.weeksCount || 12} Sem.</span>
                </div>
              </div>
            </div>

            <form onSubmit={(e) => {
              e.preventDefault();
              if (!linkClientCpf) {
                alert("Por favor, selecione um cliente locatário.");
                return;
              }
              vincularMotoClienteECobrancas(linkBike, linkClientCpf, linkStartDate);
              setLinkBike(null);
            }} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">SELECIONE O CLIENTE LOCATÁRIO *</label>
                <select
                  required
                  value={linkClientCpf}
                  onChange={(e) => setLinkClientCpf(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-white rounded-xl p-2.5 text-xs outline-none"
                >
                  <option value="">-- Selecione o Cliente Cadastrado --</option>
                  {users.filter(u => u.role === 'locatario').map(u => (
                    <option key={u.cpf} value={u.cpf}>{u.name} (CPF: {u.cpf})</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-zinc-400 font-bold uppercase block">DATA DE INÍCIO DA LOCAÇÃO</label>
                <input
                  type="date"
                  required
                  value={linkStartDate}
                  onChange={(e) => setLinkStartDate(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800 text-xs text-white rounded-xl p-2.5 outline-none font-mono"
                />
              </div>

              <div className="pt-2 border-t border-zinc-900 flex justify-end gap-3.5">
                <button
                  type="button"
                  onClick={() => setLinkBike(null)}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 font-semibold rounded-xl text-xs transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl text-xs transition-all shadow-md"
                >
                  Confirmar Locação & Cobranças
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
