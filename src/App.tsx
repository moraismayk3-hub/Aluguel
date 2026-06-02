import React, { useState, useEffect } from "react";
import { 
  Wrench, 
  Bike, 
  Boxes, 
  DollarSign, 
  LayoutDashboard, 
  Menu, 
  X,
  Sparkles,
  RefreshCw,
  Heart,
  LogOut,
  Users,
  FileText,
  CreditCard,
  ShieldAlert,
  Settings,
  Share2,
  MessageSquare,
  Database,
  ArrowLeft
} from "lucide-react";
import { AppState, ServiceSchedule, Motorcycle, Part, FinancialTransaction, UserAccount, FineRecord, TributeRecord, Referral, ChatMessage } from "./types";

// Import custom submodules
import Dashboard from "./components/Dashboard";
import ServiceSchedules from "./components/ServiceSchedules";
import MotoCatalog from "./components/MotoCatalog";
import PartsInventory from "./components/PartsInventory";
import Financials from "./components/Financials";
import LoginScreen from "./components/LoginScreen";
import ClientsManager from "./components/ClientsManager";
import ContractsManager from "./components/ContractsManager";
import FinesManager from "./components/FinesManager";
import BusinessManagement from "./components/BusinessManagement";
import ReferralsTracker from "./components/ReferralsTracker";
import ChatHub from "./components/ChatHub";
import DatabaseBrowser from "./components/DatabaseBrowser";
import TenantHub from "./components/TenantHub";
import FinanceiroManager from "./components/FinanceiroManager";
import LandingPage from "./components/LandingPage";
import { getApiUrl } from "./utils/api";

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [view, setViewInternal] = useState<string>("dashboard");
  const [history, setHistory] = useState<string[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showLandingPage, setShowLandingPage] = useState(true);

  const setView = (newView: string) => {
    setViewInternal(prevView => {
      if (newView !== prevView) {
        setHistory(prevHistory => {
          if (prevHistory[prevHistory.length - 1] === prevView) {
            return prevHistory;
          }
          return [...prevHistory, prevView];
        });
      }
      return newView;
    });
  };

  const handleGoBack = () => {
    setHistory(prevHistory => {
      if (prevHistory.length === 0) return prevHistory;
      const destination = prevHistory[prevHistory.length - 1];
      setViewInternal(destination);
      return prevHistory.slice(0, -1);
    });
  };

  // App database state
  const [state, setState] = useState<AppState>({
    services: [],
    motorcycles: [],
    inventory: [],
    transactions: []
  });

  // Load database on start
  useEffect(() => {
    let active = true;
    
    async function fetchDB() {
      try {
        const response = await fetch(getApiUrl("/api/db"));
        if (!response.ok) throw new Error("Erro de resposta");
        const data = await response.json();
        if (active) {
          // Normalize the loaded state immediately to avoid undefined errors
          const normalizedState: AppState = {
            services: data.services || [],
            motorcycles: data.motorcycles || [],
            inventory: data.inventory || [],
            transactions: data.transactions || [],
            users: data.users || [],
            fines: data.fines || [],
            tributes: data.tributes || [],
            referrals: data.referrals || [],
            chatMessages: data.chatMessages || []
          };
          setState(normalizedState);
          setLoading(false);
        }
      } catch (err) {
        console.error("Falha ao sincronizar banco de dados:", err);
        if (active) {
          setLoading(false);
        }
      }
    }
    
    fetchDB();
    return () => {
      active = false;
    };
  }, []);

  // Sync state with server disk
  const saveStateToServer = async (updatedState: AppState) => {
    try {
      await fetch(getApiUrl("/api/db"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedState)
      });
    } catch (err) {
      console.error("Erro ao sincronizar gravação com servidor:", err);
    }
  };

  // State handlers propagated to child submodules
  const handleUpdateServices = (services: ServiceSchedule[], inventoryUpdate?: Part[]) => {
    const nextState = {
      ...state,
      services,
      ...(inventoryUpdate ? { inventory: inventoryUpdate } : {})
    };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateMotorcycles = (motorcycles: Motorcycle[]) => {
    const nextState = { ...state, motorcycles };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateInventory = (inventory: Part[]) => {
    const nextState = { ...state, inventory };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateTransactions = (transactions: FinancialTransaction[]) => {
    const nextState = { ...state, transactions };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateFines = (fines: FineRecord[]) => {
    const nextState = { ...state, fines };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateTributes = (tributes: TributeRecord[]) => {
    const nextState = { ...state, tributes };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateReferrals = (referrals: Referral[]) => {
    const nextState = { ...state, referrals };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateChatMessages = (chatMessages: ChatMessage[]) => {
    const nextState = { ...state, chatMessages };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleRegisterUser = (newUser: UserAccount) => {
    const updatedUsers = [...(state.users || []), newUser];
    const nextState = { ...state, users: updatedUsers };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleLoginSuccess = (loggedInUser: { name: string; cpf: string; role: 'gestor' | 'locatario'; phone?: string }) => {
    const matchedUser = state.users?.find(u => u.cpf.replace(/\D/g, "") === loggedInUser.cpf.replace(/\D/g, ""));
    const fullUser = matchedUser ? { ...loggedInUser, ...matchedUser } : loggedInUser;
    setUser(fullUser);
    setHistory([]);
    if (loggedInUser.role === 'locatario') {
      setView("dashboard");
    } else {
      setView("dashboard");
    }
  };

  const handleUpdateUser = (updatedUserData: { name: string; cpf: string; role: 'gestor' | 'locatario'; phone?: string; cnh?: string; address?: string; email?: string }) => {
    setUser(updatedUserData);
    const updatedUsers = (state.users || []).map(u => u.cpf.replace(/\D/g, "") === updatedUserData.cpf.replace(/\D/g, "")
      ? { ...u, ...updatedUserData }
      : u
    );
    const exists = (state.users || []).some(u => u.cpf.replace(/\D/g, "") === updatedUserData.cpf.replace(/\D/g, ""));
    const nextUsers = exists ? updatedUsers : [...(state.users || []), updatedUserData];
    
    const nextState = { ...state, users: nextUsers };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleUpdateUserAccount = (updatedUser: UserAccount) => {
    if (user && user.cpf.replace(/\D/g, "") === updatedUser.cpf.replace(/\D/g, "")) {
      setUser(prev => prev ? { ...prev, ...updatedUser } : null);
    }
    const updatedUsers = (state.users || []).map(u => u.cpf.replace(/\D/g, "") === updatedUser.cpf.replace(/\D/g, "")
      ? { ...u, ...updatedUser }
      : u
    );
    const exists = (state.users || []).some(u => u.cpf.replace(/\D/g, "") === updatedUser.cpf.replace(/\D/g, ""));
    const nextUsers = exists ? updatedUsers : [...(state.users || []), updatedUser];
    
    const nextState = { ...state, users: nextUsers };
    setState(nextState);
    saveStateToServer(nextState);
  };

  const handleLogout = () => {
    setUser(null);
    setHistory([]);
    setViewInternal("dashboard");
    setShowLandingPage(true);
  };

  // Nav items listing depending on user role
  const navItems = user?.role === 'gestor'
    ? [
        { id: "dashboard", label: "Painel", icon: LayoutDashboard },
        { id: "catalog", label: "Motos", icon: Bike },
        { id: "clientes", label: "Clientes", icon: Users },
        { id: "contratos", label: "Contratos", icon: FileText },
        { id: "financials", label: "Cobranças", icon: CreditCard },
        { id: "services", label: "Manutenções", icon: Wrench },
        { id: "multas", label: "Multas", icon: ShieldAlert },
        { id: "gestao", label: "Gestão", icon: Settings },
        { id: "indicacoes", label: "Indicações", icon: Share2 },
        { id: "chat", label: "Chat", icon: MessageSquare, badge: "Live" },
        { id: "database", label: "Banco de Dados", icon: Database }
      ]
    : [
        { id: "catalog", label: "Catálogo & Reservas", icon: Bike },
        { id: "contratos", label: "Meus Contratos", icon: FileText },
        { id: "clientes", label: "Meu Cadastro", icon: Users },
        { id: "services", label: "Manutenções", icon: Wrench },
        { id: "multas", label: "Minhas Multas", icon: ShieldAlert },
        { id: "indicacoes", label: "Indicação Premiada", icon: Share2 },
        { id: "database", label: "Banco de Dados", icon: Database }
      ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070708] flex flex-col items-center justify-center gap-3">
        <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
        <span className="text-xs text-zinc-500 font-mono">Sincronizando estado operacional MMOTOS...</span>
      </div>
    );
  }

  if (!user) {
    if (showLandingPage) {
      return (
        <LandingPage 
          motorcycles={state.motorcycles || []} 
          onEnterPortal={() => setShowLandingPage(false)} 
        />
      );
    }
    return (
      <LoginScreen 
        registeredUsers={state.users || []} 
        onRegisterUser={handleRegisterUser}
        onLoginSuccess={handleLoginSuccess}
        onUpdateUserAccount={handleUpdateUserAccount}
        onBackToLanding={() => setShowLandingPage(true)}
      />
    );
  }

  if (user && user.role === 'locatario') {
    return (
      <div id="app-root" className="min-h-screen bg-[#0c0c0e] text-zinc-300 flex flex-col p-4 md:p-8">
        {loading ? (
          <div className="h-full min-h-[400px] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
            <span className="text-xs text-zinc-500 font-mono">Sincronizando estado operacional MMOTOS...</span>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto w-full animate-in fade-in duration-300 space-y-5">
            
            {/* Elegant Header with BACK to Tenant Hub button, shown only when NOT on Dashboard */}
            {view !== "dashboard" && (
              <div className="bg-zinc-950 p-4 rounded-3xl border border-zinc-900 flex items-center justify-between shadow-xl">
                <button
                  onClick={() => setView("dashboard")}
                  className="min-h-[44px] px-4 py-2 bg-zinc-900 hover:bg-zinc-850 text-orange-500 font-bold font-mono text-[11px] uppercase tracking-wider rounded-xl flex items-center gap-2 transition-all cursor-pointer border border-zinc-805"
                >
                  <ArrowLeft className="w-4 h-4 text-orange-500" /> Menu Principal
                </button>
                <div className="flex flex-col items-end text-right">
                  <span className="text-[9px] font-mono text-zinc-500 block uppercase tracking-widest leading-none mb-1">
                    Navegação Ativa
                  </span>
                  <span className="text-xs font-bold text-white block">
                    MMotos App
                  </span>
                </div>
              </div>
            )}

            {view === "dashboard" && (
              <TenantHub 
                user={user} 
                motorcycles={state.motorcycles || []} 
                fines={state.fines || []}
                setView={setView} 
                onLogout={handleLogout} 
              />
            )}

            {view === "services" && (
              <ServiceSchedules 
                services={state.services} 
                inventory={state.inventory}
                onSaveState={handleUpdateServices} 
                user={user}
                motorcycles={state.motorcycles || []}
              />
            )}

            {view === "catalog" && (
              <MotoCatalog 
                motorcycles={state.motorcycles} 
                onSaveState={handleUpdateMotorcycles} 
                user={user}
                onUpdateUser={handleUpdateUser}
                users={state.users || []}
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "clientes" && (
              <ClientsManager 
                users={state.users || []} 
                onRegisterUser={handleRegisterUser} 
                currentUser={user}
                onUpdateUserAccount={handleUpdateUserAccount}
                motorcycles={state.motorcycles || []}
              />
            )}

            {view === "contratos" && (
              <ContractsManager 
                users={state.users || []} 
                motorcycles={state.motorcycles || []} 
                onUpdateUserAccount={handleUpdateUserAccount}
                onUpdateMotorcycles={handleUpdateMotorcycles}
                currentUser={user}
                transactions={state.transactions || []}
              />
            )}

            {view === "indicacoes" && (
              <ReferralsTracker 
                referrals={state.referrals || []}
                onUpdateReferrals={handleUpdateReferrals}
                user={user}
                motorcycles={state.motorcycles || []}
                users={state.users || []}
              />
            )}

            {view === "database" && (
              <DatabaseBrowser 
                state={state} 
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "financeiro" && (
              <FinanceiroManager 
                currentUser={user}
                users={state.users || []}
                motorcycles={state.motorcycles || []}
                setView={setView}
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "multas" && (
              <FinesManager 
                fines={state.fines || []}
                motorcycles={state.motorcycles || []}
                users={state.users || []}
                currentUser={user}
                onSaveFines={handleUpdateFines}
              />
            )}

            {view === "chat" && (
              <ChatHub 
                currentUser={user}
                users={state.users || []}
                chatMessages={state.chatMessages || []}
                onUpdateChatMessages={handleUpdateChatMessages}
                motorcycles={state.motorcycles || []}
              />
            )}

          </div>
        )}
      </div>
    );
  }

  return (
    <div id="app-root" className="min-h-screen bg-[#0c0c0e] flex flex-col md:flex-row text-zinc-300">
      
      {/* Mobile Top Header */}
      <header className="md:hidden bg-zinc-950 px-4 py-2.5 border-b border-zinc-900 flex items-center justify-between z-30 sticky top-0">
        <div className="flex items-center gap-2">
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleGoBack}
              className="p-1.5 mr-1 text-orange-500 hover:text-white bg-zinc-900 border border-zinc-850 rounded-xl active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              title="Voltar à Tela Anterior"
            >
              <ArrowLeft className="w-4.5 h-4.5 animate-pulse" />
            </button>
          )}
          <img 
            src="/src/assets/images/mmotos_main_logo_1780140023676.png" 
            alt="MMotos Logo" 
            className="h-9 object-contain filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
          />
          <span className="font-display font-black text-white text-sm tracking-wider">MMOTOS</span>
        </div>
        
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="text-zinc-400 hover:text-white p-1 rounded-md"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Persistent Sidebar for Desktop */}
      <aside className={`
        fixed md:sticky top-[53px] md:top-0 left-0 h-[calc(100vh-53px)] md:h-screen w-64 bg-zinc-950 border-r border-zinc-900 flex flex-col justify-between p-5 z-20 transition-all duration-350 shrink-0 overflow-y-auto [scrollbar-width:thin]
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="space-y-6">
          {/* Logo Title (hidden on mobile header) */}
          <div className="hidden md:flex flex-col items-center text-center pb-4 border-b border-zinc-900 overflow-visible group relative">
            {/* Soft backdrop ambient glow */}
            <div className="absolute w-36 h-12 bg-orange-500/5 rounded-full filter blur-xl top-8 pointer-events-none"></div>
            
            <img 
              src="/src/assets/images/mmotos_main_logo_1780140023676.png" 
              alt="MMotos Logo" 
              className="h-20 object-contain z-10 filter drop-shadow-[0_8px_12px_rgba(0,0,0,0.5)] transform transition-transform duration-500 hover:-translate-y-0.5 hover:scale-105 select-none"
            />
            
            <div className="mt-1">
              <span className="font-display font-black text-white text-base tracking-[0.15em] block leading-none">MMOTOS</span>
              <span className="text-[9px] font-mono tracking-widest text-[#f97316]/90 uppercase block mt-1.5 font-bold">
                sua moto na mão
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setView(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-semibold cursor-pointer tracking-wide transition-all duration-200 border group ${
                    isActive 
                      ? 'bg-orange-500 text-black border-orange-500 font-bold shadow-md shadow-orange-500/10' 
                      : 'bg-transparent text-zinc-400 hover:text-white border-transparent hover:bg-zinc-900/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <IconComp className={`w-4 h-4 transition-transform ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono tracking-wider uppercase border ${
                      isActive ? 'bg-black text-orange-500 border-black' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'
                    }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User login metadata box */}
        <div className="border-t border-zinc-900 pt-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 truncate">
              <div className="w-9 h-9 shrink-0 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-xs text-orange-500 font-bold font-mono">
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className="truncate">
                <span className="text-[10px] font-mono text-orange-500 uppercase tracking-widest block leading-none mb-1">
                  {user?.role === 'gestor' ? 'Gestor' : 'Locatário'}
                </span>
                <span className="text-xs font-semibold text-white block truncate leading-tight" title={user?.name}>
                  {user?.name}
                </span>
              </div>
            </div>

            <button 
              onClick={handleLogout}
              className="p-1.5 shrink-0 rounded-lg bg-zinc-900 hover:bg-zinc-850 text-zinc-400 hover:text-red-400 transition-all cursor-pointer font-semibold border border-[#1b1b20]"
              title="Sair da Conta"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
          
          <div className="text-[10px] text-zinc-600 font-mono text-center flex items-center justify-center gap-1 select-none">
            <span>MMOTOS</span> <Heart className="w-3 h-3 text-orange-500 fill-orange-500" /> <span>oficina</span>
          </div>
        </div>
      </aside>

      {/* Main Panel Content Box */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">
        {loading ? (
          <div className="h-full min-h-[400px] flex flex-col items-center justify-center gap-3">
            <RefreshCw className="w-8 h-8 text-orange-500 animate-spin" />
            <span className="text-xs text-zinc-500 font-mono">Sincronizando estado operacional MMOTOS...</span>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto animate-in fade-in duration-300">
            {history.length > 0 && (
              <div className="mb-6 flex items-center justify-between bg-zinc-950/60 backdrop-blur border border-zinc-900/60 rounded-2xl p-3 md:p-4 shadow-lg animate-in slide-in-from-top-4 duration-300">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="px-4 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-400 hover:to-orange-500 text-black font-extrabold rounded-xl text-[10px] font-mono uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-lg shadow-orange-500/10"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Voltar à Tela Anterior
                </button>
                <div className="text-[9px] uppercase font-mono text-zinc-550 tracking-widest font-bold flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-orange-500 animate-pulse rounded-full" />
                  Navegação Ativa • MMOTOS
                </div>
              </div>
            )}
            {view === "dashboard" && (
              <Dashboard 
                services={state.services} 
                motorcycles={state.motorcycles} 
                inventory={state.inventory} 
                transactions={state.transactions}
                setView={setView} 
              />
            )}
            
            {view === "services" && (
              <ServiceSchedules 
                services={state.services} 
                inventory={state.inventory}
                onSaveState={handleUpdateServices} 
                user={user}
                motorcycles={state.motorcycles || []}
              />
            )}

            {view === "catalog" && (
              <MotoCatalog 
                motorcycles={state.motorcycles} 
                onSaveState={handleUpdateMotorcycles} 
                user={user}
                onUpdateUser={handleUpdateUser}
                users={state.users || []}
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "clientes" && (
              <ClientsManager 
                users={state.users || []} 
                onRegisterUser={handleRegisterUser} 
                currentUser={user}
                onUpdateUserAccount={handleUpdateUserAccount}
                motorcycles={state.motorcycles || []}
              />
            )}

            {view === "contratos" && (
              <ContractsManager 
                users={state.users || []} 
                motorcycles={state.motorcycles || []} 
                onUpdateUserAccount={handleUpdateUserAccount}
                onUpdateMotorcycles={handleUpdateMotorcycles}
                currentUser={user}
                transactions={state.transactions || []}
              />
            )}

            {view === "multas" && (
              <FinesManager 
                fines={state.fines || []}
                motorcycles={state.motorcycles || []}
                users={state.users || []}
                currentUser={user}
                onSaveFines={handleUpdateFines}
              />
            )}

            {view === "gestao" && (
              <BusinessManagement 
                motorcycles={state.motorcycles || []}
                onUpdateMotorcycles={handleUpdateMotorcycles}
                tributes={state.tributes || []}
                onUpdateTributes={handleUpdateTributes}
                users={state.users || []}
              />
            )}

            {view === "indicacoes" && (
              <ReferralsTracker 
                referrals={state.referrals || []}
                onUpdateReferrals={handleUpdateReferrals}
                user={user}
                motorcycles={state.motorcycles || []}
                users={state.users || []}
              />
            )}

            {view === "chat" && (
              <ChatHub 
                currentUser={user}
                users={state.users || []}
                chatMessages={state.chatMessages || []}
                onUpdateChatMessages={handleUpdateChatMessages}
                motorcycles={state.motorcycles || []}
              />
            )}

            {view === "database" && (
              <DatabaseBrowser 
                state={state} 
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "financeiro" && (
              <FinanceiroManager 
                currentUser={user}
                users={state.users || []}
                motorcycles={state.motorcycles || []}
                setView={setView}
                onUpdateUserAccount={handleUpdateUserAccount}
              />
            )}

            {view === "inventory" && (
              <PartsInventory 
                inventory={state.inventory} 
                onSaveState={handleUpdateInventory} 
                />
            )}

            {view === "financials" && (
              <Financials 
                transactions={state.transactions} 
                onSaveState={handleUpdateTransactions} 
                users={state.users || []}
                motorcycles={state.motorcycles || []}
                onUpdateUserAccount={handleUpdateUserAccount}
                services={state.services}
              />
            )}
          </div>
        )}
      </main>

    </div>
  );
}
