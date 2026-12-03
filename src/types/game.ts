export type GameScreen = 'TITLE' | 'PLAYING' | 'ENDING';

export type ActiveTab = 'feed' | 'street' | 'court' | 'shop' | 'battle';

export type IssueAngleKey = 'infographic' | 'counter' | 'factcheck';

export type TrelloStatus = 'todo' | 'hot' | 'done';

export interface IssueAngle {
  key: IssueAngleKey;
  label: string;
  headline: string;
  templatePost: string;
  purityDelta: number;
  followersGain: number;
  donationGain: number;
  legalRiskDelta: number;
  staminaCost: number;
  battleChance: number;
  summaryNote: string;
}

export interface CivicIssue {
  id: string;
  tag: string;
  title: string;
  brief: string;
  heatLevel: number; // 1-3
  angles: Record<IssueAngleKey, IssueAngle>;
}

export type CardType = 'attack' | 'defense' | 'tactic' | 'ultimate';

export interface BattleCard {
  id: string;
  name: string;
  type: CardType;
  cost: number; // energy 1-2
  moneyCost?: number;
  damage: number;
  shield: number;
  healMorale?: number;
  drawCards?: number;
  legalRiskDelta?: number;
  purityDelta?: number;
  followersBonus?: number;
  weakenEnemy?: number;
  bonusVsAttack?: number;
  description: string;
  flavor: string;
}

export type EnemyIntentType = 'attack' | 'shield' | 'debuff';

export interface EnemyIntent {
  type: EnemyIntentType;
  label: string;
  value: number;
  quote: string;
}

export interface BattleOpponent {
  id: string;
  name: string;
  handle: string;
  faction: string;
  maxHp: number;
  avatarColor: string;
  avatarGlyph: string;
  rewardFollowers: number;
  rewardMoney: number;
  rewardPurity: number;
  intents: EnemyIntent[];
}

export type EquipmentSlot = 'head' | 'hand' | 'mount' | 'legendary';

export interface EquipmentItem {
  id: string;
  name: string;
  slot: EquipmentSlot;
  price: number;
  powerBonus: number; // e.g., 0.2 means +20%
  perkLabel: string;
  description: string;
  staminaDiscount?: number;
  legalRiskReduction?: number;
  qteBonus?: number;
  purityBonus?: number;
}

export interface ConsumableItem {
  id: string;
  name: string;
  price: number;
  staminaRestore: number;
  purityDelta: number;
  legalRiskDelta: number;
  description: string;
}

export interface ThreadsComment {
  id: string;
  author: string;
  handle: string;
  stance: 'ally' | 'opponent' | 'neutral';
  text: string;
  likes: number;
}

export interface ThreadsPost {
  id: string;
  day: number;
  issueTitle: string;
  angleLabel: string;
  content: string;
  likes: number;
  reposts: number;
  donations: number;
  reach: number;
  timestamp: string;
  comments: ThreadsComment[];
  canChallenge?: boolean;
  challenged?: boolean;
}

export interface RandomEventChoice {
  label: string;
  outcomeText: string;
  purityDelta: number;
  staminaDelta: number;
  moneyDelta: number;
  followersDelta: number;
  legalRiskDelta: number;
}

export interface RandomEvent {
  id: string;
  title: string;
  speaker: string;
  description: string;
  choices: RandomEventChoice[];
}

export interface DonorEntry {
  id: string;
  name: string;
  amount: number;
  message: string;
}

export interface AttendanceRecord {
  day: number;
  location: string;
  combo: number;
  interviewed: boolean;
}

export interface EndingInfo {
  id: 'councilor' | 'kol' | 'aide' | 'burnout';
  title: string;
  subtitle: string;
  epilogue: string;
  grade: 'S' | 'A' | 'B' | 'C';
}

export interface LeaderboardEntry {
  id: string;
  handle: string;
  endingTitle: string;
  followers: number;
  reachPower: number;
  day: number;
}

export interface PlayerStats {
  day: number;
  purity: number; // 青鳥值 0-100
  followers: number; // 追蹤數 / 同溫層人數
  stamina: number; // 體力 0-100
  money: number; // 荷包 NT$
  legalRisk: number; // 法律風險 0-100
  postsCount: number;
  battlesWon: number;
  streetSessions: number;
  mediaInterviews: number;
  courtWins: number;
  endlessMode: boolean;
}

export interface GameStateData {
  screen: GameScreen;
  playerHandle: string;
  stats: PlayerStats;
  issueStatuses: Record<string, TrelloStatus>;
  selectedIssueId: string;
  ownedEquipmentIds: string[];
  equipped: Record<EquipmentSlot, string | null>;
  posts: ThreadsPost[];
  donors: DonorEntry[];
  attendance: AttendanceRecord[];
  activeEvent: RandomEvent | null;
  lastEventOutcome: string | null;
  activeEnding: EndingInfo | null;
  soundEnabled: boolean;
}
