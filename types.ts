
export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  timestamp: Date;
  isError?: boolean;
  groundingSources?: { uri: string; title: string }[];
  draft?: DraftDocument; // Optional reference to a document created in this turn
  attachments?: { name: string; type: string }[]; // Metadata for files sent with this message
  thought?: string; // The model's reasoning/thought process
  memoryActionInfo?: string; // Information about automatic memory modifications made during this turn
  threadReplies?: Message[]; // Threaded replies branching off from this message
  parentId?: string; // If this message is part of a thread, the parent message ID
}

export interface ChatFolder {
  id: string;
  name: string;
  createdAt: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  lastUpdated: Date;
  folderId?: string;
}

export interface DraftDocument {
  id: string;
  title: string;
  content: string;
  type: string; // 'Legal', 'Tax', 'Corporate'
  lastUpdated: Date;
  history?: {
    title: string;
    content: string;
    type: string;
    lastUpdated: Date;
  }[];
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: string;
  category: 'Retirement' | 'House' | 'Education' | 'Travel' | 'Other';
  currentAmount?: number;
}

export interface DocumentItem {
  id: string;
  name: string;
  type: string;
  uploadDate: string;
  status: 'Verified' | 'Pending';
}

export type SubscriptionTier = 'free' | 'core' | 'expert' | 'professional';

export interface SubscriptionStatus {
  tier: SubscriptionTier;
  messageCount: number;
  expiryDate?: string;
}

export interface MemoryItem {
  id: string;
  category: 'Personal' | 'Financial' | 'Business' | 'Preferences';
  fact: string;
  timestamp: Date;
}

export interface VaultItem {
  id: string;
  name: string;
  type: string; // 'Tax Return' | 'Identity' | 'Agreement' | 'Other'
  data: string; // Base64 or reference
  uploadDate: Date;
}

export interface Transaction {
  id: string;
  date: string;
  description: string;
  amount: number;
  type: 'Credit' | 'Debit';
  category: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  phoneNumber?: string;
  avatarUrl?: string;
  designation?: string;
  companyName?: string;
  panNumber?: string;
  gstinNumber?: string;
  advisorTone?: string;
  businessAddress?: string;
  industryType?: string;
  companyType?: string;
  personType?: 'Individual (Salaried)' | 'Individual (Business/Professional)' | 'HUF (Hindu Undivided Family)' | 'Partnership Firm / LLP' | 'Private Limited (Pvt Ltd)' | 'Public Company' | 'Trust / Society / NGO' | 'AOP / BOI';
  monthlyIncome: number;
  monthlyExpenses: number;
  assets: {
    cash: number;
    equity: number;
    realEstate: number;
    emergencyFund: number;
    gold: number;
    mutualFunds: number;
    bonds: number;
    crypto: number;
    epf_ppf: number;
  };
  liabilities: {
    homeLoan: number;
    personalLoan: number;
    creditCard: number;
    autoLoan: number;
    educationLoan: number;
    businessLoan: number;
  };
  transactions: Transaction[];
  riskAppetite: 'Conservative' | 'Moderate' | 'Aggressive';
  goals: FinancialGoal[];
  investmentPreferences: string[];
  complianceTracks: string[]; 
  documents: DocumentItem[];
  drafts: DraftDocument[];
  linkedAccounts: {
    bankName: string;
    status: 'Connected' | 'Disconnected';
  }[];
  chatFolders: ChatFolder[];
  chatSessions: ChatSession[];
  currentSessionId: string | null;
  memoryBank: MemoryItem[]; 
  vault: VaultItem[];
  subscription: SubscriptionStatus;
  preferredModel?: string;
  preferredModelCustomized?: boolean;
  savedIntel?: NewsItem[];
}

export interface UserAccount {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  profile: UserProfile;
}

export interface ToolConfig {
  id: string;
  name: string;
  category: 'tax' | 'finance' | 'business' | 'compliance' | 'drafting';
  icon: string;
  description: string;
}

export interface NewsItem {
  id: string;
  title: string;
  category: string;
  date: string;
  summary: string;
  impactLevel: 'Critical' | 'High' | 'Medium' | 'Low';
  authority?: string; // 'CBDT' | 'CBIC' | 'MCA' | 'RBI' | 'SEBI' | 'DGFT' | 'ICAI'
  circularNumber?: string; // e.g. 'Circular No. 14/2026-IT' or 'Notification 09/2026-GST'
  verificationStatus?: 'VERIFIED_GOVT_SOURCE' | 'PENDING';
  verificationHash?: string;
  sources?: { uri: string; title: string }[];
  caTake?: string;
  relevanceScore?: number; // 0 - 100
  relevanceReason?: string;
  complianceDeadline?: string; // e.g., '2026-08-31'
  actionRequired?: boolean;
}

export type AppView = 'chat' | 'dashboard';

export interface CalculatorState {
  [key: string]: any;
}
