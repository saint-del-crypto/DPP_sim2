import { useState } from 'react';
import { PhoneCall, RotateCcw, Play, ArrowRight } from 'lucide-react';
import { GAME_ASSETS } from '../data/gameData';
import {
  EndingInfo,
  LeaderboardEntry,
  PlayerStats,
  RandomEvent,
  RandomEventChoice,
} from '../types/game';

interface TitleScreenProps {
  defaultHandle: string;
  leaderboard: LeaderboardEntry[];
  onStart: (handle: string, guided: boolean) => void;
}

export function TitleScreen({ defaultHandle, leaderboard, onStart }: TitleScreenProps) {
  const [handleInput, setHandleInput] = useState(defaultHandle);

  return (
    <main className="min-h-dvh grid place-items-center p-4">
      <section className="max-w-xl w-full temple-panel rounded-2xl overflow-hidden">
        <div className="relative">
          <img src={GAME_ASSETS.legislativeLive} alt="青島東路夜景" className="w-full h-48 sm:h-64 object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141c18] to-transparent flex items-end px-6 pb-3 gap-3">
            <img src={GAME_ASSETS.emblem} alt="" className="size-14 rounded-xl" />
            <h1 className="font-display text-4xl font-bold">青鳥模擬器</h1>
          </div>
        </div>
        <div className="px-6 py-5 space-y-4">
          <h2 className="text-xl font-bold text-emerald-300">10 天，從 240 人到 3,600 人追蹤</h2>
          <p className="text-[#dce5df] leading-relaxed">經營你的 Threads 小帳。每天選一種方式發文、上街或休息，第 10 天結束時揭曉你的結局。</p>
          <label className="block text-sm text-[#a6b4ac]">帳號名稱（可直接使用預設值）
            <input value={handleInput} maxLength={24} onChange={e => setHandleInput(e.target.value)}
              className="mt-2 block w-full rounded-lg border border-[#354f40] bg-[#0c100e] p-3 text-white" />
          </label>
          <button className="primary w-full" onClick={() => onStart(handleInput, true)}>
            <Play size={18} /> 新手教學 · 試玩 4 步
          </button>
          <div className="flex justify-between items-center gap-2 text-sm">
            <details>
              <summary>本機排行榜</summary>
              {leaderboard.map(row => <p key={row.id} className="py-1 break-all">{row.handle} · 戰力 {row.reachPower.toLocaleString()}</p>)}
            </details>
            <button className="quiet shrink-0" onClick={() => onStart(handleInput, false)}>直接開始遊戲 →</button>
          </div>
        </div>
      </section>
    </main>
  );
}

interface RandomEventModalProps {
  event: RandomEvent;
  onChoose: (choice: RandomEventChoice) => void;
}

export function RandomEventModal({ event, onChoose }: RandomEventModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="max-w-lg w-full temple-panel-gold rounded-lg p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 text-amber-400 text-xs font-bold">
          <PhoneCall className="w-4 h-4" />
          <span>突發人生事件 · {event.speaker}</span>
        </div>

        <h3 id="event-modal-title" className="font-display text-xl font-bold text-[#f3efe6]">
          {event.title}
        </h3>

        <p className="text-sm leading-relaxed text-[#dce5df] bg-[#101613] p-4 rounded border border-[#26362e]">
          {event.description}
        </p>

        <div className="space-y-2.5 pt-1">
          {event.choices.map((choice, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChoose(choice)}
              className="pixel-btn w-full text-left p-3.5 rounded-md bg-[#18241d] hover:bg-[#213329] border border-[#354f40] text-sm font-medium text-[#f3efe6] flex items-center justify-between gap-3 cursor-pointer"
            >
              <span>{choice.label}</span>
              <ArrowRight className="w-4 h-4 text-emerald-400 shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

interface EndingScreenProps {
  ending: EndingInfo;
  stats: PlayerStats;
  reachPower: number;
  leaderboard: LeaderboardEntry[];
  onContinueEndless: () => void;
  onRestart: () => void;
}

export function EndingScreen({
  ending,
  stats,
  reachPower,
  leaderboard,
  onContinueEndless,
  onRestart,
}: EndingScreenProps) {
  return (
    <div className="min-h-screen bg-[#0c100e] text-[#f3efe6] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-2xl w-full temple-panel-gold rounded-lg p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-[#26362e] pb-4">
          <div>
            <p className="text-xs text-amber-400 font-bold mb-1">
              結局達成 · 第 {stats.day} 天結算
            </p>
            <h1 className="font-display text-3xl font-bold text-[#f3efe6]">
              {ending.title}
            </h1>
            <p className="text-sm text-[#a6b4ac] mt-1">{ending.subtitle}</p>
          </div>
          <div className="w-14 h-14 rounded-md bg-[#1a261f] border-2 border-[#8c6d2f] flex items-center justify-center font-display text-2xl font-bold text-amber-400 shrink-0">
            {ending.grade}
          </div>
        </div>

        <p className="text-sm sm:text-base leading-relaxed text-[#e6ece8] bg-[#101713] p-4 rounded-md border border-[#24342c]">
          {ending.epilogue}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono-num text-center">
          <div className="p-3 rounded bg-[#101613] border border-[#23322a]">
            <p className="text-[11px] text-[#9eb0a5]">同溫層人數</p>
            <p className="text-lg font-bold text-emerald-400">{stats.followers.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded bg-[#101613] border border-[#23322a]">
            <p className="text-[11px] text-[#9eb0a5]">最終戰力</p>
            <p className="text-lg font-bold text-amber-400">{reachPower.toLocaleString()}</p>
          </div>
          <div className="p-3 rounded bg-[#101613] border border-[#23322a]">
            <p className="text-[11px] text-[#9eb0a5]">論戰勝場</p>
            <p className="text-lg font-bold text-[#f3efe6]">{stats.battlesWon}</p>
          </div>
          <div className="p-3 rounded bg-[#101613] border border-[#23322a]">
            <p className="text-[11px] text-[#9eb0a5]">媒體採訪</p>
            <p className="text-lg font-bold text-[#f3efe6]">{stats.mediaInterviews}</p>
          </div>
        </div>

        <div>
          <h2 className="font-display text-sm font-bold text-[#dce5df] mb-2">最新名人堂紀錄</h2>
          <div className="space-y-1.5">
            {leaderboard.slice(0, 4).map((row, idx) => (
              <div
                key={row.id}
                className="flex items-center justify-between text-xs px-3 py-2 rounded bg-[#101613]"
              >
                <span>
                  #{idx + 1} {row.handle} · {row.endingTitle}
                </span>
                <span className="font-mono-num text-emerald-400 font-bold">
                  {row.reachPower.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={onRestart}
            className="pixel-btn flex-1 py-3 px-5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>重開新局挑戰其他結局</span>
          </button>
          {ending.id !== 'burnout' && (
            <button
              type="button"
              onClick={onContinueEndless}
              className="pixel-btn flex-1 py-3 px-5 rounded-md bg-[#1a261f] hover:bg-[#23342a] border border-[#354f40] text-[#f3efe6] font-bold text-sm cursor-pointer"
            >
              繼續經營無限模式
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
