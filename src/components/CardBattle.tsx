import { useCallback, useEffect, useRef, useState } from 'react';
import { Shield, Zap, Swords, RotateCcw, ArrowLeft } from 'lucide-react';
import { BATTLE_CARDS, BATTLE_OPPONENTS, GAME_ASSETS } from '../data/gameData';
import { BattleCard, BattleOpponent } from '../types/game';
import { soundEngine } from '../utils/soundEngine';

interface CardBattleProps {
  money: number;
  powerMultiplier: number;
  hasMiaoMic: boolean;
  onFinish: (result: {
    won: boolean;
    followersDelta: number;
    moneyDelta: number;
    purityDelta: number;
    legalRiskDelta: number;
    staminaCost: number;
  }) => void;
  onExit: () => void;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function CardBattle({
  money,
  powerMultiplier,
  hasMiaoMic,
  onFinish,
  onExit,
}: CardBattleProps) {
  const [opponent] = useState<BattleOpponent>(
    () => BATTLE_OPPONENTS[Math.floor(Math.random() * BATTLE_OPPONENTS.length)]
  );
  const [enemyHp, setEnemyHp] = useState<number>(opponent.maxHp);
  const [enemyShield, setEnemyShield] = useState<number>(0);
  const [intentIdx, setIntentIdx] = useState<number>(0);
  const [enemyWeakened, setEnemyWeakened] = useState<number>(0);

  const [playerMorale, setPlayerMorale] = useState<number>(85);
  const [playerShield, setPlayerShield] = useState<number>(0);
  const [energy, setEnergy] = useState<number>(3);
  const [turn, setTurn] = useState<number>(1);
  const [isEnemyTurn, setIsEnemyTurn] = useState<boolean>(false);

  const [deck, setDeck] = useState<BattleCard[]>(() => shuffle(BATTLE_CARDS));
  const [hand, setHand] = useState<BattleCard[]>([]);
  const [battleLog, setBattleLog] = useState<string[]>([
    `遭遇 ${opponent.name}（${opponent.handle}）！準備展開鍵盤攻防！`,
  ]);

  const [accMoneySpent, setAccMoneySpent] = useState(0);
  const [accLegalRisk, setAccLegalRisk] = useState(0);
  const [accPurity, setAccPurity] = useState(0);
  const [accFollowersBonus, setAccFollowersBonus] = useState(0);
  const [outcome, setOutcome] = useState<'ongoing' | 'won' | 'lost'>('ongoing');

  const enemyTimerRef = useRef<number | null>(null);

  const drawCards = useCallback((count: number, currentDeck: BattleCard[]) => {
    let pool = [...currentDeck];
    const drawn: BattleCard[] = [];
    for (let i = 0; i < count; i++) {
      if (pool.length === 0) {
        pool = shuffle(BATTLE_CARDS);
      }
      const next = pool.pop();
      if (next) drawn.push(next);
    }
    return { drawn, remaining: pool };
  }, []);

  // Initial draw
  useEffect(() => {
    const initialDrawCount = hasMiaoMic ? 5 : 4;
    const { drawn, remaining } = drawCards(initialDrawCount, shuffle(BATTLE_CARDS));
    setHand(drawn);
    setDeck(remaining);
    return () => {
      if (enemyTimerRef.current) window.clearTimeout(enemyTimerRef.current);
    };
  }, [drawCards, hasMiaoMic]);

  const currentIntent = opponent.intents[intentIdx % opponent.intents.length];

  const handlePlayCard = (card: BattleCard, index: number) => {
    if (outcome !== 'ongoing' || isEnemyTurn) return;
    if (energy < card.cost) return;
    if (card.moneyCost && money - accMoneySpent < card.moneyCost) return;

    soundEngine.playKeyboardBurst(4);
    if (card.damage >= 28) {
      soundEngine.playCardImpact(true);
    } else if (card.damage > 0) {
      soundEngine.playCardImpact(false);
    } else {
      soundEngine.playShield();
    }

    const rawBaseDmg =
      card.damage +
      (card.bonusVsAttack && currentIntent.type === 'attack' ? card.bonusVsAttack : 0);
    const scaledDmg = rawBaseDmg > 0 ? Math.round(rawBaseDmg * Math.min(1.85, powerMultiplier)) : 0;

    let remainingDmg = scaledDmg;
    let nextEnemyShield = enemyShield;
    if (remainingDmg > 0 && nextEnemyShield > 0) {
      const absorbed = Math.min(nextEnemyShield, remainingDmg);
      nextEnemyShield -= absorbed;
      remainingDmg -= absorbed;
    }

    const nextEnemyHp = Math.max(0, enemyHp - remainingDmg);
    setEnemyShield(nextEnemyShield);
    setEnemyHp(nextEnemyHp);
    setPlayerShield((prev) => prev + card.shield);
    if (card.healMorale) {
      setPlayerMorale((prev) => Math.min(100, prev + card.healMorale!));
    }
    if (card.weakenEnemy) {
      setEnemyWeakened((prev) => prev + card.weakenEnemy!);
    }
    if (card.moneyCost) {
      setAccMoneySpent((prev) => prev + card.moneyCost!);
    }
    if (card.legalRiskDelta) {
      const adjustedRisk =
        card.legalRiskDelta > 0 && hasMiaoMic
          ? Math.ceil(card.legalRiskDelta * 0.5)
          : card.legalRiskDelta;
      setAccLegalRisk((prev) => prev + adjustedRisk);
    }
    if (card.purityDelta) {
      setAccPurity((prev) => prev + card.purityDelta!);
    }
    if (card.followersBonus) {
      setAccFollowersBonus((prev) => prev + card.followersBonus!);
    }

    setEnergy((prev) => prev - card.cost);

    // Remove played card & handle draw
    const nextHand = hand.filter((_, idx) => idx !== index);
    if (card.drawCards) {
      const { drawn, remaining } = drawCards(card.drawCards, deck);
      setHand([...nextHand, ...drawn]);
      setDeck(remaining);
    } else {
      setHand(nextHand);
    }

    setBattleLog((prev) => [
      `打出【${card.name}】${scaledDmg > 0 ? `造成 ${scaledDmg} 論述傷害` : ''}${
        card.shield > 0 ? `、護盾 +${card.shield}` : ''
      }！`,
      ...prev.slice(0, 5),
    ]);

    if (nextEnemyHp <= 0) {
      setOutcome('won');
      soundEngine.playVictoryFanfare();
    }
  };

  const handleEndTurn = () => {
    if (outcome !== 'ongoing' || isEnemyTurn) return;
    setIsEnemyTurn(true);
    soundEngine.playKeyClick();

    enemyTimerRef.current = window.setTimeout(() => {
      const intent = opponent.intents[intentIdx % opponent.intents.length];
      let nextMorale = playerMorale;
      let nextPlayerShield = playerShield;

      if (intent.type === 'attack' || intent.type === 'debuff') {
        const effectiveAtk = Math.max(3, intent.value - enemyWeakened);
        const blocked = Math.min(nextPlayerShield, effectiveAtk);
        nextPlayerShield -= blocked;
        const hpLoss = effectiveAtk - blocked;
        nextMorale = Math.max(0, nextMorale - hpLoss);
        soundEngine.playAlertMiss();
        setBattleLog((prev) => [
          `${opponent.name} 使出【${intent.label}】${intent.quote}（承受 ${hpLoss} 心態傷害）`,
          ...prev.slice(0, 5),
        ]);
      } else {
        setEnemyShield((prev) => prev + intent.value);
        soundEngine.playShield();
        setBattleLog((prev) => [
          `${opponent.name} 使出【${intent.label}】獲得 ${intent.value} 護盾！`,
          ...prev.slice(0, 5),
        ]);
      }

      setPlayerMorale(nextMorale);
      setEnemyWeakened(0);

      if (nextMorale <= 0) {
        setOutcome('lost');
        setIsEnemyTurn(false);
        return;
      }

      // Start next player turn
      setPlayerShield(0);
      setEnergy(3);
      setTurn((t) => t + 1);
      setIntentIdx((i) => i + 1);
      const { drawn, remaining } = drawCards(4, deck);
      setHand(drawn);
      setDeck(remaining);
      setIsEnemyTurn(false);
    }, 680);
  };

  const handleClaimResult = () => {
    if (outcome === 'won') {
      onFinish({
        won: true,
        followersDelta: opponent.rewardFollowers + accFollowersBonus,
        moneyDelta: opponent.rewardMoney - accMoneySpent,
        purityDelta: opponent.rewardPurity + accPurity,
        legalRiskDelta: accLegalRisk,
        staminaCost: 12,
      });
    } else {
      onFinish({
        won: false,
        followersDelta: -120 + accFollowersBonus,
        moneyDelta: -accMoneySpent,
        purityDelta: -6 + accPurity,
        legalRiskDelta: accLegalRisk + 4,
        staminaCost: 16,
      });
    }
  };

  return (
    <section className="temple-panel rounded-lg overflow-hidden">
      {/* Arena Header */}
      <div className="px-4 py-3 border-b border-[#26362e] bg-[#101713] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Swords className="w-4 h-4 text-amber-400" />
          <h2 className="font-display text-base font-bold text-[#f3efe6]">
            留言區卡牌戰鬥 · 第 {turn} 回合
          </h2>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="text-xs text-[#9eb0a5] hover:text-[#f3efe6] flex items-center gap-1 py-1 px-2 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>撤退回脆牆</span>
        </button>
      </div>

      {/* Tabletop Backdrop & Opponent Zone */}
      <div className="relative p-4 sm:p-5 bg-[#0e1511]">
        <img
          src={GAME_ASSETS.battleArena}
          alt="像素風格社群對戰桌面"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
        />
        <div className="relative z-10 space-y-4">
          {/* Opponent Panel */}
          <div className="p-4 rounded-md bg-[#111915]/95 border-2 border-[#354b3f] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div
                className="w-12 h-12 rounded-md flex items-center justify-center font-display font-bold text-xl text-white border-2 border-white/20 shrink-0"
                style={{ backgroundColor: opponent.avatarColor }}
              >
                {opponent.avatarGlyph}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-[#f3efe6]">{opponent.name}</h3>
                  <span className="text-xs text-[#9eb0a5]">{opponent.faction}</span>
                </div>
                <p className="text-xs text-[#8fa297]">{opponent.handle}</p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="w-40 h-2.5 bg-[#0a0f0c] rounded-sm overflow-hidden border border-[#2a3b32]">
                    <div
                      className="h-full bg-red-500 transition-all duration-200"
                      style={{ width: `${(enemyHp / opponent.maxHp) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono-num text-[#f3efe6]">
                    HP {enemyHp}/{opponent.maxHp}
                    {enemyShield > 0 ? ` · 護盾 ${enemyShield}` : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Opponent Telegraphed Intent */}
            <div className="p-2.5 rounded bg-[#1b1515] border border-red-900/70 sm:max-w-[230px]">
              <p className="text-[11px] font-bold text-red-400 mb-0.5">
                敵方下回合意圖：{currentIntent.label}（{Math.max(3, currentIntent.value - enemyWeakened)}）
              </p>
              <p className="text-xs text-[#dce5df] leading-snug">{currentIntent.quote}</p>
            </div>
          </div>

          {/* Battle Log */}
          <div className="p-3 rounded-md bg-[#0c120f]/90 border border-[#23322a] space-y-1">
            {battleLog.slice(0, 2).map((line, i) => (
              <p
                key={i}
                className={`text-xs leading-relaxed ${
                  i === 0 ? 'text-[#f3efe6] font-medium' : 'text-[#8c9e94]'
                }`}
              >
                {line}
              </p>
            ))}
          </div>

          {/* Player Combat Status Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-md bg-[#131d17]/95 border border-[#2c4035]">
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-num">
              <div>
                <span className="text-[#9eb0a5]">心態值 </span>
                <span className="font-bold text-emerald-400">{playerMorale}/100</span>
              </div>
              <div className="flex items-center gap-1">
                <Shield className="w-3.5 h-3.5 text-sky-400" />
                <span className="text-[#f3efe6]">護盾 {playerShield}</span>
              </div>
              <div className="flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-bold text-amber-300">能量 {energy}/3</span>
              </div>
              <div className="text-[#9eb0a5]">
                裝備傷害倍率 ×{Math.min(1.85, powerMultiplier).toFixed(2)}
              </div>
            </div>

            {outcome === 'ongoing' && (
              <button
                type="button"
                disabled={isEnemyTurn}
                onClick={handleEndTurn}
                className="pixel-btn px-4 py-2 rounded-md bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{isEnemyTurn ? '對手回應中...' : '結束回合'}</span>
              </button>
            )}
          </div>

          {/* Victory / Defeat Resolution */}
          {outcome !== 'ongoing' ? (
            <div className="p-5 rounded-md bg-[#121c16] border-2 border-emerald-500 text-center space-y-3">
              <h3 className="font-display text-xl font-bold text-[#f3efe6]">
                {outcome === 'won'
                  ? `論戰大勝！成功擊退 ${opponent.name}`
                  : '心態崩盤！暫時退回同溫層補血'}
              </h3>
              <p className="text-xs text-[#a6b4ac] font-mono-num">
                {outcome === 'won'
                  ? `追蹤 +${opponent.rewardFollowers + accFollowersBonus} · 抖內 +NT$${
                      opponent.rewardMoney - accMoneySpent
                    } · 青鳥值 +${opponent.rewardPurity + accPurity}`
                  : `追蹤 -120 · 體力 -16 · 法律風險 ${accLegalRisk + 4 >= 0 ? '+' : ''}${
                      accLegalRisk + 4
                    }`}
              </p>
              <button
                type="button"
                onClick={handleClaimResult}
                className="pixel-btn px-6 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
              >
                結算戰果並返回動態牆
              </button>
            </div>
          ) : (
            /* Player Hand (4-5 cards from the 10-card deck) */
            <div>
              <div className="flex items-center justify-between text-xs text-[#9eb0a5] mb-2">
                <span>手牌（點擊出牌 · 牌庫共 10 張社群戰術卡）</span>
                <span className="font-mono-num">剩餘牌庫 {deck.length}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {hand.map((card, idx) => {
                  const canPayMoney = !card.moneyCost || money - accMoneySpent >= card.moneyCost;
                  const playable = !isEnemyTurn && energy >= card.cost && canPayMoney;
                  const typeAccent =
                    card.type === 'ultimate'
                      ? 'border-amber-500/80'
                      : card.type === 'defense'
                      ? 'border-sky-500/60'
                      : card.type === 'tactic'
                      ? 'border-emerald-500/60'
                      : 'border-red-500/60';

                  return (
                    <button
                      key={`${card.id}-${idx}`}
                      type="button"
                      disabled={!playable}
                      onClick={() => handlePlayCard(card, idx)}
                      className={`text-left p-3.5 rounded-md border-2 transition-transform cursor-pointer ${
                        playable
                          ? `bg-[#16211b] ${typeAccent} hover:-translate-y-0.5 text-[#f3efe6]`
                          : 'bg-[#101613] border-[#223029] text-[#6d7f75] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="font-display font-bold text-sm">{card.name}</span>
                        <span className="font-mono-num text-xs font-bold text-amber-400">
                          {card.cost} 能量{card.moneyCost ? ` · NT$${card.moneyCost}` : ''}
                        </span>
                      </div>
                      <p className="text-xs leading-snug text-[#d4dfd8] mb-1.5">
                        {card.description}
                      </p>
                      <p className="text-[11px] text-[#8fa297] italic">{card.flavor}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
