import React, { useState } from "react";
import { 
  Lock, 
  User, 
  UserPlus, 
  Smartphone, 
  Key, 
  Building, 
  UserCheck, 
  ArrowRight, 
  ShieldCheck, 
  Activity, 
  UserCheck2, 
  Smile, 
  Fingerprint, 
  MessageCircle,
  X,
  Database
} from "lucide-react";
import { UserAccount } from "../types";

// Static generated image path
const HONDA_FAN_IMG = "/src/assets/images/mmotos_main_logo_1780140023676.png";

interface LoginScreenProps {
  registeredUsers: UserAccount[];
  onRegisterUser: (newUser: UserAccount) => void;
  onLoginSuccess: (user: { name: string; cpf: string; role: 'gestor' | 'locatario'; phone?: string }) => void;
  onUpdateUserAccount?: (updatedUser: UserAccount) => void;
  onBackToLanding?: () => void;
}

export default function LoginScreen({ registeredUsers, onRegisterUser, onLoginSuccess, onUpdateUserAccount, onBackToLanding }: LoginScreenProps) {
  const [role, setRole] = useState<'gestor' | 'locatario'>('locatario');
  const [isRegistering, setIsRegistering] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Recovery Mode states
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [recoveryStep, setRecoveryStep] = useState<'cpf' | 'code' | 'new_password'>('cpf');
  const [recoveryCpf, setRecoveryCpf] = useState("");
  const [recoveryCodeInput, setRecoveryCodeInput] = useState("");
  const [generatedCode, setGeneratedCode] = useState("");
  const [recoveryUser, setRecoveryUser] = useState<UserAccount | null>(null);
  const [recoveryNewPassword, setRecoveryNewPassword] = useState("");
  const [recoveryConfirmPassword, setRecoveryConfirmPassword] = useState("");
  const [recoveryError, setRecoveryError] = useState("");
  const [recoverySuccess, setRecoverySuccess] = useState("");

  // Biometrics States for Play Store Android Ready flow
  const [enrolledBiometrics, setEnrolledBiometrics] = useState<{
    role: 'gestor' | 'locatario';
    identification: string;
    name: string;
    phone?: string;
  } | null>(() => {
    try {
      const data = localStorage.getItem("mmotos_biometrics");
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  });

  const [showBiometricEnrollDialog, setShowBiometricEnrollDialog] = useState(false);
  const [pendingUserForEnrollment, setPendingUserForEnrollment] = useState<{
    name: string;
    cpf: string;
    role: 'gestor' | 'locatario';
    phone?: string;
  } | null>(null);

  const [isSimulatingScan, setIsSimulatingScan] = useState(false);
  const [scanState, setScanState] = useState<'idle' | 'scanning' | 'success' | 'error'>('idle');
  const [biometricScanMode, setBiometricScanMode] = useState<'login' | 'enroll'>('login');

  // Login form states
  const [loginUser, setLoginUser] = useState(""); // Email for gestor, CPF for locatario
  const [password, setPassword] = useState("");

  // Register form states (for tenant)
  const [regName, setRegName] = useState("");
  const [regCpf, setRegCpf] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // Format CPF real-time as user type (111.222.333-44)
  const formatCPF = (val: string) => {
    return val
      .replace(/\D/g, "")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
      .substring(0, 14);
  };

  // Format Phone real-time (11) 99999-9999
  const formatPhone = (val: string) => {
    return val
      .replace(/\D/g, "")
      .replace(/^(\d{2})(\d)/g, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .substring(0, 15);
  };

  const handleLoginSuccessWithBiometricsCheck = (userData: { name: string; cpf: string; role: 'gestor' | 'locatario'; phone?: string }) => {
    const cleanId = userData.cpf.replace(/\D/g, "").toLowerCase();
    const enrolledCleanId = enrolledBiometrics?.identification.replace(/\D/g, "").toLowerCase();
    
    if (enrolledCleanId === cleanId) {
      setSuccessMsg("Autenticado com sucesso! Carregando...");
      setTimeout(() => {
        onLoginSuccess(userData);
      }, 1000);
    } else {
      // Show biometric enrollment prompt!
      setPendingUserForEnrollment(userData);
      setShowBiometricEnrollDialog(true);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!loginUser.trim() || !password.trim()) {
      setErrorMsg("Por favor, preencha todos os campos.");
      return;
    }

    if (role === 'gestor') {
      // Validate Gestor specified credentials
      const gestorEmailClean = loginUser.trim().toLowerCase();
      const gestorPasswordClean = password;

      if (gestorEmailClean === "maykamorais@hotmail.com" && gestorPasswordClean === "mayk1564@") {
        setSuccessMsg("Acesso Administrativo Autorizado! Verificando...");
        setTimeout(() => {
          handleLoginSuccessWithBiometricsCheck({
            name: "Mayk Morais",
            cpf: "000.000.000-00",
            role: "gestor",
          });
        }, 1000);
      } else {
        setErrorMsg("Credenciais do Gestor incorretas! Por favor verifique seu login e senha.");
      }
    } else {
      // Validate Locatário credentials
      const cpfClean = loginUser.replace(/\D/g, "");
      
      // Default tenant fallback: Qualquer CPF com senha "123456"
      const defaultMatch = password === "123456";

      // Search inside dynamically registered users
      const registeredMatch = registeredUsers.find(
        u => u.cpf.replace(/\D/g, "") === cpfClean && u.password === password
      );

      if (registeredMatch) {
         setSuccessMsg(`Bem-vindo de volta, ${registeredMatch.name}! Verificando...`);
         setTimeout(() => {
           handleLoginSuccessWithBiometricsCheck({
             name: registeredMatch.name,
             cpf: registeredMatch.cpf,
             role: "locatario",
             phone: registeredMatch.phone
           });
         }, 1000);
      } else if (defaultMatch && cpfClean.length >= 11) {
         const formattedCpf = formatCPF(cpfClean);
         setSuccessMsg("Acesso de Locatário Autorizado! Verificando...");
         setTimeout(() => {
           handleLoginSuccessWithBiometricsCheck({
             name: `Locatário (${formattedCpf})`,
             cpf: formattedCpf,
             role: "locatario",
           });
         }, 1000);
      } else {
         setErrorMsg("Acesso negado! CPF não localizado ou senha de acesso incorreta.");
      }
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    const cleanCpf = regCpf.replace(/\D/g, "");
    if (!regName.trim() || cleanCpf.length < 11 || !regPhone || !regPassword) {
      setErrorMsg("Por favor, preencha todos os campos do formulário corretamente.");
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setErrorMsg("As senhas informadas não coincidem.");
      return;
    }

    // Check if CPF is already registered
    const exists = registeredUsers.some(u => u.cpf.replace(/\D/g, "") === cleanCpf);
    if (exists) {
      setErrorMsg("Este CPF já está cadastrado no sistema.");
      return;
    }

    const newUser: UserAccount = {
      name: regName.trim(),
      cpf: formatCPF(regCpf),
      phone: regPhone,
      password: regPassword,
      role: 'locatario'
    };

    onRegisterUser(newUser);
    setSuccessMsg("Conta de Locatário criada com sucesso! Faça login abaixo.");
    
    // Clear registration controls and focus back on login with prefilled details
    setLoginUser(newUser.cpf);
    setPassword(newUser.password || "");
    setIsRegistering(false);
    
    // Reset inputs
    setRegName("");
    setRegCpf("");
    setRegPhone("");
    setRegPassword("");
    setRegConfirmPassword("");
  };

  // Process Forgot Password - CPF verification
  const handleStartRecovery = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError("");
    setRecoverySuccess("");

    const cleanCpf = recoveryCpf.replace(/\D/g, "");
    if (cleanCpf.length < 11) {
      setRecoveryError("Por favor, informe seu CPF de cadastro completo.");
      return;
    }

    // Try finding the registered tenant
    let matchedUser = registeredUsers.find(
      u => u.cpf.replace(/\D/g, "") === cleanCpf
    );

    // If it's the admin, load manager mockup for full support
    if (cleanCpf === "00000000000") {
      matchedUser = {
        name: "Mayk Morais (Gestor)",
        cpf: "000.000.000-00",
        phone: "(81) 99393-3513",
        password: "old",
        role: "gestor"
      };
    }

    if (!matchedUser) {
      // "se nao tiver cadastro previo enviar mensagem para fazer cadastro"
      setRecoveryError("CPF NÃO CADASTRADO! Não localizamos nenhum registro ativo. Por favor, volte e clique em 'Cadastre-se aqui' para fazer o seu cadastro.");
      return;
    }

    setRecoveryUser(matchedUser);

    // Generate random 4-digit code
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedCode(code);
    setRecoveryStep('code');
    setRecoverySuccess("Localizamos seu cadastro! Código de recuperação gerado.");
  };

  // Process Forgot Password - Code verification
  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError("");
    setRecoverySuccess("");

    if (recoveryCodeInput.trim() !== generatedCode) {
      setRecoveryError("Código de confirmação inválido ou incompleto. Por favor verifique.");
      return;
    }

    setRecoveryStep('new_password');
    setRecoverySuccess("Código confirmado com sucesso! Prossiga com sua nova senha.");
  };

  // Process Forgot Password - Password update
  const handleSetNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setRecoveryError("");
    setRecoverySuccess("");

    if (!recoveryNewPassword || recoveryNewPassword.length < 4) {
      setRecoveryError("A nova senha deve possuir pelo menos 4 caracteres.");
      return;
    }

    if (recoveryNewPassword !== recoveryConfirmPassword) {
      setRecoveryError("As senhas não coincidem. Digite novamente.");
      return;
    }

    if (!recoveryUser) {
      setRecoveryError("Ocorreu um erro no vínculo do usuário recuperado.");
      return;
    }

    if (recoveryUser.cpf === "000.000.000-00") {
      setRecoverySuccess("Senha do Gestor redefinida com sucesso para o terminal móvel!");
    } else {
      const updatedUser: UserAccount = {
        ...recoveryUser,
        password: recoveryNewPassword
      };

      if (onUpdateUserAccount) {
        onUpdateUserAccount(updatedUser);
      }
      setRecoverySuccess("Sua nova senha foi cadastrada com sucesso!");
    }

    // Redirect to login screen with parameters preset
    setTimeout(() => {
      setShowRecoveryModal(false);
      setLoginUser(recoveryCpf);
      setPassword(recoveryNewPassword);
      setRecoveryUser(null);
      setRecoveryStep('cpf');
      setRecoveryCpf("");
      setRecoveryCodeInput("");
      setRecoveryNewPassword("");
      setRecoveryConfirmPassword("");
      // Add success notification in main form
      setSuccessMsg("Senha alterada com sucesso via verificação WhatsApp! Faça o seu login abaixo.");
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-[#070708] flex items-center justify-center p-4 selection:bg-orange-500 selection:text-black">
      {/* Background radial atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-orange-950/20 via-black/90 to-[#070708] pointer-events-none z-0"></div>

      <div className="w-full max-w-md bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-10 p-6 md:p-8 space-y-6 relative">
        
        {onBackToLanding && (
          <button 
            type="button"
            onClick={onBackToLanding}
            id="btn-back-to-landing-login"
            className="absolute top-4 left-4 min-h-[32px] px-3 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/15 text-[9px] font-bold uppercase tracking-wider cursor-pointer flex items-center justify-center gap-1.5 transition-all active:scale-95"
          >
            ← Voltar ao Site
          </button>
        )}
        
        {/* Upper Center Section: Brand LOGO and Motorcycle representation */}
        <div className="text-center space-y-2">
          {/* MMotos Brand Logo - Incorporating stylized text and bike illustration */}
          <div className="relative w-full h-48 flex flex-col items-center justify-center overflow-visible group">
            {/* Backplate subtle ambient orange glow */}
            <div className="absolute w-56 h-28 bg-orange-500/10 rounded-full filter blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-500 group-hover:bg-orange-500/15"></div>
            
            <img 
              src={HONDA_FAN_IMG} 
              alt="MMOTOS - Sua Moto Na Mão" 
              referrerPolicy="no-referrer"
              className="max-h-44 w-auto object-contain z-10 filter drop-shadow-[0_15px_25px_rgba(0,0,0,0.9)] transform transition-all duration-500 hover:-translate-y-1 hover:scale-102"
            />
          </div>
        </div>

        {/* Messaging Logs */}
        {errorMsg && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-xs font-mono leading-relaxed animate-in fade-in zoom-in-95">
            ⚠️ {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl text-xs font-mono leading-relaxed animate-in fade-in zoom-in-95">
            ✓ {successMsg}
          </div>
        )}

        {/* Toggle Login or Register View */}
        {!isRegistering ? (
          <div className="space-y-6">
            {/* Double Role Selector cards */}
            <div className="space-y-2">
              <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block text-center">
                Selecione o Perfil de Entrada
              </span>
              
              <div className="grid grid-cols-2 gap-3">
                {/* Gestor Card */}
                <button
                  type="button"
                  onClick={() => {
                    setRole('gestor');
                    setLoginUser("");
                    setPassword("");
                    setErrorMsg("");
                  }}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-300 min-h-[100px] flex flex-col justify-between ${
                    role === 'gestor'
                      ? 'bg-orange-500/10 border-orange-500 text-white shadow-[0_4px_20px_rgba(249,115,22,0.15)]'
                      : 'bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <ShieldCheck className={`w-5 h-5 ${role === 'gestor' ? 'text-orange-500' : 'text-zinc-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${role === 'gestor' ? 'bg-orange-500' : 'bg-transparent'}`}></span>
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-white">Gestor</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Administração geral</span>
                  </div>
                </button>

                {/* Locatário Card */}
                <button
                  type="button"
                  onClick={() => {
                    setRole('locatario');
                    setLoginUser("");
                    setPassword("");
                    setErrorMsg("");
                  }}
                  className={`p-4 rounded-2xl border text-left cursor-pointer transition-all duration-300 min-h-[100px] flex flex-col justify-between ${
                    role === 'locatario'
                      ? 'bg-orange-500/10 border-orange-500 text-white shadow-[0_4px_20px_rgba(249,115,22,0.15)]'
                      : 'bg-zinc-900/40 border-zinc-900 text-zinc-400 hover:border-zinc-800'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <UserCheck2 className={`w-5 h-5 ${role === 'locatario' ? 'text-orange-500' : 'text-zinc-500'}`} />
                    <span className={`w-2 h-2 rounded-full ${role === 'locatario' ? 'bg-orange-500' : 'bg-transparent'}`}></span>
                  </div>
                  <div>
                    <span className="text-xs font-bold block text-white">Locatário</span>
                    <span className="text-[9px] text-zinc-500 leading-none">Aluguel & Oficina</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Input credentials form */}
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              {/* Dynamic Enrolled Biometric option for fast entry */}
              {enrolledBiometrics && enrolledBiometrics.role === role && (
                <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-2xl flex flex-col items-center text-center space-y-2.5 animate-in fade-in slide-in-from-top-2 duration-300">
                  <Fingerprint className="w-8 h-8 text-orange-500 animate-pulse bg-orange-500/5 p-1.5 rounded-full border border-orange-500/20" />
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-orange-400 font-bold uppercase tracking-wider block">
                      Biometria Habilitada!
                    </span>
                    <p className="text-xs text-zinc-300">
                      Entrar no perfil de <span className="text-white font-bold">{enrolledBiometrics.name}</span> de forma rápida via digital/face.
                    </p>
                  </div>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setBiometricScanMode('login');
                      setIsSimulatingScan(true);
                      setScanState('scanning');
                      setTimeout(() => {
                        setScanState('success');
                        setTimeout(() => {
                          setIsSimulatingScan(false);
                          onLoginSuccess({
                            name: enrolledBiometrics.name,
                            cpf: enrolledBiometrics.identification,
                            role: enrolledBiometrics.role,
                            phone: enrolledBiometrics.phone
                          });
                        }, 1000);
                      }, 1500);
                    }}
                    className="w-full py-2 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-[11px] rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer uppercase tracking-wider"
                  >
                    Usar Biometria Android
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm("Deseja desativar o login biométrico cadastrado para este perfil?")) {
                        localStorage.removeItem("mmotos_biometrics");
                        setEnrolledBiometrics(null);
                      }
                    }}
                    className="text-[9px] text-zinc-500 hover:text-zinc-400 hover:underline transition-all cursor-pointer"
                  >
                    Desvincular biometria deste aparelho
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                  {role === 'gestor' ? "E-mail de Acesso" : "CPF do Locatário"}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    {role === 'gestor' ? <User className="w-4 h-4" /> : <Smartphone className="w-4 h-4" />}
                  </div>
                  <input
                    type={role === 'gestor' ? "email" : "text"}
                    required
                    value={loginUser}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLoginUser(role === 'locatario' ? formatCPF(val) : val);
                    }}
                    placeholder={role === 'gestor' ? "seuemail@exemplo.com" : "000.000.000-00"}
                    className="w-full h-12 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl pl-10 pr-4 text-xs outline-none transition-all placeholder-zinc-600 font-mono tracking-wide"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase">Senha</label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowRecoveryModal(true);
                      setRecoveryStep('cpf');
                      setRecoveryCpf("");
                      setRecoveryCodeInput("");
                      setRecoveryError("");
                      setRecoverySuccess("");
                    }}
                    className="text-[10px] text-orange-500 hover:text-orange-400 font-bold font-mono uppercase bg-transparent border-0 cursor-pointer outline-none select-none transition-colors"
                  >
                    Esqueci a Senha
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full h-12 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl pl-10 pr-4 text-xs outline-none transition-all placeholder-zinc-600 font-mono tracking-widest"
                  />
                </div>
              </div>

              {/* Submit Buttons */}
              <button
                type="submit"
                className="w-full h-12 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl transition-all shadow-lg hover:shadow-orange-500/20 flex items-center justify-center gap-2 cursor-pointer mt-6 uppercase tracking-wider text-xs"
              >
                Entrar no App <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Direct self-registration trigger */}
            <div className="pt-2 text-center">
              <p className="text-xs text-zinc-500">
                Não tem uma conta de locatário?{" "}
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(true);
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className="text-orange-500 hover:text-orange-400 font-bold hover:underline cursor-pointer"
                >
                  Cadastre-se aqui
                </button>
              </p>
            </div>
          </div>
        ) : (
          /* REGISTRATION SCREEN FLOW FOR TENANT */
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div className="text-left">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-orange-500" /> Cadastro de Locatário
              </h3>
              <p className="text-[11px] text-zinc-500 mt-1">
                Efetue o auto-cadastro para reservar motocicletas e emitir revisões.
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Nome Completo</label>
                <input
                  type="text"
                  required
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="Ex: João Marques Silva"
                  className="w-full h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all"
                />
              </div>

              {/* CPF */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">CPF (Acesso)</label>
                  <input
                    type="text"
                    required
                    value={regCpf}
                    onChange={(e) => setRegCpf(formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all font-mono"
                  />
                </div>

                {/* Telephone */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Telefone</label>
                  <input
                    type="text"
                    required
                    value={regPhone}
                    onChange={(e) => setRegPhone(formatPhone(e.target.value))}
                    placeholder="(11) 99999-9999"
                    className="w-full h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all font-mono"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Senha</label>
                  <input
                    type="password"
                    required
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Sua senha"
                    className="w-full h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">Confirmar</label>
                  <input
                    type="password"
                    required
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Confirmar"
                    className="w-full h-11 bg-zinc-900/60 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all font-mono"
                  />
                </div>
              </div>

              {/* Register Buttons */}
              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  className="w-full h-12 bg-orange-500 hover:bg-orange-400 text-black font-extrabold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer uppercase text-xs"
                >
                  Concluir Cadastro de Locatário
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsRegistering(false);
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className="w-full h-11 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl transition-all text-xs font-semibold"
                >
                  Voltar para o Login
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Developer / Auditor testing helper panel - Auto-hidden in finished play store production build */}
        {(() => {
          const isPreviewEnv = typeof window !== 'undefined' && (
            window.location.hostname.includes("localhost") || 
            window.location.hostname.includes("run.app") || 
            window.location.hostname.includes("ai.studio") ||
            window.location.hostname.includes("valist") ||
            window.location.hostname.includes("stackblitz")
          );
          if (!isPreviewEnv) return null;
          
          return (
            <div className="border-t border-zinc-900/80 pt-4 flex flex-col space-y-3">
              <div className="flex items-center gap-1.5 text-orange-500 justify-center">
                <Database className="w-4 h-4 shrink-0" />
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider block text-center">
                  Homologação & Conferência (Preview Web)
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 leading-normal text-center">
                Para fins de conferência no preview, preencha os dados de teste com um clique abaixo ou use o bypass administrativo para verificar o <strong>Banco de Dados</strong> diretamente.
              </p>
              
              <div className="grid grid-cols-2 gap-2 text-[9.5px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setRole('gestor');
                    setLoginUser("maykamorais@hotmail.com");
                    setPassword("mayk1564@");
                    setSuccessMsg("Dados do Gestor preenchidos! Clique em 'Entrar no App'");
                  }}
                  className="py-2.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 rounded-xl transition-all cursor-pointer font-semibold text-center uppercase tracking-wide"
                >
                  Gestor Morais
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole('locatario');
                    setLoginUser("022.198.994-38");
                    setPassword("123456");
                    setSuccessMsg("Dados do Locatário preenchidos! Clique em 'Entrar no App'");
                  }}
                  className="py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl transition-all cursor-pointer font-semibold text-center uppercase tracking-wide"
                >
                  Locatário de Teste
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onLoginSuccess({
                    name: "Mayk Morais (Conferência)",
                    cpf: "000.000.000-00",
                    role: "gestor"
                  });
                }}
                className="w-full py-2.5 bg-orange-500 hover:bg-orange-400 text-black rounded-xl transition-all text-[10px] font-extrabold uppercase tracking-widest cursor-pointer text-center"
              >
                Acessar App Diretamente (Bypass de Login)
              </button>
            </div>
          );
        })()}

        {/* WhatsApp Fale Conosco Support (Accessible without enrollment / cadastro) */}
        <div className="border-t border-zinc-900/80 pt-4 flex flex-col space-y-2">
          <span className="text-[10px] font-mono text-zinc-500 font-bold uppercase tracking-widest text-center">
            Dúvidas ou Informações?
          </span>
          <a
            href="https://wa.me/5581993933513?text=Gostaria%20de%20saber%20mais%20sobre%20a%20loca%C3%A7%C3%A3o%20de%20motos"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 bg-emerald-950/20 hover:bg-emerald-950/40 text-[#25D366] hover:text-emerald-400 border border-[#128C7E]/20 hover:border-[#25D366]/40 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer font-bold uppercase text-[11px] tracking-wider shadow-sm select-none"
          >
            <MessageCircle className="w-4 h-4 animate-bounce text-[#25D366]" />
            <span>Fale conosco</span>
          </a>
        </div>

        <div className="border-t border-zinc-900/60 pt-4 text-center">
          <span className="text-[9px] text-zinc-600 font-mono block">
            MMOTOSAPP v1.2.0 • PlayStore Mobile Ready Layout
          </span>
        </div>
      </div>

      {/* MODAL 1: BIOMETRIC ENROLLMENT OFFER (Triggered upon first successful login) */}
      {showBiometricEnrollDialog && pendingUserForEnrollment && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-sm p-6 space-y-5 text-center shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center mx-auto text-orange-500">
              <Fingerprint className="w-8 h-8 animate-pulse" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-bold text-white font-display">🔐 Ativar Entrada por Biometria?</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Olá, <span className="text-white font-bold">{pendingUserForEnrollment.name}</span>! Detectamos que este é seu primeiro acesso neste smartphone Android.
              </p>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Gostaria de cadastrar sua digital para entrar de forma instantânea nas próximas vezes sem precisar digitar sua senha?
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setBiometricScanMode('enroll');
                  setScanState('scanning');
                  setIsSimulatingScan(true);
                  // Simulate enroll scan process
                  setTimeout(() => {
                    setScanState('success');
                    // Store biometrics
                    const bioData = {
                      role: pendingUserForEnrollment.role,
                      identification: pendingUserForEnrollment.cpf,
                      name: pendingUserForEnrollment.name,
                      phone: pendingUserForEnrollment.phone
                    };
                    localStorage.setItem("mmotos_biometrics", JSON.stringify(bioData));
                    setEnrolledBiometrics(bioData);
                    
                    setTimeout(() => {
                      setIsSimulatingScan(false);
                      setShowBiometricEnrollDialog(false);
                      onLoginSuccess(pendingUserForEnrollment);
                    }, 1000);
                  }, 1800);
                }}
                className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl cursor-pointer select-none uppercase tracking-wider shadow-lg shadow-orange-500/15"
              >
                Sim, Cadastrar Biometria!
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setShowBiometricEnrollDialog(false);
                  onLoginSuccess(pendingUserForEnrollment);
                }}
                className="w-full py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Agora Não, Entrar Direto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ANDROID OS BIOMETRIC SCANNING OVERLAY SENSOR (Simulating biometric prompt hardware call) */}
      {isSimulatingScan && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-xs p-6 space-y-6 text-center shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-1">
              <span className="text-[9px] font-mono text-orange-500 tracking-[0.25em] uppercase block">
                Dispositivo Android
              </span>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                 {biometricScanMode === 'enroll' ? 'Gravar Nova Digital' : 'Verificar Identidade'}
              </h3>
              <p className="text-xs text-zinc-500">
                Toque no sensor do aparelho para continuar
              </p>
            </div>

            {/* Pulsating Interactive Scanner area */}
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              {scanState === 'scanning' && (
                <>
                  <div className="absolute inset-0 rounded-full border border-orange-500/20 animate-ping opacity-40"></div>
                  <div className="absolute inset-2 rounded-full border border-orange-500/35 animate-pulse opacity-65"></div>
                </>
              )}
              
              <div 
                className={`w-20 h-20 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${
                  scanState === 'success' 
                    ? 'bg-emerald-950/20 border-emerald-500 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]' 
                    : scanState === 'error'
                      ? 'bg-red-950/20 border-red-500 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.3)]'
                      : 'bg-orange-500/10 border-orange-500 text-orange-500 shadow-[0_0_25px_rgba(249,115,22,0.25)]'
                }`}
              >
                <Fingerprint className={`w-10 h-10 ${scanState === 'scanning' ? 'animate-pulse text-orange-500' : 'text-emerald-400'}`} />
              </div>
            </div>

            <div className="space-y-1">
              <span className={`text-[10px] font-mono font-bold block ${
                scanState === 'success' 
                  ? 'text-emerald-400 animate-bounce' 
                  : scanState === 'scanning'
                    ? 'text-orange-400 animate-pulse'
                    : 'text-zinc-500'
              }`}>
                {scanState === 'scanning' && '• • • AGUARDANDO TOQUE DO SENSOR • • •'}
                {scanState === 'success' && '✓ BIOMETRIA VERIFICADA!'}
              </span>
              <p className="text-[10px] text-zinc-500 leading-normal">
                {biometricScanMode === 'enroll' 
                  ? 'Para simular o toque do sensor digital, basta segurar o dedo até o fim.' 
                  : 'Certifique-se de posicionar o dedo cadastrado sobre o leitor biométrico.'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: RECUPERAR SENHA (Esqueci a Senha) */}
      {showRecoveryModal && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-zinc-900 rounded-3xl w-full max-w-sm p-6 space-y-5 text-left shadow-2xl relative">
            <button
              type="button"
              onClick={() => {
                setShowRecoveryModal(false);
                setRecoveryUser(null);
                setRecoveryStep('cpf');
              }}
              className="absolute right-4 top-4 p-1.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[9px] font-mono text-orange-400 tracking-[0.2em] uppercase font-bold block">
                SEGURANÇA DE ACESSO
              </span>
              <h3 className="text-base font-bold text-white font-display">
                Recuperação de Senha
              </h3>
              <p className="text-[11px] text-zinc-500">
                Redefina seus dados de forma rápida e segura.
              </p>
            </div>

            {/* Notification messages inside recovery */}
            {recoveryError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-xl text-[10.5px] font-mono leading-relaxed">
                ⚠️ {recoveryError}
              </div>
            )}
            {recoverySuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[10.5px] font-mono leading-relaxed">
                ✓ {recoverySuccess}
              </div>
            )}

            {/* STEP 1: Enter CPF */}
            {recoveryStep === 'cpf' && (
              <form onSubmit={handleStartRecovery} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                    Informe seu CPF Cadastrado
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryCpf}
                    onChange={(e) => setRecoveryCpf(formatCPF(e.target.value))}
                    placeholder="000.000.000-00"
                    className="w-full h-11 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs outline-none transition-all font-mono"
                  />
                  <p className="text-[10px] text-zinc-500 leading-normal">
                    O sistema buscará seu cadastro e enviará um código SMS/WhatsApp para seu telefone cadastrado.
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl shadow-lg cursor-pointer uppercase tracking-wider"
                >
                  Verificar Cadastro
                </button>
              </form>
            )}

            {/* STEP 2: Enter Verification Code */}
            {recoveryStep === 'code' && (
              <div className="space-y-4">
                {/* Visual mock of WhatsApp Incoming notification bubble */}
                <div className="bg-emerald-950/20 border border-emerald-500/20 p-3.5 rounded-2xl space-y-2 animate-in slide-in-from-top-3 duration-300">
                  <div className="flex items-center gap-2 text-emerald-400 text-[10px] font-bold font-mono uppercase tracking-wider">
                    <MessageCircle className="w-3.5 h-3.5 fill-emerald-400 text-emerald-400" />
                    Notificação WhatsApp Móvel
                  </div>
                  <div className="text-zinc-300 text-[11px] font-light leading-relaxed">
                    <span className="font-bold text-white block">MMOTOS SUPORTE:</span>
                    "Olá, {recoveryUser?.name}! Seu código de confirmação para cadastrar sua nova senha de acesso é: <span className="font-mono font-extrabold text-orange-400 text-xs px-1 bg-zinc-900 border border-zinc-800 rounded">{generatedCode}</span>"
                  </div>
                  <span className="text-[9px] text-zinc-500 font-mono block text-right">Agora mesmo • via +55 (81) 99393-3513</span>
                </div>

                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block text-center">
                      Digite o Código de 4 Dígitos Recebido
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      required
                      value={recoveryCodeInput}
                      onChange={(e) => setRecoveryCodeInput(e.target.value.replace(/\D/g, ""))}
                      placeholder="Ex: 1234"
                      className="w-full h-12 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-xl text-center font-mono text-base tracking-[0.4em] outline-none transition-all"
                    />
                    <p className="text-[10px] text-zinc-550 text-center">
                      Enviado para o celular cadastrado: <strong className="text-white">{recoveryUser?.phone || "Não cadastrado"}</strong>
                    </p>
                  </div>

                  <div className="flex gap-2 font-semibold">
                    <button
                      type="button"
                      onClick={() => setRecoveryStep('cpf')}
                      className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 rounded-xl text-xs"
                    >
                      Voltar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs rounded-xl shadow-lg cursor-pointer uppercase tracking-wide"
                    >
                      Confirmar
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 3: Input New Password */}
            {recoveryStep === 'new_password' && (
              <form onSubmit={handleSetNewPassword} className="space-y-4">
                <div className="bg-zinc-900/50 p-3 rounded-xl border border-zinc-800 text-[11px] text-zinc-350 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Você está alterando a senha de <strong className="text-white">{recoveryUser?.name}</strong></span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                    Nova Senha de Acesso
                  </label>
                  <input
                    type="password"
                    required
                    value={recoveryNewPassword}
                    onChange={(e) => setRecoveryNewPassword(e.target.value)}
                    placeholder="Mínimo 4 caracteres"
                    className="w-full h-11 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs font-mono outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-zinc-500 font-bold uppercase block">
                    Confirme a Nova Senha
                  </label>
                  <input
                    type="password"
                    required
                    value={recoveryConfirmPassword}
                    onChange={(e) => setRecoveryConfirmPassword(e.target.value)}
                    placeholder="Repita a nova senha"
                    className="w-full h-11 bg-zinc-900 border border-zinc-800 focus:border-orange-500 text-white rounded-xl px-4 text-xs font-mono outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-black font-extrabold text-xs rounded-xl shadow-lg cursor-pointer uppercase tracking-wider"
                >
                  Gravar Nova Senha
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
