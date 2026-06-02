import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  Bike, 
  Shield, 
  Wrench, 
  Clock, 
  ArrowRight, 
  MapPin, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  HelpCircle, 
  Award, 
  Star, 
  Menu, 
  X, 
  ExternalLink,
  ChevronDown,
  Navigation,
  ThumbsUp,
  AlertTriangle,
  Sparkles
} from "lucide-react";
import { Motorcycle } from "../types";

interface LandingPageProps {
  motorcycles: Motorcycle[];
  onEnterPortal: () => void;
}

export default function LandingPage({ motorcycles, onEnterPortal }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'available'>('available');

  const LOGO_IMG = "/src/assets/images/mmotos_main_logo_1780140023676.png";

  const handleTriggerNavigation = () => {
    const addressQuery = encodeURIComponent("Rua Nossa Senhora do Desterro, 1143, Piedade, Jaboatão dos Guararapes - PE, 54420-215");
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${addressQuery}`;
    window.open(googleMapsUrl, "_blank");
  };

  const handleWhatsappContact = (message?: string) => {
    const defaultMsg = message || "Olá, estive navegando no site da MMotos e gostaria de mais informações sobre o aluguel de motos para aplicativos de mobilidade!";
    const url = `https://wa.me/5581993933513?text=${encodeURIComponent(defaultMsg)}`;
    window.open(url, "_blank");
  };

  // Filter motorcycles for display on landing page catalog preview
  const displayedMotos = motorcycles.filter(m => {
    if (filterMode === 'available') {
      return m.status === 'Disponível';
    }
    return true;
  });

  const perks = [
    {
      title: "Seguro Total AR4",
      description: "Proteção completa inclusa no contrato contra roubo, furto e colisões de qualquer monta. Pilote blindado de preocupações.",
      icon: Shield,
      color: "text-red-500",
      bg: "bg-red-500/5",
      border: "border-red-500/10"
    },
    {
      title: "Assistência 24h Completa",
      description: "Pane mecânica ou acidente? Ligue direto para o guincho parceiro AR4 no telefone 0800 940 1880 a qualquer hora do dia ou da noite.",
      icon: Clock,
      color: "text-yellow-500",
      bg: "bg-yellow-500/5",
      border: "border-yellow-500/10"
    },
    {
      title: "Sem Consulta SPC/Serasa",
      description: "Aprovação facilitada focado em quem quer trabalhar. Analisamos histórico e CNH com rapidez sem travas burocráticas de score.",
      icon: ThumbsUp,
      color: "text-emerald-500",
      bg: "bg-emerald-500/5",
      border: "border-emerald-500/10"
    }
  ];

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      setMobileMenuOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070708] text-zinc-300 font-sans antialiased overflow-x-hidden select-none selection:bg-orange-500 selection:text-black">
      {/* Background Ambience */}
      <div className="absolute inset-x-0 top-0 h-[1000px] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-950/20 via-black/90 to-transparent pointer-events-none z-0"></div>

      {/* FIXED NAVIGATION HEADER */}
      <header className="sticky top-0 z-50 bg-[#070708]/85 backdrop-blur-md border-b border-zinc-900/60 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <img 
              src={LOGO_IMG} 
              alt="MMotos Logo" 
              className="h-10 object-contain filter drop-shadow-[0_2px_8px_rgba(249,115,22,0.3)] transition-transform duration-300 hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="font-display font-black text-white text-md tracking-wider">MMOTOS</span>
              <span className="text-[8px] font-mono text-orange-500 tracking-widest leading-none font-bold">SUA MOTO NA MÃO</span>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wide text-zinc-400">
            <button onClick={() => scrollToSection('vantagens')} className="hover:text-amber-500 transition-colors cursor-pointer py-2">Benefícios</button>
            <button onClick={() => scrollToSection('frota')} className="hover:text-amber-500 transition-colors cursor-pointer py-2">Catálogo</button>
            <button onClick={() => scrollToSection('onde-estamos')} className="hover:text-amber-500 transition-colors cursor-pointer py-2">Como Chegar</button>
          </nav>

          {/* Action CTAs */}
          <div className="hidden md:flex items-center gap-3">
            <button 
              onClick={() => handleWhatsappContact()}
              className="min-h-[44px] px-4 rounded-xl border border-zinc-800 bg-zinc-950 hover:bg-zinc-900 text-zinc-300 font-semibold text-xs tracking-wide cursor-pointer transition-all active:scale-95 flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
              Conversar
            </button>
            <button 
              onClick={onEnterPortal}
              id="btn-login-header-desktop"
              className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold text-xs tracking-wider cursor-pointer shadow-lg shadow-orange-500/10 hover:shadow-orange-500/20 active:scale-95 uppercase transition-all"
            >
              Área do Cliente
            </button>
          </div>

          {/* Mobile Menu Icon */}
          <button 
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-zinc-400 hover:text-white rounded-xl bg-zinc-950 border border-zinc-900 transition-all"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* MOBILE SLIDE MENU */}
        {mobileMenuOpen && (
          <div className="md:hidden absolute top-18 left-0 w-full bg-[#070708] border-b border-zinc-900 p-6 space-y-6 animate-in slide-in-from-top duration-300 z-40">
            <div className="flex flex-col gap-4 font-semibold text-sm">
              <button onClick={() => scrollToSection('vantagens')} className="text-zinc-400 hover:text-white tracking-wide text-left py-1">Vantagens e Benefícios</button>
              <button onClick={() => scrollToSection('frota')} className="text-zinc-400 hover:text-white tracking-wide text-left py-1">Nossa Frota</button>
              <button onClick={() => scrollToSection('onde-estamos')} className="text-zinc-400 hover:text-white tracking-wide text-left py-1">Onde Estamos</button>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 border-t border-zinc-900">
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleWhatsappContact();
                }}
                className="min-h-[44px] w-full bg-zinc-900 border border-zinc-800 text-zinc-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 text-emerald-450" /> WhatsApp
              </button>
              <button 
                onClick={() => {
                  setMobileMenuOpen(false);
                  onEnterPortal();
                }}
                id="btn-login-header-mobile"
                className="min-h-[44px] w-full bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center"
              >
                Login Portal
              </button>
            </div>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-24 md:pb-32 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto z-10 text-center">
        <div className="space-y-6 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/15 text-orange-400 font-mono text-[10px] tracking-widest uppercase font-black">
            <Sparkles className="w-3.5 h-3.5 animate-spin" /> ALUGOU, ACELEROU, FATUROU!
          </div>
          
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black font-sans leading-tight tracking-tight text-white">
            Aluguel de Motos <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-orange-500 to-amber-500">Sem Burocracia</span> para Aplicativos de Mobilidade
          </h1>
          
          <p className="text-zinc-400 text-sm md:text-base leading-relaxed">
            Liberdade e economia andam juntas. Alugue motos de alta durabilidade para Uber Moto, 99 Moto, Rappi ou iFood. Seguro total da cooperativa AR4 e assistência 24h em Recife e região.
          </p>

          {/* CTA action cluster */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button 
              onClick={() => scrollToSection('frota')}
              className="min-h-[48px] w-full sm:w-auto px-8 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-black font-black font-sans text-sm tracking-wide shadow-xl shadow-orange-500/10 hover:shadow-orange-500/25 active:scale-95 cursor-pointer flex items-center justify-center gap-2 transition-all group"
            >
              Ver Motos Disponíveis
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            
            <button 
              onClick={onEnterPortal}
              id="btn-hero-login"
              className="min-h-[48px] w-full sm:w-auto px-6 rounded-2xl bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer active:scale-95 transition-all flex items-center justify-center"
            >
              Acessar Área do Cliente
            </button>
          </div>
        </div>
      </section>

      {/* PERKS - DETAILS SECTION */}
      <section id="vantagens" className="py-20 bg-[#09090b] border-y border-zinc-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-[10px] font-mono text-orange-500 uppercase tracking-widest font-black">POR QUE ESCOLHER A MMOTOS?</span>
            <h2 className="text-2xl sm:text-3xl font-black font-sans tracking-tight text-white">Tudo Que Você Precisa Para Rodar Sem Dor De Cabeça</h2>
            <p className="text-zinc-500 text-xs md:text-sm">Desenvolvemos benefícios especiais focando no crescimento dos motoristas de aplicativo em Pernambuco.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {perks.map((perk, idx) => {
              const IconComponent = perk.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-zinc-950/40 border border-zinc-900 hover:border-zinc-800 p-6 rounded-3xl space-y-4 hover:shadow-lg transition-all"
                >
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center border border-zinc-900 ${perk.color} ${perk.bg}`}>
                    <IconComponent className="w-5 h-5 stroke-[2]" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-white tracking-tight leading-none font-sans">{perk.title}</h3>
                    <p className="text-xs text-zinc-400 font-sans leading-relaxed">{perk.description}</p>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* FLEET CATALOG SECTION */}
      <section id="frota" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-zinc-900">
          <div className="text-center md:text-left space-y-2">
            <span className="text-[10px] font-mono text-orange-500 uppercase tracking-widest font-black">NOSSOS MODELOS</span>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Motos Para Alugar Prontas Para o Trabalho</h2>
            <p className="text-zinc-500 text-xs md:text-sm">Veículos vistoriados, de alta confiabilidade e mecânica impecável para evitar interrupções.</p>
          </div>

          <div className="inline-flex bg-zinc-950 border border-zinc-900 p-1 rounded-2xl">
            <button 
              onClick={() => setFilterMode('available')}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer tracking-wide transition-all ${
                filterMode === 'available' 
                  ? 'bg-orange-500 text-black font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Exibir Disponíveis
            </button>
            <button 
              onClick={() => setFilterMode('all')}
              className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold cursor-pointer tracking-wide transition-all ${
                filterMode === 'all' 
                  ? 'bg-orange-500 text-black font-bold' 
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Ver Todas ({motorcycles.length})
            </button>
          </div>
        </div>

        {displayedMotos.length === 0 ? (
          <div className="text-center py-16 bg-zinc-950 border border-zinc-900 p-10 rounded-[32px] space-y-4">
            <Bike className="w-12 h-12 text-zinc-600 mx-auto animate-bounce" />
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-white">Sem motos disponíveis no momento</h3>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">No momento, todas as nossas motos estão alugadas pelos pilotos parceiros. Fale com nossa equipe de suporte para entrar na lista de espera!</p>
            </div>
            <button 
              onClick={() => handleWhatsappContact("Olá! Gostaria de consultar o tempo previsto de espera e entrar na lista de reserva para a próxima moto disponível para aluguel.")}
              className="px-6 py-2.5 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/25 text-xs font-semibold tracking-wide active:scale-95 transition-all outline-none"
            >
              Falar com o Suporte
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedMotos.map((moto) => (
              <div 
                key={moto.id} 
                className="bg-zinc-950 border border-zinc-900 hover:border-zinc-805 rounded-[32px] overflow-hidden flex flex-col justify-between group transition-colors shadow-xl"
              >
                {/* Bike Image Display with Status Badge */}
                <div className="relative bg-[#070708] h-48 border-b border-zinc-900 overflow-hidden flex items-center justify-center p-6">
                  {moto.image ? (
                    <img 
                      src={moto.image} 
                      alt={moto.model} 
                      onError={(e) => {
                        // Fallback in case SVG or base64 fails
                        e.currentTarget.src = LOGO_IMG;
                      }}
                      className="max-h-36 w-auto object-contain transform transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <Bike className="w-16 h-16 text-zinc-800" />
                  )}

                  {/* Absolute Badge */}
                  <span className={`absolute top-4 right-4 px-3 py-1 rounded-full text-[9px] font-mono tracking-wider font-extrabold uppercase border ${
                    moto.status === 'Disponível'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                  }`}>
                    {moto.status}
                  </span>
                </div>

                {/* Bike Information details */}
                <div className="p-6 space-y-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase tracking-widest block font-bold">
                      {moto.brand} • {moto.year}
                    </span>
                    <h3 className="text-base font-bold text-white tracking-tight font-sans">
                      {moto.model}
                    </h3>
                  </div>

                  {/* Key Stats rows */}
                  <div className="grid grid-cols-2 gap-3 text-xs bg-zinc-900/30 p-3 rounded-2xl border border-zinc-900/60 font-mono">
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-zinc-550 uppercase tracking-wide block">Quilometragem:</span>
                      <span className="text-[11px] font-bold text-zinc-300">
                        {moto.km.toLocaleString('pt-BR')} KM
                      </span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-zinc-550 uppercase tracking-wide block">Taxa Semanal:</span>
                      <span className="text-[11px] font-semibold text-orange-400">
                        R$ {moto.weeklyFee ? moto.weeklyFee.toFixed(2) : (moto.price / 10).toFixed(2)}/sem
                      </span>
                    </div>
                  </div>

                  {/* Highlights Bullet summary */}
                  <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
                    {moto.description || "Perfeita para jornadas diárias de aplicativos com extrema economia de combustível e dirigibilidade macia."}
                  </p>
                </div>

                {/* Reservation action bottom trigger */}
                <div className="p-6 pt-0">
                  {moto.status === 'Disponível' ? (
                    <button 
                      onClick={() => handleWhatsappContact(`Olá! Vi no catálogo do site que a moto "${moto.model}" (Ano ${moto.year}) está DISPONÍVEL para locação e gostaria de realizar a reserva dela!`)}
                      className="min-h-[44px] w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold uppercase text-xs tracking-wider rounded-xl cursor-pointer active:scale-95 shadow-md hover:shadow-orange-500/10 transition-all flex items-center justify-center gap-1.5 font-sans"
                    >
                      <MessageSquare className="w-4 h-4 fill-black text-black" /> Fazer Reserva no WhatsApp
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleWhatsappContact(`Olá! Gostaria de demonstrar interesse na moto "${moto.model}". Ela consta como alugada no momento, mas queria entrar na fila de espera para ela.`)}
                      className="min-h-[44px] w-full bg-zinc-900 text-zinc-550 border border-zinc-850 hover:border-zinc-800 hover:text-zinc-300 font-bold uppercase text-xs tracking-wider rounded-xl cursor-pointer active:scale-95 transition-all text-center font-sans"
                    >
                      Entrar na Fila de Espera
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </section>

      {/* HOW IT WORKS / PASSO A PASSO (Bento panel) */}
      <section className="py-20 bg-[#09090b] border-y border-zinc-900/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-[10px] font-mono text-orange-500 uppercase tracking-widest font-black">PROCESSO DE CONTRATAÇÃO</span>
            <h2 className="text-2xl sm:text-3xl font-black font-sans text-white tracking-tight">Como Alugar Em 4 Passos Simples</h2>
            <p className="text-zinc-500 text-xs md:text-sm">Desenvolvemos um fluxo desenhado para quem precisa de agilidade e transparência.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 font-sans">
            {[
              {
                step: "01",
                title: "Cadastro Seguro Online",
                desc: "Acesse a Área do Cliente, informe seus dados e faça o envio seguro das fotos dos seus documentos (CNH de Categoria A focado em aplicativos)."
              },
              {
                step: "02",
                title: "Análise Rápida",
                desc: "Nossa mesa interna valida seus dados cadastrais em tempo recorde sem amarras, definindo a aprovação da sua ficha."
              },
              {
                step: "03",
                title: "Retirada & Contrato",
                desc: "Assine digitalmente os termos de compromisso e retire sua moto revisada e ajustada diretamente no nosso pátio físico."
              },
              {
                step: "04",
                title: "Trabalhe Tranquilo",
                desc: "Comece a faturar alto transportando ou entregando, monitorando faturas, faturas pendentes de PIX e revisões de pátio direto pelo app."
              }
            ].map((item, idx) => (
              <div 
                key={idx} 
                className="bg-zinc-950 border border-zinc-900/60 p-6 rounded-3xl relative overflow-hidden group"
              >
                <span className="absolute top-4 right-4 text-3xl font-black font-mono text-zinc-900/60 group-hover:text-orange-500/10 transition-colors">
                  {item.step}
                </span>
                <div className="space-y-2 pt-4">
                  <h3 className="text-sm font-bold text-white tracking-tight font-sans leading-none">{item.title}</h3>
                  <p className="text-xs text-zinc-400 leading-relaxed font-sans">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* DETAILED LOCATION & GPS ACTION SECTION (As Requested) */}
      <section id="onde-estamos" className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-12">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Details column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2 text-center lg:text-left">
              <span className="text-[10px] font-mono text-orange-500 uppercase tracking-widest font-black">LOCALIZAÇÃO FÍSICA</span>
              <h2 className="text-2xl sm:text-3xl font-sans font-black text-white tracking-tight">Onde Fica a Sede da MMotos?</h2>
              <p className="text-zinc-550 text-xs md:text-sm">Venha retirar sua moto diretamente em nosso escritório físico. Estrutura completa pronta para acolher as suas solicitações.</p>
            </div>

            {/* Structured Address details block */}
            <div className="bg-zinc-950 border border-zinc-900 rounded-3xl p-6 space-y-4 font-sans text-xs">
              <div className="space-y-1.5">
                <span className="text-[9px] font-mono text-zinc-550 tracking-wide block uppercase font-bold">Endereço Principal</span>
                <div className="flex gap-3 text-zinc-300">
                  <MapPin className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-white text-sm">Escritório & Oficina Piedade</p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Rua Nossa Senhora do Desterro, 1143, 1º andar, Piedade, Jaboatão dos Guararapes / PE, CEP 54.420-215
                    </p>
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-900 pt-4 flex flex-col gap-2.5 font-mono text-[11px] text-zinc-400">
                <div className="flex justify-between items-center">
                  <span>Horário De Atendimento:</span>
                  <span className="text-white font-bold text-[10px] bg-zinc-900 px-2 py-0.5 rounded">Seg a Sex das 08h às 18h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Contato Administrativo:</span>
                  <a href="tel:81993933513" className="text-orange-400 hover:underline font-bold font-sans">(81) 99393-3513</a>
                </div>
              </div>
            </div>

            {/* GPS Nav Link Button precisely functional */}
            <button 
              onClick={handleTriggerNavigation}
              className="min-h-[48px] w-full rounded-2xl bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-black uppercase text-xs tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-95 transition-all font-sans"
            >
              <Navigation className="w-4 h-4 fill-black animate-pulse" /> Navegar Até a MMotos
            </button>
          </div>

          {/* Graphical Map visualization card */}
          <div className="lg:col-span-7">
            <div className="relative rounded-[40px] border border-zinc-900 bg-zinc-950 p-4 shadow-2xl overflow-hidden h-[360px] flex flex-col justify-between">
              
              {/* Fake aesthetic grid style simulating radar maps vector background */}
              <div className="absolute inset-0 bg-[#08080a] opacity-30 bg-[linear-gradient(to_right,#1f1f2e_1px,transparent_1px),linear-gradient(to_bottom,#1f1f2e_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none z-0"></div>
              
              {/* Soft map vector accents elements mapping coordinates */}
              <div className="absolute inset-0 flex items-center justify-center z-10">
                {/* Central pin layout */}
                <div className="relative">
                  <div className="absolute w-24 h-24 bg-orange-500/10 rounded-full filter blur-xl animate-ping -left-10 -top-10 pointer-events-none"></div>
                  <div className="absolute w-12 h-12 bg-orange-500/20 rounded-full filter blur-md -left-4 -top-4 pointer-events-none"></div>
                  
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center z-20 shadow-xl shadow-orange-500/20">
                    <Bike className="w-5 h-5 text-black" />
                  </div>
                </div>
              </div>

              <div className="z-20 bg-zinc-900/90 backdrop-blur border border-zinc-800 p-4 rounded-3xl space-y-1.5 self-start max-w-xs font-sans text-xs">
                <span className="text-[10px] text-orange-400 font-mono font-bold uppercase block tracking-wider">MAPA INTERATIVO</span>
                <p className="text-white font-extrabold text-[12px] leading-tight">Bairro de Piedade</p>
                <p className="text-[11px] text-zinc-400 leading-normal font-medium">Fácil acesso pelas vias principais próximo ao Jaboatão.</p>
              </div>

              <div className="z-20 bg-[#070708] border border-zinc-900 p-3.5 rounded-2xl flex items-center justify-between font-mono text-[10px] text-zinc-500 w-full mt-auto">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Coord: Lat -8.1636 / Lon -34.9142
                </span>
                <span className="text-zinc-600 font-bold uppercase">MMotos HQ</span>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* CONVERSION BOTTOM SECTION / FOOTER GRID */}
      <footer className="bg-[#070708] border-t border-zinc-900 pt-16 pb-8 text-xs text-zinc-500 font-sans">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-zinc-900/60">
          
          {/* Col 1 */}
          <div className="md:col-span-4 space-y-4 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2.5">
              <img src={LOGO_IMG} alt="MMotos Logo" className="h-9 object-contain filter drop-shadow-[0_2px_6px_rgba(249,115,22,0.1)]" />
              <div className="text-left">
                <span className="font-display font-black text-white text-md tracking-wider leading-none block">MMOTOS</span>
                <span className="text-[8px] font-mono text-orange-500 tracking-widest uppercase block mt-1 font-bold">SUA MOTO NA MÃO</span>
              </div>
            </div>
            
            <p className="text-zinc-500 leading-relaxed max-w-sm text-[11px]">
              Aluguel inteligente de motocicletas facilitado de ponta a ponta. Sua locomoção simplificada com seguro completo focado na sua segurança e rendimento de verdade.
            </p>
          </div>

          {/* Col 2 */}
          <div className="md:col-span-4 space-y-3 text-center md:text-left">
            <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider font-mono">Links Rápidos</h4>
            <div className="flex flex-col gap-2 font-semibold">
              <button onClick={() => scrollToSection('vantagens')} className="hover:text-white transition-colors cursor-pointer text-left mx-auto md:mx-0">Benefícios & Seguros</button>
              <button onClick={() => scrollToSection('frota')} className="hover:text-white transition-colors cursor-pointer text-left mx-auto md:mx-0">Modelos de Motos</button>
              <button onClick={() => scrollToSection('onde-estamos')} className="hover:text-white transition-colors cursor-pointer text-left mx-auto md:mx-0">Escritório Piedade</button>
            </div>
          </div>

          {/* Col 3 */}
          <div className="md:col-span-4 space-y-4 text-center md:text-left">
            <h4 className="text-white font-extrabold text-[11px] uppercase tracking-wider font-mono">Contato Direto</h4>
            <div className="space-y-1 mt-1 text-[11px]">
              <p className="text-zinc-400">Atendimento WhatsApp ou Ligação:</p>
              <p className="text-white font-mono font-bold text-sm leading-none pt-1">(81) 99393-3513</p>
              <p className="text-[10px] text-zinc-650 mt-1">AR4 Assistência 24h: 0800 940 1880</p>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-center text-[10px] text-zinc-600 font-mono">
          <div>
            &copy; 2026 MMotos Alves de Morais LTDA. Todos os direitos reservados.
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <button onClick={onEnterPortal} id="btn-footer-login" className="hover:text-orange-400 font-bold transition-colors">Acessar Cockpit</button>
            <span>•</span>
            <span>CNPJ: 39.135.774/0001-32</span>
            <span>•</span>
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-orange-500/40" /> Play Store Híbrido Pronto</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON FOR CONVERSIONS */}
      <div className="fixed bottom-6 right-6 z-40 animate-bounce duration-1000">
        <button 
          onClick={() => handleWhatsappContact("Olá! Estive navegando no seu site e gostaria de esclarecer dúvidas sobre os planos de aluguel de motos.")}
          className="p-3.5 rounded-full bg-[#25d366] hover:bg-[#20ba5a] text-black shadow-xl shadow-[#25d366]/20 transition-all hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center relative group"
          title="Fale Conosco no WhatsApp"
        >
          <MessageSquare className="w-6 h-6 fill-black text-black" />
          <span className="absolute right-14 bg-zinc-950 text-white border border-zinc-900 border-zinc-800 text-[10px] font-bold px-3 py-1.5 rounded-xl uppercase tracking-wider whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-300">
            Falar no WhatsApp
          </span>
        </button>
      </div>
    </div>
  );
}
