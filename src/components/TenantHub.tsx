import React, { useState, useMemo } from "react";
import { 
  User,
  Bike, 
  FileText, 
  Wrench, 
  Shield, 
  CreditCard, 
  ShieldAlert, 
  PhoneCall, 
  MessageSquare, 
  Building2, 
  Gift, 
  Heart, 
  LogOut,
  X,
  ExternalLink,
  MapPin,
  Clock,
  Briefcase,
  Flame,
  Car,
  Navigation
} from "lucide-react";
import { UserAccount, Motorcycle, FineRecord } from "../types";

interface TenantHubProps {
  user: UserAccount | null;
  motorcycles: Motorcycle[];
  fines?: FineRecord[];
  setView: (view: string) => void;
  onLogout: () => void;
}

export default function TenantHub({ user, motorcycles, fines = [], setView, onLogout }: TenantHubProps) {
  
  const [isPhoneModalOpen, setIsPhoneModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);

  // Find tenant's active contracted motorbikes to display count or info
  const myBikes = useMemo(() => {
    if (!user) return [];
    const normalizedCpf = user.cpf.replace(/\D/g, "");
    return motorcycles.filter(m => {
      const reservedCpf = (m.reservedByCpf || "").replace(/\D/g, "");
      return reservedCpf && reservedCpf === normalizedCpf;
    });
  }, [user, motorcycles]);

  const myFines = useMemo(() => {
    if (!user) return [];
    const normalizedCpf = user.cpf.replace(/\D/g, "");
    const myPlates = myBikes.map(b => (b.plate || "").replace(/\s/g, "").toUpperCase()).filter(Boolean);
    return (fines || []).filter(f => {
      const driverCpfClean = (f.driverCpf || "").replace(/\D/g, "");
      const finePlateClean = (f.bikePlate || "").replace(/\s/g, "").toUpperCase();
      return (driverCpfClean === normalizedCpf && normalizedCpf !== "") || myPlates.includes(finePlateClean);
    });
  }, [user, myBikes, fines]);

  const pendingFinesCount = useMemo(() => {
    return myFines.filter(f => f.status === "Pendente" || f.status === "Aguardando Confirmação").length;
  }, [myFines]);

  // Method to trigger GPS Navigation to the main physical store location in Piedade, Jaboatão dos Guararapes
  const handleTriggerNavigation = () => {
    const addressQuery = encodeURIComponent("Rua Nossa Senhora do Desterro, 1143, Piedade, Jaboatão dos Guararapes - PE, 54420-215");
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${addressQuery}`;
    window.open(googleMapsUrl, "_blank");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 w-full max-w-4xl mx-auto py-2">
      
      {/* Sleek App Header with User Greeting Card */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-6 bg-gradient-to-br from-zinc-950 via-zinc-950 to-zinc-900/80 rounded-[28px] border border-zinc-900 shadow-2xl relative overflow-hidden gap-4">
        <div className="absolute top-0 right-0 w-48 h-48 bg-orange-500/5 rounded-full filter blur-2xl pointer-events-none"></div>
        
        <div className="flex items-center gap-4">
          <div className="w-13 h-13 rounded-2xl bg-orange-555/15 border border-orange-500/30 flex items-center justify-center text-orange-500 font-sans text-xl font-black">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div className="space-y-1">
            <span className="text-[9px] font-mono text-orange-500 uppercase tracking-widest font-black block leading-none">
              Piloto MMotos Ativo
            </span>
            <h1 className="text-lg md:text-xl font-display font-black text-white tracking-tight leading-tight">
              Olá, <span className="text-orange-500">{user?.name || "Piloto"}</span>
            </h1>
            <p className="text-[11px] text-zinc-400">
              Sua moto rodando com segurança. Seu cockpit de locação completo.
            </p>
          </div>
        </div>

        <button
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:text-red-400 border border-zinc-800 text-zinc-400 font-bold font-mono text-[10px] uppercase flex items-center gap-2 tracking-wider transition-all cursor-pointer shadow-md"
        >
          <LogOut className="w-4 h-4" /> Sair da Conta
        </button>
      </div>

      {/* Grid of central visual cards - "sem muitas informações, apenas os titulos" */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        
        {/* CARD 1: MEU CADASTRO - Blue theme */}
        <div 
          onClick={() => setView("clientes")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-blue-500/20 bg-blue-950/15 hover:bg-blue-950/30 hover:border-blue-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-blue-500/10 text-blue-400 mb-3 group-hover:scale-110 transition-transform">
            <User className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-blue-400 uppercase tracking-wide leading-none">Meu Cadastro</span>
        </div>

        {/* CARD 2: MOTOS DISPONÍVEIS - Green theme */}
        <div 
          onClick={() => setView("catalog")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-emerald-500/20 bg-emerald-950/15 hover:bg-emerald-950/30 hover:border-emerald-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
            <Bike className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-emerald-400 uppercase tracking-wide leading-none">Motos Disponíveis</span>
        </div>

        {/* CARD 3: MEUS CONTRATOS - Purple theme */}
        <div 
          onClick={() => setView("contratos")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-purple-500/20 bg-purple-950/15 hover:bg-purple-950/30 hover:border-purple-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-purple-500/10 text-purple-400 mb-3 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-purple-400 uppercase tracking-wide leading-none">Meus Contratos</span>
        </div>

        {/* CARD 4: MANUTENÇÃO - Yellow theme */}
        <div 
          onClick={() => setView("services")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-yellow-600/20 bg-yellow-950/15 hover:bg-yellow-950/30 hover:border-yellow-600/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-yellow-600/10 text-yellow-500 mb-3 group-hover:scale-110 transition-transform">
            <Wrench className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-yellow-500 uppercase tracking-wide leading-none">Manutenção</span>
        </div>

        {/* CARD 5: ASSISTÊNCIA 24H - Red theme */}
        <a 
          href="tel:08009401880"
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-red-500/20 bg-red-950/15 hover:bg-red-950/30 hover:border-red-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
          title="AR4 Assistência 24h - Ligue 0800 940 1880"
        >
          <div className="p-3 rounded-full bg-red-500/10 text-red-400 mb-2 group-hover:scale-110 transition-transform">
            <Shield className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-red-400 uppercase tracking-wide leading-none">Assistência 24h AR4</span>
          <span className="text-[10px] text-zinc-500 mt-1 font-mono tracking-wide font-bold">(0800 940 1880)</span>
        </a>

        {/* CARD 6: FINANCEIRO - Orange theme */}
        <div 
          onClick={() => setView("financeiro")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-orange-500/20 bg-orange-950/15 hover:bg-orange-950/30 hover:border-orange-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-orange-500/10 text-orange-400 mb-3 group-hover:scale-110 transition-transform">
            <CreditCard className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-orange-400 uppercase tracking-wide leading-none font-bold">Financeiro</span>
        </div>

        {/* CARD 7: MULTAS - Ruby/Rose theme */}
        <div 
          onClick={() => setView("multas")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-rose-500/25 bg-rose-955/15 hover:bg-rose-950/30 hover:border-rose-500/45 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-rose-500/10 text-rose-450 mb-3 group-hover:scale-110 transition-transform">
            <ShieldAlert className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-rose-450 uppercase tracking-wide leading-none relative">
            Multas
            {pendingFinesCount > 0 && (
              <span className="absolute -top-6 -right-5 w-4 h-4 rounded-full bg-red-550 text-[8px] font-black font-mono text-black flex items-center justify-center animate-ping"></span>
            )}
          </span>
        </div>

        {/* CARD 8: TELEFONES ÚTEIS - Teal theme */}
        <div 
          onClick={() => setIsPhoneModalOpen(true)}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-teal-500/20 bg-teal-950/15 hover:bg-teal-950/30 hover:border-teal-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-teal-500/10 text-teal-400 mb-3 group-hover:scale-110 transition-transform">
            <PhoneCall className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-teal-400 uppercase tracking-wide leading-none">Telefones Úteis</span>
        </div>

        {/* CARD 9: PRECISO DE AJUDA / CHAT - Violet/Indigo theme */}
        <div 
          onClick={() => setView("chat")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-indigo-500/25 bg-indigo-950/15 hover:bg-indigo-950/30 hover:border-indigo-500/45 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-indigo-500/10 text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
            <MessageSquare className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-indigo-400 uppercase tracking-wide leading-none">Preciso de Ajuda</span>
        </div>

        {/* CARD 10: DADOS DA EMPRESA (MMOTOS) - Ruby/Slate theme */}
        <div 
          onClick={() => setIsCompanyModalOpen(true)}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-red-650/20 bg-red-956/15 hover:bg-red-950/30 hover:border-red-650/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-red-650/10 text-red-400 mb-3 group-hover:scale-110 transition-transform">
            <Building2 className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-red-400 uppercase tracking-wide leading-none">Dados da MMotos</span>
        </div>

        {/* CARD 11: INDICAÇÃO PREMIADA - Gold/Amber theme */}
        <div 
          onClick={() => setView("indicacoes")}
          className="flex flex-col items-center justify-center p-5 text-center rounded-[24px] border border-amber-500/20 bg-amber-950/15 hover:bg-amber-950/30 hover:border-amber-500/40 shadow-lg cursor-pointer transition-all h-[135px] select-none group relative"
        >
          <div className="p-3 rounded-full bg-amber-500/10 text-amber-400 mb-3 group-hover:scale-110 transition-transform">
            <Gift className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-xs font-black text-amber-400 uppercase tracking-wide leading-none">Indicação Premiada</span>
        </div>

      </div>

      {/* MODAL 1: TELEFONES ÚTEIS (TEAL INTERACTION MODAL IMITATING THE REFERENCE LOOK EXACTLY) */}
      {isPhoneModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0b0c10] border border-zinc-900 rounded-[28px] w-full max-w-xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-[#0b0c10]">
              <div className="space-y-1">
                <h3 className="text-base font-black text-white font-sans tracking-tight">Telefones Úteis</h3>
                <p className="text-[11px] text-zinc-500 font-sans">Contatos de emergência e canais de atendimento</p>
              </div>
              <button 
                onClick={() => setIsPhoneModalOpen(false)}
                className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 max-h-[500px] overflow-y-auto font-sans text-xs">
              
              {[
                {
                  name: "PRF - Polícia Rodoviária Federal",
                  phone: "191",
                  badgeClass: "bg-blue-500/10 text-blue-400 border border-blue-500/20",
                  href: "tel:191",
                  type: "call",
                  icon: Shield
                },
                {
                  name: "SAMU",
                  phone: "192",
                  badgeClass: "bg-red-500/10 text-red-500 border border-red-500/20",
                  href: "tel:192",
                  type: "call",
                  icon: Heart
                },
                {
                  name: "Bombeiros",
                  phone: "193",
                  badgeClass: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
                  href: "tel:193",
                  type: "call",
                  icon: Flame
                },
                {
                  name: "PMPE - Polícia Militar",
                  phone: "190",
                  badgeClass: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
                  href: "tel:190",
                  type: "call",
                  icon: Shield
                },
                {
                  name: "CTTU",
                  phone: "0800 081 1078",
                  badgeClass: "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20",
                  href: "tel:08000811078",
                  type: "call",
                  icon: Car
                },
                {
                  name: "EMTT",
                  phone: "156",
                  badgeClass: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
                  href: "tel:156",
                  type: "call",
                  icon: Navigation
                },
                {
                  name: "Gestão e Financeiro MMotos",
                  phone: "(81) 99393-3513",
                  badgeClass: "bg-[#da3e3e]/10 text-[#da3e3e] border border-[#da3e3e]/20",
                  href: "https://wa.me/5581993933513",
                  type: "whatsapp",
                  icon: Briefcase
                }
              ].map((contact) => {
                const IconComp = contact.icon;
                return (
                  <div 
                    key={contact.phone} 
                    className="flex justify-between items-center p-3.5 bg-zinc-950/60 border border-zinc-900 rounded-2xl gap-4 hover:border-zinc-800 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border ${contact.badgeClass}`}>
                        <IconComp className="w-5 h-5 stroke-[2]" />
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <h4 className="text-xs font-bold text-zinc-400 truncate leading-tight font-sans">
                          {contact.name}
                        </h4>
                        <p className="text-sm font-black text-white font-mono leading-none tracking-wide">
                          {contact.phone}
                        </p>
                      </div>
                    </div>

                    {contact.type === "whatsapp" ? (
                      <a 
                        href={contact.href}
                        target="_blank" 
                        rel="noreferrer"
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#25d366] hover:bg-[#20ba5a] text-black font-semibold text-xs tracking-wide flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all shrink-0 font-sans"
                      >
                        <MessageSquare className="w-4 h-4 fill-black text-black" /> WhatsApp
                      </a>
                    ) : (
                      <a 
                        href={contact.href}
                        className="min-h-[44px] px-4.5 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-semibold text-xs tracking-wide flex items-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all shrink-0 font-sans"
                      >
                        <PhoneCall className="w-3.5 h-3.5" /> Ligar
                      </a>
                    )}
                  </div>
                );
              })}

            </div>

            <div className="p-4 bg-[#0b0c10] border-t border-zinc-900 text-center">
              <button 
                onClick={() => setIsPhoneModalOpen(false)}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-855 text-white font-mono text-[10px] font-bold uppercase rounded-xl transition-colors cursor-pointer"
              >
                Voltar ao Cockpit
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: DADOS DA EMPRESA (MMOTOS CORPORATE INFO MODAL) */}
      {isCompanyModalOpen && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-900 rounded-[28px] w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            
            <div className="p-5 border-b border-zinc-900 flex justify-between items-center bg-zinc-950">
              <h3 className="text-sm font-black font-mono text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                <Building2 className="w-4 h-4" /> Dados da MMotos
              </h3>
              <button 
                onClick={() => setIsCompanyModalOpen(false)}
                className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              
              <div className="flex flex-col items-center text-center space-y-1.5 pb-3 border-b border-zinc-900/60">
                <div className="w-12 h-12 rounded-2xl bg-red-950/20 border border-red-500/20 flex items-center justify-center text-red-500 mb-1.5">
                  <Briefcase className="w-6 h-6 stroke-[2]" />
                </div>
                <h4 className="text-sm font-black text-white uppercase tracking-wide">MMotos Locadora S.A.</h4>
                <p className="text-[10px] font-mono text-zinc-550">CNPJ: 48.330.125/0001-90</p>
              </div>

              <div className="space-y-3 font-mono text-xs">
                
                <div className="space-y-1 bg-zinc-900/30 p-3 rounded-2xl border border-zinc-900">
                  <span className="text-[9px] text-zinc-550 block uppercase font-bold">Endereço Físico Principal</span>
                  <div className="flex gap-2 text-zinc-300">
                    <MapPin className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
                    <span className="leading-tight text-[11px]">Rua Nossa Senhora do Desterro, 1143, 1º andar, Piedade, Jaboatão dos Guararapes / PE, CEP 54.420-215</span>
                  </div>
                </div>

                <div className="space-y-1 bg-zinc-900/30 p-3 rounded-2xl border border-zinc-900">
                  <span className="text-[9px] text-zinc-500 block uppercase font-bold">Atendimento Presencial</span>
                  <div className="flex gap-2 text-zinc-300">
                    <Clock className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                    <span className="leading-tight text-[11px]">Seg. a Sex: 08h às 18h<br />Sábado: 08h às 13h</span>
                  </div>
                </div>

              </div>

              {/* NAVIGATE BUTTON (Dando interação do botão navegar com o GPS/navegador do telefone do locatario) */}
              <button 
                type="button"
                onClick={handleTriggerNavigation}
                className="w-full min-h-[44px] py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-mono font-black text-[11px] uppercase tracking-widest rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md active:scale-[0.98] transition-all"
              >
                <MapPin className="w-4 h-4 animate-bounce" /> Navegar Até a MMotos <ExternalLink className="w-3.5 h-3.5" />
              </button>

            </div>

            <div className="p-4 bg-zinc-950 border-t border-zinc-900 text-center">
              <button 
                onClick={() => setIsCompanyModalOpen(false)}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-850 text-white font-mono text-[10px] font-bold uppercase rounded-xl transition-colors cursor-pointer"
              >
                Voltar ao Cockpit
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Small footer brand note */}
      <div className="flex items-center justify-center gap-2 pt-4 text-zinc-700 text-[9px] font-mono font-bold select-none uppercase tracking-widest">
        <span>MMotos Aplicativo Oficial</span>
        <Heart className="w-3.5 h-3.5 text-orange-500 fill-orange-500" />
        <span>Sua Moto na Mão</span>
      </div>

    </div>
  );
}
