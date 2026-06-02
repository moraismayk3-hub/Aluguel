import React, { useState } from "react";
import { 
  Database, 
  Server, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  FileText, 
  DatabaseBackup,
  Lock, 
  Cpu,
  Search,
  User,
  Eye,
  Upload,
  X,
  Phone,
  Mail,
  MapPin,
  FileCheck,
  ShieldAlert,
  SlidersHorizontal,
  ChevronRight,
  TrendingDown
} from "lucide-react";
import { AppState, UserAccount } from "../types";

interface DatabaseBrowserProps {
  state: AppState;
  onUpdateUserAccount?: (updatedUser: UserAccount) => void;
}

export default function DatabaseBrowser({ state, onUpdateUserAccount }: DatabaseBrowserProps) {
  const [resetting, setResetting] = useState(false);
  const [success, setSuccess] = useState(false);
  
  // Search & Filtering State for Client Documents
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<'all' | 'locatario' | 'gestor'>('all');
  const [selectedUserCpf, setSelectedUserCpf] = useState<string>("");
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);

  const usersList: UserAccount[] = state.users || [];
  
  // Total stats counters for telemetry
  const totalOS = state.services.length;
  const totalBikes = state.motorcycles.length;
  const totalParts = state.inventory.length;
  const totalUsers = usersList.length;

  const handleResetDatabase = () => {
    if (window.confirm("ATENÇÃO: Você está prestes a resetar e reconstituir as tabelas padrões de homologação de M-Motos. Deseja prosseguir com o reset técnico?")) {
      setResetting(true);
      setTimeout(() => {
        setResetting(false);
        setSuccess(true);
        setTimeout(() => {
          setSuccess(false);
          window.location.reload();
        }, 1200);
      }, 1500);
    }
  };

  // Filter users based on search string and role filters
  const filteredUsers = usersList.filter(u => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      u.name.toLowerCase().includes(term) || 
      u.cpf.replace(/\D/g, "").includes(term) ||
      (u.phone && u.phone.includes(term)) ||
      (u.cnh && u.cnh.includes(term));
      
    const matchesRole = roleFilter === 'all' ? true : u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Pick the currently selected user or default to the first candidate if none set and list has items
  const activeUser = usersList.find(u => u.cpf === selectedUserCpf) || 
                     (filteredUsers.length > 0 ? filteredUsers[0] : null);

  const handlePhotoUpload = (u: UserAccount, field: 'cnhPhoto' | 'selfiePhoto' | 'addressProofPhoto', base64Data: string) => {
    const updated: UserAccount = {
      ...u,
      [field]: base64Data
    };
    if (onUpdateUserAccount) {
      onUpdateUserAccount(updated);
    }
  };

  const formatCpf = (cpfStr: string) => {
    const clean = cpfStr.replace(/\D/g, "");
    if (clean.length === 11) {
      return `${clean.substring(0, 3)}.${clean.substring(3, 6)}.${clean.substring(6, 9)}-${clean.substring(9, 11)}`;
    }
    return cpfStr;
  };

  const FileUploadField = ({ userItem, field, label, photoValue }: { userItem: UserAccount, field: 'cnhPhoto' | 'selfiePhoto' | 'addressProofPhoto', label: string, photoValue?: string }) => {
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            handlePhotoUpload(userItem, field, reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    };

    return (
      <div className="bg-zinc-900/60 p-4 rounded-xl border border-zinc-850 flex flex-col gap-3">
        <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider block">{label}</span>
        {photoValue ? (
          <div className="relative group rounded-lg overflow-hidden border border-zinc-800 bg-black min-h-[176px] flex items-center justify-center">
            <img 
              src={photoValue} 
              alt={label} 
              className="max-h-44 max-w-full object-contain cursor-pointer" 
              referrerPolicy="no-referrer"
              onClick={() => setLightboxImage({ url: photoValue, title: label })}
            />
            <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxImage({ url: photoValue, title: label })}
                className="p-2 bg-zinc-850 hover:bg-zinc-700 border border-zinc-700 rounded-lg text-white text-[10px] font-bold transition-all flex items-center gap-1.5 cursor-pointer uppercase font-sans tracking-wide"
              >
                <Eye className="w-3.5 h-3.5" /> Ampliar
              </button>
              <button
                type="button"
                onClick={() => handlePhotoUpload(userItem, field, "")}
                className="p-2 bg-red-950/40 hover:bg-red-950/70 border border-red-900/40 text-red-400 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1.5 cursor-pointer uppercase font-sans tracking-wide"
              >
                <X className="w-3.5 h-3.5" /> Excluir
              </button>
            </div>
          </div>
        ) : (
          <label className="border border-dashed border-zinc-800 hover:border-orange-500/50 hover:bg-orange-500/[0.02] bg-zinc-950/40 rounded-lg h-44 flex flex-col items-center justify-center text-center p-4 cursor-pointer transition-colors group">
            <Upload className="w-6 h-6 text-zinc-650 group-hover:text-orange-500 transition-colors mb-2" />
            <span className="text-[10px] font-mono text-zinc-400 font-bold uppercase tracking-wider block">Clique ou arraste</span>
            <span className="text-[9px] text-zinc-500 block mt-1">Carregar imagem (JPG, PNG)</span>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </label>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-8 pb-12 select-none">
      
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-950 p-6 rounded-2xl border border-zinc-900 shadow-xl relative overflow-hidden">
        <div className="absolute w-36 h-12 bg-orange-500/5 rounded-full filter blur-xl top-4 right-4 pointer-events-none" />
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">CONSERVAÇÃO & AUDITORIA OPERACIONAL</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight">
             Banco de Dados <span className="text-orange-500">Operacional</span>
          </h1>
          <p className="text-xs text-zinc-400">
             Faça a auditoria dos cadastros de clientes da frota corporativa, visualize documentos anexados e limpe tabelas.
          </p>
        </div>
      </div>

      {/* --- SEÇÃO 1: AUDITORIA DE FOTOS E DOCUMENTOS DOS USUÁRIOS (REQUISITO DA GOOGLE PLAY) --- */}
      <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 md:p-6 space-y-6">
        <div className="border-b border-zinc-900 pb-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-orange-500" />
            <div>
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Documentos e Cadastros dos Usuários (Auditoria)</h2>
              <p className="text-[11px] text-zinc-500 font-mono">Consulte fotos de CNH, Selfie e Comprovantes de endereço para validação imediata</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* List panel - Left Section */}
          <div className="xl:col-span-4 space-y-4">
            
            {/* Search Input and Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-4 h-4" />
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Pesquisar por Nome, CPF, CNH..."
                  className="w-full h-10 bg-zinc-900 border border-zinc-900 text-white placeholder-zinc-550 rounded-xl pl-9 pr-3 text-xs outline-none focus:border-orange-500/50 font-mono"
                />
              </div>

              <div className="flex gap-1.5 bg-zinc-900/40 p-1 rounded-xl border border-zinc-900">
                <button
                  type="button"
                  onClick={() => setRoleFilter('all')}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                    roleFilter === 'all' ? "bg-orange-500 text-black shadow" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Todos
                </button>
                <button
                  type="button"
                  onClick={() => setRoleFilter('locatario')}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                    roleFilter === 'locatario' ? "bg-orange-500 text-black shadow" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Locatários
                </button>
                <button
                  type="button"
                  onClick={() => setRoleFilter('gestor')}
                  className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
                    roleFilter === 'gestor' ? "bg-orange-500 text-black shadow" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Gestores
                </button>
              </div>
            </div>

            {/* List results */}
            <div className="max-h-96 overflow-y-auto space-y-2 pr-1 border border-zinc-900/60 p-1.5 rounded-xl bg-zinc-950/40">
              {filteredUsers.length === 0 ? (
                <div className="py-8 text-center bg-zinc-900/10 rounded-xl border border-zinc-950 text-zinc-550 font-mono text-xs">
                  <ShieldAlert className="w-5 h-5 mx-auto text-zinc-700 mb-1" />
                  Nenhum registro encontrado.
                </div>
              ) : (
                filteredUsers.map(userItem => {
                  const hasCnh = !!userItem.cnhPhoto;
                  const hasSelfie = !!userItem.selfiePhoto;
                  const hasProof = !!userItem.addressProofPhoto;
                  const photosCount = [hasCnh, hasSelfie, hasProof].filter(Boolean).length;
                  const isCurActive = activeUser?.cpf === userItem.cpf;

                  return (
                    <button
                      key={userItem.cpf}
                      type="button"
                      onClick={() => setSelectedUserCpf(userItem.cpf)}
                      className={`w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isCurActive 
                          ? "bg-zinc-900 border-zinc-800 shadow-lg text-white" 
                          : "bg-zinc-900/20 border-zinc-950 hover:bg-zinc-900/40 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          userItem.role === 'gestor' ? 'bg-orange-950/30 text-orange-400' : 'bg-zinc-900 text-zinc-350'
                        }`}>
                          <User className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-xs font-bold truncate leading-tight ${isCurActive ? 'text-white' : 'text-zinc-300'}`}>
                            {userItem.name}
                          </h4>
                          <span className="text-[10px] font-mono text-zinc-500 block pt-0.5">
                            CPF: {formatCpf(userItem.cpf)}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono flex items-center gap-1.5">
                        <span className={`text-[8px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wide ${
                          photosCount === 3 
                            ? 'bg-emerald-500/15 text-emerald-400' 
                            : photosCount > 0 
                              ? 'bg-amber-500/10 text-amber-500' 
                              : 'bg-zinc-900 text-zinc-600'
                        }`}>
                          {photosCount}/3 docs
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 text-zinc-650 shrink-0 transition-transform ${isCurActive ? 'translate-x-0.5' : ''}`} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Details Inspector Panel - Right Section */}
          <div className="xl:col-span-8 bg-zinc-900/15 border border-zinc-900 p-5 rounded-2xl">
            {activeUser ? (
              <div className="space-y-6">
                
                {/* Header detail */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-zinc-900/60 pb-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-zinc-500 font-bold uppercase tracking-widest block">DOSSIÊ DO CADASTRO</span>
                    <h3 className="text-base font-black text-white pr-2 leading-none flex items-center gap-2">
                      {activeUser.name}
                      <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider ${
                        activeUser.role === 'gestor' ? "bg-orange-500/15 text-orange-400" : "bg-zinc-900 text-zinc-400"
                      }`}>
                        {activeUser.role === 'gestor' ? "Gestor" : "Locatário"}
                      </span>
                    </h3>
                    <p className="text-[10px] font-mono text-zinc-400">CPF: {formatCpf(activeUser.cpf)}</p>
                  </div>

                  <div className="flex items-center gap-2 text-xs font-mono text-zinc-400 bg-zinc-900/40 px-3 py-2 rounded-xl border border-zinc-850">
                    <FileCheck className="w-4 h-4 text-emerald-500" />
                    <span>Cadastro Verificado</span>
                  </div>
                </div>

                {/* Form specifications */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">Telefone</span>
                    <span className="text-zinc-200 block">{activeUser.phone || "---"}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">Email</span>
                    <span className="text-zinc-250 block overflow-hidden text-ellipsis truncate">{activeUser.email || "---"}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">RG</span>
                    <span className="text-zinc-205 block">{activeUser.rg || "---"}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">Nº Carteira CNH</span>
                    <span className="text-zinc-200 block">{activeUser.cnh || "---"}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">Validade CNH</span>
                    <span className="text-zinc-200 block">{activeUser.cnhValidity || "---"}</span>
                  </div>

                  <div className="space-y-0.5">
                    <span className="text-[8px] text-zinc-550 font-bold uppercase block tracking-wider">Endereço de Cadastro</span>
                    <span className="text-zinc-200 block overflow-hidden text-ellipsis truncate" title={activeUser.address}>{activeUser.address || "---"}</span>
                  </div>
                </div>

                {/* Attachments Section - Grid of Uploads/Previews */}
                <div className="border-t border-zinc-900/50 pt-5">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-4">Arquivos de Mídia e Identificação Anexos</h4>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FileUploadField 
                      userItem={activeUser}
                      field="cnhPhoto" 
                      label="Foto da CNH" 
                      photoValue={activeUser.cnhPhoto} 
                    />
                    
                    <FileUploadField 
                      userItem={activeUser}
                      field="selfiePhoto" 
                      label="Selfie do Rosto" 
                      photoValue={activeUser.selfiePhoto} 
                    />

                    <FileUploadField 
                      userItem={activeUser}
                      field="addressProofPhoto" 
                      label="Comprovante de Endereço" 
                      photoValue={activeUser.addressProofPhoto} 
                    />
                  </div>
                </div>

              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-center text-zinc-600 gap-2">
                <Database className="w-8 h-8 text-zinc-700" />
                <p className="text-xs font-mono">Selecione um usuário na listagem esquerda para inspecionar os arquivos cadastrados.</p>
              </div>
            )}
          </div>
        </div>
      </div>



      {/* --- BOX MODAL LIGHTBOX DE IMAGENS --- */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxImage(null)}
        >
          <div 
            className="relative max-w-4xl w-full max-h-[85vh] flex flex-col items-center justify-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-10 right-0 p-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 rounded-lg text-white hover:text-orange-500 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-900 flex flex-col items-center justify-center text-center max-w-full">
              <h4 className="text-white text-xs font-mono font-bold uppercase tracking-widest block mb-3 border-b border-zinc-900 pb-2 w-full">
                {lightboxImage.title}
              </h4>
              <img 
                src={lightboxImage.url} 
                alt={lightboxImage.title} 
                className="max-h-[70vh] max-w-full object-contain rounded-lg" 
                referrerPolicy="no-referrer"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
