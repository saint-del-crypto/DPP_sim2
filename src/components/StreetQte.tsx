import { useCallback, useEffect, useRef, useState } from 'react';
import { MicOff, Package, Hand, Tv, Play } from 'lucide-react';
import { GAME_ASSETS } from '../data/gameData';
import { soundEngine } from '../utils/soundEngine';

interface StreetQteProps {
  stamina: number;
  qteBonus: number;
  onComplete: (result: {
    score: number;
    maxCombo: number;
    suppliesCaught: number;
    interviewed: boolean;
  }) => void;
}

interface FloatingTarget {
  id: number;
  kind: 'mic' | 'supply';
  label: string;
  xPercent: number;
  timeLeftMs: number;
  maxTimeMs: number;
}

const SUPPLY_NAMES = ['冰美式', '輕便雨衣', '愛心便當', '行動電源'];
const MIC_NAMES = ['中天突襲麥', '名嘴追問麥', '斷章取義麥'];
const SESSION_SECONDS = 20;

export function StreetQte({ stamina, qteBonus, onComplete }: StreetQteProps) {
  const [phase, setPhase] = useState<'ready' | 'active' | 'summary'>('ready');
  const [timeLeft, setTimeLeft] = useState<number>(SESSION_SECONDS);
  const [signHeight, setSignHeight] = useState<number>(58); // 0-100, sweet zone 42-84
  const [isHolding, setIsHolding] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [suppliesCaught, setSuppliesCaught] = useState<number>(0);
  const [targets, setTargets] = useState<FloatingTarget[]>([]);
  const [feedback, setFeedback] = useState<string>('長按舉牌維持綠區，點擊躲避麥克風並接住物資！');
  const [summaryData, setSummaryData] = useState<{
    score: number;
    maxCombo: number;
    suppliesCaught: number;
    interviewed: boolean;
  } | null>(null);

  const holdingRef = useRef(false);
  const signHeightRef = useRef(58);
  const scoreRef = useRef(0);
  const comboRef = useRef(0);
  const maxComboRef = useRef(0);
  const suppliesRef = useRef(0);
  const targetIdRef = useRef(1);
  const spawnCooldownRef = useRef(1200);
  const zoneTickRef = useRef(0);

  const setHoldState = useCallback((active: boolean) => {
    holdingRef.current = active;
    setIsHolding(active);
  }, []);

  const handleStart = () => {
    if (stamina < 10) return;
    soundEngine.playStreetCrowdChant();
    signHeightRef.current = 58;
    scoreRef.current = 0;
    comboRef.current = 0;
    maxComboRef.current = 0;
    suppliesRef.current = 0;
    spawnCooldownRef.current = 900;
    zoneTickRef.current = 0;
    setSignHeight(58);
    setScore(0);
    setCombo(0);
    setMaxCombo(0);
    setSuppliesCaught(0);
    setTargets([]);
    setTimeLeft(SESSION_SECONDS);
    setFeedback('現場開喊！維持舉牌在綠色甜區！');
    setSummaryData(null);
    setPhase('active');
  };

  // Keyboard support (Space to hold placard)
  useEffect(() => {
    if (phase !== 'active') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setHoldState(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        setHoldState(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [phase, setHoldState]);

  // Main QTE game loop
  useEffect(() => {
    if (phase !== 'active') return;

    let lastTime = performance.now();
    let rafId = 0;
    let remainingMs = SESSION_SECONDS * 1000;

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;
      remainingMs -= dt;

      if (remainingMs <= 0) {
        const interviewChance = Math.min(0.95, 0.18 + maxComboRef.current * 0.055);
        const interviewed = Math.random() < interviewChance;
        if (interviewed) {
          soundEngine.playVictoryFanfare();
        } else {
          soundEngine.playStreetCrowdChant();
        }
        const finalResult = {
          score: scoreRef.current,
          maxCombo: maxComboRef.current,
          suppliesCaught: suppliesRef.current,
          interviewed,
        };
        setSummaryData(finalResult);
        setTimeLeft(0);
        setHoldState(false);
        setPhase('summary');
        return;
      }

      setTimeLeft(Math.ceil(remainingMs / 1000));

      // Update placard elevation
      const velocity = holdingRef.current ? 0.055 : -0.044;
      const nextHeight = Math.max(0, Math.min(100, signHeightRef.current + velocity * dt));
      signHeightRef.current = nextHeight;
      setSignHeight(nextHeight);

      // Score ticks when placard is in sweet zone (42 - 84)
      zoneTickRef.current += dt;
      if (zoneTickRef.current >= 450) {
        zoneTickRef.current = 0;
        if (nextHeight >= 42 && nextHeight <= 84) {
          comboRef.current += 1;
          if (comboRef.current > maxComboRef.current) {
            maxComboRef.current = comboRef.current;
            setMaxCombo(maxComboRef.current);
          }
          scoreRef.current += 10 + Math.min(20, comboRef.current * 2);
          setCombo(comboRef.current);
          setScore(scoreRef.current);
        } else {
          if (comboRef.current > 0) {
            comboRef.current = Math.max(0, comboRef.current - 1);
            setCombo(comboRef.current);
          }
        }
      }

      // Spawn reporter mics or supply drops
      spawnCooldownRef.current -= dt;
      if (spawnCooldownRef.current <= 0) {
        spawnCooldownRef.current = 1150 + Math.random() * 850;
        const isMic = Math.random() < 0.52;
        const maxTimeMs = isMic ? 2200 : 2500;
        const newTarget: FloatingTarget = {
          id: targetIdRef.current++,
          kind: isMic ? 'mic' : 'supply',
          label: isMic
            ? MIC_NAMES[Math.floor(Math.random() * MIC_NAMES.length)]
            : SUPPLY_NAMES[Math.floor(Math.random() * SUPPLY_NAMES.length)],
          xPercent: 14 + Math.random() * 68,
          timeLeftMs: maxTimeMs,
          maxTimeMs,
        };
        setTargets((prev) => [...prev.slice(-2), newTarget]);
      }

      // Advance target timers
      setTargets((prev) => {
        const surviving: FloatingTarget[] = [];
        for (const item of prev) {
          const nextMs = item.timeLeftMs - dt;
          if (nextMs <= 0) {
            if (item.kind === 'mic') {
              // Failed to dodge reporter mic!
              soundEngine.playAlertMiss();
              comboRef.current = 0;
              setCombo(0);
              setFeedback(`被「${item.label}」突襲堵到！連擊中斷！`);
            }
          } else {
            surviving.push({ ...item, timeLeftMs: nextMs });
          }
        }
        return surviving;
      });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, setHoldState]);

  const handleTargetClick = (target: FloatingTarget) => {
    if (phase !== 'active') return;
    setTargets((prev) => prev.filter((t) => t.id !== target.id));

    if (target.kind === 'mic') {
      soundEngine.playShield();
      comboRef.current += 2;
      if (comboRef.current > maxComboRef.current) {
        maxComboRef.current = comboRef.current;
        setMaxCombo(maxComboRef.current);
      }
      scoreRef.current += 28;
      setCombo(comboRef.current);
      setScore(scoreRef.current);
      setFeedback(`俐落閃過「${target.label}」！連擊 +2`);
    } else {
      soundEngine.playStreetSupplyCatch();
      suppliesRef.current += 1;
      comboRef.current += 1;
      if (comboRef.current > maxComboRef.current) {
        maxComboRef.current = comboRef.current;
        setMaxCombo(maxComboRef.current);
      }
      scoreRef.current += 22;
      setSuppliesCaught(suppliesRef.current);
      setCombo(comboRef.current);
      setScore(scoreRef.current);
      setFeedback(`接住物資「${target.label}」！體力消耗減輕！`);
    }
  };

  const interviewOdds = Math.min(95, Math.round((0.18 + maxCombo * 0.055) * 100));
  const inSweetZone = signHeight >= 42 && signHeight <= 84;

  return (
    <section className="temple-panel rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#26362e] bg-[#101713] flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-base font-bold text-[#f3efe6]">
            青島東路街頭舉牌 QTE
          </h2>
          <p className="text-xs text-[#9eb0a5]">
            長按舉牌、閃避記者麥克風、接住脆友物資
          </p>
        </div>
        <div className="text-right font-mono-num text-xs">
          <div className="text-amber-400 font-bold">裝備加成 +{qteBonus}%</div>
          <div className="text-[#9eb0a5]">媒體採訪機率 {interviewOdds}%</div>
        </div>
      </div>

      {/* Stage Area */}
      <div className="relative min-h-[370px] bg-[#0b100d] p-4 flex flex-col justify-between overflow-hidden">
        <img
          src={GAME_ASSETS.streetBackdrop}
          alt="青島東路夜間街頭集結像素背景"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-40 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/35 to-black/85 pointer-events-none" />

        {/* Live HUD */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-num bg-[#0f1612]/90 border border-[#2a3b32] rounded-md px-3.5 py-2">
          <span>
            倒數 <strong className="text-[#f3efe6]">{timeLeft}s</strong>
          </span>
          <span>
            連擊 <strong className="text-amber-400">{combo}x</strong>（最高 {maxCombo}x）
          </span>
          <span>
            分數 <strong className="text-emerald-400">{score}</strong>
          </span>
          <span>
            物資 <strong className="text-sky-300">{suppliesCaught}</strong>
          </span>
        </div>

        {/* Center Interactive Arena */}
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center my-4">
          {phase === 'ready' && (
            <div className="max-w-md w-full p-5 rounded-lg bg-[#111915]/95 border-2 border-[#354c3f] text-center space-y-4">
              <h3 className="font-display text-lg font-bold text-[#f3efe6]">
                準備好上街舉牌了嗎？
              </h3>
              <ul className="text-xs text-[#c7d4cc] space-y-1.5 text-left">
                <li>1. 按住下方「長按舉牌」或空白鍵，將標語穩定維持在綠色高度區間。</li>
                <li>2. 畫面出現紅色記者麥克風時，快速點擊閃避以免連擊中斷。</li>
                <li>3. 畫面出現金色物資時，點擊接住可減輕體力消耗並累積連擊。</li>
              </ul>
              {stamina < 10 ? (
                <p className="text-xs text-red-400 font-bold">
                  體力不足（需至少 10 體力），請先喝冰美式或休息！
                </p>
              ) : (
                <button
                  type="button"
                  onClick={handleStart}
                  className="pixel-btn w-full py-3.5 px-6 rounded-md bg-emerald-600 hover:bg-emerald-500 border-2 border-emerald-400 text-white font-display font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" />
                  <span>開始 20 秒街頭出勤</span>
                </button>
              )}
            </div>
          )}

          {phase === 'active' && (
            <div className="w-full space-y-4">
              {/* Pop-up QTE Targets */}
              <div className="relative h-36 w-full rounded-md bg-[#0b120e]/70 border border-[#2a3c32] overflow-hidden">
                {targets.length === 0 && (
                  <div className="h-full flex items-center justify-center text-xs text-[#9eb0a5]">
                    {feedback}
                  </div>
                )}
                {targets.map((target) => {
                  const pctLeft = Math.max(0, (target.timeLeftMs / target.maxTimeMs) * 100);
                  const isMic = target.kind === 'mic';
                  return (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => handleTargetClick(target)}
                      style={{ left: `${target.xPercent}%` }}
                      className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 min-h-[52px] px-3.5 py-2 rounded-md border-2 font-bold text-xs flex flex-col items-center gap-1 cursor-pointer shadow-lg ${
                        isMic
                          ? 'bg-red-900/95 border-red-400 text-red-50 hover:bg-red-800'
                          : 'bg-amber-900/95 border-amber-400 text-amber-50 hover:bg-amber-800'
                      }`}
                    >
                      <span className="flex items-center gap-1 whitespace-nowrap">
                        {isMic ? <MicOff className="w-3.5 h-3.5" /> : <Package className="w-3.5 h-3.5" />}
                        {isMic ? `閃避：${target.label}` : `接住：${target.label}`}
                      </span>
                      <div className="w-24 h-1.5 bg-black/50 rounded-sm overflow-hidden">
                        <div
                          className={isMic ? 'h-full bg-red-300' : 'h-full bg-amber-300'}
                          style={{ width: `${pctLeft}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Placard Height Gauge */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#dce5df] font-medium">
                    手舉牌高度（維持在綠色區間）
                  </span>
                  <span className={inSweetZone ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                    {inSweetZone ? '完美曝光！' : signHeight > 84 ? '手快抽筋了！放開一下' : '舉太低！快長按'}
                  </span>
                </div>
                <div className="relative h-6 w-full rounded bg-[#0c120e] border border-[#2d4036] overflow-hidden">
                  {/* Sweet zone highlight 42% - 84% */}
                  <div
                    className="absolute inset-y-0 bg-emerald-500/25 border-x border-emerald-400/70"
                    style={{ left: '42%', width: '42%' }}
                  />
                  {/* Current indicator */}
                  <div
                    className={`absolute top-0.5 bottom-0.5 w-3 rounded-sm transition-transform ${
                      inSweetZone ? 'bg-emerald-400' : 'bg-amber-400'
                    }`}
                    style={{ left: `calc(${signHeight}% - 6px)` }}
                  />
                </div>
              </div>
            </div>
          )}

          {phase === 'summary' && summaryData && (
            <div className="max-w-md w-full p-5 rounded-lg bg-[#111915]/95 border-2 border-emerald-500 text-center space-y-3">
              <div className="flex items-center justify-center gap-2 text-amber-400 font-bold text-sm">
                <Tv className="w-4 h-4" />
                <span>
                  {summaryData.interviewed
                    ? '現場獲電視台連線採訪！觸及暴衝！'
                    : '完成街頭出勤打卡！獲得脆友打賞！'}
                </span>
              </div>
              <p className="text-xs text-[#c7d4cc] font-mono-num">
                最終分數 {summaryData.score} · 最高連擊 {summaryData.maxCombo}x · 接住物資{' '}
                {summaryData.suppliesCaught} 件
              </p>
              <button
                type="button"
                onClick={() => {
                  onComplete(summaryData);
                  setPhase('ready');
                }}
                className="pixel-btn w-full py-3 px-6 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm cursor-pointer"
              >
                領取街頭出勤獎勵並打卡
              </button>
            </div>
          )}
        </div>

        {/* Hold-to-Raise Placard Control */}
        {phase === 'active' && (
          <div className="relative z-10">
            <button
              type="button"
              onMouseDown={() => setHoldState(true)}
              onMouseUp={() => setHoldState(false)}
              onMouseLeave={() => setHoldState(false)}
              onTouchStart={(e) => {
                e.preventDefault();
                setHoldState(true);
              }}
              onTouchEnd={() => setHoldState(false)}
              className={`pixel-btn w-full min-h-[56px] py-3.5 px-6 rounded-md border-2 font-display font-bold text-lg flex items-center justify-center gap-2 select-none cursor-pointer ${
                isHolding
                  ? 'bg-emerald-500 border-emerald-300 text-white'
                  : 'bg-[#1a2820] border-emerald-600 text-emerald-100 hover:bg-[#22352a]'
              }`}
            >
              <Hand className="w-5 h-5" />
              <span>{isHolding ? '舉牌中！挺住！' : '長按舉牌（或按住空白鍵）'}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
