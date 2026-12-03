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
    attendance: [
      { day: 1, location: '青島東路', combo: 6, interviewed: false },
    ],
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
  hasShihMingBag: boolean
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
  forceBurnout = false
): EndingInfo | null {
  if (forceBurnout || (stats.stamina <= 0 && stats.money < 55)) {
    return ENDINGS.burnout;
  }
  if (!stats.endlessMode && stats.day >= 10) {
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

export function useGameState() {
  const [state, setState] = useState<GameStateData>(() => {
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
  });

  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>(() => {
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
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(leaderboard));
    } catch {
      // Ignore
    }
  }, [leaderboard]);

  const equipSummary = useMemo(
    () => computeEquipmentSummary(state.equipped),
    [state.equipped]
  );

  const hasShihMingBag = state.equipped.legendary === 'eq-shihming-bag';

  const reachPower = useMemo(
    () =>
      computeReachPower(
        state.stats.purity,
        state.stats.followers,
        equipSummary.powerMultiplier,
        hasShihMingBag
      ),
    [state.stats.purity, state.stats.followers, equipSummary.powerMultiplier, hasShihMingBag]
  );

  const recordLeaderboard = useCallback((handle: string, ending: EndingInfo, followers: number, power: number, day: number) => {
    setLeaderboard((prev) => {
      const next: LeaderboardEntry[] = [
        ...prev,
        {
          id: `lb-${Date.now()}`,
          handle,
          endingTitle: ending.title,
          followers,
          reachPower: power,
          day,
        },
      ]
        .sort((a, b) => b.reachPower - a.reachPower)
        .slice(0, 6);
      return next;
    });
  }, []);

  const startGame = useCallback((customHandle?: string) => {
    soundEngine.playPostPublish();
    setState((prev) => ({
      ...prev,
      screen: 'PLAYING',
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
    fresh.screen = 'PLAYING';
    fresh.soundEnabled = state.soundEnabled;
    setState(fresh);
  }, [state.soundEnabled]);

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
    (
      issueId: string,
      angleKey: IssueAngleKey,
      customContent: string
    ): { triggeredBattle: boolean; triggeredCourt: boolean; triggeredEvent: boolean } => {
      const issue = CIVIC_ISSUES.find((i) => i.id === issueId) || CIVIC_ISSUES[0];
      const angle = issue.angles[angleKey];
      const staminaCost = Math.max(5, angle.staminaCost - equipSummary.staminaDiscount);

      let triggeredBattle = false;
      let triggeredCourt = false;
      let triggeredEvent = false;

      setState((prev) => {
        if (prev.stats.stamina < staminaCost) {
          return prev;
        }

        const eq = computeEquipmentSummary(prev.equipped);
        const purityShift = angle.purityDelta + (angle.purityDelta > 0 ? eq.purityBonus : 0);
        const nextPurity = clamp(prev.stats.purity + purityShift, 0, 100);

        // Echo chamber & low purity modifier on follower growth
        let reachMod = eq.powerMultiplier;
        if (prev.stats.purity > 90 && prev.equipped.legendary !== 'eq-shihming-bag') {
          reachMod *= 0.78;
        } else if (prev.stats.purity < 20) {
          reachMod *= 0.72;
        }

        const gainedFollowers = Math.round(
          angle.followersGain * reachMod * (0.9 + Math.random() * 0.28)
        );
        const gainedDonation = Math.round(
          angle.donationGain * (0.85 + Math.random() * 0.35)
        );
        const rawRiskDelta =
          angle.legalRiskDelta > 0
            ? Math.max(1, angle.legalRiskDelta - eq.legalRiskReduction)
            : angle.legalRiskDelta;
        const nextLegalRisk = clamp(prev.stats.legalRisk + rawRiskDelta, 0, 100);
        const nextFollowers = prev.stats.followers + gainedFollowers;
        const nextMoney = prev.stats.money + gainedDonation;
        const nextStamina = clamp(prev.stats.stamina - staminaCost, 0, 100);
        const nextDay = prev.stats.day + 1;

        const computedReach = computeReachPower(
          nextPurity,
          nextFollowers,
          eq.powerMultiplier,
          prev.equipped.legendary === 'eq-shihming-bag'
        );

        const battleRoll = Math.random() < angle.battleChance;
        triggeredBattle = battleRoll;
        triggeredCourt = nextLegalRisk >= 100;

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

        // Mark issue done and promote next todo issue to hot
        const nextStatuses: Record<string, TrelloStatus> = {
          ...prev.issueStatuses,
          [issueId]: 'done',
        };
        const remainingTodo = CIVIC_ISSUES.find((i) => nextStatuses[i.id] === 'todo');
        if (remainingTodo) {
          nextStatuses[remainingTodo.id] = 'hot';
        } else {
          // Cycle issues fresh so the player can keep tackling new waves
          CIVIC_ISSUES.forEach((ci) => {
            nextStatuses[ci.id] = ci.id === issueId ? 'done' : 'hot';
          });
        }

        // Random life event trigger (38% chance if not immediately going to court/battle)
        let activeEvent = prev.activeEvent;
        if (!triggeredCourt && !triggeredBattle && Math.random() < 0.42) {
          activeEvent = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
          triggeredEvent = true;
        }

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

        const ending = !triggeredCourt ? evaluateEnding(nextStats, computedReach) : null;
        if (ending) {
          recordLeaderboard(prev.playerHandle, ending, nextFollowers, computedReach, nextDay);
        }

        return {
          ...prev,
          screen: ending ? 'ENDING' : prev.screen,
          activeEnding: ending ?? prev.activeEnding,
          stats: nextStats,
          issueStatuses: nextStatuses,
          posts: [newPost, ...prev.posts].slice(0, 20),
          donors: [newDonor, ...prev.donors].slice(0, 8),
          activeEvent,
          lastEventOutcome: null,
        };
      });

      soundEngine.playPostPublish();
      return { triggeredBattle, triggeredCourt, triggeredEvent };
    },
    [equipSummary.staminaDiscount, recordLeaderboard]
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
        lastEventOutcome: choice.outcomeText,
      };
    });
  }, []);

  const dismissEventOutcome = useCallback(() => {
    setState((prev) => ({ ...prev, lastEventOutcome: null }));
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
        const eq = computeEquipmentSummary(prev.equipped);
        const nextStats = {
          ...prev.stats,
          followers: Math.max(50, prev.stats.followers + result.followersDelta),
          money: Math.max(0, prev.stats.money + result.moneyDelta),
          purity: clamp(prev.stats.purity + result.purityDelta, 0, 100),
          legalRisk: clamp(prev.stats.legalRisk + result.legalRiskDelta, 0, 100),
          stamina: clamp(prev.stats.stamina - result.staminaCost, 0, 100),
          battlesWon: prev.stats.battlesWon + (result.won ? 1 : 0),
        };
        const power = computeReachPower(
          nextStats.purity,
          nextStats.followers,
          eq.powerMultiplier,
          prev.equipped.legendary === 'eq-shihming-bag'
        );
        const ending = evaluateEnding(nextStats, power);
        if (ending) {
          recordLeaderboard(prev.playerHandle, ending, nextStats.followers, power, nextStats.day);
        }
        return {
          ...prev,
          screen: ending ? 'ENDING' : prev.screen,
          activeEnding: ending ?? prev.activeEnding,
          stats: nextStats,
        };
      });
    },
    [recordLeaderboard]
  );

  const applyStreetResult = useCallback(
    (result: {
      score: number;
      maxCombo: number;
      suppliesCaught: number;
      interviewed: boolean;
    }) => {
      setState((prev) => {
        const eq = computeEquipmentSummary(prev.equipped);
        const staminaCost = Math.max(8, 18 - eq.staminaDiscount - result.suppliesCaught * 2);
        const bonusMult = 1 + eq.qteBonus / 100;
        const followersGain = Math.round(
          (result.score * 4 + result.maxCombo * 22 + (result.interviewed ? 650 : 0)) * bonusMult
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

        const power = computeReachPower(
          nextStats.purity,
          nextStats.followers,
          eq.powerMultiplier,
          prev.equipped.legendary === 'eq-shihming-bag'
        );
        const ending = evaluateEnding(nextStats, power);
        if (ending) {
          recordLeaderboard(prev.playerHandle, ending, nextStats.followers, power, nextStats.day);
        }

        return {
          ...prev,
          screen: ending ? 'ENDING' : prev.screen,
          activeEnding: ending ?? prev.activeEnding,
          stats: nextStats,
          attendance: [newRecord, ...prev.attendance].slice(0, 12),
        };
      });
    },
    [recordLeaderboard]
  );

  const applyCourtResult = useCallback(
    (won: boolean) => {
      setState((prev) => {
        const nextStats = {
          ...prev.stats,
          legalRisk: won ? clamp(prev.stats.legalRisk - 55, 0, 100) : clamp(prev.stats.legalRisk - 25, 0, 100),
          money: won ? prev.stats.money + 200 : Math.max(0, prev.stats.money - 450),
          followers: won ? prev.stats.followers + 450 : Math.max(50, prev.stats.followers - 180),
          purity: clamp(prev.stats.purity + (won ? 6 : -8), 0, 100),
          courtWins: prev.stats.courtWins + (won ? 1 : 0),
        };
        const burnout = !won && nextStats.purity <= 10;
        const eq = computeEquipmentSummary(prev.equipped);
        const power = computeReachPower(
          nextStats.purity,
          nextStats.followers,
          eq.powerMultiplier,
          prev.equipped.legendary === 'eq-shihming-bag'
        );
        const ending = evaluateEnding(nextStats, power, burnout);
        if (ending) {
          recordLeaderboard(prev.playerHandle, ending, nextStats.followers, power, nextStats.day);
        }
        return {
          ...prev,
          screen: ending ? 'ENDING' : prev.screen,
          activeEnding: ending ?? prev.activeEnding,
          stats: nextStats,
        };
      });
    },
    [recordLeaderboard]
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
      stats: {
        ...prev.stats,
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
    dismissEventOutcome,
    applyBattleResult,
    applyStreetResult,
    applyCourtResult,
    buyOrEquipItem,
    buyConsumable,
    restAndRecover,
    continueEndless,
  };
}
