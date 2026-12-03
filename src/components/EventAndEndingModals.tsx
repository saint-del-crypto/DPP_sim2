import { useState } from 'react';
import { PhoneCall, Trophy, RotateCcw, Play, ArrowRight } from 'lucide-react';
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
  onStart: (handle: string) => void;
}

export function TitleScreen({ defaultHandle, leaderboard, onStart }: TitleScreenProps) {
  const [handleInput, setHandleInput] = useState(defaultHandle);

  return (
    <div className="min-h-screen bg-[#0c100e] text-[#f3efe6] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Hero & Start Form */}
        <div className="lg:col-span-7 temple-panel-gold rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <img
                src={GAME_ASSETS.emblem}
                alt="青鳥模擬器像素徽章"
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-md object-cover border-2 border-[#8c6d2f] bg-[#0b0f0d] shrink-0"
              />
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f3efe6] text-balance">
                  青鳥模擬器
                </h1>
                <p className="text-sm text-[#a6b4ac] mt-1">
                  Bluebird Simulator · 台灣社群策略與街頭養成 Roguelike
                </p>
              </div>
            </div>

            <p className="text-sm sm:text-base leading-relaxed text-[#dce5df]">
              你扮演剛覺醒的政治系大學生，從 240 追蹤的 Threads 小帳開始：挑選時事議題切入點、
              在留言區用 10 張戰術卡牌迎戰對線、上青島東路長按舉牌躲避突襲麥克風，並在 10 天內走出屬於你的多重結局。
            </p>

            <div className="grid grid-cols-2 gap-3 text-xs text-[#b8c6be]">
              <div className="p-3 rounded bg-[#101713] border border-[#24342c]">
                <p className="font-bold text-emerald-400 mb-1">3 大時事議題 × 3 欄切角</p>
                <p>懶人包、對立論點、事實查核自由發揮</p>
              </div>
              <div className="p-3 rounded bg-[#101713] border border-[#24342c]">
                <p className="font-bold text-amber-400 mb-1">10 張社群戰鬥卡牌</p>
                <p>造謠反制、貼標籤、封鎖、召喚律師、黑熊飛彈</p>
              </div>
              <div className="p-3 rounded bg-[#101713] border border-[#24342c]">
                <p className="font-bold text-emerald-400 mb-1">青島東路街頭 QTE</p>
                <p>長按舉牌、閃避麥克風、接物資衝媒體採訪</p>
              </div>
              <div className="p-3 rounded bg-[#101713] border border-[#24342c]">
                <p className="font-bold text-amber-400 mb-1">4 種多重人生結局</p>
                <p>選上議員、百萬 KOL、國會助理或 Burnout 退網</p>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#26362e]">
            <label className="block text-xs text-[#9eb0a5]" htmlFor="player-handle">
              設定你的 Threads 帳號 ID
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="player-handle"
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value.slice(0, 24))}
                className="flex-1 rounded-md bg-[#0e1411] border border-[#31473b] px-3.5 py-2.5 text-sm font-mono-num text-[#f3efe6] focus:outline-none focus:border-emerald-500"
                placeholder="@polsci_awake_2026"
              />
              <button
                type="button"
                onClick={() => onStart(handleInput)}
                className="pixel-btn px-6 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 border-2 border-emerald-400 text-white font-display font-bold text-base flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-4 h-4" />
                <span>開始模擬</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Pixel Legislative Yuan Poster + Local Hall of Fame */}
        <div className="lg:col-span-5 temple-panel rounded-lg overflow-hidden flex flex-col">
          <div className="relative aspect-video bg-[#0b100d]">
            <img
              src={GAME_ASSETS.legislativeLive}
              alt="立法院青島東路夜間像素插畫"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#141c18] via-transparent to-transparent" />
          </div>

          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Trophy className="w-4 h-4 text-amber-400" />
                <h2 className="font-display text-base font-bold text-[#f3efe6]">
                  脆友名人堂（本機排行榜）
                </h2>
              </div>
              <div className="space-y-2.5">
                {leaderboard.slice(0, 4).map((entry, idx) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between gap-2 text-xs py-2 px-3 rounded bg-[#101613] border border-[#223129]"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-[#f3efe6] truncate">
                        #{idx + 1} {entry.handle}
                      </p>
                      <p className="text-[11px] text-[#9eb0a5] truncate">{entry.endingTitle}</p>
                    </div>
                    <div className="text-right font-mono-num shrink-0">
                      <p className="text-emerald-400 font-bold">
                        戰力 {entry.reachPower.toLocaleString()}
                      </p>
                      <p className="text-[11px] text-[#8fa297]">
                        {entry.followers.toLocaleString()} 追蹤
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#8fa297] leading-relaxed">
              進度將自動儲存於瀏覽器本機，支援單手手機操作與鍵盤戰鬥音效。
            </p>
          </div>
        </div>
      </div>
    </div>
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
