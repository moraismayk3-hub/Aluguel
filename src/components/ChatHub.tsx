import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  MessageSquare, 
  Send, 
  User, 
  Clock, 
  CheckCheck, 
  AlertCircle, 
  Search, 
  Calendar, 
  Check, 
  HelpCircle,
  Bike,
  Smartphone,
  Info,
  Shield,
  ArrowRight,
  CircleDot
} from "lucide-react";
import { UserAccount, ChatMessage, Motorcycle } from "../types";

interface ChatHubProps {
  currentUser: UserAccount | null;
  users?: UserAccount[];
  chatMessages: ChatMessage[];
  onUpdateChatMessages: (messages: ChatMessage[]) => void;
  motorcycles?: Motorcycle[];
}

export default function ChatHub({ 
  currentUser, 
  users = [], 
  chatMessages = [], 
  onUpdateChatMessages,
  motorcycles = []
}: ChatHubProps) {
  // Local state to override currentUser for ease of testing
  const [simulatedUser, setSimulatedUser] = useState<UserAccount | null>(null);

  // Determine active session user
  const activeUser = simulatedUser || currentUser;

  // Simulate timezone / business hours overrides for testing
  const [timeMode, setTimeMode] = useState<'real' | 'commercial' | 'offline'>('real');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check if standard operating hour (Monday-Friday 07:00 to 16:00)
  const getOperatingHoursStatus = () => {
    if (timeMode === 'commercial') {
      return { isWorking: true, label: "Aberto - Horário Comercial Simulado (Seg-Sex, 07h às 16h)" };
    }
    if (timeMode === 'offline') {
      return { isWorking: false, label: "Fechado - Horário Fora de Atendimento Simulado (Responderemos em breve)" };
    }

    // Real hours calculations
    const day = currentTime.getDay(); // 0 = Sunday, 6 = Saturday
    const hour = currentTime.getHours();
    
    const isWeekday = day >= 1 && day <= 5;
    const isWithinHours = hour >= 7 && hour < 16;
    const isWorking = isWeekday && isWithinHours;

    const weekdayNames = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
    const dayLabel = weekdayNames[day];
    const timeFormatted = `${String(hour).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`;

    if (isWorking) {
      return { isWorking: true, label: `Aberto - Horário Comercial (${dayLabel} às ${timeFormatted})` };
    } else {
      return { isWorking: false, label: `Fechado - Atendimento das 7h às 16h, Seg a Sex (${dayLabel} às ${timeFormatted})` };
    }
  };

  const status = getOperatingHoursStatus();

  // Search filter and selected tenant state for GESTOR view
  const [selectedTenantCpf, setSelectedTenantCpf] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [typedMessage, setTypedMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Derive consolidated list of locatarios from BOTH registered 'users' and active rentals in 'motorcycles'
  const getLocatarios = () => {
    const map = new Map<string, { cpf: string; name: string; phone: string; hasBike: boolean; bikePlate?: string; bikeModel?: string }>();

    // 1. Collect from registered users list
    users.forEach((u) => {
      if (u.role === 'locatario') {
        const cleanCpf = u.cpf.replace(/\D/g, "");
        if (cleanCpf) {
          map.set(cleanCpf, {
            cpf: u.cpf,
            name: u.name,
            phone: u.phone || "(Sem telefone)",
            hasBike: false
          });
        }
      }
    });

    // 2. Collect from motorcycles list (for tenants already holding a rented motorcycle)
    motorcycles.forEach((m) => {
      if (m.status === 'Alugada' && m.reservedByCpf) {
        const cleanCpf = m.reservedByCpf.replace(/\D/g, "");
        const existing = map.get(cleanCpf);
        if (existing) {
          existing.hasBike = true;
          existing.bikePlate = m.plate;
          existing.bikeModel = m.model;
        } else {
          map.set(cleanCpf, {
            cpf: m.reservedByCpf,
            name: m.reservedByName || "Locatário Cadastrado",
            phone: m.reservedByPhone || "(DDD) 99999-9999",
            hasBike: true,
            bikePlate: m.plate,
            bikeModel: m.model
          });
        }
      }
    });

    return Array.from(map.values());
  };

  const locatarios = getLocatarios();

  // Default select first tenant for gestor if none selected
  useEffect(() => {
    if (activeUser?.role === 'gestor' && !selectedTenantCpf && locatarios.length > 0) {
      setSelectedTenantCpf(locatarios[0].cpf.replace(/\D/g, ""));
    }
  }, [activeUser, locatarios, selectedTenantCpf]);

  // Scroll to bottom whenever messages reload
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatMessages, selectedTenantCpf, activeUser]);

  // Handle Send Message
  const handleSendMessage = (textToSend: string, senderOverrideRole?: 'gestor' | 'locatario', senderOverrideCpf?: string, senderOverrideName?: string) => {
    if (!textToSend.trim() || !activeUser) return;

    const senderRole = senderOverrideRole || activeUser.role;
    const senderCpf = senderOverrideCpf || activeUser.cpf;
    const senderName = senderOverrideName || activeUser.name;
    const now = new Date();
    const isoString = now.toISOString();

    // Determine deep thread channel ownership mapping
    let tenantCpf = "";
    if (senderRole === 'locatario') {
      tenantCpf = senderCpf.replace(/\D/g, "");
    } else {
      tenantCpf = selectedTenantCpf.replace(/\D/g, "");
    }

    if (!tenantCpf) {
      alert("Nenhum destinatário selecionado.");
      return;
    }

    const newMessage: ChatMessage = {
      id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      senderCpf: senderCpf.replace(/\D/g, ""),
      senderName,
      senderRole,
      locatarioCpf: tenantCpf,
      text: textToSend,
      timestamp: isoString
    };

    const nextMessages = [...chatMessages, newMessage];
    onUpdateChatMessages(nextMessages);
    setTypedMessage("");

    // --- Interactive Automated Flow representing instant connection ---
    // If sent by a locatario, simulate responding instantly
    if (senderRole === 'locatario') {
      setTimeout(() => {
        const isCurrentlyWorking = status.isWorking;
        let automaticText = "";

        if (isCurrentlyWorking) {
          // Inside commercial hours: smart helpful instant agent
          const responses = [
            `Olá, ${senderName}! Recebemos sua mensagem em nossa central de atendimento instantâneo. Um de nossos atendentes MMotos já foi notificado e está analisando seu relato para lhe responder com prioridade máxima.`,
            `Olá, ${senderName}! Mensagem recebida com sucesso. Identificamos seu cadastro em nosso sistema. Aguarde um instante que nosso gestor Mayk Morais irá lhe responder pelo chat.`,
            `Obrigado por entrar em contato, ${senderName}. Um analista administrativo está abrindo seu prontuário para lhe prestar suporte rápido. Nos envie qualquer imagem ou detalhe adicional se achar necessário.`
          ];
          automaticText = responses[Math.floor(Math.random() * responses.length)];
        } else {
          // Outside commercial hours: "Responderemos em breve." (Requisito estrito)
          automaticText = "Responderemos em breve. Nosso horário de funcionamento é de segunda a sexta-feira, das 7h às 16h.";
        }

        const replyMessage: ChatMessage = {
          id: `chat_auto_${Date.now()}`,
          senderCpf: "gestor_oficial",
          senderName: "Gestor MMotos (Suporte Oficial)",
          senderRole: 'gestor',
          locatarioCpf: tenantCpf,
          text: automaticText,
          timestamp: new Date().toISOString()
        };

        onUpdateChatMessages([...nextMessages, replyMessage]);
      }, 1200);
    }
  };

  // Filter messages for current active thread
  const getThreadMessages = () => {
    if (!activeUser) return [];

    let currentCpf = "";
    if (activeUser.role === 'locatario') {
      currentCpf = activeUser.cpf.replace(/\D/g, "");
    } else {
      currentCpf = selectedTenantCpf.replace(/\D/g, "");
    }

    return chatMessages.filter(msg => msg.locatarioCpf.replace(/\D/g, "") === currentCpf);
  };

  const activeMessages = getThreadMessages();

  // Helper formatting helper
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    } catch {
      return "00:00";
    }
  };

  const getDayFormatted = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    } catch {
      return "";
    }
  };

  // Filter locatarios list based on manager search
  const filteredLocatarios = locatarios.filter(l => 
    l.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    l.cpf.replace(/\D/g, "").includes(searchTerm.replace(/\D/g, ""))
  );

  // Info of selected tenant in manager view
  const activeTenantDetails = locatarios.find(l => l.cpf.replace(/\D/g, "") === selectedTenantCpf);

  // Clear chat completely
  const handleClearAllHistory = () => {
    if (confirm("Deseja realmente limpar todo o histórico de mensagens sincronizadas do chat no servidor?")) {
      onUpdateChatMessages([]);
    }
  };

  return (
    <div className="space-y-6" id="central-chat-hub">
      {/* 1. Header & Live Status with Operating Hours Override */}
      <div className="bg-zinc-950 p-5 rounded-2xl border border-zinc-900 shadow-xl flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-orange-500 font-bold uppercase tracking-wider block">Central MMotos</span>
          <h1 className="text-xl md:text-2xl font-display font-bold text-white tracking-tight flex items-center gap-2">
             Chat de Suporte Instantâneo
          </h1>
          <p className="text-xs text-zinc-400">
             Comunicação direta em tempo real de segunda a sexta-feira, das 7h às 16h.
          </p>
        </div>

        {/* Operating status + override switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto bg-zinc-900/40 p-3 rounded-xl border border-zinc-900">
          <div className="space-y-1.5 shrink-0 px-2">
            <span className="text-[9px] font-mono text-zinc-500 uppercase font-black block">Status de Atendimento</span>
            <div className="flex items-center gap-2">
              <span className={`relative flex h-2.5 w-2.5`}>
                {status.isWorking && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${status.isWorking ? 'bg-emerald-500' : 'bg-amber-500/80'}`}></span>
              </span>
              <span className={`text-xs font-bold font-mono ${status.isWorking ? 'text-emerald-400' : 'text-amber-500/90'}`}>
                {status.isWorking ? "ONLINE" : "OFFLINE (Breve)"}
              </span>
            </div>
            <span className="text-[10px] text-zinc-400 block max-w-xs leading-none">
              {status.label}
            </span>
          </div>

          <div className="h-px sm:h-8 w-full sm:w-px bg-zinc-800 my-1 sm:my-0"></div>

          {/* Tester toggle buttons */}
          <div className="flex flex-col gap-1.5 justify-center py-1">
            <span className="text-[9px] font-mono text-zinc-500 uppercase font-black px-1.5 block">Simular Horário (Teste)</span>
            <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800 gap-1">
              <button 
                onClick={() => setTimeMode('real')}
                className={`px-2 py-1 text-[9px] font-bold font-mono rounded cursor-pointer transition-colors ${timeMode === 'real' ? 'bg-orange-500 text-black' : 'text-zinc-400 hover:text-white'}`}
                title="Sincronizar com o relógio real do seu dispositivo"
              >
                REAL
              </button>
              <button 
                onClick={() => setTimeMode('commercial')}
                className={`px-2 py-1 text-[9px] font-bold font-mono rounded cursor-pointer transition-colors ${timeMode === 'commercial' ? 'bg-emerald-500 text-black' : 'text-zinc-400 hover:text-white'}`}
                title="Forçar horário comercial da loja (Seg-Sex, 07:00 às 16:00) para testar respostas de chat instantâneo"
              >
                SEG-SEX
              </button>
              <button 
                onClick={() => setTimeMode('offline')}
                className={`px-2 py-1 text-[9px] font-bold font-mono rounded cursor-pointer transition-colors ${timeMode === 'offline' ? 'bg-amber-500 text-black' : 'text-zinc-400 hover:text-white'}`}
                title="Forçar horário fechado para demonstrar envio de resposta automática 'Responderemos em breve'"
              >
                OFFLINE
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Check if logged in. If not, show simulated accounts chooser */}
      <AnimatePresence mode="wait">
        {!activeUser ? (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="bg-zinc-950 border border-zinc-900 rounded-2xl p-8 text-center space-y-6 max-w-xl mx-auto"
          >
            <div className="w-16 h-16 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-orange-500 mx-auto">
              <MessageSquare className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h2 className="text-lg font-bold text-white font-display">Acesse o Chat Móvel MMotos</h2>
              <p className="text-xs text-zinc-400 leading-relaxed max-w-sm mx-auto">
                Para fins de avaliação e testabilidade, você pode simular o login do suporte imediatamente clicando em uma das contas teste abaixo:
              </p>
            </div>

            <div className="flex flex-col gap-3 max-w-xs mx-auto">
              <button
                onClick={() => setSimulatedUser({
                  cpf: "000.000.000-00",
                  name: "Mayk Morais (Gestor)",
                  phone: "(11) 98000-0000",
                  role: "gestor"
                })}
                className="w-full h-11 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <Shield className="w-4 h-4" />
                Acessar como Gestor
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="text-[10px] font-mono text-zinc-600 font-extrabold uppercase">ou simular locatários</div>

              <button
                onClick={() => setSimulatedUser({
                  cpf: "022.198.994-38",
                  name: "Edson Pereira Gomes da Silva",
                  phone: "(11) 98888-7777",
                  role: "locatario"
                })}
                className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                Edson Pereira (Com Moto CG)
              </button>

              <button
                onClick={() => setSimulatedUser({
                  cpf: "888.777.666-44",
                  name: "Jefferson Antunes Santos",
                  phone: "(11) 97777-5555",
                  role: "locatario"
                })}
                className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <div className="w-2 h-2 rounded-full bg-zinc-500"></div>
                Jefferson (Sem Moto Vinculada)
              </button>
            </div>

            <div className="pt-2 border-t border-zinc-900/50 text-[11px] text-zinc-500 flex items-center justify-center gap-1">
              <Info className="w-3.5 h-3.5 text-zinc-600" />
              <span>Dica: Registre usuários no menu 'Clientes' para que apareçam como cadastrados</span>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[550px] relative"
          >
            {/* 2A. LEFT BAR - SIDEBAR FOR GESTOR / GENERAL INFO FOR LOCATARIO */}
            {activeUser.role === 'gestor' ? (
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden flex flex-col h-full shadow-lg">
                <div className="p-4 border-b border-zinc-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-zinc-400 uppercase tracking-wider">Conversas dos Locatários</span>
                    {chatMessages.length > 0 && (
                      <button
                        onClick={handleClearAllHistory}
                        className="text-[10px] text-red-500 hover:text-red-400 font-mono font-bold cursor-pointer transition-colors"
                      >
                        Limpar Tudo
                      </button>
                    )}
                  </div>

                  {/* Search input to locate renters */}
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
                    <input 
                      type="text" 
                      placeholder="Filtrar por nome ou CPF..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full h-9 bg-zinc-900 border border-zinc-800 rounded-xl pl-9 pr-4 text-xs text-white focus:border-orange-500 outline-none transition-all placeholder-zinc-500"
                    />
                  </div>
                </div>

                {/* List of renters */}
                <div className="flex-1 overflow-y-auto divide-y divide-zinc-900/60 pb-4">
                  {filteredLocatarios.length === 0 ? (
                    <div className="p-6 text-center text-zinc-500 text-xs font-mono">
                      Nenhum locatário cadastrado encontrado.
                    </div>
                  ) : (
                    filteredLocatarios.map((loc) => {
                      const cleanCpf = loc.cpf.replace(/\D/g, "");
                      const isSelected = cleanCpf === selectedTenantCpf;

                      // Get any last message sent in this channel
                      const threadMsgs = chatMessages.filter(m => m.locatarioCpf.replace(/\D/g, "") === cleanCpf);
                      const lastMsg = threadMsgs[threadMsgs.length - 1];

                      return (
                        <button
                          key={loc.cpf}
                          onClick={() => setSelectedTenantCpf(cleanCpf)}
                          className={`w-full p-3.5 flex items-start gap-3 text-left transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-orange-500/10 border-l-2 border-orange-500' 
                              : 'hover:bg-zinc-900/30 border-l-2 border-transparent'
                          }`}
                        >
                          <div className="relative shrink-0">
                            <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 text-xs font-sans font-extrabold uppercase">
                              {loc.name.charAt(0)}
                            </div>
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-zinc-950 border border-zinc-900 rounded-full flex items-center justify-center">
                              <span className={`w-1.5 h-1.5 rounded-full ${loc.hasBike ? 'bg-orange-500' : 'bg-zinc-500'}`}></span>
                            </span>
                          </div>

                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-white truncate pr-1">{loc.name}</span>
                              {lastMsg && (
                                <span className="text-[9px] text-zinc-500 font-mono font-bold shrink-0">
                                  {getDayFormatted(lastMsg.timestamp)}
                                </span>
                              )}
                            </div>

                            {/* Small vehicle indicator */}
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {loc.hasBike ? (
                                <span className="px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-400 text-[9px] font-mono font-bold uppercase tracking-tight flex items-center gap-0.5 border border-orange-500/20">
                                  <Bike className="w-2.5 h-2.5" />
                                  {loc.bikePlate}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-500 text-[9px] font-mono font-bold uppercase tracking-tight flex items-center gap-0.5 border border-zinc-800">
                                  Sem moto vinculada
                                </span>
                              )}
                              <span className="text-[9px] text-zinc-500 font-mono">{loc.cpf}</span>
                            </div>

                            {/* Crop last text message preview */}
                            <p className="text-[10px] text-zinc-400 truncate mt-1 italic leading-tight">
                              {lastMsg ? `${lastMsg.senderRole === 'gestor' ? 'Você: ' : ''}${lastMsg.text}` : "(Sem histórico de conversa)"}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              /* LOCATARIO EXPLANATION PANEL */
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex flex-col justify-between h-full shadow-lg">
                <div className="space-y-4">
                  <div className="p-3 bg-zinc-900/60 border border-zinc-900 rounded-xl flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-orange-500 font-sans shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[8px] font-mono font-black text-zinc-500 uppercase tracking-widest block">Minhas Credenciais</span>
                      <h3 className="text-xs font-bold text-white truncate">{activeUser.name}</h3>
                      <p className="text-[10px] text-zinc-400 font-mono mt-0.5">CPF: {activeUser.cpf}</p>
                    </div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <h4 className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider block">Suporte Oficial MMotos</h4>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Nossa equipe atende instantaneamente no horário comercial estabelecido.
                    </p>

                    <div className="bg-[#101014] p-3 rounded-xl space-y-2.5 border border-zinc-900 text-xs">
                      <div className="flex justify-between items-center text-zinc-300 border-b border-zinc-900 pb-1.5 font-mono text-[10px]">
                        <span>DIAS DO SUPORTE</span>
                        <span className="font-bold text-white">Segunda a Sexta</span>
                      </div>
                      <div className="flex justify-between items-center text-zinc-300 font-mono text-[10px]">
                        <span>HORÁRIO OFICIAL</span>
                        <span className="font-bold text-white">07:00h às 16:00h</span>
                      </div>
                    </div>
                  </div>

                  {/* Find active motorcycle details */}
                  <div className="pt-2">
                    <span className="text-[9px] font-mono text-zinc-500 uppercase font-black block mb-1.5">Minha Moto Vinculada</span>
                    {(() => {
                      const clientCpf = activeUser.cpf.replace(/\D/g, "");
                      const clientBike = motorcycles.find(m => m.reservedByCpf?.replace(/\D/g, "") === clientCpf);

                      if (clientBike) {
                        return (
                          <div className="p-3 bg-orange-500/5 border border-orange-500/10 rounded-xl space-y-1.5">
                            <div className="flex items-center gap-2">
                              <Bike className="w-4 h-4 text-orange-500" />
                              <span className="text-xs font-bold text-white">{clientBike.model}</span>
                            </div>
                            <div className="flex gap-2 text-[10px] font-mono text-zinc-400">
                              <span>Placa: <strong className="text-orange-400 font-bold uppercase">{clientBike.plate}</strong></span>
                              <span>•</span>
                              <span>Ano: {clientBike.year}</span>
                            </div>
                          </div>
                        );
                      } else {
                        return (
                          <div className="p-3 bg-zinc-900/30 border border-zinc-900 rounded-xl text-center">
                            <span className="text-xs text-zinc-500 italic block font-mono">Nenhuma motocicleta alugada ou vinculada a suas credenciais de locatário.</span>
                            <span className="text-[9px] text-[#22c55e]/90 font-mono font-bold mt-1 block">Cadastro Ativo - Livre para Chat!</span>
                          </div>
                        );
                      }
                    })()}
                  </div>
                </div>

                <div className="space-y-3 pt-6 border-t border-zinc-900/60">
                  <div className="text-[10px] text-zinc-500 text-center flex items-center justify-center gap-1.5">
                    <CircleDot className="w-3.5 h-3.5 text-zinc-600 focus:outline-none" />
                    <span>Conexão Segura Ativa (SSL-256)</span>
                  </div>
                  
                  {/* Persona Switch back */}
                  <button 
                    onClick={() => {
                      setSimulatedUser(null);
                    }}
                    className="w-full py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-850 text-zinc-400 text-[10px] font-mono font-bold rounded-xl cursor-pointer transition-colors"
                  >
                     Sair do Modo de Simulação
                  </button>
                </div>
              </div>
            )}

            {/* 2B. RIGHT MAIN AREA - CHAT THREAD PORT */}
            <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl flex flex-col h-full overflow-hidden shadow-lg">
              
              {/* Header profile of peer chat */}
              {activeUser.role === 'gestor' && !activeTenantDetails ? (
                <div className="p-4 border-b border-zinc-900 bg-zinc-950/80 flex items-center justify-center h-14">
                  <span className="text-xs font-mono text-zinc-500">Selecione um locatário na coluna esquerda para conversar</span>
                </div>
              ) : (
                <div className="p-4 border-b border-zinc-900 bg-zinc-950/80 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center font-bold text-orange-500">
                      {activeUser.role === 'gestor' ? activeTenantDetails?.name.charAt(0) : "G"}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-tight">
                        {activeUser.role === 'gestor' ? activeTenantDetails?.name : "Suporte Administrativo MMotos"}
                      </h4>
                      <span className="text-[10px] text-zinc-500 font-mono block mt-0.5">
                        {activeUser.role === 'gestor' ? (
                          `CPF: ${activeTenantDetails?.cpf} • ${activeTenantDetails?.phone}`
                        ) : (
                          "Atendimento Virtual e Humano Conectados"
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Simulator persona toggle shortcut inside chat */}
                    <span className="text-[10px] font-mono font-bold text-zinc-400 mr-2 bg-zinc-900 px-2 py-1 rounded">
                      Eu: {activeUser.name}
                    </span>
                    {simulatedUser && (
                      <button
                        onClick={() => setSimulatedUser(null)}
                        className="text-[9px] bg-red-950 hover:bg-red-900 text-red-400 px-2 py-1 rounded font-mono font-bold cursor-pointer transition-colors"
                        title="Desconectar do usuário simulado"
                      >
                        Sair
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Chat conversations scroll workspace */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-950/20">
                
                {/* Notice alerting about current working hours schedule */}
                {!status.isWorking && (
                  <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-start gap-2 max-w-md mx-auto">
                    <Clock className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-[11px] font-bold text-amber-400">Canal Ativo Fora do Horário Comercial</p>
                      <p className="text-[10px] text-zinc-400 leading-normal mt-0.5 font-sans">
                        Mensagens postadas agora receberão a resposta automática de ausência <strong className="text-amber-500/90">"Responderemos em breve."</strong>, respeitando o expediente da loja (Seg a Sex, das 7h às 16h).
                      </p>
                    </div>
                  </div>
                )}

                {activeMessages.map((msg) => {
                  const isMe = msg.senderCpf === activeUser.cpf.replace(/\D/g, "") || (msg.senderRole === activeUser.role && msg.senderCpf !== "gestor_oficial" && activeUser.role === 'gestor');
                  
                  return (
                    <div 
                      key={msg.id} 
                      className={`flex flex-col max-w-[80%] ${
                        isMe ? 'ml-auto items-end' : 'mr-auto items-start'
                      }`}
                    >
                      {/* Name of sender in thread */}
                      <span className="text-[8px] font-mono text-zinc-500 font-bold mb-0.5 px-1.5 uppercase">
                        {isMe ? "Você" : msg.senderName}
                      </span>
                      
                      <div className={`p-3 rounded-2xl text-xs leading-relaxed font-sans ${
                        isMe 
                          ? 'bg-orange-500 text-black font-semibold rounded-tr-none shadow-md' 
                          : 'bg-zinc-900 text-zinc-200 rounded-tl-none border border-zinc-800'
                      }`}>
                        {msg.text}
                      </div>

                      <div className="text-[8px] text-zinc-500 font-mono mt-1 flex items-center gap-1 px-1">
                        <span>{getDayFormatted(msg.timestamp)} {formatTime(msg.timestamp)}</span>
                        {isMe && <CheckCheck className="w-3.5 h-3.5 text-orange-400" />}
                      </div>
                    </div>
                  );
                })}

                {activeMessages.length === 0 && (
                  <div className="h-full min-h-[250px] flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <div className="w-12 h-12 rounded-full bg-zinc-900 border border-zinc-850 flex items-center justify-center text-zinc-600">
                      <MessageSquare className="w-6 h-6" />
                    </div>
                    <span className="text-xs text-zinc-500 font-mono">Nenhuma mensagem trocada ainda neste canal de atendimento.</span>
                    <span className="text-[10px] text-zinc-600">Digite uma mensagem para iniciar o chat instantâneo!</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Botão de Simulação de Mensagem do Cliente na visão do gestor (para facilidade de teste) */}
              {activeUser.role === 'gestor' && activeTenantDetails && (
                <div className="px-4 py-2 bg-[#121216] border-t border-b border-zinc-900 flex justify-between items-center gap-2">
                  <span className="text-[9px] font-mono text-zinc-500 uppercase font-black">Área de Teste do Administrador:</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const randomUserIssues = [
                          "Olá, gostaria de saber se meu pagamento semanal caiu no sistema?",
                          "Estou querendo alugar mais uma CG para o meu irmão. Tem disponível?",
                          "Preciso agendar a troca de óleo preventiva da minha moto.",
                          "Sofri uma queda leve e arranhou o protetor de carenagem guidão. Quanto fica a manutenção?"
                        ];
                        const issue = randomUserIssues[Math.floor(Math.random() * randomUserIssues.length)];
                        handleSendMessage(issue, 'locatario', activeTenantDetails.cpf, activeTenantDetails.name);
                      }}
                      className="px-2 py-1 bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 rounded text-[9px] font-bold text-zinc-300 cursor-pointer transition-colors"
                      title="Simula o locatário selecionado enviando uma mensagem fictícia para você"
                    >
                      🙋‍♂️ Locatário: Simular Envio
                    </button>
                  </div>
                </div>
              )}

              {/* Input field text prompt panel */}
              {activeUser.role === 'gestor' && !activeTenantDetails ? null : (
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!typedMessage.trim()) return;
                    handleSendMessage(typedMessage);
                  }} 
                  className="p-3 border-t border-zinc-900 bg-zinc-950 flex items-center gap-2 shrink-0"
                >
                  <input 
                    type="text" 
                    placeholder={
                      status.isWorking 
                        ? "Digite sua mensagem em tempo real..." 
                        : "Funcionamento offline. Mensagem disparará aviso 'Responderemos em breve'..."
                    }
                    value={typedMessage}
                    onChange={(e) => setTypedMessage(e.target.value)}
                    className="flex-1 h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all"
                  />
                  
                  <button
                    type="submit"
                    className="h-11 w-11 rounded-xl bg-orange-500 hover:bg-orange-400 text-black flex items-center justify-center transition-all cursor-pointer shadow-md select-none shrink-0"
                    title="Enviar mensagem instantânea"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
