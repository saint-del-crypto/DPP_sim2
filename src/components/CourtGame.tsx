import { useState } from 'react';
import { Scale, Gavel, CheckCircle2, AlertTriangle } from 'lucide-react';
import { COURT_CASES, GAME_ASSETS } from '../data/gameData';
import { soundEngine } from '../utils/soundEngine';

interface CourtGameProps {
  legalRisk: number;
  onResolve: (won: boolean) => void;
}

export function CourtGame({ legalRisk, onResolve }: CourtGameProps) {
  const [caseIndex, setCaseIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [resultStatus, setResultStatus] = useState<'idle' | 'won' | 'lost'>('idle');

  const activeCase = COURT_CASES[caseIndex % COURT_CASES.length];

  const handleSelectOption = (idx: number) => {
    if (resultStatus !== 'idle') return;
    soundEngine.playGavel();
    setSelectedIdx(idx);
    const chosen = activeCase.options[idx];
    if (chosen.correct) {
      soundEngine.playVictoryFanfare();
      setResultStatus('won');
    } else {
      soundEngine.playAlertMiss();
      setResultStatus('lost');
    }
  };

  const handleFinalize = () => {
    const won = resultStatus === 'won';
    onResolve(won);
    setCaseIndex((prev) => prev + 1);
    setSelectedIdx(null);
    setResultStatus('idle');
  };

  return (
    <section className="temple-panel rounded-lg overflow-hidden">
      <div className="px-4 py-3 border-b border-[#26362e] bg-[#101713] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-amber-400" />
          <h2 className="font-display text-base font-bold text-[#f3efe6]">
            台北地方法院・言論自由答辯庭
          </h2>
        </div>
        <span
          className={`text-xs font-mono-num font-bold ${
            legalRisk >= 75 ? 'text-red-400' : 'text-amber-400'
          }`}
        >
          目前法律風險 {legalRisk}/100
        </span>
      </div>

      {/* Courtroom Pixel Art Scene */}
      <div className="relative aspect-[16/8] bg-[#0b100d] overflow-hidden">
        <img
          src={GAME_ASSETS.courtChamber}
          alt="像素風格台灣法庭開庭場景"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c100e] via-black/30 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4">
          <p className="text-xs font-bold text-amber-400 mb-1">原告律師與檢察官主張</p>
          <p className="text-sm font-medium text-[#f3efe6] leading-relaxed">
            {activeCase.prosecutorQuote}
          </p>
        </div>
      </div>

      {/* Defense Choices */}
      <div className="p-4 sm:p-5 space-y-3">
        <p className="text-xs text-[#9eb0a5]">
          {legalRisk >= 100
            ? '法律風險已爆表！你必須完成本次開庭答辯才能重返社群！'
            : '你也可以主動出庭演練法律防禦，勝訴即可大幅降低法律風險。'}
        </p>

        <div className="space-y-2.5">
          {activeCase.options.map((option, idx) => {
            const isChosen = selectedIdx === idx;
            let borderClass = 'border-[#2a3b32] hover:border-amber-400/70 bg-[#121a16]';
            if (isChosen) {
              borderClass = option.correct
                ? 'border-emerald-500 bg-emerald-950/50'
                : 'border-red-500 bg-red-950/50';
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={resultStatus !== 'idle'}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-3.5 rounded-md border-2 transition-colors cursor-pointer disabled:cursor-default ${borderClass}`}
              >
                <div className="flex items-start gap-2.5">
                  <Gavel className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span className="text-sm font-medium text-[#f3efe6] leading-snug">
                    {option.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Judge Verdict */}
        {selectedIdx !== null && (
          <div
            className={`p-4 rounded-md border-2 space-y-3 ${
              resultStatus === 'won'
                ? 'bg-[#102017] border-emerald-500'
                : 'bg-[#211212] border-red-500'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-base">
              {resultStatus === 'won' ? (
                <>
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  <span className="text-emerald-300">不起訴處分！答辯大成功！</span>
                </>
              ) : (
                <>
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <span className="text-red-300">敗訴和解！荷包與聲譽受損</span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed text-[#e6ece8]">
              {activeCase.options[selectedIdx].judgeResponse}
            </p>
            <p className="text-xs font-mono-num text-[#a6b4ac]">
              {resultStatus === 'won'
                ? '法律風險 -55 · 追蹤 +450 · 脆友集資補助 +NT$200'
                : '法律風險 -25 · 律師與和解費 -NT$450 · 追蹤 -180'}
            </p>
            <button
              type="button"
              onClick={handleFinalize}
              className="pixel-btn px-5 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
            >
              領取判決書並結束開庭
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
