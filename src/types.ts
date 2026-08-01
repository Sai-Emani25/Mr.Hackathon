export type PlatformType =
  | 'Devpost'
  | 'Unstop'
  | 'Hack2skill'
  | 'MLH'
  | 'DoraHacks'
  | 'ETHGlobal'
  | 'Kaggle'
  | 'Taikai';

export type ModeType = 'Virtual/Global' | 'In-Person' | 'Hybrid';

export type RegionType =
  | 'Global'
  | 'North America'
  | 'Europe'
  | 'Asia Pacific'
  | 'Latin America'
  | 'Middle East & Africa'
  | 'India'
  | 'USA';

export type DomainType =
  | 'AI/ML'
  | 'Web3'
  | 'FinTech'
  | 'Cybersecurity'
  | 'Cloud/DevOps'
  | 'Open Source'
  | 'HealthTech'
  | 'Social Impact'
  | 'Gaming'
  | 'Mobile';

export type CostType = 'Free' | 'Paid';

export type HackathonStatus = 'Open' | 'Upcoming' | 'Ending Soon' | 'Hacking Active' | 'Closed';

export interface Hackathon {
  id: string;
  title: string;
  tagline: string;
  platform: PlatformType;
  mode: ModeType;
  region: RegionType;
  locationCity?: string;
  costType: CostType;
  feeAmount?: string;
  prizePool: number; // numeric in USD for sorting
  prizePoolFormatted: string; // e.g., "$100,000 in Prizes & Grants"
  primaryCategory: DomainType;
  techStackTags: string[];
  registrationStartDate: string; // ISO date string YYYY-MM-DD
  registrationEndDate: string; // ISO date string YYYY-MM-DD
  hackingStartDate: string;
  submissionDeadline: string; // ISO date string or ISO timestamp
  sponsors: string[];
  bannerUrl?: string;
  logoUrl?: string;
  overview: string;
  problemStatement: string;
  rulesUrl?: string;
  submissionUrl: string;
  teamSize: string;
  status: HackathonStatus;
  isFeatured?: boolean;
  participantsCount?: number;
}

export interface MilestoneProgress {
  ideation: boolean;
  stackSelected: boolean;
  teamFormed: boolean;
  mvpBuilt: boolean;
  demoVideoDone: boolean;
  submitted: boolean;
}

export interface ReminderNotification {
  id: string;
  label: string;
  date: string; // YYYY-MM-DD or ISO timestamp
  hoursBeforeDeadline?: number;
  active: boolean;
  triggered?: boolean;
}

export interface TrackedHackathon {
  hackathonId: string;
  trackedAt: string;
  customNotes: string;
  targetRole: string;
  stageProgress: MilestoneProgress;
  reminders: ReminderNotification[];
  calendarExported?: boolean;
}

export interface FilterState {
  searchQuery: string;
  mode: ModeType | 'All';
  region: RegionType | 'All';
  domain: DomainType | 'All';
  platform: PlatformType | 'All';
  costType: CostType | 'All';
  status: HackathonStatus | 'All';
  minPrizePool: number;
  sortBy: 'deadline' | 'prize' | 'title' | 'popularity';
}

export interface AICopilotProblemAnalysis {
  coreProblem: string[];
  targetUserPersona: string;
  essentialMVPFeatures: string[];
  edgeCasesPitfalls: string[];
  winningScoreStrategy: string;
}

export interface AICopilotTechStack {
  frontend: string;
  backend: string;
  aiModelsSDKs: string;
  databaseStorage: string;
  thirdPartyAPIs: string;
  winningRationale: string;
}

export interface AICopilotPitch {
  projectName: string;
  tagline: string;
  problemStatement: string;
  solutionOverview: string;
  keyFeatures: string[];
  readmeMarkdown: string;
  demoScript: string;
  judgesWowFactor: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
}
