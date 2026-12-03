import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CIVIC_ISSUES,
  CONSUMABLE_ITEMS,
  ENDINGS,
  EQUIPMENT_ITEMS,
  INITIAL_DONORS,
  INITIAL_POSTS,
  RANDOM_EVENTS,
  SEED_LEADERBOARD,
} from '../data/gameData';
import {
  AttendanceRecord,
  EndingInfo,
  EquipmentSlot,
  GameStateData,
  IssueAngle,
  IssueAngleKey,
  LeaderboardEntry,
  RandomEventChoice,
  ThreadsComment,
  ThreadsPost,
  TrelloStatus,
} from '../types/game';
import { soundEngine } from '../utils/soundEngine';

const STORAGE_KEY = 'bluebird_sim_save_v1';
const LEADERBOARD_KEY = 'bluebird_sim_leaderboard_v1';

const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

function createInitialState(): GameStateData {
  const initialStatuses: Record<string, TrelloStatus> = {
    'issue-congress-reform': 'hot',
    'issue-fiscal-act': 'todo',
    'issue-budget-energy': 'todo',
  };

  return {
    screen: 'TITLE',
    playerHandle: '@polsci_awake_2026',
    stats: {
      day: 1,
      purity: 52,
      followers: 240,
      stamina: 92,
      money: 480,
      legalRisk: 8,
      postsCount: 1,
      battlesWon: 0,
      streetSessions: 0,
      mediaInterviews: 0,
      courtWins: 0,
      endlessMode: false,
    },
    issueStatuses: initialStatuses,
    selectedIssueId: CIVIC_ISSUES[0].id,
    ownedEquipmentIds: ['eq-mrt'],
    equipped: {
      head: null,
      hand: null,
      mount: 'eq-mrt',
      legendary: null,
    },
    posts: INITIAL_POSTS,
    donors: INITIAL_DONORS,
    attendance: [{ day: 1, location: '青島東路', combo: 6, interviewed: false }],
    activeEvent: null,
    lastEventOutcome: null,
    activeEnding: null,
    soundEnabled: true,
  };
}

