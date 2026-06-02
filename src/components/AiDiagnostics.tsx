import React, { useState, useRef, useEffect } from "react";
import { 
  Cpu, 
  Send, 
  Wrench, 
  Sparkles, 
  Trash2, 
  Volume2, 
  Bot, 
  User,
  ListRestart
} from "lucide-react";
import { getApiUrl } from "../utils/api";

interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export default function AiDiagnostics() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial-msg",
      sender: 'assistant',
      text: "Olá! Sou o **Assistente Inteligente MMotos**. \n\nPosso ajudar você com diagnósticos técnicos, sugestões de reparo, listas de revisão preventiva, mecânica especializada de motos (Suzuki, Honda, Yamaha,, BMW, Kawasaki, Royal Enfield, Ducati) e muito mais! \n\nQual é o sintoma ou defeito que você está enfrentando?",
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Suggested diagnostic tokens
  const suggestions = [
    { label: "Dificuldade na Partida Fria", query: "Minha moto custa a pegar de manhã fria. O que pode ser? É uma Hornet carburada." },
    { label: "Estalo ao frear a suspensão", query: "Estalos estranhos na dianteira da CG 160 ao usar o freio dianteiro. O que inspecionar?" },
    { label: "Luz de Injeção Acesas", query: "A luz de injeção da MT-07 acendeu, o painel não mostra erro específico, mas ela falha em giro alto." },
    { label: "Sintoma de Estator Ruim", query: "Como testar se o problema elétrico de bateria descarregando é o retificador de voltagem ou estator?" }
  ];

  // Auto-scroll logic
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputText;
    if (!textToSend.trim() || isLoading) return;

    // Add user message
    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText("");
    setIsLoading(true);

    try {
      const response = await fetch(getApiUrl("/api/gemini/generate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          history: messages.slice(1).map(m => ({ sender: m.sender, text: m.text }))
        }),
      });

      if (!response.ok) {
        throw new Error("Resposta do servidor não amigável");
      }

      const data = await response.json();
      
      const botMsg: Message = {
        id: `msg-${Date.now()}-bot`,
        sender: 'assistant',
        text: data.text || "Desculpe, não consegui obter um parecer adequado. Tente novamente mais tarde.",
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: `msg-${Date.now()}-bot-error`,
        sender: 'assistant',
        text: "🚨 **Falha de sincronização:** Não foi possível contactar o servidor ou processar o diagnóstico Gemini no momento. Verifique as credenciais ou tente novamente.",
        timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (confirm("Deseja apagar o histórico de diagnósticos?")) {
      setMessages([
        {
          id: "initial-msg-reset",
          sender: 'assistant',
          text: "Histórico de diagnóstico limpo com sucesso. Qual o novo sintoma da motocicleta que vamos investigar agora?",
          timestamp: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  // Helper function to render text with markdown support (basic HTML formats)
  const formatMarkdown = (text: string) => {
    // Escape standard code characters then transform basic markdown elements
    let formatted = text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // bold
      .replace(/\*(.*?)\*/g, '<em>$1</em>') // italics
      .replace(/### (.*?)\n/g, '<h4 class="text-sm font-display font-bold text-white mt-3 mb-1 uppercase text-orange-400 border-b border-zinc-800/60 pb-1">$1</h4>') // header 3
      .replace(/## (.*?)\n/g, '<h3 class="text-base font-display font-bold text-white mt-4 mb-2 tracking-wide text-gradient">$1</h3>') // header 2
      .replace(/# (.*?)\n/g, '<h2 class="text-lg font-display font-extrabold text-white mt-5 mb-3 tracking-wider">$1</h2>') // header 1
      .replace(/- (.*?)\n/g, '<li class="ml-4 list-disc text-zinc-300">$1</li>') // list bullet
      .replace(/`([^`]+)`/g, '<code class="bg-zinc-950 px-1 py-0.5 rounded text-rose-400 font-mono text-[11px] border border-zinc-800">$1</code>') // inline code
      .replace(/\n/g, '<br />'); // line breaks
      
    return <span dangerouslySetInnerHTML={{ __html: formatted }} />;
  };

  return (
    <div className="space-y-6 flex flex-col h-[calc(100vh-140px)]">
      {/* Header Info */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-orange-500" /> Analisador de Sintomas I.A.
          </h2>
          <p className="text-xs text-zinc-400 font-mono">POWERED BY GOOGLE GEMINI 3.5 FLASH</p>
        </div>

        <button 
          onClick={clearChat}
          className="bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 rounded-lg p-2 text-xs flex items-center gap-1.5 transition-all font-medium"
        >
          <Trash2 className="w-4 h-4" /> Limpar Conversa
        </button>
      </div>

      {/* Main chat layout */}
      <div className="flex-1 bg-zinc-900/40 border border-zinc-800/80 rounded-2xl flex flex-col md:flex-row overflow-hidden min-h-[400px]">
        {/* Suggestion left bar */}
        <div className="w-full md:w-64 bg-zinc-950/80 p-5 border-b md:border-b-0 md:border-r border-zinc-800/80 flex flex-col justify-between gap-6 shrink-0">
          <div className="space-y-4">
            <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-wider block">CONSULTAS POPULARES</span>
            <div className="space-y-2">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(s.query)}
                  className="w-full text-left p-3 rounded-xl bg-zinc-900 hover:bg-zinc-850 hover:border-orange-500/30 border border-zinc-800/60 transition-all text-xs text-zinc-300 font-medium leading-normal flex flex-col gap-1 group"
                >
                  <span className="text-[10px] font-mono text-orange-500 font-semibold group-hover:underline">Sugestão #{idx+1}</span>
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-zinc-900/60 rounded-xl p-3 border border-zinc-800 text-[10px] text-zinc-500 leading-relaxed font-mono">
            ⚠️ <strong>Importante:</strong> Este assistente virtual mecanizado auxilia na investigação preliminar de falhas. As verificações práticas físicas devem ser feitas por técnicos utilizando equipamentos de segurança recomendados.
          </div>
        </div>

        {/* Chat window panel */}
        <div className="flex-1 flex flex-col justify-between bg-zinc-900/20">
          {/* Output Messages scrolling box */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-h-[480px]">
            {messages.map((m) => (
              <div 
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
              >
                {/* Avatar Icon */}
                <div className={`p-2 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  m.sender === 'user' 
                    ? 'bg-zinc-800 text-zinc-300 border-zinc-700' 
                    : 'bg-orange-500/10 text-orange-500 border-orange-500/20 glow-orange'
                }`}>
                  {m.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Bubble message */}
                <div className={`rounded-2xl p-4 text-xs leading-relaxed space-y-1 shadow-md border ${
                  m.sender === 'user'
                    ? 'bg-orange-500 text-black border-orange-400 font-medium rounded-tr-none'
                    : 'bg-zinc-900 text-zinc-300 border-zinc-800/80 rounded-tl-none'
                }`}>
                  <p>{formatMarkdown(m.text)}</p>
                  <span className={`block text-[9px] text-right mt-1 ${m.sender === 'user' ? 'text-black/60' : 'text-zinc-500'}`}>
                    {m.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Simulated typign state loader */}
            {isLoading && (
              <div className="flex gap-3 max-w-[50%]">
                <div className="p-2 h-9 w-9 rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 flex items-center justify-center animate-spin">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-zinc-950 rounded-2xl rounded-tl-none p-4 text-zinc-500 text-xs font-mono border border-zinc-800/80 flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                  <span className="w-2 h-2 bg-orange-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  <span className="ml-1 text-[10px]">Analisando esquemas de motocicletas...</span>
                </div>
              </div>
            )}
            
            <div ref={scrollRef} />
          </div>

          {/* Interactive input panel */}
          <div className="bg-zinc-950 p-4 border-t border-zinc-800/80">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
                disabled={isLoading}
                placeholder="Ex Nome da moto + Sintomas (Ex: CB650R não liga fria)..."
                className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-orange-500 rounded-xl px-4 py-3 text-xs text-white placeholder-zinc-500 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => handleSendMessage()}
                disabled={isLoading || !inputText.trim()}
                className="bg-orange-500 hover:bg-orange-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold p-3 rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
