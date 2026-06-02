export interface ServiceSchedule {
  id: string;
  clientName: string;
  clientPhone: string;
  bikeModel: string;
  bikePlate: string;
  description: string;
  checklist: string[];
  partsValue: number;
  laborValue: number;
  totalValue: number;
  status: 'Pendente' | 'Em Andamento' | 'Concluido' | 'Entregue';
  date: string;
  notes: string;
  partsUsed: string[];
  maintenanceType?: string;
  km?: number;
  createdByRole?: 'gestor' | 'locatario';
  bikeId?: string;
}

export interface Motorcycle {
  id: string;
  model: string;
  brand: string;
  year: number;
  price: number;
  km: number;
  description: string;
  image: string;
  status: 'Disponível' | 'Vendido' | 'Reservado' | 'Alugada' | 'Em breve';
  plate?: string;
  entryFee?: number;
  weeklyFee?: number;
  weeksCount?: number;
  contractText?: string;
  signature?: string;
  signedAt?: string;
  reservedByCpf?: string;
  reservedByName?: string;
  reservedByPhone?: string;
  reservedAt?: string;
  rentStartDate?: string;
  rentEndDate?: string;
  contractStatus?: 'Ativo' | 'Encerrado' | 'Aguardando Vínculo';
  terminationDate?: string;
  terminationReason?: string;
  
  // Fleet management values
  purchaseValue?: number;
  ipvaVal?: number;
  maintenanceVal?: number;
  insuranceVal?: number;
  additionalPayments?: number;
  paidWeeks?: number;
}

export interface Part {
  id: string;
  name: string;
  code: string;
  qty: number;
  minQty: number;
  price: number;
  category: string;
}

export interface FinancialTransaction {
  id: string;
  type: 'receita' | 'despesa';
  category: string;
  value: number;
  description: string;
  date: string;
}

export interface Installment {
  id: string;
  number: number;
  dueDate: string;
  value: number;
  pixCopyPaste?: string;
  qrCodeImage?: string;
  status: 'A Pagar' | 'Pago';
  paymentDate?: string;
  paidValue?: number;
  delayFine?: number;
  delayInterest?: number;
  blocked?: boolean;
}

export interface Entry {
  id: string;
  value: number;
  date: string;
  description?: string;
}

export interface UserAccount {
  cpf: string;
  name: string;
  phone: string;
  password?: string;
  role: 'gestor' | 'locatario';
  cnh?: string;
  address?: string;
  email?: string;
  rg?: string;
  cnhValidity?: string;
  cnhPhoto?: string;
  selfiePhoto?: string;
  addressProofPhoto?: string;
  installments?: Installment[];
  entries?: Entry[];
  financeTotal?: number;
  financePaid?: number;
}

export interface FineRecord {
  id: string;
  driverName: string;
  driverCpf: string;
  bikePlate: string;
  infraction: string;
  location: string;
  date: string;
  time?: string;
  cost: number;
  points?: number;
  status: "Pago" | "Pendente" | "Recurso" | "Aguardando Confirmação";
  barcode?: string;
  description?: string;
  barcodeRequested?: boolean;
  requestedBarcodeAt?: string;
}

export interface TributeRecord {
  id: string; // Ex: "2026-05" (Formato Ano-Mês)
  year: number;
  month: number;
  receita: number;
  contador: number;
  seguros: number;
  tributos: number;
  salario: number;
  placasMultasPecas: number;
  arly: number;
  investimento: number;
  extras: number;
}

export interface Referral {
  id: string;
  referrerCpf: string;
  referrerName: string;
  referredName: string;
  referredCpf: string;
  referredPhone: string;
  status: "Pendente" | "Efetivada" | "Prêmio Entregue";
  date: string;
}

export interface ChatMessage {
  id: string;
  senderCpf: string;
  senderName: string;
  senderRole: 'gestor' | 'locatario';
  locatarioCpf: string;
  text: string;
  timestamp: string;
}

export interface AppState {
  services: ServiceSchedule[];
  motorcycles: Motorcycle[];
  inventory: Part[];
  transactions: FinancialTransaction[];
  users?: UserAccount[];
  fines?: FineRecord[];
  tributes?: TributeRecord[];
  referrals?: Referral[];
  chatMessages?: ChatMessage[];
}
