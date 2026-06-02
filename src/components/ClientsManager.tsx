import React, { useState, useEffect, useRef } from "react";
import { 
  Users, 
  UserPlus, 
  Search, 
  Phone, 
  MapPin, 
  FileText, 
  Calendar, 
  CheckCircle, 
  Edit3, 
  Trash2, 
  ShieldCheck, 
  FileSignature,
  Save,
  XCircle,
  UserCheck,
  Camera,
  Upload,
  Eye,
  RotateCw,
  Maximize2,
  FileSpreadsheet,
  RefreshCw,
  Grid,
  Bike,
  Copy,
  Check,
  Lock,
  DollarSign,
  Image,
  Laptop
} from "lucide-react";
import { UserAccount, Motorcycle, FineRecord } from "../types";

interface ClientsManagerProps {
  users?: UserAccount[];
  onRegisterUser: (newUser: UserAccount) => void;
  currentUser: UserAccount | null;
  onUpdateUserAccount: (updatedUser: UserAccount) => void;
  motorcycles?: Motorcycle[];
  fines?: FineRecord[];
}

// Camera capturing Modal Utility
interface WebcamCaptureModalProps {
  onClose: () => void;
  onCapture: (base64: string) => void;
  title: string;
}

function WebcamCaptureModal({ onClose, onCapture, title }: WebcamCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const startCamera = async () => {
    setIsLoading(true);
    setErrorMsg("");
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode,
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsLoading(false);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setErrorMsg(
        "Não foi possível acessar a câmera do dispositivo. Verifique as permissões de privacidade ou utilize a opção de anexar arquivo."
      );
      setIsLoading(false);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [facingMode]);

  const toggleFacingMode = () => {
    setFacingMode(prev => (prev === "user" ? "environment" : "user"));
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    
    // Create an offline canvas matching video size
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL("image/jpeg", 0.85);
      onCapture(base64);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-250">
      <div className="bg-zinc-950 border border-zinc-850 rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-950">
          <span className="text-xs font-mono font-bold text-orange-500 uppercase tracking-widest">OBTENÇÃO DIGITAL VIA CÂMERA</span>
          <h3 className="text-sm font-bold text-white font-mono">{title}</h3>
          <button 
            type="button" 
            onClick={onClose}
            className="text-zinc-500 hover:text-white font-bold p-1 cursor-pointer text-sm"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Streaming Canvas View */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] overflow-hidden">
          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 space-y-2 font-mono text-xs">
              <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
              <span>Iniciando sensor de câmera...</span>
            </div>
          )}

          {errorMsg ? (
            <div className="p-6 text-center space-y-4 max-w-md">
              <p className="text-amber-500 text-xs leading-relaxed font-mono">{errorMsg}</p>
              <button 
                type="button" 
                onClick={startCamera}
                className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-white rounded-lg text-[11px] font-mono font-bold border border-zinc-800"
              >
                Tentar Novamente
              </button>
            </div>
          ) : (
            <div className="w-full h-full relative flex items-center justify-center">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted
                className="w-full h-auto max-h-[60vh] object-cover scale-x-[-1]"
                style={{ transform: facingMode === "user" ? "scaleX(-1)" : "none" }}
              />
              
              {/* Overlay guides */}
              <div className="absolute inset-4 border border-dashed border-orange-500/45 pointer-events-none rounded-xl flex items-center justify-center">
                <span className="text-[10px] text-orange-400 bg-black/75 px-3 py-1 rounded-full font-mono uppercase font-bold tracking-wider">
                  Alinhe o documento/rosto aqui
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="p-5 border-t border-zinc-900 bg-zinc-950 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={toggleFacingMode}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 font-bold rounded-xl text-xs flex items-center gap-2 font-mono border border-zinc-850"
          >
            🔄 Girar Câmera ({facingMode === "user" ? "Frontal" : "Traseira"})
          </button>

          {!errorMsg && !isLoading && (
            <button
              type="button"
              onClick={capturePhoto}
              className="px-6 py-3 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-full text-xs flex items-center gap-2 font-mono shadow-lg shadow-orange-500/20 tracking-wider uppercase scale-110"
            >
              <Camera className="w-4 h-4" /> Capturar Foto
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-zinc-500 hover:text-zinc-300 font-bold rounded-xl text-xs font-mono uppercase"
          >
            Voltar
          </button>
        </div>

      </div>
    </div>
  );
}

// Lightbox viewer for documents
interface LightboxProps {
  url: string;
  title: string;
  onClose: () => void;
}

function MainLightbox({ url, title, onClose }: LightboxProps) {
  const [rotation, setRotation] = useState(0);

  const rotate = () => {
    setRotation(prev => (prev + 90) % 360);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-md animate-in fade-in duration-250">
      <div className="w-full max-w-2xl bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-950">
          <span className="text-[10px] font-mono text-cyan-400 font-bold uppercase tracking-widest bg-cyan-950/40 border border-cyan-900 px-2.5 py-1 rounded-md">Visualizador Integrado</span>
          <h3 className="text-xs font-mono font-bold text-white">{title}</h3>
          <button 
            onClick={onClose}
            className="text-zinc-400 hover:text-white font-mono text-sm px-2 py-1 leading-none cursor-pointer"
          >
            ✕ Fechar
          </button>
        </div>

        {/* Content canvas */}
        <div className="p-6 bg-black flex-1 flex items-center justify-center overflow-auto min-h-[400px]">
          <img 
            src={url} 
            alt={title}
            className="max-w-full max-h-[55vh] object-contain transition-transform duration-200 border border-zinc-800 rounded-lg shadow-2xl"
            style={{ transform: `rotate(${rotation}deg)` }}
            referrerPolicy="no-referrer"
          />
        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-zinc-900 bg-zinc-950 flex items-center justify-between gap-3 font-mono text-xs text-zinc-400">
          <button
            onClick={rotate}
            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-850 hover:text-white rounded-xl flex items-center gap-2 text-zinc-300 cursor-pointer border border-zinc-850 text-[11px]"
          >
            <RotateCw className="w-3.5 h-3.5 text-orange-500" /> Rotacionar Documento
          </button>

          <a
            href={url}
            download={`MMotos-${title.replace(/\s+/g, "_")}.jpg`}
            className="px-3.5 py-2 bg-[#00E5FF]/20 text-[#00E5FF] hover:bg-[#00E5FF]/35 rounded-xl block text-[11px] font-bold"
          >
            💾 Salvar Imagem
          </a>

          <button
            onClick={onClose}
            className="px-3 py-1 bg-zinc-900 hover:bg-zinc-850 rounded-lg text-[10px] uppercase cursor-pointer text-zinc-500 hover:text-zinc-300"
          >
            Sair
          </button>
        </div>

      </div>
    </div>
  );
}

// Helper to generate synchronized installments
function generateInstallments(total: number, paidCount: number, currentClientInstallments: any[] = []): any[] {
  const result: any[] = [];
  const baseDate = new Date();
  
  // Set start of contract 16 weeks ago if paid count is 16
  baseDate.setDate(baseDate.getDate() - (paidCount * 7));

  for (let i = 1; i <= total; i++) {
    const dueDate = new Date(baseDate);
    dueDate.setDate(baseDate.getDate() + ((i - 1) * 7));
    const dateFormatted = dueDate.toISOString().split('T')[0];
    
    const existing = currentClientInstallments.find((inst: any) => inst.number === i);
    
    result.push({
      id: existing?.id || `inst-${i}-${Math.random().toString(36).substr(2, 5)}`,
      number: i,
      dueDate: existing?.dueDate || dateFormatted,
      value: existing?.value || 150.00,
      status: i <= paidCount ? 'Pago' : 'A Pagar',
      pixCopyPaste: existing?.pixCopyPaste || `00020101021226550014br.gov.bcb.text2533moraismayk3@gmail.com (MMotos Parcela #${i})52040000530398654006150.005802BR5906MMOTOS6009SAO PAULO62070503***6304`,
      paymentDate: i <= paidCount ? (existing?.paymentDate || dateFormatted) : undefined,
      paidValue: i <= paidCount ? (existing?.paidValue || 150.00) : undefined,
    });
  }
  return result;
}

export default function ClientsManager({ 
  users = [], 
  onRegisterUser, 
  currentUser, 
  onUpdateUserAccount,
  motorcycles = [],
  fines = []
}: ClientsManagerProps) {
  
  const isGestor = currentUser?.role === 'gestor';
  
  // Tabs for manager: 'list' | 'form'
  const [activeTab, setActiveTab] = useState<'list' | 'form'>(isGestor ? 'list' : 'form');
  const [editingClientCpf, setEditingClientCpf] = useState<string | null>(null);
  const [locatarioSubView, setLocatarioSubView] = useState<'hub' | 'profile'>('hub');
  const [photoSelectorFor, setPhotoSelectorFor] = useState<'cnh' | 'selfie' | 'address' | null>(null);

  // Form states matching structural specifications:
  const [name, setName] = useState("");
  const [rg, setRg] = useState("");
  const [cpf, setCpf] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [cnh, setCnh] = useState("");
  const [cnhValidity, setCnhValidity] = useState("");
  
  // Base64 document attachment states
  const [cnhPhoto, setCnhPhoto] = useState("");
  const [selfiePhoto, setSelfiePhoto] = useState("");
  const [addressProofPhoto, setAddressProofPhoto] = useState("");

  // System credentials setup
  const [password, setPassword] = useState("123456");
  const [role, setRole] = useState<'gestor' | 'locatario'>('locatario');

  // Search input and response handling
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [financeTotal, setFinanceTotal] = useState<number>(96);
  const [financePaid, setFinancePaid] = useState<number>(16);

  // Webcam capturing states
  const [activeCamRequestType, setActiveCamRequestType] = useState<'cnh' | 'selfie' | 'address' | null>(null);

  // Lightbox view state
  const [currentLightbox, setCurrentLightbox] = useState<{ url: string; title: string } | null>(null);

  // Clipboard copy state for PIX Copia e Cola
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Populate form if tenant is editing their own profile or when client changes
  useEffect(() => {
    if (!isGestor && currentUser) {
      // Find full record from the state users list to synchronize updates
      const fullRecord = users.find(u => u.cpf.replace(/\D/g, "") === currentUser.cpf.replace(/\D/g, "")) || currentUser;
      setName(fullRecord.name || "");
      setRg(fullRecord.rg || "");
      setCpf(fullRecord.cpf || "");
      setAddress(fullRecord.address || "");
      setPhone(fullRecord.phone || "");
      setCnh(fullRecord.cnh || "");
      setCnhValidity(fullRecord.cnhValidity || "");
      setCnhPhoto(fullRecord.cnhPhoto || "");
      setSelfiePhoto(fullRecord.selfiePhoto || "");
      setAddressProofPhoto(fullRecord.addressProofPhoto || "");
    }
  }, [currentUser, users, isGestor]);

  const formatCPF = (v: string) => {
    v = v.replace(/\D/g, "");
    if (v.length <= 11) {
      v = v.replace(/(\d{3})(\d)/, "$1.$2");
      v = v.replace(/(\d{3})(\d)/, "$1.$2");
      v = v.replace(/(\d{3})(\d{1,2})$/, "$1-$2");
    }
    return v;
  };

  const formatPhone = (v: string) => {
    v = v.replace(/\D/g, "");
    if (v.length <= 11) {
      v = v.replace(/(\d{2})(\d)/, "($1) $2");
      v = v.replace(/(\d{5})(\d)/, "$1-$2");
    }
    return v;
  };

  // Switch to edit a specific client (Gestor only)
  const handleEditClick = (client: UserAccount) => {
    setEditingClientCpf(client.cpf);
    setName(client.name || "");
    setRg(client.rg || "");
    setCpf(client.cpf || "");
    setAddress(client.address || "");
    setPhone(client.phone || "");
    setCnh(client.cnh || "");
    setCnhValidity(client.cnhValidity || "");
    setRole(client.role || 'locatario');
    setPassword(client.password || "123456");
    setCnhPhoto(client.cnhPhoto || "");
    setSelfiePhoto(client.selfiePhoto || "");
    setAddressProofPhoto(client.addressProofPhoto || "");
    setFinanceTotal(client.financeTotal ?? 96);
    setFinancePaid(client.financePaid ?? 16);
    setActiveTab('form');
    setErrorMsg("");
    setSuccessMsg("");
  };

  const resetForm = () => {
    setEditingClientCpf(null);
    setName("");
    setRg("");
    setCpf("");
    setAddress("");
    setPhone("");
    setCnh("");
    setCnhValidity("");
    setPassword("123456");
    setRole("locatario");
    setCnhPhoto("");
    setSelfiePhoto("");
    setAddressProofPhoto("");
    setFinanceTotal(96);
    setFinancePaid(16);
    setErrorMsg("");
    setSuccessMsg("");
  };

  // Handle standard local file upload fallback converting directly to Base64
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'cnh' | 'selfie' | 'address') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      if (type === 'cnh') setCnhPhoto(base64String);
      if (type === 'selfie') setSelfiePhoto(base64String);
      if (type === 'address') setAddressProofPhoto(base64String);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name || !cpf || !phone) {
      setErrorMsg("Nome, CPF e Telefone são de preenchimento obrigatório.");
      return;
    }

    const cleanCpf = cpf.replace(/\D/g, "");
    if (cleanCpf.length < 11) {
      setErrorMsg("CPF inválido. Certifique-se de digitar os 11 números.");
      return;
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      setErrorMsg("Telefone informado é inválido.");
      return;
    }

    // Fetch existing installments if editing
    const currentClient = users.find(u => u.cpf.replace(/\D/g, "") === cleanCpf);
    const existingInstallments = currentClient?.installments || [];

    // Assemble completed structural profile representation with attached document strings
    const accountData: UserAccount = {
      name,
      cpf: formatCPF(cleanCpf),
      phone: formatPhone(cleanPhone),
      rg,
      address,
      cnh,
      cnhValidity,
      role,
      password,
      cnhPhoto,
      selfiePhoto,
      addressProofPhoto,
      financeTotal: Number(financeTotal),
      financePaid: Number(financePaid),
      installments: generateInstallments(Number(financeTotal), Number(financePaid), existingInstallments)
    };

    if (isGestor) {
      if (editingClientCpf) {
        // Edit flow
        onUpdateUserAccount(accountData);
        setSuccessMsg("Dados consolidados do cliente atualizados com sucesso!");
        setTimeout(() => {
          resetForm();
          setActiveTab('list');
        }, 1500);
      } else {
        // Register flow - check duplication base-level
        const exists = users.some(u => u.cpf.replace(/\D/g, "") === cleanCpf);
        if (exists) {
          setErrorMsg("Este CPF já está cadastrado no sistema.");
          return;
        }
        onRegisterUser(accountData);
        setSuccessMsg("Novo locatário cadastrado com sucesso com documentos anexados!");
        setTimeout(() => {
          resetForm();
          setActiveTab('list');
        }, 1500);
      }
    } else {
      // Locatário flow editing their own profile
      onUpdateUserAccount(accountData);
      setSuccessMsg("Seu cadastro foi salvo com fotos de documentos anexadas!");
      setTimeout(() => {
        setSuccessMsg("");
        setLocatarioSubView('hub');
      }, 1500);
    }
  };

  // Search filter options
  const filteredUsers = users.filter(usr => {
    const matchesSearch = 
      usr.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      usr.cpf.includes(searchTerm) ||
      (usr.rg && usr.rg.includes(searchTerm)) ||
      usr.phone.includes(searchTerm);
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Banner / Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">IDENTIDADE E CONTROLES CADASTRADOS</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
            {isGestor ? (
              <>Painel de <span className="text-orange-500">Locatários</span></>
            ) : (
              <>Minha <span className="text-orange-500">Ficha de Locatário</span></>
            )}
          </h1>
          <p className="text-xs text-zinc-400">
            {isGestor 
              ? "Gerencie fichas documentais, fotos de rosto/selfies com CNH, comprovantes de residência e libere acesso a motos e aplicativo."
              : "Preencha seus dados cadastrais obrigatórios e anexe fotos dos seus documentos utilizando a câmera de seu celular ou escolhendo arquivos da sua galeria."
            }
          </p>
        </div>

        {/* Action button inside banner for gestor */}
        {isGestor && activeTab === 'list' && (
          <button
            onClick={() => {
              resetForm();
              setActiveTab('form');
            }}
            className="whitespace-nowrap px-4 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider shadow-lg shadow-orange-500/10 self-start md:self-center font-mono"
          >
            <UserPlus className="w-4 h-4" /> Cadastrar Novo
          </button>
        )}
      </div>

      {!isGestor && locatarioSubView === 'hub' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Welcome and Status Header */}
          {(() => {
            const fullRecord = (users.find(u => u.cpf.replace(/\D/g, "") === currentUser?.cpf?.replace(/\D/g, "")) || currentUser || { name: "", cpf: "", phone: "", role: "locatario" }) as UserAccount;
            
            // Check completeness
            const hasName = !!fullRecord.name;
            const hasCpf = !!fullRecord.cpf;
            const hasCnh = !!fullRecord.cnh;
            const hasCnhValidity = !!fullRecord.cnhValidity;
            const hasPhone = !!fullRecord.phone;
            const hasAddress = !!fullRecord.address;
            const hasCnhPhoto = !!fullRecord.cnhPhoto;
            const hasSelfie = !!fullRecord.selfiePhoto;
            const hasAddressProof = !!fullRecord.addressProofPhoto;

            const isCompleted = hasName && hasCpf && hasCnh && hasCnhValidity && hasPhone && hasAddress && hasCnhPhoto && hasSelfie && hasAddressProof;

            let completionPercent = 0;
            if (hasName) completionPercent += 10;
            if (hasCpf) completionPercent += 10;
            if (hasCnh) completionPercent += 10;
            if (hasCnhValidity) completionPercent += 10;
            if (hasPhone) completionPercent += 10;
            if (hasAddress) completionPercent += 10;
            if (hasCnhPhoto) completionPercent += 15;
            if (hasSelfie) completionPercent += 15;
            if (hasAddressProof) completionPercent += 10;

            return (
              <>
                <div className="bg-gradient-to-br from-zinc-950 via-zinc-950 to-zinc-900/60 p-6 rounded-3xl border border-zinc-900 space-y-4 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/5 rounded-full filter blur-3xl pointer-events-none"></div>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-orange-500 font-extrabold tracking-widest block uppercase">PAINEL OPERACIONAL DOCS</span>
                      <h2 className="text-xl font-bold font-display text-white">Olá, <span className="text-orange-500">{fullRecord.name || "Locatário"}</span>!</h2>
                      <p className="text-xs text-zinc-400 font-sans">Gerencie todos os seus dados cadastrais, acompanhe sua moto vinculada e faturas semanais em um só lugar.</p>
                    </div>
                    
                    <div>
                      {isCompleted ? (
                        <div className="px-4 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center gap-2 text-xs font-bold font-mono">
                          <CheckCircle className="w-4 h-4" /> CADASTRO COMPLETO
                        </div>
                      ) : (
                        <div className="px-4 py-2 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center gap-2 text-xs font-bold font-mono">
                          <RefreshCw className="w-4 h-4 animate-spin shrink-0" style={{ animationDuration: '3s' }} /> CADASTRO PENDENTE ({completionPercent}%)
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                      <span>Progresso do Cadastro</span>
                      <span>{completionPercent}% completo</span>
                    </div>
                    <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-orange-500 to-emerald-400 h-2 transition-all duration-500" 
                        style={{ width: `${completionPercent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Grid of Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {/* CARD 1: MEU CADASTRO (PERSONAL & DOCUMENTS) */}
                  <div 
                    onClick={() => { setLocatarioSubView('profile'); }}
                    className="bg-zinc-950 p-5 rounded-3xl border border-zinc-900 hover:border-orange-500/40 hover:bg-zinc-900/10 cursor-pointer transition-all flex flex-col justify-between shadow-lg group select-none relative overflow-hidden"
                  >
                    <div className="absolute top-4 right-4 text-zinc-650 group-hover:text-orange-500 transition-colors">
                      <Edit3 className="w-4 h-4" />
                    </div>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-500">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">MEUS DADOS</span>
                          <h3 className="text-sm font-extrabold text-white font-sans">Meu Cadastro & Fotos</h3>
                        </div>
                      </div>

                      <div className="space-y-2 text-xs font-mono bg-zinc-900/30 p-3 rounded-xl border border-zinc-900/60">
                        <div className="flex justify-between">
                          <span className="text-zinc-500">CPF:</span>
                          <span className="text-zinc-300">{fullRecord.cpf || "Não Informado"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">WhatsApp:</span>
                          <span className="text-zinc-300">{fullRecord.phone || "Não Informado"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">CNH:</span>
                          <span className="text-zinc-300">{(fullRecord.cnh || "Não Informada") + (fullRecord.cnhValidity ? ` (${fullRecord.cnhValidity})` : "")}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Fotos:</span>
                          <span className="text-zinc-300">
                            {(() => {
                              const picsList = [];
                              if (hasCnhPhoto) picsList.push("CNH");
                              if (hasSelfie) picsList.push("Selfie");
                              if (hasAddressProof) picsList.push("Comprovante");
                              return picsList.length > 0 ? picsList.join(", ") : "Nenhuma enviada";
                            })()}
                          </span>
                        </div>
                      </div>

                      {!isCompleted && (
                        <div className="text-[10px] text-amber-500 font-mono flex items-center gap-1.5 pt-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping"></span>
                          <span>Anexe fotos e todos os dados. Clique para preencher!</span>
                        </div>
                      )}
                    </div>
                    <div className="pt-4 mt-4 border-t border-zinc-900 flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-500 group-hover:text-orange-400">Preencher Cadastro / Fotos ✎</span>
                      <span className="text-[9px] font-mono text-zinc-650 font-bold uppercase">MMOTOS APP</span>
                    </div>
                  </div>

                  {/* CARD 2: MINHA MOTOCICLETA VINCULADA */}
                  {(() => {
                    const normalizedUserCpf = currentUser?.cpf ? currentUser.cpf.replace(/\D/g, "") : "";
                    const linkedBike = normalizedUserCpf 
                      ? motorcycles.find(m => m.reservedByCpf?.replace(/\D/g, "") === normalizedUserCpf)
                      : null;

                    return (
                      <div className="bg-zinc-950 p-5 rounded-3xl border border-zinc-900 flex flex-col justify-between shadow-lg relative overflow-hidden">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                              <Bike className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">LOCAÇÃO ATIVA</span>
                              <h3 className="text-sm font-extrabold text-white">Minha Motocicleta</h3>
                            </div>
                          </div>

                          {linkedBike ? (
                            <div className="space-y-3">
                              <div className="flex gap-3 items-center">
                                <div className="h-10 w-10 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0 flex items-center justify-center">
                                  <img src={linkedBike.image} alt={linkedBike.model} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                </div>
                                <div className="truncate">
                                  <h4 className="text-xs font-bold text-white truncate">{linkedBike.brand} {linkedBike.model}</h4>
                                  <span className="text-[9px] font-mono font-black text-[#00E5FF] tracking-wider bg-cyan-950/40 px-1.5 py-0.5 rounded border border-cyan-900/60 uppercase">PLACA: {linkedBike.plate || "S/P"}</span>
                                </div>
                              </div>
                              <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-zinc-900/30 p-2.5 rounded-xl border border-zinc-900 text-zinc-300">
                                <div>Semanal: <strong>R$ {linkedBike.weeklyFee || 150}</strong></div>
                                <div>Adesão: <strong>R$ {linkedBike.entryFee || 350}</strong></div>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 bg-zinc-900/30 border border-zinc-900 text-center rounded-xl font-mono text-[11px] text-zinc-500 space-y-2">
                              <span>Nenhuma moto vinculada ainda.</span>
                              <p className="text-[9px] text-zinc-650">Acesse "Catálogo & Reservas" para fazer uma reserva.</p>
                            </div>
                          )}
                        </div>
                        <div className="pt-4 mt-4 border-t border-zinc-905 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                          <span>Identificador: {linkedBike ? linkedBike.id : "Nenhum"}</span>
                          <span className="text-[9px] font-bold text-zinc-700 uppercase">SUA FROTA</span>
                        </div>
                      </div>
                    );
                  })()}

                  {/* CARD 3: BOLETO SEMANAL & PARCELAS */}
                  {(() => {
                    const installments = fullRecord?.installments || [];
                    const pendingInsts = installments.filter(i => i.status === 'A Pagar');
                    const nextInstallment = [...installments].sort((a,b) => a.number - b.number).find(i => i.status === 'A Pagar');

                    return (
                      <div className="bg-zinc-950 p-5 rounded-3xl border border-zinc-900 flex flex-col justify-between shadow-lg relative overflow-hidden">
                        <div className="space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                              <DollarSign className="w-5 h-5" />
                            </div>
                            <div>
                              <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">FINANCEIRO</span>
                              <h3 className="text-sm font-extrabold text-white">Financeiro & Parcelas</h3>
                            </div>
                          </div>

                          {installments.length > 0 ? (
                            <div className="space-y-3">
                              <div className="flex justify-between items-center text-xs font-mono">
                                <span className="text-zinc-500">Pendentes:</span>
                                <span className="text-orange-400 font-extrabold">{pendingInsts.length} de {installments.length}</span>
                              </div>

                              {nextInstallment ? (
                                <div className="bg-emerald-950/10 p-3 rounded-xl border border-emerald-900/30 space-y-2">
                                  <div className="flex justify-between text-[11px] font-mono">
                                    <span className="text-zinc-400">Próxima Parcela (#{nextInstallment.number})</span>
                                    <span className="text-white font-extrabold">R$ {Number(nextInstallment.value).toFixed(2)}</span>
                                  </div>
                                  <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                                    <span>Vencimento:</span>
                                    <span className="text-zinc-300 font-bold">{nextInstallment.dueDate.split("-").reverse().join("/")}</span>
                                  </div>
                                </div>
                              ) : (
                                <div className="p-2.5 bg-emerald-500/5 text-emerald-400 text-[10px] font-mono text-center rounded-xl border border-emerald-500/10">
                                  ✓ Todas as parcelas pagas! Parabéns!
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-4 bg-zinc-900/30 border border-zinc-900 text-center rounded-xl font-mono text-[11px] text-zinc-505">
                              Nenhuma cobrança ativa cadastrada ainda.
                            </div>
                          )}
                        </div>
                        <div className="pt-4 mt-4 border-t border-zinc-900 flex items-center justify-between text-xs text-zinc-500 font-mono">
                          <span>Boletos Ativos: {pendingInsts.length}</span>
                          <span className="text-[9px] font-bold text-zinc-700 uppercase">COBRANÇA VIA PIX</span>
                        </div>
                      </div>
                    );
                  })()}

                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Tabs selector for gestor */}
      {isGestor && (
        <div className="flex border-b border-zinc-900 gap-2">
          <button
            onClick={() => {
              resetForm();
              setActiveTab('list');
            }}
            className={`px-4 py-2.5 font-mono text-xs font-bold border-b-2 transition-all ${
              activeTab === 'list' 
                ? 'border-orange-500 text-white' 
                : 'border-transparent text-zinc-500 hover:text-zinc-400'
            }`}
          >
            📋 Lista de Clientes ({users.length})
          </button>
          <button
            onClick={() => {
              resetForm();
              setActiveTab('form');
            }}
            className={`px-4 py-2.5 font-mono text-xs font-bold border-b-2 transition-all ${
              activeTab === 'form' 
                ? 'border-orange-500 text-white' 
                : 'border-transparent text-zinc-500 hover:text-zinc-400'
            }`}
          >
            {editingClientCpf ? "📝 Editar Cadastro" : "➕ Novo Cadastro"}
          </button>
        </div>
      )}

      {/* List Tab Container (Gestor only) */}
      {isGestor && activeTab === 'list' && (
        <div className="space-y-4">
          <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md">
            <div className="relative flex-1 w-full max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Pesquisar por nome, CPF, RG ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full h-11 bg-zinc-900/30 border border-zinc-850 focus:border-orange-500 text-white rounded-xl pl-10 pr-4 text-xs outline-none transition-all placeholder-zinc-500 font-mono"
              />
            </div>
            <div className="text-[10px] font-mono text-zinc-400 uppercase font-extrabold tracking-widest bg-zinc-900/40 border border-zinc-850 px-3 py-1.5 rounded-lg text-xs">
              {filteredUsers.length} Fichas Cadastradas
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredUsers.map((item, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-950 border border-zinc-900/80 rounded-2xl p-5 space-y-4 hover:border-zinc-805 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-zinc-900 pb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-500 font-black font-mono">
                        {item.name[0]?.toUpperCase() || "C"}
                      </div>
                      <div>
                        <span className="font-bold text-white block text-sm leading-tight">{item.name}</span>
                        <span className="text-[10px] text-zinc-500 font-mono tracking-wider uppercase block mt-1">
                          {item.role === 'gestor' ? '🔒 GESTOR/ADMIN' : '👤 LOCATÁRIO'}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleEditClick(item)}
                      className="p-2 bg-zinc-900 hover:bg-orange-500 hover:text-black hover:border-orange-500 rounded-xl text-zinc-300 border border-zinc-800 transition-all cursor-pointer font-bold flex items-center gap-1.5 text-[11px] font-mono"
                      title="Editar cadastro do cliente"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Editar
                    </button>
                  </div>

                  {/* Document specifications grid */}
                  <div className="grid grid-cols-2 gap-3 font-mono text-[11px] bg-zinc-900/30 p-3 rounded-xl border border-zinc-900">
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-zinc-500 block uppercase">CPF</span>
                      <span className="font-bold text-zinc-200 block truncate">{item.cpf || "Não Informado"}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-zinc-500 block uppercase">RG</span>
                      <span className="font-bold text-zinc-200 block truncate">{item.rg || "Não Informado"}</span>
                    </div>
                    <div className="space-y-0.5 col-span-2">
                      <span className="text-[8px] text-zinc-500 block uppercase">Endereço</span>
                      <span className="font-bold text-zinc-300 block truncate" title={item.address}>{item.address || "Não Informado"}</span>
                    </div>
                    <div className="space-y-0.5 mt-0.5">
                      <span className="text-[8px] text-zinc-500 block uppercase">Registro CNH</span>
                      <span className="font-bold text-zinc-200 block truncate">{item.cnh || "Não Informado"}</span>
                    </div>
                    <div className="space-y-0.5 mt-0.5">
                      <span className="text-[8px] text-zinc-500 block uppercase">Validade CNH</span>
                      <span className="font-bold text-orange-400 block truncate">{item.cnhValidity || "Não Informado"}</span>
                    </div>
                  </div>

                  {/* ANEXOS DE FOTOS E DOCUMENTOS */}
                  <div className="space-y-2 pt-2 border-t border-zinc-900">
                    <span className="text-[9px] font-mono text-zinc-400 font-bold uppercase tracking-wider block">📁 Anexos do Cliente (Clique para Ver ou Rotacionar)</span>
                    <div className="grid grid-cols-3 gap-2">
                      
                      {/* CNH Box Attachment */}
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-zinc-500 block">FOTO CNH</span>
                        {item.cnhPhoto ? (
                          <div 
                            onClick={() => setCurrentLightbox({ url: item.cnhPhoto!, title: `FOTO DA CNH (Cliente: ${item.name})` })}
                            className="h-16 rounded-xl border border-zinc-800 bg-zinc-900 p-0.5 overflow-hidden relative cursor-pointer group hover:border-[#00E5FF]/50 transition-all"
                          >
                            <img src={item.cnhPhoto} alt="CNH" className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-all" referrerPolicy="no-referrer" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/60 text-[8px] text-center text-cyan-400 font-mono py-0.5 flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                              <Eye className="w-2.5 h-2.5" /> Ampliar
                            </div>
                          </div>
                        ) : (
                          <div className="h-16 rounded-xl border border-dashed border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-zinc-650">
                            <span className="text-[10px] font-mono uppercase font-black text-red-500">Pendente</span>
                          </div>
                        )}
                      </div>

                      {/* Selfie Box Attachment */}
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-zinc-500 block">ROSTO + CNH</span>
                        {item.selfiePhoto ? (
                          <div 
                            onClick={() => setCurrentLightbox({ url: item.selfiePhoto!, title: `SELFIE COM CNH (Cliente: ${item.name})` })}
                            className="h-16 rounded-xl border border-zinc-800 bg-zinc-900 p-0.5 overflow-hidden relative cursor-pointer group hover:border-[#00E5FF]/50 transition-all"
                          >
                            <img src={item.selfiePhoto} alt="Selfie" className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-all" referrerPolicy="no-referrer" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/60 text-[8px] text-center text-cyan-400 font-mono py-0.5 flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                              <Eye className="w-2.5 h-2.5" /> Ampliar
                            </div>
                          </div>
                        ) : (
                          <div className="h-16 rounded-xl border border-dashed border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-zinc-650">
                            <span className="text-[10px] font-mono uppercase font-black text-red-500">Pendente</span>
                          </div>
                        )}
                      </div>

                      {/* Address Proof Attachment */}
                      <div className="space-y-1">
                        <span className="text-[8px] font-mono text-zinc-500 block">COMP. ENDEREÇO</span>
                        {item.addressProofPhoto ? (
                          <div 
                            onClick={() => setCurrentLightbox({ url: item.addressProofPhoto!, title: `COMPROVANTE DE ENDEREÇO (Cliente: ${item.name})` })}
                            className="h-16 rounded-xl border border-zinc-800 bg-zinc-900 p-0.5 overflow-hidden relative cursor-pointer group hover:border-[#00E5FF]/50 transition-all"
                          >
                            <img src={item.addressProofPhoto} alt="Comprovante" className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-all" referrerPolicy="no-referrer" />
                            <div className="absolute inset-x-0 bottom-0 bg-black/60 text-[8px] text-center text-cyan-400 font-mono py-0.5 flex items-center justify-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                              <Eye className="w-2.5 h-2.5" /> Ampliar
                            </div>
                          </div>
                        ) : (
                          <div className="h-16 rounded-xl border border-dashed border-zinc-800 bg-zinc-950 flex flex-col items-center justify-center text-zinc-650">
                            <span className="text-[10px] font-mono uppercase font-black text-red-500">Pendente</span>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>

                </div>

                <div className="pt-2.5 mt-3 border-t border-zinc-900/50 flex items-center justify-between text-xs">
                  <a 
                    href={`https://wa.me/${item.phone.replace(/\D/g, "")}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-zinc-400 hover:text-emerald-400 font-mono text-[11px] transition-colors bg-zinc-900/50 px-2 py-1 rounded"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{item.phone || "Sem Celular"}</span>
                  </a>
                  <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-zinc-650">
                    MOTO CLUB APP
                  </span>
                </div>
              </div>
            ))}

            {filteredUsers.length === 0 && (
              <div className="col-span-2 p-12 bg-zinc-950 border border-zinc-900 text-center rounded-3xl flex flex-col items-center justify-center space-y-2">
                <Search className="w-8 h-8 text-zinc-600 mb-1" />
                <p className="text-zinc-500 text-xs font-mono">Nenhum locatário localizado correspondente nos registros.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form Tab (Either locatario editing themselves, or gestor registering / editing someone) */}
      {((isGestor && activeTab === 'form') || (!isGestor && locatarioSubView === 'profile')) && (
        <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-3xl p-5 md:p-6 space-y-6 shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 font-mono">
              <FileSignature className="w-4 h-4 text-orange-500" /> 
              {isGestor 
                ? (editingClientCpf ? "Especificação de Ficha de Cliente" : "Novo Cadastro de Cliente") 
                : "Seu Cadastro & Fotos de Documentação"
              }
            </h3>
            {isGestor && editingClientCpf && (
              <button 
                type="button" 
                onClick={() => { resetForm(); setActiveTab('list'); }}
                className="px-3 py-1 bg-zinc-900 border border-zinc-805 text-zinc-400 hover:text-white rounded-lg text-[10px] font-mono uppercase font-bold flex items-center gap-1 cursor-pointer"
              >
                ✕ Cancelar Edição
              </button>
            )}
            {!isGestor && (
              <button 
                type="button" 
                onClick={() => { setLocatarioSubView('hub'); setErrorMsg(""); setSuccessMsg(""); }}
                className="px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-350 hover:text-white rounded-xl text-[10px] font-mono uppercase font-bold flex items-center gap-1 cursor-pointer transition-all"
              >
                ← Voltar ao Hub
              </button>
            )}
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

          {/* Form input sections */}
          <div className="space-y-5">
            
            {/* INFORMAÇÕES DA MOTO E COBRANÇAS DO LOCATÁRIO */}
            {!isGestor && (
              <div className="space-y-5">
                {/* 1. Card da Moto Vinculada */}
                <div className="bg-zinc-900/60 border border-zinc-850 p-5 rounded-3xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full filter blur-2xl pointer-events-none"></div>
                  
                  <span className="text-[10px] font-mono text-orange-500 font-extrabold tracking-widest block uppercase mb-1">DETALHES DA LOCAÇÃO ATIVA</span>
                  <h4 className="text-base font-display font-bold text-white flex items-center gap-2">
                    <Bike className="w-5 h-5 text-orange-500" /> Minha Motocicleta Vinculada
                  </h4>
                  
                  {(() => {
                    const normalizedUserCpf = currentUser?.cpf ? currentUser.cpf.replace(/\D/g, "") : "";
                    const linkedBike = normalizedUserCpf 
                      ? motorcycles.find(m => m.reservedByCpf?.replace(/\D/g, "") === normalizedUserCpf)
                      : null;

                    if (linkedBike) {
                      return (
                        <div className="mt-4 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between border-t border-zinc-900/80 pt-4">
                          <div className="flex items-center gap-3.5">
                            <div className="h-14 w-14 rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-850 flex-shrink-0 flex items-center justify-center">
                              <img 
                                src={linkedBike.image} 
                                alt={linkedBike.model} 
                                className="w-full h-full object-cover" 
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1558981806-ec527fa84c39?q=80&w=300&auto=format&fit=crop";
                                }}
                              />
                            </div>
                            <div>
                              <h5 className="text-sm font-bold text-white leading-tight">{linkedBike.brand} {linkedBike.model}</h5>
                              <p className="text-[11px] font-mono text-zinc-400 mt-1 flex flex-wrap gap-2 items-center">
                                <span className="bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-850 font-black text-[#00E5FF] uppercase">PLACA: {linkedBike.plate || "S/P"}</span>
                                <span>•</span>
                                <span>Ano: {linkedBike.year}</span>
                                <span>•</span>
                                <span>KM: {(linkedBike.km || 0).toLocaleString('pt-BR')}</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-3 text-right">
                            <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-900/80 text-center min-w-[80px]">
                              <span className="text-[8px] text-zinc-500 block font-mono font-bold uppercase tracking-wider">Adesão/Entrada</span>
                              <span className="text-xs font-mono font-extrabold text-emerald-400">
                                {Number(linkedBike.entryFee || 350).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            </div>
                            <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-900/80 text-center min-w-[80px]">
                              <span className="text-[8px] text-zinc-500 block font-mono font-bold uppercase tracking-wider">Semanal (Taxa)</span>
                              <span className="text-xs font-mono font-extrabold text-orange-400">
                                {Number(linkedBike.weeklyFee || 150).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </span>
                            </div>
                            <div className="bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-900/80 text-center min-w-[80px]">
                              <span className="text-[8px] text-zinc-500 block font-mono font-bold uppercase tracking-wider font-extrabold">Período</span>
                              <span className="text-xs font-mono font-extrabold text-[#00E5FF]">{linkedBike.weeksCount || 12} Sem.</span>
                            </div>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div className="mt-3 p-4 bg-zinc-900/30 border border-zinc-900 rounded-2xl text-center space-y-1">
                          <p className="text-xs text-zinc-400 font-mono">Nenhuma motocicleta está vinculada à sua conta no momento.</p>
                          <p className="text-[10px] text-zinc-500">Para iniciar uma locação, acesse a aba <strong className="text-orange-500 font-bold">"Catálogo & Reservas"</strong>, selecione a moto desejada e faça a solicitação/assinatura do contrato.</p>
                        </div>
                      );
                    }
                  })()}
                </div>

                {/* 2. Histórico de Parcelas e Cobranças */}
                <div className="bg-zinc-900/60 border border-zinc-850 p-5 rounded-3xl space-y-4">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-500 font-extrabold tracking-widest block uppercase mb-1">FINANCEIRO E BOLETOS</span>
                    <h4 className="text-base font-display font-bold text-white flex items-center gap-2">
                      <Grid className="w-5 h-5 text-emerald-500" /> Minhas Parcelas & Cobranças Semanais
                    </h4>
                    <p className="text-[11px] text-zinc-500 mt-1">Acompanhe as próximas parcelas da sua locação e histórico de pagamentos.</p>
                  </div>

                  {(() => {
                    const fullRecord = users.find(u => u.cpf.replace(/\D/g, "") === currentUser?.cpf?.replace(/\D/g, "")) || currentUser;
                    const installments = fullRecord?.installments || [];

                    if (installments.length > 0) {
                      const paidInsts = installments.filter(i => i.status === 'Pago');
                      const pendingInsts = installments.filter(i => i.status === 'A Pagar');
                      const paidTotal = paidInsts.reduce((acc, currentInst) => acc + currentInst.value, 0);

                      return (
                        <div className="space-y-3">
                          {/* Resumo Financeiro */}
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-1">
                            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[8px] text-zinc-500 block font-bold font-mono uppercase tracking-wider">Total de Parcelas</span>
                              <span className="text-sm font-mono font-extrabold text-white">{installments.length} parcelas</span>
                            </div>
                            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[8px] text-zinc-500 block font-bold font-mono uppercase tracking-wider">Parcelas Pagas</span>
                              <span className="text-sm font-mono font-extrabold text-emerald-400">{paidInsts.length} pagas</span>
                            </div>
                            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[8px] text-zinc-500 block font-bold font-mono uppercase tracking-wider">Total Pendente</span>
                              <span className="text-sm font-mono font-extrabold text-orange-400">{pendingInsts.length} a pagar</span>
                            </div>
                            <div className="bg-zinc-950/60 p-3 rounded-xl border border-zinc-900">
                              <span className="text-[8px] text-zinc-500 block font-bold font-mono uppercase tracking-wider">Saldo Pago</span>
                              <strong className="text-sm font-mono font-extrabold text-[#00E5FF] block">
                                {paidTotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                              </strong>
                            </div>
                          </div>

                          {/* Evolução Progresso */}
                          <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-900/60 space-y-2">
                            <div className="flex items-center justify-between text-[11px] font-mono">
                              <span className="text-zinc-400 font-bold uppercase tracking-wider text-[9px]">Evolução do Contrato</span>
                              <span className="font-extrabold text-emerald-400">
                                {paidInsts.length} de {installments.length} parcelas ({Math.round((paidInsts.length / installments.length) * 100 || 0)}% pago)
                              </span>
                            </div>
                            <div className="w-full bg-zinc-900 rounded-full h-2.5 overflow-hidden">
                              <div 
                                className="bg-gradient-to-r from-orange-500 to-emerald-400 h-2.5 transition-all duration-500" 
                                style={{ width: `${(paidInsts.length / installments.length) * 100 || 0}%` }}
                              />
                            </div>
                          </div>

                          {/* Lista de Parcelas Dinâmicas e Seguras */}
                          <div className="space-y-2.5">
                            <span className="text-[9px] font-mono text-zinc-500 font-extrabold tracking-wider block uppercase">Lista de Cobranças</span>
                            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1 [scrollbar-width:thin]">
                              {(() => {
                                const sortedInsts = [...installments].sort((a, b) => a.number - b.number);
                                const firstUnpaid = sortedInsts.find(i => i.status !== 'Pago');

                                return sortedInsts.map((inst, index) => {
                                  const isPaid = inst.status === 'Pago';
                                  const isCurrentUnpaid = firstUnpaid && inst.id === firstUnpaid.id;
                                  const isLockedFuture = firstUnpaid && !isPaid && inst.number > firstUnpaid.number;

                                  // Helper to format date
                                  const displayDate = inst.dueDate.split("-").reverse().join("/");

                                  // Pix Generation
                                  const getInstallmentPixCode = (i: any) => {
                                    if (i.pixCopyPaste && i.pixCopyPaste.trim() !== '') {
                                      return i.pixCopyPaste;
                                    }
                                    const formattedValue = Number(i.value).toFixed(2);
                                    return `00020101021226550014br.gov.bcb.text2533moraismayk3@gmail.com (Parcela #${i.number})520400005303986540${formattedValue.length.toString().padStart(2, '0')}${formattedValue}5802BR5906MMOTOS6009SAO PAULO62070503***6304`;
                                  };

                                  const pixCode = getInstallmentPixCode(inst);
                                  const isCopied = copiedId === inst.id;

                                  return (
                                    <div 
                                      key={inst.id || index} 
                                      className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                        isPaid
                                          ? 'bg-emerald-950/10 border-emerald-900/30 opacity-75'
                                          : isCurrentUnpaid
                                            ? 'bg-orange-500/5 border-orange-500/30 shadow-[0_0_15px_rgba(249,115,22,0.06)] ring-1 ring-orange-500/10'
                                            : 'bg-zinc-950/40 border-zinc-900 opacity-55'
                                      }`}
                                    >
                                      <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-xl font-mono font-black text-xs flex items-center justify-center border ${
                                          isPaid
                                            ? 'bg-emerald-950 text-emerald-400 border-emerald-900/40'
                                            : isCurrentUnpaid
                                              ? 'bg-orange-950 text-orange-400 border-orange-900/40'
                                              : 'bg-zinc-900 text-zinc-500 border-zinc-800'
                                        }`}>
                                          #{inst.number}
                                        </div>
                                        <div>
                                          <div className="flex items-center gap-2">
                                            <span className="font-extrabold text-white text-xs">Parcela #{inst.number}</span>
                                            {isCurrentUnpaid && (
                                              <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-orange-500 text-black animate-pulse">
                                                PAGAR AGORA
                                              </span>
                                            )}
                                          </div>
                                          <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                                            Vencimento: <strong className="text-zinc-200">{displayDate}</strong>
                                          </p>
                                        </div>
                                      </div>

                                      <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-900/40 font-mono">
                                        <div className="text-right">
                                          <span className="text-[10px] text-zinc-550 block leading-tight font-sans">Valor da parcela</span>
                                          <span className="text-sm font-extrabold text-white">
                                            {Number(inst.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                          </span>
                                        </div>

                                        {isPaid ? (
                                          <span className="text-[9px] font-bold text-emerald-400 font-mono bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 uppercase tracking-wider block">
                                            ✓ Pago 
                                          </span>
                                        ) : isCurrentUnpaid ? (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              navigator.clipboard.writeText(pixCode);
                                              setCopiedId(inst.id);
                                              setTimeout(() => setCopiedId(null), 2500);
                                            }}
                                            className={`h-8 px-4 text-[9.5px] font-mono font-bold uppercase rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                              isCopied 
                                                ? 'bg-emerald-500 text-black font-extrabold shadow-md' 
                                                : 'bg-orange-500 text-black hover:bg-orange-400 hover:scale-[1.01] shadow-sm'
                                            }`}
                                          >
                                            {isCopied ? (
                                              <>
                                                <Check className="w-3.5 h-3.5 stroke-[3.5]" /> Copiado!
                                              </>
                                            ) : (
                                              <>
                                                <Copy className="w-3.5 h-3.5" /> Copiar Código PIX
                                              </>
                                            )}
                                          </button>
                                        ) : (
                                          <button
                                            disabled
                                            className="h-8 px-4 bg-zinc-900/60 border border-zinc-850 text-zinc-550 cursor-not-allowed text-[8.5px] font-mono font-bold uppercase rounded-lg flex items-center justify-center gap-1"
                                            title={`Pague a parcela anterior #${firstUnpaid?.number || 1} para liberar`}
                                          >
                                            <Lock className="w-3 h-3 text-zinc-650" /> Bloqueado
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                });
                              })()}
                            </div>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div className="p-4 bg-zinc-900/30 border border-zinc-900 rounded-2xl text-center">
                          <p className="text-xs text-zinc-400 font-mono">Nenhuma parcela ou histórico financeiro ativo encontrado para sua conta.</p>
                          <p className="text-[10px] text-zinc-500 mt-1">Isso ocorre porque você ainda não possui contratos de aluguel ativos com nossa oficina.</p>
                        </div>
                      );
                    }
                  })()}
                </div>
              </div>
            )}
            
            {/* Secção 1: Dados Pessoais de Identidade */}
            <div className="bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl space-y-4">
              <span className="text-[9px] font-mono text-orange-400 font-extrabold tracking-wider uppercase block">Identificação e Contato</span>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 col-span-1 md:col-span-2">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">1. Nome Completo</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Ex: Gabriel Souza de Oliveira"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-sans font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">2. Celular / Whatsapp</label>
                  <input 
                    type="text" 
                    required
                    maxLength={15}
                    placeholder="(11) 98765-4321"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">3. CPF do Cliente</label>
                  <input 
                    type="text" 
                    required
                    maxLength={14}
                    disabled={editingClientCpf !== null && isGestor}
                    placeholder="000.000.000-00"
                    value={cpf}
                    onChange={(e) => setCpf(formatCPF(e.target.value))}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-mono disabled:opacity-50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">4. RG do Cliente</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 50.123.456-X"
                    value={rg}
                    onChange={(e) => setRg(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Secção 2: Carteira de Habilitação */}
            <div className="bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl space-y-4">
              <span className="text-[9px] font-mono text-[#00E5FF] font-extrabold tracking-wider uppercase block">Documentação de Habilitação (CNH)</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">5. Número do Registro da CNH</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 12345678901"
                    value={cnh}
                    onChange={(e) => setCnh(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">6. Data de Validade da CNH</label>
                  <input 
                    type="text" 
                    placeholder="Ex: 12/03/2030"
                    value={cnhValidity}
                    onChange={(e) => setCnhValidity(e.target.value)}
                    className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Secção 3: Endereço do Cliente */}
            <div className="bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl space-y-4">
              <span className="text-[9px] font-mono text-emerald-400 font-extrabold tracking-wider uppercase block">Residência Física</span>
              
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">7. Endereço Completo</label>
                <input 
                  type="text" 
                  placeholder="Ex: Avenida Paulista, 1000 - Apto 54, Bela Vista, São Paulo - SP"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full h-11 bg-zinc-900/40 border border-zinc-850 hover:border-zinc-800 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none transition-all font-sans"
                />
              </div>
            </div>

            {/* SECÇÃO NOVA: COMPROVANTES E ANEXOS (CNH, Selfie, Comprovante de Residência) */}
            <div className="bg-zinc-900/10 border border-zinc-900 p-4 rounded-2xl space-y-4">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 font-extrabold tracking-wider uppercase block">📷 8. Fotos e Validação de Documentação</span>
                <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                  Para emitir o termo de locação da MMotos, anexe fotos nítidas dos documentos. Você pode capturar agora usando a câmera do celular/computador ou escolher arquivos prontos da sua galeria.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                
                {/* 1. FOTO DA CNH */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white uppercase block font-mono">1. Foto da CNH</span>
                    <span className="text-[10px] text-zinc-500 block">Frente ou Verso nítido</span>
                  </div>

                  {cnhPhoto ? (
                    <div className="space-y-2">
                      <div className="h-32 rounded-xl relative overflow-hidden bg-zinc-900 border border-zinc-850 group">
                        <img src={cnhPhoto} alt="Preview CNH" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={() => setCnhPhoto("")}
                          className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[9px] font-mono cursor-pointer"
                        >
                          ✕ Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-32 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50 flex flex-col items-center justify-center p-3 text-center space-y-2">
                      <FileText className="w-6 h-6 text-zinc-650" />
                      <span className="text-[9px] text-zinc-500 font-mono">Pendente de foto</span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setPhotoSelectorFor('cnh')}
                      className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold text-[10px] font-mono uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Camera className="w-4 h-4" /> Escolher Foto / Câmera
                    </button>
                  </div>
                </div>

                {/* 2. FOTO DO ROSTO COM CNH */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white uppercase block font-mono">2. Rosto segurando CNH</span>
                    <span className="text-[10px] text-zinc-500 block">Selfie com documento visível</span>
                  </div>

                  {selfiePhoto ? (
                    <div className="space-y-2">
                      <div className="h-32 rounded-xl relative overflow-hidden bg-zinc-900 border border-zinc-850 group">
                        <img src={selfiePhoto} alt="Preview Selfie" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={() => setSelfiePhoto("")}
                          className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[9px] font-mono cursor-pointer"
                        >
                          ✕ Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-32 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50 flex flex-col items-center justify-center p-3 text-center space-y-2">
                      <UserCheck className="w-6 h-6 text-zinc-650" />
                      <span className="text-[9px] text-zinc-500 font-mono">Pendente de foto</span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setPhotoSelectorFor('selfie')}
                      className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold text-[10px] font-mono uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Camera className="w-4 h-4" /> Escolher Foto / Câmera
                    </button>
                  </div>
                </div>

                {/* 3. COMPROVANTE DE ENDEREÇO */}
                <div className="bg-zinc-950 p-4 border border-zinc-900 rounded-xl flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-white uppercase block font-mono">3. Comp. Residência</span>
                    <span className="text-[10px] text-zinc-500 block">Luz, Água, Internet recente</span>
                  </div>

                  {addressProofPhoto ? (
                    <div className="space-y-2">
                      <div className="h-32 rounded-xl relative overflow-hidden bg-zinc-900 border border-zinc-850 group">
                        <img src={addressProofPhoto} alt="Preview Comprovante" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                        <button
                          type="button"
                          onClick={() => setAddressProofPhoto("")}
                          className="absolute top-2 right-2 p-1 bg-red-600 hover:bg-red-500 text-white rounded-md text-[9px] font-mono cursor-pointer"
                        >
                          ✕ Remover
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="h-32 border border-dashed border-zinc-800 rounded-xl bg-zinc-900/50 flex flex-col items-center justify-center p-3 text-center space-y-2">
                      <MapPin className="w-6 h-6 text-zinc-650" />
                      <span className="text-[9px] text-zinc-500 font-mono">Pendente de foto</span>
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setPhotoSelectorFor('address')}
                      className="w-full py-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold text-[10px] font-mono uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md"
                    >
                      <Camera className="w-4 h-4" /> Escolher Foto / Câmera
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Secção 4: login credentials setting (only shown to gestor) */}
            {isGestor && (
              <div className="bg-zinc-900/10 border border-zinc-900 p-4 rounded-xl space-y-4">
                <span className="text-[9px] font-mono text-zinc-400 font-extrabold tracking-wider uppercase block">Sistema e Credenciais de Acesso</span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Senha de Acesso ao Sistema</label>
                    <input 
                      type="password" 
                      placeholder="Senha de acesso"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-11 bg-zinc-900/40 border border-zinc-850 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none font-mono"
                    />
                    <p className="text-[9px] text-zinc-505 font-mono text-zinc-500">Padrão do Sistema: 123456</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Perfil Operacional de Contas</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as any)}
                      className="w-full h-11 bg-zinc-900/40 border border-zinc-850 text-white focus:border-orange-500 rounded-xl px-3.5 text-xs outline-none cursor-pointer font-mono"
                    >
                      <option value="locatario">Locatário de Moto (Padrão)</option>
                      <option value="gestor">Gestor de Frota (Administrador)</option>
                    </select>
                  </div>
                </div>

                {/* PROGRESSEO FINANCEIRO INTEGRADO */}
                <div className="pt-3 border-t border-zinc-900/40 space-y-3">
                  <span className="text-[10px] font-mono text-orange-500 font-extrabold tracking-wider uppercase block">Progresso Contratual das Parcelas</span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] font-mono text-zinc-400 font-extrabold uppercase block">Parcelas Totais do Contrato</label>
                      <input 
                        type="number" 
                        value={financeTotal}
                        onChange={(e) => setFinanceTotal(Math.max(1, Number(e.target.value)))}
                        className="w-full h-11 bg-zinc-900/40 border border-zinc-850 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none font-mono"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10.5px] font-mono text-zinc-400 font-extrabold uppercase block">Parcelas Já Pagas</label>
                      <input 
                        type="number" 
                        value={financePaid}
                        onChange={(e) => setFinancePaid(Math.min(Number(financeTotal), Math.max(0, Number(e.target.value))))}
                        className="w-full h-11 bg-zinc-900/40 border border-zinc-850 focus:border-orange-500 text-white rounded-xl px-3.5 text-xs outline-none font-mono"
                      />
                    </div>
                  </div>
                  <p className="text-[9.5px] font-mono text-zinc-500 italic">
                    As parcelas a pagar são calculadas automaticamente: <strong className="text-orange-400">{Math.max(0, financeTotal - financePaid)} parcelas restantes</strong>.
                  </p>
                </div>

              </div>
            )}
          </div>

          <div className="pt-4 border-t border-zinc-900 flex justify-end gap-3">
            {isGestor && (
              <button
                type="button"
                onClick={() => { resetForm(); setActiveTab('list'); }}
                className="px-4 py-2.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl text-xs transition-transform"
              >
                Voltar à Lista
              </button>
            )}
            {!isGestor && (
              <button
                type="button"
                onClick={() => { setLocatarioSubView('hub'); setErrorMsg(""); setSuccessMsg(""); }}
                className="px-4 py-2.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-800 text-zinc-300 font-bold rounded-xl text-xs transition-colors cursor-pointer font-mono"
              >
                Voltar ao Hub
              </button>
            )}
            <button
              type="submit"
              className="px-5 py-2.5 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer uppercase tracking-wider font-mono shadow-md"
            >
              <Save className="w-4 h-4" /> 
              {isGestor 
                ? (editingClientCpf ? "Salvar Ficha do Cliente" : "Cadastrar com Fotos") 
                : "Salvar Meu Cadastro & Fotos"
              }
            </button>
          </div>
        </form>
      )}

      {/* MULTI_SOURCE CHOOSE PHOTO (CAMERA VS GALLERY SELECTOR DIALOG) */}
      {photoSelectorFor && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 w-full max-w-sm space-y-4 shadow-2xl animate-in scale-in duration-200">
            <h4 className="text-white text-sm font-bold font-mono text-center uppercase tracking-wide">
              {photoSelectorFor === 'cnh' ? 'Adicionar Foto da CNH' : 
               photoSelectorFor === 'selfie' ? 'Tirar Selfie com CNH' : 
               'Adicionar Comprovante de Residência'}
            </h4>
            <p className="text-[11px] text-zinc-400 text-center leading-relaxed">
              Como você gostaria de enviar seu documento? Escolha tirar foto agora ou escolher arquivo da galeria.
            </p>

            <div className="space-y-2 pt-2">
              {/* Option 1: Native Mobile Camera (capture="environment") */}
              <label className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl border border-zinc-800 flex items-center gap-3 cursor-pointer transition-colors">
                <div className="p-2 bg-orange-500/10 text-orange-500 rounded-lg">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <span className="block font-bold text-[12px]">Câmera do Celular (Direto)</span>
                  <span className="text-[9.5px] text-zinc-500 font-normal">Tirar foto pelo app de câmera nativo</span>
                </div>
                <input 
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e, photoSelectorFor);
                    setPhotoSelectorFor(null);
                  }}
                />
              </label>

              {/* Option 2: Gallery / Files Picker */}
              <label className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl border border-zinc-800 flex items-center gap-3 cursor-pointer transition-colors">
                <div className="p-2 bg-cyan-500/10 text-cyan-400 rounded-lg">
                  <Image className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <span className="block font-bold text-[12px]">Importar da Galeria</span>
                  <span className="text-[9.5px] text-zinc-500 font-normal">Escolher foto salva no aparelho</span>
                </div>
                <input 
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    handleFileUpload(e, photoSelectorFor);
                    setPhotoSelectorFor(null);
                  }}
                />
              </label>

              {/* Option 3: Internal camera (WebRTC) */}
              <button
                type="button"
                onClick={() => {
                  setActiveCamRequestType(photoSelectorFor);
                  setPhotoSelectorFor(null);
                }}
                className="w-full py-3 px-4 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs rounded-xl border border-zinc-800 flex items-center gap-3 cursor-pointer text-left transition-colors"
              >
                <div className="p-2 bg-purple-500/10 text-purple-400 rounded-lg">
                  <Laptop className="w-4 h-4" />
                </div>
                <div className="text-left flex-1">
                  <span className="block font-bold text-[12px]">Câmera em Tempo Real (Web)</span>
                  <span className="text-[9.5px] text-zinc-500 font-normal">Scanner integrado na página</span>
                </div>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setPhotoSelectorFor(null)}
              className="w-full py-2.5 bg-zinc-900/50 hover:bg-zinc-900 text-zinc-400 text-xs font-bold font-mono rounded-xl border border-zinc-850 uppercase cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* WEBCAM Snapper dialog render view */}
      {activeCamRequestType && (
        <WebcamCaptureModal 
          title={
            activeCamRequestType === 'cnh' ? "Fotografar Frente CNH" :
            activeCamRequestType === 'selfie' ? "Fotografar Rosto com CNH" :
            "Fotografar Comprovante de Residência"
          }
          onClose={() => setActiveCamRequestType(null)}
          onCapture={(base64) => {
            if (activeCamRequestType === 'cnh') setCnhPhoto(base64);
            if (activeCamRequestType === 'selfie') setSelfiePhoto(base64);
            if (activeCamRequestType === 'address') setAddressProofPhoto(base64);
          }}
        />
      )}

      {/* LIGHTBOX full view renderer modal */}
      {currentLightbox && (
        <MainLightbox 
          url={currentLightbox.url} 
          title={currentLightbox.title} 
          onClose={() => setCurrentLightbox(null)} 
        />
      )}

    </div>
  );
}