export function computeEquipmentSummary(equipped: Record<EquipmentSlot, string | null>) {
  const items = Object.values(equipped)
    .map((id) => EQUIPMENT_ITEMS.find((eq) => eq.id === id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const powerMultiplier = 1 + items.reduce((acc, item) => acc + item.powerBonus, 0);
  const staminaDiscount = items.reduce((acc, item) => acc + (item.staminaDiscount || 0), 0);
  const legalRiskReduction = items.reduce((acc, item) => acc + (item.legalRiskReduction || 0), 0);
  const qteBonus = items.reduce((acc, item) => acc + (item.qteBonus || 0), 0);
  const purityBonus = items.reduce((acc, item) => acc + (item.purityBonus || 0), 0);

  return {
    items,
    powerMultiplier,
    staminaDiscount,
    legalRiskReduction,
    qteBonus,
    purityBonus,
  };
}

/**
 * 戰力 = 青鳥值 × 追蹤數 × 裝備加成 (同溫層過厚 >90 或純度過低 <20 皆會影響實際擴散效率)
 */
export function computeReachPower(
  purity: number,
  followers: number,
  powerMultiplier: number,
  hasShihMingBag: boolean,
): number {
  let effectivePurity = Math.max(10, purity);
  if (purity > 90 && !hasShihMingBag) {
    // 同溫層過厚微幅衰減觸及
    effectivePurity = 90 - (purity - 90) * 1.4;
  } else if (purity < 20) {
    // 純度太低遭質疑
    effectivePurity = purity * 0.7;
  }
  return Math.round((effectivePurity * followers * powerMultiplier) / 10);
}

export function evaluateEnding(
  stats: GameStateData['stats'],
  reachPower: number,
  forceBurnout = false,
): EndingInfo | null {
  if (forceBurnout || (stats.stamina <= 0 && stats.money < 55)) {
    return ENDINGS.burnout;
  }
  if (!stats.endlessMode && stats.day > 10) {
    if (stats.followers >= 6500 && reachPower >= 28000 && stats.legalRisk < 65) {
      return ENDINGS.councilor;
    }
    if (stats.followers >= 3600 || stats.money >= 3200) {
      return ENDINGS.kol;
    }
    return ENDINGS.aide;
  }
  return null;
}

const ALLY_REPLIES = [
  '推爆！馬上轉發給我們系群組！',
  '寫得太清楚了，剛剛抖內一杯咖啡給你補血！',
  '今晚青島東路集合，舉牌算我一份！',
  '脆演算法終於做點人事了，感謝整理！',
];

const OPPONENT_REPLIES = [
  '又在帶風向，領多少講一下啦？',
  '兩邊都一樣爛啦，年輕人去拚經濟比較實在。',
  '條文都沒看懂就發懶人包，笑死。',
  '這根本斷章取義，坐等翻車！',
];

const RANDOM_DONOR_NAMES = [
  '大安區深夜脆友',
  '台南喝全糖鄉親',
  '新竹工程師海巡中',
  '板橋通勤大學生',
  '海外台灣人跨海應援',
  '台大後門貓奴',
];

export function postPreview(state: GameStateData, angle: IssueAngle) {
  const eq = computeEquipmentSummary(state.equipped);
  const { purity } = state.stats;
  let multiplier = eq.powerMultiplier;
  if (purity > 90 && state.equipped.legendary !== 'eq-shihming-bag') multiplier *= 0.78;
  if (purity < 20) multiplier *= 0.72;
  return {
    stamina: Math.max(5, angle.staminaCost - eq.staminaDiscount),
    followers: Math.round(angle.followersGain * multiplier),
    risk:
      angle.legalRiskDelta > 0
        ? Math.max(1, angle.legalRiskDelta - eq.legalRiskReduction)
        : angle.legalRiskDelta,
    purity: angle.purityDelta + (angle.purityDelta > 0 ? eq.purityBonus : 0),
  };
}

function loadGame(): GameStateData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as GameStateData;
      if (parsed && parsed.stats && parsed.equipped) {
        soundEngine.enabled = parsed.soundEnabled ?? true;
        return parsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return createInitialState();
}

function loadLeaderboard(): LeaderboardEntry[] {
  try {
    const saved = localStorage.getItem(LEADERBOARD_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as LeaderboardEntry[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Ignore
  }
  return SEED_LEADERBOARD;
}

// Resolve every action and its leaderboard entry in one update, including rest
// and event choices. A pending court case takes precedence over the final score.
export function useGameState(practice = false) {
  const [{ state, leaderboard }, setSession] = useState(() => ({
    state: practice ? createInitialState() : loadGame(),
    leaderboard: practice ? [] : loadLeaderboard(),
  }));

  const setState = useCallback((update: GameStateData | ((prev: GameStateData) => GameStateData)) => {
    setSession((session) => {
      const prev = session.state;
      const next = typeof update === 'function' ? update(prev) : update;
      const { stats, equipped } = next;
      if (stats === prev.stats || next.screen !== 'PLAYING' || stats.legalRisk >= 100) {
        return { ...session, state: next };
      }
      const power = computeReachPower(
        stats.purity,
        stats.followers,
        computeEquipmentSummary(equipped).powerMultiplier,
        equipped.legendary === 'eq-shihming-bag',
      );
      const lostCase = prev.stats.legalRisk >= 100 && stats.courtWins === prev.stats.courtWins;
      const ending = evaluateEnding(stats, power, lostCase && stats.purity <= 10);
      if (!ending) return { ...session, state: next };

      const day = stats.endlessMode ? stats.day : Math.min(stats.day, 10);
      const entry = {
        id: 'lb-' + Date.now(),
        handle: next.playerHandle,
        endingTitle: ending.title,
        followers: stats.followers,
        reachPower: power,
        day,
      };
      return {
        state: {
          ...next,
          screen: 'ENDING' as const,
          activeEnding: ending,
          stats: { ...stats, day },
          activeEvent: null,
        },
        leaderboard: [...session.leaderboard, entry]
          .sort((a, b) => b.reachPower - a.reachPower)
          .slice(0, 6),
      };
    });
  }, []);

  useEffect(() => {
    if (practice) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state, practice]);

  useEffect(() => {
    if (practice) return;
    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
    } catch {
      // Ignore
    }
  }, [leaderboard, practice]);

  const equipSummary = useMemo(() => computeEquipmentSummary(state.equipped), [state.equipped]);

  const hasShihMingBag = state.equipped.legendary === 'eq-shihming-bag';

  const reachPower = useMemo(
    () =>
      computeReachPower(
        state.stats.purity,
        state.stats.followers,
        equipSummary.powerMultiplier,
        hasShihMingBag,
      ),
    [state.stats.purity, state.stats.followers, equipSummary.powerMultiplier, hasShihMingBag],
  );

  const startGame = useCallback((customHandle?: string, guided = false) => {
    soundEngine.playPostPublish();
    setState((prev) => ({
      ...prev,
      screen: guided ? 'TITLE' : 'PLAYING',
      playerHandle: customHandle?.trim()
        ? customHandle.trim().startsWith('@')
          ? customHandle.trim()
          : `@${customHandle.trim()}`
        : prev.playerHandle,
    }));
  }, []);

  const resetGame = useCallback(() => {
    soundEngine.playKeyClick();
    const fresh = createInitialState();
    fresh.playerHandle = state.playerHandle;
    fresh.soundEnabled = state.soundEnabled;
    setState(fresh);
  }, [state.soundEnabled, state.playerHandle]);

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextEnabled = !prev.soundEnabled;
      soundEngine.enabled = nextEnabled;
      if (nextEnabled) soundEngine.playKeyClick();
      return { ...prev, soundEnabled: nextEnabled };
    });
  }, []);

  const selectIssue = useCallback((issueId: string) => {
    soundEngine.playKeyClick();
    setState((prev) => ({
      ...prev,
      selectedIssueId: issueId,
      issueStatuses: {
        ...prev.issueStatuses,
        [issueId]: prev.issueStatuses[issueId] === 'todo' ? 'hot' : prev.issueStatuses[issueId],
      },
    }));
  }, []);

  const publishThreadsPost = useCallback(
    (issueId: string, angleKey: IssueAngleKey, customContent: string) => {
      const issue = CIVIC_ISSUES.find((i) => i.id === issueId) || CIVIC_ISSUES[0];
      const angle = issue.angles[angleKey];
      setState((prev) => {
        const preview = postPreview(prev, angle);
        if (prev.stats.stamina < preview.stamina) return prev;
        const eq = computeEquipmentSummary(prev.equipped);
        const nextPurity = clamp(prev.stats.purity + preview.purity, 0, 100);
        const gainedFollowers = Math.round(
          preview.followers * (practice ? 1 : 0.9 + Math.random() * 0.28),
        );
        const gainedDonation = Math.round(
          angle.donationGain * (practice ? 1 : 0.85 + Math.random() * 0.35),
        );
        const nextLegalRisk = clamp(prev.stats.legalRisk + preview.risk, 0, 100);
        const nextFollowers = prev.stats.followers + gainedFollowers;
        const nextMoney = prev.stats.money + gainedDonation;
        const nextStamina = clamp(prev.stats.stamina - preview.stamina, 0, 100);
        const nextDay = prev.stats.day + 1;

        const computedReach = computeReachPower(
          nextPurity,
          nextFollowers,
          eq.powerMultiplier,
          prev.equipped.legendary === 'eq-shihming-bag',
        );

        const battleRoll = Math.random() < angle.battleChance;

        const comments: ThreadsComment[] = [
          {
            id: `c-${Date.now()}-1`,
            author: RANDOM_DONOR_NAMES[Math.floor(Math.random() * RANDOM_DONOR_NAMES.length)],
            handle: `@tw_ally_${Math.floor(100 + Math.random() * 899)}`,
            stance: 'ally',
            text: ALLY_REPLIES[Math.floor(Math.random() * ALLY_REPLIES.length)],
            likes: Math.floor(18 + Math.random() * 90),
          },
          {
            id: `c-${Date.now()}-2`,
            author: battleRoll ? '留言區戰神' : '路過脆友',
            handle: `@net_debate_${Math.floor(100 + Math.random() * 899)}`,
            stance: battleRoll ? 'opponent' : 'neutral',
            text: OPPONENT_REPLIES[Math.floor(Math.random() * OPPONENT_REPLIES.length)],
            likes: Math.floor(4 + Math.random() * 25),
          },
        ];

        const newPost: ThreadsPost = {
          id: `post-${Date.now()}`,
          day: prev.stats.day,
          issueTitle: issue.title,
          angleLabel: angle.label,
          content: customContent.trim() || angle.templatePost,
          likes: Math.round(gainedFollowers * 0.65 + 45),
          reposts: Math.round(gainedFollowers * 0.24 + 12),
          donations: gainedDonation,
          reach: computedReach,
          timestamp: `第 ${prev.stats.day} 天`,
          comments,
          canChallenge: true,
          challenged: false,
        };

        const newDonor = {
          id: `donor-${Date.now()}`,
          name: RANDOM_DONOR_NAMES[Math.floor(Math.random() * RANDOM_DONOR_NAMES.length)],
          amount: gainedDonation,
          message: `贊助〈${issue.tag}〉貼文，加油！`,
        };

        // Rotate to the next topic after each post.
        const nextStatuses: Record<string, TrelloStatus> = {
          ...prev.issueStatuses,
          [issueId]: 'done',
        };
        const nextIssue = CIVIC_ISSUES[(CIVIC_ISSUES.indexOf(issue) + 1) % CIVIC_ISSUES.length];
        nextStatuses[nextIssue.id] = 'hot';
        const activeEvent =
          !practice && nextLegalRisk < 100 && nextDay > 2 && !battleRoll && Math.random() < 0.25
            ? RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)]
            : null;

        const nextStats = {
          ...prev.stats,
          day: nextDay,
          purity: nextPurity,
          followers: nextFollowers,
          stamina: nextStamina,
          money: nextMoney,
          legalRisk: nextLegalRisk,
          postsCount: prev.stats.postsCount + 1,
        };

        return {
          ...prev,
          stats: nextStats,
          selectedIssueId: nextIssue.id,
          issueStatuses: nextStatuses,
          posts: [newPost, ...prev.posts].slice(0, 20),
          donors: [newDonor, ...prev.donors].slice(0, 8),
          activeEvent,
          lastEventOutcome: `已發佈${angle.label} · 追蹤 +${gainedFollowers} · 體力 −${preview.stamina} · 抖內 +$${gainedDonation} · 風險 ${prev.stats.legalRisk}% → ${nextLegalRisk}%`,
        };
      });

      soundEngine.playPostPublish();
    },
    [practice, setState],
  );

  const resolveRandomEvent = useCallback((choice: RandomEventChoice) => {
    soundEngine.playKeyClick();
    setState((prev) => {
      const nextStats = {
        ...prev.stats,
        purity: clamp(prev.stats.purity + choice.purityDelta, 0, 100),
        stamina: clamp(prev.stats.stamina + choice.staminaDelta, 0, 100),
        money: Math.max(0, prev.stats.money + choice.moneyDelta),
        followers: Math.max(50, prev.stats.followers + choice.followersDelta),
        legalRisk: clamp(prev.stats.legalRisk + choice.legalRiskDelta, 0, 100),
      };
      return {
        ...prev,
        stats: nextStats,
        activeEvent: null,
        lastEventOutcome: [prev.lastEventOutcome, choice.outcomeText].filter(Boolean).join('。'),
      };
    });
  }, []);

  const applyBattleResult = useCallback(
    (result: {
      won: boolean;
      followersDelta: number;
      moneyDelta: number;
      purityDelta: number;
      legalRiskDelta: number;
      staminaCost: number;
    }) => {
      setState((prev) => {
        const nextStats = {
          ...prev.stats,
          followers: Math.max(50, prev.stats.followers + result.followersDelta),
          money: Math.max(0, prev.stats.money + result.moneyDelta),
          purity: clamp(prev.stats.purity + result.purityDelta, 0, 100),
          legalRisk: clamp(prev.stats.legalRisk + result.legalRiskDelta, 0, 100),
          stamina: clamp(prev.stats.stamina - result.staminaCost, 0, 100),
          battlesWon: prev.stats.battlesWon + (result.won ? 1 : 0),
        };
        return {
          ...prev,
          stats: nextStats,
          lastEventOutcome: result.won
            ? `論戰勝利！追蹤 +${result.followersDelta}`
            : '論戰落敗，先留意體力。',
        };
      });
    },
    [setState],
  );

  const applyStreetResult = useCallback(
    (result: { score: number; maxCombo: number; suppliesCaught: number; interviewed: boolean }) => {
      setState((prev) => {
        const eq = computeEquipmentSummary(prev.equipped);
        const staminaCost = Math.max(8, 18 - eq.staminaDiscount - result.suppliesCaught * 2);
        const bonusMult = 1 + eq.qteBonus / 100;
        const followersGain = Math.round(
          (result.score * 4 + result.maxCombo * 22 + (result.interviewed ? 650 : 0)) * bonusMult,
        );
        const moneyGain = Math.round(result.score * 2.5 + (result.interviewed ? 420 : 120));
        const purityGain = Math.min(10, Math.floor(result.maxCombo / 2) + 2);

        const nextStats = {
          ...prev.stats,
          day: prev.stats.day + 1,
          stamina: clamp(prev.stats.stamina - staminaCost, 0, 100),
          followers: prev.stats.followers + followersGain,
          money: prev.stats.money + moneyGain,
          purity: clamp(prev.stats.purity + purityGain, 0, 100),
          streetSessions: prev.stats.streetSessions + 1,
          mediaInterviews: prev.stats.mediaInterviews + (result.interviewed ? 1 : 0),
        };

        const locations = ['青島東路', '濟南路一段', '立院群賢樓', '中山南路'];
        const newRecord: AttendanceRecord = {
          day: prev.stats.day,
          location: locations[prev.attendance.length % locations.length],
          combo: result.maxCombo,
          interviewed: result.interviewed,
        };

        return {
          ...prev,
          stats: nextStats,
          lastEventOutcome: `街頭出勤完成 · 追蹤 +${followersGain} · 體力 −${staminaCost} · 收入 +$${moneyGain}`,
          attendance: [newRecord, ...prev.attendance].slice(0, 12),
        };
      });
    },
    [setState],
  );

  const applyCourtResult = useCallback(
    (won: boolean) => {
      setState((prev) => {
        const nextStats = {
          ...prev.stats,
          legalRisk: Math.max(0, (practice ? 100 : prev.stats.legalRisk) - (won ? 55 : 25)),
          money: won ? prev.stats.money + 200 : Math.max(0, prev.stats.money - 450),
          followers: won ? prev.stats.followers + 450 : Math.max(50, prev.stats.followers - 180),
          purity: clamp(prev.stats.purity + (won ? 6 : -8), 0, 100),
          courtWins: prev.stats.courtWins + (won ? 1 : 0),
        };
        return {
          ...prev,
          stats: nextStats,
          lastEventOutcome: won ? '答辯成功，風險下降 55%。' : '已和解，風險下降 25%。',
        };
      });
    },
    [practice, setState],
  );

  const buyOrEquipItem = useCallback((itemId: string) => {
    const item = EQUIPMENT_ITEMS.find((e) => e.id === itemId);
    if (!item) return;

    setState((prev) => {
      const alreadyOwned = prev.ownedEquipmentIds.includes(item.id);
      if (alreadyOwned) {
        soundEngine.playKeyClick();
        const isEquipped = prev.equipped[item.slot] === item.id;
        return {
          ...prev,
          lastEventOutcome: isEquipped ? `已卸下${item.name}` : `已裝備${item.name}`,
          equipped: {
            ...prev.equipped,
            [item.slot]: isEquipped ? null : item.id,
          },
        };
      }
      if (prev.stats.money < item.price) return prev;
      soundEngine.playStreetSupplyCatch();
      return {
        ...prev,
        stats: {
          ...prev.stats,
          money: prev.stats.money - item.price,
        },
        lastEventOutcome: `已購買並裝備${item.name} · 花費 NT$${item.price}`,
        ownedEquipmentIds: [...prev.ownedEquipmentIds, item.id],
        equipped: {
          ...prev.equipped,
          [item.slot]: item.id,
        },
      };
    });
  }, []);

  const buyConsumable = useCallback((consumableId: string) => {
    const item = CONSUMABLE_ITEMS.find((c) => c.id === consumableId);
    if (!item) return;

    setState((prev) => {
      if (prev.stats.money < item.price) return prev;
      soundEngine.playStreetSupplyCatch();
      return {
        ...prev,
        lastEventOutcome: `已使用${item.name} · 花費 NT$${item.price}`,
        stats: {
          ...prev.stats,
          money: prev.stats.money - item.price,
          stamina: clamp(prev.stats.stamina + item.staminaRestore, 0, 100),
          purity: clamp(prev.stats.purity + item.purityDelta, 0, 100),
          legalRisk: clamp(prev.stats.legalRisk + item.legalRiskDelta, 0, 100),
        },
      };
    });
  }, []);

  const restAndRecover = useCallback(() => {
    soundEngine.playShield();
    setState((prev) => ({
      ...prev,
      lastEventOutcome: `休息一天 · 體力 +${Math.min(35, 100 - prev.stats.stamina)} · 風險 −${Math.min(5, prev.stats.legalRisk)}%`,
      stats: {
        ...prev.stats,
        day: prev.stats.day + 1,
        stamina: clamp(prev.stats.stamina + 35, 0, 100),
        legalRisk: clamp(prev.stats.legalRisk - 5, 0, 100),
      },
    }));
  }, []);

  const continueEndless = useCallback(() => {
    soundEngine.playKeyClick();
    setState((prev) => ({
      ...prev,
      screen: 'PLAYING',
      activeEnding: null,
      activeEvent: null,
      lastEventOutcome: null,
      stats: {
        ...prev.stats,
        day: prev.stats.day + 1,
        stamina: Math.max(40, prev.stats.stamina),
        endlessMode: true,
      },
    }));
  }, []);

  return {
    state,
    leaderboard,
    equipSummary,
    reachPower,
    startGame,
    resetGame,
    toggleSound,
    selectIssue,
    publishThreadsPost,
    resolveRandomEvent,
    applyBattleResult,
    applyStreetResult,
    applyCourtResult,
    buyOrEquipItem,
    buyConsumable,
    restAndRecover,
    continueEndless,
  };
}
